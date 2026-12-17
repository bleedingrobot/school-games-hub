/**
 * Class Live for teachers: /teacher/:classId/classlive (the class comes from the teacher header, or the page's own
 * "Which class?" chips, James 18 Dec 2026 NZ). One page for every class
 * game (James, 24 Nov 2026): Star Web, Serpent Chain, Mystery Mural and Class Showdown share one picker; Showdown's own
 * projector takes over once one of its arenas is opened, and goes back to the picker when it is done.
 */
import { useKeepAwake } from '../lib/keepAwake';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Projector } from '../games/classlive/Projector';
import { liveClassLiveLink } from '../games/classlive/liveLink';
import { makeClassLiveSound } from '../games/classlive/audio';
import { keptShowdownRoom, type ShowdownStart } from '../games/showdown/Projector';
import { showdownOn } from '../games/showdown/switch';
import { useShowdownClassSwitch } from '../games/showdown/teacher';
import { useTeacherClass } from '../teacher/TeacherClass';

const TeacherShowdown = lazy(() => import('./TeacherShowdown').then((m) => ({ default: m.TeacherShowdown })));

export function TeacherClassLive() {
  useKeepAwake();
  const { classId, current, classes } = useTeacherClass();
  const navigate = useNavigate();
  const sound = useMemo(() => makeClassLiveSound(), []);
  const [params] = useSearchParams();
  const showdownSwitch = useShowdownClassSwitch(classId ?? '');
  const showdown = showdownOn() && showdownSwitch.value !== false;
  // A Showdown room still running in this tab, or a link to /showdown, opens on Showdown.
  const [battle, setBattle] = useState<{ start?: ShowdownStart } | null>(() => (showdownOn() && (params.get('game') === 'showdown' || keptShowdownRoom()) ? {} : null));
  if (!classId) return null;
  if (battle) {
    return (
      <Suspense fallback={null}>
        <TeacherShowdown key={classId} start={battle.start} onLeave={() => setBattle(null)} />
      </Suspense>
    );
  }
  return (
    <Projector key={classId} link={liveClassLiveLink} classId={classId} className={current?.name} sound={sound}
      onShowdown={showdown ? (start) => setBattle({ start }) : null}
      classes={classes}
      // Another class from the picker: same page, same game picked (James, 18 Dec 2026 NZ).
      onClass={(id) => {
        const pick = new URLSearchParams(window.location.search).get('pick');
        navigate(`/teacher/${id}/classlive${pick ? `?pick=${encodeURIComponent(pick)}` : ''}`);
      }} />
  );
}
