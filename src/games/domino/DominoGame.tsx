/**
 * Domino Topple (docs/DOMINO-PLAN.md): the whole game screen. The 3D table (./table, from Ron Picard's MIT Domino Topple) runs
 * full window. This page owns everything that counts: the maths questions (the server makes them from the pupil's own focus
 * and marks them, way A), the count of finished goes, and the pupil's save.
 *
 * - Magic hand (`hand`): glowing shapes show where every piece of the level goes.
 * - More dominoes (`extra`): 20 more in the Topple Party box for this visit.
 * - Gold star (`star`): after finishing a level; right gives the third star.
 * - New dominoes (`set`): the first pick of a domino set the pupil has the stars for; right wins it.
 */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, REWARD, VISIT_QUESTIONS, type Activity } from '../../../shared/domino/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { DominoError, type DominoBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import { LEVEL_COUNT, PER_ROOM, getLevel, partyLevel, roomOf } from './table/game/levels';
import { PLANS } from './table/game/levels/plans';
import type { PlacedPiece, RunResult } from './table/game/types';
import { Rooms, Sets } from './table/ui/Rooms';
import { StarPic } from './table/ui/icons';
import { useTune } from './table/tune';
import { endGo, levelState, nextLevel, packTable, partyBox, readSave, unpackTable, winGold, type Save } from './table/save';
import { setOf } from './table/sets';
import { GUIDE, GUIDE_DONE, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './domino.css';

const Table = lazy(() => import('./table/ui/Table').then((m) => ({ default: m.Table })));

/** The painted home card behind "Opening Domino Topple…" (docs/domino-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/domino.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
/** The longest wait between saves while the save keeps changing. */
const SAVE_GAP_MS = 15_000;
const EXTRA = 20;
const NONE: PlacedPiece[] = [];

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}
type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
type Screen = { at: 'rooms' } | { at: 'level'; n: number; go: number } | { at: 'party' };

/** The gold star question opens by itself about a second after its card shows, at most once every two minutes. */
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
/** Sits on the card beside the gold button: leaving the card (or tapping first) cancels it. */
function AutoOffer({ when, open }: { when: boolean; open: () => void }) {
  const run = useRef(open);
  run.current = open;
  useEffect(() => {
    if (!when) return;
    const t = window.setTimeout(() => {
      if (Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
      lastAutoOffer = Date.now();
      run.current();
    }, 1000);
    return () => window.clearTimeout(t);
  }, [when]);
  return null;
}

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function DominoGame({ backend, trial = false }: { backend: DominoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [save, setSave] = useState<Save>(() => readSave(null));
  const [screen, setScreen] = useState<Screen>({ at: 'rooms' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [goals, setGoals] = useState(false);
  const [sets, setSets] = useState(false);
  const [extra, setExtra] = useState(false);
  const [goldTried, setGoldTried] = useState(false);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const { soundOn, setSoundOn } = useSound();

  const visit = useRef<VisitReply | null>(null);
  const marked = useRef(false);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const saveRef = useRef(save);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const lastSaved = useRef<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const lastSaveAt = useRef(0);

  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);
  const ready = status.kind === 'ready';
  const today = ready ? status.data.today ?? '' : '';
  const perDay = ready ? status.data.newLevels ?? null : null;

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      setAnswered(data.visit?.answered ?? 0);
      const kept = readSave(typeof data.stash?.text === 'string' ? data.stash.text : null);
      saveRef.current = kept;
      lastSaved.current = JSON.stringify(kept);
      setSave(kept);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.finishes === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DominoError ? e.message : 'Domino Topple couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // ---------------------------------------------------------------- saving

  /** Saves now, if anything changed: one save at a time, in order; a clash takes the version kept and saves again. */
  const saveNow = useCallback(() => {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const text = JSON.stringify(saveRef.current);
    if (lastSaved.current === null && version.current === 0 && text === JSON.stringify(readSave(null))) return;
    if (text === lastSaved.current) return;
    lastSaved.current = text;
    lastSaveAt.current = Date.now();
    saving.current = saving.current.then(async () => {
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await backend.save(version.current, { text });
          version.current = r.version;
          if (r.ok) return;
        } catch {
          lastSaved.current = null; // Not saved this time: the next change (or leaving) saves everything again.
          return;
        }
      }
    });
  }, [backend]);

  const change = useCallback((next: Save) => {
    saveRef.current = next;
    setSave(next);
    if (saveTimer.current !== null) return;
    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null;
      saveNow();
    }, Math.max(300, SAVE_GAP_MS - (Date.now() - lastSaveAt.current)));
  }, [saveNow]);

  useEffect(() => {
    if (!ready) return;
    const hidden = () => { if (document.hidden) saveNow(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', saveNow);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', saveNow);
      // After the table has handed back what was on it.
      queueMicrotask(saveNow);
    };
  }, [ready, saveNow]);

  // ---------------------------------------------------------------- maths moments

  /** The last question was closed without an answer ("Not now"). */
  const closed = useRef(false);
  const ask = useCallback(
    async (activity: Activity): Promise<boolean> => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
        }
      } catch (e) {
        flash(e instanceof DominoError ? e.message : 'Domino Topple couldn’t get a question. Try again in a moment.');
        closed.current = true;
        return false;
      }
      const question = v.questions[v.answered];
      if (!question || resolver.current) { closed.current = true; return false; }
      const seed = v.seed;
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed, question });
      });
    },
    [backend, flash],
  );
  useEffect(() => () => stopSpeaking(), []);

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
        ...(r.correct ? { reward: REWARD[a.activity] } : {}),
      };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof DominoError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- playing

  const openLevel = (n: number) => {
    setGoldTried(false);
    setScreen({ at: 'level', n, go: Date.now() });
  };
  const toRooms = () => {
    if (screen.at === 'level') change({ ...saveRef.current, room: roomOf(screen.n) });
    setScreen({ at: 'rooms' });
    window.setTimeout(saveNow, 0);
  };

  const onRunEnd = (run: RunResult) => {
    const now = saveRef.current;
    if (screen.at === 'level') change(endGo(now, screen.n, { won: run.outcome === 'success', star: run.starCollected, toppled: run.toppled }, today));
    else if (screen.at === 'party') change({ ...now, fallen: now.fallen + run.toppled, party: Math.max(now.party, run.toppled) });
    setGoldTried(false);
    // Not counted this time (no internet, or too soon after the last): the go still played.
    void backend.finish().then((r) => { if (r.counted) setEarnKey((k) => (k ?? 0) + 1); }).catch(() => {});
  };

  const offering = useRef(false);
  async function gold(n: number) {
    if (offering.current) return;
    offering.current = true; // A tap and the self-opened question never both ask.
    closed.current = false;
    const right = await ask('star');
    offering.current = false;
    if (right) change(winGold(saveRef.current, n));
    else if (closed.current) return; // "Not now": the gold button stays
    setGoldTried(true);
  }

  const beforeParty = useRef(0);
  const partyRoom = PLANS[Math.min(4, save.room)].chapter;
  const level = useMemo(
    () => (screen.at === 'level' ? getLevel(screen.n) : screen.at === 'party' ? partyLevel(partyRoom, partyBox(save.sum, extra ? EXTRA : 0)) : null),
    [screen, partyRoom, save.sum, extra],
  );
  const [table, setTable] = useState<PlacedPiece[]>(NONE);
  const openParty = () => {
    beforeParty.current = save.party;
    setTable(unpackTable(saveRef.current.table));
    setScreen({ at: 'party' });
  };
  const onLayout = (placed: PlacedPiece[]) => {
    if (screen.at === 'party') {
      beforeParty.current = saveRef.current.party;
      const text = packTable(placed);
      if (text !== saveRef.current.table) change({ ...saveRef.current, table: text });
    }
  };

  function resultCard(run: RunResult, again: () => void) {
    if (screen.at === 'party') {
      const best = run.toppled > beforeParty.current;
      return (
        <div className="dmt-result" role="dialog" aria-modal="false" aria-label="How it went">
          <p className="dmt-result__big">{run.toppled} toppled!</p>
          <p>{best ? '🎉 Your best ever!' : `Your best is ${save.party}.`}</p>
          {!extra && <button type="button" className="double-offer" onClick={() => void ask('extra').then((right) => { if (right) { setExtra(true); again(); } })}>+{EXTRA} more dominoes!</button>}
          <div className="dmt-card__btns">
            <button type="button" className={extra ? 'dmt-hbtn dmt-hbtn--main' : 'dmt-hbtn double-skip'} onClick={again}>Build some more</button>
          </div>
        </div>
      );
    }
    if (screen.at !== 'level') return null;
    const n = screen.n, stars = save.stars[n] ?? [1, 0, 0];
    const offer = !stars[2] && !goldTried;
    const next = nextLevel(save), state = next ? levelState(save, next, today, perDay) : null;
    const go = n < LEVEL_COUNT && levelState(save, n + 1, today, perDay) === 'done' ? n + 1 : state === 'open' ? next : null;
    return (
      <div className="dmt-result" role="dialog" aria-modal="false" aria-label="Level done">
        <p className="dmt-result__big">{n === LEVEL_COUNT ? 'Blast off!' : n % PER_ROOM === 0 ? 'Room finished!' : 'You did it!'}</p>
        <p className="dmt-result__stars">{stars.map((s, i) => <StarPic key={i} on={s === 1} size={i === 2 ? 58 : 46} />)}</p>
        {!stars[1] && <p>The gold star is still standing. Knock it over for one more star!</p>}
        {offer ? (
          <>
            <button type="button" className="double-offer" onClick={() => void gold(n)}>⭐ Win the gold star!</button>
            <AutoOffer when={!asking && guide === null && !goals && !sets} open={() => void gold(n)} />
            <div className="dmt-card__btns">
              <button type="button" className="dmt-hbtn double-skip" onClick={() => setGoldTried(true)}>No thanks</button>
            </div>
          </>
        ) : (
          <>
            {go === null && state === 'tomorrow' && <p>More new levels open tomorrow. The Topple Party is open now!</p>}
            {go === null && next === null && <p>You finished every level! Which ones still need stars?</p>}
            <div className="dmt-card__btns">
              <button type="button" className="dmt-hbtn" onClick={again}>Play again</button>
              <button type="button" className="dmt-hbtn" onClick={toRooms}>Rooms</button>
              {go !== null
                ? <button type="button" className="dmt-hbtn dmt-hbtn--main" autoFocus onClick={() => openLevel(go)}>Next level ▶</button>
                : <button type="button" className="dmt-hbtn dmt-hbtn--main" autoFocus onClick={openParty}>🎉 Topple Party</button>}
            </div>
          </>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------- the guide

  const guideNext = () => {
    if (guide === null) return;
    if (guide >= GUIDE.length - 1) {
      setGuide(null);
      if (soundOn) speak(GUIDE_DONE, VOICE_FOLDER);
      if (screen.at === 'rooms' && nextLevel(save) === 1) openLevel(1);
    } else setGuide(guide + 1);
  };
  useEffect(() => {
    if (guide !== null && soundOn) speak(GUIDE[guide].say, VOICE_FOLDER);
  }, [guide, soundOn]);

  const covered = guide !== null || goals || sets || asking !== null;
  useTune(ready && soundOn, screen.at === 'party' ? 'party' : 'build', asking !== null || guide !== null);

  return (
    <div className="dmt-window">
      {!ready && (
        <div className="dmt-cover dmt-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="dmt-card" role="status">
            <h1 className="dmt-logo">Domino Topple</h1>
            {status.kind === 'loading' && <><p>{OPENING}</p><p className="dmt-wait">Opening Domino Topple…</p></>}
            {status.kind === 'off' && <p>Your teacher has turned Domino Topple off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="dmt-hbtn dmt-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="dmt-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && screen.at === 'rooms' && (
        <Rooms
          save={save} today={today} perDay={perDay} soundOn={soundOn} onSound={setSoundOn} onLevel={openLevel} onParty={openParty}
          onSets={() => setSets(true)} onGoals={() => setGoals(true)} fullScreen={<PhoneFullScreenButton className="dmt-hbtn dmt-hbtn--round" />}
          maths={(
            <span className="dmt-visit" aria-label={visitLine(answered)}>
              Maths
              <span className="dmt-dots" aria-hidden="true">
                {Array.from({ length: VISIT_QUESTIONS }, (_, i) => <i key={i} className={i < answered ? 'dmt-dot dmt-dot--on' : 'dmt-dot'} />)}
              </span>
            </span>
          )}
        />
      )}
      {ready && level && (
        <Suspense fallback={<div className="dmt-cover"><p className="dmt-wait">Setting the table…</p></div>}>
          <Table
            key={screen.at === 'level' ? `${screen.n}-${screen.go}` : 'party'}
            level={level} set={setOf(save.set)} stars={(screen.at === 'level' && save.stars[screen.n]) || [0, 0, 0]} misses={screen.at === 'level' ? save.misses[screen.n] ?? 0 : 0}
            best={save.party} start={screen.at === 'party' ? table : NONE} covered={covered} soundOn={soundOn} onSound={setSoundOn}
            onBack={toRooms} onRunEnd={onRunEnd} onLayout={onLayout} askHand={() => ask('hand')}
            askExtra={screen.at === 'party' && !extra ? async () => { const right = await ask('extra'); if (right) setExtra(true); return right; } : null}
            result={resultCard}
          />
        </Suspense>
      )}

      {ready && earnKey !== null && !asking && (
        <div className="dmt-earn">
          <AchievementPop games={['domino']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['domino']} watch={earnKey} off={trial} />
        </div>
      )}
      {toast && <div className="dmt-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="domino"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onClose={asking.activity === 'star' ? () => { closed.current = true; finishAsk(false); } : undefined}
          closeLabel="Not now"
          closeIsSkip={false}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="dmt-cover dmt-cover--soft">
          <div className="dmt-card dmt-guide" role="dialog" aria-modal="true" aria-labelledby="dmt-guide-title">
            <p className="dmt-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="dmt-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="dmt-card__btns">
              <button type="button" className="dmt-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="dmt-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="dmt-hbtn dmt-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {sets && !asking && (
        <Sets
          save={save} onClose={() => setSets(false)}
          onPick={(id) => change({ ...saveRef.current, set: id })}
          onWin={async (id) => { if (await ask('set')) change({ ...saveRef.current, sets: [...saveRef.current.sets, id], set: id }); }}
        />
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
    </div>
  );
}
