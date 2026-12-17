/**
 * Deepglow: the map, the hero pick, the camp, How to play, the run and the results (docs/DEEPGLOW-PLAN.md). Everything sits in
 * one full-window layer (`.dg-window`) over the hub. The game only talks to the backend it is given: the school's server in the
 * hub (./backend.ts), the trial one in the preview (./trial.ts).
 *
 * The way in: tap a floor on the map. The first time, pick a hero; then the camp (equip, buy, swap hero) and Go down.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { useGameKeys, useSeenKinds } from '../../kit';
import { speak, stopSpeaking, useReadAloud } from '../../speech';
import { floorOpen, floorRecord, nextStep, type Progress } from '../../../shared/deepglow/collection';
import { fixCamp } from '../../../shared/deepglow/camp';
import { ALL_FLOORS, FLOORS, floorByN, floorTitle } from '../../../shared/deepglow/floors';
import type { HeroId } from '../../../shared/deepglow/heroes';
import type { DeepglowBackend, FinishReply, LoadReply, PublicProgress, StartReply } from './api';
import { Camp, HeroPick } from './Camp';
import { HowToPlay } from './HowToPlay';
import { HubButtons } from './HubButtons';
import { MapScreen } from './MapScreen';
import { PlayScreen } from './PlayScreen';
import { ResultsScreen } from './ResultsScreen';
import { hintsSeenFrom } from './hints';
import { voiceLine } from './voiceLines';
import { VOICE_FOLDER } from './words';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './deepglow.css';

type Screen = 'map' | 'heropick' | 'camp' | 'howto' | 'play' | 'results';

const GENTLE_KEY = 'deepglow-gentle';
const readGentle = (): boolean => {
  try {
    return localStorage.getItem(GENTLE_KEY) === '1';
  } catch {
    return false;
  }
};

/** The floor "Go down" goes to from the camp: the first open one not yet cleared, else the furthest open one. */
export function goDownFloor(p: Progress, today: string, unlimited: boolean, double: boolean): number {
  const fresh = ALL_FLOORS.find((f) => floorRecord(p, f.id).clears === 0 && floorOpen(p, f.n, today, unlimited, double));
  if (fresh) return fresh.n;
  return [...ALL_FLOORS].reverse().find((f) => floorOpen(p, f.n, today, unlimited, double))?.n ?? 1;
}

export function DeepglowGame({ backend, extra, onServer = false }: {
  backend: DeepglowBackend;
  /** The school's server is behind `backend`, so trophies and achievements can be won. */
  onServer?: boolean;
  /** The preview's own tools, under the map. */
  extra?: (h: { reload(): void }) => ReactNode;
}) {
  const [screen, setScreen] = useState<Screen>('map');
  const rootRef = useRef<HTMLDivElement>(null);
  // Keys press the on-screen buttons everywhere but the run (whose keys are the hero's).
  useGameKeys(rootRef, screen !== 'play');
  const [loaded, setLoaded] = useState<LoadReply | null>(null);
  const [failed, setFailed] = useState(false);
  const [gentle, setGentle] = useState(readGentle);
  const [run, setRun] = useState<StartReply | null>(null);
  /** The floor picked on the map (the camp's Go down), and the floor being played. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [floor, setFloor] = useState(1);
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

  const initialSeen = useMemo(() => (loaded ? hintsSeenFrom(loaded.progress) : []), [loaded === null]);
  const tips = useSeenKinds(initialSeen, () => Promise.resolve());

  const setProgress = (progress: PublicProgress) => setLoaded((l) => (l ? { ...l, progress } : l));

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
      const def = floorByN(n) ?? FLOORS[0];
      const r = await backend.start(def.id, gentle || loaded?.gentle === true);
      const p = loaded?.progress;
      setGuide(n === 1 && (replayGuide || (!!p && !p.guideDone && p.runs === 0 && floorRecord(p, def.id).clears === 0)));
      setRun(r);
      setReply(null);
      setLoaded((l) => (l && l.goesLeft !== null ? { ...l, goesLeft: Math.max(0, l.goesLeft - 1) } : l));
      setFloor(n);
      setScreen('play');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Couldn’t start that floor. Please try again.');
      setScreen('map');
    }
    setBusy(false);
  };

  /** A floor tapped on the map: the hero pick the first time, then the camp. */
  const pickFloor = (n: number) => {
    setChosen(n);
    setError(null);
    setScreen(loaded && fixCamp(loaded.progress.camp).heroesPicked ? 'camp' : 'heropick');
  };

  const pickHero = async (hero: HeroId) => {
    setBusy(true);
    try {
      setProgress(await backend.shopHero(hero));
      setScreen('camp');
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Couldn’t pick that hero. Please try again.');
    }
    setBusy(false);
  };

  const guideDone = () => {
    backend.guideDone().then(setProgress, () => undefined);
  };

  const toMap = () => {
    setScreen('map');
    reload();
  };

  if (failed) {
    return (
      <Window rootRef={rootRef}>
        <div className="dg-root dg-root--text">
          <p className="dg-error" role="alert">Deepglow couldn’t load.</p>
          <div className="dg-row"><button type="button" className="dg-btn dg-btn--play" data-key="enter" onClick={reload}>Try again</button><HubButtons /></div>
        </div>
      </Window>
    );
  }
  if (!loaded) {
    return (
      <Window rootRef={rootRef}>
        <div className="dg-root dg-root--text"><p className="dg-loading" role="status"><span className="dg-loading__lamp" aria-hidden="true">🏮</span>Lighting the lantern…</p></div>
      </Window>
    );
  }
  if (!loaded.enabled) {
    return (
      <Window rootRef={rootRef}>
        <div className="dg-root dg-root--text">
          <p className="dg-error" role="status">Deepglow isn’t switched on for your class yet.</p>
          <HubButtons />
        </div>
      </Window>
    );
  }

  const progress = loaded.progress as Progress;
  const double = loaded.double === true;
  const downTo = chosen !== null && floorOpen(progress, chosen, loaded.today, loaded.unlimited, double) ? chosen : goDownFloor(progress, loaded.today, loaded.unlimited, double);
  const downDef = floorByN(downTo) ?? FLOORS[0];
  return (
    <Window rootRef={rootRef}>
      <div className="dg-root" data-screen={screen}>
        {screen === 'map' && (
          <>
            <MapScreen
              loaded={loaded} gentle={gentle} onGentle={chooseGentle} onPlay={pickFloor} busy={busy} error={error}
              onCamp={() => { setChosen(null); setScreen(fixCamp(progress.camp).heroesPicked ? 'camp' : 'heropick'); }}
              onHowTo={() => setScreen('howto')} voice={voice} talk={talk}
            />
            {extra?.({ reload })}
          </>
        )}
        {screen === 'heropick' && (
          <>
            <HeroPick onPick={(h) => void pickHero(h)} busy={busy} talk={talk} />
            {error && <p className="dg-error" role="alert">{error}</p>}
          </>
        )}
        {screen === 'camp' && (
          <Camp
            progress={loaded.progress} backend={backend} firstTime={progress.runs === 0}
            onProgress={setProgress} onBack={toMap} mathsOn={loaded.maths} talk={talk}
            tipSeen={tips.has} markTip={tips.mark}
            nextLine={nextStep(progress, loaded.today, loaded.unlimited, double)}
            goDownLabel={floorTitle(downDef)}
            onGoDown={() => void begin(downTo)}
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
            onLeave={() => {
              setRun(null);
              toMap();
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
            reply={reply.reply} floor={floor} gentle={run.gentle} maths={run.maths} today={loaded.today} unlimited={loaded.unlimited} double={double} talk={talk}
            onNext={(n) => void begin(n)} onAgain={() => void begin(floor)} onCamp={() => { setChosen(null); setScreen('camp'); }} onMap={toMap}
          />
        )}
        <TrophyWonLine games={['deepglow']} watch={reply?.reply ?? null} off={!onServer} />
        <AchievementPop games={['deepglow']} watch={reply?.reply ?? null} off={!onServer} />
      </div>
    </Window>
  );
}

/** Deepglow covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children, rootRef }: { children: ReactNode; rootRef?: Ref<HTMLDivElement> }) {
  return <div className="dg-window" ref={rootRef}>{children}</div>;
}
