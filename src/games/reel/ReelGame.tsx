/**
 * Reel Bay: the dock, the tackle shed, the fish log, How to play, a trip and the fish stand (docs/REEL-PLAN.md). Everything sits
 * in one full-window layer (`.rb-window`) over the hub. The game only talks to the backend it is given: the school's server in
 * the hub (./backend.ts), the trial one in the preview (./trial.ts).
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { useGameKeys, useSeenKinds } from '../../kit';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import type { SpotId, Time } from '../../../shared/reel/config';
import type { BaitId } from '../../../shared/reel/fish';
import { type FinishReply, type LoadReply, type PublicProgress, type ReelBackend, type StartReply } from './api';
import { CrabTeam } from './CrabTeam';
import { Dock } from './Dock';
import { FishingScreen } from './FishingScreen';
import { FishLog } from './FishLog';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { ResultsScreen } from './ResultsScreen';
import { TackleShed } from './TackleShed';
import { voiceLine } from './voiceLines';
import { GUS, VOICE_FOLDER } from './words';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './reel.css';

type Screen = 'dock' | 'shed' | 'log' | 'howto' | 'fish' | 'stand' | 'crabs';

/** Which first-time tips a pupil has had, from what they have done (the server keeps no separate list for Reel Bay). */
const seenFrom = (p: PublicProgress): string[] => [
  ...(p.trips > 0 ? ['dock'] : []),
  ...(Object.values(p.gear).some((n) => n > 0) ? ['shed'] : []),
  ...(p.trips >= 2 ? ['surge', 'slack', 'snap', 'escape'] : []),
  ...(p.night > 0 ? ['night'] : []),
];

export function ReelGame({ backend, extra, onServer = false, autopilot = false }: {
  backend: ReelBackend;
  /** Preview only: the rules' bot casts and reels by itself. */
  autopilot?: boolean;
  /** The school's server is behind `backend`, so trophies and achievements can be won. */
  onServer?: boolean;
  /** The preview's own tools, under the dock. */
  extra?: (h: { reload(): void }) => ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>('dock');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons everywhere but a trip (whose keys are the rod's).
  useGameKeys(rootRef, screen !== 'fish');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [run, setRun] = useState<StartReply | null>(null);
  const [guide, setGuide] = useState(false);
  const [reply, setReply] = useState<{ reply: FinishReply | null } | null>(null);
  /** The last crab race marked (trophies and achievements are looked for after it). */
  const [raced, setRaced] = useState<object | null>(null);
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

  const setProgress = (progress: PublicProgress) => setLoaded((l) => (l ? { ...l, progress } : l));

  const begin = async (spot: SpotId, time: Time, replayGuide = false, bait?: BaitId) => {
    setBusy(true);
    setError(null);
    try {
      const r = await backend.start(spot, time, bait);
      const p = loaded?.progress;
      setGuide(replayGuide || (r.firstTrip && !!p && !p.guideDone));
      setRun(r);
      setReply(null);
      setRaced(null);
      setScreen('fish');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Couldn’t start that trip. Please try again.');
      setScreen('dock');
    }
    setBusy(false);
  };

  const guideDone = () => {
    backend.guideDone().then(setProgress, () => undefined);
  };

  const toDock = () => {
    setScreen('dock');
    reload();
  };

  if (failed) {
    return (
      <Window rootRef={rootRef}>
        <div className="rb-root rb-root--text">
          <p className="rb-error" role="alert">Reel Bay couldn’t load.</p>
          <div className="rb-row"><button type="button" className="rb-btn rb-btn--play" data-key="enter" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return (
      <Window rootRef={rootRef}>
        <div className="rb-root rb-root--text"><p className="rb-loading" role="status"><span className="rb-loading__float" aria-hidden="true">🎣</span>Getting the rods ready…</p></div>
      </Window>
    );
  }
  if (!loaded.enabled) {
    return (
      <Window rootRef={rootRef}>
        <div className="rb-root rb-root--text">
          <p className="rb-error" role="status">Reel Bay isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  const progress = loaded.progress;
  return (
    <Window rootRef={rootRef}>
      <div className="rb-root" data-screen={screen}>
        {screen === 'dock' && (
          <>
            <Dock
              loaded={loaded} onGo={(s, t, b) => void begin(s, t, false, b)} backend={backend} onProgress={setProgress} busy={busy} error={error} voice={voice} talk={talk}
              onShed={() => setScreen('shed')} onLog={() => setScreen('log')} onHowTo={() => setScreen('howto')} onCrabs={() => setScreen('crabs')}
              guideLine={progress.trips === 0 && !tips.has('dock') ? GUS.dock : null}
            />
            {extra?.({ reload })}
          </>
        )}
        {screen === 'crabs' && (
          <CrabTeam progress={progress} backend={backend} today={loaded.today} mathsOn={loaded.maths} talk={talk} watch={autopilot} onProgress={setProgress} onRaced={setRaced} onBack={toDock} />
        )}
        {screen === 'shed' && (
          <TackleShed
            progress={progress} backend={backend} firstTime={progress.trips === 0} onProgress={setProgress} onBack={toDock} onGo={toDock}
            mathsOn={loaded.maths} talk={talk} tipSeen={tips.has} markTip={tips.mark}
          />
        )}
        {screen === 'log' && <FishLog progress={progress} backend={backend} onProgress={setProgress} onBack={() => setScreen('dock')} />}
        {screen === 'howto' && <HowToPlay onBack={() => setScreen('dock')} onReplayGuide={() => void begin('wharf', 'morning', true)} busy={busy} talk={talk} />}
        {screen === 'fish' && run && (
          <FishingScreen
            key={run.seed}
            backend={backend}
            start={run}
            log={progress.log}
            guide={guide}
            talk={talk}
            seen={tips.has}
            markSeen={tips.mark}
            onGuideDone={guideDone}
            autopilot={autopilot}
            onLeave={() => {
              setRun(null);
              toDock();
            }}
            onFinished={(r) => {
              setReply({ reply: r });
              if (r) setLoaded((l) => (l ? { ...l, progress: r.progress } : l));
              setScreen('stand');
            }}
          />
        )}
        {screen === 'stand' && reply && run && (
          <ResultsScreen reply={reply.reply} talk={talk} onAgain={() => void begin(run.spot, run.time, false, run.bait)} onDock={toDock} onShed={() => setScreen('shed')} />
        )}
        <TrophyWonLine games={['reel']} watch={raced ?? reply?.reply ?? null} off={!onServer} />
        <AchievementPop games={['reel']} watch={raced ?? reply?.reply ?? null} off={!onServer} />
      </div>
    </Window>
  );
}

/** Reel Bay covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }: { children: ReactNode; rootRef?: Ref<HTMLDivElement> }) {
  return <div className="rb-window" ref={rootRef}>{children}</div>;
}
