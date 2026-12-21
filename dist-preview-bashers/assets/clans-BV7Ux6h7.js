import "./registry-CrLE76EO.js";
import { i as SUPABASE_URL, r as SUPABASE_PUBLISHABLE_KEY, t as supabase } from "./supabase-DvvZNEBB.js";
import { n as forgetSettings, t as readSettings } from "./classSettings-BdKcg3Cg.js";
import { t as FriendlyError } from "./profile-Cd519782.js";
//#region shared/maths/practical.ts
var YEAR_BANDS = [
	4,
	5,
	6
];
var KINDS = [
	"percent-of",
	"price-with-tax",
	"change",
	"area",
	"perimeter",
	"share-whole",
	"share-left",
	"round-up",
	"troop-cost",
	"budget-left",
	"ratio",
	"negative",
	"better-buy",
	"church-bill",
	"times"
];
/** What a teacher switches on and off. */
var TOPICS = [
	"times",
	"percentages",
	"money",
	"area",
	"division",
	"ratios",
	"rates",
	"integers"
];
var MINUS = "−";
/** A number for people: thousands commas, a proper minus sign, no trailing zeros. */
function fmt(n) {
	const rounded = Math.round(Math.abs(n) * 100) / 100;
	const [whole, decimals] = String(rounded).split(".");
	const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	return (n < 0 && rounded !== 0 ? MINUS : "") + grouped + (decimals ? `.${decimals}` : "");
}
/** Round up, ignoring the tiny errors decimals can leave behind. */
var ceil = (x) => Math.ceil(Math.round(x * 1e6) / 1e6);
var isWhole = (x) => Math.round(x * 1e6) / 1e6 === Math.round(x);
/** A steady pick from a list that depends only on the numbers, so rebuilding gives the same wording. */
var variant = (nums, count) => Math.abs(Math.round(nums.reduce((t, x, i) => t + x * (i + 3), 0))) % count;
var int = (random, lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
var choose = (random, list) => list[Math.floor(random() * list.length)];
var stepped = (random, lo, hi, step) => lo + step * Math.floor(random() * ((hi - lo) / step + 1));
var whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
var allWhole = (nums, lo, hi) => nums.every((n) => whole(n, lo, hi));
/** A total that is not an exact multiple of `per`, between lo and hi. */
function withRemainder(random, per, lo, hi) {
	for (let tries = 0; tries < 200; tries++) {
		const total = int(random, lo, hi);
		if (total % per !== 0) return total;
	}
	return lo - lo % per + 1;
}
var PERCENT_WORDS = {
	50: "half",
	25: "a quarter",
	10: "a tenth",
	20: "a fifth",
	75: "three quarters",
	12.5: "an eighth"
};
var GOODS = [
	"shield",
	"helmet",
	"belt",
	"cloak",
	"lantern",
	"rope"
];
var SUPPLIES = [
	"arrows",
	"potions",
	"scrolls",
	"torches"
];
var KIND_DEFS = {
	"percent-of": {
		topic: "percentages",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && n[0] > 0 && n[0] <= 100 && Math.round(n[0] * 10) === n[0] * 10 && whole(n[1], 1, 5e3),
		build([pct, amount], options) {
			const exact = amount * pct / 100;
			const answer = ceil(exact);
			const rounding = isWhole(exact) ? "" : " Round up to a whole number.";
			const text = [
				`What is ${fmt(pct)}% of ${fmt(amount)}?`,
				`${fmt(amount)} followers watch you win. ${fmt(pct)}% of them join your clan. How many join?`,
				`A chest holds ${fmt(amount)} gold. You may take ${fmt(pct)}% of it. How much is that?`
			][options.about === "followers" ? 1 : options.about === "loot" ? 2 : variant([pct, amount], 3)] + rounding;
			const working = [];
			if (PERCENT_WORDS[pct]) {
				const parts = pct === 75 ? 4 : Math.round(100 / pct);
				working.push(`${fmt(pct)}% is ${PERCENT_WORDS[pct]}, so divide by ${parts}${pct === 75 ? " and times by 3" : ""}.`);
				working.push(pct === 75 ? `${fmt(amount)} ÷ 4 = ${fmt(amount / 4)}, then × 3 = ${fmt(amount * 3 / 4)}.` : `${fmt(amount)} ÷ ${parts} = ${fmt(exact)}.`);
			} else {
				working.push(`1% of ${fmt(amount)} is ${fmt(amount / 100)}, so ${fmt(pct)}% is ${fmt(pct)} × ${fmt(amount / 100)}.`);
				working.push(`${fmt(pct)} × ${fmt(amount / 100)} = ${fmt(exact)}.`);
			}
			if (!isWhole(exact)) working.push(`That is ${fmt(exact)}, rounded up to ${fmt(answer)}.`);
			return {
				text,
				answer,
				working
			};
		},
		generate(band, random) {
			if (band === 4) return [choose(random, [
				10,
				25,
				50
			]), choose(random, [
				20,
				40,
				60,
				80,
				100,
				120,
				160,
				200
			])];
			if (band === 5) return [choose(random, [
				10,
				20,
				25,
				50,
				75
			]), stepped(random, 40, 400, 20)];
			return [choose(random, [
				5,
				15,
				30,
				35,
				40,
				45,
				60,
				12.5
			]), stepped(random, 80, 800, 40)];
		}
	},
	"price-with-tax": {
		topic: "percentages",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && whole(n[0], 1, 5e3) && n[1] >= 0 && n[1] <= 100 && Math.round(n[1] * 10) === n[1] * 10,
		build([price, tax], options) {
			const taxAmount = price * tax / 100;
			const exact = price + taxAmount;
			const answer = ceil(exact);
			const text = `${options.item ? `The ${options.item}` : `A ${GOODS[variant([price, tax], GOODS.length)]}`} costs ${fmt(price)} gold. The village adds ${fmt(tax)}% tax. What do you pay?` + (isWhole(exact) ? "" : " Round up to a whole gold piece.");
			const working = [`Work out the tax first: ${fmt(tax)}% of ${fmt(price)} = ${fmt(taxAmount)}.`, `Then add it on: ${fmt(price)} + ${fmt(taxAmount)} = ${fmt(exact)}.`];
			if (!isWhole(exact)) working.push(`Round up to ${fmt(answer)} gold.`);
			return {
				text,
				answer,
				unit: "gold",
				working
			};
		},
		generate(band, random) {
			if (band === 4) return [stepped(random, 20, 200, 10), 10];
			if (band === 5) return [stepped(random, 40, 400, 20), choose(random, [
				10,
				20,
				25
			])];
			return [stepped(random, 80, 720, 40), choose(random, [
				5,
				12.5,
				15,
				30
			])];
		}
	},
	change: {
		topic: "money",
		bands: YEAR_BANDS,
		valid: (n) => n.length >= 2 && n.length <= 4 && allWhole(n, 1, 1e5) && n.slice(1).reduce((t, c) => t + c, 0) <= n[0],
		build([paid, ...costs], options) {
			const total = costs.reduce((t, c) => t + c, 0);
			const answer = paid - total;
			const goods = costs.map((_, i) => GOODS[(variant([paid, ...costs], GOODS.length) + i) % GOODS.length]);
			const things = costs.length === 1 ? `${options.item ? `the ${options.item}` : `a ${goods[0]}`} that costs ${fmt(costs[0])} gold` : `${costs.map((c, i) => `a ${goods[i]} (${fmt(c)} gold)`).join(" and ")}`;
			return {
				text: `You pay ${fmt(paid)} gold for ${things}. How much change do you get?`,
				answer,
				unit: "gold",
				working: costs.length === 1 ? [`Change = what you paid − the cost.`, `${fmt(paid)} − ${fmt(costs[0])} = ${fmt(answer)}.`] : [`First add up the cost: ${costs.map(fmt).join(" + ")} = ${fmt(total)}.`, `Then take it from what you paid: ${fmt(paid)} − ${fmt(total)} = ${fmt(answer)}.`]
			};
		},
		generate(band, random) {
			if (band === 4) return [1e3, stepped(random, 50, 950, 50)];
			if (band === 5) return [1e3, stepped(random, 10, 990, 10)];
			if (random() < .5) return [1e3, int(random, 101, 999)];
			const first = int(random, 100, 499);
			return [
				1e3,
				first,
				int(random, 100, 999 - first)
			];
		}
	},
	area: {
		topic: "area",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && allWhole(n, 1, 200),
		build([w, h]) {
			const answer = w * h;
			return {
				text: `A plot of land is ${fmt(w)} squares wide and ${fmt(h)} squares long. What is its area?`,
				answer,
				unit: "squares",
				working: [`Area = width × length.`, `${fmt(w)} × ${fmt(h)} = ${fmt(answer)} squares.`]
			};
		},
		generate(band, random) {
			if (band === 4) return [int(random, 2, 6), int(random, 2, 6)];
			if (band === 5) return [int(random, 3, 12), int(random, 3, 12)];
			return [int(random, 6, 20), int(random, 5, 15)];
		}
	},
	perimeter: {
		topic: "area",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && allWhole(n, 1, 200),
		build([w, h]) {
			const answer = 2 * (w + h);
			return {
				text: `You want a fence all the way round a plot ${fmt(w)} squares wide and ${fmt(h)} squares long. How many squares long is the fence?`,
				answer,
				unit: "squares",
				working: [`Go all the way round: two widths and two lengths.`, `${fmt(w)} + ${fmt(h)} + ${fmt(w)} + ${fmt(h)} = ${fmt(answer)} squares.`]
			};
		},
		generate(band, random) {
			if (band === 4) return [int(random, 2, 8), int(random, 2, 8)];
			if (band === 5) return [int(random, 3, 15), int(random, 3, 15)];
			return [int(random, 5, 25), int(random, 5, 25)];
		}
	},
	"share-whole": {
		topic: "division",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && whole(n[0], 0, 5e3) && whole(n[1], 1, 500),
		build([total, per]) {
			const answer = Math.floor(total / per);
			const left = total - answer * per;
			return {
				text: `You have ${fmt(total)} training points. Each +1 costs ${fmt(per)} points. How many can you buy?`,
				answer,
				working: [
					`Count how many lots of ${fmt(per)} fit into ${fmt(total)}.`,
					`${fmt(answer)} × ${fmt(per)} = ${fmt(answer * per)}, and ${fmt(answer + 1)} × ${fmt(per)} = ${fmt((answer + 1) * per)} is too many.`,
					`So you can buy ${fmt(answer)}${left ? `, with ${fmt(left)} left over` : ""}.`
				]
			};
		},
		generate(band, random) {
			if (band === 4) {
				const per = choose(random, [
					2,
					3,
					4,
					5,
					10
				]);
				return [withRemainder(random, per, 11, 49), per];
			}
			if (band === 5) {
				const per = int(random, 3, 9);
				return [withRemainder(random, per, 30, 99), per];
			}
			const per = int(random, 6, 12);
			return [withRemainder(random, per, 60, 199), per];
		}
	},
	"share-left": {
		topic: "division",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && whole(n[0], 0, 5e3) && whole(n[1], 1, 500),
		build([total, per]) {
			const bought = Math.floor(total / per);
			const answer = total - bought * per;
			return {
				text: `You have ${fmt(total)} training points. Each +1 costs ${fmt(per)} points. After buying as many as you can, how many points are left over?`,
				answer,
				working: [`First find how many you can buy: ${fmt(bought)} × ${fmt(per)} = ${fmt(bought * per)}.`, `Then what is left: ${fmt(total)} − ${fmt(bought * per)} = ${fmt(answer)}.`]
			};
		},
		generate: (band, random, tables) => KIND_DEFS["share-whole"].generate(band, random, tables)
	},
	"round-up": {
		topic: "division",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && whole(n[0], 1, 5e3) && whole(n[1], 1, 500),
		build([count, cap]) {
			const answer = ceil(count / cap);
			const exact = count % cap === 0;
			return {
				text: `You have ${fmt(count)} footmen. One barracks holds ${fmt(cap)}. How many barracks do you need?`,
				answer,
				working: [`${fmt(count)} ÷ ${fmt(cap)} = ${fmt(Math.floor(count / cap))}${exact ? "" : ` with ${fmt(count % cap)} left over`}.`, exact ? `It fits exactly, so ${fmt(answer)} barracks.` : `Those ${fmt(count % cap)} left over still need a roof, so round up to ${fmt(answer)} barracks.`]
			};
		},
		generate(band, random) {
			if (band === 4) {
				const cap = choose(random, [5, 10]);
				return [withRemainder(random, cap, 6, 49), cap];
			}
			if (band === 5) {
				const cap = choose(random, [
					5,
					10,
					20
				]);
				return [withRemainder(random, cap, 21, 149), cap];
			}
			const cap = choose(random, [
				5,
				10,
				20
			]);
			return [withRemainder(random, cap, 50, 399), cap];
		}
	},
	"troop-cost": {
		topic: "money",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 3 && allWhole(n, 0, 200) && n.some((x) => x > 0),
		build([footmen, axemen, knights]) {
			const lines = [
				...footmen ? [{
					name: footmen === 1 ? "footman" : "footmen",
					n: footmen,
					cost: TROOP_COST.footman
				}] : [],
				...axemen ? [{
					name: axemen === 1 ? "axeman" : "axemen",
					n: axemen,
					cost: TROOP_COST.axeman
				}] : [],
				...knights ? [{
					name: knights === 1 ? "knight" : "knights",
					n: knights,
					cost: TROOP_COST.knight
				}] : []
			];
			const answer = lines.reduce((t, l) => t + l.n * l.cost, 0);
			const list = lines.map((l) => `${fmt(l.n)} ${l.name}`);
			const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : list[0];
			const working = lines.map((l) => `${fmt(l.n)} × ${fmt(l.cost)} = ${fmt(l.n * l.cost)} gold for the ${l.name}.`);
			if (lines.length > 1) working.push(`Add them up: ${lines.map((l) => fmt(l.n * l.cost)).join(" + ")} = ${fmt(answer)}.`);
			return {
				text: `A footman costs ${TROOP_COST.footman} gold, an axeman ${TROOP_COST.axeman} and a knight ${TROOP_COST.knight}. How much do ${joined} cost?`,
				answer,
				unit: "gold",
				working
			};
		},
		generate(band, random) {
			if (band === 4) return [
				int(random, 2, 9),
				0,
				0
			];
			if (band === 5) return [
				int(random, 2, 12),
				int(random, 1, 6),
				0
			];
			return [
				int(random, 4, 20),
				int(random, 2, 10),
				int(random, 1, 6)
			];
		}
	},
	"budget-left": {
		topic: "money",
		bands: YEAR_BANDS,
		valid: (n) => n.length >= 3 && n.length <= 6 && (n[0] === 0 || n[0] === 1) && allWhole(n.slice(1), 1, 1e5) && n.slice(2).reduce((t, c) => t + c, 0) <= n[1],
		build([unit, total, ...spent]) {
			const sum = spent.reduce((t, c) => t + c, 0);
			const answer = total - sum;
			const money = unit === 0;
			const show = (x) => money ? `${fmt(x)} gold` : `${fmt(x)}%`;
			return {
				text: money ? `You have ${show(total)}. You spend ${spent.map(show).join(", then ")}. How much is left?` : `Your workers have ${show(total)} energy today. Your buildings use ${spent.map(show).join(", ")}. How much energy is left?`,
				answer,
				unit: money ? "gold" : "%",
				working: [`Add up what is used: ${spent.map(fmt).join(" + ")} = ${fmt(sum)}.`, `Take it from the total: ${fmt(total)} − ${fmt(sum)} = ${fmt(answer)}.`]
			};
		},
		generate(band, random) {
			if (band === 4) return [
				0,
				choose(random, [
					100,
					200,
					500,
					1e3
				]),
				stepped(random, 10, 90, 10)
			];
			if (band === 5) {
				const total = choose(random, [
					200,
					500,
					1e3
				]);
				return [
					0,
					total,
					stepped(random, 10, total * .4, 10),
					stepped(random, 10, total * .4, 10)
				];
			}
			if (random() < .5) return [
				1,
				100,
				int(random, 5, 35),
				int(random, 4, 25),
				int(random, 3, 20)
			];
			return [
				0,
				1e3,
				int(random, 100, 300),
				int(random, 100, 300),
				int(random, 100, 300)
			];
		}
	},
	ratio: {
		topic: "ratios",
		bands: YEAR_BANDS,
		valid: (n) => {
			if (n.length !== 4 || !allWhole(n, 0, 5e3) || n[1] < 1 || n[2] < 1 || n[3] < 1) return false;
			if (n[0] === 0) return n[3] % n[1] === 0;
			if (n[0] === 1) return n[1] !== n[2] && n[3] % (n[1] + n[2]) === 0;
			return false;
		},
		build([mode, a, b, n]) {
			if (mode === 0) {
				const lots = n / a;
				const answer = lots * b;
				return {
					text: `For every ${fmt(a)} ${a === 1 ? "axeman" : "axemen"} there ${b === 1 ? "is" : "are"} ${fmt(b)} ${b === 1 ? "footman" : "footmen"}. If you have ${fmt(n)} ${n === 1 ? "axeman" : "axemen"}, how many footmen do you have?`,
					answer,
					working: [`${fmt(n)} axemen is ${fmt(lots)} lots of ${fmt(a)}.`, `Each lot has ${fmt(b)} footmen: ${fmt(lots)} × ${fmt(b)} = ${fmt(answer)}.`]
				};
			}
			const parts = a + b;
			const one = n / parts;
			const answer = one * Math.max(a, b);
			return {
				text: `Two members share ${fmt(n)} gold in the ratio ${fmt(a)} : ${fmt(b)}. How much does the bigger share get?`,
				answer,
				unit: "gold",
				working: [`${fmt(a)} + ${fmt(b)} = ${fmt(parts)} parts altogether, so one part is ${fmt(n)} ÷ ${fmt(parts)} = ${fmt(one)}.`, `The bigger share is ${fmt(Math.max(a, b))} parts: ${fmt(Math.max(a, b))} × ${fmt(one)} = ${fmt(answer)}.`]
			};
		},
		generate(band, random) {
			if (band === 4) return [
				0,
				1,
				int(random, 2, 5),
				int(random, 2, 6)
			];
			if (band === 5) {
				const a = int(random, 2, 5);
				let b = int(random, 1, 9);
				if (b === a) b++;
				return [
					0,
					a,
					b,
					a * int(random, 2, 8)
				];
			}
			if (random() < .5) {
				const a = int(random, 1, 6);
				let b = int(random, 1, 7);
				if (b === a) b++;
				return [
					1,
					a,
					b,
					(a + b) * int(random, 3, 12)
				];
			}
			const a = int(random, 3, 8);
			let b = int(random, 2, 12);
			if (b === a) b++;
			return [
				0,
				a,
				b,
				a * int(random, 3, 12)
			];
		}
	},
	negative: {
		topic: "integers",
		bands: [6],
		valid: (n) => n.length === 2 && allWhole(n, -1e3, 1e3) && n[1] !== 0,
		build([start, change]) {
			const answer = start + change;
			const verb = change < 0 ? `loses ${fmt(-change)} points` : `wins ${fmt(change)} points`;
			return {
				text: `The clan's score is ${fmt(start)}. In the next duel it ${verb}. What is its score now?`,
				answer,
				working: change < 0 ? [`Losing points means taking away: ${fmt(start)} − ${fmt(-change)}.`, `${fmt(start)} − ${fmt(-change)} = ${fmt(answer)}.${answer < 0 ? " Below zero, so it is a negative number." : ""}`] : [`Winning points means adding: ${fmt(start)} + ${fmt(change)}.`, `${fmt(start)} + ${fmt(change)} = ${fmt(answer)}.`]
			};
		},
		generate(_band, random) {
			for (let tries = 0; tries < 200; tries++) {
				const start = int(random, -10, 10);
				const change = int(random, -15, 15);
				if (change !== 0 && Math.abs(start + change) <= 20 && (tries > 100 || start + change < 0 || start < 0)) return [start, change];
			}
			return [3, -8];
		}
	},
	"better-buy": {
		topic: "rates",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 4 && allWhole(n, 1, 5e3) && n[0] * n[3] !== n[2] * n[1],
		build([priceA, countA, priceB, countB], options) {
			const [nameA, nameB] = options.labels ?? ["Offer A", "Offer B"];
			const noun = SUPPLIES[variant([
				priceA,
				countA,
				priceB,
				countB
			], SUPPLIES.length)];
			const answer = priceA * countB < priceB * countA ? 1 : 2;
			const rateA = priceA / countA;
			const rateB = priceB / countB;
			const each = (x) => isWhole(x) ? fmt(x) : `about ${fmt(Math.round(x * 10) / 10)}`;
			return {
				text: `${nameA}: ${fmt(countA)} ${noun} for ${fmt(priceA)} gold. ${nameB}: ${fmt(countB)} ${noun} for ${fmt(priceB)} gold. Which is cheaper for each one?`,
				answer,
				choices: [{
					value: 1,
					label: nameA
				}, {
					value: 2,
					label: nameB
				}],
				working: [
					`Find the price of one: divide the gold by the number.`,
					`${nameA}: ${fmt(priceA)} ÷ ${fmt(countA)} = ${each(rateA)} gold each. ${nameB}: ${fmt(priceB)} ÷ ${fmt(countB)} = ${each(rateB)} gold each.`,
					`${answer === 1 ? nameA : nameB} is cheaper for each one.`
				]
			};
		},
		generate(band, random) {
			if (band === 4) {
				for (let tries = 0; tries < 200; tries++) {
					const rateA = int(random, 5, 30);
					const rateB = int(random, 5, 30);
					const countA = int(random, 2, 6);
					const countB = int(random, 2, 6);
					if (Math.abs(rateA - rateB) >= 2 && countA !== countB) return [
						rateA * countA,
						countA,
						rateB * countB,
						countB
					];
				}
				return [
					60,
					3,
					50,
					5
				];
			}
			if (band === 5) {
				for (let tries = 0; tries < 200; tries++) {
					const rateA = int(random, 10, 60);
					const rateB = int(random, 10, 60);
					const countA = int(random, 2, 10);
					const countB = int(random, 2, 10);
					if (Math.abs(rateA - rateB) >= 3 && countA !== countB) return [
						rateA * countA,
						countA,
						rateB * countB,
						countB
					];
				}
				return [
					120,
					4,
					150,
					6
				];
			}
			for (let tries = 0; tries < 500; tries++) {
				const countA = int(random, 3, 12);
				const countB = int(random, 3, 12);
				const priceA = stepped(random, 50, 800, 10);
				const priceB = stepped(random, 50, 800, 10);
				const rateA = priceA / countA;
				const rateB = priceB / countB;
				if (countA !== countB && Math.abs(rateA - rateB) / Math.min(rateA, rateB) >= .08 && Math.abs(rateA - rateB) / Math.min(rateA, rateB) <= .6) return [
					priceA,
					countA,
					priceB,
					countB
				];
			}
			return [
				500,
				7,
				750,
				8
			];
		}
	},
	"church-bill": {
		topic: "money",
		bands: YEAR_BANDS,
		valid: (n) => n.length >= 2 && n.length <= 8 && whole(n[0], 1, 1e3) && allWhole(n.slice(1), 1, 100),
		build([per, ...levels]) {
			const bills = levels.map((l) => (l + 1) * per);
			const answer = bills.reduce((t, b) => t + b, 0);
			const who = levels.length === 1 ? `1 member (level ${levels[0]})` : new Set(levels).size === 1 ? `${levels.length} members (all level ${levels[0]})` : `${levels.length} members (levels ${levels.slice(0, -1).join(", ")} and ${levels[levels.length - 1]})`;
			return {
				text: `The Church wakes a member for (level + 1) × ${fmt(per)} gold. You need to wake ${who}. What is the bill?`,
				answer,
				unit: "gold",
				working: [`Each member costs (level + 1) × ${fmt(per)}: ${levels.map((l, i) => `(${l} + 1) × ${fmt(per)} = ${fmt(bills[i])}`).join("; ")}.`, bills.length > 1 ? `Add them up: ${bills.map(fmt).join(" + ")} = ${fmt(answer)}.` : `The bill is ${fmt(answer)}.`]
			};
		},
		generate(band, random) {
			if (band === 4) {
				const level = int(random, 1, 9);
				return [10, ...Array.from({ length: int(random, 2, 3) }, () => level)];
			}
			if (band === 5) return [10, ...Array.from({ length: int(random, 2, 3) }, () => int(random, 2, 12))];
			return [10, ...Array.from({ length: int(random, 3, 4) }, () => int(random, 3, 18))];
		}
	},
	times: {
		topic: "times",
		bands: YEAR_BANDS,
		valid: (n) => n.length === 2 && allWhole(n, 0, 12),
		build([a, b]) {
			const answer = a * b;
			return {
				text: `${a} × ${b} = ?`,
				answer,
				working: [`${a} × ${b} = ${answer}.`]
			};
		},
		generate(band, random, tables) {
			return [choose(random, tables.length ? tables : [
				2,
				5,
				10
			]), int(random, 2, band === 4 ? 10 : 12)];
		}
	}
};
/** Gold each kind of troop costs (the rule sheet's table; footmen 15, axemen 30, knights 60). */
var TROOP_COST = {
	footman: 15,
	axeman: 30,
	knight: 60
};
/** The kinds that can be asked at a year band, optionally only from these topics. */
function kindsFor(band, topics = TOPICS) {
	return KINDS.filter((k) => KIND_DEFS[k].bands.includes(band) && topics.includes(KIND_DEFS[k].topic));
}
var isKind = (x) => typeof x === "string" && KINDS.includes(x);
/** True if these numbers make a sensible question of this kind. */
function isValidSpec(spec) {
	const def = isKind(spec.kind) ? KIND_DEFS[spec.kind] : void 0;
	return !!def && Array.isArray(spec.nums) && spec.nums.every((n) => typeof n === "number" && Number.isFinite(n)) && def.valid(spec.nums);
}
/** Make the question from its kind and numbers. Throws if the numbers don't make sense. */
function buildQuestion(kind, nums, options = {}) {
	if (!isValidSpec({
		kind,
		nums
	})) throw new Error(`Bad numbers for a "${kind}" question: ${JSON.stringify(nums)}`);
	const def = KIND_DEFS[kind];
	return {
		kind,
		nums: [...nums],
		topic: def.topic,
		...def.build(nums, options)
	};
}
/** Pick the numbers for a question of one kind at a year band. */
function generateSpec(kind, band, random, tables = []) {
	const def = KIND_DEFS[kind];
	if (!def.bands.includes(band)) throw new Error(`"${kind}" questions are not asked at Year ${band}`);
	return {
		kind,
		nums: def.generate(band, random, tables)
	};
}
/** A whole question at a band: pick the numbers, then build it. */
function generateQuestion(kind, band, random, tables = []) {
	const spec = generateSpec(kind, band, random, tables);
	return buildQuestion(spec.kind, spec.nums);
}
/** Check a typed or tapped answer. A missing answer ("No thanks") counts as not right. */
function markAnswer(q, given) {
	return typeof given === "number" && Number.isFinite(given) && given === q.answer;
}
var DEFAULT_PRACTICAL_SETTINGS = {
	enabledTopics: TOPICS.filter((t) => t !== "integers" && t !== "times"),
	yearBand: 5,
	enabledTables: [
		2,
		3,
		4,
		5,
		6,
		7,
		8,
		9,
		10
	]
};
/** Settings from anything saved (or nothing): unknown topics, bad bands and bad tables fall back to the defaults. */
function readPracticalSettings(raw) {
	const obj = raw && typeof raw === "object" ? raw : {};
	const topics = Array.isArray(obj.enabledTopics) ? TOPICS.filter((t) => obj.enabledTopics.includes(t)) : DEFAULT_PRACTICAL_SETTINGS.enabledTopics;
	const band = YEAR_BANDS.find((b) => b === obj.yearBand) ?? DEFAULT_PRACTICAL_SETTINGS.yearBand;
	const tables = Array.isArray(obj.enabledTables) ? [...new Set(obj.enabledTables.filter((t) => typeof t === "number" && Number.isInteger(t) && t >= 1 && t <= 12))].sort((a, b) => a - b) : DEFAULT_PRACTICAL_SETTINGS.enabledTables;
	return {
		enabledTopics: [...topics],
		yearBand: band,
		enabledTables: tables.length ? tables : [...DEFAULT_PRACTICAL_SETTINGS.enabledTables]
	};
}
/** Is a topic being asked at this year band? (Switched on, and has a kind for the band.) */
var topicAvailable = (settings, topic) => settings.enabledTopics.includes(topic) && kindsFor(settings.yearBand, [topic]).length > 0;
/** Pick a kind: first a switched-on topic, then one of its kinds, so each topic is asked about equally. Null if nothing is on. */
function pickKind(settings, random) {
	const topics = TOPICS.filter((t) => topicAvailable(settings, t));
	if (topics.length === 0) return null;
	const topic = choose(random, topics);
	return choose(random, kindsFor(settings.yearBand, [topic]));
}
/** A random question of the teacher's topics and year band, or null if all topics are off. */
function pickQuestion(settings, random) {
	const kind = pickKind(settings, random);
	return kind ? generateQuestion(kind, settings.yearBand, random, settings.enabledTables) : null;
}
//#endregion
//#region shared/clans/config.ts
/** Every tuning number for Clan Quest in one place, so the game can be balanced without hunting through code. */
var CONFIG = {
	maxLevel: 20,
	statCap: 60,
	pointsPerLevel: 12,
	minMembers: 4,
	maxMembers: 6,
	startGold: 200,
	fightsPerDay: 8,
	maxRounds: 8,
	/** Percent added to monster supply prices (a fixed village tax). */
	shopTax: 10,
	/** Percent off an item when the Market's maths question is answered right. */
	shopDiscount: 10,
	/** Church: gold to wake someone is (level + 1) times this. */
	churchPerLevel: 10,
	/** The first this-many wake-ups each day cost nothing. */
	freeWakesPerDay: 1,
	/** Training points to raise a stat by 1; each Training Hall level makes it 1 cheaper (never below 1). */
	trainCost: {
		agility: 3,
		dexterity: 3,
		strength: 3,
		wisdom: 3,
		armor: 5,
		charisma: 6
	},
	/** Points for one HP purchase and one SP purchase, and what each gives. */
	hpBuy: {
		cost: 2,
		amount: 4
	},
	spBuy: {
		cost: 2,
		amount: 3
	},
	/** After each fight survivors get back this share of their missing HP and SP. */
	betweenFightHeal: .5,
	/** Mines deeper than `xpBoostFrom` give more experience per hit: multiplied by 1 + (depth - xpBoostFrom) times `xpDepthBoost`. */
	xpBoostFrom: 8,
	xpDepthBoost: .25,
	/** Experience for a buff, debuff or tie-up spell that lands, before the depth boost (a heal earns by HP healed, like a hit by damage). */
	xpSupport: 2,
	/** When a fight ends, every member still standing gets at least this share of the standing members' average experience, so a healer keeps up with the hitters. */
	xpShare: .5,
	/** Experience: 30 to reach level 2, then 10 more for each level, but never more than this for one level. */
	xpLevelCap: 90,
	/** Experience: total needed to reach `level` (level 1 needs none). */
	xpToReach(level) {
		let total = 0;
		for (let l = 1; l < level; l++) total += Math.min(CONFIG.xpLevelCap, 30 + 10 * (l - 1));
		return total;
	},
	/** Mine depth hints, as depth minus the clan's average level (simulator, 27 Oct 2026, the smarter fight plan: a mixed clan wins 99% at -1, 94% at +1, 87% at +3, 84% at +4; an all-fighters clan 15-25 points fewer). */
	depthHint: {
		easyUpTo: -1,
		justRightUpTo: 1,
		toughUpTo: 3
	},
	/** The empire and "My Village". Every number is here. */
	empire: {
		/** Upgrades a clan may make a day, in total, across all its buildings. */
		buildsPerDay: 2,
		/** Builds not used pile up, up to this many extra (so at most buildsPerDay + this are available on one day). */
		buildsSavedMax: 4,
		/**
		* The eight buildings. `max` is the top level; going up to level n costs `base` times n gold, from the clan purse.
		* `per` is what each level does, in percent (or gold for the strongroom). The Training Hall, Smithy and Church keep their
		* old effects (trainCost, the shop and churchPerLevel/freeWakes read the level), so they have no `per`.
		*/
		buildings: {
			trainingHall: {
				max: 5,
				base: 50,
				per: 0
			},
			smithy: {
				max: 6,
				base: 50,
				per: 0
			},
			church: {
				max: 3,
				base: 50,
				per: 0
			},
			barracks: {
				max: 5,
				base: 50,
				per: 0
			},
			walls: {
				max: 5,
				base: 50,
				per: 10
			},
			tower: {
				max: 5,
				base: 50,
				per: 10
			},
			forge: {
				max: 5,
				base: 50,
				per: 10
			},
			strongroom: {
				max: 5,
				base: 50,
				per: 5
			}
		},
		/** The width of each building's plan; its length is the level plus `planLengthExtra` (the area and fence moment). */
		planWidth: {
			trainingHall: 4,
			smithy: 3,
			church: 4,
			barracks: 3,
			walls: 2,
			tower: 2,
			forge: 3,
			strongroom: 2
		},
		planLengthExtra: 2,
		/** Gold for one troop (the same numbers the troop-cost question uses). */
		troopCost: TROOP_COST,
		/** How many of each troop one level of Barracks holds. */
		troopCap: {
			footman: 20,
			axeman: 10,
			knight: 5
		},
		/** How much each troop counts for in a battle (a knight is worth four footmen, like its price). */
		troopMight: {
			footman: 1,
			axeman: 2,
			knight: 4
		},
		battle: {
			/** Every battle is this many rounds and asks for this much loot (a percent); the only choice is the push. */
			rounds: 3,
			loot: 10,
			/** The most rounds `battle()` itself will play (a test or a sum may ask for more than the fixed 3). */
			maxRounds: 5,
			/** A side loses about this share of its strength each round. */
			roundDamage: .25,
			/** `hit` scales the damage you do, `takes` the damage you suffer. */
			push: {
				careful: {
					hit: .6,
					takes: .6
				},
				steady: {
					hit: 1,
					takes: 1
				},
				bold: {
					hit: 1.5,
					takes: 1.5
				}
			},
			/** Each round's luck: a side does between `min`% and `min + span - 1`% of its usual damage. */
			luck: {
				min: 60,
				span: 80
			},
			/** The defenders give way if they end the battle down to this share of where they began (and worse off than the attackers). */
			retreatAt: .5,
			/** Of the troops who were hurt, this share do not come home. */
			lossShare: .25,
			lootChoices: [
				5,
				10,
				15,
				20
			]
		},
		raids: { 
		/** Raids on computer kingdoms a day. (Raids on classmates are CONFIG.classRaids.) */
kingdomPerDay: 1 },
		/** What the old (pre-village) empire cost, so `upgradeSave` can give the right gold back. Nothing else reads this. */
		legacy: {
			plotSide: {
				min: 2,
				max: 6
			},
			landPerSquare: 2,
			fencePerUnit: 1,
			/** Old building prices in gold, and the most of each a clan could have. */
			buildings: {
				barracks: {
					gold: 100,
					max: 12
				},
				walls: {
					gold: 40,
					max: 5
				},
				tower: {
					gold: 60,
					max: 5
				},
				steelMill: {
					gold: 120,
					max: 3
				},
				stables: {
					gold: 100,
					max: 3
				},
				gymnasium: {
					gold: 100,
					max: 2
				},
				developersHall: {
					gold: 150,
					max: 3
				}
			}
		}
	},
	/**
	* Village Raids on classmates (docs/CLANS-PVP-PLAN.md, James 17 Nov 2026). Nobody loses anything: rewards are made by the
	* game. `power` sizes a clan up to suggest rivals (heroes' levels, building levels, army might); `light` is how much
	* stronger or weaker a rival is for "Should win" and "Tough". The siege knocks up to `siege.most` off the defenders' HP
	* (a right answer times `rightBoost`); their Tower takes `towerPerLevel` a level off the raiders' HP first.
	*/
	classRaids: {
		perDay: 3,
		suggested: 3,
		power: {
			heroLevel: 10,
			buildingLevel: 3,
			mightPer: 5
		},
		light: {
			easy: .8,
			tough: 1.25
		},
		siege: {
			most: .3,
			rightBoost: 1.25,
			towerPerLevel: .03,
			forgePer: .1,
			wallsPer: .1,
			base: 10
		},
		reward: {
			won: {
				gold: 40,
				banners: 3
			},
			wonTough: {
				gold: 60,
				banners: 4
			},
			lost: {
				gold: 10,
				banners: 1
			},
			held: {
				gold: 20,
				banners: 2
			}
		},
		/** A village that holds is paid for this many holds a day. */
		heldPaidPerDay: 3,
		/** Extra gold on every raid won or held, for each Strongroom level. */
		strongroomGold: 5
	},
	/** Quests (stage C.4 part C): one a day, small rewards next to the Mines (a fight earns about 50 gold and 4-13 followers). */
	quests: {
		perDay: 1,
		/** The best charisma in the clan has to reach `open` for a charm choice, `high` for a very charming one. */
		charm: {
			open: 8,
			high: 11
		},
		/** What "small", "medium" and "big" mean in a quest. Points go to every member. */
		reward: {
			gold: {
				small: 15,
				medium: 30,
				big: 50
			},
			followers: {
				small: 3,
				medium: 7,
				big: 12
			},
			points: {
				small: 1,
				medium: 2,
				big: 3
			}
		},
		/** A found item is this tier of the finder's line; if everyone already has that or better, the clan gets half its price in gold. */
		itemTier: 2
	},
	/**
	* The OLD class village (stage C.6 part A; no longer used by the game, kept so the SQL parity test and the old night job still have these numbers). The class built these with the village chest; building to level n costs
	* `base` times n gold. Training Hall and Smithy already work in the rules; each Church level gives one more free wake-up a day.
	* The same costs are in the SQL function clan_village_cost (a test keeps them equal). `order` breaks a tie in the vote.
	*/
	village: {
		trainingHall: {
			max: 5,
			base: 300
		},
		smithy: {
			max: 6,
			base: 250
		},
		church: {
			max: 3,
			base: 400
		},
		order: [
			"trainingHall",
			"smithy",
			"church"
		],
		/** The most gold anyone can give the chest in one go. */
		giveMax: 1e5
	},
	/**
	* Fame and points (stage C.6 part B). Fame is earned, never lost, and never comes from maths scores. Points sit inside the hub's
	* 40-a-day cap; raids earn fame but no points. `minesPerPoint`: every 3rd mine fight won is a point (a boss is worth `boss`
	* and does not count toward the 3). The village rewards go to everyone who voted in the week the class built a building.
	* The same numbers are in the SQL function clan_reward_rules (a test keeps them equal).
	*/
	rewards: {
		fame: {
			mineWin: 1,
			bossWin: 5,
			warWin: 2,
			kingdomRaidWin: 2,
			classRaidWin: 3,
			villageBuilt: 10
		},
		points: {
			minesPerPoint: 3,
			boss: 3,
			war: 2,
			villageBuilt: 5
		},
		/**
		* Fame for beating the same boss again this season: the 1st win gets the first number, the 2nd the next, and from the
		* last number on every win gets that. Each boss has its own count, and a new season starts them all again.
		*/
		bossFameEachTime: [
			5,
			4,
			3,
			2,
			1
		],
		/** Mine fights a day a teacher may choose (the default is `fightsPerDay`). */
		fightsPerDayRange: {
			min: 1,
			max: 30
		}
	},
	/**
	* The season (5 weeks, days are 1-based: day 1 to `length`). From day `warnFrom` to the end (the "last two weeks")
	* raids on classmates rest. From day `monsterFrom` it is monster week (used later). Finishing the village earns `villageReward`.
	*/
	season: {
		length: 35,
		warnFrom: 22,
		monsterFrom: 29,
		villageReward: {
			fame: 50,
			points: 10
		}
	},
	/**
	* The season monster (part 2 of the season goals). One try a day in monster week. The village fights first (the siege knocks a
	* share off the monster's HP), then the four members fight it. Each lost try leaves it `tiredPerLoss` weaker, up to `tiredMax`.
	* Tuned with `npm run clans:sim -- --days 28 --empire 1 --monster 1 --play 4` (James, 28 Oct 2026: a strong clan should win about 40%
	* of its first tries). Simulator, 28 Oct 2026, first try / after 2 losses / after 4: a clan playing 4 days a week (about level 15,
	* village about 35 of 39) about 40% / 85% / 98%; every day (level 18 to 20, whole village) nearly always; 3 days a week (level 9) 0% / 0% / about 5%.
	*/
	monster: {
		/** HP before the siege and stats. Every monster shares them; only the big move differs. */
		hp: 1250,
		stats: {
			agility: 25,
			dexterity: 22,
			strength: 60,
			wisdom: 14,
			armor: 12,
			charisma: 0
		},
		/** Stats stop at `statCap`, so the monster's hits are multiplied by this instead (big moves too). Tiredness lowers it. */
		power: 1.5,
		/** Its gold and experience are worked out as if it lived at this mine depth. */
		depth: 12,
		/** A monster fight can last this many rounds; after that the monster stomps off for the night (a loss). */
		rounds: 12,
		/** Every this-many rounds the monster uses its big move, and warns the round before. */
		bigEvery: 3,
		/** The big moves' damage, as a multiple of a normal hit (boulder and icy breath on one member, slam on everyone). */
		boulder: 2.2,
		slam: .7,
		breath: 1,
		/** Each Walls level cuts the damage the monster does by this percent. */
		wallsCut: 4,
		/** Each lost try leaves the monster this share weaker (HP, strength), up to `tiredMax`. */
		tiredPerLoss: .1,
		tiredMax: .4,
		/** The siege: the army's share (full army of `fullMight`, more with the Forge), the tower's share per level, fire arrows, the maths. */
		siege: {
			armyShare: .22,
			fullMight: 300,
			towerShare: .03,
			arrowShare: .025,
			rightAnswer: 1.2,
			most: .6
		},
		/** A potion heals this share of a member's HP. */
		potionHeal: .5,
		/** Monster supplies (sold from day `warnFrom`): price before tax, and the most a clan can hold. */
		supplies: {
			arrows: {
				price: 900,
				max: 3
			},
			potions: {
				price: 1100,
				max: 4
			},
			net: {
				price: 1800,
				max: 1
			}
		},
		/** Beating the monster (the first time each season). */
		reward: {
			fame: 100,
			points: 10
		}
	},
	/** How much a Battle Cry answer adds. */
	battleCryDamage: 1.25,
	battleCryHeal: .2
};
//#endregion
//#region shared/clans/rewards.ts
/**
* What a request earns (stage C.6 part B): fame, points and the counts the eight achievements are measured by.
*
* The rules make an `Earned` (counts only) for a request after the server has replayed and paid it, and keep it inside the
* result that is saved. A database trigger turns the counts into fame, points and achievements in the same transaction as the
* save, so a request earns once however many times it is sent. The browser can never supply one. The numbers are in
* `CONFIG.rewards`; the same ones are in the SQL function clan_reward_rules (a test keeps them equal).
*/
/** Fame for these counts. Never negative. */
function fameFor(e) {
	const f = CONFIG.rewards.fame;
	return (e.wins ?? 0) * f.mineWin + (e.bossFame ?? (e.bosses ?? 0) * f.bossWin) + (e.wars ?? 0) * f.warWin + (e.kingdomRaids ?? 0) * f.kingdomRaidWin + (e.classRaids ?? 0) * f.classRaidWin;
}
/** Fame for the next win over the boss at `depth` this season (5, then 4, 3, 2, and 1 from then on). */
function nextBossFame(clan, depth, season) {
	const list = CONFIG.rewards.bossFameEachTime;
	const before = clan.bossWins?.season === season ? clan.bossWins.byDepth[depth] ?? 0 : 0;
	return list[Math.min(before, list.length - 1)] ?? 0;
}
/** Count a win over the boss at `depth` this season, and return the fame it earns. */
function recordBossWin(clan, depth, season) {
	const fame = nextBossFame(clan, depth, season);
	const byDepth = clan.bossWins?.season === season ? { ...clan.bossWins.byDepth } : {};
	byDepth[depth] = (byDepth[depth] ?? 0) + 1;
	clan.bossWins = {
		season,
		byDepth
	};
	return fame;
}
var NO_STATS = {
	mineWins: 0,
	bossWins: 0,
	warWins: 0,
	kingdomRaids: 0,
	classRaids: 0,
	cries: 0,
	villageBuilt: 0,
	monsterSlain: 0
};
/** Add what a request earned to the lifetime counts. */
function addEarned(stats, e) {
	return {
		...stats,
		mineWins: stats.mineWins + (e.wins ?? 0),
		bossWins: stats.bossWins + (e.bosses ?? 0),
		warWins: stats.warWins + (e.wars ?? 0),
		kingdomRaids: stats.kingdomRaids + (e.kingdomRaids ?? 0),
		classRaids: stats.classRaids + (e.classRaids ?? 0),
		cries: stats.cries + (e.cries ?? 0)
	};
}
/** The achievements. The same ids, names, measures and goals are in the migration (a test keeps them equal). */
var ACHIEVEMENTS = [
	{
		id: "cq-first-win",
		name: "First win in the Mines",
		emoji: "⚔️",
		measure: "clan_wins",
		goal: 1,
		how: "Win a fight in the Mines."
	},
	{
		id: "cq-first-boss",
		name: "Boss beaten",
		emoji: "👹",
		measure: "clan_bosses",
		goal: 1,
		how: "Beat a boss deep in the Mines."
	},
	{
		id: "cq-level-10",
		name: "Clan member at level 10",
		emoji: "🛡️",
		measure: "clan_level",
		goal: 10,
		how: "Get a clan member to level 10."
	},
	{
		id: "cq-level-20",
		name: "Clan member at level 20",
		emoji: "🏅",
		measure: "clan_level",
		goal: 20,
		how: "Get a clan member to level 20."
	},
	{
		id: "cq-buildings-5",
		name: "Five buildings",
		emoji: "🏰",
		measure: "clan_buildings",
		goal: 5,
		how: "Have five different buildings in your village."
	},
	{
		id: "cq-first-war",
		name: "Friendly War win",
		emoji: "🤝",
		measure: "clan_wars",
		goal: 1,
		how: "Win a Friendly War."
	},
	{
		id: "cq-village",
		name: "Village builders: a level 3 building",
		emoji: "🔨",
		measure: "clan_village",
		goal: 1,
		how: "Take a building in your village to level 3."
	},
	{
		id: "cq-cries-50",
		name: "Loud and right: 50 Battle Cries",
		emoji: "📣",
		measure: "clan_cries",
		goal: 50,
		how: "Get 50 Battle Cry questions right."
	},
	{
		id: "cq-master-builder",
		name: "Master Builder",
		emoji: "🏰",
		measure: "clan_village",
		goal: 2,
		how: "Take every building in your village to its top level."
	},
	{
		id: "cq-giant-slayer",
		name: "Giant Slayer",
		emoji: "🗡️",
		measure: "clan_monster",
		goal: 1,
		how: "Beat the season monster in the last week of a season."
	}
];
/** How far along each measure is, from the clan and its lifetime counts. */
function measures(clan, stats) {
	const levels = clan.empire?.version === 2 ? Object.values(clan.empire.levels) : [];
	return {
		clan_wins: stats.mineWins + stats.bossWins,
		clan_bosses: stats.bossWins,
		clan_level: clan.members.reduce((best, m) => Math.max(best, m.level), 0),
		clan_buildings: levels.filter((n) => n > 0).length,
		clan_wars: stats.warWins,
		clan_village: stats.villageBuilt,
		clan_cries: stats.cries,
		clan_monster: stats.monsterSlain ?? 0
	};
}
/** The ids of the achievements these measures have reached. */
function reached(m) {
	return ACHIEVEMENTS.filter((a) => m[a.measure] >= a.goal).map((a) => a.id);
}
//#endregion
//#region shared/clans/rng.ts
/** A number from 0 up to (not including) 1. */
function nextFloat(holder) {
	holder.rng = holder.rng + 1831565813 | 0;
	let t = holder.rng;
	t = Math.imul(t ^ t >>> 15, t | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
/** A whole number from 0 up to (not including) n. */
function roll(holder, n) {
	return Math.floor(nextFloat(holder) * n);
}
//#endregion
//#region shared/clans/types.ts
var STATS = [
	"agility",
	"dexterity",
	"strength",
	"wisdom",
	"armor",
	"charisma"
];
/** The season monsters, in turn (season 1 the giant, 2 the golem, 3 the troll, then round again). */
var MONSTER_KINDS = [
	"giant",
	"golem",
	"troll"
];
var TROOP_KINDS = [
	"footman",
	"axeman",
	"knight"
];
/** The eight buildings of "My Village". Each has a level from 0 (not built) up to its own maximum. */
var VILLAGE_BUILDINGS = [
	"trainingHall",
	"smithy",
	"church",
	"barracks",
	"walls",
	"tower",
	"forge",
	"strongroom"
];
//#endregion
//#region shared/clans/empire.ts
/**
* The empire ("My Village"): eight buildings with levels, troops, six computer kingdoms, battles,
* and Friendly War (raids on classmates are raids.ts). Plain data and plain functions, like
* `fight.ts`: a battle is settled in one go from two armies, a battle plan and a seed, so the
* same inputs always give the same answer and the server can replay it.
*
* There is one purse, `clan.gold`: it pays for upgrades and troops. `empire.levels` is the truth about building levels;
* `clan.village` is only a copy of three of them, refreshed by `syncVillage`.
* Every number is in `config.ts` (CONFIG.empire).
*/
var E = CONFIG.empire;
var ok$1 = { ok: true };
var no$1 = (why, say) => ({
	ok: false,
	why,
	say
});
var noTroops = () => ({
	footman: 0,
	axeman: 0,
	knight: 0
});
var noLevels = () => ({
	trainingHall: 0,
	smithy: 0,
	church: 0,
	barracks: 0,
	walls: 0,
	tower: 0,
	forge: 0,
	strongroom: 0
});
function newEmpire(day = 1) {
	return {
		version: 2,
		levels: noLevels(),
		buildsToday: 0,
		troops: noTroops(),
		day,
		createdDay: day,
		raidsToday: 0,
		kingdomRaidsToday: 0,
		shieldUntil: 0,
		raidedToday: []
	};
}
var BUILDING_NAMES = {
	trainingHall: "Training Hall",
	smithy: "Smithy",
	church: "Church",
	barracks: "Barracks",
	walls: "Walls",
	tower: "Tower",
	forge: "Forge",
	strongroom: "Strongroom"
};
var BUILDING_BLURBS = {
	trainingHall: "Training is cheaper for everyone in your clan.",
	smithy: "The shop sells better things.",
	church: "One more free wake-up a day.",
	barracks: "Room for 20 footmen, 10 axemen and 5 knights for each level.",
	walls: "When other clans raid you, their army breaks through 10% less for each level. The monster hits softer too.",
	tower: "Shoots raiders before they reach your heroes (3% of their health for each level), and fires at the monster.",
	forge: "Your army hits 10% harder for each level, in raids and sieges.",
	strongroom: "Each level adds 5 gold to every Village Raid you win, and every raid your village holds."
};
var TROOP_NAMES = {
	footman: {
		one: "footman",
		many: "footmen"
	},
	axeman: {
		one: "axeman",
		many: "axemen"
	},
	knight: {
		one: "knight",
		many: "knights"
	}
};
/** True if this save still has to go through `upgradeSave` (an old empire, or none at all). */
var needsUpgrade = (clan) => clan.empire?.version !== 2;
var maxLevel = (b) => E.buildings[b].max;
var clampLevel = (b, n) => typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(maxLevel(b), Math.floor(n))) : 0;
/** Gold an old plot cost to develop, at full price (no Developer's Hall discount). */
var oldPlotPrice = (width, length) => width * length * E.legacy.landPerSquare + 2 * (width + length) * E.legacy.fencePerUnit;
/**
* Convert a saved clan to the "My Village" shape. Pure (the clan that comes in is not changed) and idempotent: a clan
* whose empire already has `version: 2` comes back as an unchanged copy, so a save is converted only once.
*
* - Vault gold goes into the purse.
* - Training Hall, Smithy and Church take the levels of the class (group) village passed in, or the clan's own `village` if none.
* - Barracks, Walls and Tower keep their count of buildings as a level, Steel Mills become the Forge, all capped at the top level.
* - Spare developed plots (no building) give back their develop price; Stables, Gymnasiums and Developer's Halls give back their gold price.
*   Wild and claimed land gives nothing.
* - Troops, the day, raid counts, shield and who was raided today are kept.
*/
function upgradeSave(clan, groupVillage) {
	const copy = structuredClone(clan);
	if (copy.empire?.version === 2) return copy;
	const old = copy.empire;
	const from = {
		...copy.village,
		...groupVillage ?? {}
	};
	const levels = noLevels();
	for (const b of [
		"trainingHall",
		"smithy",
		"church"
	]) levels[b] = clampLevel(b, from[b]);
	const e = newEmpire(old?.day ?? 1);
	if (old) {
		const count = (kind) => (old.plots ?? []).filter((p) => p.building === kind).length;
		let refund = Math.max(0, Math.floor(old.vault ?? 0));
		for (const [oldKind, b] of [
			["barracks", "barracks"],
			["walls", "walls"],
			["tower", "tower"],
			["steelMill", "forge"]
		]) {
			levels[b] = clampLevel(b, count(oldKind));
			refund += Math.max(0, count(oldKind) - levels[b]) * E.legacy.buildings[oldKind].gold;
		}
		for (const p of old.plots ?? []) if (!p.building) refund += oldPlotPrice(p.width, p.length);
		for (const kind of [
			"stables",
			"gymnasium",
			"developersHall"
		]) refund += count(kind) * E.legacy.buildings[kind].gold;
		copy.gold += refund;
		e.troops = {
			...noTroops(),
			...old.troops
		};
		e.createdDay = old.createdDay;
		e.raidsToday = old.raidsToday;
		e.kingdomRaidsToday = old.kingdomRaidsToday;
		e.shieldUntil = old.shieldUntil;
		e.raidedToday = [...old.raidedToday ?? []];
	}
	e.levels = levels;
	copy.empire = e;
	syncVillage(copy);
	return copy;
}
/** The clan's empire, made the first time it is needed. An old-shape empire is converted on the spot (using the clan's own `village`). */
function empireOf(clan) {
	if (!clan.empire || clan.empire.version !== 2) {
		const up = upgradeSave(clan);
		clan.gold = up.gold;
		clan.village = up.village;
		clan.empire = up.empire;
	}
	return clan.empire;
}
/** The level of one building. */
var levelOf = (clan, b) => empireOf(clan).levels[b];
/** Refresh `clan.village` (the copy of the Training Hall, Smithy and Church levels) from the empire. */
function syncVillage(clan) {
	const l = empireOf(clan).levels;
	clan.village = {
		trainingHall: l.trainingHall,
		smithy: l.smithy,
		church: l.church
	};
}
/** Gold to take `b` up to level `toLevel`: the base price times the level. */
var upgradeCost = (b, toLevel) => E.buildings[b].base * toLevel;
/** Builds left to use: today's that are not done yet, plus the saved ones. */
var buildsLeft = (e) => Math.max(0, E.buildsPerDay - e.buildsToday) + (e.buildsSaved ?? 0);
/** All the levels the village could ever have (39). */
var VILLAGE_TOTAL = VILLAGE_BUILDINGS.reduce((t, b) => t + E.buildings[b].max, 0);
/** The levels built so far, added up (the "Village 23 / 39" number). Same as `levelTotal`. */
var villageLevels = (e) => levelTotal(e);
/** True when every building is at its top level. */
var villageComplete = (e) => VILLAGE_BUILDINGS.every((b) => e.levels[b] >= maxLevel(b));
/** Can this building go up a level now, and what stops it? */
function canUpgrade(clan, b) {
	const e = empireOf(clan);
	if (!VILLAGE_BUILDINGS.includes(b)) return no$1("building", "Pick one of the buildings in your village.");
	const level = e.levels[b];
	if (level >= maxLevel(b)) return no$1("max", `The ${BUILDING_NAMES[b]} is already as big as it can be.`);
	if (buildsLeft(e) <= 0) return no$1("builds", "Your builders have done every job they can. They start again tomorrow!");
	const cost = upgradeCost(b, level + 1);
	if (clan.gold < cost) return no$1("gold", `The ${BUILDING_NAMES[b]} (level ${level + 1}) costs ${cost} gold and the clan has ${clan.gold}.`);
	return ok$1;
}
/** Pay for one level of a building from the purse. Uses one of today's builds first, a saved one only when today's are gone. */
function upgrade(clan, b) {
	const can = canUpgrade(clan, b);
	if (!can.ok) return can;
	const e = empireOf(clan);
	clan.gold -= upgradeCost(b, e.levels[b] + 1);
	e.levels[b]++;
	if (e.buildsToday < E.buildsPerDay) e.buildsToday++;
	else e.buildsSaved = Math.max(0, (e.buildsSaved ?? 0) - 1);
	syncVillage(clan);
	if (b === "barracks") joinFollowers(clan);
	return ok$1;
}
var capacity = (e, kind) => e.levels.barracks * E.troopCap[kind];
var room = (e, kind) => Math.max(0, capacity(e, kind) - e.troops[kind]);
var troopBillOf = (troops) => TROOP_KINDS.reduce((t, k) => t + troops[k] * E.troopCost[k], 0);
/** Buy troops from the purse, as far as the Barracks have room. */
function buyTroops(clan, kind, n) {
	const e = empireOf(clan);
	if (!Number.isInteger(n) || n < 1) return no$1("amount", "Pick how many to buy.");
	if (room(e, kind) < n) return no$1("room", `The barracks have room for ${room(e, kind)} more ${TROOP_NAMES[kind].many}.`);
	const cost = n * E.troopCost[kind];
	if (clan.gold < cost) return no$1("gold", `That costs ${cost} gold and the clan has ${clan.gold}.`);
	clan.gold -= cost;
	e.troops[kind] += n;
	return ok$1;
}
/**
* Followers join by themselves: as footmen, as far as the Barracks have room. The rest stay as followers
* (and join later, when there is room). Returns how many joined.
*/
function joinFollowers(clan) {
	const e = empireOf(clan);
	const joined = Math.min(Math.max(0, clan.followers), room(e, "footman"));
	e.troops.footman += joined;
	clan.followers -= joined;
	return joined;
}
/**
* A new day for the empire: fresh builds and raids. Builds not used (today's, and a full set for each day `missedDays` skipped)
* are saved, up to `buildsSavedMax`. (A shield ends by itself when the day number passes it.)
*/
function empireNewDay(clan, missedDays = 0) {
	const e = empireOf(clan);
	e.day++;
	const unused = Math.max(0, E.buildsPerDay - e.buildsToday) + Math.max(0, missedDays) * E.buildsPerDay;
	e.buildsSaved = Math.min(E.buildsSavedMax, (e.buildsSaved ?? 0) + unused);
	e.buildsToday = 0;
	e.raidsToday = 0;
	e.kingdomRaidsToday = 0;
	e.raidedToday = [];
}
/** What an army is worth in a battle: footmen 1, axemen 2, knights 4. */
var might = (t) => TROOP_KINDS.reduce((s, k) => s + t[k] * E.troopMight[k], 0);
var sideOf = (e) => ({
	troops: { ...e.troops },
	walls: e.levels.walls,
	towers: e.levels.tower,
	forge: e.levels.forge
});
var KINGDOMS = [
	{
		id: "bunny-hollow",
		name: "Bunny Hollow",
		feel: "an easy one",
		blurb: "A sleepy village with a few farmers on guard.",
		troops: {
			footman: 12,
			axeman: 0,
			knight: 0
		},
		walls: 0,
		towers: 0,
		treasury: 300
	},
	{
		id: "pebble-bridge",
		name: "Pebble Bridge",
		feel: "quite easy",
		blurb: "Bridge keepers who like a quiet life.",
		troops: {
			footman: 24,
			axeman: 6,
			knight: 0
		},
		walls: 0,
		towers: 0,
		treasury: 600
	},
	{
		id: "hilltop-hold",
		name: "Hilltop Hold",
		feel: "a fair fight",
		blurb: "A hill fort with a sturdy fence.",
		troops: {
			footman: 40,
			axeman: 15,
			knight: 3
		},
		walls: 1,
		towers: 0,
		treasury: 1e3
	},
	{
		id: "ironwood",
		name: "Ironwood",
		feel: "a bit tough",
		blurb: "Woodcutters with very sharp axes.",
		troops: {
			footman: 50,
			axeman: 30,
			knight: 6
		},
		walls: 2,
		towers: 1,
		treasury: 1600
	},
	{
		id: "stormcrag",
		name: "Stormcrag",
		feel: "tough",
		blurb: "A castle on a windy cliff.",
		troops: {
			footman: 60,
			axeman: 40,
			knight: 14
		},
		walls: 3,
		towers: 2,
		treasury: 2500
	},
	{
		id: "dragons-rest",
		name: "Dragon's Rest",
		feel: "very tough",
		blurb: "The biggest kingdom around, with tall walls.",
		troops: {
			footman: 80,
			axeman: 50,
			knight: 25
		},
		walls: 4,
		towers: 4,
		treasury: 3700
	}
];
var kingdomById = (id) => KINGDOMS.find((k) => k.id === id);
var kingdomSide = (k) => ({
	troops: { ...k.troops },
	walls: k.walls,
	towers: k.towers,
	forge: 0
});
var PUSHES = Object.keys(E.battle.push);
var PUSH_NAMES = {
	careful: "Careful",
	steady: "Steady",
	bold: "Bold"
};
/** The plan a raid or Friendly War plays: the child's push, 3 rounds, 10% loot. */
var fixedPlan = (push) => ({
	rounds: E.battle.rounds,
	push,
	loot: E.battle.loot
});
/** A plan with every part forced into what is allowed. */
function cleanPlan(plan, lootMax = Math.max(...E.battle.lootChoices)) {
	const rounds = Math.min(E.battle.maxRounds, Math.max(1, Math.round(plan.rounds ?? E.battle.rounds)));
	const push = plan.push && PUSHES.includes(plan.push) ? plan.push : "steady";
	const choices = E.battle.lootChoices.filter((c) => c <= lootMax);
	const asked = plan.loot ?? choices[0];
	return {
		rounds,
		push,
		loot: [...choices].reverse().find((c) => c <= asked) ?? choices[0]
	};
}
function lost(troops, start, left) {
	const hurt = start > 0 ? (start - left) / start : 0;
	const out = noTroops();
	for (const k of TROOP_KINDS) out[k] = Math.min(troops[k], Math.floor(troops[k] * hurt * E.battle.lossShare));
	return out;
}
/**
* Settle a whole battle. Each round both sides lose about a quarter of what they have left, a
* little more or less by luck. The Forge adds to the attacker's damage, each Walls level cuts the damage the
* defender takes by 10%, the Tower adds to the defender's; asking for more loot makes the defenders fight
* harder. When the rounds are over, the defenders have given way if they are down to half
* strength and worse off than the attackers; if the attackers are worse off they fall back; if
* not, it is a stalemate and nobody wins. A careful push does less damage but takes much less,
* a bold one does more but takes more, so more rounds means more troops hurt on both sides.
* Nothing is taken from either side here: `raidKingdom` and `raidClassmate` do that.
*/
function battle(attacker, defender, planIn, seed) {
	const plan = cleanPlan(planIn);
	const dice = { rng: seed | 0 };
	const b = E.battle;
	const push = b.push[plan.push];
	const startA = might(attacker.troops);
	const startD = might(defender.troops);
	let a = startA;
	let d = startD;
	const rounds = [];
	let outcome = "stalemate";
	if (startA === 0) outcome = "lost";
	else if (startD === 0) outcome = "won";
	else {
		const outA = (1 + attacker.forge * E.buildings.forge.per / 100) * push.hit;
		const outD = (1 + defender.towers * E.buildings.tower.per / 100) * (1 + plan.loot / 100) * push.takes;
		const soak = 1 + defender.walls * E.buildings.walls.per / 100;
		for (let r = 1; r <= plan.rounds; r++) {
			const toD = Math.floor(a * outA * b.roundDamage * (b.luck.min + roll(dice, b.luck.span)) / 100 / soak);
			const toA = Math.floor(d * outD * b.roundDamage * (b.luck.min + roll(dice, b.luck.span)) / 100);
			d = Math.max(0, d - toD);
			a = Math.max(0, a - toA);
			rounds.push({
				round: r,
				attacker: a,
				defender: d
			});
			if (a === 0 || d === 0) break;
		}
		const aLeft = a / startA;
		const dLeft = d / startD;
		outcome = dLeft < aLeft && dLeft <= b.retreatAt ? "won" : aLeft < dLeft ? "lost" : "stalemate";
	}
	return {
		outcome,
		plan,
		startAttacker: startA,
		startDefender: startD,
		rounds,
		attackerLost: lost(attacker.troops, startA, a),
		defenderLost: lost(defender.troops, startD, d)
	};
}
function takeLosses(e, lostTroops) {
	for (const k of TROOP_KINDS) e.troops[k] -= lostTroops[k];
}
/** Gold a raid takes from a treasury: the share asked for, rounded up like every "percent of" question, never more than there is. */
var lootGold = (treasury, percent) => Math.min(treasury, Math.ceil(treasury * percent / 100));
/** Raid a computer kingdom: your army fights, you lose the troops that do not come home, and a win takes loot into the purse. */
function raidKingdom(clan, kingdomId, push, seed) {
	const e = empireOf(clan);
	const k = kingdomById(kingdomId);
	if (!k) return no$1("kingdom", "Pick one of the six kingdoms.");
	if (might(e.troops) === 0) return no$1("army", "You need some troops to send.");
	if (e.kingdomRaidsToday >= E.raids.kingdomPerDay) return no$1("limit", `You have already raided ${E.raids.kingdomPerDay} times today. Try again tomorrow, or have a Friendly War.`);
	const result = battle(sideOf(e), kingdomSide(k), fixedPlan(push), seed);
	e.kingdomRaidsToday++;
	takeLosses(e, result.attackerLost);
	const gold = result.outcome === "won" ? lootGold(k.treasury, result.plan.loot) : 0;
	clan.gold += gold;
	return {
		ok: true,
		result,
		gold
	};
}
/** Friendly War: the same battle, but nobody loses or wins anything, and it does not count as a raid. */
function friendlyWar(e, kingdomId, push, seed) {
	const k = kingdomById(kingdomId);
	if (!k) return no$1("kingdom", "Pick one of the six kingdoms.");
	if (might(e.troops) === 0) return no$1("army", "You need some troops to send.");
	return {
		ok: true,
		result: battle(sideOf(e), kingdomSide(k), fixedPlan(push), seed)
	};
}
/** All the levels of all the buildings added up. */
var levelTotal = (e) => VILLAGE_BUILDINGS.reduce((t, b) => t + e.levels[b], 0);
//#endregion
//#region shared/clans/items.ts
/**
* What each class should train: one main stat (shown "★ Main" in the Training Hall and the Market) and one or two that
* are also good. Picked from what the fight really uses (fight.ts, James 26 Nov 2026): a plain hit's damage is strength / 2
* and dexterity decides whether it lands (so classes that start on strength 1 or 2 have strength as their main); damage
* moves never miss and grow with wisdom / 3, so SP is what lets a class use them; healing grows with level, so a Healer
* needs SP; wisdom drives a caster's damage spells, tricks landing and SP coming back. Charisma is quests only.
*/
var CLASS_MAIN = {
	Barbarian: "strength",
	Warrior: "strength",
	"Martial Artist": "strength",
	Knight: "armor",
	Assassin: "strength",
	Healer: "sp",
	Sorcerer: "wisdom",
	Necromancer: "wisdom",
	Wizard: "wisdom",
	Pirate: "strength",
	Samurai: "strength"
};
/** The class's other good stats (one or two), after its main one. */
var CLASS_ALSO = {
	Barbarian: ["dexterity", "hp"],
	Warrior: ["dexterity", "sp"],
	"Martial Artist": ["agility", "sp"],
	Knight: ["strength", "hp"],
	Assassin: ["dexterity", "sp"],
	Healer: ["wisdom", "hp"],
	Sorcerer: ["sp"],
	Necromancer: ["sp"],
	Wizard: ["sp", "hp"],
	Pirate: ["dexterity", "agility"],
	Samurai: ["dexterity", "sp"]
};
/** All the stats worth training for each class: its main one first, then the others. */
var CLASS_FOCUS = Object.fromEntries(Object.entries(CLASS_MAIN).map(([cls, main]) => [cls, [main, ...CLASS_ALSO[cls] ?? []]]));
/** Gold for each tier (index 0 is tier 1, which every member starts with). Round tens, so 10% off is always whole. */
var TIER_PRICES = {
	weapon: [
		0,
		20,
		50,
		90,
		160,
		260,
		450
	],
	armor: [
		0,
		20,
		40,
		70,
		120,
		200
	],
	shield: [
		0,
		20,
		40,
		70,
		120,
		200
	]
};
/** How much a stat grows tier by tier (index 0 is tier 1; index 6 is only used by the top weapons). */
var LADDERS = {
	/** A fighter's weapon strength. */
	big: [
		2,
		4,
		7,
		10,
		14,
		18,
		22
	],
	/** A quick fighter's weapon dexterity. */
	quick: [
		2,
		4,
		6,
		8,
		10,
		12,
		15
	],
	/** A spell caster's weapon wisdom. */
	magic: [
		2,
		4,
		6,
		9,
		12,
		15,
		18
	],
	/** Main armour. */
	mid: [
		1,
		2,
		3,
		5,
		6,
		8,
		10
	],
	/** A shield's armour. */
	guard: [
		1,
		2,
		2,
		3,
		4,
		5,
		6
	],
	/** Light armour's agility, a robe's wisdom. */
	light: [
		1,
		2,
		3,
		4,
		5,
		6,
		8
	],
	/** The helpful extra. */
	small: [
		1,
		1,
		2,
		2,
		3,
		3,
		4
	],
	/** A quick fighter's weapon strength (damage still comes from strength). */
	edge: [
		1,
		1,
		2,
		4,
		6,
		8,
		8
	],
	hp: [
		0,
		2,
		4,
		5,
		7,
		8,
		10
	],
	sp: [
		1,
		2,
		3,
		4,
		5,
		6,
		8
	]
};
var LINES = {
	Barbarian: {
		weapons: [
			"Knobbly Club",
			"Stone Hammer",
			"Hand Axe",
			"Bear Axe",
			"Battle Axe",
			"Thunder Axe",
			"Great Axe"
		],
		weapon: {
			strength: "big",
			dexterity: "small"
		},
		top: {
			armor: 2,
			hp: 6
		},
		armours: [
			"Rags",
			"Fur Wrap",
			"Hide Armour",
			"Bone Armour",
			"Wolf Pelt Armour",
			"Mammoth Hide"
		],
		armor: {
			armor: "mid",
			hp: "hp"
		},
		offhands: [
			"Hide Shield",
			"Wooden Shield",
			"Bone Shield",
			"Spiked Shield",
			"Tusk Shield",
			"Mammoth Shield"
		],
		shield: {
			armor: "guard",
			hp: "small"
		},
		offhandWord: "Shield"
	},
	Warrior: {
		weapons: [
			"Shortsword",
			"Mace",
			"Broadsword",
			"Silver Mace",
			"Morning Star",
			"Champion's Sword",
			"Sky Sword"
		],
		weapon: {
			strength: "big",
			dexterity: "small"
		},
		top: { agility: 4 },
		armours: [
			"Padded Jacket",
			"Leather Armour",
			"Wooden Armour",
			"Chainmail Armour",
			"Platemail Armour",
			"Champion's Plate"
		],
		armor: {
			armor: "mid",
			agility: "small"
		},
		offhands: [
			"Round Shield",
			"Iron Shield",
			"Platinum Shield",
			"Lion's Shield",
			"Crystal Shield",
			"Champion's Shield"
		],
		shield: {
			armor: "guard",
			agility: "small"
		},
		offhandWord: "Shield"
	},
	Knight: {
		weapons: [
			"Iron Sword",
			"Knight's Mace",
			"Long Sword",
			"Lance",
			"Silver Sword",
			"Royal Sword",
			"Falcon's Sword"
		],
		weapon: {
			strength: "big",
			dexterity: "small"
		},
		top: {
			charisma: 4,
			armor: 2
		},
		armours: [
			"Quilted Coat",
			"Ring Mail",
			"Scale Mail",
			"Knight's Plate",
			"Royal Plate",
			"Hero's Armour"
		],
		armor: {
			armor: "mid",
			hp: "hp"
		},
		offhands: [
			"Kite Shield",
			"Banner Shield",
			"Tower Shield",
			"Silver Shield",
			"Royal Shield",
			"Hero's Shield"
		],
		shield: {
			armor: "guard",
			charisma: "small"
		},
		offhandWord: "Shield"
	},
	"Martial Artist": {
		weapons: [
			"Hand Wraps",
			"Bo Staff",
			"Nunchaku",
			"Iron Fists",
			"Tiger Claws",
			"Jade Staff",
			"Dragon Fist Wraps"
		],
		weapon: {
			dexterity: "quick",
			strength: "edge"
		},
		top: {
			agility: 4,
			sp: 4
		},
		armours: [
			"Cloth Tunic",
			"Training Gi",
			"Kai Tunic",
			"Black Belt Gi",
			"Tiger Gi",
			"Master's Gi"
		],
		armor: {
			agility: "light",
			sp: "small"
		},
		offhands: [
			"Cloth Bracers",
			"Leather Bracers",
			"Iron Bracers",
			"Jade Bracers",
			"Tiger Bracers",
			"Dragon Bracers"
		],
		shield: {
			agility: "small",
			dexterity: "small",
			sp: "sp"
		},
		offhandWord: "Bracers"
	},
	Assassin: {
		weapons: [
			"Dagger",
			"Twin Daggers",
			"Hooked Blade",
			"Scythe",
			"Night Blade",
			"Moon Dagger",
			"Shadow Fang"
		],
		weapon: {
			dexterity: "quick",
			strength: "edge"
		},
		top: { agility: 4 },
		armours: [
			"Grey Hood",
			"Leather Vest",
			"Night Leathers",
			"Shadow Cloak",
			"Silent Leathers",
			"Midnight Cloak"
		],
		armor: {
			agility: "light",
			armor: "small"
		},
		offhands: [
			"Leather Gloves",
			"Throwing Stars",
			"Hooked Gloves",
			"Smoke Bombs",
			"Shadow Gloves",
			"Night Gloves"
		],
		shield: {
			agility: "small",
			dexterity: "small",
			sp: "sp"
		},
		offhandWord: "Gloves"
	},
	Pirate: {
		weapons: [
			"Cutlass",
			"Boarding Axe",
			"Sabre",
			"Boomerang",
			"Sea Sabre",
			"Coral Cutlass",
			"Storm Cutlass"
		],
		weapon: {
			dexterity: "quick",
			strength: "edge"
		},
		top: {
			charisma: 4,
			hp: 4
		},
		armours: [
			"Striped Shirt",
			"Sea Coat",
			"Captain's Vest",
			"Leather Longcoat",
			"Admiral's Coat",
			"Storm Coat"
		],
		armor: {
			agility: "light",
			hp: "hp"
		},
		offhands: [
			"Wooden Buckler",
			"Brass Buckler",
			"Ship's Buckler",
			"Anchor Buckler",
			"Captain's Buckler",
			"Storm Buckler"
		],
		shield: {
			agility: "light",
			charisma: "small"
		},
		offhandWord: "Buckler"
	},
	Samurai: {
		weapons: [
			"Wooden Sword",
			"Short Blade",
			"Curved Sword",
			"Steel Blade",
			"Crane Blade",
			"Moon Blade",
			"Dawn Blade"
		],
		weapon: {
			dexterity: "quick",
			strength: "edge"
		},
		top: { sp: 3 },
		armours: [
			"Padded Robe",
			"Bamboo Armour",
			"Lacquered Armour",
			"Plated Robe",
			"Crane Armour",
			"Moon Armour"
		],
		armor: {
			agility: "light",
			armor: "small"
		},
		offhands: [
			"Paper Fan",
			"War Fan",
			"Iron Fan",
			"Crane Fan",
			"Steel Fan",
			"Moon Fan"
		],
		shield: {
			dexterity: "small",
			agility: "small",
			sp: "sp"
		},
		offhandWord: "Fan"
	},
	Healer: {
		weapons: [
			"Staff",
			"Willow Rod",
			"Ash Staff",
			"Silver Sceptre",
			"Light Staff",
			"Crystal Sceptre",
			"Sunrise Sceptre"
		],
		weapon: {
			wisdom: "magic",
			sp: "sp"
		},
		top: { sp: 2 },
		armours: [
			"Cloth Robe",
			"Linen Robe",
			"White Robe",
			"Silver Robe",
			"Dawn Robe",
			"Sunlight Robe"
		],
		armor: {
			wisdom: "light",
			armor: "small",
			hp: "small"
		},
		offhands: [
			"Herb Pouch",
			"Lucky Charm",
			"Book of Herbs",
			"Sun Charm",
			"Healing Orb",
			"Golden Sun Charm"
		],
		shield: {
			sp: "sp",
			wisdom: "small",
			charisma: "small"
		},
		offhandWord: "Charm"
	},
	Sorcerer: {
		weapons: [
			"Wand",
			"Spark Wand",
			"Flame Staff",
			"Crystal Wand",
			"Blaze Staff",
			"Inferno Staff",
			"Ember Rod"
		],
		weapon: {
			wisdom: "magic",
			sp: "sp"
		},
		top: { wisdom: 1 },
		armours: [
			"Grey Robe",
			"Red Robe",
			"Ember Robe",
			"Flame Robe",
			"Phoenix Robe",
			"Firestorm Robe"
		],
		armor: {
			wisdom: "light",
			armor: "small",
			hp: "small"
		},
		offhands: [
			"Ember Stone",
			"Spark Charm",
			"Flame Orb",
			"Book of Fire",
			"Phoenix Feather",
			"Sun Orb"
		],
		shield: {
			sp: "sp",
			wisdom: "small",
			charisma: "small"
		},
		offhandWord: "Charm"
	},
	Necromancer: {
		weapons: [
			"Bone Wand",
			"Raven Staff",
			"Moonstone Wand",
			"Shadow Staff",
			"Ghost Staff",
			"Night Sceptre",
			"Moonbone Staff"
		],
		weapon: {
			wisdom: "magic",
			sp: "sp"
		},
		top: { hp: 4 },
		armours: [
			"Dark Robe",
			"Raven Robe",
			"Shadow Robe",
			"Moonlit Robe",
			"Ghostly Robe",
			"Midnight Robe"
		],
		armor: {
			wisdom: "light",
			armor: "small",
			hp: "small"
		},
		offhands: [
			"Raven Feather",
			"Candle Lantern",
			"Spirit Book",
			"Moonstone",
			"Ghost Lantern",
			"Night Orb"
		],
		shield: {
			sp: "sp",
			wisdom: "small",
			charisma: "small"
		},
		offhandWord: "Charm"
	},
	Wizard: {
		weapons: [
			"Apprentice Wand",
			"Oak Staff",
			"Rune Wand",
			"Wizard's Staff",
			"Star Wand",
			"Star Staff",
			"Starfall Staff"
		],
		weapon: {
			wisdom: "magic",
			sp: "sp"
		},
		top: { hp: 4 },
		armours: [
			"Apprentice Robe",
			"Wool Robe",
			"Blue Robe",
			"Rune Robe",
			"Mage Robe",
			"Star Robe"
		],
		armor: {
			wisdom: "light",
			armor: "small",
			hp: "hp"
		},
		offhands: [
			"Spell Book",
			"Crystal Orb",
			"Rune Tome",
			"Moon Orb",
			"Star Charm",
			"Book of Stars"
		],
		shield: {
			sp: "sp",
			wisdom: "small",
			charisma: "small"
		},
		offhandWord: "Charm"
	}
};
function makeItem(cls, kind, name, tier, gives, top = {}) {
	const bonus = {};
	for (const [stat, ladder] of Object.entries(gives)) {
		const v = LADDERS[ladder][tier - 1];
		if (v) bonus[stat] = v;
	}
	for (const [stat, v] of Object.entries(top)) bonus[stat] = (bonus[stat] ?? 0) + v;
	return {
		name,
		kind,
		cls,
		tier,
		price: TIER_PRICES[kind][tier - 1],
		bonus
	};
}
var ITEMS = Object.entries(LINES).flatMap(([cls, line]) => [
	...line.weapons.map((n, i) => makeItem(cls, "weapon", n, i + 1, line.weapon, i === line.weapons.length - 1 ? line.top : {})),
	...line.armours.map((n, i) => makeItem(cls, "armor", n, i + 1, line.armor)),
	...line.offhands.map((n, i) => makeItem(cls, "shield", n, i + 1, line.shield))
]);
/** What the off-hand slot is called for a class ("Shield", "Bracers", "Charm" ...). */
var offhandWord = (cls) => LINES[cls]?.offhandWord ?? "Shield";
/** One class's line in one slot, tier 1 first. */
var itemLine = (cls, kind) => ITEMS.filter((i) => i.cls === cls && i.kind === kind);
/** The item at a tier of a class's line (undefined past the top). */
var itemAt = (cls, kind, tier) => ITEMS.find((i) => i.cls === cls && i.kind === kind && i.tier === tier);
/**
* The highest tier the Smithy sells at each level, 0 to 6. Tier 2 is on sale from the start (everyone already has tier 1),
* each level adds one more, and the class's own top weapon (tier 7) needs a fully built Smithy.
*/
var SMITHY_TIERS = [
	2,
	3,
	4,
	5,
	6,
	6,
	7
];
var unlockedTier = (smithy) => SMITHY_TIERS[Math.max(0, Math.min(SMITHY_TIERS.length - 1, smithy))];
/** The Smithy level that first sells a tier. */
var smithyFor = (tier) => Math.max(0, SMITHY_TIERS.findIndex((t) => t >= tier));
//#endregion
//#region shared/clans/gamedata.ts
var RACES = [
	{
		"name": "Human",
		"stats": {
			"agility": 5,
			"dexterity": 5,
			"strength": 5,
			"wisdom": 4,
			"armor": 0,
			"charisma": 4
		},
		"hp": 12,
		"sp": 4,
		"spells": []
	},
	{
		"name": "Dwarf",
		"stats": {
			"agility": 4,
			"dexterity": 5,
			"strength": 8,
			"wisdom": 3,
			"armor": 2,
			"charisma": 3
		},
		"hp": 17,
		"sp": 3,
		"spells": []
	},
	{
		"name": "Elf",
		"stats": {
			"agility": 7,
			"dexterity": 8,
			"strength": 4,
			"wisdom": 7,
			"armor": 0,
			"charisma": 5
		},
		"hp": 16,
		"sp": 6,
		"spells": []
	},
	{
		"name": "Half-Elf",
		"stats": {
			"agility": 6,
			"dexterity": 7,
			"strength": 5,
			"wisdom": 6,
			"armor": 0,
			"charisma": 4
		},
		"hp": 14,
		"sp": 4,
		"spells": []
	},
	{
		"name": "Halfling",
		"stats": {
			"agility": 8,
			"dexterity": 7,
			"strength": 3,
			"wisdom": 4,
			"armor": 0,
			"charisma": 3
		},
		"hp": 15,
		"sp": 8,
		"spells": []
	},
	{
		"name": "Orc",
		"stats": {
			"agility": 4,
			"dexterity": 3,
			"strength": 8,
			"wisdom": 2,
			"armor": 2,
			"charisma": 0
		},
		"hp": 14,
		"sp": 3,
		"spells": []
	},
	{
		"name": "Muya",
		"stats": {
			"agility": 6,
			"dexterity": 5,
			"strength": 4,
			"wisdom": 7,
			"armor": 0,
			"charisma": 6
		},
		"hp": 8,
		"sp": 7,
		"spells": []
	},
	{
		"name": "Minotaur",
		"stats": {
			"agility": 2,
			"dexterity": 2,
			"strength": 9,
			"wisdom": 0,
			"armor": 3,
			"charisma": 0
		},
		"hp": 15,
		"sp": 0,
		"spells": []
	},
	{
		"name": "Imp",
		"stats": {
			"agility": 5,
			"dexterity": 8,
			"strength": 5,
			"wisdom": 4,
			"armor": 1,
			"charisma": 0
		},
		"hp": 12,
		"sp": 5,
		"spells": [19, 18]
	}
];
var CLASSES = [
	{
		"name": "Barbarian",
		"stats": {
			"agility": 2,
			"dexterity": 2,
			"strength": 5,
			"wisdom": -1,
			"armor": 1,
			"charisma": -1
		},
		"hp": 10,
		"sp": -3,
		"spells": []
	},
	{
		"name": "Warrior",
		"stats": {
			"agility": 4,
			"dexterity": 3,
			"strength": 3,
			"wisdom": 1,
			"armor": 0,
			"charisma": 0
		},
		"hp": 8,
		"sp": 6,
		"spells": [
			20,
			11,
			18
		]
	},
	{
		"name": "Martial Artist",
		"stats": {
			"agility": 6,
			"dexterity": 5,
			"strength": 1,
			"wisdom": 1,
			"armor": 0,
			"charisma": 2
		},
		"hp": 12,
		"sp": 7,
		"spells": [
			8,
			9,
			10,
			21
		]
	},
	{
		"name": "Knight",
		"stats": {
			"agility": 4,
			"dexterity": 3,
			"strength": 4,
			"wisdom": 2,
			"armor": 1,
			"charisma": 4
		},
		"hp": 13,
		"sp": 6,
		"spells": [14, 22]
	},
	{
		"name": "Assassin",
		"stats": {
			"agility": 4,
			"dexterity": 6,
			"strength": 1,
			"wisdom": 2,
			"armor": 0,
			"charisma": 1
		},
		"hp": 8,
		"sp": 9,
		"spells": [
			16,
			5,
			23
		]
	},
	{
		"name": "Healer",
		"stats": {
			"agility": 3,
			"dexterity": 2,
			"strength": 0,
			"wisdom": 3,
			"armor": 0,
			"charisma": 2
		},
		"hp": 7,
		"sp": 12,
		"spells": [
			1,
			2,
			4
		]
	},
	{
		"name": "Sorcerer",
		"stats": {
			"agility": 2,
			"dexterity": 0,
			"strength": -1,
			"wisdom": 4,
			"armor": 0,
			"charisma": 0
		},
		"hp": 10,
		"sp": 9,
		"spells": [
			8,
			12,
			13,
			25
		]
	},
	{
		"name": "Necromancer",
		"stats": {
			"agility": 2,
			"dexterity": 1,
			"strength": -1,
			"wisdom": 5,
			"armor": 0,
			"charisma": 0
		},
		"hp": 11,
		"sp": 10,
		"spells": [
			8,
			6,
			7,
			19
		]
	},
	{
		"name": "Wizard",
		"stats": {
			"agility": 2,
			"dexterity": -1,
			"strength": -1,
			"wisdom": 5,
			"armor": 0,
			"charisma": 1
		},
		"hp": 7,
		"sp": 13,
		"spells": [
			13,
			15,
			8,
			2,
			4,
			7
		]
	},
	{
		"name": "Pirate",
		"stats": {
			"agility": 7,
			"dexterity": 3,
			"strength": 2,
			"wisdom": 1,
			"armor": 0,
			"charisma": 4
		},
		"hp": 5,
		"sp": 0,
		"spells": []
	},
	{
		"name": "Samurai",
		"stats": {
			"agility": 5,
			"dexterity": 4,
			"strength": 2,
			"wisdom": 1,
			"armor": 1,
			"charisma": 2
		},
		"hp": 10,
		"sp": 5,
		"spells": [8, 9]
	}
];
var MONSTERS = [
	{
		"name": "Scruffy Dog",
		"zone": "Meadow",
		"mine": 0,
		"boss": false,
		"difficulty": 1,
		"hp": 7,
		"sp": 0,
		"stats": {
			"agility": 5,
			"dexterity": 8,
			"strength": 11,
			"wisdom": 1,
			"armor": 0,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Giant Rat",
		"zone": "Meadow",
		"mine": 0,
		"boss": false,
		"difficulty": 1,
		"hp": 14,
		"sp": 0,
		"stats": {
			"agility": 8,
			"dexterity": 9,
			"strength": 8,
			"wisdom": 1,
			"armor": 0,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Hedge Witch",
		"zone": "Meadow",
		"mine": 1,
		"boss": false,
		"difficulty": 1,
		"hp": 13,
		"sp": 10,
		"stats": {
			"agility": 8,
			"dexterity": 5,
			"strength": 8,
			"wisdom": 10,
			"armor": 0,
			"charisma": 0
		},
		"spells": [10]
	},
	{
		"name": "Rock Pal",
		"zone": "Meadow",
		"mine": 1,
		"boss": false,
		"difficulty": 1,
		"hp": 12,
		"sp": 0,
		"stats": {
			"agility": 10,
			"dexterity": 9,
			"strength": 12,
			"wisdom": 3,
			"armor": 0,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Goblin",
		"zone": "Meadow",
		"mine": 2,
		"boss": false,
		"difficulty": 2,
		"hp": 16,
		"sp": 0,
		"stats": {
			"agility": 7,
			"dexterity": 9,
			"strength": 10,
			"wisdom": 4,
			"armor": 1,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Grumpy Orc",
		"zone": "Meadow",
		"mine": 2,
		"boss": false,
		"difficulty": 2,
		"hp": 19,
		"sp": 0,
		"stats": {
			"agility": 8,
			"dexterity": 7,
			"strength": 10,
			"wisdom": 3,
			"armor": 0,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Moon Wolf",
		"zone": "Meadow",
		"mine": 3,
		"boss": false,
		"difficulty": 3,
		"hp": 18,
		"sp": 0,
		"stats": {
			"agility": 10,
			"dexterity": 9,
			"strength": 12,
			"wisdom": 2,
			"armor": 0,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Marsh Snake",
		"zone": "Meadow",
		"mine": 3,
		"boss": false,
		"difficulty": 3,
		"hp": 20,
		"sp": 0,
		"stats": {
			"agility": 10,
			"dexterity": 8,
			"strength": 14,
			"wisdom": 3,
			"armor": 1,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Giant Spider",
		"zone": "Caves",
		"mine": 4,
		"boss": false,
		"difficulty": 4,
		"hp": 22,
		"sp": 0,
		"stats": {
			"agility": 11,
			"dexterity": 9,
			"strength": 14,
			"wisdom": 2,
			"armor": 1,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Hobgoblin",
		"zone": "Caves",
		"mine": 4,
		"boss": false,
		"difficulty": 4,
		"hp": 25,
		"sp": 0,
		"stats": {
			"agility": 11,
			"dexterity": 10,
			"strength": 13,
			"wisdom": 3,
			"armor": 1,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Skeleton",
		"zone": "Caves",
		"mine": 5,
		"boss": false,
		"difficulty": 5,
		"hp": 27,
		"sp": 0,
		"stats": {
			"agility": 12,
			"dexterity": 10,
			"strength": 18,
			"wisdom": 4,
			"armor": 3,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Lizard Warrior",
		"zone": "Caves",
		"mine": 5,
		"boss": false,
		"difficulty": 5,
		"hp": 25,
		"sp": 0,
		"stats": {
			"agility": 13,
			"dexterity": 11,
			"strength": 17,
			"wisdom": 3,
			"armor": 2,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Cave Minotaur",
		"zone": "Caves",
		"mine": 6,
		"boss": false,
		"difficulty": 6,
		"hp": 28,
		"sp": 0,
		"stats": {
			"agility": 15,
			"dexterity": 10,
			"strength": 19,
			"wisdom": 4,
			"armor": 5,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Green Slime",
		"zone": "Caves",
		"mine": 6,
		"boss": false,
		"difficulty": 6,
		"hp": 27,
		"sp": 0,
		"stats": {
			"agility": 13,
			"dexterity": 9,
			"strength": 19,
			"wisdom": 4,
			"armor": 3,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Dusk Mage",
		"zone": "Caves",
		"mine": 7,
		"boss": false,
		"difficulty": 6,
		"hp": 24,
		"sp": 10,
		"stats": {
			"agility": 13,
			"dexterity": 10,
			"strength": 21,
			"wisdom": 10,
			"armor": 2,
			"charisma": 0
		},
		"spells": [
			8,
			13,
			14
		]
	},
	{
		"name": "Wyvern",
		"zone": "Caves",
		"mine": 7,
		"boss": false,
		"difficulty": 7,
		"hp": 26,
		"sp": 0,
		"stats": {
			"agility": 16,
			"dexterity": 10,
			"strength": 21,
			"wisdom": 4,
			"armor": 4,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Gargoyle",
		"zone": "Swamp",
		"mine": 8,
		"boss": false,
		"difficulty": 8,
		"hp": 32,
		"sp": 0,
		"stats": {
			"agility": 14,
			"dexterity": 11,
			"strength": 21,
			"wisdom": 4,
			"armor": 6,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Baby Dragon",
		"zone": "Swamp",
		"mine": 8,
		"boss": false,
		"difficulty": 8,
		"hp": 30,
		"sp": 15,
		"stats": {
			"agility": 11,
			"dexterity": 10,
			"strength": 23,
			"wisdom": 4,
			"armor": 5,
			"charisma": 0
		},
		"spells": [24]
	},
	{
		"name": "Swamp Ogre",
		"zone": "Swamp",
		"mine": 9,
		"boss": false,
		"difficulty": 8,
		"hp": 31,
		"sp": 0,
		"stats": {
			"agility": 15,
			"dexterity": 9,
			"strength": 21,
			"wisdom": 2,
			"armor": 5,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Large Spider",
		"zone": "Swamp",
		"mine": 9,
		"boss": false,
		"difficulty": 9,
		"hp": 34,
		"sp": 0,
		"stats": {
			"agility": 12,
			"dexterity": 11,
			"strength": 24,
			"wisdom": 3,
			"armor": 3,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Satyr",
		"zone": "Swamp",
		"mine": 10,
		"boss": false,
		"difficulty": 10,
		"hp": 34,
		"sp": 0,
		"stats": {
			"agility": 13,
			"dexterity": 12,
			"strength": 23,
			"wisdom": 5,
			"armor": 5,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Horse Archer",
		"zone": "Swamp",
		"mine": 11,
		"boss": false,
		"difficulty": 11,
		"hp": 32,
		"sp": 10,
		"stats": {
			"agility": 12,
			"dexterity": 12,
			"strength": 26,
			"wisdom": 10,
			"armor": 5,
			"charisma": 0
		},
		"spells": [4, 5]
	},
	{
		"name": "Stone Golem",
		"zone": "Ruins",
		"mine": 12,
		"boss": false,
		"difficulty": 12,
		"hp": 40,
		"sp": 0,
		"stats": {
			"agility": 14,
			"dexterity": 13,
			"strength": 29,
			"wisdom": 4,
			"armor": 6,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Cyclops",
		"zone": "Ruins",
		"mine": 12,
		"boss": false,
		"difficulty": 12,
		"hp": 43,
		"sp": 0,
		"stats": {
			"agility": 12,
			"dexterity": 12,
			"strength": 27,
			"wisdom": 5,
			"armor": 5,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Giant",
		"zone": "Ruins",
		"mine": 13,
		"boss": false,
		"difficulty": 13,
		"hp": 41,
		"sp": 0,
		"stats": {
			"agility": 13,
			"dexterity": 12,
			"strength": 27,
			"wisdom": 4,
			"armor": 5,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Ruin Sorcerer",
		"zone": "Ruins",
		"mine": 13,
		"boss": false,
		"difficulty": 13,
		"hp": 42,
		"sp": 17,
		"stats": {
			"agility": 11,
			"dexterity": 13,
			"strength": 28,
			"wisdom": 6,
			"armor": 6,
			"charisma": 0
		},
		"spells": [
			6,
			7,
			8
		]
	},
	{
		"name": "Bandaged Mummy",
		"zone": "Ruins",
		"mine": 14,
		"boss": false,
		"difficulty": 15,
		"hp": 44,
		"sp": 0,
		"stats": {
			"agility": 12,
			"dexterity": 12,
			"strength": 33,
			"wisdom": 6,
			"armor": 6,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Fire Spirit",
		"zone": "Ruins",
		"mine": 15,
		"boss": false,
		"difficulty": 15,
		"hp": 44,
		"sp": 0,
		"stats": {
			"agility": 15,
			"dexterity": 13,
			"strength": 38,
			"wisdom": 7,
			"armor": 7,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Young Dragon",
		"zone": "Mountain",
		"mine": 16,
		"boss": false,
		"difficulty": 16,
		"hp": 48,
		"sp": 0,
		"stats": {
			"agility": 14,
			"dexterity": 13,
			"strength": 39,
			"wisdom": 8,
			"armor": 7,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Rock Beast",
		"zone": "Mountain",
		"mine": 17,
		"boss": false,
		"difficulty": 17,
		"hp": 50,
		"sp": 0,
		"stats": {
			"agility": 15,
			"dexterity": 14,
			"strength": 40,
			"wisdom": 7,
			"armor": 8,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Emerald Wizard",
		"zone": "Mountain",
		"mine": 17,
		"boss": false,
		"difficulty": 17,
		"hp": 50,
		"sp": 20,
		"stats": {
			"agility": 16,
			"dexterity": 15,
			"strength": 43,
			"wisdom": 5,
			"armor": 5,
			"charisma": 0
		},
		"spells": [
			4,
			5,
			7
		]
	},
	{
		"name": "Storm Wizard",
		"zone": "Mountain",
		"mine": 18,
		"boss": false,
		"difficulty": 18,
		"hp": 49,
		"sp": 30,
		"stats": {
			"agility": 15,
			"dexterity": 14,
			"strength": 45,
			"wisdom": 5,
			"armor": 7,
			"charisma": 0
		},
		"spells": [
			12,
			10,
			15
		]
	},
	{
		"name": "Storm Knight",
		"zone": "Mountain",
		"mine": 19,
		"boss": false,
		"difficulty": 19,
		"hp": 41,
		"sp": 0,
		"stats": {
			"agility": 14,
			"dexterity": 13,
			"strength": 43,
			"wisdom": 4,
			"armor": 8,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Ember Hound",
		"zone": "Mountain",
		"mine": 20,
		"boss": false,
		"difficulty": 20,
		"hp": 51,
		"sp": 0,
		"stats": {
			"agility": 15,
			"dexterity": 16,
			"strength": 52,
			"wisdom": 7,
			"armor": 8,
			"charisma": 0
		},
		"spells": []
	},
	{
		"name": "Baron Moonbat",
		"zone": "Caves",
		"mine": 5,
		"boss": true,
		"difficulty": 5,
		"hp": 26,
		"sp": 18,
		"stats": {
			"agility": 13,
			"dexterity": 9,
			"strength": 19,
			"wisdom": 14,
			"armor": 3,
			"charisma": 0
		},
		"spells": [19]
	},
	{
		"name": "Stone Warden",
		"zone": "Swamp",
		"mine": 10,
		"boss": true,
		"difficulty": 10,
		"hp": 46,
		"sp": 12,
		"stats": {
			"agility": 11,
			"dexterity": 12,
			"strength": 24,
			"wisdom": 4,
			"armor": 4,
			"charisma": 0
		},
		"spells": [11]
	},
	{
		"name": "Ember Lord",
		"zone": "Ruins",
		"mine": 15,
		"boss": true,
		"difficulty": 15,
		"hp": 54,
		"sp": 20,
		"stats": {
			"agility": 15,
			"dexterity": 13,
			"strength": 38,
			"wisdom": 7,
			"armor": 7,
			"charisma": 0
		},
		"spells": [15]
	},
	{
		"name": "Emerald Dragon",
		"zone": "Mountain",
		"mine": 20,
		"boss": true,
		"difficulty": 20,
		"hp": 53,
		"sp": 21,
		"stats": {
			"agility": 15,
			"dexterity": 14,
			"strength": 54,
			"wisdom": 7,
			"armor": 9,
			"charisma": 0
		},
		"spells": [17]
	}
];
//#endregion
//#region shared/clans/character.ts
/** Making and growing clan members: rolling stats, gear, levels, training, the Church and the shop. */
var GEAR_KINDS = [
	"weapon",
	"armor",
	"shield"
];
var raceByName = (name) => RACES.find((r) => r.name === name);
var classByName = (name) => CLASSES.find((c) => c.name === name);
var itemByName = (name) => ITEMS.find((i) => i.name === name);
var emptyStats = () => ({
	agility: 0,
	dexterity: 0,
	strength: 0,
	wisdom: 0,
	armor: 0,
	charisma: 0
});
var clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
function rollMember(dice, name, race, cls, leader = false) {
	const r = raceByName(race);
	const c = classByName(cls);
	if (!r || !c) throw new Error(`Unknown race or class: ${race} ${cls}`);
	const stats = emptyStats();
	for (const s of STATS) {
		const wobble = s === "armor" ? 0 : roll(dice, 3) - 1;
		stats[s] = clamp(r.stats[s] + c.stats[s] + wobble + (leader && s !== "armor" ? 2 : 0), 0, CONFIG.statCap);
	}
	const maxHp = Math.max(5, r.hp + c.hp + roll(dice, 5) - 2 + (leader ? 4 : 0));
	const maxSp = Math.max(0, r.sp + c.sp + roll(dice, 5) - 2);
	const m = {
		name,
		race,
		cls,
		level: 1,
		xp: 0,
		hp: maxHp,
		maxHp,
		sp: maxSp,
		maxSp,
		stats,
		spells: [.../* @__PURE__ */ new Set([...r.spells, ...c.spells])],
		gear: {},
		points: 0,
		knockedOut: false
	};
	for (const kind of GEAR_KINDS) {
		const first = itemAt(cls, kind, 1);
		if (first) wear(m, first);
	}
	return m;
}
/** What a member fights with: base stats plus their gear. */
function fightStats(m) {
	const out = { ...m.stats };
	for (const name of [
		m.gear.weapon,
		m.gear.armor,
		m.gear.shield
	]) {
		const bonus = name ? itemByName(name)?.bonus ?? {} : {};
		for (const s of STATS) out[s] = clamp(out[s] + (bonus[s] ?? 0), 0, CONFIG.statCap);
	}
	return out;
}
/** The member's item in a slot, if it is one the shop knows. */
var wornItem = (m, kind) => m.gear[kind] ? itemByName(m.gear[kind]) : void 0;
/** The tier the member wears in a slot (0 if nothing, or something from another class's line). */
function wornTier(m, kind) {
	const item = wornItem(m, kind);
	return item && item.cls === m.cls ? item.tier : 0;
}
/** Put an item on (swapping out what was there). Its HP and SP move the member's max HP and SP. */
function wear(m, item) {
	const old = wornItem(m, item.kind)?.bonus ?? {};
	const hp = (item.bonus.hp ?? 0) - (old.hp ?? 0);
	const sp = (item.bonus.sp ?? 0) - (old.sp ?? 0);
	m.maxHp = Math.max(1, m.maxHp + hp);
	m.maxSp = Math.max(0, m.maxSp + sp);
	if (!m.knockedOut) m.hp = clamp(m.hp + hp, 1, m.maxHp);
	m.sp = clamp(m.sp + sp, 0, m.maxSp);
	m.gear[item.kind] = item.name;
}
/** Add experience and level up as often as it earns. Returns how many levels were gained. */
function gainXp(m, amount) {
	m.xp += amount;
	let gained = 0;
	while (m.level < CONFIG.maxLevel && m.xp >= CONFIG.xpToReach(m.level + 1)) {
		m.level++;
		m.points += CONFIG.pointsPerLevel;
		gained++;
	}
	return gained;
}
/** Points to raise a stat by 1 with the Training Hall at `hall` (never below 1). */
var trainCost = (stat, hall) => Math.max(1, CONFIG.trainCost[stat] - hall);
/** Spend points on +1 of a stat. Returns false (and changes nothing) if it can't. */
function trainStat(m, stat, hall) {
	const cost = trainCost(stat, hall);
	if (m.points < cost || m.stats[stat] >= CONFIG.statCap) return false;
	m.points -= cost;
	m.stats[stat]++;
	return true;
}
/** Points for one HP purchase and one SP purchase with the Training Hall at `hall` (never below 1). */
var hpCost = (hall) => Math.max(1, CONFIG.hpBuy.cost - Math.floor(hall / 2));
var spCost = (hall) => Math.max(1, CONFIG.spBuy.cost - Math.floor(hall / 2));
function trainHp(m, hall) {
	const cost = hpCost(hall);
	if (m.points < cost) return false;
	m.points -= cost;
	m.maxHp += CONFIG.hpBuy.amount;
	m.hp += CONFIG.hpBuy.amount;
	return true;
}
function trainSp(m, hall) {
	const cost = spCost(hall);
	if (m.points < cost) return false;
	m.points -= cost;
	m.maxSp += CONFIG.spBuy.amount;
	m.sp += CONFIG.spBuy.amount;
	return true;
}
/** The Church: gold to wake a knocked-out member. */
var churchCost = (m) => (m.level + 1) * CONFIG.churchPerLevel;
/** Free wake-ups a day: the usual one, plus one for each level of the village Church. */
var freeWakes = (clan) => CONFIG.freeWakesPerDay + levelOf(clan, "church");
/** What waking this member costs the clan right now (nothing while free wake-ups are left today). */
var wakeCost = (clan, m) => (clan.wakesToday ?? 0) < freeWakes(clan) ? 0 : churchCost(m);
function wake(clan, m) {
	const cost = wakeCost(clan, m);
	if (!m.knockedOut || clan.gold < cost) return false;
	clan.gold -= cost;
	clan.wakesToday = (clan.wakesToday ?? 0) + 1;
	m.knockedOut = false;
	m.hp = Math.max(1, Math.ceil(m.maxHp / 2));
	return true;
}
/** What an item costs: its price, or 10% less with the discount (the Market's maths question answered right). */
var shopPrice = (item, discount = false) => discount ? item.price - Math.round(item.price * CONFIG.shopDiscount / 100) : item.price;
/** Why this member can't buy this item now, or null if they can (gold aside). */
function cannotBuy(clan, m, item) {
	if (item.cls !== m.cls) return `That is for a ${item.cls}, and ${m.name} is a ${m.cls}.`;
	if (item.tier <= wornTier(m, item.kind)) return `${m.name} already has something as good.`;
	if (item.tier > unlockedTier(levelOf(clan, "smithy"))) return `The Smithy needs to be level ${smithyFor(item.tier)} to sell that.`;
	return null;
}
function buy(clan, m, item, discount = false) {
	const price = shopPrice(item, discount);
	if (clan.gold < price || cannotBuy(clan, m, item)) return false;
	clan.gold -= price;
	wear(m, item);
	return true;
}
/** Overnight: everyone wakes up healed. */
function dayReset(clan) {
	clan.wakesToday = 0;
	for (const m of clan.members) {
		m.knockedOut = false;
		m.hp = m.maxHp;
		m.sp = m.maxSp;
	}
}
/** The hint shown beside a mine depth, from how far it is above the clan's average level. */
function depthHint(depth, averageLevel) {
	const gap = depth - averageLevel;
	const h = CONFIG.depthHint;
	return gap <= h.easyUpTo ? "too easy" : gap <= h.justRightUpTo ? "just right" : gap <= h.toughUpTo ? "tough" : "too hard";
}
//#endregion
//#region shared/clans/words.ts
/** Names come from word lists (the hub's rule: nobody types a name). */
/** The names in groups, for the pickers. The first group is the original 32 (new clans' default names come from all of them). */
var MEMBER_NAME_GROUPS = [
	{
		label: "Adventurers",
		names: [
			"Aria",
			"Bram",
			"Cleo",
			"Dax",
			"Elin",
			"Finn",
			"Gwen",
			"Hugo",
			"Isla",
			"Jory",
			"Kira",
			"Leif",
			"Mira",
			"Nico",
			"Orla",
			"Pip",
			"Quill",
			"Rowan",
			"Sage",
			"Tam",
			"Una",
			"Vik",
			"Wren",
			"Xara",
			"Yuri",
			"Zed",
			"Ember",
			"Moss",
			"Tilly",
			"Bodhi",
			"Kiri",
			"Hemi"
		]
	},
	{
		label: "Pretty",
		names: [
			"Seraphina",
			"Arabella",
			"Primrose",
			"Celestine",
			"Isadora",
			"Evangeline",
			"Rosalind",
			"Lilybell",
			"Marigold",
			"Clementine",
			"Delphine",
			"Aurora",
			"Juniper",
			"Amethyst",
			"Rosabel",
			"Snowdrop",
			"Lavender",
			"Ophelia",
			"Bluebell",
			"Honeysuckle",
			"Starla",
			"Pearl",
			"Twinkle",
			"Fairybell",
			"Rosepetal",
			"Sparkle",
			"Glimmer",
			"Opaline"
		]
	},
	{
		label: "Tough",
		names: [
			"Grimbold",
			"Thorgrim",
			"Gorrak",
			"Brakk",
			"Krug",
			"Mudrick",
			"Ironjaw",
			"Grimtooth",
			"Ulfgar",
			"Gorm",
			"Rugnar",
			"Grunt",
			"Thud",
			"Boulderfist",
			"Knuckles",
			"Snorri",
			"Hagar",
			"Wartface",
			"Gristle",
			"Bonecrush",
			"Skullbash",
			"Grubnose",
			"Mugwort",
			"Stinkbeard",
			"Hairyknees",
			"Rocksnout",
			"Burpgut",
			"Toenail"
		]
	}
];
var MEMBER_NAMES = MEMBER_NAME_GROUPS.flatMap((g) => g.names);
var CLAN_ADJECTIVES = [
	"Red",
	"Silver",
	"Brave",
	"Golden",
	"Swift",
	"Jolly",
	"Mighty",
	"Clever",
	"Misty",
	"Bold",
	"Lucky",
	"Iron",
	"Sparkly",
	"Velvet",
	"Rosy",
	"Twinkling",
	"Pearly",
	"Dainty",
	"Crystal",
	"Lovely",
	"Grumpy",
	"Smelly",
	"Hairy",
	"Savage",
	"Rusty",
	"Muddy",
	"Warty",
	"Grim"
];
var CLAN_NOUNS = [
	"Banner",
	"Foxes",
	"Lanterns",
	"Wolves",
	"Shields",
	"Owls",
	"Pennants",
	"Bears",
	"Falcons",
	"Hammers",
	"Stars",
	"Rangers",
	"Unicorns",
	"Roses",
	"Butterflies",
	"Swans",
	"Phoenixes",
	"Dragons",
	"Trolls",
	"Ogres",
	"Boars",
	"Krakens",
	"Skulls",
	"Goblins",
	"Kittens",
	"Fairies",
	"Mermaids",
	"Peacocks",
	"Lilies",
	"Hearts",
	"Sharks",
	"Bulls",
	"Gorillas",
	"Rhinos",
	"Vikings",
	"Kiwis"
];
var clanNameFrom = (adjective, noun) => `${CLAN_ADJECTIVES[(adjective % CLAN_ADJECTIVES.length + CLAN_ADJECTIVES.length) % CLAN_ADJECTIVES.length]} ${CLAN_NOUNS[(noun % CLAN_NOUNS.length + CLAN_NOUNS.length) % CLAN_NOUNS.length]}`;
/** Letters, with at most one space, hyphen or apostrophe between two parts ("Te Ahi", "Jo-Jo", "O'Neil"). No numbers. */
var NAME_SHAPE = /^[A-Za-z]+(?:[ '-][A-Za-z]+)?$/;
var NEVER_INSIDE = [
	"fuck",
	"fuk",
	"fck",
	"shit",
	"cunt",
	"bitch",
	"bastard",
	"wank",
	"twat",
	"bollock",
	"nigg",
	"fagot",
	"faggot",
	"retard",
	"slut",
	"whore",
	"porn",
	"penis",
	"vagina",
	"boob",
	"dildo",
	"hitler",
	"pedo",
	"sexy",
	"horny",
	"poop",
	"pussy",
	"skank",
	"tits",
	"arsehole",
	"asshole",
	"dickhead",
	"killyourself"
];
var NEVER_ALONE = [
	"ass",
	"arse",
	"butt",
	"bum",
	"poo",
	"pee",
	"piss",
	"cock",
	"dick",
	"tit",
	"hell",
	"damn",
	"crap",
	"sex",
	"fag",
	"hoe",
	"nob",
	"knob",
	"prick",
	"wee",
	"weewee",
	"willy",
	"fart",
	"stupid",
	"dumb",
	"idiot",
	"loser",
	"ugly",
	"fat",
	"kill",
	"die",
	"dead",
	"gay",
	"homo",
	"nude",
	"naked",
	"drug",
	"drugs",
	"weed",
	"beer",
	"vape",
	"rape",
	"kys",
	"kkk",
	"shag",
	"puta",
	"nazi"
];
/** "boob" becomes b+o+o+b+: the same letters in order, each typed one or more times. */
var stretchy = (word) => [...word].map((ch) => `${ch}+`).join("");
var insideRule = new RegExp(NEVER_INSIDE.map(stretchy).join("|"));
var aloneRule = new RegExp(`^(?:${NEVER_ALONE.map(stretchy).join("|")})$`);
var lettersOf = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
/** A made-up name, tidied (spaces trimmed, each part starting with a capital), or why it can't be used. */
function checkTypedName(raw) {
	if (typeof raw !== "string") return {
		ok: false,
		say: "Type a name."
	};
	const trimmed = raw.trim().replace(/\s+/g, " ");
	if (trimmed === "") return {
		ok: false,
		say: "Type a name."
	};
	if (trimmed.length < 2) return {
		ok: false,
		say: `A name needs at least 2 letters.`
	};
	if (trimmed.length > 12) return {
		ok: false,
		say: `A name can be up to 12 letters long.`
	};
	if (!NAME_SHAPE.test(trimmed)) return {
		ok: false,
		say: "Use letters only (one space, dash or apostrophe is fine)."
	};
	const whole = lettersOf(trimmed);
	const parts = trimmed.split(/[ '-]/).map(lettersOf);
	if (insideRule.test(whole) || aloneRule.test(whole) || parts.some((p) => aloneRule.test(p))) return {
		ok: false,
		say: "Please pick a kinder name."
	};
	return {
		ok: true,
		name: trimmed.replace(/(^|[ '-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase())
	};
}
/** The name a hero will have: a name from the list as it is, or (when the teacher allows it) a made-up name, tidied. */
function memberNameFrom(raw, typedNames) {
	if (typeof raw === "string" && MEMBER_NAMES.includes(raw)) return {
		ok: true,
		name: raw
	};
	if (!typedNames) return {
		ok: false,
		say: "Pick member names from the list."
	};
	return checkTypedName(raw);
}
//#endregion
//#region shared/clans/looks.ts
var LOOKS = [
	"female-1",
	"female-2",
	"male-1",
	"male-2"
];
var isLook = (v) => typeof v === "string" && LOOKS.includes(v);
/** The same name always gives the same look. */
function lookFromName(name) {
	let h = 0;
	for (const ch of name) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0;
	return LOOKS[Math.abs(h) % LOOKS.length];
}
var lookOf = (m) => isLook(m.look) ? m.look : lookFromName(m.name);
/** "Change look" for one member. Allowed any time, free. */
function setLook(clan, memberIndex, look) {
	const m = clan.members[memberIndex];
	if (!m) return {
		ok: false,
		why: "member",
		say: "Pick one of your clan."
	};
	if (!isLook(look)) return {
		ok: false,
		why: "look",
		say: "Pick one of the four looks."
	};
	m.look = look;
	return { ok: true };
}
//#endregion
//#region shared/clans/create.ts
/**
* Making a new clan. The creator's choices are race, class, a name from a list and up to three "Roll again"s
* for each of four slots; every roll comes from the clan's seed, so the server can rebuild the whole clan
* from those choices alone and nobody can type their own stats.
*/
var DEFAULT_NAMES = MEMBER_NAME_GROUPS[0].names;
/** The member a draft shows right now. Slot 0 is the clan leader. */
function draftMember(d, slot) {
	return {
		...rollMember({ rng: Math.imul(d.seed | 0, 2654435761) + d.rolls * 7919 }, d.name, d.race, d.cls, slot === 0),
		look: d.look ?? lookFromName(d.name)
	};
}
/** The seed of slot `slot` of a clan with this seed. */
var slotSeed = (seed, slot) => seed + slot * 1013;
/** Four starting slots with different races, classes and names. */
function startingDrafts(seed) {
	const first = Math.abs(seed) % DEFAULT_NAMES.length;
	return [
		["Human", "Warrior"],
		["Elf", "Healer"],
		["Dwarf", "Knight"],
		["Halfling", "Wizard"]
	].map(([race, cls], i) => ({
		race,
		cls,
		name: DEFAULT_NAMES[(first + i * 7) % DEFAULT_NAMES.length],
		rolls: 0,
		seed: slotSeed(seed, i)
	}));
}
var rollAgain = (d) => d.rolls < 3 ? {
	...d,
	rolls: d.rolls + 1
} : d;
function makeClan(name, drafts) {
	return {
		name,
		members: drafts.map((d, i) => draftMember(d, i)),
		gold: CONFIG.startGold,
		followers: 0,
		gearVersion: 2,
		village: {
			trainingHall: 0,
			smithy: 0,
			church: 0
		},
		wakesToday: 0,
		empire: newEmpire()
	};
}
/** True if this is a clan name the creator can make: one adjective and one noun from the lists. */
function isClanName(name) {
	if (typeof name !== "string") return false;
	const [adjective, noun, ...rest] = name.split(" ");
	return rest.length === 0 && CLAN_ADJECTIVES.includes(adjective) && CLAN_NOUNS.includes(noun);
}
/**
* A new name for one member on the new-season screen (James, 22 Nov 2026). The same rules as making a clan: a name from
* the list, or a made-up one when the teacher's switch is on, and no two members may share a name.
*/
function renameCheck(clan, member, raw, typedNames) {
	if (!clan.members[member]) return {
		ok: false,
		say: "Pick one of your clan."
	};
	const named = memberNameFrom(raw, typedNames);
	if (!named.ok) return named;
	if (clan.members.some((m, j) => j !== member && m.name.toLowerCase() === named.name.toLowerCase())) return {
		ok: false,
		say: "Another member has this name."
	};
	return named;
}
var SPELLS = Object.fromEntries([
	{
		id: 1,
		name: "Little Heal",
		kind: "heal",
		value: 10,
		sp: 8,
		level: 0,
		friendly: true
	},
	{
		id: 2,
		name: "Heal",
		kind: "heal",
		value: 14,
		sp: 13,
		level: 0,
		friendly: true
	},
	{
		id: 3,
		name: "Slow",
		kind: "debuff",
		value: 0,
		sp: 4,
		level: 3,
		mod: {
			stat: "agility",
			amount: -2,
			rounds: 3
		}
	},
	{
		id: 4,
		name: "Strength",
		kind: "buff",
		value: 0,
		sp: 6,
		level: 5,
		friendly: true,
		mod: {
			stat: "strength",
			amount: 5,
			rounds: 4
		}
	},
	{
		id: 5,
		name: "Ropes",
		kind: "tie",
		value: 0,
		sp: 9,
		level: 3
	},
	{
		id: 6,
		name: "Call Spirit Helper",
		kind: "summon",
		value: 1,
		sp: 13,
		level: 5,
		friendly: true,
		notYet: true
	},
	{
		id: 7,
		name: "Send Spirits Away",
		kind: "summon",
		value: 0,
		sp: 9,
		level: 5,
		notYet: true
	},
	{
		id: 8,
		name: "Fireball",
		kind: "damage",
		value: 9,
		sp: 4,
		level: 6
	},
	{
		id: 9,
		name: "Dragon's Uppercut",
		kind: "damage",
		value: 12,
		sp: 6,
		level: 8
	},
	{
		id: 10,
		name: "Call Ghost Warrior",
		kind: "summon",
		value: 1,
		sp: 7,
		level: 5,
		friendly: true,
		notYet: true
	},
	{
		id: 11,
		name: "Heavy Blow",
		kind: "damage",
		value: 10,
		sp: 6,
		level: 9
	},
	{
		id: 12,
		name: "Wither",
		kind: "damage",
		value: 3,
		sp: 7,
		level: 9,
		all: true
	},
	{
		id: 13,
		name: "Magic Chains",
		kind: "tie",
		value: 0,
		sp: 12,
		level: 4
	},
	{
		id: 14,
		name: "Holy Heal",
		kind: "heal",
		value: 4,
		sp: 7,
		level: 0,
		friendly: true
	},
	{
		id: 15,
		name: "Lightning Bolt",
		kind: "damage",
		value: 25,
		sp: 15,
		level: 8
	},
	{
		id: 16,
		name: "Sneak Attack",
		kind: "damage",
		value: 17,
		sp: 9,
		level: 9
	},
	{
		id: 17,
		name: "Fire Breath",
		kind: "damage",
		value: 10,
		sp: 9,
		level: 15
	},
	{
		id: 18,
		name: "Battle Fury",
		kind: "buff",
		value: 0,
		sp: 7,
		level: 6,
		friendly: true,
		mod: {
			stat: "strength",
			amount: 6,
			rounds: 4
		}
	},
	{
		id: 19,
		name: "Scare",
		kind: "debuff",
		value: 0,
		sp: 9,
		level: 6,
		mod: {
			stat: "strength",
			amount: -3,
			rounds: 3
		}
	},
	{
		id: 20,
		name: "Light Blow",
		kind: "damage",
		value: 13,
		sp: 4,
		level: 3
	},
	{
		id: 21,
		name: "Hurricane Kick",
		kind: "damage",
		value: 10,
		sp: 4,
		level: 5
	},
	{
		id: 22,
		name: "Divine Warrior",
		kind: "summon",
		value: 1,
		sp: 8,
		level: 5,
		friendly: true,
		notYet: true
	},
	{
		id: 23,
		name: "Dazzle",
		kind: "debuff",
		value: 0,
		sp: 6,
		level: 5,
		mod: {
			stat: "dexterity",
			amount: -3,
			rounds: 3
		}
	},
	{
		id: 24,
		name: "Fire Breath",
		kind: "damage",
		value: 6,
		sp: 9,
		level: 15
	},
	{
		id: 25,
		name: "Thunder Rain",
		kind: "damage",
		value: 4,
		sp: 14,
		level: 12,
		all: true
	}
].map((s) => [s.id, s]));
//#endregion
//#region shared/clans/fight.ts
/**
* A mine fight, as a pure state machine. `newFight` picks the enemies from a seed; `playRound`
* takes one order per clan member and runs a whole round. The same seed and the same orders
* always give the same fight, so the server can replay what the browser played. The whole
* state is plain JSON, so a half-finished fight can be saved.
*
* Rules and numbers are The Clans': agility-first turns (hurt fighters slow down), hit when
* dexterity beats agility, damage from half strength minus armour, experience per hit. Healers
* earn too: by HP healed, a little for each buff, debuff or tie-up that lands, and a share of the
* team's experience for still standing at the end.
*/
var stat = (f, s) => {
	let v = f.stats[s];
	for (const m of f.mods) v += m.amount;
	return Math.max(0, Math.min(CONFIG.statCap, v));
};
var alive = (f) => f.hp > 0;
function clanFighter(m, index) {
	return {
		side: "clan",
		index,
		name: m.name,
		level: m.level,
		hp: m.knockedOut ? 0 : m.hp,
		maxHp: m.maxHp,
		sp: m.sp,
		maxSp: m.maxSp,
		stats: fightStats(m),
		spells: m.spells,
		mods: [],
		tied: 0,
		guarding: false,
		difficulty: 0
	};
}
/** One enemy, with the original's wobble: stats 80-139%, HP 80-109%. */
function spawn(dice, def, index) {
	const stats = { ...def.stats };
	for (const s of STATS) stats[s] = Math.floor(def.stats[s] * (80 + roll(dice, 60)) / 100);
	const hp = Math.max(1, Math.floor(def.hp * (80 + roll(dice, 30)) / 100));
	return {
		side: "enemy",
		index,
		name: def.name,
		level: def.difficulty,
		hp,
		maxHp: hp,
		sp: def.sp,
		maxSp: def.sp,
		stats,
		spells: def.spells,
		mods: [],
		tied: 0,
		guarding: false,
		difficulty: def.difficulty
	};
}
/** Monsters that can turn up at a mine depth: from 2 levels above to 1 below (bosses only on request). */
function monstersAt(depth) {
	const pool = MONSTERS.filter((m) => !m.boss && m.mine <= depth + 1 && m.mine >= depth - 2);
	return pool.length ? pool : MONSTERS.filter((m) => !m.boss && Math.abs(m.mine - depth) <= 4);
}
function bossAt(depth) {
	return MONSTERS.find((m) => m.boss && m.mine === depth);
}
/** Start a fight at a mine depth (0-20). `boss` fights the depth's boss with two helpers. */
function newFight(members, depth, seed, boss = false) {
	const state = {
		rng: seed | 0,
		seed: seed | 0,
		depth,
		round: 0,
		clan: members.map(clanFighter),
		enemies: [],
		result: null,
		xp: members.map(() => 0),
		gold: 0,
		followers: 0,
		log: []
	};
	const pool = monstersAt(depth);
	const bossDef = boss ? bossAt(depth) : void 0;
	const count = bossDef ? 2 : depth < 3 ? 2 + roll(state, 2) : 3 + roll(state, 2);
	const list = bossDef ? [bossDef] : [];
	while (list.length < count + (bossDef ? 1 : 0)) list.push(pool[roll(state, pool.length)]);
	state.enemies = list.map((def, i) => spawn(state, def, i));
	if (state.clan.every((f) => !alive(f))) state.result = "lost";
	return state;
}
/** The most rounds a fight lasts: a monster fight has its own. */
var maxRoundsOf = (s) => s.monster?.rounds ?? CONFIG.maxRounds;
var team = (s, side) => side === "clan" ? s.clan : s.enemies;
var foes = (s, f) => team(s, f.side === "clan" ? "enemy" : "clan");
var friends = (s, f) => team(s, f.side);
/** Experience for a clan member, with the deep-mine boost. */
function earn$1(s, who, base) {
	if (who.side === "clan") s.xp[who.index] += Math.round(base * (1 + Math.max(0, s.depth - CONFIG.xpBoostFrom) * CONFIG.xpDepthBoost));
}
function hurt(s, attacker, target, damage) {
	if (target.guarding) damage = Math.max(1, Math.ceil(damage / 2));
	damage = Math.min(damage, target.hp);
	target.hp -= damage;
	if (attacker.side === "clan") earn$1(s, attacker, Math.floor(damage / 3) + 1);
	if (target.hp <= 0) {
		s.log.push({
			type: "down",
			who: target.name
		});
		if (target.side === "enemy") s.gold += Math.round((target.difficulty * (20 + roll(s, 10)) + 50 + roll(s, 20)) / 10);
	}
	return damage;
}
/** In a monster fight the Walls take a share off every hit the monster does. */
var cutByWalls = (s, who, dmg) => s.monster && who.side === "enemy" ? Math.max(1, Math.ceil(dmg * (100 - s.monster.wallsCut) / 100)) : dmg;
function attack(s, who, target, cry) {
	if (stat(who, "dexterity") + roll(s, 4) + roll(s, 4) + 2 < stat(target, "agility") + roll(s, 4)) {
		s.log.push({
			type: "miss",
			who: who.name,
			target: target.name
		});
		return;
	}
	let dmg = Math.floor(Math.floor(stat(who, "strength") / 2) * (80 + roll(s, 40)) / 100);
	if (who.side === "clan" && cry === "damage") dmg = Math.floor(dmg * CONFIG.battleCryDamage);
	if (s.monster && who.side === "enemy") dmg = Math.floor(dmg * CONFIG.monster.power);
	dmg = cutByWalls(s, who, Math.max(1, dmg - stat(target, "armor")));
	const done = hurt(s, who, target, dmg);
	s.log.push({
		type: "hit",
		who: who.name,
		target: target.name,
		damage: done
	});
}
/** Does this spell go off against a target? Healing and damage always do; the rest can be shrugged off. */
function lands(s, who, spell, target) {
	if (spell.kind === "heal" || spell.kind === "damage" || spell.kind === "buff") return true;
	return who.level + stat(who, "wisdom") + roll(s, 8) + spell.level >= target.level + stat(target, "wisdom") + roll(s, 4);
}
function canCast(f, spellId) {
	const sp = SPELLS[spellId];
	return !!sp && !sp.notYet && f.spells.includes(spellId) && f.sp >= sp.sp;
}
function cast(s, who, spell, target) {
	who.sp -= spell.sp;
	const lvl = Math.min(who.level, 10);
	if (spell.kind === "heal") {
		const amount = Math.floor((spell.value + Math.floor(lvl / 2)) * (50 + roll(s, 50)) / 100);
		const healed = Math.min(target.maxHp - target.hp, amount);
		target.hp += healed;
		if (healed > 0) earn$1(s, who, Math.floor(healed / 3) + 1);
		s.log.push({
			type: "cast",
			who: who.name,
			spell: spell.name,
			target: target.name,
			amount
		});
	} else if (spell.kind === "damage") {
		const targets = spell.all ? foes(s, who).filter(alive) : [target];
		for (const t of targets) {
			const done = hurt(s, who, t, Math.max(1, Math.floor((spell.value + Math.floor((lvl + stat(who, "wisdom")) / 3)) * (50 + roll(s, 60)) / 100)));
			s.log.push({
				type: "cast",
				who: who.name,
				spell: spell.name,
				target: t.name,
				amount: done
			});
		}
	} else if (!lands(s, who, spell, target)) s.log.push({
		type: "resist",
		who: who.name,
		spell: spell.name,
		target: target.name
	});
	else if (spell.kind === "tie") {
		target.tied = 1;
		earn$1(s, who, CONFIG.xpSupport);
		s.log.push({
			type: "cast",
			who: who.name,
			spell: spell.name,
			target: target.name,
			amount: 0
		});
	} else if (spell.mod) {
		target.mods.push({
			stat: spell.mod.stat,
			amount: spell.mod.amount,
			until: s.round + spell.mod.rounds - 1
		});
		earn$1(s, who, CONFIG.xpSupport);
		s.log.push({
			type: "cast",
			who: who.name,
			spell: spell.name,
			target: target.name,
			amount: spell.mod.amount
		});
	}
}
function pick(s, list) {
	const live = list.filter(alive);
	return live.length ? live[roll(s, live.length)] : void 0;
}
/** A hit that cannot miss, `times` a normal hit (a monster's big move). */
function smash(s, who, target, times) {
	const dmg = Math.floor(Math.floor(stat(who, "strength") / 2) * (80 + roll(s, 40)) * times * CONFIG.monster.power / 100);
	const done = hurt(s, who, target, cutByWalls(s, who, Math.max(1, dmg - stat(target, "armor"))));
	s.log.push({
		type: "hit",
		who: who.name,
		target: target.name,
		damage: done
	});
}
/** Is round `round` a monster fight's big-move round? */
var bigMoveRound = (round) => round > 0 && round % CONFIG.monster.bigEvery === 0;
/** The monster's turn: a stomp on two members, or every third round its big move (which the giant net stops once). */
function monsterTurn(s, who, m, cry) {
	const M = CONFIG.monster;
	if (bigMoveRound(s.round)) {
		if (m.net) {
			m.net = false;
			s.log.push({
				type: "net",
				who: who.name
			});
			return;
		}
		s.log.push({
			type: "big",
			who: who.name,
			move: m.kind
		});
		if (m.kind === "golem") {
			for (const t of s.clan.filter(alive)) smash(s, who, t, M.slam);
			return;
		}
		const target = pick(s, s.clan);
		if (!target) return;
		smash(s, who, target, m.kind === "giant" ? M.boulder : M.breath);
		if (m.kind === "troll" && alive(target)) {
			target.tied = 1;
			s.log.push({
				type: "tied",
				who: target.name
			});
		}
		return;
	}
	const first = pick(s, s.clan);
	if (!first) return;
	attack(s, who, first, cry);
	const rest = s.clan.filter((f) => alive(f) && f !== first);
	if (rest.length) attack(s, who, rest[roll(s, rest.length)], cry);
}
/** What an enemy does with its turn. */
function enemyTurn(s, who, cry) {
	if (s.monster) return monsterTurn(s, who, s.monster, cry);
	const spells = who.spells.map((id) => SPELLS[id]).filter((sp) => !!sp && canCast(who, sp.id));
	if (spells.length && roll(s, 3) === 0) {
		const spell = spells[roll(s, spells.length)];
		const target = spell.friendly ? friends(s, who).filter(alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] : pick(s, foes(s, who));
		if (target) return cast(s, who, spell, target);
	}
	const target = pick(s, foes(s, who));
	if (target) attack(s, who, target, cry);
}
function clanTurn(s, who, order, cry) {
	const fallback = () => ({
		action: "attack",
		target: s.enemies.findIndex(alive)
	});
	let o = order ?? fallback();
	if (o.action === "run") {
		const dex = s.clan.filter(alive).reduce((t, f) => t + stat(f, "dexterity"), 0) / Math.max(1, s.clan.filter(alive).length);
		const agi = s.enemies.filter(alive).reduce((t, f) => t + stat(f, "agility"), 0) / Math.max(1, s.enemies.filter(alive).length);
		const ok = dex + roll(s, 15) >= agi + roll(s, 15);
		s.log.push({
			type: "run",
			ok
		});
		if (ok) s.result = "fled";
		return;
	}
	if (o.action === "skip") return;
	if (o.action === "potion") {
		const target = s.clan[o.target];
		if (s.monster && s.monster.potions > 0 && target && alive(target)) {
			s.monster.potions--;
			const amount = Math.min(target.maxHp - target.hp, Math.ceil(target.maxHp * CONFIG.monster.potionHeal));
			target.hp += amount;
			s.log.push({
				type: "potion",
				who: who.name,
				target: target.name,
				amount
			});
			return;
		}
		o = fallback();
	}
	if (o.action === "guard") {
		who.guarding = true;
		s.log.push({
			type: "guard",
			who: who.name
		});
		return;
	}
	if (o.action === "spell") {
		const spell = SPELLS[o.spell];
		const target = (spell && spell.friendly ? s.clan : s.enemies)[o.target];
		if (spell && canCast(who, spell.id) && target && alive(target)) return cast(s, who, spell, target);
		o = fallback();
	}
	if (o.action === "attack") {
		let target = s.enemies[o.target];
		if (!target || !alive(target)) target = s.enemies.find(alive);
		if (target) attack(s, who, target, cry);
	}
}
function checkEnd(s) {
	if (s.result) return;
	if (s.enemies.every((f) => !alive(f))) s.result = "won";
	else if (s.clan.every((f) => !alive(f))) s.result = "lost";
}
/** Followers who watched you win: more the deeper you go. */
function followersFor(s) {
	const d = s.depth;
	return (d <= 5 ? 4 : d <= 10 ? 7 : d <= 15 ? 11 : 14) + roll(s, 3);
}
/** The end of a fight: everyone still standing gets at least `xpShare` of the standing members' average experience. */
function shareXp(s) {
	const standing = s.clan.filter(alive);
	if (!standing.length) return;
	const floor = Math.ceil(standing.reduce((t, f) => t + s.xp[f.index], 0) / standing.length * CONFIG.xpShare);
	for (const f of standing) s.xp[f.index] = Math.max(s.xp[f.index], floor);
}
/**
* Play one round. `orders[i]` is clan member i's order (anything missing or not allowed becomes
* a plain attack). `cry` is the Battle Cry bonus the server has already decided was earned.
*/
function playRound(s, orders, cry = null) {
	if (s.result) return;
	s.round++;
	s.log.push({
		type: "round",
		round: s.round
	});
	for (const f of [...s.clan, ...s.enemies]) {
		f.guarding = false;
		f.mods = f.mods.filter((m) => m.until >= s.round);
		if (alive(f) && f.maxHp && f.spells.length) f.sp = Math.min(f.maxSp, f.sp + Math.floor(stat(f, "wisdom") * (roll(s, 15) + 5) / 150) + 1);
	}
	if (cry) s.log.push({
		type: "cry",
		kind: cry
	});
	if (cry === "heal") for (const f of s.clan.filter(alive)) f.hp = Math.min(f.maxHp, f.hp + Math.ceil(f.maxHp * CONFIG.battleCryHeal));
	const order = [...s.clan, ...s.enemies].filter(alive).map((f) => ({
		f,
		key: stat(f, "agility") + Math.floor(f.hp * 10 / f.maxHp) + roll(s, 2)
	})).sort((a, b) => b.key - a.key).map((x) => x.f);
	for (const who of order) {
		if (s.result) break;
		if (!alive(who)) continue;
		if (who.tied > 0) {
			who.tied--;
			s.log.push({
				type: "tied",
				who: who.name
			});
			continue;
		}
		if (who.side === "clan") clanTurn(s, who, orders[who.index], cry);
		else enemyTurn(s, who, cry);
		checkEnd(s);
	}
	if (s.result === "won") s.followers = followersFor(s);
	else if (!s.result && s.round >= maxRoundsOf(s)) s.result = "timeout";
	if (s.result) shareXp(s);
	if (!s.result && s.monster && bigMoveRound(s.round + 1) && s.enemies[0] && alive(s.enemies[0])) s.log.push({
		type: "warn",
		who: s.enemies[0].name,
		move: s.monster.kind
	});
}
/**
* Write a finished fight back onto the members: surviving HP/SP (with the between-fight rest),
* knock-outs, and experience. Gold and followers are for the clan to take. Returns how many
* levels each member gained.
*/
function settle(members, s, gain) {
	return members.map((m, i) => {
		const f = s.clan[i];
		if (!f) return 0;
		const wasOut = m.knockedOut;
		m.sp = f.sp;
		if (wasOut) return 0;
		m.hp = Math.max(0, f.hp);
		if (m.hp === 0) m.knockedOut = true;
		else {
			m.hp = Math.min(m.maxHp, m.hp + Math.ceil((m.maxHp - m.hp) * CONFIG.betweenFightHeal));
			m.sp = Math.min(m.maxSp, m.sp + Math.ceil((m.maxSp - m.sp) * CONFIG.betweenFightHeal));
		}
		return gain(m, s.xp[i]);
	});
}
//#endregion
//#region shared/clans/play.ts
/**
* Everyday actions on a clan: shop, Training Hall, Church, troops, raids. Each one changes the clan it is given and says
* yes or no (with a kind sentence). The screens call these through `places.ts` on a copy of the clan; the server
* calls the very same functions, so a changed browser cannot do anything the rules refuse.
*/
var ok = { ok: true };
var no = (why, say) => ({
	ok: false,
	why,
	say
});
var TRAIN_KEYS = [
	...STATS,
	"hp",
	"sp"
];
var memberAt = (clan, index) => clan.members[index] ?? null;
/**
* Pay for an item and put it on the member (swapping out what was there). `discount` is true when the Market's maths
* question was answered right (the caller has checked it): 10% off.
*/
function buyItem(clan, memberIndex, item, discount = false) {
	const m = memberAt(clan, memberIndex);
	if (!m) return no("member", "Pick one of your clan.");
	const why = cannotBuy(clan, m, item);
	if (why) return no("shelf", why);
	const price = shopPrice(item, discount);
	if (clan.gold < price) return no("gold", `That costs ${price} gold and the clan has ${clan.gold}.`);
	return buy(clan, m, item, discount) ? ok : no("gold", "That cannot be bought right now.");
}
/** Buy `count` of something at the Training Hall (stops early if the points run out). Fails if not even one could be bought. */
function trainMember(clan, memberIndex, key, count) {
	const m = memberAt(clan, memberIndex);
	if (!m) return no("member", "Pick one of your clan.");
	if (!TRAIN_KEYS.includes(key) || !Number.isInteger(count) || count < 1) return no("amount", "Pick what to train and how many.");
	const hall = levelOf(clan, "trainingHall");
	let done = 0;
	for (let i = 0; i < count; i++) {
		if (!(key === "hp" ? trainHp(m, hall) : key === "sp" ? trainSp(m, hall) : trainStat(m, key, hall))) break;
		done++;
	}
	if (done > 0) return ok;
	return no("points", `That needs ${key === "hp" ? hpCost(hall) : key === "sp" ? spCost(hall) : Math.max(1, CONFIG.trainCost[key] - hall)} training points and ${m.name} has ${m.points}, or is already as strong as can be.`);
}
/** Wake one member at the Church (the first wake-up each day is free). */
function wakeOne(clan, memberIndex) {
	const m = memberAt(clan, memberIndex);
	if (!m) return no("member", "Pick one of your clan.");
	if (!m.knockedOut) return no("awake", `${m.name} is already awake.`);
	const cost = wakeCost(clan, m);
	if (clan.gold < cost) return no("gold", `Waking ${m.name} costs ${cost} gold and the clan has ${clan.gold}.`);
	return wake(clan, m) ? ok : no("gold", "That cannot be done right now.");
}
var knockedOutMembers = (clan) => clan.members.map((m, i) => ({
	m,
	i
})).filter(({ m }) => m.knockedOut);
/** The order "wake everyone" goes in: dearest first, so the free wake-up saves the most. */
var wakeOrder = (clan) => knockedOutMembers(clan).sort((a, b) => churchCost(b.m) - churchCost(a.m) || a.i - b.i);
/** Levels of the members who would have to pay if everyone were woken now (everyone but the free ones). */
function wakeAllPayers(clan) {
	const free = Math.max(0, freeWakes(clan) - (clan.wakesToday ?? 0));
	return wakeOrder(clan).slice(free).map(({ m }) => m.level);
}
/** What waking everyone costs in gold right now. */
var wakeAllCost = (clan) => wakeAllPayers(clan).reduce((t, l) => t + (l + 1) * CONFIG.churchPerLevel, 0);
/** Wake everyone, dearest first. Nobody is woken unless the clan can afford the lot. */
function wakeEveryone(clan) {
	const order = wakeOrder(clan);
	if (order.length === 0) return no("awake", "Everyone is already awake.");
	const cost = wakeAllCost(clan);
	if (clan.gold < cost) return no("gold", `Waking everyone costs ${cost} gold and the clan has ${clan.gold}.`);
	return order.every(({ i }) => wake(clan, clan.members[i])) ? ok : no("gold", "That cannot be done right now.");
}
var noMix = (mix) => TROOP_KINDS.every((k) => mix[k] === 0);
/** Buy a mix of troops in one go, or none of them: the first thing that cannot be done is the answer. Works on the clan it is given, so callers keep a copy. */
function buyTroopMix(clan, mix) {
	const e = empireOf(clan);
	if (noMix(mix)) return no("amount", "Pick how many to buy.");
	const before = {
		gold: clan.gold,
		troops: { ...e.troops }
	};
	for (const kind of TROOP_KINDS) {
		if (mix[kind] === 0) continue;
		const done = buyTroops(clan, kind, mix[kind]);
		if (!done.ok) {
			clan.gold = before.gold;
			e.troops = before.troops;
			return done;
		}
	}
	return ok;
}
/** The seed for the next raid or Friendly War: from the clan's seed and how many there have been. */
var raidSeed = (baseSeed, raidNo) => Math.imul(baseSeed | 0, 625341585) ^ Math.imul(raidNo + 1, 668265263);
/** Send the army to a kingdom: a real raid (loses troops, wins loot) or a Friendly War (changes nothing). Always 3 rounds and 10% loot; the child picks only the push. */
function sendArmyTo(clan, kingdomId, push, friendly, seed) {
	const e = empireOf(clan);
	if (friendly) {
		const r = friendlyWar(e, kingdomId, push, seed);
		return r.ok ? {
			ok: true,
			result: r.result,
			gold: 0,
			friendly
		} : r;
	}
	const r = raidKingdom(clan, kingdomId, push, seed);
	return r.ok ? {
		ok: true,
		result: r.result,
		gold: r.gold,
		friendly
	} : r;
}
/** The seed for a mine fight: from the clan's seed and how many fights there have been (the fight about to start is number `fightNo` + 1). */
var fightSeed = (baseSeed, fightNo) => Math.imul(baseSeed | 0, 2654435761) ^ Math.imul(fightNo + 1, 2246822507);
/**
* Pay out a finished fight on the clan it was played for: surviving HP and SP (with the rest between fights), knock-outs,
* experience and levels, then the gold and followers. The browser's test page and the server both call this one function.
*/
function payFight(clan, fight) {
	const levels = settle(clan.members, fight, gainXp);
	clan.gold += fight.gold;
	clan.followers += fight.followers;
	joinFollowers(clan);
	return {
		result: fight.result,
		gold: fight.gold,
		followers: fight.followers,
		xp: fight.xp,
		levels
	};
}
//#endregion
//#region src/games/clans/session.ts
var RACE_NAMES = RACES.map((r) => r.name);
var CLASS_NAMES = CLASSES.map((c) => c.name);
var newSession = (clan, baseSeed, settings = DEFAULT_PRACTICAL_SETTINGS) => ({
	clan,
	fightsLeft: CONFIG.fightsPerDay,
	fightNo: 0,
	baseSeed,
	raidNo: 0,
	day: 1,
	depth: 0,
	settings,
	fame: 0,
	season: 1,
	fightsPerDay: CONFIG.fightsPerDay,
	achievements: [],
	stats: NO_STATS,
	news: ["The Swift Foxes clan upgraded its Walls! (pretend)"],
	notes: [],
	raidsOn: true
});
var averageLevel = (clan) => clan.members.reduce((t, m) => t + m.level, 0) / Math.max(1, clan.members.length);
var hintFor = (s) => depthHint(s.depth, averageLevel(s.clan));
/** The seed for the next fight. */
var nextSeed = (s) => fightSeed(s.baseSeed, s.fightNo);
/**
* Test page only (the server does this in the database): add what something earned to the clan's fame and lifetime counts, and
* work out which achievements that reaches. Fame never goes down.
*/
function earn(s, e) {
	const stats = addEarned(s.stats ?? NO_STATS, e);
	const next = {
		...s,
		fame: (s.fame ?? 0) + fameFor(e),
		stats
	};
	const ids = reached(measures(next.clan, stats));
	return {
		...next,
		achievements: [.../* @__PURE__ */ new Set([...s.achievements ?? [], ...ids])]
	};
}
/** Write a finished fight onto the clan. Returns a new session and what happened, for the results screen. */
function finishFight(s, fight, boss = false) {
	const clan = structuredClone(s.clan);
	const summary = payFight(clan, fight);
	const won = summary.result === "won";
	const bossFame = won && boss ? recordBossWin(clan, fight.depth, clan.season ?? s.season ?? 1) : 0;
	const earned = {
		wins: won && !boss ? 1 : 0,
		bosses: won && boss ? 1 : 0,
		...won && boss ? { bossFame } : {}
	};
	return {
		session: earn({
			...s,
			clan,
			fightsLeft: Math.max(0, s.fightsLeft - 1),
			fightNo: s.fightNo + 1
		}, earned),
		summary,
		fame: fameFor(earned)
	};
}
/** "Skip a day" for James's testing: everyone heals, fights come back. */
function skipDay(s) {
	const clan = structuredClone(s.clan);
	dayReset(clan);
	empireNewDay(clan);
	return {
		...s,
		clan,
		fightsLeft: s.fightsPerDay ?? CONFIG.fightsPerDay,
		day: s.day + 1
	};
}
/** The stats a card shows by default: HP, attack, defence and one star (the member's best stat). */
function headline(m) {
	const [bestName, bestValue] = Object.entries(m.stats).reduce((a, b) => b[1] > a[1] ? b : a);
	return {
		hp: m.maxHp,
		attack: m.stats.strength,
		defence: m.stats.armor,
		star: {
			name: bestName,
			value: bestValue
		}
	};
}
//#endregion
//#region src/games/clans/fame.ts
/**
* Fame, the scoreboard and the achievements, for the screens. The real fame is kept by the database; the test page (no server)
* works it out here from the same rules so James can see the screens.
*/
var toScoreRow = (r) => ({
	place: r.place,
	name: r.clan_name,
	fame: r.fame,
	isMe: r.is_me
});
/** Test page only: other clans, made up. */
var PRETEND_CLANS = [
	{
		name: "Swift Foxes",
		fame: 212
	},
	{
		name: "Brave Owls",
		fame: 187
	},
	{
		name: "Red Wolves",
		fame: 164
	},
	{
		name: "Gold Hawks",
		fame: 141
	},
	{
		name: "Iron Bears",
		fame: 120
	},
	{
		name: "Wild Stags",
		fame: 96
	},
	{
		name: "Blue Herons",
		fame: 77
	},
	{
		name: "Green Otters",
		fame: 41
	},
	{
		name: "Quiet Moles",
		fame: 18
	},
	{
		name: "Tiny Newts",
		fame: 7
	},
	{
		name: "Sleepy Cats",
		fame: 3
	}
];
/** Test page only: the pretend clans and you, by fame. Ties share a place; the top ten plus you, like the real one. */
function pretendBoard(s) {
	const all = [...PRETEND_CLANS.map((c) => ({
		...c,
		isMe: false
	})), {
		name: s.clan.name,
		fame: s.fame ?? 0,
		isMe: true
	}].map((c, i) => ({
		...c,
		order: i
	})).sort((a, b) => b.fame - a.fame || a.order - b.order);
	return all.map((c) => ({
		place: 1 + all.filter((o) => o.fame > c.fame).length,
		name: c.name,
		fame: c.fame,
		isMe: c.isMe
	})).filter((r, i) => i < 10 && r.fame > 0 || r.isMe);
}
/** Test page only: some fame, as if won in the Mines. */
var giveFame = (s, n) => ({
	...s,
	fame: (s.fame ?? 0) + n
});
/** Test page only: start a new season (every clan's fame goes to 0; the clan, its gold and its achievements stay). */
var newSeason = (s) => ({
	...s,
	fame: 0,
	season: (s.season ?? 1) + 1
});
/** Test page only: give just enough of the lifetime counts to earn the next achievement that is not earned yet. */
function awardNext(s) {
	const have = new Set(s.achievements ?? []);
	const next = ACHIEVEMENTS.find((a) => !have.has(a.id));
	if (!next) return s;
	const stats = { ...s.stats ?? NO_STATS };
	const clan = structuredClone(s.clan);
	switch (next.measure) {
		case "clan_wins":
			stats.mineWins = Math.max(stats.mineWins, next.goal);
			break;
		case "clan_bosses":
			stats.bossWins = Math.max(stats.bossWins, next.goal);
			break;
		case "clan_wars":
			stats.warWins = Math.max(stats.warWins, next.goal);
			break;
		case "clan_village":
			stats.villageBuilt = Math.max(stats.villageBuilt, next.goal);
			break;
		case "clan_cries":
			stats.cries = Math.max(stats.cries, next.goal);
			break;
		case "clan_monster":
			stats.monsterSlain = Math.max(stats.monsterSlain ?? 0, next.goal);
			break;
		case "clan_level":
			clan.members[0] = {
				...clan.members[0],
				level: Math.max(clan.members[0].level, next.goal)
			};
			break;
		case "clan_buildings": {
			const levels = empireOf(clan).levels;
			for (const b of VILLAGE_BUILDINGS) if (Object.values(levels).filter((n) => n > 0).length < next.goal && levels[b] < 1) levels[b] = 1;
			break;
		}
	}
	const ids = reached(measures(clan, stats));
	return {
		...s,
		clan,
		stats,
		achievements: [.../* @__PURE__ */ new Set([...have, ...ids])]
	};
}
/** The achievements with whether each is earned, and how far along (for the clan page). */
function achievementList(s) {
	const have = new Set(s.achievements ?? []);
	return ACHIEVEMENTS.map((def) => ({
		def,
		earned: have.has(def.id)
	}));
}
//#endregion
//#region src/games/clans/remote.ts
/** The session the screens use, made from what the server says. What only the browser knows (the mine depth) is kept. */
function sessionFrom(state, previous) {
	return {
		clan: state.clan,
		baseSeed: state.seed,
		day: state.day,
		fightsLeft: state.fightsLeft,
		fightNo: state.fightNo,
		raidNo: state.raidNo,
		settings: state.settings,
		depth: previous?.depth ?? 0,
		fight: state.fight,
		news: state.news,
		notes: state.notes,
		raidsOn: state.raidsOn,
		fame: state.fame,
		season: state.season,
		fightsPerDay: state.fightsPerDay,
		unlimitedToday: state.unlimitedToday,
		achievements: state.achievements,
		clock: state.clock ?? null
	};
}
/** Talks to the live `clans` function. Each action gets its own request id, kept across retries. */
function makeClanServer(options) {
	const doFetch = options.fetch ?? fetch;
	const retries = options.retries ?? 2;
	const newId = options.newId ?? (() => crypto.randomUUID());
	return { async send(action) {
		const requestId = newId();
		let lastError = /* @__PURE__ */ new Error("The clan server could not be reached.");
		for (let attempt = 0; attempt <= retries; attempt++) try {
			const token = await options.token();
			if (!token) throw new Error("Please sign in again.");
			const response = await doFetch(options.url, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					apikey: options.apikey,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					requestId,
					action
				})
			});
			if (response.status >= 500 || response.status === 409) throw new Error(`The clan server said ${response.status}.`);
			if (response.status === 403) throw Object.assign(/* @__PURE__ */ new Error("Clan Quest is not switched on yet."), {
				final: true,
				off: true
			});
			if (!response.ok) throw Object.assign(/* @__PURE__ */ new Error(`The clan server said ${response.status}.`), { final: true });
			return await response.json();
		} catch (error) {
			lastError = error;
			if (error.final) break;
		}
		throw lastError;
	} };
}
//#endregion
//#region src/data/clans.ts
/** Connects Clan Quest to the live `clans` server function, with the student's sign-in, and holds the teacher's switch and tools. */
function liveClanServer() {
	return makeClanServer({
		url: `${SUPABASE_URL}/functions/v1/clans`,
		apikey: SUPABASE_PUBLISHABLE_KEY,
		token: async () => (await supabase.auth.getSession()).data.session?.access_token ?? null
	});
}
async function fetchClanInfo(student) {
	const { data, error } = await supabase.rpc("teacher_clan_info", { student });
	if (error) throw new FriendlyError("We couldn’t load that clan.");
	return data ?? null;
}
/** Deletes a pupil's clan so they make a new one. Their points and achievements are not touched. */
async function resetClan(student) {
	const { data, error } = await supabase.rpc("teacher_reset_clan", { student });
	if (error) throw new FriendlyError("We couldn’t reset that clan.");
	return data === true;
}
async function fetchClanLiveDuels(classId) {
	const data = await readSettings(["clan_live_duels"], classId);
	if (!data) throw new FriendlyError("We couldn’t load the live duels setting.");
	return data.clan_live_duels !== false;
}
async function saveClanLiveDuels(enabled, classId) {
	const { data, error } = await supabase.rpc("teacher_set_clan_live_duels", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error || typeof data !== "boolean") throw new FriendlyError("We couldn’t save the live duels setting.");
	return data;
}
/** Are Village Raids on classmates switched on? */
async function fetchClanRaidsEnabled(classId) {
	const data = await readSettings(["clan_raids_enabled"], classId);
	if (!data) throw new FriendlyError("We couldn’t load the raids setting.");
	return data.clan_raids_enabled === true;
}
async function saveClanRaidsEnabled(enabled, classId) {
	const { data, error } = await supabase.rpc("teacher_set_clan_raids", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error || typeof data !== "boolean") throw new FriendlyError("We couldn’t save the raids setting.");
	return data;
}
/** May pupils make up their heroes' names? Off until a teacher turns it on: names come from the list. */
async function fetchClanTypedNames(classId) {
	const data = await readSettings(["clan_typed_names"], classId);
	if (!data) throw new FriendlyError("We couldn’t load the hero names setting.");
	return data.clan_typed_names === true;
}
async function saveClanTypedNames(enabled, classId) {
	const { data, error } = await supabase.rpc("teacher_set_clan_typed_names", {
		enabled,
		target_class: classId
	});
	forgetSettings();
	if (error || typeof data !== "boolean") throw new FriendlyError("We couldn’t save the hero names setting.");
	return data;
}
/** Swaps a pupil's made-up hero names for names from the list. Gives how many were changed. */
async function listHeroNames(student) {
	const { data, error } = await supabase.rpc("teacher_list_hero_names", { student });
	if (error || typeof data !== "number") throw new FriendlyError("We couldn’t change those names.");
	return data;
}
/** The top ten clans by fame and your own clan: clan names and fame only. */
async function fetchScoreboard() {
	const { data, error } = await supabase.rpc("clan_scoreboard");
	if (error) throw new FriendlyError("We couldn’t load the scoreboard.");
	return (data ?? []).map(toScoreRow);
}
/**
* The Hall of Legends. Gives null when the database does not have `clan_hall_of_legends` yet (PostgREST code PGRST202),
* so the screen can hide the button quietly. Any other problem is an error.
*/
async function fetchHallOfLegends() {
	const { data, error } = await supabase.rpc("clan_hall_of_legends");
	if (error) {
		if (error.code === "PGRST202") return null;
		throw new FriendlyError("We couldn’t load the Hall of Legends.");
	}
	return (data ?? []).map((r) => ({
		season: r.season,
		clanName: r.clan_name,
		villageDoneOn: r.village_done_on,
		monsterDoneOn: r.monster_done_on,
		isMe: r.is_me
	}));
}
/** My last finished Clan Quest season (the new-season ceremony), or null if I have none or it can't be read. Never throws. */
async function fetchClanSeasonSummary() {
	try {
		const { data, error } = await supabase.rpc("clan_season_summary");
		if (error || !data || typeof data.season !== "number") return null;
		return data;
	} catch {
		return null;
	}
}
/** The ceremony for that season has been watched, so it doesn't open by itself again (on any Chromebook). */
async function markClanSeasonSeen(season) {
	try {
		await supabase.rpc("clan_season_seen", { season });
	} catch {}
}
async function fetchClanMathsSettings(classId) {
	const data = await readSettings([
		"clans_year_band",
		"clans_topics",
		"clans_tables",
		"clans_fights_per_day",
		"clans_season"
	], classId);
	if (!data) throw new FriendlyError("We couldn’t load the Clan Quest maths settings.");
	return {
		...readPracticalSettings({
			yearBand: data.clans_year_band,
			enabledTopics: data.clans_topics,
			enabledTables: data.clans_tables
		}),
		fightsPerDay: data.clans_fights_per_day ?? 8,
		season: data.clans_season ?? 1
	};
}
/**
* Saves some of the maths settings (any of year band, topics, times tables, fights a day). The server changes only the ones
* sent and keeps the rest, so a save never sends an old value back. Pupils get them next time they open the game; a fight
* already open keeps its own.
*/
async function saveClanMathsSettings(settings, classId) {
	const { error } = await supabase.rpc("teacher_set_clan_maths", {
		settings,
		target_class: classId
	});
	forgetSettings();
	if (error) throw new FriendlyError(error.code === "22023" ? error.message : "We couldn’t save the Clan Quest settings.");
}
/** Starts a new fame season: every clan's fame goes to 0; clans stay. */
async function startClansNewSeason(confirm) {
	const { data, error } = await supabase.rpc("teacher_clans_new_season", { confirm });
	forgetSettings();
	if (error) throw new FriendlyError(error.code === "22023" ? error.message : "We couldn’t start a new season.");
	return data;
}
/** Clan Quest's maths report for one class, for a teacher who teaches it (migration 20261028000500). */
async function fetchClassClanMaths(classId) {
	const { data, error } = await supabase.rpc("teacher_clan_maths_class", { target_class: classId });
	if (error || !data) throw new FriendlyError(error?.code === "22023" && error.message ? error.message : "We couldn’t load the Clan Quest maths records for this class.");
	return data;
}
async function fetchClanMathsStudent(student) {
	const { data, error } = await supabase.rpc("teacher_clan_maths_student", { student });
	if (error || !data) throw new FriendlyError("We couldn’t load that pupil’s maths records.");
	return data;
}
/** "clan:y5:percent-of" as words for the teacher: "Percent of (Year 5)". */
function kindLabel(key) {
	const m = /^clan:y(\d):(.+)$/.exec(key);
	if (!m) return key;
	const words = (m[2].startsWith("quest-") ? `Quest puzzle: ${m[2].slice(6)}` : m[2]).replace(/-/g, " ");
	return `${words.charAt(0).toUpperCase()}${words.slice(1)} (Year ${m[1]})`;
}
//#endregion
export { draftMember as $, levelOf as $t, earn as A, wornItem as At, payFight as B, unlockedTier as Bt, awardNext as C, YEAR_BANDS as Cn, raceByName as Ct, CLASS_NAMES as D, trainCost as Dt, pretendBoard as E, topicAvailable as En, spCost as Et, nextSeed as F, TIER_PRICES as Ft, wakeEveryone as G, PUSH_NAMES as Gt, sendArmyTo as H, BUILDING_NAMES as Ht, skipDay as I, itemAt as It, canCast as J, buildsLeft as Jt, wakeOne as K, TROOP_NAMES as Kt, buyItem as L, itemLine as Lt, headline as M, MONSTERS as Mt, hintFor as N, CLASS_FOCUS as Nt, RACE_NAMES as O, wakeCost as Ot, newSession as P, CLASS_MAIN as Pt, SPELLS as Q, kingdomById as Qt, buyTroopMix as R, offhandWord as Rt, achievementList as S, CONFIG as Sn, hpCost as St, newSeason as T, pickQuestion as Tn, shopPrice as Tt, trainMember as U, KINGDOMS as Ut, raidSeed as V, BUILDING_BLURBS as Vt, wakeAllCost as W, PUSHES as Wt, newFight as X, capacity as Xt, maxRoundsOf as Y, canUpgrade as Yt, playRound as Z, empireOf as Zt, saveClanMathsSettings as _, nextFloat as _n, cannotBuy as _t, fetchClanRaidsEnabled as a, raidKingdom as an, startingDrafts as at, startClansNewSeason as b, fameFor as bn, fightStats as bt, fetchClassClanMaths as c, upgrade as cn, lookOf as ct, kindLabel as d, villageComplete as dn, CLAN_NOUNS as dt, levelTotal as en, isClanName as et, listHeroNames as f, villageLevels as fn, MEMBER_NAMES as ft, saveClanLiveDuels as g, VILLAGE_BUILDINGS as gn, GEAR_KINDS as gt, resetClan as h, TROOP_KINDS as hn, clanNameFrom as ht, fetchClanMathsStudent as i, newEmpire as in, slotSeed as it, finishFight as j, wornTier as jt, averageLevel as k, wear as kt, fetchHallOfLegends as l, upgradeCost as ln, setLook as lt, markClanSeasonSeen as m, STATS as mn, checkTypedName as mt, fetchClanLiveDuels as n, might as nn, renameCheck as nt, fetchClanSeasonSummary as o, room as on, LOOKS as ot, liveClanServer as p, MONSTER_KINDS as pn, MEMBER_NAME_GROUPS as pt, bossAt as q, VILLAGE_TOTAL as qt, fetchClanMathsSettings as r, needsUpgrade as rn, rollAgain as rt, fetchClanTypedNames as s, troopBillOf as sn, isLook as st, fetchClanInfo as t, maxLevel as tn, makeClan as tt, fetchScoreboard as u, upgradeSave as un, CLAN_ADJECTIVES as ut, saveClanRaidsEnabled as v, roll as vn, classByName as vt, giveFame as w, markAnswer as wn, rollMember as wt, sessionFrom as x, nextBossFame as xn, freeWakes as xt, saveClanTypedNames as y, ACHIEVEMENTS as yn, depthHint as yt, knockedOutMembers as z, smithyFor as zt };
