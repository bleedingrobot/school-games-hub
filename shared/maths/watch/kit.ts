/**
 * The pieces every "Watch it with Pip" lesson is made of (lessons.ts explains what a lesson is): the picture on the board,
 * the beats, and small helpers for the skills with too many numbers to record every sentence.
 *
 * Bella's voice is recorded, so a line with the question's own numbers in it can only be used where there are few of them
 * (lessons.ts). Everywhere else (line.ts, blocks.ts ...) the sentence has no number, the picture shows the numbers, and a
 * number is said as a short sentence of its own ("Start here." "275."), which never sounds joined up.
 */
import { helpCardsFor } from '../help';
import { num, show } from '../help/read';
import type { HelpQuestion } from '../help/types';

/** b(lue) and r(ed) counters; `off` is one taken away, drawn faint. */
export type DotColour = 'b' | 'r' | 'off';
export interface Dot { id: number; x: number; y: number; r: number; c: DotColour }
/** Squares of a ten frame (`on`: an empty space being counted, `full`: the ten is made) and rings round a group. */
export interface Box { x: number; y: number; w: number; h: number; kind: 'cell' | 'on' | 'full' | 'edge' | 'edge-full' | 'ring' }
export interface Label { x: number; y: number; text: string; on?: 'dot' | 'board'; size?: number; tone?: Tone; /** Kept from beat to beat, so the text slides to its new place. */ slide?: string }
export interface Scene { dots: Dot[]; boxes: Box[]; labels: Label[]; shapes?: Shape[] }
/** Any other thing on the board. `id` is kept from beat to beat, so it moves and changes colour instead of blinking. */
export type Tone = 'blue' | 'red' | 'gold' | 'pale' | 'green' | 'ink' | 'line' | 'off';
export type Shape =
  | { id: string; k: 'rect'; x: number; y: number; w: number; h: number; tone: Tone; round?: number }
  | { id: string; k: 'circle'; x: number; y: number; r: number; tone: Tone }
  /** Drawn on from its start, like a pen: a jump, a clock hand, an arrow. `fill`: a closed shape instead. */
  | { id: string; k: 'path'; d: string; tone: Tone; fill?: boolean; thick?: number };
export type Pose = 'wave' | 'point' | 'think' | 'cheer';
/** A piece of the sum at the top: a plain string, or [colour, text] ("t" is the gold ten). */
export type Token = string | ['b' | 'r' | 't', string];

export interface Beat {
  say: string;
  pose: Pose;
  sum: Token[];
  scene: Scene;
  /** Milliseconds into the line before the dots move. */
  after?: number;
  /** A counted number ("6."): the caption before it stays, and Back and Next pass over it. */
  count?: boolean;
}

export interface Lesson {
  kind: string;
  /** The question's words, shown small under the sum ("Sam finds 39 shells. Then he finds 17 more."). */
  prompt?: string;
  beats: Beat[];
  /** The pupil's own step, asked by the last beat. */
  choices: string[];
  answer: string;
  /** After a wrong tap, then the choices again. */
  nearly: Beat[];
  /** After the right tap. */
  right: Beat[];
}

/** The board the pictures are drawn on. */
export const BOARD = { w: 380, h: 322 };

export const EMPTY: Scene = { dots: [], boxes: [], labels: [] };
export const AGAIN = 'So how many is that?';
export const TOGETHER = "Nearly! Let's count them together.";
export const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** Four choices in order, the right one in a different place from question to question. */
export function near(answer: number, step = 1): string[] {
  const units = Math.round(answer / step);
  // No choice below 0 unless the answer is; a choice of 0 only for small steps.
  const place = answer < 0 ? Math.abs(units) % 4 : Math.min(units % 4, units - (step > 1 ? 1 : 0));
  return range(0, 3).map((i) => show(answer + (i - Math.max(0, place)) * step));
}

/** Counting out loud: one beat for each number, the labels building up. */
export function counting(from: Omit<Beat, 'say'>, numbers: readonly number[], label: (n: number, i: number) => Label, boxes?: (i: number) => Box[]): Beat[] {
  return numbers.map((n, i) => ({
    ...from,
    say: `${n}.`,
    count: true,
    scene: { ...from.scene, boxes: boxes ? boxes(i) : from.scene.boxes, labels: [...from.scene.labels, ...numbers.slice(0, i + 1).map(label)] },
  }));
}

// ---------------------------------------------------------------- lessons whose sentences have no numbers

/** Whole numbers with a clip of their own. */
export const SAID_TO = 1000;
/** "275." on its own, as a beat after `beat`; nothing for a number that isn't recorded (the picture still shows it). */
export function sayNumber(beat: Beat, n: number): Beat[] {
  return Number.isInteger(n) && n >= 0 && n <= SAID_TO ? [{ ...beat, say: `${n}.`, count: true, after: undefined }] : [];
}

/** What the question asks for and what to tap, read from its Show me line (checked for every ladder question by help.test.ts). */
export function askOf(q: HelpQuestion): { answer: string; choices: string[]; value: number | null } | null {
  const line = helpCardsFor(q).find((c) => c.show?.length)?.show?.at(-1);
  const answer = line?.match(/^The answer is (.*)\.$/s)?.[1];
  if (!answer) return null;
  const value = num(answer);
  if (q.choiceLabels?.length) return q.choiceLabels.includes(answer) ? { answer, value, choices: [...q.choiceLabels] } : null;
  if (value === null) return null;
  if (q.choices?.length) {
    const choices = q.choices.map(show);
    return choices.includes(show(value)) ? { answer: show(value), value, choices } : null;
  }
  // Four answers one step apart, the step the size of the answer's last digit that counts (280 goes in tens, 4.6 in tenths).
  const decimals = answer.split('.')[1]?.length ?? 0;
  if (decimals && /0$/.test(answer)) {
    const step = 0.5;
    return { answer, value, choices: near(value, step).map((c) => (num(c)!).toFixed(decimals)) };
  }
  const step = decimals ? 10 ** -decimals : value === 0 ? 1 : 10 ** Math.min(6, String(Math.abs(value)).match(/0*$/)![0].length);
  return { answer: show(value), value, choices: near(value, Math.abs(value) === step ? step / (step > 1 ? 10 : 1) : step) };
}

/** The question as it is shown, with no colours: long ones are drawn smaller by the player. */
export const askedLine = (q: HelpQuestion): Token[] => [...q.parts];
/** The same with the answer in its place. */
export function answeredLine(q: HelpQuestion, answer: string): Token[] {
  if (!q.parts.some((p) => p.includes('?'))) return [...q.parts, ['t', answer]];
  return q.parts.map((p): Token => (p === '?' ? ['t', answer] : p.includes('?') ? ['t', p.replace('?', answer)] : p));
}

export const RIGHT = "Yes! That's right. Ka pai!";
export const ANOTHER_GO = 'Now have another go.';
export const LOOK_AGAIN = "Nearly! Let's look at it again.";

/** Puts a lesson together from its beats: the last one asks. `fix` is what to look at after a wrong tap. */
export function lesson(kind: string, q: HelpQuestion, beats: Beat[], fix: Beat[] = [], end?: Scene): Lesson | null {
  const ask = askOf(q);
  if (!ask || !beats.length) return null;
  const last = beats[beats.length - 1];
  const done = end ?? last.scene;
  return {
    kind,
    ...(q.prompt ? { prompt: q.prompt } : {}),
    beats,
    choices: ask.choices,
    answer: ask.answer,
    nearly: [{ ...last, say: LOOK_AGAIN, pose: 'point', after: undefined }, ...fix, { ...last, say: ANOTHER_GO, pose: 'think', after: undefined, scene: fix.at(-1)?.scene ?? last.scene }],
    right: [{ say: RIGHT, pose: 'cheer', sum: answeredLine(q, ask.answer), scene: done }],
  };
}


// ---------------------------------------------------------------- short ways to draw

/** The biggest size (up to `most`) that fits a text in a width. */
export const fit = (text: string, width: number, most = 26) => Math.min(most, Math.max(11, width / (0.6 * Math.max(1, text.length))));
export const text = (x: number, y: number, t: string, width = 360, most = 26, tone?: Tone, slide?: string): Label => ({ x, y, text: t, size: fit(t, width, most), ...(tone ? { tone } : {}), ...(slide ? { slide } : {}) });
export const box = (id: string, x: number, y: number, w: number, h: number, tone: Tone, round = 4): Shape => ({ id, k: 'rect', x, y, w, h, tone, round });
export const pen = (id: string, d: string, tone: Tone = 'ink', thick = 4): Shape => ({ id, k: 'path', d, tone, thick });
/** Puts drawings together into one picture. */
export const scene = (...pieces: (Shape | Label | Dot | Box | false | undefined | (Shape | Label | Dot | Box)[])[]): Scene => {
  const out: Required<Scene> = { dots: [], boxes: [], labels: [], shapes: [] };
  for (const p of pieces.flat()) {
    if (!p) continue;
    if ('text' in p) out.labels.push(p);
    else if ('c' in p) out.dots.push(p);
    else if ('kind' in p) out.boxes.push(p);
    else out.shapes.push(p);
  }
  return out;
};

/** A lesson from sentences and pictures: the first says hello to the idea, the last asks. */
export function talk(kind: string, q: HelpQuestion, steps: readonly (readonly [say: string, picture: Scene, after?: number])[], fix: string | readonly (readonly [say: string, picture: Scene])[], end?: Scene): Lesson | null {
  const sum = askedLine(q);
  const beats = steps.map(([say, picture, after], i): Beat => ({ say, scene: picture, sum, pose: i === steps.length - 1 ? 'think' : i ? 'point' : 'wave', ...(after === undefined ? {} : { after }) }));
  const last = steps[steps.length - 1][1];
  const again = typeof fix === 'string' ? ([[fix, last]] as const) : fix;
  return lesson(kind, q, beats, again.map(([say, picture]): Beat => ({ say, scene: picture, sum, pose: 'point' })), end);
}
