/**
 * The Maths tab's Videos page (docs/plans/khan-lessons/PLAN.md): set a skill's Khan Academy video for the class, a group or some
 * pupils, watch it first, and see who has watched it. Opened with ?student= and ?skill= ticked from "Who needs maths help" and
 * a student's page. Made-up names only: it may be on a projector.
 */
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { hasLesson, lessonsForSkill } from '../../shared/maths/lessons';
import { LADDER } from '../../shared/maths/ladder';
import { skillShortLabel } from '../../shared/maths/focus';
import { STAGES } from '../../shared/maths/skillMap';
import { fetchClassDetail, groupsFor, type ClassDetail } from '../data/classes';
import type { FocusScope } from '../data/focus';
import { fetchClassLessonVideos, setLessonVideo, takeBackLessonVideo, type SetVideo } from '../data/lessonVideos';
import { FriendlyError } from '../data/profile';
import { KhanNote } from '../maths/KhanNote';
import { LessonButton } from '../maths/LessonButton';
import { useTeacherClass } from './TeacherClass';
import '../maths/focus.css';
import '../pages/classes.css';

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');
const WITH_VIDEO = LADDER.filter((s) => s.built && hasLesson(s.id));
const day = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'Pacific/Auckland' });

export default function LessonVideos() {
  const { classId } = useTeacherClass();
  return classId ? <ClassVideos key={classId} classId={classId} /> : null;
}

function ClassVideos({ classId }: { classId: string }) {
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [videos, setVideos] = useState<SetVideo[] | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const refresh = useCallback(
    () => fetchClassLessonVideos(classId).then(setVideos, (error) => setStatus(errorText(error))),
    [classId],
  );
  useEffect(() => {
    fetchClassDetail(classId).then(setDetail, (error) => setStatus(errorText(error)));
    void refresh();
  }, [classId, refresh]);

  const bySkill = new Map<string, SetVideo[]>();
  for (const v of videos ?? []) bySkill.set(v.skill, [...(bySkill.get(v.skill) ?? []), v]);

  async function takeBack(skill: string) {
    try {
      await takeBackLessonVideo(classId, skill);
      setStatus(`Taken back: ${skillShortLabel(skill)}.`);
      void refresh();
    } catch (error) {
      setStatus(errorText(error));
    }
  }

  return (
    <div className="classes">
      <p className="teacher__classes-link">
        Short Khan Academy videos that match our maths skills. Pupils can open them from Help me and from their maths path. Set one here and it waits on
        their home page for two weeks, or until they watch it.
      </p>
      {detail && (
        <SetForm
          detail={detail}
          classId={classId}
          onSet={(words) => {
            setStatus(words);
            void refresh();
          }}
          onError={(error) => setStatus(errorText(error))}
        />
      )}
      <p role="status" className="teacher__classes-link">
        {status}
      </p>
      <section className="panel" aria-labelledby="videos-set-title">
        <h2 id="videos-set-title" className="panel__title">
          Videos you’ve set
        </h2>
        {!videos ? (
          <p className="panel__empty">Loading…</p>
        ) : bySkill.size === 0 ? (
          <p className="panel__empty">None in the last 4 weeks.</p>
        ) : (
          <ul className="class-panel__list">
            {[...bySkill].map(([skill, rows]) => {
              const watched = rows.filter((r) => r.watchedAt);
              const started = rows.filter((r) => !r.watchedAt && r.openedAt);
              const waiting = rows.filter((r) => !r.openedAt);
              return (
                <li key={skill} className="running-focus">
                  <span className="running-focus__what">
                    {skillShortLabel(skill)}: {watched.length} of {rows.length} watched
                  </span>
                  <span className="running-focus__meta">Set {day(rows[0].setAt)}</span>
                  <Names label="Watched" rows={watched} />
                  <Names label="Opened, not finished" rows={started} />
                  <Names label="Not opened" rows={waiting} />
                  <span className="running-focus__actions">
                    <LessonButton skill={skill} label="Watch it" className="button button--light-outline" />
                    <button type="button" className="button button--light-outline" aria-label={`Take back: ${skillShortLabel(skill)}`} onClick={() => void takeBack(skill)}>
                      Take back
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <KhanNote className="teacher__classes-link" />
    </div>
  );
}

function Names({ label, rows }: { label: string; rows: SetVideo[] }) {
  if (!rows.length) return null;
  return (
    <span>
      <strong>{label}:</strong> {rows.map((r) => r.name).join(', ')}
    </span>
  );
}

function SetForm({ detail, classId, onSet, onError }: { detail: ClassDetail; classId: string; onSet: (words: string) => void; onError: (error: unknown) => void }) {
  const [params] = useSearchParams();
  const asked = detail.members.find((m) => m.id === params.get('student'))?.id;
  const [scope, setScope] = useState<FocusScope>(asked ? 'student' : 'class');
  const [group, setGroup] = useState('');
  const [students, setStudents] = useState<Set<string>>(new Set(asked ? [asked] : []));
  const [skill, setSkill] = useState(() => WITH_VIDEO.find((s) => s.id === params.get('skill'))?.id ?? '');
  const [busy, setBusy] = useState(false);
  // Videos are maths lessons.
  const groups = groupsFor(detail, 'maths');
  const targets = scope === 'group' ? (group ? [group] : []) : scope === 'student' ? [...students] : [];
  const missing = !skill ? 'Pick a skill.' : scope !== 'class' && !targets.length ? (scope === 'group' ? 'Pick a group.' : 'Pick at least one student.') : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (missing || busy) return;
    setBusy(true);
    try {
      const n = await setLessonVideo(classId, scope, targets, skill);
      onSet(`✓ ${skillShortLabel(skill)} is set for ${n} student${n === 1 ? '' : 's'}.`);
      setStudents(new Set());
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  }

  const scopes: [FocusScope, string, boolean][] = [
    ['class', 'The whole class', false],
    ['group', groups.length ? 'A group' : 'A group (make a maths group on Class set-up first)', !groups.length],
    ['student', 'Some students', !detail.members.length],
  ];
  return (
    <section className="panel" aria-labelledby="set-video-title">
      <h2 id="set-video-title" className="panel__title">
        Set a video
      </h2>
      <form className="set-focus__form set-video" onSubmit={(e) => void submit(e)}>
        <label className="teacher__type">
          <span>Skill</span>
          <select value={skill} onChange={(e) => setSkill(e.target.value)}>
            <option value="">Pick a skill…</option>
            {STAGES.map((stage) => {
              const skills = WITH_VIDEO.filter((s) => s.stage === stage.id);
              return (
                skills.length > 0 && (
                  <optgroup key={stage.id} label={stage.label}>
                    {skills.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </optgroup>
                )
              );
            })}
          </select>
        </label>
        {skill && (
          <div className="set-focus__row">
            <span>{lessonsForSkill(skill).map((l) => l.title).join(', then ')}</span>
            <LessonButton key={skill} skill={skill} label="Watch it first" className="button button--light-outline" />
          </div>
        )}
        <fieldset>
          <legend>Who is it for?</legend>
          <div className="set-focus__options">
            {scopes.map(([id, words, off]) => (
              <label key={id}>
                <input type="radio" name="video-scope" checked={scope === id} disabled={off} onChange={() => setScope(id)} /> {words}
              </label>
            ))}
          </div>
          {scope === 'group' && (
            <label className="teacher__type">
              <span>Group</span>
              <select value={group} onChange={(e) => setGroup(e.target.value)}>
                <option value="">Pick a group…</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.members})
                  </option>
                ))}
              </select>
            </label>
          )}
          {scope === 'student' && (
            <ul className="set-focus__students" aria-label="Students">
              {detail.members.map((m) => (
                <li key={m.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={students.has(m.id)}
                      onChange={() =>
                        setStudents((now) => {
                          const next = new Set(now);
                          if (!next.delete(m.id)) next.add(m.id);
                          return next;
                        })
                      }
                    />{' '}
                    {m.name}
                    {m.group && <span className="tag">{m.group}</span>}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <div className="set-focus__row">
          <button type="submit" className="button button--primary" disabled={!!missing || busy}>
            Set video
          </button>
          {missing && <span className="class-panel__hint">{missing}</span>}
        </div>
      </form>
    </section>
  );
}
