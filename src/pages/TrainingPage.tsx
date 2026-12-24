/**
 * Basic facts training in the hub: the same screens as the preview (src/training/), with the
 * student's records saved to the database. Students and teachers (teachers have their own practice records); signed in is already checked by the router.
 */
import { useKeepAwake } from '../lib/keepAwake';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SUBITISING_CONFIG } from '../../shared/subitising/config';
import { dayString, type TrainingState } from '../../shared/training/records';
import type { AnswerEvent } from '../../shared/training/save';
import { useAuth } from '../auth/AuthContext';
import { fetchMyLadder } from '../data/ladder';
import { NO_LADDER, type LadderInfo } from '../../shared/maths/place';
import { needsPlacement, trainingPassedSteps } from '../../shared/training/start';
import { PlacementFirstCard } from '../training/PlacementFirst';
import { fetchMyFactsCheck, type MyFactsCheck } from '../data/factsCheck';
import { fetchPupilCheckState, type PupilCheckState } from '../factscheck/data';
import { addAnswer, enqueueCheck, enqueueSession, enqueueStudent, flushQueue, loadTraining, type QuickLoad } from '../data/training';
import { GamesGateNote } from '../training/TrainFirst';
import type { QuickAnswerEvent } from '../subitising/SubitisingApp';
import { settingsOf, toTrainingAnswer } from '../subitising/saving';
import { emptySubState, type SubState } from '../subitising/store';
import { TrainingApp } from '../training/TrainingApp';

/** Send what's waiting after this many answers, as well as at the end of a session and on leaving. */
const FLUSH_EVERY = 8;

export default function TrainingPage() {
  useKeepAwake();
  const { profile } = useAuth();
  if (!profile) return null;
  return <StudentTraining player={profile.id} role={profile.role} />;
}

/** The student's place on the maths ladder; without it (offline, no school) Training starts from the records alone. */
const ladderInfo = (): Promise<LadderInfo> => fetchMyLadder().then((d) => d.focus.ladder ?? NO_LADDER, () => NO_LADDER);

function StudentTraining({ player, role }: { player: string; role: string }) {
  const [loaded, setLoaded] = useState<{ state: TrainingState; offline: boolean; quick?: QuickLoad; placeFirst: boolean; check: MyFactsCheck; sitting: PupilCheckState | null } | null>(null);
  const [search] = useSearchParams();
  // The Lobby's code box opens Training with ?check=<sitting>: a facts check the teacher started (1 Dec 2026).
  const [sittingId] = useState(() => Number(search.get('check')) || null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    // The starting place (the maths warm-up) decides which steps are already behind the student (22 Oct 2026).
    // The facts check never stops Training opening: if it can't be read, there is no check. Only the teacher's code starts
    // one now (James, 1 Dec 2026); the pupil's last check is still read for the kind line at the end.
    const check = fetchMyFactsCheck().catch((): MyFactsCheck => ({ due: false, count: 0, last: null }));
    const sitting = sittingId ? fetchPupilCheckState(sittingId).catch(() => null) : Promise.resolve(null);
    Promise.all([loadTraining(player), ladderInfo(), check, sitting])
      .then(([result, ladder, factsCheck, sittingState]) => {
        if (!current) return;
        setLoaded({ ...result, state: { ...result.state, passedSteps: trainingPassedSteps(ladder) }, placeFirst: needsPlacement(ladder, role), check: factsCheck, sitting: sittingState });
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [player, role, sittingId]);

  if (failed) return <p role="alert" className="panel__empty">We couldn’t open Training just now. Please try again in a moment.</p>;
  if (!loaded) {
    return (
      <div className="loading" role="status">
        Getting your facts ready…
      </div>
    );
  }
  return <Loaded player={player} start={loaded.state} offline={loaded.offline} quickStart={loaded.quick} placeFirst={loaded.placeFirst} check={loaded.check} sitting={sittingId ? loaded.sitting ?? { id: sittingId, open: false, done: false } : null} />;
}

/** Quick looks as the page keeps it: the saved answers and settings, with the session count worked out from the answers. */
function subStateFrom(quick: QuickLoad | undefined): SubState {
  if (!quick) return emptySubState();
  const q = quick.settings;
  return {
    ...emptySubState(),
    answers: quick.answers,
    placed: q?.placed ?? false,
    startStage: q?.startStage ?? 1,
    finished: q?.finished ?? 0,
    guidedMode: q?.guided ?? false,
    visits: q?.visits ?? 0,
    visitDay: q?.visitDay ?? '',
    sessionsDone: Math.floor(quick.answers.length / SUBITISING_CONFIG.sessionTrials),
  };
}

function Loaded({ player, start, offline, quickStart, placeFirst, check, sitting }: { player: string; start: TrainingState; offline: boolean; quickStart?: QuickLoad; placeFirst: boolean; check: MyFactsCheck; sitting: PupilCheckState | null }) {
  const [state, setState] = useState(start);
  const stateRef = useRef(start);
  const [quick, setQuick] = useState(() => subStateFrom(quickStart));
  const quickRef = useRef(quick);
  const sinceSend = useRef(0);
  const [today] = useState(() => dayString(new Date()));
  const [search] = useSearchParams();
  // The dashboard's Quick looks card opens Training with ?quick=1, straight into Quick looks.
  const [openQuick] = useState(() => search.get('quick') === '1');

  // Bumped when the server has taken a finished session: each may have won a trophy (the line says so).
  const [sent, setSent] = useState(0);
  const flush = useCallback((keepalive = false) => void flushQueue(player, keepalive), [player]);

  // Send when the Wi-Fi comes back, and when the student leaves or switches away.
  useEffect(() => {
    const away = () => document.visibilityState === 'hidden' && flush(true);
    const leaving = () => flush(true);
    const online = () => flush();
    document.addEventListener('visibilitychange', away);
    window.addEventListener('pagehide', leaving);
    window.addEventListener('online', online);
    flush();
    return () => {
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('pagehide', leaving);
      window.removeEventListener('online', online);
      flush(true);
    };
  }, [flush]);

  // Quick looks settings only go with the student once they have used Quick looks (so nothing new is saved for anyone else).
  const [usedQuick, setUsedQuick] = useState(() => !!quickStart?.settings);
  const usedQuickRef = useRef(usedQuick);

  /** The typing times, settings and (once used) Quick looks settings, saved together: the newest replaces the older. */
  const saveStudent = () => {
    const t = stateRef.current;
    const q = quickRef.current;
    enqueueStudent(player, {
      type: 'student',
      typing: t.typing,
      autoSubmit: t.autoSubmit,
      sessionsDone: t.sessionsDone,
      ...(usedQuickRef.current ? { quick: settingsOf(q) } : {}),
    });
  };

  const onState = (next: TrainingState) => {
    const before = stateRef.current;
    stateRef.current = next;
    setState(next);
    // Typing check times, the auto-submit choice and the sessions count are saved when they change.
    if (next.typing !== before.typing || next.autoSubmit !== before.autoSubmit || next.sessionsDone !== before.sessionsDone) {
      saveStudent();
      if (next.sessionsDone !== before.sessionsDone) void flushQueue(player).then((ok) => ok && setSent((n) => n + 1));
    }
  };

  const onQuickState = (next: SubState) => {
    const before = quickRef.current;
    quickRef.current = next;
    setQuick(next);
    if (next.placed !== before.placed || next.startStage !== before.startStage || next.finished !== before.finished || next.guidedMode !== before.guidedMode || next.visits !== before.visits) {
      usedQuickRef.current = true;
      setUsedQuick(true);
      saveStudent();
    }
  };

  const onQuickAnswered = (a: QuickAnswerEvent) => onAnswered(toTrainingAnswer(a));

  const onAnswered = (answer: AnswerEvent) => {
    addAnswer(player, answer);
    if (++sinceSend.current >= FLUSH_EVERY) {
      sinceSend.current = 0;
      flush();
    }
  };

  return (
    <>
      {offline && (
        <p className="tr-note" role="status">
          We can’t reach the internet right now. You can still practise: your answers will be saved when it’s back.
        </p>
      )}
      {sitting && sitting.done && (
        <p className="tr-note" role="status">
          You’ve done this facts check already. Thanks! Your teacher can see it.
        </p>
      )}
      {sitting && !sitting.done && !sitting.open && (
        <p className="tr-note" role="status">
          That facts check has ended. Ask your teacher for a new code.
        </p>
      )}
      <TrainingApp
        state={state}
        onState={onState}
        today={today}
        onAnswered={onAnswered}
        openQuick={openQuick}
        savedCount={sent}
        quick={{ state: quick, onState: onQuickState, onAnswered: onQuickAnswered, onSessionEnd: () => flush() }}
        onSessionFinished={(kind, seed) => {
          enqueueSession(player, kind, seed);
          sinceSend.current = 0;
        }}
        gateNote={<GamesGateNote />}
        placementFirst={placeFirst ? <PlacementFirstCard back="/training" /> : undefined}
        check={{
          due: !!sitting && sitting.open && !sitting.done,
          autoStart: true,
          last: check.last,
          onDone: (item) => {
            enqueueCheck(player, sitting ? { ...item, sitting: sitting.id } : item);
            sinceSend.current = 0;
            void flushQueue(player).then((ok) => ok && setSent((n) => n + 1));
          },
        }}
      />
    </>
  );
}
