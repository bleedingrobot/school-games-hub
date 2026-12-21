/**
 * Citty (docs/CITTY-PLAN.md): the whole game screen. The 3D town (./world, ported from Manuel Klimek's MIT Citty) runs in a
 * full-window layer; this screen is the original's story layer, rebuilt for the hub: Lumia's story cards, learning spells,
 * monster and boss fights, code-locks, Lumia's study session and Pip's Boutique. Every spell is a question from the pupil's
 * own maths focus, made and marked by the `citty` server (way A); shared/citty/rules.ts decides only the story.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { VISIT_QUESTIONS, type Activity } from '../../../shared/citty/config';
import {
  BOSSES, dialOf, CH2_MONSTERS, DIAL, LUMIA_QUESTIONS, SPARKS, SPELLS, SPELLS_FOR_BOSS, TUMBLERS, advance, castAtBoss, chapterOf,
  isOverkill, monsterLife, newStory, objective, readStory, spellOf, spellOfTeacher, spellPower, startBoss,
  type Affinity, type BossFight, type BossId, type DialId, type LockId, type SchoolId, type ShardId, type Story, type TeacherId,
} from '../../../shared/citty/rules';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { portrait } from './art';
import { CittyError, type CittyBackend, type LoadReply, type VisitReply } from './backend';
import { HubButtons } from './HubButtons';
import { COSMETIC_CATALOG, type CosmeticSlot } from './world/wardrobe';
import { MONSTER_SPECS, getMonsterAffinity, startCitty, type InteractableTarget } from './world';
import {
  CH1_DONE, CH2_DONE, CH2_INTRO, CREDIT, HOW_TO_PLAY, LUMIA_INTRO, LUMIA_THANKS, OLLIE_SHARDS, PROLOGUE, SAY_VISIT_DONE,
  VOICE_FOLDER, visitDone, visitLine, type Card,
} from './words';
import './citty.css';

type Handle = ReturnType<typeof startCitty>;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

const TEACHER_BY_NAME: Record<string, TeacherId> = {
  Barnaby: 'tavern', Grimelda: 'apothecary', Morgana: 'witch', 'Mr. Rattles': 'curiosity', 'Capt. Barnacle': 'fishmonger', 'Hollow Jack': 'caretaker',
};
const PORTRAIT_OF_TEACHER: Record<TeacherId, string> = {
  owl: 'ollie', tavern: 'barnaby', apothecary: 'grimelda', witch: 'morgana', curiosity: 'rattles', fishmonger: 'barnacle', caretaker: 'hollowjack',
};
const EMOJI: Record<string, string> = {
  lumia: '🧚', ollie: '🦉', umbra: '🧙', barnaby: '👻', grimelda: '🧪', morgana: '🔮', rattles: '💀', barnacle: '🐟', hollowjack: '🎃', pip: '🦊', kitty: '🐈',
  slime: '🟣', bat: '🦇', lantern: '🏮', rat: '🐀', crab: '🦀', spider: '🕷️', imp: '👺', pumpkin: '🎃', gremlin: '👹', 'king-crab': '🦀', scarecrow: '🌾', bramble: '🌿',
};

function Face({ who, size = 72 }: { who: string; size?: number }) {
  const url = portrait(who);
  return url
    ? <img className="ct-face" src={url} alt="" width={size} height={size} />
    : <span className="ct-face ct-face--emoji" style={{ width: size, height: size, fontSize: size * 0.6 }} aria-hidden="true">{EMOJI[who] ?? '✨'}</span>;
}

type Fight =
  | { kind: 'monster'; id: string; name: string; who: string; life: number; affinity: Affinity }
  | { kind: 'boss'; boss: BossId; name: string; who: string; shard?: ShardId; affinity: Affinity | null; fight: BossFight };

type Panel =
  | { kind: 'cards'; cards: readonly Card[]; step: number; then?: () => void }
  | { kind: 'teach'; teacher: TeacherId; name: string }
  | { kind: 'practice'; name: string; who: string }
  | { kind: 'fight'; f: Fight; line: string | null; over: 'won' | 'lost' | null }
  | { kind: 'lock'; lock: LockId; name: string; open: number; line: string | null }
  | { kind: 'lumia'; right: number; line: string | null }
  | { kind: 'chat'; who: string; speaker: string; say: string }
  | { kind: 'boutique'; slot: CosmeticSlot; line: string | null };

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
  title: string;
  note: string;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

const appearanceOf = (s: Story) => ({
  hat: s.equipped.hat ?? null, outfit: s.equipped.outfit ?? null, shoes: s.equipped.shoes ?? null, face: s.equipped.face ?? null,
});

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function CittyGame({ backend, trial = false }: { backend: CittyBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [story, setStory] = useState<Story>(newStory);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [help, setHelp] = useState(false);
  const [target, setTarget] = useState<InteractableTarget | null>(null);
  const [district, setDistrict] = useState('Shadow Woods');
  const [speech, setSpeech] = useState<{ who: string; text: string } | null>(null);
  const [school, setSchool] = useState<SchoolId>('spark');
  const [dial, setDial] = useState<DialId>('normal');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState<number | null>(0);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();

  const stage = useRef<HTMLDivElement>(null);
  const world = useRef<Handle | null>(null);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
  /** Adventures allowed today (null: no limit) and today's NZ date, from the server's load. */
  const limit = useRef<{ adventures: number | null; today: string | null }>({ adventures: null, today: null });
  const saving = useRef<Promise<void>>(Promise.resolve());
  const storyRef = useRef(story);
  storyRef.current = story;

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      limit.current = { adventures: data.adventures ?? null, today: data.today ?? null };
      setAnswered(data.visit?.answered ?? 0);
      setStory(readStory(data.story));
      setStatus({ kind: 'ready', data });
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof CittyError ? e.message : 'Citty couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // The story save: one at a time, in order; a clash takes the version kept and saves again.
  const save = useCallback(
    (s: Story) => {
      saving.current = saving.current.then(async () => {
        for (let tries = 0; tries < 2; tries++) {
          try {
            const r = await backend.save(version.current, { ...s, beaten: [] } as unknown as Record<string, unknown>);
            version.current = r.version;
            if (r.ok) return;
          } catch {
            return; // Not saved this time: the next change saves everything again.
          }
        }
      });
    },
    [backend],
  );

  /** Changes the story, moves its phase on when a goal is met, and saves it. */
  const change = useCallback((fn: (s: Story) => Story) => {
    const next = advance(fn(storyRef.current));
    storyRef.current = next;
    setStory(next);
    save(next);
    return next;
  }, [save]);

  /** Adventures left today (Infinity: no limit). */
  const adventuresLeft = useCallback((s: Story) => {
    const { adventures, today } = limit.current;
    if (adventures === null || !today) return Infinity;
    return Math.max(0, adventures - (s.day.date === today ? s.day.adventures : 0));
  }, []);

  /** One question of the adventure; resolves true for a right answer. */
  const ask = useCallback(
    async (activity: Activity, title: string, note: string): Promise<boolean> => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          // A new adventure uses one of today's; a spell asked in an adventure already begun is free.
          if (adventuresLeft(storyRef.current) <= 0) {
            flash(`🌙 That’s ${limit.current.adventures} adventures today! Walk around, chat and shop, and come back tomorrow for more spells.`);
            return false;
          }
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
          const today = limit.current.today;
          if (limit.current.adventures !== null && today) change((s) => ({ ...s, day: { date: today, adventures: (s.day.date === today ? s.day.adventures : 0) + 1 } }));
        }
      } catch (e) {
        flash(e instanceof CittyError ? e.message : 'The spell couldn’t start. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question, title, note });
      });
    },
    [backend, flash, change, adventuresLeft],
  );

  /** One maths question (learning a spell, a lock tumbler, Lumia's study): right or not. */
  const cast = useCallback(async (activity: Activity, title: string): Promise<boolean> => {
    setBusy(true);
    try {
      return await ask(activity, title, 'Answer right and it works!');
    } finally {
      setBusy(false);
    }
  }, [ask]);

  /** Charge a spell to `d`: Normal is free, Charged asks 1 question, Overcharged 2. A wrong answer drops it to Normal. */
  const charge = useCallback(async (activity: Activity, title: string, d: DialId): Promise<DialId> => {
    const n = DIAL.find((x) => x.id === d)?.questions ?? 0;
    if (n === 0) return 'normal';
    setBusy(true);
    try {
      for (let i = 0; i < n; i++) {
        const note = n > 1 ? `Charge ${i + 1} of ${n}: answer right to keep it charging.` : 'Answer right to charge the spell!';
        if (!(await ask(activity, title, note))) return 'normal';
      }
      return d;
    } finally {
      setBusy(false);
    }
  }, [ask]);

  // ------------------------------------------------------------ the 3D town
  const ready = status.kind === 'ready';
  useEffect(() => {
    if (!ready || !stage.current) return;
    const handle = startCitty(
      stage.current,
      {
        onDistrictChanged: setDistrict,
        onKeeperSpeech: (who, text) => {
          setSpeech({ who, text });
          window.setTimeout(() => setSpeech((s) => (s?.text === text ? null : s)), 4600);
        },
        onInteractableChanged: setTarget,
      },
      (done, total) => setLoaded(total ? Math.round((done / total) * 100) : 0),
    );
    world.current = handle;
    void handle.ready.then(() => {
      setLoaded(null);
      const s = storyRef.current;
      const g = handle.game;
      if (s.phase === 'prologue') g.spawnAtPrologue();
      g.enchantCollar(Math.max(1, s.collar));
      g.setKittyAppearance(appearanceOf(s));
      g.syncSavedDefeats(new Set(s.shards), chapterOf(s) === 2);
      if (chapterOf(s) === 2) g.activateChapter2(new Set(s.locks), s.phase === 'done', true);
      g.setMonsterLives(livesFor(s.collar));
      if (s.phase === 'prologue') setPanel({ kind: 'cards', cards: PROLOGUE, step: 0, then: () => {
        change((x) => ({ ...x, phase: 'meet_ollie', collar: Math.max(1, x.collar) }));
        handle.game.enchantCollar(1);
      } });
    });
    return () => {
      handle.destroy();
      world.current = null;
    };
    // The town is built once per load; story changes reach it through the calls below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const paused = asking !== null || panel !== null || help;
  useEffect(() => {
    const h = world.current;
    if (!h) return;
    h.game.setInputPaused(paused);
    if (paused) h.touch.reset();
  }, [paused]);
  useEffect(() => world.current?.game.setMuted(!soundOn), [soundOn, loaded]);
  useEffect(() => () => stopSpeaking(), []);

  // The golden compass points at the next goal (as the original's syncCompassObjective).
  useEffect(() => {
    const g = world.current?.game;
    if (!g || loaded !== null) return;
    const pos = g.getObjectivePositions();
    const nearest = (spots: [string, { distanceTo(v: unknown): number }][], skip: readonly string[]) =>
      spots.filter(([id]) => !skip.includes(id)).sort((a, b) => a[1].distanceTo(pos.kitty) - b[1].distanceTo(pos.kitty))[0]?.[1] ?? null;
    const p = story.phase;
    if (p === 'meet_ollie' || p === 'ch2_intro') g.setCompassObjective(pos.owl);
    else if (p === 'collect_shards') g.setCompassObjective(story.known.length < SPELLS_FOR_BOSS ? null : (nearest(Object.entries(pos.shards), story.shards) as never));
    else if (p === 'coach_lumia') g.setCompassObjective(pos.fountain);
    else if (p === 'boss_ready') g.setCompassObjective(pos.boss);
    else if (p === 'ch2_break_codes') g.setCompassObjective((nearest(Object.entries(pos.codeLocks), story.locks) ?? (story.locks.length >= 3 ? pos.chapter2Boss : null)) as never);
    else if (p === 'ch2_boss_ready') g.setCompassObjective(pos.chapter2Boss);
    else g.setCompassObjective(null);
  }, [story, loaded]);

  // ------------------------------------------------------------ answers
  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    resolve?.(right);
  }

  async function mark(a: Asking, value: number, ms: number): Promise<MarkedAnswer> {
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
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: 'The spell glows!' } : {}),
      };
    } catch (e) {
      if (e instanceof CittyError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ------------------------------------------------------------ talking to the town
  const g = () => world.current?.game ?? null;
  const known = story.known;

  function openFor(t: InteractableTarget) {
    const s = storyRef.current;
    const early = s.phase === 'prologue' || s.phase === 'meet_ollie';
    switch (t.kind) {
      case 'fairy':
        if (s.phase === 'prologue') return setPanel({ kind: 'cards', cards: PROLOGUE, step: 0, then: () => change((x) => ({ ...x, phase: 'meet_ollie', collar: Math.max(1, x.collar) })) });
        if (s.phase === 'coach_lumia') return setPanel({ kind: 'lumia', right: 0, line: null });
        return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: objective(s) });
      case 'owl':
        if (s.phase === 'ch2_intro') return setPanel({ kind: 'cards', cards: CH2_INTRO, step: 0, then: () => change((x) => ({ ...x, phase: 'ch2_break_codes' })) });
        return setPanel({ kind: 'teach', teacher: 'owl', name: 'Ollie the Lantern Owl' });
      case 'shopkeeper': {
        const teacher = TEACHER_BY_NAME[t.teacherName?.en ?? ''];
        if (!teacher) return;
        if (early) return setPanel({ kind: 'chat', who: PORTRAIT_OF_TEACHER[teacher], speaker: t.teacherName?.en ?? '', say: 'Ollie the Lantern Owl teaches the very first spell. Visit him first, little one!' });
        if (teacher === 'caretaker' || spellOfTeacher(teacher) === null) return setPanel({ kind: 'practice', name: t.teacherName?.en ?? 'Hollow Jack', who: PORTRAIT_OF_TEACHER[teacher] });
        return setPanel({ kind: 'teach', teacher, name: t.teacherName?.en ?? '' });
      }
      case 'dummy':
        if (!s.known.length) return setPanel({ kind: 'teach', teacher: 'owl', name: 'Ollie the Lantern Owl' });
        return setPanel({ kind: 'practice', name: t.teacherName?.en ?? 'Training Dummy', who: PORTRAIT_OF_TEACHER[TEACHER_BY_NAME[t.teacherName?.en ?? ''] ?? 'owl'] });
      case 'npc':
        if (t.npcAction === 'hat-shop') return setPanel({ kind: 'boutique', slot: 'hat', line: null });
        if (s.phase === 'coach_lumia') return setPanel({ kind: 'lumia', right: 0, line: null });
        return setPanel({ kind: 'chat', who: 'npc', speaker: t.teacherName?.en ?? t.label.en, say: t.npcDialogue?.en ?? 'Meow?' });
      case 'monster': {
        if (!s.known.length) return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: 'We need a spell first! Ollie the Lantern Owl will teach us one.' });
        const spec = MONSTER_SPECS.find((m) => m.id === t.monsterId);
        if (!spec) return;
        return setPanel({ kind: 'fight', over: null, line: null, f: { kind: 'monster', id: spec.id, name: spec.name, who: spec.archetype, life: monsterLife(spec.baseLife, Math.max(1, s.collar)), affinity: getMonsterAffinity(spec.archetype) } });
      }
      case 'miniboss': {
        const shard = t.shardId as ShardId | undefined;
        if (!shard || s.shards.includes(shard)) return;
        if (s.phase !== 'collect_shards') return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: 'Let’s learn a spell from Ollie before we face a guardian!' });
        const arche = shard === 'hamlet' ? 'gremlin' : shard === 'docks' ? 'king-crab' : 'scarecrow';
        return setPanel({ kind: 'fight', over: null, line: null, f: { kind: 'boss', boss: 'guardian', shard, name: t.monsterName?.en ?? 'Shard Guardian', who: arche, affinity: getMonsterAffinity(arche), fight: startBoss('guardian', s.collar, s.known) } });
      }
      case 'boss':
        if (s.phase !== 'boss_ready') {
          const why = s.known.length < SPELLS_FOR_BOSS
            ? `Bramble Shade’s thorns are too thick! Learn ${SPELLS_FOR_BOSS} spells from the shopkeepers first (${s.known.length}/${SPELLS_FOR_BOSS}).`
            : s.shards.length < 3 ? `We need all 3 Moon-Shards first (${s.shards.length}/3)!` : 'Help me study at the fountain first, then we can face Bramble Shade!';
          return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: why });
        }
        if (s.known.length < SPELLS_FOR_BOSS) return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: `Bramble Shade blocks any spell it has seen. Learn ${SPELLS_FOR_BOSS} spells first (${s.known.length}/${SPELLS_FOR_BOSS})!` });
        return setPanel({ kind: 'fight', over: null, line: null, f: { kind: 'boss', boss: 'bramble', name: 'Bramble Shade', who: 'bramble', affinity: null, fight: startBoss('bramble', s.collar, s.known) } });
      case 'codelock': {
        const lock = t.lockId as LockId | undefined;
        if (!lock || s.locks.includes(lock) || s.phase !== 'ch2_break_codes') return;
        return setPanel({ kind: 'lock', lock, name: t.label.en, open: 0, line: null });
      }
      case 'boss2':
        if (s.phase !== 'ch2_boss_ready') {
          return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia (in the Shadow Cage!)', say: `The cage is still sealed! Crack ${3 - s.locks.length} more code-locks and beat ${Math.max(0, CH2_MONSTERS - s.ch2Monsters)} more shadow monsters first!` });
        }
        return setPanel({ kind: 'fight', over: null, line: null, f: { kind: 'boss', boss: 'umbra', name: 'Lord Umbra', who: 'umbra', affinity: null, fight: startBoss('umbra', s.collar, s.known) } });
    }
  }

  const interact = () => {
    const t = target ?? world.current?.game.getCurrentInteractable() ?? null;
    if (t && !paused) openFor(t);
  };
  const interactRef = useRef(interact);
  interactRef.current = interact;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLButtonElement)) interactRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ------------------------------------------------------------ the actions
  async function learn(teacher: TeacherId) {
    const spell = teacher === 'owl' ? spellOf('spark') : spellOfTeacher(teacher);
    if (!spell || busy) return;
    const ok = await cast('dummy', `Try ${spell.name}!`);
    if (!ok) return setPanel({ kind: 'teach', teacher, name: panel && panel.kind === 'teach' ? panel.name : '' });
    g()?.triggerDummyHitVisual();
    g()?.playSpellSuccess();
    const first = storyRef.current.phase === 'meet_ollie';
    change((x) => ({ ...x, known: x.known.includes(spell.school) ? x.known : [...x.known, spell.school], sparks: x.sparks + SPARKS.learn, phase: first ? 'collect_shards' : x.phase }));
    setSchool(spell.school);
    if (first) setPanel({ kind: 'cards', cards: OLLIE_SHARDS, step: 0 });
    else setPanel({ kind: 'chat', who: PORTRAIT_OF_TEACHER[teacher], speaker: 'Spell learned!', say: `${spell.icon} ${spell.name} is in your spellbook. Spell Power ${spellPower(spell.school, 'normal', storyRef.current.collar)}.` });
  }

  async function practise() {
    if (busy) return;
    await charge('dummy', `Practise ${spellOf(school).name}!`, dial);
    g()?.triggerDummyHitVisual();
    g()?.playSpellSuccess();
  }

  async function fightCast() {
    if (!panel || panel.kind !== 'fight' || panel.over || busy) return;
    const f = panel.f;
    const activity: Activity = f.kind === 'monster' ? 'monster' : 'boss';
    const got = await charge(activity, `Charge ${spellOf(school).name}!`, dial);
    const slipped = got !== dial ? 'The charge slipped, so it went off at Normal power. ' : '';
    const s = storyRef.current;
    if (f.kind === 'monster') {
      const power = spellPower(school, got, s.collar, f.affinity);
      if (power < f.life) return setPanel({ ...panel, line: slipped + (power === 0 ? `${f.name} isn’t hurt by ${spellOf(school).name} at all! Pick another spell.` : `Power ${power} isn’t enough for Life ${f.life}. Charge it up or pick a stronger spell!`) });
      const over = isOverkill(power, f.life) || got === 'over';
      g()?.defeatMonster(f.id, over);
      g()?.playSpellSuccess();
      const gain = SPARKS.monster + (over ? SPARKS.overkill : 0) + dialOf(got).sparks;
      change((x) => ({ ...x, sparks: x.sparks + gain, beaten: [...x.beaten, f.id], beatenEver: x.beatenEver + 1, ch2Monsters: x.phase === 'ch2_break_codes' ? Math.min(CH2_MONSTERS, x.ch2Monsters + 1) : x.ch2Monsters }));
      return setPanel({ ...panel, over: 'won', line: `${got === 'over' ? 'SUPERCHARGED! ' : got === 'charged' ? 'CHARGED! ' : ''}${over ? 'OVERKILL! ' : ''}${f.name} is beaten! +${gain} Starlight Sparks` });
    }
    const r = castAtBoss(f.fight, school, got, s.collar, true, s.known, f.affinity);
    const visual = () => (f.boss === 'guardian' && f.shard ? g()?.triggerMiniBossHitVisual(f.shard) : f.boss === 'bramble' ? g()?.triggerBossHitVisual() : g()?.triggerChapter2BossHitVisual());
    let line = slipped + (r.damage === 0 ? `The shield blocked ${spellOf(school).name}! Try another spell.` : `−${r.damage} HP!`);
    if (r.damage > 0) visual();
    const bonus = r.damage > 0 ? dialOf(got).sparks : 0;
    if (bonus) {
      change((x) => ({ ...x, sparks: x.sparks + bonus }));
      line = `${got === 'over' ? 'SUPERCHARGED! ' : 'CHARGED! '}${line} +${bonus} Sparks`;
    }
    if (BOSSES[f.boss].adapts && r.fight.weak && r.damage > 0) line += ` The shield now blocks ${spellOf(school).name}. New weakness: ${spellOf(r.fight.weak).icon} ${spellOf(r.fight.weak).name}!`;
    const nf: Fight = { ...f, fight: r.fight };
    if (r.outcome === 'lost') return setPanel({ kind: 'fight', f: nf, over: 'lost', line: `${line} The shadow re-forms! Rest, then try again.` });
    if (r.outcome === 'going') return setPanel({ kind: 'fight', f: nf, over: null, line });
    // Won.
    g()?.playSpellSuccess();
    const gain = BOSSES[f.boss].sparks;
    if (f.boss === 'guardian' && f.shard) {
      const shard = f.shard;
      g()?.defeatMiniBoss(shard);
      change((x) => ({ ...x, sparks: x.sparks + gain, shards: x.shards.includes(shard) ? x.shards : [...x.shards, shard] }));
      return setPanel({ kind: 'fight', f: nf, over: 'won', line: `${f.name} is beaten! You found a Moon-Shard! +${gain} Sparks` });
    }
    if (f.boss === 'bramble') {
      g()?.defeatBoss();
      change((x) => ({ ...x, sparks: x.sparks + gain, collar: 2, phase: 'ch2_intro', ch2Monsters: 0, locks: [] }));
      g()?.enchantCollar(2);
      g()?.setMonsterLives(livesFor(2));
      return setPanel({ kind: 'cards', cards: CH1_DONE, step: 0, then: () => g()?.activateChapter2(new Set(), false, true) });
    }
    g()?.defeatChapter2Boss();
    change((x) => ({ ...x, sparks: x.sparks + gain, collar: 3, phase: 'done' }));
    g()?.enchantCollar(3);
    g()?.setMonsterLives(livesFor(3));
    return setPanel({ kind: 'cards', cards: CH2_DONE, step: 0 });
  }

  async function turnTumbler() {
    if (!panel || panel.kind !== 'lock' || busy) return;
    const ok = await cast('lock', 'Turn the tumbler!');
    if (!ok) return setPanel({ ...panel, line: 'Clunk! The tumbler stays shut. Try again.' });
    const open = panel.open + 1;
    g()?.playUiTick();
    if (open < TUMBLERS) return setPanel({ ...panel, open, line: 'Click! One tumbler open.' });
    const lock = panel.lock;
    const next = change((x) => ({ ...x, sparks: x.sparks + SPARKS.lock, locks: x.locks.includes(lock) ? x.locks : [...x.locks, lock] }));
    g()?.breakCodeLockVisual(lock, next.locks.length);
    return setPanel({ ...panel, open, line: `Rune code cracked! A chain on Lumia’s cage shatters (${next.locks.length}/3). +${SPARKS.lock} Sparks` });
  }

  async function helpLumia() {
    if (!panel || panel.kind !== 'lumia' || busy) return;
    const ok = await cast('lumia', 'Help Lumia!');
    if (!ok) return setPanel({ ...panel, line: 'Hmm, let’s try another one together!' });
    const right = panel.right + 1;
    if (right < LUMIA_QUESTIONS) return setPanel({ ...panel, right, line: 'Oh, I see! One more, please!' });
    change((x) => ({ ...x, lumiaDone: true, sparks: x.sparks + SPARKS.lumia }));
    return setPanel({ kind: 'chat', who: 'lumia', speaker: 'Lumia', say: LUMIA_THANKS });
  }

  function buy(id: string, cost: number, slot: CosmeticSlot) {
    const s = storyRef.current;
    if (!s.owned.includes(id) && cost > 0) {
      if (s.sparks < cost) return setPanel({ kind: 'boutique', slot, line: `You need ${cost - s.sparks} more Starlight Sparks. Beat monsters or crack codes to earn them!` });
      const n = change((x) => ({ ...x, sparks: x.sparks - cost, owned: [...x.owned, id], equipped: { ...x.equipped, [slot]: id } }));
      g()?.setKittyAppearance(appearanceOf(n));
      return setPanel({ kind: 'boutique', slot, line: 'Purr-fect! It’s yours.' });
    }
    const n = change((x) => ({ ...x, equipped: { ...x.equipped, [slot]: x.equipped[slot] === id ? '' : id } }));
    g()?.setKittyAppearance(appearanceOf(n));
  }

  // ------------------------------------------------------------ cards and spoken lines
  const cardSay = panel?.kind === 'cards' ? panel.cards[panel.step]?.say : null;
  useEffect(() => {
    if (cardSay && soundOn) speak(cardSay, VOICE_FOLDER);
  }, [cardSay, soundOn]);

  function cardsNext() {
    if (!panel || panel.kind !== 'cards') return;
    if (panel.step < panel.cards.length - 1) return setPanel({ ...panel, step: panel.step + 1 });
    setPanel(null);
    panel.then?.();
  }

  // ------------------------------------------------------------ drawing
  const dialRow = (
    <div className="ct-dial" role="radiogroup" aria-label="Spell strength">
      {DIAL.map((d) => (
        <button key={d.id} type="button" role="radio" aria-checked={dial === d.id} className={`ct-chip ${dial === d.id ? 'ct-chip--on' : ''}`} onClick={() => setDial(d.id)}>
          {d.name}<small>{d.questions === 0 ? 'free' : d.questions === 1 ? '1 question' : `${d.questions} questions`} · ×{d.times}{d.sparks ? ` · +${d.sparks}✦` : ''}</small>
        </button>
      ))}
    </div>
  );

  const spellRow = (affinity: Affinity | null, shielded: readonly SchoolId[] = [], weak: SchoolId | null = null) => (
    <div className="ct-spells" role="radiogroup" aria-label="Spell">
      {SPELLS.filter((sp) => known.includes(sp.school)).map((sp) => {
        const aff: Affinity | null = affinity || weak ? { weakSchools: [...(affinity?.weakSchools ?? []), ...(weak ? [weak] : [])], immuneSchools: affinity?.immuneSchools ?? [] } : null;
        const blocked = shielded.includes(sp.school);
        const power = blocked ? 0 : spellPower(sp.school, dial, story.collar, aff);
        const tag = blocked ? 'Shielded' : aff?.immuneSchools.includes(sp.school) ? 'No effect' : aff?.weakSchools.includes(sp.school) ? 'Weak! ×2' : '';
        return (
          <button key={sp.school} type="button" role="radio" aria-checked={school === sp.school} className={`ct-spell ${school === sp.school ? 'ct-spell--on' : ''}`} style={{ borderColor: sp.colour }} onClick={() => setSchool(sp.school)}>
            <span aria-hidden="true">{sp.icon}</span> {sp.name}
            <small>Power {power}{tag ? ` · ${tag}` : ''}</small>
          </button>
        );
      })}
    </div>
  );

  useEffect(() => {
    if (!known.includes(school) && known.length) setSchool(known[0]);
  }, [known, school]);

  function renderPanel(p: Panel) {
    switch (p.kind) {
      case 'cards': {
        const c = p.cards[p.step];
        return (
          <div className="ct-card ct-talk" role="dialog" aria-modal="true" aria-labelledby="ct-talk-who">
            <Face who={c.who} size={96} />
            <h2 id="ct-talk-who">{c.speaker}</h2>
            <p>{c.say}</p>
            <p className="ct-step">{p.step + 1} of {p.cards.length}</p>
            <div className="ct-btns">
              <button type="button" className="ct-btn" onClick={() => speak(c.say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="ct-btn ct-btn--main" onClick={cardsNext} autoFocus>{p.step < p.cards.length - 1 ? 'Next' : 'Let’s go!'}</button>
            </div>
          </div>
        );
      }
      case 'chat':
        return (
          <div className="ct-card ct-talk" role="dialog" aria-modal="true" aria-labelledby="ct-chat-who">
            {p.who !== 'npc' && <Face who={p.who} size={96} />}
            <h2 id="ct-chat-who">{p.speaker}</h2>
            <p>{p.say}</p>
            <div className="ct-btns"><button type="button" className="ct-btn ct-btn--main" onClick={() => setPanel(null)} autoFocus>OK</button></div>
          </div>
        );
      case 'teach': {
        const spell = p.teacher === 'owl' ? spellOf('spark') : spellOfTeacher(p.teacher);
        if (!spell) return null;
        const has = known.includes(spell.school);
        return (
          <div className="ct-card" role="dialog" aria-modal="true" aria-labelledby="ct-teach-title">
            <div className="ct-head"><Face who={PORTRAIT_OF_TEACHER[p.teacher]} /><div><h2 id="ct-teach-title">{p.name}</h2><p className="ct-sub">{spell.icon} {spell.name} · Spell Power {spellPower(spell.school, 'normal', story.collar)}</p></div></div>
            <p>{spell.teach}</p>
            {has ? (
              <>
                <p className="ct-sub">You know this spell. Practise it on the Training Dummy:</p>
                {spellRow(null)}
                {dialRow}
                <div className="ct-btns">
                  <button type="button" className="ct-btn" onClick={() => setPanel(null)}>Done</button>
                  <button type="button" className="ct-btn ct-btn--main" onClick={() => void practise()} disabled={busy}>🎯 Practise</button>
                </div>
              </>
            ) : (
              <>
                <p className="ct-sub">Cast it once on the Training Dummy to learn it: answer one maths question.</p>
                <div className="ct-btns">
                  <button type="button" className="ct-btn" onClick={() => setPanel(null)}>Not now</button>
                  <button type="button" className="ct-btn ct-btn--main" onClick={() => void learn(p.teacher)} disabled={busy} autoFocus>Try the spell!</button>
                </div>
              </>
            )}
          </div>
        );
      }
      case 'practice':
        return (
          <div className="ct-card" role="dialog" aria-modal="true" aria-labelledby="ct-prac-title">
            <div className="ct-head"><Face who={p.who} /><div><h2 id="ct-prac-title">Training Dummy</h2><p className="ct-sub">{p.name}: practise any spell you know. Nothing is lost on a miss.</p></div></div>
            {spellRow(null)}
            {dialRow}
            <div className="ct-btns">
              <button type="button" className="ct-btn" onClick={() => setPanel(null)}>Done</button>
              <button type="button" className="ct-btn ct-btn--main" onClick={() => void practise()} disabled={busy} autoFocus>🎯 Practise</button>
            </div>
          </div>
        );
      case 'fight': {
        const f = p.f;
        const isBoss = f.kind === 'boss';
        const hpMax = isBoss ? startBoss(f.boss, story.collar, []).hp : f.life;
        return (
          <div className="ct-card ct-fight" role="dialog" aria-modal="true" aria-labelledby="ct-fight-title">
            <div className="ct-head">
              <Face who={f.who} size={96} />
              <div>
                <h2 id="ct-fight-title">{f.name}</h2>
                {isBoss ? (
                  <>
                    <div className="ct-bar" aria-label={`HP ${f.fight.hp} of ${hpMax}`}><span style={{ width: `${(100 * f.fight.hp) / hpMax}%` }} /></div>
                    <p className="ct-sub">❤️ {f.fight.hp} HP · ⏳ {f.fight.turnsLeft} turns</p>
                    {f.fight.weak && <p className="ct-sub">Weakness now: {spellOf(f.fight.weak).icon} {spellOf(f.fight.weak).name} (×2)</p>}
                  </>
                ) : (
                  <p className="ct-sub">❤️ Life {f.life} · your Spell Power must reach it</p>
                )}
              </div>
            </div>
            {p.line && <p className="ct-line" role="status">{p.line}</p>}
            {p.over ? (
              <div className="ct-btns">
                {p.over === 'lost' && <button type="button" className="ct-btn" onClick={() => setPanel({ ...p, over: null, line: null, f: { ...f, fight: startBoss((f as Extract<Fight, { kind: 'boss' }>).boss, story.collar, known) } as Fight })}>Try again</button>}
                <button type="button" className="ct-btn ct-btn--main" onClick={() => setPanel(null)} autoFocus>OK</button>
              </div>
            ) : (
              <>
                {spellRow(f.affinity, isBoss ? f.fight.shielded : [], isBoss ? f.fight.weak : null)}
                {dialRow}
                <div className="ct-btns">
                  <button type="button" className="ct-btn" onClick={() => setPanel(null)}>Run away</button>
                  <button type="button" className="ct-btn ct-btn--main" onClick={() => void fightCast()} disabled={busy} autoFocus>⚡ Cast {spellOf(school).name}</button>
                </div>
              </>
            )}
          </div>
        );
      }
      case 'lock':
        return (
          <div className="ct-card" role="dialog" aria-modal="true" aria-labelledby="ct-lock-title">
            <h2 id="ct-lock-title">🔐 {p.name}</h2>
            <p className="ct-sub">Answer right to click each tumbler open.</p>
            <div className="ct-tumblers">{Array.from({ length: TUMBLERS }, (_, i) => <span key={i} className={`ct-tumbler ${i < p.open ? 'ct-tumbler--open' : ''}`}>{i < p.open ? '✦' : '🔒'}</span>)}</div>
            {p.line && <p className="ct-line" role="status">{p.line}</p>}
            <div className="ct-btns">
              <button type="button" className="ct-btn" onClick={() => setPanel(null)}>{p.open >= TUMBLERS ? 'OK' : 'Later'}</button>
              {p.open < TUMBLERS && <button type="button" className="ct-btn ct-btn--main" onClick={() => void turnTumbler()} disabled={busy} autoFocus>Turn the tumbler</button>}
            </div>
          </div>
        );
      case 'lumia':
        return (
          <div className="ct-card" role="dialog" aria-modal="true" aria-labelledby="ct-lumia-title">
            <div className="ct-head"><Face who="lumia" size={96} /><div><h2 id="ct-lumia-title">Lumia’s study session</h2><p className="ct-sub">{p.right} of {LUMIA_QUESTIONS} done</p></div></div>
            <p>{p.line ?? LUMIA_INTRO}</p>
            <div className="ct-btns">
              <button type="button" className="ct-btn" onClick={() => setPanel(null)}>Later</button>
              <button type="button" className="ct-btn ct-btn--main" onClick={() => void helpLumia()} disabled={busy} autoFocus>Show Lumia</button>
            </div>
          </div>
        );
      case 'boutique': {
        const items = COSMETIC_CATALOG.filter((c) => c.slot === p.slot);
        return (
          <div className="ct-card ct-shop" role="dialog" aria-modal="true" aria-labelledby="ct-shop-title">
            <div className="ct-head"><Face who="pip" /><div><h2 id="ct-shop-title">Pip’s Style Boutique</h2><p className="ct-sub">✦ {story.sparks} Starlight Sparks</p></div></div>
            <div className="ct-tabs" role="tablist">
              {(['hat', 'outfit', 'shoes', 'face'] as const).map((sl) => (
                <button key={sl} type="button" role="tab" aria-selected={p.slot === sl} className={`ct-chip ${p.slot === sl ? 'ct-chip--on' : ''}`} onClick={() => setPanel({ kind: 'boutique', slot: sl, line: null })}>{sl === 'face' ? 'Looks' : sl[0].toUpperCase() + sl.slice(1)}</button>
              ))}
            </div>
            <ul className="ct-items">
              {items.map((it) => {
                const owned = it.cost === 0 || story.owned.includes(it.id);
                const on = story.equipped[p.slot] === it.id;
                return (
                  <li key={it.id}>
                    <button type="button" className={`ct-item ${on ? 'ct-item--on' : ''}`} onClick={() => buy(it.id, it.cost, p.slot)}>
                      <span className="ct-item__icon" aria-hidden="true">{it.icon}</span>
                      <span>{it.name.en}<small>{on ? 'Wearing (tap to take off)' : owned ? 'Yours: tap to wear' : `✦ ${it.cost}`}</small></span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {p.line && <p className="ct-line" role="status">{p.line}</p>}
            <div className="ct-btns"><button type="button" className="ct-btn ct-btn--main" onClick={() => setPanel(null)}>Done</button></div>
          </div>
        );
      }
    }
  }

  const label = target ? `${target.icon} ${target.label.en}` : null;

  return (
    <div className="ct-window">
      <div className="ct-stage" ref={stage} />
      {(status.kind !== 'ready' || loaded !== null) && (
        <div className="ct-cover">
          <div className="ct-card" role="status">
            {status.kind === 'loading' && <p>Padding into Midnight Citty…</p>}
            {status.kind === 'ready' && <p>Lighting the lanterns… {loaded ?? 0}%</p>}
            {status.kind === 'off' && <p>Your teacher has turned Citty off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="ct-btn ct-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="ct-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && loaded === null && (
        <>
          <div className="ct-brand"><strong>CITTY</strong><span>{district}</span></div>
          <div className="ct-quest" role="status">
            <span className="ct-pill">📿 Collar {Math.max(1, story.collar)} · ✦ {story.sparks}{chapterOf(story) === 1 ? ` · 💎 ${story.shards.length}/3` : ` · 🔐 ${story.locks.length}/3`}</span>
            <span>{objective(story)}</span>
            {limit.current.adventures !== null && (
              <span className="ct-pill">{adventuresLeft(story) > 0 ? `🌙 Adventures today: ${adventuresLeft(story)} of ${limit.current.adventures} left` : `🌙 That’s ${limit.current.adventures} adventures today! Come back tomorrow`}</span>
            )}
          </div>
          <div className="ct-top">
            <HubButtons onHelp={() => setHelp(true)} onBoutique={() => setPanel({ kind: 'boutique', slot: 'hat', line: null })} />
            <span className="ct-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => <span key={i} className={`ct-dot ${i < answered ? 'ct-dot--done' : ''}`} aria-hidden="true" />)}
            </span>
          </div>
          {label && !paused && (
            <button type="button" className="ct-interact" onClick={interact}>{label}<kbd>E</kbd></button>
          )}
          {speech && !paused && <p className="ct-speech"><strong>{speech.who}</strong> “{speech.text}”</p>}
          {toast && <p className="ct-toast" role="status">{toast}</p>}
          <AchievementPop games={['citty']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['citty']} watch={earnKey} off={trial} />
        </>
      )}
      {panel && !asking && <div className="ct-cover ct-cover--soft">{renderPanel(panel)}</div>}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={asking.title}
          note={asking.note}
          spot="citty"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {help && (
        <div className="ct-cover ct-cover--soft" onClick={() => setHelp(false)}>
          <div className="ct-card ct-help" role="dialog" aria-modal="true" aria-labelledby="ct-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ct-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="ct-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="ct-btns">
              <button type="button" className="ct-btn" onClick={() => { setHelp(false); setPanel({ kind: 'cards', cards: PROLOGUE, step: 0 }); }}>Replay the story start</button>
              <button type="button" className="ct-btn ct-btn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="ct-credit">{CREDIT}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/** Every roaming monster's Life at this collar level (the town shows it on each badge). */
function livesFor(collar: number): Record<string, number> {
  return Object.fromEntries(MONSTER_SPECS.map((m) => [m.id, monsterLife(m.baseLife, Math.max(1, collar))]));
}
