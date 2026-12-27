/**
 * "My maths focus" or "My literacy" on a student's home page: what the games are asking right now and why, and (when their teacher
 * allows it, and no teacher focus is running) a way to pick their own skills or go back to auto. One card for both subjects; each
 * subject loads and saves its own (MathsFocusCard.tsx, src/literacy/LiteracyLadder.tsx) and may put its path or ladders inside.
 */
import { useState, type ReactNode } from 'react';
import { FriendlyError } from '../data/profile';
import { focusSkillNames } from '../../shared/literacy/focus';
import { whoPicked, type MathsFocus } from '../../shared/maths/focus';
import { SkillPicker } from '../maths/SkillPicker';
import type { Subject } from '../literacy/subject';
import '../maths/focus.css';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');

export type CardFocus = Pick<MathsFocus, 'source' | 'skills' | 'onlyThese' | 'endsAt' | 'canChoose' | 'own'>;

export function FocusCard({ subject, title, focus, save, clear, children }: {
  subject: Subject;
  title: string;
  focus: CardFocus;
  /** Each saves, then gives this card the focus as it is now. */
  save: (skills: string[], onlyThese: boolean) => Promise<void>;
  clear: () => Promise<void>;
  /** The path or ladders under the focus. */
  children?: ReactNode;
}) {
  const [choosing, setChoosing] = useState(false);
  const [skills, setSkills] = useState<string[]>([]);
  const [onlyThese, setOnlyThese] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const picked = focus.source !== 'auto';
  const teacher = focus.source.startsWith('teacher');
  // What they would get back to when the teacher's focus ends.
  const underneath = teacher && focus.canChoose && focus.own ? focusSkillNames(focus.own.skills) : null;

  function open() {
    // Start from what they have picked, if they have.
    setSkills(focus.own?.skills ?? []);
    setOnlyThese(focus.own?.onlyThese ?? false);
    setChoosing(true);
    setStatus(null);
  }

  async function run(job: () => Promise<void>, message: string) {
    setStatus('Saving…');
    try {
      await job();
      setChoosing(false);
      setStatus(message);
    } catch (error) {
      setStatus(errorText(error));
    }
  }

  return (
    <section className={`panel focus-card${children ? ' my-maths' : ''}`} aria-labelledby="focus-card-title">
      <h2 id="focus-card-title" className="panel__title">
        {/* One span, so the title stays on the left like the cards beside it (the heading spreads its children apart). */}
        <span>
          <span aria-hidden="true">🎯</span> {title}
        </span>
      </h2>
      <p>
        {picked ? whoPicked(focus, focusSkillNames(focus.skills)) : `Auto: the games pick the next ${subject} for you, starting with what you are ready for.`}
        {teacher && ' You can’t change it until it ends.'}
      </p>
      {underneath && <p className="focus-card__small">After that you go back to your own pick: {underneath}.</p>}
      {!teacher && !focus.canChoose && <p className="focus-card__small">Your teacher has set the games to pick for you.</p>}

      {!teacher && focus.canChoose && !choosing && (
        <button type="button" className="button button--light-outline" onClick={open}>
          {picked ? 'Change my focus' : 'Pick my own focus'}
        </button>
      )}

      {choosing && (
        <form
          className="focus-card__form"
          onSubmit={(e) => {
            e.preventDefault();
            void run(() => save(skills, onlyThese), 'Saved. The games use it from your next level or game.');
          }}
        >
          <SkillPicker subject={subject} value={skills} onChange={setSkills} legend={`Which ${subject} do you want to practise?`} />
          <label className="focus-card__only">
            <input type="checkbox" checked={onlyThese} onChange={(e) => setOnlyThese(e.target.checked)} /> Only these (no questions from earlier skills)
          </label>
          <div className="focus-card__actions">
            <button type="submit" className="button button--primary" disabled={skills.length === 0}>
              Save my focus
            </button>
            {focus.own && (
              <button type="button" className="button button--light-outline" onClick={() => void run(clear, 'Back to auto.')}>
                Back to auto
              </button>
            )}
            <button type="button" className="button button--light-outline" onClick={() => setChoosing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <p role="status" className="focus-card__status">
        {status}
      </p>
      {children}
    </section>
  );
}
