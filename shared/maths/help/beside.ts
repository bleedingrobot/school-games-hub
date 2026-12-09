/**
 * Help me for the skills beside the ladder (`inAuto: false` in shared/maths/ladder.ts): equal rows and arrays, the level
 * see-saw, odd and even, counting berries and the number lines. Their own games draw them, but any maths game asks them
 * typed when a teacher picks the skill, and they had no Help me (found 9 Dec 2026 NZ). Same rules as every card: the
 * picture first, steps that never give the answer, a Show me that ends on it, short plain words for Years 1-3.
 */
import { answerLine, evaluate } from "./showMe";
import type { Picture } from "../pictures/types";
import type { HelpCard, Helper } from "./types";

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({
  kind,
  title,
  steps,
});
const withShow = (c: HelpCard, ...lines: string[]): HelpCard => ({
  ...c,
  show: lines,
});
const drawn = (c: HelpCard, picture: Picture): HelpCard => ({
  ...c,
  material: { kind: "picture", picture },
});
const whole = (t: string | undefined) =>
  t !== undefined && /^\d+$/.test(t) ? Number(t) : null;
const rowsWord = (n: number) => `${n} ${n === 1 ? "row" : "rows"}`;
/** c, 2c, 3c … for r rows (the middle left out when it is long). */
const countUp = (c: number, r: number) => {
  const all = Array.from({ length: r }, (_, i) => c * (i + 1));
  return (
    all.length > 6 ? [...all.slice(0, 3), "...", all[all.length - 1]] : all
  ).join(", ");
};

// ---------------------------------------------------------------- equal rows and arrays (Swamp Hen's Reed Rows)

/** Doubling for 2 rows, double twice for 4, adding the rows otherwise: the way in before counting in lots. */
function addRows(r: number, c: number): HelpCard {
  if (r === 2)
    return withShow(
      card(
        "double",
        "Double it",
        `2 rows of ${c} is double ${c}.`,
        `Double ${c} = ?`,
      ),
      `Double ${c} = ${c * 2}.`,
      answerLine(c * 2),
    );
  if (r === 4)
    return withShow(
      card(
        "double",
        "Double, then double again",
        `2 rows of ${c} is double ${c}: ${c * 2}.`,
        `4 rows is double that. Double ${c * 2} = ?`,
      ),
      `Double ${c} = ${c * 2}.`,
      `Double ${c * 2} = ${c * 4}.`,
      answerLine(c * 4),
    );
  const adds = Array.from({ length: r }, () => String(c)).join(" + ");
  return withShow(
    card(
      "add-rows",
      "Add the rows",
      `Each row has ${c} shoots.`,
      `Add ${r} lots of ${c}: ${adds} = ?`,
    ),
    `${adds} = ${r * c}.`,
    answerLine(r * c),
  );
}

/** "Plant 4 rows of 6", "Which is 3 rows of 5": count the rows of shoots in the picture, then add the rows. */
function plant(r: number, c: number): HelpCard {
  const first = withShow(
    card(
      "array",
      "Count the rows of shoots",
      `There are ${rowsWord(r)} of ${c} shoots.`,
      `Count in ${c}s, one row at a time: ${c}, ...`,
      "Keep going to the last row. How many shoots in all? ?",
    ),
    `${countUp(c, r)}.`,
    answerLine(r * c),
  );
  // Doubling or adding the rows comes first; counting in lots goes last.
  const picture: Picture = { kind: "array", rows: r, cols: c };
  if (r > 5) return drawn(first, picture);
  return { ...drawn(addRows(r, c), picture), also: drawn(first, picture) };
}

const arrays: Helper = (q) => {
  const p = q.parts;
  const at = p[0] === "Which" && p[1] === "is" ? 2 : 1;
  const verb = p[0];
  if (
    verb === "Share" &&
    p.length === 5 &&
    p[2] === "into" &&
    p[4] === "rows"
  ) {
    const t = whole(p[1]);
    const r = whole(p[3]);
    if (!t || !r || t % r) return null;
    const each = t / r;
    const c = withShow(
      card(
        "array-divide",
        "Deal them into rows",
        `Put the ${t} shoots into ${rowsWord(r)}, one at a time, like dealing cards.`,
        "Keep going until every row has the same.",
        "How many shoots in each row? ?",
      ),
      `${rowsWord(r)} of ${each} make ${t}.`,
      answerLine(each),
    );
    const also = withShow(
      card(
        "times-fact",
        "Count in rows",
        `Count in ${r}s up to ${t}: each ${r} is one more shoot in every row.`,
        `How many ${r}s make ${t}? ?`,
      ),
      `${countUp(r, each)}: that is ${each} lots of ${r}.`,
      answerLine(each),
    );
    return {
      ...drawn(c, { kind: "array", rows: r, cols: each, groups: true }),
      also,
    };
  }
  if (
    !["Plant", "Turn", "Which", "Cut"].includes(verb) ||
    p.length !== at + 4 ||
    p[at + 1] !== "rows" ||
    p[at + 2] !== "of"
  )
    return null;
  const r = whole(p[at]);
  const c = whole(p[at + 3]);
  if (!r || !c) return null;
  if (verb === "Turn") {
    // Turned round, 3 rows of 5 is 5 rows of 3: the same shoots.
    const turned = withShow(
      card(
        "array",
        "Turning does not change it",
        `Turn ${rowsWord(r)} of ${c} round: now it is ${rowsWord(c)} of ${r}.`,
        "Turning it round does not change how many shoots there are.",
        `Count in ${Math.max(r, c)}s, whichever way is easier. How many shoots? ?`,
      ),
      `${countUp(Math.max(r, c), Math.min(r, c))}.`,
      answerLine(r * c),
    );
    return {
      ...drawn(turned, { kind: "array", rows: c, cols: r }),
      also: plant(r, c),
    };
  }
  if (verb === "Cut" && r > 5) {
    // "Cut 6 rows of 7 into a row you know and one more": 5 rows you know, then the rows left.
    const more = r - 5;
    const c1 = withShow(
      card(
        "split-array",
        "Cut it into parts you know",
        `Cut the ${r} rows into 5 rows and ${rowsWord(more)}.`,
        `5 rows of ${c}: count in ${c}s 5 times.`,
        `${rowsWord(more)} of ${c}: count in ${c}s ${more === 1 ? "once" : `${more} times`}.`,
        "Add the two parts. How many shoots in all? ?",
      ),
      `5 rows of ${c} = ${5 * c}.`,
      `${rowsWord(more)} of ${c} = ${more * c}.`,
      `${5 * c} + ${more * c} = ${r * c}.`,
      answerLine(r * c),
    );
    return drawn(c1, { kind: "array", rows: r, cols: c });
  }
  return plant(r, c);
};

// ---------------------------------------------------------------- the level see-saw (balance)

/** The number that makes `side` (with one "?") come to `want`, or null. */
function fill(side: string[], want: number): number | null {
  for (let x = 0; x <= 1000; x++) {
    const v = evaluate(
      side.map((t) => (t === "?" ? String(x) : t === "-" ? "−" : t)).join(" "),
    );
    if (v === want) return x;
  }
  return null;
}
const says = (side: string[]) =>
  side.map((t) => (t === "-" ? "−" : t)).join(" ");

/** "Level see-saw: 6 + 7 = 7 + ?", "Level see-saw: 3 = 8 - ?": work out the full side, the other side makes the same. */
const seeSaw: Helper = (q) => {
  const p = q.parts;
  if (p[0] !== "Level" || p[1] !== "see-saw:") return null;
  const eq = p.slice(2);
  const at = eq.indexOf("=");
  if (at < 1) return null;
  const left = eq.slice(0, at);
  const right = eq.slice(at + 1);
  const [full, gap] = left.includes("?") ? [right, left] : [left, right];
  if (!gap.includes("?") || full.includes("?")) return null;
  const value = evaluate(says(full));
  if (value === null) return null;
  const answer = fill(gap, value);
  if (answer === null) return null;
  const known =
    full.length === 1
      ? `One side is ${value}.`
      : `Work out the side with no gap: ${says(full)} = ${value}.`;
  const main = withShow(
    card(
      "balance",
      "Make both sides the same",
      "A level see-saw has the same amount on both sides.",
      known,
      `So ${says(gap)} must make ${value} too. What goes in the gap? ?`,
    ),
    `${says(gap).replace("?", String(answer))} = ${value}.`,
    answerLine(answer),
  );
  // "6 + 7 = 7 + ?": the same number is on both sides, so the other two match.
  const same =
    full.length === 3 && gap.length === 3 && full[1] === "+" && gap[1] === "+"
      ? full.filter((t) => t !== "+").find((t) => gap.includes(t))
      : undefined;
  const also = same
    ? withShow(
        card(
          "balance-same",
          "Look for the same number",
          `Both sides have a ${same}.`,
          `So the other numbers must be the same too. What goes in the gap? ?`,
        ),
        `Both sides have ${same}, and ${full.filter((t) => t !== "+" && t !== same)[0] ?? same} matches the gap.`,
        answerLine(answer),
      )
    : undefined;
  return {
    ...drawn(main, { kind: "balance", left: says(left), right: says(right) }),
    also,
  };
};

/** "True or false? 9 + 3 = 5 + 7": work out each side; the same number on both sides is true. */
const trueFalse: Helper = (q) => {
  const p = q.parts;
  if (p[0] !== "True" || p[1] !== "or" || p[2] !== "false?") return null;
  const eq = p.slice(3);
  const at = eq.indexOf("=");
  if (at < 1) return null;
  const left = says(eq.slice(0, at));
  const right = says(eq.slice(at + 1));
  const a = evaluate(left);
  const b = evaluate(right);
  if (a === null || b === null) return null;
  const label =
    (q.choiceLabels ?? []).find(
      (l) => l.toLowerCase() === (a === b ? "true" : "false"),
    ) ?? (a === b ? "True" : "False");
  // No see-saw picture: it would be drawn level even when the sides are not the same.
  return withShow(
    card(
      "balance",
      "Work out each side",
      "An equals sign means both sides make the same number.",
      `Work out the left side, ${left}, then the right side, ${right}.`,
      "Do both sides make the same number? True or false? ?",
    ),
    `${left} = ${a} and ${right} = ${b}.`,
    a === b ? `Both sides make ${a}.` : `${a} and ${b} are not the same.`,
    answerLine(label),
  );
};

// ---------------------------------------------------------------- odd and even, and ten and some more

/** "Is 7 odd or even?": put them in pairs; one left over is odd. */
const oddEven: Helper = (q) => {
  const p = q.parts;
  if (
    p.length !== 5 ||
    p[0] !== "Is" ||
    p[2] !== "odd" ||
    p[3] !== "or" ||
    p[4] !== "even?"
  )
    return null;
  const n = whole(p[1]);
  if (n === null) return null;
  const odd = n % 2 === 1;
  const label =
    (q.choiceLabels ?? []).find(
      (l) => l.toLowerCase() === (odd ? "odd" : "even"),
    ) ?? (odd ? "odd" : "even");
  const steps =
    n <= 10
      ? [
          `Put ${n} ${n === 1 ? "counter" : "counters"} in pairs, two by two.`,
          "If every counter has a partner, the number is even. If one is left over, it is odd.",
          `Is ${n} odd or even? ?`,
        ]
      : [
          `Look at the last digit of ${n}: ${n % 10}.`,
          "Numbers ending in 0, 2, 4, 6 or 8 are even. The rest are odd.",
          `Is ${n} odd or even? ?`,
        ];
  const pairs = Math.floor(n / 2);
  return {
    ...withShow(
      card("odd-even", "Make pairs", ...steps),
      n <= 10
        ? `${n} makes ${pairs} pairs${odd ? " and 1 left over" : " with none left over"}.`
        : `${n} ends in ${n % 10}.`,
      answerLine(label),
    ),
    material: { kind: "pairs", items: [{ label: String(n), n: n % 10 }] },
  };
};

/** "10 + ? = 24": 24 is a ten and some more, so take the ten away. */
const tenAndMore: Helper = (q) => {
  const p = q.parts;
  if (
    p.length !== 5 ||
    p[0] !== "10" ||
    p[1] !== "+" ||
    p[2] !== "?" ||
    p[3] !== "="
  )
    return null;
  const c = whole(p[4]);
  if (c === null || c < 10) return null;
  return {
    ...withShow(
      card(
        "ten-and",
        "Take the ten away",
        `${c} is 10 and some more.`,
        `Take the 10 away from ${c}.`,
        `${c} − 10 = ?`,
      ),
      `${c} − 10 = ${c - 10}.`,
      answerLine(c - 10),
    ),
    material: { kind: "blocks", set: { t: Math.floor(c / 10), o: c % 10 } },
  };
};

// ---------------------------------------------------------------- counting berries

/** "Count out 6 berries: how many?", "Count 14 line berries: how many?", "Plate of 4 and one more: how many?". */
const counting: Helper = (q) => {
  const p = q.parts;
  const tail = p.slice(-3).join(" ");
  if (p[0] === "Plate" && p[1] === "of" && tail === "more: how many?") {
    const n = whole(p[2]);
    if (n === null) return null;
    return drawn(
      withShow(
        card(
          "count-on",
          "Count on one",
          `There are ${n} berries on the plate. Say ${n}.`,
          "Count on one more berry.",
          `What comes after ${n}? ?`,
        ),
        `${n} and one more is ${n + 1}.`,
        answerLine(n + 1),
      ),
      { kind: "dot-rows", rows: [n, 1] },
    );
  }
  if (p[0] !== "Count" || p.slice(-3).join(" ") !== "berries: how many?")
    return null;
  const n = whole(p[1] === "out" ? p[2] : p[1]);
  if (n === null) return null;
  const tens =
    n > 10 ? ["Count the first 10, then keep going: 11, 12, ..."] : [];
  const rows = n > 10 ? [10, n - 10] : [n];
  return drawn(
    withShow(
      card(
        "count",
        "Touch and count",
        "Touch each berry once and say one number for each: 1, 2, 3, ...",
        ...tens,
        "The last number you say is how many. How many berries? ?",
      ),
      `Counting every berry gets to ${n}.`,
      answerLine(n),
    ),
    { kind: "dot-rows", rows, fives: true },
  );
};

// ---------------------------------------------------------------- number lines to 100 and 1000

/** "Place 63 on the 100 line", "Read 980 on the 1000 line", "Zoom 40-50 at 41": find the marks either side, count on. */
const numberLine: Helper = (q) => {
  const p = q.parts;
  let n: number | null = null;
  let from = 0;
  let to = 0;
  if (
    (p[0] === "Place" || p[0] === "Read") &&
    p.length === 6 &&
    p[2] === "on" &&
    p[3] === "the" &&
    p[5] === "line"
  ) {
    n = whole(p[1]);
    to = whole(p[4]) ?? 0;
  } else if (p[0] === "Zoom" && p.length === 4 && p[2] === "at") {
    const m = /^(\d+)-(\d+)$/.exec(p[1]);
    if (!m) return null;
    [from, to] = [Number(m[1]), Number(m[2])];
    n = whole(p[3]);
  } else return null;
  if (n === null || to <= from || n < from || n > to) return null;
  const step = (to - from) / 10;
  const lo = from + Math.floor((n - from) / step) * step;
  const hi = Math.min(to, lo + step);
  const labels = Array.from({ length: 11 }, (_, i) => from + i * step);
  const steps =
    n === lo
      ? [
          `The line goes from ${from} to ${to}, with a mark every ${step}.`,
          `Count along the marks: ${from}, ${from + step}, ${from + 2 * step}, ...`,
          `Which mark is ${n}? ?`,
        ]
      : [
          `The line goes from ${from} to ${to}, with a mark every ${step}.`,
          `${n} is between the marks ${lo} and ${hi}.`,
          `Count on from ${lo}. Where is ${n}? ?`,
        ];
  return drawn(
    withShow(
      card("number-line", "Find the marks either side", ...steps),
      n === lo ? `${n} is on a mark.` : `${n} is between ${lo} and ${hi}.`,
      answerLine(n),
    ),
    {
      kind: "number-line",
      from,
      to,
      step,
      labels: [labels[0], labels[5], labels[10]],
    },
  );
};

export const BESIDE_HELPERS: Helper[] = [
  arrays,
  seeSaw,
  trueFalse,
  oddEven,
  tenAndMore,
  counting,
  numberLine,
];
