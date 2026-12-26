import { readdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { expect, it } from 'vitest';
import { handleBite, makeVisitQuestions } from '../bite/server';
import { memoryServices } from '../bite/memoryServices';
import { LEVELS, buildCourse } from '../neonjump/levels';
import { makeRunQuestions } from '../neonjump/server';
import { markQuestion, otherSubject, publicQuestion, seededRandom } from '../maths/serverQuestions';
import { isFocusKey } from '../maths/focus';
import type { FactStats } from '../maths/leitner';
import { BANK } from './bank';
import { readLine, readText } from './bank/bank';
import { keyOf, literacyFocus, literacyQuestion, refreshQuestions } from './pack';
import { GAP, isLiteracyKey, LETTER_PICTURES, pictureFile } from './show';
import readingIds from '../report/reading-item-ids.json';
import readingMarkers from '../report/reading-markers.json';
import { READING_SKILLS } from './reading';
import { ladderOf, literacyProgress, LITERACY_LADDERS, LITERACY_SKILLS } from './skills';

const context = (facts: FactStats[] = []) => ({ facts, focus: literacyFocus(), settings: {} });
const known = (skill: string): FactStats[] =>
  BANK.get(skill)!.types.map((t) => ({ key: keyOf(skill, t.id), attempts: 3, correct: 3, avgMs: 0, box: 2, lastSeen: 1, quickDays: [] }));

it('has a full, well-formed set of questions for every skill on the literacy ladder', () => {
  expect([...BANK.keys()].sort()).toEqual(LITERACY_SKILLS.map((s) => s.id).sort());
  const wrongs: string[] = [];
  for (const { id, types } of LITERACY_SKILLS) {
    const skill = BANK.get(id)!;
    if (skill.types.length !== types || types < 8) wrongs.push(`${id}: ${skill.types.length} types`);
    if (new Set(skill.types.map((t) => t.id)).size !== skill.types.length) wrongs.push(`${id}: a type id twice`);
    const texts = new Set<string>();
    for (const type of skill.types) {
      if (!isLiteracyKey(keyOf(id, type.id))) wrongs.push(`${id}/${type.id}: bad id`);
      if (type.lines.length < 5) wrongs.push(`${id}/${type.id}: only ${type.lines.length} questions`);
      for (const line of type.lines) {
        const { text: whole, right, wrong } = readLine(line);
        const { passage, question: text } = readText(skill, whole);
        // A short text fits a phone with its question; both limits are in docs/plans/ladder-reading/PLAN.md.
        if (skill.texts && !passage) wrongs.push(`${id}/${type.id}: ${line} (no such text)`);
        if (passage && passage.join(' ').length > 420) wrongs.push(`${id}/${type.id}: ${line} (its text is too long)`);
        const at = `${id}/${type.id}: ${line}`;
        const labels = [right, ...wrong];
        if (labels.length < 2 || labels.length > 4 || labels.some((l) => !l) || new Set(labels).size !== labels.length) wrongs.push(`${at} (choices)`);
        // One line on a 360px phone (docs/game-guide/ladder-skills.md).
        if (labels.some((l) => l.length > 30)) wrongs.push(`${at} (a choice too long)`);
        if (text.length > 120) wrongs.push(`${at} (too long)`);
        if (text.split(GAP).length > 2 || (type.door && !text.includes(GAP))) wrongs.push(`${at} (gap)`);
        if (/['"]/.test(line)) wrongs.push(`${at} (straight quotes)`);
        if (!type.ask && !/\?$/.test(text)) wrongs.push(`${at} (never says what to do)`);
        if (texts.has(line)) wrongs.push(`${at} (twice)`);
        texts.add(line);
      }
    }
  }
  // Help that fits a phone, and a reason of its own for every question.
  for (const skill of BANK.values())
    for (const type of skill.types) {
      const at = `${skill.id}/${type.id}`;
      if (!!type.why === !!type.whys) wrongs.push(`${at}: give it a why or whys`);
      for (const list of [type.whys, type.clues]) if (list && list.length !== type.lines.length) wrongs.push(`${at}: ${list.length} for ${type.lines.length} questions`);
      const cards = [skill.help, skill.help.also, type.also].flatMap((c) => (c ? [c.title, ...c.steps] : []));
      for (const words of [...cards, type.tip, type.why, ...(type.whys ?? []), ...(type.clues ?? [])])
        if (words !== undefined && (!words || words.length > 130 || /['"*_]/.test(words))) wrongs.push(`${at}: ${words}`);
      // A clue that says a word to pick gives it away. Letters to pick ("ai") may turn up inside one.
      type.clues?.forEach((clue, n) => {
        const right = readLine(type.lines[n]).right.toLowerCase();
        if (right.length > 3 && ` ${clue.toLowerCase().replace(/[^\p{L}’]+/gu, ' ')} `.includes(` ${right} `)) wrongs.push(`${at}: “${clue}” says the answer`);
      });
    }
  expect(wrongs).toEqual([]);
});

it('marks every question, sends no answer or record to the browser, and never reads the letters to pick', () => {
  for (const skill of BANK.values())
    for (const type of skill.types)
      type.lines.forEach((line, n) => {
        const q = literacyQuestion(keyOf(skill.id, type.id), n, seededRandom(line));
        expect(q.choiceLabels![markQuestion(q)!.answer]).toBe(readLine(line).right);
        expect(isFocusKey(q.factKey)).toBe(false);
        const sent = publicQuestion(q, 0) as unknown as Record<string, unknown>;
        expect(sent).not.toHaveProperty('answer');
        expect(JSON.stringify(sent)).not.toContain('lit:');
        expect(sent).not.toHaveProperty('end');
        expect(q.literacy!.say.length).toBe(1 + (skill.readTexts ? 1 : 0) + (type.ask ? 1 : 0) + (type.sound || type.quiet || type.hear || type.silent ? 0 : q.choices!.length) - (type.silent ? 1 : 0));
        // Where reading is the skill, Hear it never reads the words.
        if (type.silent) expect(q.literacy!.say).toEqual([type.ask]);
        expect(q.literacy!.say.join(' ')).not.toMatch(/__|\*/);
        // What is only heard is never on the screen.
        if (type.hear) expect([q.parts.join(''), q.literacy!.listen]).toEqual(['', true]);
      });
});

it('has every picture a question shows, and no spare ones', () => {
  const shown = [...BANK.values()].flatMap((s) => s.types.flatMap((t) => t.lines.map(readLine))).flatMap((l) => [...(l.picture ? [l.picture] : []), ...(l.pictures ? [l.right, ...l.wrong] : [])]);
  const letters = Object.values(LETTER_PICTURES).map(([, picture]) => picture);
  expect([...new Set([...shown, ...letters].map(pictureFile))].sort()).toEqual(readdirSync('public/literacy').map((f) => `literacy/${f}`).sort());
});

it('climbs every ladder from its first skill, moves on when it ticks, and mixes in review and the next one', () => {
  const skills = (facts: FactStats[], seed: string) => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < 120; i++) for (const q of makeVisitQuestions(context(facts), seededRandom(`${seed}${i}`))) counts[q.skill] = (counts[q.skill] ?? 0) + 1;
    return counts;
  };
  const ladders = LITERACY_LADDERS.map((l) => LITERACY_SKILLS.filter((s) => ladderOf(s) === l.id).map((s) => s.id)).filter((l) => l.length);
  const [first, second, third] = ladders[0];
  const others = ladders.slice(1).flatMap((l) => l.slice(0, 2));
  const start = skills([], 'a');
  expect(Object.keys(start).sort()).toEqual([first, second, ...others].sort());
  expect(start[first]).toBeGreaterThan(start[second] * 3);
  const next = skills(known(first), 'b');
  expect(Object.keys(next).sort()).toEqual([first, second, third, ...others].sort());
  expect(next[second]).toBeGreaterThan(next[first]);
  expect(literacyProgress(known(first))[0].done).toBe(true);
  expect(literacyProgress(known(first).slice(0, 5))[0].done).toBe(false);
  // Everything ticked: it is all review, and a question still comes.
  expect(Object.keys(skills(LITERACY_SKILLS.flatMap((s) => known(s.id)), 'c')).length).toBeGreaterThan(4);
});

it('links every reading step to real curriculum items, near its own year', () => {
  const ids = new Set(readingIds.ids);
  const markers = new Set(readingMarkers.markers.map((m) => m.id));
  const steps = new Map(readingMarkers.steps.map((s) => [s.id, s]));
  expect([...steps.keys()]).toEqual(READING_SKILLS.map((s) => s.id));
  for (const skill of READING_SKILLS) {
    const step = steps.get(skill.id)!;
    expect(step.practice).toBe(skill.practice);
    expect(ids).toContain(skill.practice);
    expect(skill.practice.split('.')[1]).toBe(skill.year === 0 ? '6M' : `Y${skill.year}`);
    // A step with no marker says why.
    expect(step.markers.length > 0 || !!step.note).toBe(true);
    step.markers.forEach((m) => expect(markers).toContain(m.id));
  }
});

it('fills a Neon Jump run, with only short words on its answer doors', () => {
  for (const level of LEVELS) {
    const course = buildCourse(level, false);
    const qs = makeRunQuestions(context(), course, seededRandom(level.id));
    expect(qs.every((q) => isLiteracyKey(q.factKey))).toBe(true);
    course.doors.forEach((d) => {
      const q = qs[d.slot];
      expect(q.parts[0]).toMatch(/^\S{3,14}$/);
      expect(q.choices!.length).toBeGreaterThanOrEqual(d.lanes.length);
      expect(q.choiceLabels!.every((l) => l.length <= 5)).toBe(true);
    });
  }
});

it('leaves an open maths set when Literacy is picked, records the answers as literacy, and gives why only when asked or after a wrong one', async () => {
  let literacy = false;
  const saved: string[] = [];
  const base = memoryServices();
  const services = {
    ...base,
    maths: async (player: string) => (literacy ? context() : base.maths(player)),
    literacy: async () => literacy,
    recordAnswers: async (_p: string, _o: string, answers: { key: string }[]) => void saved.push(...answers.map((a) => a.key)),
  };
  const start = async () => (await handleBite(services, 'p', { type: 'start' })).body as unknown as { seed: string; questions: { literacy?: unknown }[] };
  const maths = await start();
  expect(maths.questions[0].literacy).toBeUndefined();
  literacy = true;
  expect((await handleBite(services, 'p', { type: 'load' })).body.visit).toBeNull();
  const lit = await start();
  expect(lit.seed).not.toBe(maths.seed);
  expect(lit.questions.every((q) => q.literacy)).toBe(true);
  expect((await start()).seed).toBe(lit.seed);
  await handleBite(services, 'p', { type: 'answer', seed: lit.seed, slot: 0, value: 0, ms: 4000, activity: 'boost' });
  expect(saved.length).toBe(1);
  expect(isLiteracyKey(saved[0])).toBe(true);
  expect(otherSubject([], true)).toBe(false);
  // Show me: only for the question they are on, and the same words come after a wrong answer.
  const fresh = { ...memoryServices(), maths: async () => context(), literacy: async () => true };
  const call = async (body: Record<string, unknown>) => (await handleBite(fresh, 'p', body)) as { status: number; body: Record<string, unknown> };
  const { seed, questions } = (await call({ type: 'start' })).body as { seed: string; questions: { choiceLabels: string[] }[] };
  const end = (await call({ type: 'show', seed, slot: 0 })).body as { answer: string; why: string; say: string[] };
  expect(questions[0].choiceLabels).toContain(end.answer);
  expect(end.why.length).toBeGreaterThan(5);
  expect((await call({ type: 'show', seed, slot: 1 })).status).toBe(400);
  const right = questions[0].choiceLabels.indexOf(end.answer);
  const wrong = (await call({ type: 'answer', seed, slot: 0, value: right === 0 ? 1 : 0, ms: 4000, activity: 'boost' })).body;
  expect(wrong).toMatchObject({ correct: false, answer: right, end });
  const next = (await call({ type: 'show', seed, slot: 1 })).body as { answer: string };
  const good = (await call({ type: 'answer', seed, slot: 1, value: questions[1].choiceLabels.indexOf(next.answer), ms: 4000, activity: 'boost' })).body;
  expect(good.correct).toBe(true);
  expect(good).not.toHaveProperty('end');
  // A visit kept from before the help was rewritten gets today's words, with its choices still in the same places.
  const kept = LITERACY_SKILLS.flatMap((s) => BANK.get(s.id)!.types.map((t, i) => ({ ...literacyQuestion(keyOf(s.id, t.id), i % t.lines.length, seededRandom(t.id)), id: i })));
  const old = kept.map((q) => ({ ...q, end: undefined, literacy: { ...q.literacy!, say: q.parts[0] ? ['Long a.'] : q.literacy!.say, help: { title: 'Long a can be ea', steps: [] } } }));
  expect(refreshQuestions(old)).toEqual(kept);
  expect(refreshQuestions([{ ...kept[0], parts: ['A question that is gone'] }])).toBeNull();
});

it('keeps the question bank, with its answers, out of the website', () => {
  const files = execSync('git ls-files -co --exclude-standard src', { encoding: 'utf8' }).split('\n').filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  expect(files.filter((f) => /shared\/literacy\/(bank|pack)/.test(readFileSync(f, 'utf8')))).toEqual([]);
});
