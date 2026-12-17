/**
 * Falcon Flight: the map, the Hangar, How to play, the flight and the results (docs/FALCON-PLAN.md). Everything sits in one
 * full-window layer (`.ff-window`) over the hub. The game only talks to the backend it is given: the school's server in the
 * hub (./backend.ts), the trial one in the preview (./trial.ts).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { useGameKeys, useSeenKinds } from '../../kit';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { waveOpen, waveRecord, type Progress } from '../../../shared/falcon/collection';
import { WAVES, waveByN, type Course } from '../../../shared/falcon/waves';
import type { FlightState } from '../../../shared/falcon/engine';
import { type FalconBackend, type FinishReply, type LoadReply, type StartReply } from './api';
import { Hangar } from './Hangar';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { MapScreen } from './MapScreen';
import { PlayScreen } from './PlayScreen';
import { ModeResults, ResultsScreen } from './ResultsScreen';
import type { ModeId } from '../../../shared/falcon/modes';
import { hintsSeenFrom } from './hints';
import { voiceLine } from './voiceLines';
import { VOICE_FOLDER } from './words';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './falcon.css';

type Screen = 'map' | 'hangar' | 'howto' | 'play' | 'results';
type Pub = LoadReply['progress'];

const GENTLE_KEY = 'falcon-gentle';
const readGentle = (): boolean => {
  try {
    return localStorage.getItem(GENTLE_KEY) === '1';
  } catch {
    return false;
  }
};

/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Falcon Flight). */
const seenFrom = (p: Pub): string[] => [
  ...(p.crates > 0 ? ['crate'] : []),
  ...(waveRecord(p as Progress, '4').clears > 0 ? ['boss'] : []),
  ...(p.bombsUsed > 0 ? ['bomb'] : []),
  ...(p.flights >= 2 ? ['shield'] : []),
  ...(p.flights > 0 ? ['hangar'] : []),
  ...hintsSeenFrom(p as Progress),
  ...(p.gear.guns > 1 || p.gear.shield > 1 || p.gear.wingmates > 0 || p.gear.owned.spread + p.gear.owned.homing + p.gear.owned.laser > 0 ? ['shop'] : []),
];

/** The wave "Take off" flies: the first open one not yet cleared, else the furthest open one. */
export function takeOffWave(p: Progress, today: string, unlimited: boolean, double: boolean): number {
  const fresh = WAVES.find((w) => waveRecord(p, w.id).clears === 0 && waveOpen(p, w.n, today, unlimited, double));
  if (fresh) return fresh.n;
  return [...WAVES].reverse().find((w) => waveOpen(p, w.n, today, unlimited, double))?.n ?? 1;
}

export function FalconGame({ backend, extra, onServer = false, autopilot }: {
  backend: FalconBackend;
  /** Preview only: flies the plane by itself (the rules' bot), and how fast. */
  autopilot?: { fly: (course: Course, s: FlightState) => { x: number; y: number; bomb: boolean }; speed: number } | null;
  /** The school's server is behind `backend`, so trophies and achievements can be won. */
  onServer?: boolean;
  /** The preview's own tools, under the map. */
  extra?: (h: { reload(): void }) => ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>('map');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons everywhere but the flight (whose keys are the plane's).
  useGameKeys(rootRef, screen !== 'play');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [gentle, setGentle] = useState(readGentle);
  const [run, setRun] = useState<StartReply | null>(null);
  const [wave, setWave] = useState(1);
  /** A Boss Rush or Endless Skies run (null: a wave). */
  const [mode, setMode] = useState<ModeId | null>(null);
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

  const begin = async (n: number, replayGuide = false, modeId: ModeId | null = null) => {
    setBusy(true);
    setError(null);
    try {
      const def = waveByN(n) ?? WAVES[0];
      const r = await backend.start(modeId ?? def.id, gentle || loaded?.gentle === true);
      const p = loaded?.progress as Progress | undefined;
      setMode(modeId);
      setGuide(!modeId && n === 1 && (replayGuide || (!!p && !p.guideDone && p.flights === 0 && waveRecord(p, def.id).clears === 0)));
      setRun(r);
      setReply(null);
      setLoaded((l) => (l && l.goesLeft !== null ? { ...l, goesLeft: Math.max(0, l.goesLeft - 1) } : l));
      setWave(n);
      setScreen('play');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : `Couldn’t start that ${modeId ? 'flight' : 'wave'}. Please try again.`);
      setScreen('map');
    }
    setBusy(false);
  };

  const guideDone = () => {
    backend.guideDone().then(setProgress, () => undefined);
  };

  if (failed) {
    return (
      <Window rootRef={rootRef}>
        <div className="ff-root ff-root--text">
          <p className="ff-error" role="alert">Falcon Flight couldn’t load.</p>
          <div className="ff-row"><button type="button" className="ff-btn ff-btn--play" data-key="enter" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return (
      <Window rootRef={rootRef}>
        <div className="ff-root ff-root--text"><p className="ff-loading" role="status"><span className="ff-loading__plane" aria-hidden="true">✈️</span>Warming up the engines…</p></div>
      </Window>
    );
  }
  if (!loaded.enabled) {
    return (
      <Window rootRef={rootRef}>
        <div className="ff-root ff-root--text">
          <p className="ff-error" role="status">Falcon Flight isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  const progress = loaded.progress as Progress;
  return (
    <Window rootRef={rootRef}>
      <div className="ff-root" data-screen={screen}>
        {screen === 'map' && (
          <>
            <MapScreen
              loaded={loaded} gentle={gentle} onGentle={chooseGentle} onPlay={(n) => void begin(n)} onMode={(id) => void begin(0, false, id)} busy={busy} error={error}
              onHangar={() => setScreen('hangar')} onHowTo={() => setScreen('howto')} voice={voice} talk={talk}
            />
            {extra?.({ reload })}
          </>
        )}
        {screen === 'hangar' && (
          <Hangar
            progress={loaded.progress} backend={backend} firstTime={progress.flights === 0} shopTip={progress.flights > 0 && progress.stars > 0}
            onProgress={setProgress} onBack={() => { setScreen('map'); reload(); }} mathsOn={loaded.maths} talk={talk}
            tipSeen={tips.has} markTip={tips.mark}
            takeOffLabel={`wave ${takeOffWave(progress, loaded.today, loaded.unlimited, loaded.double === true)}`}
            onTakeOff={() => void begin(takeOffWave(progress, loaded.today, loaded.unlimited, loaded.double === true))}
          />
        )}
        {screen === 'howto' && <HowToPlay onBack={() => setScreen('map')} onReplayGuide={() => void begin(1, true)} busy={busy} talk={talk} />}
        {screen === 'play' && run && (
          <PlayScreen
            key={run.seed}
            backend={backend}
            start={run}
            guide={guide}
            talk={talk}
            seen={tips.has}
            markSeen={tips.mark}
            onGuideDone={guideDone}
            autopilot={autopilot?.fly}
            speed={autopilot?.speed}
            onLeave={() => {
              setRun(null);
              setScreen('map');
              reload();
            }}
            onFinished={(r) => {
              setReply({ reply: r });
              if (r) setLoaded((l) => (l ? { ...l, progress: r.progress } : l));
              setScreen('results');
            }}
          />
        )}
        {screen === 'results' && reply && run && mode && (
          <ModeResults
            reply={reply.reply} mode={mode} gentle={run.gentle} maths={run.maths} talk={talk}
            onAgain={() => void begin(0, false, mode)} onHangar={() => setScreen('hangar')} onMap={() => { setScreen('map'); reload(); }}
          />
        )}
        {screen === 'results' && reply && run && !mode && (
          <ResultsScreen
            reply={reply.reply} wave={wave} gentle={run.gentle} maths={run.maths} today={loaded.today} unlimited={loaded.unlimited} double={loaded.double === true} talk={talk}
            onNext={(n) => void begin(n)} onAgain={() => void begin(wave)} onHangar={() => setScreen('hangar')} onMap={() => { setScreen('map'); reload(); }}
          />
        )}
        <TrophyWonLine games={['falcon']} watch={reply?.reply ?? null} off={!onServer} />
        <AchievementPop games={['falcon']} watch={reply?.reply ?? null} off={!onServer} />
      </div>
    </Window>
  );
}

/** Falcon Flight covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }: { children: ReactNode; rootRef?: Ref<HTMLDivElement> }) {
  return <div className="ff-window" ref={rootRef}>{children}</div>;
}
