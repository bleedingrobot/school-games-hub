/**
 * Neon Jump: the map, the Workshop, How to play, the run and the results (docs/NEONJUMP-PLAN.md). Everything sits in one
 * full-window layer (`.nj-window`) over the hub. The game only talks to the backend it is given: the school's server in
 * the hub, the trial one in the preview.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { useGameKeys, useSeenKinds } from '../../kit';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { levelRecord, type LookSlot, type Progress } from '../../../shared/neonjump/collection';
import { levelByN, LEVELS } from '../../../shared/neonjump/levels';
import { NeonJumpError, type FinishReply, type LoadReply, type NeonJumpBackend, type StartReply } from './backend';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { MapScreen } from './MapScreen';
import { PlayScreen } from './PlayScreen';
import { ResultsScreen } from './ResultsScreen';
import { Workshop } from './Workshop';
import { voiceLine } from './voiceLines';
import { VOICE_FOLDER } from './words';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './neonjump.css';

type Screen = 'map' | 'workshop' | 'howto' | 'play' | 'results';

const GENTLE_KEY = 'neonjump-gentle';
const readGentle = (): boolean => {
  try {
    return localStorage.getItem(GENTLE_KEY) === '1';
  } catch {
    return false;
  }
};

/**
 * Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Neon Jump):
 * finishing level 2 means drones were met, level 3 the doors, level 5 a boss.
 */
const seenFrom = (p: Progress): string[] => [
  ...(levelRecord(p, '2').finishes > 0 ? ['drone'] : []),
  ...(levelRecord(p, '3').finishes > 0 ? ['door'] : []),
  ...(levelRecord(p, '5').finishes > 0 ? ['boss'] : []),
];

export function NeonJumpGame({ backend, extra, onServer = false, autoplay }: {
  backend: NeonJumpBackend;
  /** Preview only: a run's inputs to play by themselves for a level (the bot), and how fast. */
  autoplay?: (level: string, gentle: boolean) => { masks: readonly number[]; speed: number } | null;
  /** The school's server is behind `backend`, so trophies and achievements can be won. */
  onServer?: boolean;
  /** The preview's own tools, under the map. */
  extra?: (h: { reload(): void }) => ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>('map');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons everywhere but the run (whose keys are the robot's).
  useGameKeys(rootRef, screen !== 'play');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [gentle, setGentle] = useState(readGentle);
  const [run, setRun] = useState<StartReply | null>(null);
  const [level, setLevel] = useState(1);
  const [guide, setGuide] = useState(false);
  const [firstTime, setFirstTime] = useState(false);
  const [reply, setReply] = useState<{ reply: FinishReply | null; doorRight: Array<boolean | null> } | null>(null);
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

  const setProgress = (progress: Progress) => setLoaded((l) => (l ? { ...l, progress } : l));

  const chooseGentle = (on: boolean) => {
    setGentle(on);
    try {
      localStorage.setItem(GENTLE_KEY, on ? '1' : '0');
    } catch {
      // Not remembered on this computer; that's fine.
    }
  };

  const begin = async (n: number, replayGuide = false) => {
    setBusy(true);
    setError(null);
    try {
      const def = levelByN(n) ?? LEVELS[0];
      const r = await backend.start(def.id, gentle);
      const p = loaded?.progress;
      const finishes = p ? levelRecord(p, def.id).finishes : 0;
      setGuide(n === 1 && (replayGuide || (!p?.guideDone && finishes === 0)));
      setFirstTime(finishes === 0);
      setRun(r);
      setLoaded((l) => (l && l.goesLeft !== null ? { ...l, goesLeft: Math.max(0, l.goesLeft - 1) } : l));
      setLevel(n);
      setScreen('play');
    } catch (e) {
      setError(e instanceof NeonJumpError ? e.message : 'Couldn’t start that level. Please try again.');
      setScreen('map');
    }
    setBusy(false);
  };

  const guideDone = () => {
    backend.guideDone().then(setProgress, () => undefined);
  };

  const workshop = async (act: () => Promise<Progress>): Promise<string | null> => {
    try {
      setProgress(await act());
      return null;
    } catch (e) {
      return e instanceof NeonJumpError ? e.message : 'That didn’t work. Please try again.';
    }
  };

  if (failed) {
    return (
      <Window rootRef={rootRef}>
        <div className="nj-root nj-root--text">
          <p className="nj-error" role="alert">Neon Jump couldn’t load.</p>
          <div className="nj-row"><button type="button" className="nj-btn nj-btn--play" data-key="enter" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return (
      <Window rootRef={rootRef}>
        <div className="nj-root nj-root--text"><p className="nj-loading" role="status"><span className="nj-loading__bot" aria-hidden="true" />Powering up Neon Jump…</p></div>
      </Window>
    );
  }
  if (!loaded.enabled) {
    return (
      <Window rootRef={rootRef}>
        <div className="nj-root nj-root--text">
          <p className="nj-error" role="status">Neon Jump isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  return (
    <Window rootRef={rootRef}>
      <div className="nj-root" data-screen={screen}>
        {screen === 'map' && (
          <>
            <MapScreen
              loaded={loaded} gentle={gentle} onGentle={chooseGentle} onPlay={(n) => void begin(n)} busy={busy} error={error}
              onWorkshop={() => setScreen('workshop')} onHowTo={() => setScreen('howto')} voice={voice} talk={talk}
            />
            {extra?.({ reload })}
          </>
        )}
        {screen === 'workshop' && (
          <Workshop
            progress={loaded.progress} onBack={() => setScreen('map')}
            onBuy={(id) => workshop(() => backend.buy(id))} onWear={(slot: LookSlot, id: string | null) => workshop(() => backend.wear(slot, id))}
          />
        )}
        {screen === 'howto' && <HowToPlay onBack={() => setScreen('map')} onReplayGuide={() => void begin(1, true)} busy={busy} talk={talk} />}
        {screen === 'play' && run && (
          <PlayScreen
            key={run.seed}
            backend={backend}
            start={run}
            progress={loaded.progress}
            guide={guide}
            firstTime={firstTime}
            talk={talk}
            seen={tips.has}
            markSeen={tips.mark}
            onGuideDone={guideDone}
            autoplay={autoplay?.(run.level, run.gentle)?.masks}
            speed={autoplay?.(run.level, run.gentle)?.speed}
            onLeave={() => {
              setRun(null);
              setScreen('map');
              reload();
            }}
            onFinished={(r, doorRight) => {
              setReply({ reply: r, doorRight });
              if (r) setLoaded((l) => (l ? { ...l, progress: r.progress } : l));
              setScreen('results');
            }}
          />
        )}
        {screen === 'results' && reply && run && (
          <ResultsScreen
            reply={reply.reply} level={level} gentle={run.gentle} maths={run.maths} today={loaded.today} unlimited={loaded.unlimited} double={loaded.double === true} talk={talk}
            onNext={(n) => void begin(n)} onAgain={() => void begin(level)} onMap={() => { setScreen('map'); reload(); }}
          />
        )}
        <TrophyWonLine games={['neonjump']} watch={reply?.reply ?? null} off={!onServer} />
        <AchievementPop games={['neonjump']} watch={reply?.reply ?? null} off={!onServer} />
      </div>
    </Window>
  );
}

/** Neon Jump covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }: { children: ReactNode; rootRef?: Ref<HTMLDivElement> }) {
  return <div className="nj-window" ref={rootRef}>{children}</div>;
}
