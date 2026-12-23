/**
 * A student's own path along the maths ladder (docs/MATHS-FOCUS-PLAN.md section 5b): secure skills filled in, "You are here",
 * the rest greyed, and a line saying how far along they are. A small strip that opens into the whole path. Only their own
 * progress, no ranks, and skills have names, never year levels. Times-table skills open into their tables.
 */
import { useId, useState } from "react";
import { STEP_SECURE_SHARE } from "../../shared/maths/selector";
import { CAMPAIGN_STEPS } from "../../shared/maths/config";
import { parseFactKey, tableFacts } from "../../shared/maths/facts";
import type { LadderProgress, SkillProgress } from "../../shared/maths/ladder";
import type { FactStats } from "../../shared/maths/leitner";
import { LessonButton } from "./LessonButton";
import "./ladderPath.css";

/** How many stops the strip shows: a few behind the pupil and a few ahead. */
const NEAR = 10;

/** How a skill is shown: 'secure', 'past' (behind them, but not shown secure yet), 'here' (the one they're on) or 'next'. */
function state(p: SkillProgress): "secure" | "past" | "here" | "next" {
  // A skill beside the ladder that isn't secure yet was never skipped: it just isn't on the path. Show it not started.
  if (p.skill.inAuto === false && p.passedOver) return "next";
  return p.status === "secure"
    ? p.passedOver
      ? "past"
      : "secure"
    : p.status === "current"
      ? "here"
      : "next";
}

const STATE_TEXT = {
  secure: "Secure",
  past: "Skipped",
  here: "You are here",
  next: "Coming up",
} as const;
const SYMBOL = { secure: "✓", past: "↷", here: "▶", next: "" } as const;

/** The tables a skill covers (×3, ×4, ×8), with whether each one is secure (the same 70% rule as the skill). */
function tablesOf(
  p: SkillProgress,
  byKey: Map<string, FactStats>,
): { table: number; secure: boolean }[] {
  if (p.skill.table === undefined || p.skill.tablesStep === undefined) return [];
  const step = CAMPAIGN_STEPS[p.skill.tablesStep];
  if (!step) return [];
  return [p.skill.table].map((table) => {
    const keys = tableFacts(table).filter(
      (k) => parseFactKey(k)!.b <= (step.upTo ?? 12),
    );
    const share =
      keys.filter((k) => (byKey.get(k)?.box ?? 0) >= 2).length / keys.length;
    return {
      table,
      secure:
        (p.status === "secure" && !p.passedOver) || share >= STEP_SECURE_SHARE,
    };
  });
}

export function LadderPath({
  progress,
  facts,
  teacherSkills = [],
}: {
  progress: LadderProgress;
  facts: readonly FactStats[];
  /** The skill ids a teacher's focus is on, if one is running. */
  teacherSkills?: readonly string[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const built = progress.skills.filter(
    (p) => p.skill.built && !(p.status === "upcoming" && p.share === 1),
  );
  const byKey = new Map(facts.map((f) => [f.key, f]));
  const teacher = new Set(teacherSkills);
  const here = built.find((p) => p.status === "current");
  // Only the stretch round where they are: all 157 dots were over two phone screens of unlabelled circles. The whole path,
  // with names, is behind the button.
  const at = here ? built.indexOf(here) : built.length - 1;
  const from = Math.max(0, Math.min(at - 4, built.length - NEAR));
  const near = built.slice(from, from + NEAR);

  return (
    <div className="ladder-path">
      <p className="ladder-path__count">
        <strong>
          {progress.secureCount} of {progress.builtCount}
        </strong>{" "}
        skills secure
      </p>
      <ol className="ladder-path__strip" aria-label="My maths path">
        {near.map((p, i) => {
          const s = state(p);
          return (
            <li
              key={p.skill.id}
              className="ladder-path__stop"
              data-state={s}
              data-pick={teacher.has(p.skill.id) || undefined}
            >
              <span className="ladder-path__dot" aria-hidden="true">
                {SYMBOL[s]}
              </span>
              <span className="sr-only">
                {from + i + 1}. {p.skill.label}. {STATE_TEXT[s]}.
                {teacher.has(p.skill.id) ? " Your teacher’s pick." : ""}
              </span>
            </li>
          );
        })}
      </ol>
      {here ? (
        <p className="ladder-path__here">
          <strong>You are here:</strong> {here.skill.label}
        </p>
      ) : (
        <p className="ladder-path__here">
          You have every skill on the path secure. Brilliant!
        </p>
      )}
      {here && (
        <LessonButton
          skill={here.skill.id}
          className="lesson-button lesson-button--row"
        />
      )}
      {teacher.size > 0 && (
        <p className="ladder-path__pick">
          <span aria-hidden="true">⭐</span> Your teacher’s pick:{" "}
          {built
            .filter((p) => teacher.has(p.skill.id))
            .map((p) => p.skill.label.replace(/^Times tables: /, ""))
            .join(", ")}
        </p>
      )}
      <button
        type="button"
        className="button button--light-outline"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Hide my whole path" : "See my whole path"}
      </button>
      {open && (
        <ol id={panelId} className="ladder-path__list">
          {built.map((p) => {
            const s = state(p);
            const tables = tablesOf(p, byKey);
            return (
              <li key={p.skill.id} className="ladder-path__row" data-state={s}>
                <span className="ladder-path__dot" aria-hidden="true">
                  {SYMBOL[s]}
                </span>
                <span className="ladder-path__what">
                  <span className="ladder-path__name">{p.skill.label}</span>
                  <span className="ladder-path__state">
                    {STATE_TEXT[s]}
                    {teacher.has(p.skill.id) && " · Your teacher’s pick"}
                  </span>
                  {tables.length > 0 && (
                    <ul
                      className="ladder-path__tables"
                      aria-label="Tables in this skill"
                    >
                      {tables.map((t) => (
                        <li key={t.table} data-secure={t.secure || undefined}>
                          ×{t.table}
                          <span className="sr-only">
                            {t.secure ? " secure" : " not yet"}
                          </span>
                          <span aria-hidden="true">{t.secure ? " ✓" : ""}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <LessonButton
                    skill={p.skill.id}
                    className="lesson-button lesson-button--row"
                  />
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
