/**
 * Boost Ball (docs/BOOSTBALL-PLAN.md): the cup road, quick matches, free play, the Garage, How to play, the match with its
 * kickoff and maths-pad questions, and the results. Everything sits in one full-window layer (`.bb-window`) over the hub,
 * with KICKOFF's 3D pitch (./engine, MIT) always running behind the menus. The game only talks to the backend it is given:
 * the school's server in the hub (./backend.ts), the trial one in the preview (./trial.ts).
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { useSound } from '../../sound';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import {
  CUPS, FULL_BOOST, GARAGE, KICKOFF_SLOTS, MATCH_SECONDS, OVERTIME_SECONDS, PAD_SLOTS, PAD_TIMES, QUICK_LEVELS, TURBO_SECONDS,
} from '../../../shared/boostball/config';
import { currentCupRound } from '../../../shared/boostball/progress';
import type { Backend, FinishReply, LoadReply, PublicProgress, StartReply } from './backend';
import type { Engine } from './engine/mount';
import { Garage, looksOf } from './Garage';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { TouchPad, useTouchScreen } from './TouchPad';
import { voiceLine } from './voiceLines';
import { factText, GUIDE, GUIDE_ORDER, KICKOFF_NOTE, KICKOFF_TITLE, PAD_NOTE, PAD_TITLE, SAY, VOICE_FOLDER, type GuideStep } from './words';
import { CreditsLine } from './Credits';
import { TurnPhoneCard, useTouchScreen as useTouchClass } from '../../components/PhoneKit';
import './boostball.css';

type Screen = 'home' | 'quick' | 'garage' | 'howto' | 'guide' | 'match' | 'results' | 'freeplay';

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure,
});

interface Asking {
  slot: number;
  kind: 'kickoff' | 'pad';
}

export function BoostBall({ backend, onServer = false, extra }: { backend: Backend; onServer?: boolean; extra?: (h: { reload(): void }) => ReactNode }) {
  const [screen, setScreen] = useState<Screen>('home');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [run, setRun] = useState<StartReply | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [result, setResult] = useState<{ reply: FinishReply | null; score: [number, number] } | null>(null);
  const [engineReady, setEngineReady] = useState(false);
  const [engineFailed, setEngineFailed] = useState(false);
  const [guideStep, setGuideStep] = useState<GuideStep>('drive');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const runRef = useRef<StartReply | null>(null);
  const rightRef = useRef(0);
  const touch = useTouchScreen();
  useTouchClass();
  const { soundOn } = useSound();
  const voice = useReadAloud({ defaultOn: true });
  const voiceOn = useRef(voice.on);
  voiceOn.current = voice.on;
  const talk = useCallback((text: string) => {
    const line = voiceLine(text);
    if (voiceOn.current && line) speak(line, VOICE_FOLDER);
  }, []);
  useEffect(() => stopSpeaking, []);

  const reload = useCallback(() => {
    setFailed(false);
    backend.load().then(setLoaded, () => setFailed(true));
  }, [backend]);
  useEffect(reload, [reload]);

  const flash = useCallback((text: string, ms = 2600) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), ms);
  }, []);

  // ---- the 3D engine: made once, kept running behind every screen ----
  const progressRef = useRef<PublicProgress | null>(null);
  progressRef.current = loaded?.progress ?? null;
  useEffect(() => {
    if (!loaded || !loaded.enabled || engineRef.current) return;
    const canvas = canvasRef.current, hud = hudRef.current;
    if (!canvas || !hud) return;
    let gone = false;
    let engine: Engine | null = null;
    import('./engine/mount').then(({ mountEngine }) => {
      if (gone) return;
      try {
        engine = mountEngine(canvas, hud, {
          kickoff: (n) => {
            const r = runRef.current;
            if (!r || n >= KICKOFF_SLOTS || !r.questions[n]) return;
            engine?.pause(true);
            setAsking({ slot: n, kind: 'kickoff' });
          },
          pad: (i) => {
            const r = runRef.current;
            const slot = KICKOFF_SLOTS + i;
            if (!r || i >= PAD_SLOTS || !r.questions[slot]) return;
            engine?.pause(true);
            setAsking({ slot, kind: 'pad' });
          },
          goal: (mine) => talk(mine ? SAY.goalFor : SAY.goalAgainst),
          ended: (score) => {
            // let the full-time banner show, then save
            window.setTimeout(() => void finish(score), 2800);
          },
        }, looksOf(progressRef.current));
        engineRef.current = engine;
        (window as unknown as { __boostball?: Engine }).__boostball = engine;
        engine.freeplay();
        engine.pause(true);
        engine.ready.then(() => { if (!gone) setEngineReady(true); });
      } catch (e) {
        console.warn('boostball: the 3D pitch could not start', e);
        setEngineFailed(true);
      }
    }, () => setEngineFailed(true));
    return () => {
      gone = true;
      engine?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded === null, loaded?.enabled]);

  useEffect(() => { engineRef.current?.setVolume(soundOn); }, [soundOn, engineReady]);

  // the engine runs only while a match or free play is on screen
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    const playing = (screen === 'match' || screen === 'freeplay' || screen === 'guide') && !asking && !paused;
    e.pause(!playing);
  }, [screen, asking, paused, engineReady]);

  // Esc pauses a match (the engine's own pause menu is KICKOFF's and isn't used here)
  useEffect(() => {
    if (screen !== 'match' && screen !== 'freeplay' && screen !== 'guide') return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !asking) setPaused((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, asking]);

  // ---- the guided "Try the controls" (first match only) ----
  useEffect(() => {
    if (screen !== 'guide') return;
    talk(GUIDE[guideStep]);
    if (guideStep === 'done') {
      const t = window.setTimeout(() => { if (run) begin(run, true); else setScreen('home'); }, 2500);
      return () => window.clearTimeout(t);
    }
    const started = performance.now();
    const id = window.setInterval(() => {
      const g = engineRef.current?.game;
      if (!g || performance.now() - started < 1200) return;
      const car = g.player;
      const speed = Math.hypot(car.body.vel.x, car.body.vel.y);
      const did = guideStep === 'drive' ? speed > 10 && car.controls.throttle > 0
        : guideStep === 'steer' ? Math.abs(car.controls.steer) > 0.5 && speed > 5
          : guideStep === 'boost' ? car.controls.boost
            : guideStep === 'jump' ? !car.isOnGround
              : g.world.ballLastTouch.car === car.id && g.world.ballLastTouch.tick > g.world.tick - 240;
      if (did) setGuideStep(GUIDE_ORDER[GUIDE_ORDER.indexOf(guideStep) + 1]);
    }, 150);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, guideStep]);

  // ---- matches ----
  /** Starts a match the server has opened (after the guide on a very first match). */
  const begin = (match: StartReply, afterGuide = false) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (afterGuide) void backend.guideDone().then((p) => setLoaded((l) => (l ? { ...l, progress: p } : l)), () => undefined);
    runRef.current = match;
    setRun(match);
    rightRef.current = 0;
    setResult(null);
    setPaused(false);
    setScreen('match');
    engine.match({ size: Math.max(1, Math.min(3, match.size)) as 1 | 2 | 3, skill: match.skill, seconds: MATCH_SECONDS, overtime: OVERTIME_SECONDS, padTimes: PAD_TIMES });
  };

  const playMatch = async (opts: Parameters<Backend['start']>[0]) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const engine = engineRef.current;
      if (!engine) throw new Error('The pitch is still loading. Try again in a moment.');
      const r = await backend.start(opts);
      setLoaded((l) => (l && l.goesLeft !== null ? { ...l, goesLeft: Math.max(0, l.goesLeft - 1) } : l));
      if (r.firstMatch && !loaded?.progress.guideDone) {
        // the very first match: try the controls first, in free play, then this same match starts
        runRef.current = null;
        setRun(r);
        setGuideStep('drive');
        engine.freeplay();
        setScreen('guide');
      } else begin(r);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Couldn’t start a match. Please try again.');
      if (e instanceof Error && /today/i.test(e.message)) talk(SAY.done);
      setScreen('home');
    }
    setBusy(false);
  };

  const finish = async (score: [number, number]) => {
    const r = runRef.current;
    const engine = engineRef.current;
    if (!r || !engine) return;
    runRef.current = null;
    setFinishing(true);
    const team = engine.game.player.team;
    const goalsFor = score[team], goalsAgainst = score[1 - team];
    let reply: FinishReply | null = null;
    try {
      reply = await backend.finish(r.seed, goalsFor, goalsAgainst);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The match couldn’t be saved.');
    }
    setFinishing(false);
    if (reply) {
      setLoaded((l) => (l ? { ...l, progress: reply!.progress } : l));
      const p = reply.progress;
      talk(reply.unlocks.cupWon ? (p.cupsWon >= CUPS.length ? SAY.allCups : SAY.cupWon) : reply.result === 'win' ? SAY.win : reply.result === 'draw' ? SAY.draw : SAY.loss);
    }
    setResult({ reply, score: [goalsFor, goalsAgainst] });
    engine.freeplay();
    setScreen('results');
  };

  const leaveMatch = async () => {
    const r = runRef.current;
    runRef.current = null;
    setPaused(false);
    setAsking(null);
    engineRef.current?.freeplay();
    setScreen('home');
    if (r) {
      try {
        const p = await backend.quit(r.seed);
        setLoaded((l) => (l ? { ...l, progress: p } : l));
      } catch {
        // the server closes it at the next start anyway
      }
    }
    reload();
  };

  const answer = async (slot: number, value: number, ms: number, kind: Asking['kind']): Promise<MarkedAnswer> => {
    const r = run;
    let mark = { correct: false, answer: NaN };
    try {
      if (r) mark = await backend.answer(r.seed, slot, value, ms);
    } catch {
      // not marked: it counts as not right
    }
    if (mark.correct) rightRef.current++;
    const q = r?.questions[slot];
    return {
      correct: mark.correct, fact: q ? factText(q.parts, mark.answer) : '', boxBefore: 0, boxAfter: 0, answer: mark.answer,
      ...(mark.correct ? { reward: kind === 'kickoff' ? 'Full boost!' : `Turbo for ${TURBO_SECONDS} seconds!` } : {}),
    };
  };

  const answered = (kind: Asking['kind'], right: boolean) => {
    const e = engineRef.current;
    if (e) {
      if (kind === 'kickoff' && right) e.setBoost(FULL_BOOST);
      if (kind === 'pad' && right) e.turbo(TURBO_SECONDS);
    }
    flash(right ? (kind === 'kickoff' ? '🔥 Full boost!' : '⚡ Turbo!') : kind === 'kickoff' ? 'Normal boost. Go!' : 'Keep driving!');
    talk(right ? (kind === 'kickoff' ? SAY.kickoffRight : SAY.padRight) : kind === 'kickoff' ? SAY.kickoffWrong : SAY.padWrong);
    setAsking(null);
  };

  const engineLayer = (
    <div className={`bb-stage${screen === 'match' || screen === 'freeplay' || screen === 'guide' ? ' bb-stage--play' : ''}`} aria-hidden={screen !== 'match' && screen !== 'freeplay' && screen !== 'guide'}>
      <canvas ref={canvasRef} className="bb-canvas" />
      <div ref={hudRef} className="bb-hud" />
    </div>
  );

  if (failed) {
    return (
      <Window>
        <div className="bb-panel bb-panel--centre">
          <p className="bb-error" role="alert">Boost Ball couldn’t load.</p>
          <div className="bb-row"><button type="button" className="bb-btn bb-btn--go" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return <Window><div className="bb-panel bb-panel--centre"><p className="bb-loading" role="status"><span aria-hidden="true">⚽</span> Warming up the engines…</p></div></Window>;
  }
  if (!loaded.enabled) {
    return (
      <Window>
        <div className="bb-panel bb-panel--centre">
          <p className="bb-error" role="status">Boost Ball isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  const p = loaded.progress;
  const now = currentCupRound(p as never);
  const inPlay = screen === 'match' || screen === 'freeplay' || screen === 'guide';
  const q = asking && run ? run.questions[asking.slot] : null;
  const outOfGoes = loaded.goesLeft === 0;

  return (
    <Window>
      {engineLayer}
      {!engineReady && !engineFailed && screen !== 'home' && (
        <p className="bb-pitchload" role="status">Building the stadium…</p>
      )}
      {engineFailed && (
        <p className="bb-error bb-pitchload" role="alert">This computer couldn’t draw the 3D pitch. Try another device, or Chrome.</p>
      )}

      {screen === 'home' && (
        <main className="bb-panel bb-home">
          <div className="bb-top">
            <h1 className="bb-title"><span aria-hidden="true">⚽</span> Boost Ball</h1>
            <span className="bb-coins" title="Coins for the Garage">🪙 {p.coins}</span>
            <HubButtons voice={voice} />
          </div>
          <p className="bb-next" aria-live="polite">{loaded.nextStep}{' '}
            <button type="button" className="bb-say" aria-label="Read it to me" onClick={() => talk(loaded.nextStep)}>🔊</button>
          </p>
          <CupRoad progress={p} />
          {error && <p className="bb-error" role="alert">{error}</p>}
          <div className="bb-actions">
            {now ? (
              <button type="button" className="bb-btn bb-btn--go bb-btn--big" disabled={busy || outOfGoes || !engineReady} onClick={() => void playMatch({ kind: 'league' })}>
                ▶ Play round {now.round + 1} of the {now.cup.name}
                <small className="bb-nowrap">{now.cup.size} v {now.cup.size}</small>
              </button>
            ) : (
              <p className="bb-champ">🏆 Champion! You won every cup.</p>
            )}
            <button type="button" className="bb-btn" disabled={busy || outOfGoes || !engineReady} onClick={() => setScreen('quick')}>⚡ Quick match</button>
            <button type="button" className="bb-btn" disabled={!engineReady} onClick={() => { engineRef.current?.freeplay(); setScreen('freeplay'); }}>🚗 Free play</button>
            <button type="button" className="bb-btn" onClick={() => setScreen('garage')}>🛠️ Garage</button>
            <button type="button" className="bb-btn" onClick={() => setScreen('howto')}>❓ How to play</button>
          </div>
          {!engineReady && !engineFailed && <p className="bb-small" role="status">Building the stadium… (the first time takes a little while)</p>}
          <p className="bb-small">
            {loaded.goesLeft === null ? 'Unlimited matches today' : outOfGoes ? 'No matches left today. Free play is still open!' : `${loaded.goesLeft} ${loaded.goesLeft === 1 ? 'match' : 'matches'} left today`}
            {' · '}{p.wins} {p.wins === 1 ? 'win' : 'wins'} · {p.goals} {p.goals === 1 ? 'goal' : 'goals'}
          </p>
          <CreditsLine />
          {extra?.({ reload })}
        </main>
      )}

      {screen === 'quick' && (
        <QuickPicker
          progress={p} busy={busy || outOfGoes}
          onBack={() => setScreen('home')}
          onPlay={(size, level) => void playMatch({ kind: 'quick', size, level })}
        />
      )}

      {screen === 'garage' && (
        <Garage
          backend={backend} progress={p} talk={talk}
          onProgress={(np) => { setLoaded((l) => (l ? { ...l, progress: np } : l)); engineRef.current?.setLooks(looksOf(np)); }}
          onBack={() => setScreen('home')}
        />
      )}

      {screen === 'howto' && <HowToPlay onBack={() => setScreen('home')} talk={talk} />}

      {inPlay && (
        <div className="bb-playbar">
          <button type="button" className="bb-btn bb-btn--small" onClick={() => setPaused(true)} aria-label="Pause">❚❚</button>
          {screen === 'freeplay' && <span className="bb-tag">Free play</span>}
          {screen === 'match' && run && <span className="bb-tag">{run.kind === 'league' ? `${CUPS[run.cup - 1]?.name ?? ''} · round ${run.round + 1}` : 'Quick match'}</span>}
        </div>
      )}

      {screen === 'guide' && (
        <div className="bb-guide" role="status" aria-live="polite">
          <span className="bb-guide__n">{GUIDE_ORDER.indexOf(guideStep) + 1}/{GUIDE_ORDER.length}</span>
          <span>{GUIDE[guideStep]}</span>
          {guideStep !== 'done' && (
            <button type="button" className="bb-btn bb-btn--small" onClick={() => setGuideStep(GUIDE_ORDER[GUIDE_ORDER.indexOf(guideStep) + 1])}>Skip</button>
          )}
        </div>
      )}

      {inPlay && touch && !asking && !paused && engineRef.current && <TouchPad engine={engineRef.current} />}

      {toast && <div className="bb-toast" role="status">{toast}</div>}
      {finishing && <div className="bb-toast" role="status">Saving the match…</div>}

      {paused && inPlay && (
        <div className="bb-pause" role="dialog" aria-modal="true" aria-labelledby="bb-pause-h">
          <div className="bb-panel bb-panel--card">
            <h2 id="bb-pause-h">Paused</h2>
            <div className="bb-actions">
              <button type="button" className="bb-btn bb-btn--go" autoFocus onClick={() => setPaused(false)}>▶ Keep playing</button>
              <button type="button" className="bb-btn" onClick={() => void leaveMatch()}>
                {screen === 'match' ? 'Leave the match (it still uses a go)' : 'Back to the menu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {q && asking && (
        <QuestionModal
          question={shown(q)}
          title={asking.kind === 'kickoff' ? KICKOFF_TITLE : PAD_TITLE}
          note={asking.kind === 'kickoff' ? KICKOFF_NOTE : PAD_NOTE}
          spot="boostball"
          onSubmit={(value, ms) => answer(asking.slot, value, ms, asking.kind)}
          onDone={(res) => answered(asking.kind, res.correct)}
        />
      )}

      {screen === 'results' && result && (
        <Results
          result={result} loaded={loaded} busy={busy}
          onNext={() => void playMatch(run?.kind === 'quick' ? { kind: 'quick', size: (run.size as 1 | 2 | 3), level: levelOf(run.skill) } : { kind: 'league' })}
          onHome={() => { setScreen('home'); reload(); }}
          onGarage={() => setScreen('garage')}
          error={error}
        />
      )}
      <TrophyWonLine games={['boostball']} watch={result?.reply ?? null} off={!onServer} />
      <AchievementPop games={['boostball']} watch={result?.reply ?? null} off={!onServer} />
    </Window>
  );
}

const levelOf = (skill: number) => (QUICK_LEVELS.find((l) => Math.abs(l.skill - skill) < 0.001) ?? QUICK_LEVELS[0]).id;

function Window({ children }: { children: ReactNode }) {
  return <div className="bb-window">{children}<TurnPhoneCard want="landscape" game="boostball" /></div>;
}

/** The four cups, three rounds each: done, now, still to come. */
function CupRoad({ progress }: { progress: PublicProgress }) {
  return (
    <ol className="bb-road" aria-label="Cups">
      {CUPS.map((c) => {
        const won = progress.cup > c.n;
        const here = progress.cup === c.n;
        return (
          <li key={c.id} className={`bb-cup bb-cup--${c.id}${won ? ' bb-cup--won' : ''}${here ? ' bb-cup--here' : ''}`}>
            <span className="bb-cup__icon" aria-hidden="true">{won ? '🏆' : here ? '⚽' : '🔒'}</span>
            <span className="bb-cup__name">{c.name}</span>
            <span className="bb-cup__size">{c.size} v {c.size}</span>
            <span className="bb-cup__rounds" aria-label={won ? 'won' : here ? `${progress.round} of ${c.rounds} rounds won` : 'not yet'}>
              {Array.from({ length: c.rounds }, (_, i) => (
                <i key={i} className={won || (here && i < progress.round) ? 'on' : ''} />
              ))}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function QuickPicker({ progress, busy, onPlay, onBack }: {
  progress: PublicProgress; busy: boolean; onPlay: (size: 1 | 2 | 3, level: (typeof QUICK_LEVELS)[number]['id']) => void; onBack: () => void;
}) {
  const [size, setSize] = useState<1 | 2 | 3>(1);
  const open = QUICK_LEVELS.filter((l) => l.opensAtCup <= progress.cup);
  const [level, setLevel] = useState(open[open.length - 1]?.id ?? 'easy');
  return (
    <main className="bb-panel bb-panel--card">
      <h2>⚡ Quick match</h2>
      <p>Pick your team size and how good the computer players are. Wins give coins (not cup rounds).</p>
      <div className="bb-pick" role="group" aria-label="Team size">
        {([1, 2, 3] as const).map((n) => (
          <button key={n} type="button" className={`bb-chip${size === n ? ' bb-chip--on' : ''}`} aria-pressed={size === n} onClick={() => setSize(n)}>{n} v {n}</button>
        ))}
      </div>
      <div className="bb-pick" role="group" aria-label="Level">
        {QUICK_LEVELS.map((l) => {
          const ok = l.opensAtCup <= progress.cup;
          return (
            <button key={l.id} type="button" disabled={!ok} className={`bb-chip${level === l.id ? ' bb-chip--on' : ''}`} aria-pressed={level === l.id} onClick={() => setLevel(l.id)}
              title={ok ? undefined : `Opens when you reach the ${CUPS[l.opensAtCup - 1].name}`}>
              {ok ? '' : '🔒 '}{l.name}
            </button>
          );
        })}
      </div>
      <div className="bb-actions">
        <button type="button" className="bb-btn bb-btn--go" disabled={busy} onClick={() => onPlay(size, level)}>▶ Play</button>
        <button type="button" className="bb-btn" onClick={onBack}>Back</button>
      </div>
    </main>
  );
}

function Results({ result, loaded, busy, onNext, onHome, onGarage, error }: {
  result: { reply: FinishReply | null; score: [number, number] }; loaded: LoadReply; busy: boolean; onNext: () => void; onHome: () => void; onGarage: () => void; error: string | null;
}) {
  const { reply, score } = result;
  const r = reply?.result ?? (score[0] > score[1] ? 'win' : score[0] === score[1] ? 'draw' : 'loss');
  const cup = reply?.unlocks.cupWon ? CUPS[reply.unlocks.cupWon - 1] : null;
  const cheapest = GARAGE.filter((g) => !loaded.progress.owned.includes(g.id) && g.price <= loaded.progress.coins).sort((a, b) => a.price - b.price)[0];
  return (
    <main className="bb-panel bb-panel--card bb-results" aria-labelledby="bb-res-h">
      <h2 id="bb-res-h" className={`bb-res bb-res--${r}`}>{r === 'win' ? '🎉 You win!' : r === 'draw' ? '🤝 A draw!' : '💪 Good try!'}</h2>
      <p className="bb-score"><span className="bb-score__blue">{score[0]}</span> – <span className="bb-score__orange">{score[1]}</span></p>
      {cup && <p className="bb-cupwon">🏆 You won the {cup.name}!</p>}
      {reply ? (
        <ul className="bb-earned">
          <li>🪙 +{reply.coins} coins</li>
          <li>✅ {reply.right} right {reply.right === 1 ? 'answer' : 'answers'}</li>
          {reply.unlocks.roundWon && !cup && <li>⭐ On to the next round!</li>}
          {reply.unlocks.hattrick && <li>🎩 Hat-trick!</li>}
        </ul>
      ) : (
        <p className="bb-small">{error ?? 'This match couldn’t be saved, so it gave no coins.'}</p>
      )}
      {cheapest && <p className="bb-small">You can buy the {cheapest.name} in the Garage!</p>}
      <div className="bb-actions">
        {loaded.goesLeft !== 0 && <button type="button" className="bb-btn bb-btn--go" autoFocus disabled={busy} onClick={onNext}>▶ Next match</button>}
        <button type="button" className="bb-btn" onClick={onGarage}>🛠️ Garage</button>
        <button type="button" className="bb-btn" onClick={onHome}>Menu</button>
      </div>
    </main>
  );
}
