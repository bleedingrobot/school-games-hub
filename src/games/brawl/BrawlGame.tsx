/**
 * Bolt Brawlers: the ladder, the Garage, How to play, the fight and the results (docs/BRAWL-PLAN.md). Everything sits in one
 * full-window layer (`.bb-window`) over the hub. The game only talks to the backend it is given: the school's server in the hub
 * (./backend.ts), the trial one in the preview (./trial.ts).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { useGameKeys, useSeenKinds } from '../../kit';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { rivalOpen, rivalRecord, type Progress } from '../../../shared/brawl/collection';
import { RIVALS } from '../../../shared/brawl/rivals';
import type { BrawlBackend, FinishReply, LoadReply, StartReply } from './api';
import { FightScreen } from './FightScreen';
import { Garage } from './Garage';
import { hintsSeenFrom } from './hints';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { Ladder } from './Ladder';
import { ResultsScreen } from './ResultsScreen';
import { voiceLine } from './voiceLines';
import { VOICE_FOLDER } from './words';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './brawl.css';

type Screen = 'ladder' | 'garage' | 'howto' | 'play' | 'results';
type Pub = LoadReply['progress'];

const GENTLE_KEY = 'brawl-gentle';
const readGentle = (): boolean => {
  try {
    return localStorage.getItem(GENTLE_KEY) === '1';
  } catch {
    return false;
  }
};

/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Bolt Brawlers). */
const seenFrom = (p: Pub): string[] => hintsSeenFrom(p as Progress);

/** The rival "Fight!" starts: the first open one not yet beaten, else the furthest open one. */
export function fightRival(p: Progress, today: string, unlimited: boolean, double: boolean): number {
  const fresh = RIVALS.find((r) => rivalRecord(p, r.id).wins === 0 && rivalOpen(p, r.n, today, unlimited, double));
  if (fresh) return fresh.n;
  return [...RIVALS].reverse().find((r) => rivalOpen(p, r.n, today, unlimited, double))?.n ?? 1;
}

export function BrawlGame({ backend, extra, onServer = false, autopilot, speed = 1 }: {
  backend: BrawlBackend;
  /** Preview only: the rules' bot fights by itself, and how fast. */
  autopilot?: boolean;
  speed?: number;
  /** The school's server is behind `backend`, so trophies and achievements can be won. */
  onServer?: boolean;
  /** The preview's own tools, under the ladder. */
  extra?: (h: { reload(): void }) => ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>('ladder');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons everywhere but the fight (whose keys are the robot's).
  useGameKeys(rootRef, screen !== 'play');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [gentle, setGentle] = useState(readGentle);
  const [run, setRun] = useState<StartReply | null>(null);
  const [rival, setRival] = useState(1);
  const [guide, setGuide] = useState(false);
  const [reply, setReply] = useState<{ reply: FinishReply | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const voice = useReadAloud({ defaultOn: true });
  const talk = useCallback((text: string) => {
    const line = voiceLine(text);
    if (voice.on && line) speak(line, VOICE_FOLDER);
  }, [voice.on]);
  useEffect(() => stopSpeaking, []);

  const reload = useCallback(() => {
    setFailed(false);
    backend.load().then(setLoaded, () => setFailed(true));
  }, [backend]);
  useEffect(reload, [reload]);

  const initialSeen = useMemo(() => (loaded ? seenFrom(loaded.progress) : []), [loaded === null]);
  const tips = useSeenKinds(initialSeen, () => Promise.resolve());

  const setProgress = (progress: Pub) => setLoaded((l) => (l ? { ...l, progress } : l));

  const chooseGentle = (on: boolean) => {
    setGentle(on);
    try {
      localStorage.setItem(GENTLE_KEY, on ? '1' : '0');
    } catch {
      // Not remembered on this computer; that's fine.
    }
  };

  const begin = async (n: number, replayGuide = false, champion = false) => {
    setBusy(true);
    setError(null);
    try {
      const def = RIVALS.find((r) => r.n === n) ?? RIVALS[0];
      const r = await backend.start(def.id, gentle || loaded?.gentle === true, champion);
      const p = loaded?.progress as Progress | undefined;
      setGuide(n === 1 && !champion && (replayGuide || (!!p && !p.guideDone && p.fights === 0 && rivalRecord(p, def.id).wins === 0)));
      setRun(r);
      setReply(null);
      setLoaded((l) => (l && l.goesLeft !== null ? { ...l, goesLeft: Math.max(0, l.goesLeft - 1) } : l));
      setRival(n);
      setScreen('play');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Couldn’t start that fight. Please try again.');
      setScreen('ladder');
    }
    setBusy(false);
  };

  const guideDone = () => {
    backend.guideDone().then(setProgress, () => undefined);
  };

  if (failed) {
    return (
      <Window rootRef={rootRef}>
        <div className="bb-root bb-root--text">
          <p className="bb-error" role="alert">Bolt Brawlers couldn’t load.</p>
          <div className="bb-row"><button type="button" className="bb-btn bb-btn--play" data-key="enter" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return (
      <Window rootRef={rootRef}>
        <div className="bb-root bb-root--text"><p className="bb-loading" role="status"><span className="bb-loading__bolt" aria-hidden="true">🔩</span>Warming up the Garage…</p></div>
      </Window>
    );
  }
  if (!loaded.enabled) {
    return (
      <Window rootRef={rootRef}>
        <div className="bb-root bb-root--text">
          <p className="bb-error" role="status">Bolt Brawlers isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  const progress = loaded.progress as Progress;
  const double = loaded.double === true;
  const toLadder = () => {
    setScreen('ladder');
    reload();
  };
  return (
    <Window rootRef={rootRef}>
      <div className="bb-root" data-screen={screen}>
        {screen === 'ladder' && (
          <>
            <Ladder
              loaded={loaded} gentle={gentle} onGentle={chooseGentle} onPlay={(n, champion) => void begin(n, false, champion === true)} busy={busy} error={error}
              onGarage={() => setScreen('garage')} onHowTo={() => setScreen('howto')} voice={voice} talk={talk}
            />
            {extra?.({ reload })}
          </>
        )}
        {screen === 'garage' && (
          <Garage
            progress={loaded.progress} backend={backend} firstTime={progress.fights === 0} shopTip={progress.fights > 0 && progress.bolts > 0}
            unlimited={loaded.unlimited} onProgress={setProgress} onBack={toLadder} mathsOn={loaded.maths} talk={talk}
            tipSeen={tips.has} markTip={tips.mark}
            fightLabel={`rival ${fightRival(progress, loaded.today, loaded.unlimited, double)}`}
            onFight={() => void begin(fightRival(progress, loaded.today, loaded.unlimited, double))}
          />
        )}
        {screen === 'howto' && <HowToPlay onBack={() => setScreen('ladder')} onReplayGuide={() => void begin(1, true)} busy={busy} talk={talk} />}
        {screen === 'play' && run && (
          <FightScreen
            key={run.seed}
            backend={backend}
            start={run}
            guide={guide}
            talk={talk}
            seen={tips.has}
            markSeen={tips.mark}
            onGuideDone={guideDone}
            autopilot={autopilot}
            speed={speed}
            onLeave={() => {
              setRun(null);
              toLadder();
            }}
            onFinished={(r) => {
              setReply({ reply: r });
              if (r) setLoaded((l) => (l ? { ...l, progress: r.progress } : l));
              setScreen('results');
            }}
          />
        )}
        {screen === 'results' && reply && run && (
          <ResultsScreen
            reply={reply.reply} rival={rival} gentle={run.gentle} maths={run.maths} today={loaded.today} unlimited={loaded.unlimited} double={double} talk={talk}
            champion={run.champion === true}
            onNext={(n) => void begin(n, false, run.champion === true)} onAgain={() => void begin(rival, false, run.champion === true)} onGarage={() => setScreen('garage')} onLadder={toLadder}
          />
        )}
        <TrophyWonLine games={['brawl']} watch={reply?.reply ?? null} off={!onServer} />
        <AchievementPop games={['brawl']} watch={reply?.reply ?? null} off={!onServer} />
      </div>
    </Window>
  );
}

/** Bolt Brawlers covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }: { children: ReactNode; rootRef?: Ref<HTMLDivElement> }) {
  return <div className="bb-window" ref={rootRef}>{children}</div>;
}
