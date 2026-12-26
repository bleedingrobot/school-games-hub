/**
 * The teacher's maths focus screen: choose what maths the games ask a class, a group or some students, for how long; see the
 * focuses running (with Extend and End now) and the history; and say whether students may choose their own focus.
 * Every action is checked by the database, which refuses anyone who does not teach the class.
 */
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router";
import { useAuth } from "../auth/AuthContext";
import {
  fetchClassDetail,
  groupOf,
  groupsFor,
  type ClassDetail,
  type ClassSummary,
} from "../data/classes";
import {
  fetchStudentsChooseFocus,
  saveStudentsChooseFocus,
} from "../data/classSettings";
import {
  endFocus,
  extendFocus,
  fetchFocuses,
  setFocus,
  type FocusBatch,
  type FocusLength,
  type FocusScope,
} from "../data/focus";
import { FriendlyError } from "../data/profile";
import {
  describeEnd,
  nzLocalToIso,
  timeLeft,
} from "../../shared/maths/focus";
import { focusSkillNames, isLiteracyFocus, literacySkillOfFocus } from "../../shared/literacy/focus";
import { LADDER } from "../../shared/maths/ladder";
import { FocusHistory } from "../maths/FocusHistory";
import { FocusResults } from "../maths/FocusResults";
import { endWords, whoFor } from "../maths/focusText";
import { LengthPicker } from "../maths/LengthPicker";
import { SkillPicker } from "../maths/SkillPicker";
import { useTeacherClass } from "../teacher/TeacherClass";
import { useTeacherSubject, type Subject } from "../teacher/teacherSubject";
import "../maths/focus.css";
import "./classes.css";
import { pollEvery } from "../lib/calls";

const errorText = (error: unknown) =>
  error instanceof FriendlyError
    ? error.message
    : "Something went wrong. Please try again.";

/** How often the running list looks again, in milliseconds. */
export const REFRESH_MS = 30_000;

export default function SetFocus() {
  const { profile } = useAuth();
  if (profile?.role !== "teacher") {
    return (
      <section className="coming-soon">
        <div className="coming-soon__emoji" aria-hidden="true">
          🔒
        </div>
        <h1>Teachers only</h1>
        <p className="coming-soon__text">This page is for teachers.</p>
      </section>
    );
  }
  return <SetFocusView />;
}

export { whoFor };

/** The Maths tab's Focus page, for the class in the teacher header (src/teacher/TeacherShell.tsx). */
function SetFocusView() {
  const [params] = useSearchParams();
  const { current } = useTeacherClass();
  const [subject] = useTeacherSubject();

  return (
    <div className="classes">
      <h2 className="sr-only">{subject === "maths" ? "Maths" : "Literacy"} focus</h2>
      <p className="teacher__classes-link">
        {subject === "maths"
          ? "Choose the maths your class gets in every game that asks maths ladder questions."
          : "Choose the literacy your class gets in every game while they are playing literacy."}{" "}
        With no focus, each student gets what they are ready for.
      </p>
      {current && (
        <ClassFocus
          key={`${current.id}:${subject}`}
          summary={current}
          subject={subject}
          preset={{
            student: params.get("student"),
            students: (params.get("students") ?? "").split(",").filter(Boolean),
            skill: params.get("skill"),
          }}
        />
      )}
    </div>
  );
}

/** A skill map link can ask for a student (or several), a skill or both to be ticked already. */
interface Preset {
  student: string | null;
  students?: string[];
  skill: string | null;
}

function ClassFocus({
  summary,
  subject,
  preset,
}: {
  summary: ClassSummary;
  subject: Subject;
  preset: Preset;
}) {
  const classId = summary.id;
  const [detail, setDetail] = useState<ClassDetail | null>(null);
  const [batches, setBatches] = useState<FocusBatch[] | null>(null);
  const [choose, setChoose] = useState<boolean | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(async () => {
    try {
      const all = await fetchFocuses(classId);
      setBatches(all.filter((b) => isLiteracyFocus(b.skills) === (subject === "literacy")));
      setNow(new Date());
    } catch (error) {
      setStatus(errorText(error));
    }
  }, [classId, subject]);

  useEffect(() => {
    fetchClassDetail(classId)
      .then(setDetail)
      .catch((error) => setStatus(errorText(error)));
    fetchStudentsChooseFocus(classId)
      .then(setChoose)
      .catch(() => setChoose(true));
    void refresh();
  }, [classId, refresh]);

  // The running list looks again by itself, so "ends in 40 minutes" stays true and a focus that has run out drops off.
  useEffect(() => {
    return pollEvery(REFRESH_MS, refresh, { now: false });
  }, [refresh]);

  async function changeChoose(on: boolean) {
    setStatus("Saving…");
    try {
      await saveStudentsChooseFocus(on, classId);
      setChoose(on);
      setStatus(
        on
          ? "Students can choose their own focus."
          : "Students can’t choose their own focus. The games use your focus, or the ladder.",
      );
    } catch (error) {
      setStatus(errorText(error));
    }
  }

  return (
    <>
      {subject === "maths" && <section className="panel" aria-labelledby="choose-title">
        <h2 id="choose-title" className="panel__title">
          Students choosing their own focus
        </h2>
        {choose !== null && (
          <label className="classes__check">
            <input
              type="checkbox"
              checked={choose}
              onChange={(e) => void changeChoose(e.target.checked)}
            />{" "}
            Students can choose their own focus
          </label>
        )}
        <p className="class-panel__hint">
          On: a student can pick their own skills on their home page, unless a
          focus from you is running. Off: they get your focus, or the ladder. What a
          student picked is kept, and comes back if you turn this back on.
        </p>
      </section>}

      <section className="panel" aria-labelledby="running-title">
        <h2 id="running-title" className="panel__title">
          Running focuses
          {batches && <span className="panel__count">{batches.length}</span>}
        </h2>
        {!batches ? (
          <p className="panel__empty">Loading…</p>
        ) : batches.length === 0 ? (
          <p className="panel__empty">
            {subject === "maths"
              ? "None running. Students follow their own choice, or the ladder."
              : "None running. Students follow their own literacy ladders."}
          </p>
        ) : (
          <ul className="class-panel__list">
            {batches.map((b) => (
              <Running
                key={b.batch}
                batch={b}
                now={now}
                onDone={(message) => {
                  setStatus(message);
                  void refresh();
                }}
                onError={(e) => setStatus(errorText(e))}
              />
            ))}
          </ul>
        )}
      </section>

      {detail && (
        <NewFocus
          classId={classId}
          subject={subject}
          detail={detail}
          preset={preset}
          onSet={() => {
            setStatus(null);
            void refresh();
          }}
          onError={(e) => setStatus(errorText(e))}
        />
      )}

      <FocusHistory classId={classId} detail={detail} subject={subject} />

      <p role="status" className="teacher__classes-link">
        {status}
      </p>
    </>
  );
}

function Running({
  batch,
  now,
  onDone,
  onError,
}: {
  batch: FocusBatch;
  now: Date;
  onDone: (message: string) => void;
  onError: (error: unknown) => void;
}) {
  const [extending, setExtending] = useState(false);
  const [length, setLength] = useState<FocusLength>("week");
  const [custom, setCustom] = useState("");

  async function extend() {
    const iso = length === "custom" ? nzLocalToIso(custom) : undefined;
    if (length === "custom" && !iso)
      return onError(new FriendlyError("Pick a date and time first."));
    try {
      const ends = await extendFocus(batch.batch, length, iso ?? undefined);
      setExtending(false);
      onDone(`It now runs ${describeEnd(ends)}.`);
    } catch (error) {
      onError(error);
    }
  }

  async function end() {
    try {
      await endFocus(batch.batch);
      onDone(`Ended: ${whoFor(batch)} go back to their own ${isLiteracyFocus(batch.skills) ? "ladders" : "choice, or the ladder"}.`);
    } catch (error) {
      onError(error);
    }
  }

  return (
    <li className="running-focus">
      <span className="running-focus__what">
        {whoFor(batch)}: {focusSkillNames(batch.skills)}
        {batch.onlyThese && <span className="tag">Only these</span>}
      </span>
      <span className="running-focus__meta">
        {timeLeft(batch.endsAt, now)} ({describeEnd(batch.endsAt, now)})
        {batch.status === "later" && " · starts later"}
      </span>
      <span className="running-focus__actions">
        {!extending && (
          <button
            type="button"
            className="button button--light-outline"
            onClick={() => setExtending(true)}
          >
            Extend
          </button>
        )}
        <button
          type="button"
          className="button button--light-outline"
          aria-label={`End now: ${whoFor(batch)}`}
          onClick={() => void end()}
        >
          End now
        </button>
      </span>
      <FocusResults
        batch={batch.batch}
        startsAt={batch.startsAt}
        endsAt={batch.endsAt}
        running
        timed={!isLiteracyFocus(batch.skills)}
      />
      {extending && (
        <div className="set-focus__form">
          <LengthPicker
            value={length}
            custom={custom}
            onChange={setLength}
            onCustom={setCustom}
            legend="Run it until…"
          />
          <span className="running-focus__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => void extend()}
            >
              Extend it
            </button>
            <button
              type="button"
              className="button button--light-outline"
              onClick={() => setExtending(false)}
            >
              Cancel
            </button>
          </span>
        </div>
      )}
    </li>
  );
}

function NewFocus({
  classId,
  subject,
  detail,
  preset,
  onSet,
  onError,
}: {
  classId: string;
  subject: Subject;
  detail: ClassDetail;
  preset: Preset;
  onSet: () => void;
  onError: (error: unknown) => void;
}) {
  const wanted = new Set([preset.student, ...(preset.students ?? [])]);
  const presetStudents = detail.members
    .filter((m) => wanted.has(m.id))
    .map((m) => m.id);
  const presetSkill =
    subject === "maths"
      ? (LADDER.find((l) => l.built && l.id === preset.skill)?.id ?? null)
      : preset.skill && literacySkillOfFocus(preset.skill)
        ? preset.skill
        : null;
  const [scope, setScope] = useState<FocusScope>(
    presetStudents.length ? "student" : "class",
  );
  const [group, setGroup] = useState("");
  const [students, setStudents] = useState<Set<string>>(
    new Set(presetStudents),
  );
  const [skills, setSkills] = useState<string[]>(
    presetSkill ? [presetSkill] : [],
  );
  const [onlyThese, setOnlyThese] = useState(false);
  const [length, setLength] = useState<FocusLength>("friday");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const groups = groupsFor(detail, subject);
  const targets =
    scope === "group"
      ? group
        ? [group]
        : []
      : scope === "student"
        ? [...students]
        : [];
  const needsTarget = scope !== "class" && targets.length === 0;
  const customIso = length === "custom" ? nzLocalToIso(custom) : null;
  const ready =
    skills.length > 0 &&
    !needsTarget &&
    (length !== "custom" || customIso !== null);

  function who(): string {
    if (scope === "class") return "the whole class";
    if (scope === "group")
      return `the ${groups.find((g) => g.id === group)?.name ?? ""} group`;
    return `${students.size} student${students.size === 1 ? "" : "s"}`;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setDone(null);
    try {
      await setFocus({
        classId,
        scope,
        targets,
        skills,
        onlyThese,
        length,
        custom: customIso ?? undefined,
      });
      setDone(
        `Focus has been set for ${who()} (${focusSkillNames(skills)}) ${endWords(length, customIso)}.`,
      );
      onSet();
      setSkills([]);
      setStudents(new Set());
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="set-title">
      <h2 id="set-title" className="panel__title">
        Set a focus
      </h2>
      <form className="set-focus__form" onSubmit={(e) => void submit(e)}>
        <fieldset>
          <legend>Who is it for?</legend>
          <div className="set-focus__options">
            <label>
              <input
                type="radio"
                name="focus-scope"
                checked={scope === "class"}
                onChange={() => setScope("class")}
              />{" "}
              The whole class
            </label>
            <label>
              <input
                type="radio"
                name="focus-scope"
                checked={scope === "group"}
                onChange={() => setScope("group")}
                disabled={groups.length === 0}
              />{" "}
              A group
              {groups.length === 0 &&
                ` (make a ${subject} group on Class set-up first)`}
            </label>
            <label>
              <input
                type="radio"
                name="focus-scope"
                checked={scope === "student"}
                onChange={() => setScope("student")}
                disabled={detail.members.length === 0}
              />{" "}
              Some students
            </label>
          </div>
          {scope === "group" && (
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
          {scope === "student" && (
            <ul className="set-focus__students" aria-label="Students">
              {detail.members.map((m) => (
                <li key={m.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={students.has(m.id)}
                      onChange={() => {
                        const next = new Set(students);
                        if (next.has(m.id)) next.delete(m.id);
                        else next.add(m.id);
                        setStudents(next);
                      }}
                    />{" "}
                    {m.name}
                    {groupOf(m, subject).name && <span className="tag">{groupOf(m, subject).name}</span>}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <SkillPicker
          value={skills}
          onChange={(next) => {
            setSkills(next);
            setDone(null);
          }}
          legend={subject === "maths" ? "What maths?" : "What literacy?"}
          subject={subject}
          teacher
        />
        <label className="classes__check">
          <input
            type="checkbox"
            checked={onlyThese}
            onChange={(e) => setOnlyThese(e.target.checked)}
          />{" "}
          Only these skills. Leave this off and earlier skills still come up as
          review (about a third of the questions).
        </label>

        <LengthPicker
          value={length}
          custom={custom}
          onChange={setLength}
          onCustom={setCustom}
        />

        <div className="set-focus__row">
          <button
            type="submit"
            className="button button--primary"
            disabled={!ready || busy}
          >
            Set focus
          </button>
          {done ? (
            <span className="set-focus__done" role="status">
              ✓ {done}
            </span>
          ) : (
            !ready && (
              <span className="class-panel__hint">
                {skills.length === 0
                  ? "Pick at least one skill."
                  : needsTarget
                    ? scope === "group"
                      ? "Pick a group."
                      : "Pick at least one student."
                    : "Pick an end time."}
              </span>
            )
          )}
        </div>
      </form>
    </section>
  );
}
