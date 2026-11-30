/**
 * The assessment column of Maths > Progress markers (docs/ASSESSMENTS-PLAN.md stage 4): for one pupil, the newest
 * assessment evidence towards each marker, kept apart from the game evidence. Loaded only when a pupil is picked, so the
 * assessments' content stays out of the marker report's own code. Returns plain words for the report to show.
 */
import { getAssessment, partLabel } from '../../shared/assessments';
import { MARK_LABEL } from '../../shared/assessments/marking';
import { assessmentEvidence, LEVEL_LABEL } from '../../shared/assessments/report';
import { fetchPupilAssessments } from './data';

export interface AssessmentCell {
  /** strong | some | not-yet | waiting */
  level: string;
  label: string;
  title: string;
  when: string;
  parts: { label: string; mark: string }[];
}

export async function loadAssessmentColumn(pupil: string): Promise<Record<string, AssessmentCell>> {
  const sittings = await fetchPupilAssessments(pupil);
  const found = assessmentEvidence(sittings, getAssessment, pupil);
  const out: Record<string, AssessmentCell> = {};
  for (const [marker, e] of Object.entries(found)) {
    out[marker] = {
      level: e.level,
      label: LEVEL_LABEL[e.level],
      title: e.title,
      when: e.when,
      parts: e.parts.map((p) => ({ label: partLabel(p.ref.question, p.ref.part), mark: MARK_LABEL[p.final] })),
    };
  }
  return out;
}
