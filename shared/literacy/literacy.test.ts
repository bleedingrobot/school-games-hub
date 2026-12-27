import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { expect, it } from 'vitest';
import { OLDER_LITERACY_GAMES } from '../../src/literacy/games';
import { makeVisitQuestions } from '../bite/server';
import { HUB_GAMES } from '../hubGames';
import { LEVELS, buildCourse } from '../neonjump/levels';
import { buildCourse as buildToonCourse, ALL_LEVELS } from '../toonflap/levels';
import { slotPlan as toonPlan } from '../toonflap/maths';
import { makeRunQuestions as makeToonQuestions } from '../toonflap/server';
import { CLASSES } from '../bonkers/content';
import { QUICK_LEVELS } from '../boostball/config';
import { makeRunQuestions } from '../neonjump/server';
import { markQuestion, publicQuestion, seededRandom } from '../maths/serverQuestions';
import { isFocusKey } from '../maths/focus';
import type { FactStats } from '../maths/leitner';
import { BANK } from './bank';
import { readLine, readText } from './bank/bank';
import { keyOf, literacyFocus, literacyQuestion, refreshQuestions } from './pack';
import { focusSkillNames, parseLiteracyFocus } from './focus';
import { focusIdOf, GAP, isLiteracyKey, LETTER_PICTURES, pictureFile } from './show';
import readingIds from '../report/reading-item-ids.json';
import readingMarkers from '../report/reading-markers.json';
import { READING_SKILLS } from './reading';
import { withLiteracy } from './visit';
import { recordMathsAnswers } from '../../supabase/functions/_shared/recordAnswers';
import { openForSubject } from '../../supabase/functions/_shared/subject';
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

it('fills a Neon Jump run and a Toon Flap flight, with only short words on their answer doors and gaps', () => {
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
  for (const level of ALL_LEVELS) {
    const course = buildToonCourse(level, false);
    const signs = makeToonQuestions(context(), course, seededRandom(level.id)).slice(toonPlan(course).checks);
    expect(signs.length, level.id).toBe(course.signs.length);
    signs.forEach((q, i) => {
      expect(q.parts[0]).toMatch(/^\S{3,14}$/);
      expect(q.choiceLabels!.length).toBeGreaterThanOrEqual(course.walls[course.signs[i].wall].gaps.length);
      expect(q.choiceLabels!.every((l) => l.length <= 5)).toBe(true);
    });
  }
});

/** Older games that keep their questions their own way: what starts a go, after anything it needs first. */
const OWN_GAMES: Record<string, Record<string, unknown>[]> = {
  bonkers: [{ action: 'hero', cls: CLASSES[0], look: 'boy' }, { action: 'load' }, { action: 'start' }],
  boostball: [{ type: 'start', kind: 'quick', level: QUICK_LEVELS[0].id, size: 1 }], brawl: [{ type: 'start', rival: 1 }], cinderwatch: [{ type: 'start', land: 1 }], deepglow: [{ type: 'start', floor: 1 }],
  falcon: [{ type: 'start', wave: 1 }], hearthlight: [{ type: 'start' }], reel: [{ type: 'start', spot: 'wharf', time: 'day' }], thrill: [{ type: 'grant' }], tinytown: [{ type: 'cart' }],
  toonflap: [{ action: 'start', level: ALL_LEVELS[0].id }], hollow: [{ type: 'load' }],
};

/** Every game with an open set of questions of its own (`<id>_open_visit`), and the two-player games' shared rules. */
const SET_GAMES = readdirSync('supabase/functions').filter((id) => existsSync(`supabase/functions/${id}/entry.ts`) && /_open_(visit|set)'/.test(readFileSync(`supabase/functions/${id}/entry.ts`, 'utf8')));

it('asks literacy in every game that keeps an open set, gives why only when asked or after a wrong answer, and saves it as literacy', async () => {
  expect(SET_GAMES.length).toBeGreaterThan(70);
  for (const id of SET_GAMES) {
    const entry = readFileSync(`supabase/functions/${id}/entry.ts`, 'utf8');
    expect(entry.includes('openForSubject<') && entry.includes('subjectContext('), `${id}: read the open set with openForSubject and the context with subjectContext (docs/game-guide/4-maths.md)`).toBe(true);
    expect(readFileSync(`supabase/functions/${id}/handler.ts`, 'utf8'), `${id}: handler.ts goes through withLiteracy`).toContain('await withLiteracy(');
    const duo = id === 'duo';
    const rules = (await import(`../${id}/server.ts`)) as Record<string, unknown>;
    const { memoryServices } = (await import(`../${id}/memoryServices.ts`)) as { memoryServices: () => object };
    const activities = duo ? ['mend'] : ((await import(`../${id}/config.ts`)) as { ACTIVITIES: string[] }).ACTIVITIES;
    const handle = Object.entries(rules).find(([name]) => /^handle[A-Z]/.test(name))![1] as Parameters<typeof withLiteracy>[0];
    const saved: string[] = [];
    const services = { ...memoryServices(), maths: async () => context(), recordAnswers: async (...a: unknown[]) => void saved.push(...(a.at(-1) as { key: string }[]).map((x) => x.key)) };
    const call = (body: Record<string, unknown>) => withLiteracy(handle, services, 'p', { ...(duo ? { game: 'capy' } : {}), ...body });
    const started = (await call({ type: duo ? 'questions' : 'start' })).body as { seed: string; set: string; questions: { literacy?: unknown; choiceLabels: string[] }[] };
    const at = duo ? { set: started.set } : { seed: started.seed };
    expect(started.questions.every((q) => q.literacy), id).toBe(true);
    const end = (await call({ type: 'show', ...at, slot: 0 })).body as { answer: string; why: string };
    const right = started.questions[0].choiceLabels.indexOf(end.answer);
    expect(right, id).toBeGreaterThanOrEqual(0);
    expect((await call({ type: 'show', ...at, slot: 1 })).status, id).toBe(400);
    const answer = { type: 'answer', ...at, slot: 0, ms: 1000, activity: activities[0] };
    expect((await call({ ...answer, value: right === 0 ? 1 : 0 })).body, id).toMatchObject({ correct: false, answer: right, end });
    const next = (await call({ type: 'show', ...at, slot: 1 })).body as { answer: string };
    const good = (await call({ ...answer, slot: 1, value: started.questions[1].choiceLabels.indexOf(next.answer) })).body;
    expect(good.correct, id).toBe(true);
    expect(good).not.toHaveProperty('end');
    expect(saved.length === 2 && saved.every(isLiteracyKey), id).toBe(true);
  }
  // The home page shows them all while Literacy is picked (src/literacy/games.ts).
  const joined = readdirSync('supabase/functions').filter((id) => existsSync(`supabase/functions/${id}/entry.ts`) && readFileSync(`supabase/functions/${id}/entry.ts`, 'utf8').includes('subjectContext('));
  const hubFiles = new Set(HUB_GAMES.map((g) => g.id));
  // A game with a hub file is shown under Literacy, so one that asks its own questions has to ask it (the two-player ones ask through duo).
  const asksItself = (id: string) => existsSync(`supabase/functions/${id}/entry.ts`) && /\bmaths:/.test(readFileSync(`supabase/functions/${id}/entry.ts`, 'utf8'));
  expect([...hubFiles].filter((id) => asksItself(id) && !joined.includes(id))).toEqual([]);
  // Not games by those names: the two-player games' server, Wormholes' (space), and the one that asks for the games below.
  const servers = new Set(['duo', 'space-game', 'literacy']);
  // These three hand out their own questions in the browser, and get literacy ones from the `literacy` function.
  const askInBrowser = ['gem-keep', 'monsters', 'space'];
  const siteId = (server: string) => ({ clans: 'clan-quest', lord: 'dragon-maths' })[server] ?? server;
  expect(OLDER_LITERACY_GAMES).toEqual([...joined.filter((id) => !servers.has(id) && !hubFiles.has(id)).map(siteId), ...askInBrowser].sort());
  for (const [id, steps] of Object.entries(OWN_GAMES)) {
    expect(readFileSync(`supabase/functions/${id}/entry.ts`, 'utf8'), id).toContain('subjectContext(');
    const rules = (await import(existsSync(`shared/${id}/server.ts`) ? `../${id}/server.ts` : `../${id}/handle.ts`)) as Record<string, unknown>;
    const { memoryServices } = (await import(`../${id}/memoryServices.ts`)) as { memoryServices: (o: object) => object };
    const handle = Object.entries(rules).find(([name]) => /^handle[A-Z]/.test(name))![1] as Parameters<typeof withLiteracy>[0];
    const saved: string[] = [];
    let subject: object = context();
    const services = { ...memoryServices({ now: () => Date.UTC(2026, 11, 1), random: seededRandom(id) }), maths: async () => subject, recordAnswers: async (...a: unknown[]) => void saved.push(...(a.at(-1) as { key: string }[]).map((x) => x.key)) };
    let body: Record<string, any> = {};
    for (const step of steps) {
      const reply = await handle(services, 'p', { ...step, ...(body.quests ? { quest: body.quests[0].id } : {}) });
      expect(reply.status, `${id}: ${JSON.stringify(reply.body)}`).toBe(200);
      body = reply.body;
    }
    const q = (body.questions ?? body.supers ?? body.crates ?? body.checks ?? [body.current?.question ?? body.question])[0];
    expect(q?.literacy, `${id}: ${JSON.stringify(body).slice(0, 200)}`).toBeTruthy();
    for (const sign of body.signs ?? []) expect(sign.names.every((n: string) => n.length >= 1 && n.length <= 5) && /^\S{3,14}$/.test(sign.parts[0]), id).toBe(true);
    const answer = { slot: q.slot, value: 99, ms: 5000 };
    const marked = (await handle(services, 'p', id === 'hollow' ? { type: 'act', version: body.version, answer } : { type: 'answer', action: 'answer', seed: body.seed ?? body.current?.seed, activity: 'shop', ...answer })).body as Record<string, any>;
    const reply = marked.marked ?? marked;
    expect(reply, `${id}: ${JSON.stringify(marked).slice(0, 200)}`).toMatchObject({ correct: false, end: { answer: q.choiceLabels[reply.answer] } });
    expect(saved.length === 1 && saved.every(isLiteracyKey), id).toBe(true);
    if (id !== 'hollow') continue;
    // Harvest Hollow keeps a batch for days: opening it after the other subject is picked starts a new one.
    subject = { facts: [], settings: {} };
    expect((await handle(services, 'p', { type: 'load' })).body.question, id).not.toHaveProperty('literacy');
  }
  // Picking the other subject leaves an open set, and a subject that can't be read leaves it as it is.
  const maths = { questions: [{ factKey: 'mul:6x7' }] };
  const reads = (on: boolean | 'busy') => openForSubject((async (name: string) => (name === 'literacy_on' ? on : maths)) as never, 'p', 'x_open_visit');
  expect(await reads(true)).toBeNull();
  expect(await reads(false)).toEqual(maths);
  expect(await reads('busy')).toEqual(maths);
  // A visit kept from before the help was rewritten gets today's words, with its choices still in the same places.
  const kept = LITERACY_SKILLS.flatMap((s) => BANK.get(s.id)!.types.map((t, i) => ({ ...literacyQuestion(keyOf(s.id, t.id), i % t.lines.length, seededRandom(t.id)), id: i })));
  const old = kept.map((q) => ({ ...q, end: undefined, literacy: { ...q.literacy!, say: q.parts[0] ? ['Long a.'] : q.literacy!.say, help: { title: 'Long a can be ea', steps: [] } } }));
  expect(refreshQuestions(old)).toEqual(kept);
  expect(refreshQuestions([{ ...kept[0], parts: ['A question that is gone'] }])).toBeNull();
});

it('asks a teacher’s focus first, or only that, and counts its answers for the focus', async () => {
  const skill = LITERACY_SKILLS.at(-1)!.id;
  const share = (onlyThese: boolean) => {
    const pack = literacyFocus(parseLiteracyFocus({ skills: [focusIdOf(skill), 'lit-not-a-skill', 'x6'], onlyThese })).makePack!([], seededRandom('focus'));
    const asked = Array.from({ length: 200 }, () => pack.nextQuestion({})!);
    asked.slice(0, 5).forEach((q) => pack.recordAnswer(q, 99, 0)); // Missed ones that come back mustn't let other skills in.
    return asked.filter((q) => q.skill === skill).length / 200;
  };
  expect(share(true)).toBe(1);
  expect(share(false)).toBeGreaterThan(0.6);
  expect(share(false)).toBeLessThan(0.85);
  expect(parseLiteracyFocus({ skills: ['x6'] })).toBeNull();
  expect(focusSkillNames([focusIdOf(skill)])).toBe(LITERACY_SKILLS.at(-1)!.label);

  const sent: Record<string, unknown>[] = [];
  const key = keyOf(skill, BANK.get(skill)!.types[0].id);
  const save = (taken: number) => {
    const rpc = async (name: string, args: Record<string, unknown>) => {
      if (name === 'add_maths_focus_results') sent.push(args);
      return { data: name === 'record_literacy_answers' ? taken : null, error: null };
    };
    return recordMathsAnswers(rpc, 'p', [{ key, correct: true, ms: 0, at: 5 }], 'once', 'test');
  };
  await save(1);
  await save(0); // The same batch sent again.
  expect(sent).toEqual([{ player: 'p', answers: [{ skills: [focusIdOf(skill)], at: 5, correct: true, quick: false }] }]);
});

it('keeps the question bank, with its answers, out of the website', () => {
  const files = execSync('git ls-files -co --exclude-standard src', { encoding: 'utf8' }).split('\n').filter((f) => /\.tsx?$/.test(f) && !/\.test\./.test(f));
  expect(files.filter((f) => /shared\/literacy\/(bank|pack)/.test(readFileSync(f, 'utf8')))).toEqual([]);
});
