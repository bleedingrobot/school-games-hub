import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { si as ORDERUP } from "./registry-CrLE76EO.js";
import { o as noteQuestion } from "./questionLog-BICzmRF_.js";
import { i as liveOrderUp, o as OrderUpError } from "./orderup-DCzipNqE.js";
import { n as TurnPhoneCard } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { l as useNavigate } from "./hooks-DndnuZ8k.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { a as VOICE_FOLDER, n as LEVEL_NAMES, o as WORDS, r as RULES, t as BADGES } from "./words-CN6HkuTe.js";
//#region shared/orderup/expr.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var SUPER = {
	"²": 2,
	"³": 3
};
var OPS = {
	"+": "+",
	"-": "−",
	"−": "−",
	"*": "×",
	x: "×",
	"×": "×",
	"/": "÷",
	"÷": "÷"
};
/**
* Reads "18 − (2 + 1)² ÷ 3". ASCII works too (- * / ^2). Letters a to h are blanks, filled from `fill` in order (for the
* problem makers' patterns). Throws on anything it can't read.
*/
function parse(text, fill = []) {
	const src = text.replace(/\^2/g, "²").replace(/\^3/g, "³");
	let at = 0;
	let nextId = 1;
	let blank = 0;
	const skip = () => {
		while (src[at] === " ") at++;
	};
	const peek = () => {
		skip();
		return src[at];
	};
	const expr = () => {
		let node = term();
		while (peek() !== void 0 && OPS[peek()] && (OPS[peek()] === "+" || OPS[peek()] === "−")) {
			const op = OPS[src[at++]];
			node = {
				kind: "bin",
				id: nextId++,
				op,
				left: node,
				right: term()
			};
		}
		return node;
	};
	const term = () => {
		let node = power();
		while (peek() !== void 0 && OPS[peek()] && (OPS[peek()] === "×" || OPS[peek()] === "÷")) {
			const op = OPS[src[at++]];
			node = {
				kind: "bin",
				id: nextId++,
				op,
				left: node,
				right: power()
			};
		}
		return node;
	};
	const power = () => {
		const base = atom();
		const c = src[at];
		if (c !== void 0 && SUPER[c]) {
			at++;
			return {
				kind: "pow",
				id: nextId++,
				base,
				exp: SUPER[c]
			};
		}
		return base;
	};
	const atom = () => {
		const c = peek();
		if (c === "(") {
			at++;
			const id = nextId++;
			const inner = expr();
			if (peek() !== ")") throw new Error(`Missing ) in "${text}"`);
			at++;
			return {
				kind: "group",
				id,
				inner
			};
		}
		if (c !== void 0 && /[a-h]/.test(c)) {
			at++;
			if (blank >= fill.length) throw new Error(`No number for blank ${blank + 1} in "${text}"`);
			return {
				kind: "num",
				id: nextId++,
				value: fill[blank++]
			};
		}
		const m = /^\d+/.exec(src.slice(at));
		if (!m) throw new Error(`Can't read "${text}" at ${at}`);
		at += m[0].length;
		return {
			kind: "num",
			id: nextId++,
			value: Number(m[0])
		};
	};
	const root = expr();
	if (peek() !== void 0) throw new Error(`Left over in "${text}" at ${at}`);
	return root;
}
var isNum = (n) => n.kind === "num";
/** The rule a node's step uses (its colour on the order card). */
function ruleOf(node) {
	if (node.kind === "pow") return "exponents";
	if (node.kind === "group") return "brackets";
	if (node.kind === "bin") return node.op === "×" || node.op === "÷" ? "times-divide" : "add-subtract";
	return "add-subtract";
}
/** The rule for a sign. */
var ruleOfOp = (op) => op === "×" || op === "÷" ? "times-divide" : "add-subtract";
/** A step that can be done now: a sign with a number each side, or a number with an exponent. */
function isReady(node) {
	if (node.kind === "bin") return isNum(node.left) && isNum(node.right);
	if (node.kind === "pow") return isNum(node.base);
	return false;
}
/** Every node, parents before children, left to right. */
function walk(node, out = []) {
	out.push(node);
	if (node.kind === "bin") {
		walk(node.left, out);
		walk(node.right, out);
	} else if (node.kind === "pow") walk(node.base, out);
	else if (node.kind === "group") walk(node.inner, out);
	return out;
}
var findNode = (root, id) => walk(root).find((n) => n.id === id);
/** The step the usual order does next: the first ready step in working order (inside out, left to right). */
function nextStep(root) {
	const visit = (n) => {
		if (isReady(n)) return n;
		if (n.kind === "bin") return visit(n.left) ?? visit(n.right);
		if (n.kind === "pow") return visit(n.base);
		if (n.kind === "group") return visit(n.inner);
		return null;
	};
	return visit(root);
}
/** A ready step's answer. Not a whole number (a division that doesn't go) gives NaN. */
function stepValue(node) {
	if (node.kind === "pow" && isNum(node.base)) return node.base.value ** node.exp;
	if (node.kind === "bin" && isNum(node.left) && isNum(node.right)) {
		const [a, b] = [node.left.value, node.right.value];
		if (node.op === "+") return a + b;
		if (node.op === "−") return a - b;
		if (node.op === "×") return a * b;
		return b !== 0 && a % b === 0 ? a / b : NaN;
	}
	throw new Error("Not a ready step");
}
/** Does the step with this id: its node becomes the answer (same id), and brackets round a lone number drop. */
function applyStep(root, id) {
	const step = findNode(root, id);
	if (!step || !isReady(step)) throw new Error(`Step ${id} is not ready`);
	const value = stepValue(step);
	const swap = (n) => {
		if (n.id === id) return {
			kind: "num",
			id,
			value
		};
		if (n.kind === "bin") return {
			...n,
			left: swap(n.left),
			right: swap(n.right)
		};
		if (n.kind === "pow") return {
			...n,
			base: swap(n.base)
		};
		if (n.kind === "group") {
			const inner = swap(n.inner);
			return isNum(inner) ? inner : {
				...n,
				inner
			};
		}
		return n;
	};
	return swap(root);
}
/** The tokens to draw. */
function tokensOf(node) {
	switch (node.kind) {
		case "num": return [{
			kind: "num",
			id: node.id,
			value: node.value
		}];
		case "bin": return [
			...tokensOf(node.left),
			{
				kind: "op",
				id: node.id,
				op: node.op
			},
			...tokensOf(node.right)
		];
		case "group": return [
			{
				kind: "open",
				id: node.id
			},
			...tokensOf(node.inner),
			{
				kind: "close",
				id: node.id
			}
		];
		case "pow": {
			const inner = tokensOf(node.base);
			const last = inner[inner.length - 1];
			inner[inner.length - 1] = {
				...last,
				exp: node.exp
			};
			return inner;
		}
	}
}
var SUP = [
	"",
	"",
	"²",
	"³"
];
/** The expression as text: "4 + 3 × 5", "(2 + 1)²". */
function format(node) {
	let out = "";
	for (const t of tokensOf(node)) if (t.kind === "num") out += `${out && !out.endsWith("(") ? " " : ""}${t.value}${t.exp ? SUP[t.exp] : ""}`;
	else if (t.kind === "op") out += ` ${t.op}`;
	else if (t.kind === "open") out += `${out && !out.endsWith("(") ? " " : ""}(`;
	else out += `)${t.exp ? SUP[t.exp] : ""}`;
	return out;
}
/**
* The step a pick of numbers means, or null. One number with an exponent is its own step; two numbers mean the sign that
* joins them. Ids are the number tokens' ids.
*/
function stepForPick(root, ids) {
	for (const n of walk(root)) {
		if (ids.length === 1 && n.kind === "pow" && isNum(n.base) && n.base.id === ids[0]) return n;
		if (ids.length === 2 && n.kind === "bin" && isNum(n.left) && isNum(n.right)) {
			const pair = [n.left.id, n.right.id];
			if (pair.includes(ids[0]) && pair.includes(ids[1]) && ids[0] !== ids[1]) return n;
		}
	}
	return null;
}
//#endregion
//#region shared/orderup/mistakes.ts
/**
* Why a pick or an answer was wrong, and the hint for it (docs/ORDERUP-PLAN.md, "Mistakes table"). The words here are the
* ones on screen and read aloud by Bella, so screens and clips share them.
*/
/** The sign token between two number tokens, when they sit side by side with no bracket between. */
function signBetween(root, a, b) {
	const tokens = tokensOf(root);
	let i = tokens.findIndex((t) => t.kind === "num" && t.id === a);
	let j = tokens.findIndex((t) => t.kind === "num" && t.id === b);
	if (i < 0 || j < 0) return null;
	if (i > j) [i, j] = [j, i];
	const between = tokens.slice(i + 1, j);
	const ops = between.filter((t) => t.kind === "op");
	if (ops.length !== 1 || between.some((t) => t.kind === "num")) return null;
	const op = ops[0];
	return {
		op: op.kind === "op" ? op.op : "+",
		crossesBracket: between.some((t) => t.kind === "open" || t.kind === "close")
	};
}
/** Is the node with this id inside brackets? */
function insideBrackets(root, id) {
	const path = (n, inGroup) => {
		if (n.id === id) return inGroup;
		const kids = n.kind === "bin" ? [n.left, n.right] : n.kind === "pow" ? [n.base] : n.kind === "group" ? [n.inner] : [];
		for (const k of kids) {
			const r = path(k, inGroup || n.kind === "group");
			if (r !== null) return r;
		}
		return null;
	};
	return path(root, false) ?? false;
}
/** Checks a pick (one number with an exponent, or two numbers). Every ready step is allowed. */
function checkPick(root, ids) {
	const step = stepForPick(root, ids);
	if (step) return {
		ok: true,
		step
	};
	const next = nextStep(root);
	if (ids.length !== 2) return {
		ok: false,
		mistake: "not-same-step",
		next
	};
	const sign = signBetween(root, ids[0], ids[1]);
	if (!sign) return {
		ok: false,
		mistake: "not-same-step",
		next
	};
	if (!next) return {
		ok: false,
		mistake: "not-same-step",
		next
	};
	const pow = walk(root).some((n) => n.kind === "pow" && isNum(n.base) && (n.base.id === ids[0] || n.base.id === ids[1]));
	if (sign.crossesBracket || insideBrackets(root, next.id) && !ids.every((id) => insideBrackets(root, id))) return {
		ok: false,
		mistake: "brackets-first",
		next
	};
	if (pow || next.kind === "pow") return {
		ok: false,
		mistake: "exponent-first",
		next
	};
	if (next.kind === "bin" && ruleOfOp(sign.op) === "add-subtract" && ruleOfOp(next.op) === "times-divide") return {
		ok: false,
		mistake: "rank",
		next
	};
	return {
		ok: false,
		mistake: "left-to-right",
		next
	};
}
/** Why a typed answer for a step is wrong. */
function answerMistake(step, given) {
	if (step.kind === "pow" && isNum(step.base) && given === step.base.value * step.exp) return "power-as-times";
	if (step.kind === "bin" && isNum(step.left) && isNum(step.right)) {
		const [a, b] = [step.left.value, step.right.value];
		if (step.op === "×" && given === a + b) return "added-not-multiplied";
		if (step.op === "÷" && (given === a - b || given === a * b)) return "divide-slip";
	}
	return "wrong";
}
/** The hint for a wrong pick, naming the step that goes next. */
function pickHint(mistake, next) {
	const step = next ? format(next) : "";
	switch (mistake) {
		case "rank": return `Multiply and divide before you add and subtract. Do ${step} first.`;
		case "left-to-right": return `${next?.kind === "bin" && ruleOfOp(next.op) === "times-divide" ? "× and ÷" : "+ and −"} are a team. Go left to right: ${step} first.`;
		case "brackets-first": return "Brackets first. Work inside the brackets before anything else.";
		case "exponent-first": return `Exponents come straight after brackets. Do ${step} first.`;
		case "not-same-step": return "Those numbers aren't joined by one sign. Pick two numbers with one sign between them.";
	}
}
/** The hint for a wrong answer to a step. */
function answerHint(mistake, step) {
	const text = format(step);
	if (mistake === "power-as-times" && step.kind === "pow" && isNum(step.base)) {
		const b = step.base.value;
		return `${text} means ${Array(step.exp).fill(b).join(" × ")}, not ${b} × ${step.exp}.`;
	}
	if (mistake === "added-not-multiplied" && step.kind === "bin" && isNum(step.left) && isNum(step.right)) return `${text} means ${step.left.value} groups of ${step.right.value}, not ${step.left.value} + ${step.right.value}.`;
	if (mistake === "divide-slip" && step.kind === "bin" && isNum(step.left) && isNum(step.right)) return `${text} asks how many ${step.right.value}s fit into ${step.left.value}.`;
	return `Not yet. Try ${text} again.`;
}
//#endregion
//#region shared/orderup/play.ts
/** The step picked for the pupil when only one is left (the whole expression is one ready step). */
var autoStep = (root) => isReady(root) ? root : null;
//#endregion
//#region src/games/orderup/look.ts
/**
* The screen's own reading of a bag (docs/ORDERUP-PLAN.md, "Help for kids who need it"): which rule a step uses, the
* "Let's look together" walk down the order card, the arithmetic help, and the worked example for each level. Nothing here
* decides what counts: the server replays every bag with shared/orderup/play.ts.
*/
/** Is the node with this id inside brackets? */
function inBrackets(root, id) {
	const find = (n, inside) => {
		if (n.id === id) return inside;
		const kids = n.kind === "bin" ? [n.left, n.right] : n.kind === "pow" ? [n.base] : n.kind === "group" ? [n.inner] : [];
		for (const k of kids) {
			const r = find(k, inside || n.kind === "group");
			if (r !== null) return r;
		}
		return null;
	};
	return find(root, false) ?? false;
}
/** The rule a step goes by: brackets for any step inside them, else its own sign's. */
var stepRule = (root, step) => inBrackets(root, step.id) ? "brackets" : ruleOf(step);
/** The number ids that make up a ready step. */
function stepNumbers(step) {
	if (step.kind === "pow" && isNum(step.base)) return [step.base.id];
	if (step.kind === "bin") return [step.left.id, step.right.id];
	return [];
}
/** "Let's look together": the order card's questions, down to the rule that answers. */
function lookLines(root) {
	const next = nextStep(root);
	if (!next) return [];
	const rule = stepRule(root, next);
	const lines = [];
	if (rule === "brackets") return ["Any brackets? Yes. Work inside them first."];
	lines.push("Any brackets? No.");
	if (rule === "exponents") return [...lines, "Any powers? Yes, here."];
	if (walk(root).some((n) => n.kind === "pow")) lines.push("Any powers? Not ready yet.");
	else lines.push("Any powers? No.");
	if (rule === "times-divide") return [...lines, "Any × or ÷? Yes. The first one, left to right."];
	return [
		...lines,
		"Any × or ÷? No.",
		"Then + and −, left to right: the first one."
	];
}
/** After a second wrong answer: the step worked out, to type in. */
function workedStep(step) {
	const text = format(step);
	const v = stepValue(step);
	if (step.kind === "pow" && isNum(step.base)) return `${text} = ${Array(step.exp).fill(step.base.value).join(" × ")} = ${v}`;
	if (step.kind === "bin" && isNum(step.left) && isNum(step.right)) {
		const [a, b] = [step.left.value, step.right.value];
		if (step.op === "×" && a <= 6) return `${text} = ${Array(a).fill(b).join(" + ")} = ${v}`;
		if (step.op === "÷") return `${text} = ${v}, because ${v} × ${b} = ${a}`;
	}
	return `${text} = ${v}`;
}
/** Groups of dots for a small times step after it was added (3 × 5: three groups of five). Null when too big to draw. */
function dotGroups(step) {
	if (step.kind !== "bin" || step.op !== "×" || !isNum(step.left) || !isNum(step.right)) return null;
	const [groups, each] = [step.left.value, step.right.value];
	return groups <= 6 && each <= 10 ? {
		groups,
		each
	} : null;
}
var RULE_SENTENCE = {
	brackets: "Brackets first.",
	exponents: "Powers come next.",
	"times-divide": "Multiply and divide before add and subtract, left to right.",
	"add-subtract": "Add and subtract last, left to right."
};
/** The worked example a level opens with the first time (the doc's). */
var EXAMPLES = {
	1: "20 − 6 + 3",
	2: "4 + 3 × 5",
	3: "2 × (4 + 1)",
	4: "2 + 3² × 2",
	5: "(8 − 2) ÷ 3 + 2²"
};
/** The example worked line by line. */
function exampleLines(text) {
	let root = parse(text);
	const out = [];
	for (let s = nextStep(root); s; s = nextStep(root)) {
		const rule = stepRule(root, s);
		out.push({
			before: format(root),
			step: `${format(s)} = ${stepValue(s)}`,
			rule,
			why: RULE_SENTENCE[rule]
		});
		root = applyStep(root, s.id);
	}
	out.push({
		before: format(root),
		step: null,
		rule: null,
		why: "Order up! That’s the answer."
	});
	return out;
}
//#endregion
//#region src/games/orderup/BagPlay.tsx
/**
* One bag (docs/ORDERUP-PLAN.md, layout A): the order card on the left, the bag in the middle, the ticket on the right. The
* pupil taps the two numbers that go together first (a number with a power on its own), types the step's answer, and the
* bag collapses. Every tap is kept as an event; the server replays them (shared/orderup/play.ts), so this screen only
* helps and shows.
*
* The help ladder, per step: the order card always; the hint after a wrong pick; "Let's look together" after a second; the
* pair glowing after a third (not on the "hints only" setting). Full help also lights the next rule before any tap.
*/
var import_jsx_runtime = require_jsx_runtime();
function BagPlay({ text, help, guided = false, say, onDone }) {
	const [root, setRoot] = (0, import_react.useState)(() => parse(text));
	const [step, setStep] = (0, import_react.useState)(() => autoStep(parse(text)));
	const [picked, setPicked] = (0, import_react.useState)([]);
	const [typed, setTyped] = (0, import_react.useState)("");
	const [wrongPicks, setWrongPicks] = (0, import_react.useState)(0);
	const [wrongAnswers, setWrongAnswers] = (0, import_react.useState)(0);
	const [hint, setHint] = (0, import_react.useState)(null);
	const [lines, setLines] = (0, import_react.useState)(() => [{
		text,
		rule: null
	}]);
	const [pulse, setPulse] = (0, import_react.useState)(null);
	const events = (0, import_react.useRef)([]);
	const last = (0, import_react.useRef)(Date.now());
	const finished = (0, import_react.useRef)(false);
	const bagSince = (0, import_react.useRef)(Date.now());
	const stamp = () => {
		const now = Date.now();
		const ms = Math.min(now - last.current, 6e5);
		last.current = now;
		return ms;
	};
	const next = nextStep(root);
	const rung = help === "hints" ? Math.min(wrongPicks, 1) : wrongPicks;
	const glowPair = !step && next && (rung >= 3 || guided && lines.length === 1) ? stepNumbers(next) : [];
	const glowSign = !step && next && rung >= 2 && next.kind === "bin" ? next.id : null;
	const litRule = step ? stepRule(root, step) : next && (hint || help === "full" || guided) ? stepRule(root, next) : null;
	const pick = (0, import_react.useCallback)((ids) => {
		const check = checkPick(root, ids);
		events.current.push({
			p: ids,
			ms: stamp()
		});
		setPicked([]);
		if (check.ok) {
			setStep(check.step);
			setHint(null);
			setTyped("");
			say(WORDS.whatIs(format(check.step)));
			return;
		}
		const wrong = wrongPicks + 1;
		setWrongPicks(wrong);
		const words = pickHint(check.mistake, check.next);
		const h = { text: words };
		if (help !== "hints" && wrong >= 2) h.look = lookLines(root);
		if (help !== "hints" && wrong >= 3) h.text = `${words} ${WORDS.tapGlowing}`;
		setHint(h);
		say(h.look ? [WORDS.lookTogether, ...h.look].join(" ") : h.text);
	}, [
		root,
		wrongPicks,
		help,
		say
	]);
	const tapNumber = (id, exp) => {
		if (step || finished.current) return;
		if (exp) return pick([id]);
		if (picked.includes(id)) return setPicked(picked.filter((x) => x !== id));
		if (picked.length === 1) return pick([picked[0], id]);
		setPicked([id]);
	};
	const submit = (0, import_react.useCallback)(() => {
		if (!step || typed === "" || finished.current) return;
		const value = Number(typed);
		events.current.push({
			a: value,
			ms: stamp()
		});
		const after = applyStep(root, step.id);
		const done = isNum(after);
		if (!(findNum(after, step.id) === value)) {
			const wrong = wrongAnswers + 1;
			setWrongAnswers(wrong);
			const mistake = answerMistake(step, value);
			const h = wrong >= 2 ? { text: workedStep(step) } : {
				text: answerHint(mistake, step),
				dots: mistake === "added-not-multiplied" ? dotGroups(step) : null
			};
			setHint(h);
			setTyped("");
			say(h.text);
			return;
		}
		const rule = stepRule(root, step);
		setLines((l) => [...l, {
			text: `= ${format(after)}`,
			rule
		}]);
		setPulse({
			id: step.id,
			rule
		});
		setRoot(after);
		setHint(null);
		setTyped("");
		setWrongPicks(0);
		setWrongAnswers(0);
		if (done) {
			finished.current = true;
			noteQuestion({
				spot: "Order of operations",
				skipped: false,
				ms: Date.now() - bagSince.current
			});
			setStep(null);
			onDone(events.current);
			return;
		}
		const auto = autoStep(after);
		setStep(auto);
		if (auto) say(WORDS.whatIs(format(auto)));
	}, [
		step,
		typed,
		root,
		wrongAnswers,
		say,
		onDone
	]);
	(0, import_react.useEffect)(() => {
		if (!step) return;
		const key = (e) => {
			if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
			if (/^[0-9]$/.test(e.key)) setTyped((t) => t.length < 5 ? t + e.key : t);
			else if (e.key === "Backspace") setTyped((t) => t.slice(0, -1));
			else if (e.key === "Enter") submit();
			else return;
			e.preventDefault();
		};
		window.addEventListener("keydown", key);
		return () => window.removeEventListener("keydown", key);
	}, [step, submit]);
	const stepIds = step ? stepNumbers(step) : [];
	const tokens = tokensOf(root);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-layout",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderCard, { lit: litRule }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ou-bag",
				"aria-label": "The bag",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "ou-bag__paper",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "ou-expr",
							"aria-label": format(root),
							children: tokens.map((t, i) => {
								if (t.kind === "num") {
									const isPicked = picked.includes(t.id) || stepIds.includes(t.id);
									const cls = [
										"ou-num",
										isPicked && "ou-num--picked",
										glowPair.includes(t.id) && "ou-num--glow",
										pulse?.id === t.id && `ou-num--pulse ou-rule--${pulse.rule}`
									].filter(Boolean).join(" ");
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: cls,
										"aria-pressed": isPicked,
										disabled: !!step || isNum(root),
										onClick: () => tapNumber(t.id, t.exp),
										children: [t.value, t.exp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", {
											className: "ou-rule--exponents",
											children: t.exp
										}) : null]
									}, `n${t.id}-${i}`);
								}
								if (t.kind === "op") {
									const cls = `ou-op ou-rule--${ruleOfOp(t.op)}${glowSign === t.id ? " ou-op--glow" : ""}`;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cls,
										"aria-hidden": "true",
										children: t.op
									}, `o${t.id}`);
								}
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ou-paren ou-rule--brackets",
									"aria-hidden": "true",
									children: [t.kind === "open" ? "(" : ")", t.kind === "close" && t.exp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("sup", { children: t.exp }) : null]
								}, `${t.kind}${t.id}`);
							})
						})
					}),
					hint && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ou-hint",
						role: "status",
						children: [
							hint.look && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ou-hint__lead",
								children: WORDS.lookTogether
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "ou-hint__look",
								children: hint.look.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: hint.text }),
							hint.dots && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ou-dots",
								"aria-hidden": "true",
								children: Array.from({ length: hint.dots.groups }, (_, g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ou-dots__group",
									children: Array.from({ length: hint.dots.each }, (_, d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "ou-dot" }, d))
								}, g))
							})
						]
					}),
					!isNum(root) && (step ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ou-pad-wrap",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ou-ask",
								children: WORDS.whatIs(format(step))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "ou-typed",
								"aria-live": "polite",
								"aria-label": "Your answer",
								children: typed || "\xA0"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "ou-pad",
								children: [
									[
										1,
										2,
										3,
										4,
										5,
										6,
										7,
										8,
										9
									].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ou-key",
										onClick: () => setTyped((t) => t.length < 5 ? t + d : t),
										children: d
									}, d)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ou-key ou-key--soft",
										onClick: () => setTyped((t) => t.slice(0, -1)),
										"aria-label": WORDS.clear,
										children: "⌫"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ou-key",
										onClick: () => setTyped((t) => t.length < 5 ? t + "0" : t),
										children: "0"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "ou-key ou-key--go",
										onClick: submit,
										disabled: typed === "",
										children: WORDS.check
									})
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ou-ask",
						children: tokens.some((t) => t.kind === "num" && t.exp) ? `${WORDS.tapPair} ${WORDS.tapPower}` : WORDS.tapPair
					}))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "ou-ticket",
				"aria-label": WORDS.ticket,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: WORDS.ticket }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: lines.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: l.rule ? `ou-ticket__line ou-ticket__line--${l.rule}` : "ou-ticket__line",
					children: l.text
				}, i)) })]
			})
		]
	});
}
function findNum(root, id) {
	if (root.id === id && isNum(root)) return root.value;
	if (root.kind === "bin") return findNum(root.left, id) ?? findNum(root.right, id);
	if (root.kind === "pow") return findNum(root.base, id);
	if (root.kind === "group") return findNum(root.inner, id);
	return null;
}
/** The order card: the four rules in their colours, with the one that applies now lit. */
function OrderCard({ lit }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "ou-card",
		"aria-label": WORDS.card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: WORDS.card }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: RULES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: `ou-card__rule ou-rule--${r.rule}${lit === r.rule ? " ou-card__rule--lit" : ""}`,
			"aria-current": lit === r.rule ? "step" : void 0,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ou-card__signs",
					children: r.signs
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ou-card__name",
					children: r.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ou-card__short",
					children: r.short
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ou-card__note",
					children: r.note
				})
			]
		}, r.rule)) })]
	});
}
//#endregion
//#region src/games/orderup/OrderUpGame.tsx
/**
* Order Up! (docs/ORDERUP-PLAN.md): the level road, the worked example on a level's first open, a set of eight bags, and
* the set's result. The screens only show what the backend says; the server makes the bags and replays each one.
*/
var levelName = (level) => LEVEL_NAMES[level] ?? `Level ${level}`;
function OrderUpGame({ backend, onExit, extra }) {
	const [state, setState] = (0, import_react.useState)(null);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "loading" });
	const [failed, setFailed] = (0, import_react.useState)(null);
	const read = useReadAloud({ defaultOn: true });
	const fail = (0, import_react.useCallback)((e) => setFailed(e instanceof OrderUpError ? e.message : WORDS.wentWrong), []);
	const say = (0, import_react.useCallback)((text) => {
		if (read.on) speak(text, VOICE_FOLDER);
	}, [read.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	(0, import_react.useEffect)(() => {
		backend.load().then((s) => {
			setState(s);
			setScreen({ kind: "road" });
		}, fail);
	}, [backend, fail]);
	const start = (level) => backend.start(level).then((set) => {
		if (!(state?.seen.includes(`level-${level}`) ?? true) && EXAMPLES[level]) setScreen({
			kind: "example",
			level,
			then: set
		});
		else setScreen({
			kind: "bag",
			set,
			slot: 0,
			guided: false,
			sending: false
		});
	}, fail);
	const exampleDone = (level, then) => {
		const kind = `level-${level}`;
		if (!state?.seen.includes(kind)) {
			setState((s) => s && {
				...s,
				seen: [...s.seen, kind]
			});
			backend.markSeen([kind]).catch(() => void 0);
		}
		setScreen(then ? {
			kind: "bag",
			set: then,
			slot: 0,
			guided: true,
			sending: false
		} : { kind: "road" });
	};
	const bagDone = (set, slot, events) => {
		setScreen({
			kind: "bag",
			set,
			slot,
			guided: false,
			sending: true
		});
		backend.bag(set.seed, slot, events).then((reply) => {
			if (reply.done < ORDERUP.setSize) {
				setScreen({
					kind: "bag",
					set,
					slot: reply.done,
					guided: false,
					sending: false
				});
				return;
			}
			if (reply.passed !== void 0 && reply.open !== void 0) setState((s) => s && {
				...s,
				passed: reply.passed,
				open: reply.open
			});
			setScreen({
				kind: "result",
				set,
				reply
			});
		}, fail);
	};
	const rootRef = (0, import_react.useRef)(null);
	useGameKeys(rootRef, screen.kind !== "bag");
	let body;
	if (failed) body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "ou-message",
		children: failed
	});
	else if (!state || screen.kind === "loading") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "ou-message",
		children: "…"
	});
	else if (screen.kind === "road") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Road, {
		state,
		onStart: start,
		onShow: (level) => setScreen({
			kind: "example",
			level,
			then: null
		})
	});
	else if (screen.kind === "example") body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Example, {
		level: screen.level,
		say,
		onDone: () => exampleDone(screen.level, screen.then)
	});
	else if (screen.kind === "bag") {
		const { set, slot } = screen;
		body = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ou-set",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetBar, {
				set,
				slot
			}), screen.sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ou-message ou-message--order",
				role: "status",
				children: WORDS.orderUp
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BagPlay, {
				text: set.bags[slot].text,
				help: set.help,
				guided: screen.guided,
				say,
				onDone: (events) => bagDone(set, slot, events)
			}, `${set.seed}-${slot}`)]
		});
	} else body = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Result, {
		set: screen.set,
		reply: screen.reply,
		state,
		say,
		onAgain: () => start(screen.set.level),
		onNext: start,
		onRoad: () => setScreen({ kind: "road" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-root",
		ref: rootRef,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ou-bar",
				children: [
					onExit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "ou-button",
						"data-key": screen.kind === "road" ? "esc" : void 0,
						onClick: onExit,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "←"
							}),
							" ",
							WORDS.home
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "ou-title",
						children: WORDS.title
					}),
					read.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ou-button",
						"aria-pressed": read.on,
						onClick: () => read.setOn(!read.on),
						children: read.on ? WORDS.readOn : WORDS.readOff
					})
				]
			}),
			body,
			extra
		]
	});
}
/** The level road: seven bags, passed, open, locked or still to come. */
function Road({ state, onStart, onShow }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-road-wrap",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ou-lead",
				tabIndex: -1,
				ref: heading,
				children: WORDS.road
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "ou-road",
				children: Array.from({ length: ORDERUP.levels }, (_, i) => i + 1).map((level) => {
					const passed = level <= state.passed;
					const built = level <= state.live;
					const open = built && level <= state.open;
					const status = passed ? WORDS.passedMark : !built ? WORDS.soon : !open ? WORDS.locked : "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: `ou-stop${passed ? " ou-stop--passed" : ""}${open ? " ou-stop--open" : ""}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ou-stop__bag",
								"aria-hidden": "true",
								children: passed ? "✓" : level
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ou-stop__text",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									"Level ",
									level,
									": ",
									levelName(level)
								] }), status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ou-stop__status",
									children: status
								})]
							}),
							open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ou-stop__buttons",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "ou-button ou-button--go",
									"data-key": String(level),
									onClick: () => onStart(level),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(level) }), passed ? WORDS.again : WORDS.start]
								}), EXAMPLES[level] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "ou-button ou-button--quiet",
									onClick: () => onShow(level),
									children: WORDS.showMe
								})]
							})
						]
					}, level);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TurnPhoneCard, { want: "portrait" })
		]
	});
}
/** The bar of eight bags in a set. */
function SetBar({ set, slot }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-setbar",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
			"Level ",
			set.level,
			": ",
			levelName(set.level)
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ou-setbar__bags",
			"aria-label": WORDS.bagOf(slot + 1, set.bags.length),
			children: set.bags.map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `ou-setbar__bag${i < slot ? " ou-setbar__bag--done" : i === slot ? " ou-setbar__bag--now" : ""}` }, i))
		})]
	});
}
/** The worked example, one line at a time: each line does one step, marked in its rule's colour, with one sentence why. */
function Example({ level, say, onDone }) {
	const lines = (0, import_react.useMemo)(() => exampleLines(EXAMPLES[level]), [level]);
	const [shown, setShown] = (0, import_react.useState)(1);
	const line = lines[shown - 1];
	(0, import_react.useEffect)(() => {
		say(line.step ? `${line.why} ${line.step}.` : line.why);
	}, [line, say]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-layout",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderCard, { lit: line.rule }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "ou-bag",
			"aria-label": WORDS.workedTitle(levelName(level)),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "ou-example__title",
					children: WORDS.workedTitle(levelName(level))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "ou-example",
					children: lines.slice(0, shown).map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: i === shown - 1 ? "ou-example__line ou-example__line--now" : "ou-example__line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ou-example__expr",
								children: i === 0 ? l.before : `= ${l.before}`
							}),
							l.step && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `ou-example__step ou-rule--${l.rule}`,
								children: l.step
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ou-example__why",
								children: l.why
							})
						]
					}, i))
				}),
				shown < lines.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ou-button ou-button--go",
					"data-key": "enter",
					onClick: () => setShown(shown + 1),
					children: WORDS.workedNext
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "ou-button ou-button--go",
					"data-key": "enter",
					onClick: onDone,
					children: WORDS.workedGo
				})
			]
		})]
	});
}
/** How the set went: passed (maybe a new level and its achievement) or not yet. */
function Result({ set, reply, state, say, onAgain, onNext, onRoad }) {
	const title = reply.newLevel ? WORDS.passedLevel(levelName(set.level)) : reply.passedSet ? WORDS.passedAgain : WORDS.setDone(reply.good, set.bags.length);
	const next = set.level + 1;
	const canNext = reply.newLevel && next <= state.open;
	(0, import_react.useEffect)(() => {
		say(reply.passedSet ? title : `${title}. ${WORDS.notYet}`);
	}, [
		say,
		title,
		reply.passedSet
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ou-result",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: title }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.setDone(reply.good, set.bags.length) }),
			reply.newLevel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "ou-badge",
				children: WORDS.newBadge(BADGES[set.level])
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["orderup"],
				watch: true,
				atOpen: true
			}),
			!reply.passedSet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: WORDS.notYet }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "ou-result__buttons",
				children: [
					canNext && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ou-button ou-button--go",
						"data-key": "enter",
						onClick: () => onNext(next),
						children: WORDS.nextLevel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: canNext ? "ou-button" : "ou-button ou-button--go",
						"data-key": canNext ? void 0 : "enter",
						onClick: onAgain,
						children: WORDS.again
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "ou-button ou-button--quiet",
						"data-key": "esc",
						onClick: onRoad,
						children: WORDS.backToRoad
					})
				]
			})
		]
	});
}
//#endregion
//#region src/games/orderup/OrderUpPlay.tsx
/**
* Order Up! in the hub, on the school's `orderup` server function (src/data/orderup.ts). Back goes to the Activities page.
*/
function OrderUpPlay() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderUpGame, {
		backend: liveOrderUp,
		onExit: () => navigate("/activities")
	});
}
//#endregion
export { OrderUpPlay };
