/**
 * "Your teacher picked a video for you" on a pupil's home page (docs/plans/khan-lessons/PLAN.md). Shows nothing when there is
 * none, or it couldn't be read. It comes with the home page's one request. A video goes away once it is watched, or after two weeks.
 */
import { useCallback, useEffect, useState } from 'react';
import { skillShortLabel } from '../../shared/maths/focus';
import { hasLesson } from '../../shared/maths/lessons';
import { partOf, type HomePage } from '../data/homePage';
import { fetchMyLessonVideos, readMyLessonVideos } from '../data/lessonVideos';
import { LessonButton } from '../maths/LessonButton';

/** Only the newest few, so a busy week doesn't fill the page. */
const MOST = 3;

export default function SetLessonCard({ homePage }: { homePage?: Promise<HomePage> | null }) {
  const [skills, setSkills] = useState<string[]>([]);
  const [finished, setFinished] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (homePage === null) return;
    let current = true;
    partOf(homePage, 'lessonVideos', readMyLessonVideos, fetchMyLessonVideos).then(
      (s) => current && setSkills(s.filter(hasLesson).slice(0, MOST)),
      () => undefined,
    );
    return () => {
      current = false;
    };
  }, [homePage]);
  // Kept on the page (with a tick) until the next visit, so the box the pupil is watching in doesn't vanish.
  const watched = useCallback((skill: string) => setFinished((f) => new Set(f).add(skill)), []);
  if (!skills.length) return null;
  return (
    <section className="panel set-lesson" aria-labelledby="set-lesson-title">
      <h2 id="set-lesson-title" className="panel__title">
        <span>
          <span aria-hidden="true">🎬</span> Your teacher picked a video for you
        </span>
      </h2>
      <ul>
        {skills.map((skill) => (
          <li key={skill}>
            <span>
              {skillShortLabel(skill)}
              {finished.has(skill) && ' ✓ Watched'}
            </span>
            <LessonButton skill={skill} label="Watch" onWatched={() => watched(skill)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
