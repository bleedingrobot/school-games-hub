/**
 * Cinderwatch in the hub (docs/CINDERWATCH-PLAN.md): the land map, a battle, and the results. The 3D battle is the original
 * Cinderwatch (MIT, by kevintngo), built into public/cinderwatch/ by scripts/cinderwatch-engine.mjs and shown in a full-window
 * frame. The frame asks this page for a question before every build or upgrade (a `cw: 'ask'` message); this page asks the
 * server's question for that slot with the shared QuestionModal and tells the frame whether to build. The server marks every
 * answer and checks the finished battle.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { LANDS, MAX_FLAMES, WAVES_PER_BATTLE, type Land } from '../../../shared/cinderwatch/config';
import { furthestOpen, landOpen, landsWon, opensTomorrow, type Progress } from '../../../shared/cinderwatch/progress';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { artUrl, LAND_COLOURS } from './art';
import { cinderwatchServer, CinderwatchError, type FinishReply, type LoadReply, type StartReply } from './backend';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { GUIDE, landLine, RESULT_LINES, SHORT, VOICE_FOLDER } from './words';
import './cinderwatch.css';

type Server = typeof cinderwatchServer;

/** A question the frame is waiting on. */
interface Asking {
  id: number;
  what: 'build' | 'upgrade';
  name: string;
  slot: number;
}

interface EndMsg {
  won: boolean;
  waves: number;
  lives: number;
  slain: number;
}

type GuideStep = keyof typeof GUIDE | null;

const factText = (parts: readonly string[], answer: number): string => {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
};

// `tips=1`: this page shows its own tip card, so the battle leaves out its title banner (the two sat on top of each other).
const engineUrl = (battle: StartReply, land: Land) =>
  `${import.meta.env.BASE_URL}cinderwatch/index.html#seed=${Number(battle.seed.slice(-6)) || 1}&biome=${land.key}&level=${land.level}${battle.firstBattle ? '&tips=1' : ''}`;

export function CinderwatchGame({ server = cinderwatchServer }: { server?: Server }) {
  const [load, setLoad] = useState<LoadReply | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [howTo, setHowTo] = useState(false);
  const [battle, setBattle] = useState<{ start: StartReply; land: Land } | null>(null);
  const [starting, setStarting] = useState(false);

  const refresh = useCallback(() => {
    setError(null);
    server.load().then(setLoad, (e) => setError(e instanceof Error ? e.message : 'Cinderwatch couldn’t be reached.'));
  }, [server]);
  useEffect(refresh, [refresh]);

  const startLand = async (land: Land) => {
    setStarting(true);
    setError(null);
    try {
      setBattle({ start: await server.start(land.n), land });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That didn’t work. Try again.');
    } finally {
      setStarting(false);
    }
  };

  if (battle) {
    return (
      <Battle
        key={battle.start.seed}
        server={server}
        start={battle.start}
        land={battle.land}
        onMap={(progress) => {
          setBattle(null);
          if (progress) setLoad((l) => (l ? { ...l, progress } : l));
          refresh();
        }}
        onAgain={(land) => {
          setBattle(null);
          void startLand(land);
        }}
      />
    );
  }

  return (
    <div className="cw-window">
      <MapScreen load={load} error={error} starting={starting} onPlay={startLand} onHowTo={() => setHowTo(true)} onRetry={refresh} />
      {howTo && <HowToPlay onClose={() => setHowTo(false)} />}
    </div>
  );
}

function MapScreen({ load, error, starting, onPlay, onHowTo, onRetry }: {
  load: LoadReply | null; error: string | null; starting: boolean; onPlay: (land: Land) => void; onHowTo: () => void; onRetry: () => void;
}) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => head.current?.focus(), []);
  const back = artUrl('map');
  const p = load?.progress;
  // With 20 lands, bring the newest open one into view.
  const furthest = p && load ? furthestOpen(p, load.today, load.unlimited, load.double) : 1;
  useEffect(() => {
    if (furthest > 3) document.getElementById(`cw-land-${furthest}`)?.scrollIntoView({ block: 'center' });
  }, [furthest]);
  return (
    <div className="cw-map" style={back ? { backgroundImage: `url(${back})` } : undefined}>
      <header className="cw-map__top">
        <h1 ref={head} tabIndex={-1} className="cw-title">Cinderwatch</h1>
        <HubButtons />
      </header>
      {error && (
        <p className="cw-error" role="alert">
          {error} <button type="button" className="cw-btn cw-btn--small" onClick={onRetry}>Try again</button>
        </p>
      )}
      {load && !load.enabled && <p className="cw-error">Cinderwatch isn’t switched on for your class yet.</p>}
      {load && p && (
        <>
          <p className="cw-next">
            <span>{load.nextStep}</span>
            <button type="button" className="cw-btn cw-btn--small cw-btn--ghost" onClick={() => speak(load.nextStep, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
          </p>
          <ol className="cw-lands" aria-label={SHORT.pick}>
            {LANDS.map((land) => (
              <LandCard key={land.n} land={land} progress={p} today={load.today} unlimited={load.unlimited} double={load.double} disabled={starting || !load.enabled} onPlay={() => onPlay(land)} />
            ))}
          </ol>
          <div className="cw-map__foot">
            <button type="button" className="cw-btn cw-btn--ghost" onClick={onHowTo}>How to play</button>
            <span className="cw-stats">
              {landsWon(p)} of {LANDS.length} lands won · {p.battles} battles · {p.slain} monsters stopped
              {load.pointBattlesLeft === 0 ? ' · no more points today' : ''}
            </span>
          </div>
        </>
      )}
      {!load && !error && <p className="cw-next">Lighting the beacon…</p>}
    </div>
  );
}

function LandCard({ land, progress, today, unlimited, double, disabled, onPlay }: {
  land: Land; progress: Progress; today: string; unlimited: boolean; double: boolean; disabled: boolean; onPlay: () => void;
}) {
  const open = landOpen(progress, land.n, today, unlimited, double);
  const soon = !open && opensTomorrow(progress, land.n, today, unlimited, double);
  const rec = progress.lands[String(land.n)];
  const pic = artUrl(`land-${land.key}`);
  const [a, b] = LAND_COLOURS[land.key];
  return (
    <li id={`cw-land-${land.n}`} className={`cw-land${open ? '' : ' cw-land--locked'}`}>
      <div className="cw-land__pic" style={{ backgroundImage: pic ? `url(${pic})` : `linear-gradient(160deg, ${a}, ${b})` }} aria-hidden="true" />
      <div className="cw-land__body">
        <h2>{land.n}. {land.name}</h2>
        <p>{land.blurb}</p>
        <p className="cw-land__rec">
          {rec?.wins ? `Won ✓ · best: ${rec.bestFlames} of ${MAX_FLAMES} flames left` : rec ? `Best: ${rec.best} of ${WAVES_PER_BATTLE} waves` : open ? `Boss: ${land.boss}` : soon ? SHORT.tomorrow : SHORT.locked}
        </p>
        <span className="cw-land__btns">
          <button type="button" className="cw-btn cw-btn--play" disabled={!open || disabled} onClick={onPlay}>
            {open ? (rec?.wins ? 'Play again' : 'Play') : '🔒 Locked'}
          </button>
          <button type="button" className="cw-btn cw-btn--small cw-btn--ghost" onClick={() => speak(landLine(land.n), VOICE_FOLDER)} aria-label={`Hear about ${land.name}`}>🔈</button>
        </span>
      </div>
    </li>
  );
}

function Battle({ server, start, land, onMap, onAgain }: {
  server: Server; start: StartReply; land: Land; onMap: (progress?: Progress) => void; onAgain: (land: Land) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const slot = useRef(0);
  const ended = useRef(false);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [end, setEnd] = useState<{ msg: EndMsg; reply: FinishReply | null | 'saving' } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [guide, setGuide] = useState<GuideStep>(start.firstBattle ? 'flag' : null);
  const guideOn = useRef(start.firstBattle);
  const seenUpgradeTip = useRef(false);
  const { soundOn } = useSound();

  const post = useCallback((msg: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  const say = useCallback((step: GuideStep) => {
    if (!guideOn.current) return;
    setGuide(step);
    if (step) speak(GUIDE[step], VOICE_FOLDER);
  }, []);

  useEffect(() => {
    post({ cw: 'mute', on: !soundOn });
  }, [soundOn, post]);

  // Leaving the page stops Bella mid-line.
  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as Record<string, unknown> | null;
      if (!d || typeof d.cw !== 'string') return;
      if (d.cw === 'ready') {
        post({ cw: 'mute', on: !soundOn });
        // The keys (1 to 4, Space) go to the game from the start, not only after the first question.
        frame.current?.focus();
        if (guideOn.current) say('flag');
      } else if (d.cw === 'ask' && typeof d.id === 'number') {
        const n = slot.current;
        if (n >= start.questions.length) {
          // Every kept question is used: builds are free for the rest of this battle.
          post({ cw: 'answer', id: d.id, ok: true });
          return;
        }
        slot.current = n + 1;
        frame.current?.blur();
        window.focus();
        setAsking({ id: d.id, what: d.what === 'upgrade' ? 'upgrade' : 'build', name: typeof d.name === 'string' ? d.name : 'tower', slot: n });
        if (guideOn.current) say('answer');
      } else if (d.cw === 'wave' && typeof d.k === 'number') {
        if (d.k === 2 && !seenUpgradeTip.current) {
          seenUpgradeTip.current = true;
          say('upgrade');
        }
        if (d.k === WAVES_PER_BATTLE) say('boss');
      } else if (d.cw === 'end' && !ended.current) {
        ended.current = true;
        const msg: EndMsg = { won: d.won === true, waves: Number(d.waves) || 0, lives: Number(d.lives) || 0, slain: Number(d.slain) || 0 };
        setGuide(null);
        setEnd({ msg, reply: 'saving' });
        speak(msg.won ? RESULT_LINES.won : RESULT_LINES.lost, VOICE_FOLDER);
        const finish = {
          won: msg.won,
          waves: msg.won ? WAVES_PER_BATTLE : Math.min(WAVES_PER_BATTLE - 1, Math.max(0, Math.floor(msg.waves))),
          flames: msg.won ? Math.min(MAX_FLAMES, Math.max(1, Math.floor(msg.lives))) : 0,
          slain: Math.max(0, Math.floor(msg.slain)),
        };
        server.finish(start.seed, finish).then(
          (reply) => setEnd({ msg, reply }),
          () => setEnd({ msg, reply: null }),
        );
      } else if (d.cw === 'leave') {
        post({ cw: 'pause', on: true });
        setLeaving(true);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post, say, server, soundOn, start]);

  const reply = end && end.reply !== 'saving' ? end.reply : null;
  const nextLand = reply?.opened ? LANDS[reply.opened - 1] : undefined;

  return (
    <div className="cw-window cw-window--battle">
      <iframe
        ref={frame}
        className="cw-frame"
        title={`Cinderwatch battle in ${land.name}`}
        src={engineUrl(start, land)}
        allow="autoplay"
      />
      <TurnPhoneCard want="landscape" game="cinderwatch" />
      {guide && !asking && !end && (
        <div className="cw-guide" role="status">
          <span>{GUIDE[guide]}</span>
          <button type="button" className="cw-btn cw-btn--small cw-btn--ghost" onClick={() => { guideOn.current = false; setGuide(null); void server.guideDone().catch(() => {}); }}>
            Hide tips
          </button>
        </div>
      )}
      {asking && (
        <QuestionModal
          question={{ id: asking.slot, ...pick(start.questions[asking.slot]) }}
          title={asking.what === 'upgrade' ? `${SHORT.askUp}: ${asking.name}` : `${SHORT.ask}: ${asking.name}`}
          note={SHORT.noteBuild}
          spot="cinderwatch"
          onClose={() => {
            post({ cw: 'answer', id: asking.id, ok: false });
            setAsking(null);
          }}
          closeLabel="Not now"
          onSubmit={async (value, ms): Promise<MarkedAnswer> => {
            try {
              const r = await server.answer(start.seed, asking.slot, value, ms);
              return {
                correct: r.correct, fact: factText(start.questions[asking.slot].parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
                ...(r.correct ? { reward: asking.what === 'upgrade' ? SHORT.rightUp : SHORT.right } : {}),
              };
            } catch (e) {
              // Couldn't reach the server: no tower this time, nothing lost.
              return { correct: false, fact: e instanceof CinderwatchError ? e.message : '', boxBefore: 0, boxAfter: 0 };
            }
          }}
          onDone={(res) => {
            post({ cw: 'answer', id: asking.id, ok: res.correct });
            setAsking(null);
            frame.current?.focus();
            say(res.correct ? 'built' : 'wrong');
          }}
        />
      )}
      {leaving && (
        <div className="cw-sheet" role="dialog" aria-modal="true" aria-labelledby="cw-leave">
          <div className="cw-sheet__box cw-sheet__box--small">
            <h2 id="cw-leave">Leave this battle?</h2>
            <p>It won’t be saved, so it earns no points.</p>
            <span className="cw-row">
              <button type="button" className="cw-btn cw-btn--play" onClick={() => { setLeaving(false); post({ cw: 'pause', on: false }); }}>Keep playing</button>
              <button type="button" className="cw-btn cw-btn--ghost" onClick={() => onMap()}>Back to the map</button>
            </span>
          </div>
        </div>
      )}
      {end && (
        <div className="cw-results" role="dialog" aria-modal="true" aria-labelledby="cw-results-title">
          <div className="cw-results__box">
            <h2 id="cw-results-title">{end.msg.won ? RESULT_LINES.won : RESULT_LINES.lost}</h2>
            <ul className="cw-results__list">
              <li>🌊 {end.msg.won ? WAVES_PER_BATTLE : Math.min(WAVES_PER_BATTLE - 1, end.msg.waves)} of {WAVES_PER_BATTLE} waves</li>
              {end.msg.won && <li>🔥 {end.msg.lives} of {MAX_FLAMES} flames left</li>}
              <li>⚔️ {end.msg.slain} monsters stopped</li>
              {reply && <li>🏰 {reply.right} towers built or upgraded</li>}
              {reply && reply.points > 0 && <li>⭐ +{reply.points} points</li>}
            </ul>
            {end.reply === 'saving' && <p>Saving…</p>}
            {end.reply === null && <p>{RESULT_LINES.notSaved}</p>}
            {!end.msg.won && <p>{RESULT_LINES.lostCheer}</p>}
            {reply?.opened && nextLand && <p className="cw-results__new">{reply.nextOpen ? RESULT_LINES.openNow : RESULT_LINES.firstWin} {nextLand.name}</p>}
            {reply?.firstWin && !reply.opened && <p className="cw-results__new">{RESULT_LINES.allLands}</p>}
            <TrophyWonLine games={['cinderwatch']} watch={reply} />
            <AchievementPop games={['cinderwatch']} watch={reply} />
            <span className="cw-row">
              {/* One new land a day: "On to" only when the next land is open today (Unlimited today, Double Turns Day). */}
              {nextLand && reply?.nextOpen && <button type="button" className="cw-btn cw-btn--play" onClick={() => onAgain(nextLand)}>On to {nextLand.name}</button>}
              <button type="button" className={nextLand && reply?.nextOpen ? 'cw-btn cw-btn--ghost' : 'cw-btn cw-btn--play'} disabled={end.reply === 'saving'} onClick={() => onAgain(land)}>
                Play {land.name} again
              </button>
              <button type="button" className="cw-btn cw-btn--ghost" disabled={end.reply === 'saving'} onClick={() => onMap(reply?.progress)}>Map</button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/** What the question box shows (the server keeps the answer). */
function pick(q: StartReply['questions'][number]) {
  return { parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure };
}
