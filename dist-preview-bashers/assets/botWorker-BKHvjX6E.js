(function() {
	//#region shared/space/board.ts
	/** The squares the comet's tail covers (not its head). */
	function cometTail(comet) {
		const tail = [];
		for (let i = 1; i < comet.length; i++) tail.push(comet.head - i);
		return tail;
	}
	//#endregion
	//#region shared/space/items.ts
	const ITEMS = {
		booster: {
			name: "Booster",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: false
		},
		hyperdrive: {
			name: "Hyperdrive",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: true
		},
		navigator: {
			name: "Navigator",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: true
		},
		"force-field": {
			name: "Force Field",
			kind: "help",
			automatic: true,
			targeted: false,
			rare: false
		},
		"escape-pod": {
			name: "Escape Pod",
			kind: "help",
			automatic: true,
			targeted: false,
			rare: false
		},
		"repair-kit": {
			name: "Repair Kit",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: false
		},
		"warp-key": {
			name: "Warp Key",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: false
		},
		"rescue-beacon": {
			name: "Rescue Beacon",
			kind: "help",
			automatic: false,
			targeted: false,
			rare: false
		},
		"tractor-beam": {
			name: "Tractor Beam",
			kind: "hinder",
			automatic: false,
			targeted: true,
			rare: false
		},
		"gravity-anchor": {
			name: "Gravity Anchor",
			kind: "hinder",
			automatic: false,
			targeted: true,
			rare: false
		},
		"space-mine": {
			name: "Space Mine",
			kind: "hinder",
			automatic: false,
			targeted: false,
			rare: false
		},
		"quantum-swap": {
			name: "Quantum Swap",
			kind: "hinder",
			automatic: false,
			targeted: true,
			rare: true
		}
	};
	//#endregion
	//#region shared/space/random.ts
	/** Turns any text into four 32-bit numbers (cyrb128), to seed the generator below. */
	function hashSeed(text) {
		let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
		for (let i = 0; i < text.length; i++) {
			const k = text.charCodeAt(i);
			h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
			h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
			h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
			h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
		}
		h1 = Math.imul(h3 ^ h1 >>> 18, 597399067);
		h2 = Math.imul(h4 ^ h2 >>> 22, 2869860233);
		h3 = Math.imul(h1 ^ h3 >>> 17, 951274213);
		h4 = Math.imul(h2 ^ h4 >>> 19, 2716044179);
		h1 ^= h2 ^ h3 ^ h4;
		h2 ^= h1;
		h3 ^= h1;
		h4 ^= h1;
		return [
			h1 >>> 0,
			h2 >>> 0,
			h3 >>> 0,
			h4 >>> 0
		];
	}
	/** A repeatable random number generator (sfc32): the same seed always gives the same numbers. */
	function randomFromSeed(seed) {
		let [a, b, c, d] = hashSeed(seed);
		return () => {
			a |= 0;
			b |= 0;
			c |= 0;
			d |= 0;
			const t = (a + b | 0) + d | 0;
			d = d + 1 | 0;
			a = b ^ b >>> 9;
			b = c + (c << 3) | 0;
			c = c << 21 | c >>> 11;
			c = c + t | 0;
			return (t >>> 0) / 4294967296;
		};
	}
	/** The lowest square any rocket is on. */
	const lastPosition = (s) => Math.min(...s.rockets.map((r) => r.position));
	/** The rockets this one could aim this item at right now. */
	function validTargets(s, item, seat = s.turn) {
		if (!ITEMS[item].targeted) return [];
		const me = s.rockets[seat];
		const last = lastPosition(s);
		const targets = [];
		s.rockets.forEach((other, i) => {
			if (i === seat || other.shielded || i === me.lastTarget) return;
			if (other.position === last) return;
			if (item === "tractor-beam" && other.position <= 1) return;
			if (item === "quantum-swap") {
				const ahead = other.position - me.position;
				if (ahead <= 0 || ahead > 15) return;
				if (other.position >= s.board.size - 10) return;
			}
			targets.push(i);
		});
		return targets;
	}
	/** The nearest wormhole mouth ahead of a square, or null. */
	function nextWormhole(s, from) {
		for (let n = from + 1; n < s.board.size; n++) if (s.board.squares[n]?.kind === "wormhole") return n;
		return null;
	}
	/** Why an item can't be used right now, or null if it can. */
	function itemProblem(s, item, seat = s.turn) {
		const r = s.rockets[seat];
		if (s.phase !== "ready" || seat !== s.turn) return "It isn't your turn.";
		if (!r.items.includes(item)) return "You don't have that item.";
		if (s.turnInfo.itemUsed) return "You can only use one item a turn.";
		if (s.turnInfo.rolled) return "Use items before you roll.";
		if (ITEMS[item].automatic) return "That one works by itself.";
		if (item === "repair-kit" && !r.gravity && !r.anchored) return "Nothing to repair.";
		if (item === "warp-key" && nextWormhole(s, r.position) === null) return "No wormholes ahead.";
		if (item === "space-mine") {
			if (s.mines.some((m) => m.owner === seat)) return "You already have a mine out there.";
			if (r.position <= 1) return "You can't leave a mine on Earth.";
			if (s.mines.some((m) => m.square === r.position)) return "There's already a mine here.";
		}
		if (ITEMS[item].targeted && validTargets(s, item, seat).length === 0) return "No rockets you can aim at.";
		return null;
	}
	/** True if the rocket whose turn it is may send its charge answer now (maths on, after its first turn, before rolling, once). */
	function canCharge(s) {
		return s.settings.maths && s.phase === "ready" && !s.turnInfo.rolled && !s.turnInfo.chargeDone && s.rockets[s.turn].hasPlayed === true;
	}
	/** The items this rocket could use right now. */
	function usableItems(s, seat = s.turn) {
		return [...new Set(s.rockets[seat].items)].filter((item) => itemProblem(s, item, seat) === null);
	}
	/**
	* How far a die roll moves this rocket, and what changed it.
	* Order: Navigator picks the die; doubles (Hyperdrive, slingshot); halves rounded up
	* (heavy gravity, Gravity Anchor); then pluses (Booster, low gravity, solar wind). Never 0.
	*/
	function stepsFor(r, t, die) {
		let steps = die;
		const changes = [];
		if (t.hyperdrive) {
			steps *= 2;
			changes.push("hyperdrive");
		}
		if (r.gravity?.kind === "slingshot") {
			steps *= 2;
			changes.push("slingshot");
		}
		if (r.gravity?.kind === "heavy") {
			steps = Math.ceil(steps / 2);
			changes.push("heavy-gravity");
		}
		if (r.anchored) {
			steps = Math.ceil(steps / 2);
			changes.push("gravity-anchor");
		}
		if (t.booster) {
			steps += 2;
			changes.push("booster");
		}
		if (t.mathsCharge) {
			steps += 2;
			changes.push("maths-charge");
		}
		if (r.gravity?.kind === "low") {
			steps += 2;
			changes.push("low-gravity");
		}
		if (r.solarWind) {
			steps += 1;
			changes.push("solar-wind");
		}
		return {
			steps: Math.max(1, steps),
			changes
		};
	}
	/** Where moving this many squares forward from a square ends, before any square acts. */
	function moveTarget(s, from, steps) {
		const size = s.board.size;
		const to = from + steps;
		if (to <= size) return {
			to,
			bounced: false
		};
		if (s.settings.finish === "any") return {
			to: size,
			bounced: false
		};
		return {
			to: Math.max(1, size - (to - size)),
			bounced: true
		};
	}
	/** The options a choice has (see SpaceAction). */
	function choiceOptions(pending) {
		switch (pending.kind) {
			case "gate": return [0, 1];
			case "mystery": return [
				0,
				1,
				2
			];
			case "inventory": return [
				0,
				1,
				2,
				3
			];
			case "binary": return [0, 1];
			case "question": return [0, 1];
		}
	}
	//#endregion
	//#region shared/space/bot.ts
	/** How often each bot answers Mission Control's questions right (so maths doesn't just beat bots). */
	const BOT_MATHS = {
		"very-easy": .6,
		easy: .75,
		medium: .9
	};
	/** How much a bot likes holding each item (for "pockets full" choices). */
	const ITEM_VALUE = {
		"rescue-beacon": 10,
		navigator: 9,
		hyperdrive: 8,
		"quantum-swap": 7,
		"warp-key": 6,
		"force-field": 6,
		booster: 4,
		"escape-pod": 4,
		"tractor-beam": 3,
		"gravity-anchor": 3,
		"space-mine": 2,
		"repair-kit": 2
	};
	/**
	* Roughly how good it is to end up on a square after moving this many steps: just the
	* wormhole, black hole, comet or mine there (not chains). Docking scores highest.
	*/
	function landingValue(s, seat, steps) {
		const r = s.rockets[seat];
		const { to } = moveTarget(s, r.position, steps);
		const size = s.board.size;
		if (to >= size) return size + 20;
		const square = s.board.squares[to];
		if (s.mines.some((m) => m.square === to && m.owner !== seat)) return to - 3;
		if (s.comet && cometTail(s.comet).includes(to)) return s.comet.head;
		if (square?.kind === "wormhole") return square.to;
		if (square?.kind === "black-hole") {
			if (r.items.includes("force-field")) return to - 1;
			if (r.items.includes("escape-pod")) return to - Math.max(1, Math.floor((to - square.to) / 2));
			return square.to;
		}
		if (square?.kind === "star") return to + 1.5;
		if (square?.kind === "gate" && square.twin > to) return square.twin;
		return to;
	}
	/** The average landing value over the six die faces, with these turn boosts. */
	function averageLanding(s, seat, boosts) {
		const t = {
			...s.turnInfo,
			...boosts
		};
		let total = 0;
		for (let die = 1; die <= 6; die++) total += landingValue(s, seat, stepsFor(s.rockets[seat], t, die).steps);
		return total / 6;
	}
	function pick(random, list) {
		return list[Math.floor(random() * list.length)];
	}
	/** The target a bot aims a hinder at: Commander and Pilot pick whoever is furthest ahead. */
	function bestTarget(s, item) {
		return validTargets(s, item).reduce((best, i) => s.rockets[i].position > s.rockets[best].position ? i : best);
	}
	function itemPlans(s, level) {
		const seat = s.turn;
		const me = s.rockets[seat];
		const size = s.board.size;
		const commander = level === "medium";
		const plain = averageLanding(s, seat, {});
		const plans = [];
		for (const item of usableItems(s)) switch (item) {
			case "rescue-beacon":
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: 10
				});
				break;
			case "repair-kit":
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: me.gravity?.kind === "heavy" || me.anchored ? 3 : 0
				});
				break;
			case "booster":
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: averageLanding(s, seat, { booster: true }) - plain
				});
				break;
			case "hyperdrive":
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: averageLanding(s, seat, { hyperdrive: true }) - plain
				});
				break;
			case "navigator": {
				let best = 1;
				let bestValue = -Infinity;
				for (let value = 1; value <= 6; value++) {
					const v = landingValue(s, seat, stepsFor(me, s.turnInfo, value).steps);
					if (v > bestValue) [best, bestValue] = [value, v];
				}
				const worth = commander && !(bestValue > size) && bestValue - plain < 12 ? 0 : bestValue - plain;
				plans.push({
					action: {
						kind: "use-item",
						item,
						value: best
					},
					worth
				});
				break;
			}
			case "warp-key": {
				const mouth = nextWormhole(s, me.position);
				const square = s.board.squares[mouth];
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: square.to - me.position - (commander ? 4 : 2)
				});
				break;
			}
			case "quantum-swap": {
				const target = bestTarget(s, item);
				const gain = s.rockets[target].position - me.position;
				plans.push({
					action: {
						kind: "use-item",
						item,
						target
					},
					worth: gain - (commander ? 5 : 3)
				});
				break;
			}
			case "tractor-beam":
			case "gravity-anchor": {
				const target = bestTarget(s, item);
				const ahead = s.rockets[target].position > me.position;
				const leader = s.rockets.every((r) => r.position <= s.rockets[target].position);
				const worth = !ahead ? 0 : item === "tractor-beam" ? 2 : 1.5;
				plans.push({
					action: {
						kind: "use-item",
						item,
						target
					},
					worth: commander && !leader ? 0 : worth
				});
				break;
			}
			case "space-mine": {
				const chasers = s.rockets.filter((r, i) => i !== seat && me.position - r.position >= 1 && me.position - r.position <= 6).length;
				plans.push({
					action: {
						kind: "use-item",
						item
					},
					worth: chasers > 0 ? 1.2 : 0
				});
				break;
			}
		}
		return plans;
	}
	/** What a bot does next, when it's its turn (or its choice). `random` gives 0–1. */
	function botAction(s, level, random) {
		if (s.phase === "choice" && s.pending) return {
			kind: "choose",
			option: botChoice(s, level, random)
		};
		if (canCharge(s)) return {
			kind: "charge",
			right: random() < BOT_MATHS[level]
		};
		if (level === "very-easy") {
			const usable = usableItems(s);
			if (usable.length > 0 && random() < .4) {
				const item = pick(random, usable);
				const targets = validTargets(s, item);
				return {
					kind: "use-item",
					item,
					...targets.length > 0 ? { target: pick(random, targets) } : {},
					...item === "navigator" ? { value: 1 + Math.floor(random() * 6) } : {}
				};
			}
			return { kind: "roll" };
		}
		const plans = itemPlans(s, level).filter((p) => p.worth >= 1);
		if (plans.length === 0) return { kind: "roll" };
		return plans.reduce((best, p) => p.worth > best.worth ? p : best).action;
	}
	function botChoice(s, level, random) {
		const pending = s.pending;
		const seat = s.turn;
		if (pending.kind === "question") return random() < BOT_MATHS[level] ? 1 : 0;
		if (level === "very-easy") return pick(random, choiceOptions(pending));
		switch (pending.kind) {
			case "gate": return pending.twin > pending.square ? 1 : 0;
			case "mystery": return Math.floor(random() * 3);
			case "binary": {
				const [a, b] = pending.dice.map((die) => landingValue(s, seat, stepsFor(s.rockets[seat], s.turnInfo, die).steps));
				return b > a ? 1 : 0;
			}
			case "inventory": {
				const items = s.rockets[seat].items;
				let worst = 0;
				items.forEach((item, i) => {
					if (ITEM_VALUE[item] < ITEM_VALUE[items[worst]]) worst = i;
				});
				return ITEM_VALUE[pending.item] > ITEM_VALUE[items[worst]] ? worst : 3;
			}
		}
	}
	//#endregion
	//#region src/games/space/soloRun.ts
	/** A bot's decision. The same question always gets the same answer, in a worker or on the page. */
	function decideBot(question) {
		const stream = randomFromSeed(`${question.seed}:bots`);
		for (let i = 0; i < question.draws; i++) stream();
		let used = 0;
		return {
			action: botAction(question.state, question.level, () => {
				used++;
				return stream();
			}),
			draws: question.draws + used
		};
	}
	//#endregion
	//#region src/games/space/botWorker.ts
	self.onmessage = (event) => {
		const { id, question } = event.data;
		try {
			self.postMessage({
				id,
				answer: decideBot(question)
			});
		} catch {
			self.postMessage({
				id,
				answer: null
			});
		}
	};
	//#endregion
})();
