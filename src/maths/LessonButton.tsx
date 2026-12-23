/**
 * "Watch a lesson": a Khan Academy video for a ladder skill, played inside our page (docs/plans/khan-lessons/PLAN.md). Used in
 * Help me, on the pupil's maths path, on the home page when a teacher sets one, and as the teacher's preview.
 *
 * The player is YouTube's no-cookies one in a locked frame: it can't open YouTube or any other page, and when the video ends
 * the frame is taken away, so the pupil never sees YouTube's own suggestions.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { lessonsForSkill, minutes, type Lesson } from '../../shared/maths/lessons';
import { holdSound } from '../lib/audio';
import { stopSpeaking } from '../speech';
import { useQuestionKeys } from './questionKeys';
import './lesson.css';

const PLAYER = 'https://www.youtube-nocookie.com';
/** This share of the video really played (not skipped past) counts as watched. */
export const WATCHED_SHARE = 0.8;
/** No word from the player after this long: say it may be blocked. */
const BLOCKED_MS = 10_000;

/** Loaded when a lesson opens, so the question box itself brings no server code. */
const seen = (skill: string, finished: boolean) =>
  import('../data/lessonVideos').then((m) => m.lessonVideoSeen(skill, finished)).catch(() => undefined);

export function LessonButton({ skill, label = 'Watch a lesson', className = 'lesson-button', onWatched }: { skill: string; label?: string; className?: string; onWatched?: () => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const lessons = lessonsForSkill(skill);
  if (!lessons.length) return null;
  return (
    <>
      <button ref={button} type="button" className={className} onClick={() => setOpen(true)}>
        <span aria-hidden="true">▶️</span> {label} <span className="lesson-button__mins">({minutes(lessons[0].secs)})</span>
      </button>
      {open && (
        <LessonPlayer
          skill={skill}
          lessons={lessons}
          onWatched={onWatched}
          onClose={() => {
            setOpen(false);
            button.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}

function LessonPlayer({ skill, lessons, onClose, onWatched }: { skill: string; lessons: Lesson[]; onClose: () => void; onWatched?: () => void }) {
  const [at, setAt] = useState(0);
  const [ended, setEnded] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const lesson = lessons[at];
  const done = useRef(false);

  // The newest open box is the only one that hears the keyboard, so nothing typed here answers the question underneath.
  useQuestionKeys(dialog, (e) => {
    if (e.key === 'Escape') {
      onClose();
      return true;
    }
    return !['Tab', 'Enter', ' '].includes(e.key);
  });

  useEffect(() => {
    const el = dialog.current;
    // The browser's own top layer, so it shows over a game that is using the full screen.
    if (el && !el.open) {
      if (el.showModal) el.showModal();
      else el.setAttribute('open', '');
    }
    stopSpeaking();
    void seen(skill, false);
    // The game's tune waits while the lesson talks.
    return holdSound();
  }, [skill]);

  const watched = () => {
    if (done.current) return;
    done.current = true;
    void seen(skill, true).then(() => onWatched?.());
  };

  return createPortal(
    <dialog
      ref={dialog}
      className="lesson"
      aria-labelledby="lesson-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // A tap in here is not a tap on the game or question behind it.
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="lesson__head">
        <h2 id="lesson-title">{lesson.title}</h2>
        <button type="button" className="button button--primary lesson__close" onClick={onClose}>
          Close
        </button>
      </div>
      <div className="lesson__screen">
        {ended ? (
          <div className="lesson__end">
            <p>That’s the end. Ready to try it?</p>
            <button type="button" className="button button--primary" onClick={onClose}>
              I’m ready
            </button>
            <button type="button" className="button button--light-outline" onClick={() => setEnded(false)}>
              Watch again
            </button>
          </div>
        ) : (
          <Video key={lesson.id} lesson={lesson} onWatched={watched} onEnded={() => setEnded(true)} onBlocked={setBlocked} />
        )}
      </div>
      {blocked && (
        <p className="lesson__note" role="status">
          Can’t see the video? It may be blocked or taken down. Tell your teacher.
        </p>
      )}
      {lesson.note && <p className="lesson__note">{lesson.note}</p>}
      {lessons.length > 1 && (
        <div className="lesson__more" role="group" aria-label="Videos for this skill">
          {lessons.map((l, i) => (
            <button
              key={l.id}
              type="button"
              className="button button--light-outline"
              aria-pressed={i === at}
              onClick={() => {
                setAt(i);
                setEnded(false);
                setBlocked(false);
              }}
            >
              {l.title} ({minutes(l.secs)})
            </button>
          ))}
        </div>
      )}
      <p className="lesson__credit">Video by Khan Academy. All Khan Academy content is available for free at www.khanacademy.org</p>
    </dialog>,
    document.body,
  );
}

/** The locked frame, and what the player says about where it is up to. */
function Video({ lesson, onWatched, onEnded, onBlocked }: { lesson: Lesson; onWatched: () => void; onEnded: () => void; onBlocked: (blocked: boolean) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const tell = useRef({ onWatched, onEnded, onBlocked });
  tell.current = { onWatched, onEnded, onBlocked };

  useEffect(() => {
    let heard = false;
    let played = 0;
    let last: number | null = null;
    const hello = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: lesson.id, channel: 'widget' }), PLAYER);
    const asking = window.setInterval(() => (heard ? window.clearInterval(asking) : hello()), 500);
    const giveUp = window.setTimeout(() => !heard && tell.current.onBlocked(true), BLOCKED_MS);
    const listen = (e: MessageEvent) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow || typeof e.data !== 'string') return;
      let event: unknown;
      let info: { currentTime?: unknown; playerState?: unknown } | undefined;
      try {
        ({ event, info } = JSON.parse(e.data) as { event?: unknown; info?: typeof info });
      } catch {
        return;
      }
      if (!heard) {
        heard = true;
        tell.current.onBlocked(false);
      }
      // The player is there but the video isn't: taken down, or not allowed here.
      if (event === 'onError') tell.current.onBlocked(true);
      if (!info || typeof info !== 'object') return;
      if (typeof info.currentTime === 'number') {
        // Only small steps forward are watching; a big one is skipping ahead.
        const step = last === null ? 0 : info.currentTime - last;
        if (step > 0 && step < 3) played += step;
        last = info.currentTime;
        if (played >= lesson.secs * WATCHED_SHARE) tell.current.onWatched();
      }
      if (info.playerState === 0) tell.current.onEnded();
    };
    window.addEventListener('message', listen);
    return () => {
      window.clearInterval(asking);
      window.clearTimeout(giveUp);
      window.removeEventListener('message', listen);
    };
  }, [lesson]);

  const query = new URLSearchParams({
    enablejsapi: '1',
    origin: window.location.origin,
    autoplay: '1',
    playsinline: '1',
    rel: '0',
    cc_load_policy: '1',
    cc_lang_pref: 'en',
    hl: 'en',
  });
  return (
    <iframe
      ref={frame}
      src={`${PLAYER}/embed/${lesson.id}?${query}`}
      title={`Video: ${lesson.title}`}
      allow="autoplay; encrypted-media; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      // No pop-ups and no leaving: the video can't take a pupil off to YouTube.
      sandbox="allow-scripts allow-same-origin allow-presentation"
    />
  );
}
