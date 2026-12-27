/**
 * One pupil's progress marker report, as a page that also prints (the rules are in shared/report/markerEvidence.ts, and
 * literacyMarkers.ts for reading and writing). Maths, reading and writing are the same screen with their own words.
 * Every marker of the pupil's own year is shown, with the ladder steps that count towards it and the numbers behind
 * each; markers with nothing yet say so. Markers of other years are left off unless asked for, and then show only where
 * there is evidence.
 */
import { evidenceText, EVIDENCE, LEVEL_WORDS, markerReport, markerSummary, type EvidenceLevel, type MarkerEvidence, type MarkerReport, type ReportPupil, type SpellingTests, type StepEvidence } from '../../shared/report/markerEvidence';
import { literacyMarkerReport, practiceSummary, practiceText, PRACTICE_WORDS, spellingMarkerOf, type LiteracySubject } from '../../shared/report/literacyMarkers';
import type { MarkerYear } from '../../shared/report/ladderMarkers';

/**
 * The maths assessment column (docs/ASSESSMENTS-PLAN.md stage 4), kept apart from the game evidence: marker id to the
 * newest assessment's level for it, in words. Null while it loads. The column shows only when a marker on the page has a result
 * (James, 28 Dec 2026).
 */
export type AssessmentColumn = Record<string, { level: string; label: string; title: string; when: string; parts: { label: string; mark: string }[] }>;
const whenOf = (iso: string) => new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' });

const YEAR_NAMES: Record<MarkerYear, string> = { '6M': 'First 6 months', Y1: 'Year 1', Y2: 'Year 2', Y3: 'Year 3', Y4: 'Year 4', Y5: 'Year 5', Y6: 'Year 6', Y7: 'Year 7', Y8: 'Year 8' };
const day = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' }) : '');

export type MarkerSubject = 'maths' | LiteracySubject;
export const SUBJECT_NAMES: Record<MarkerSubject, string> = { maths: 'Maths', reading: 'Reading', writing: 'Writing' };

/** What a subject's report says: maths gives evidence, and literacy gives practice (never proof). */
interface Words {
  levels: Record<EvidenceLevel, string>;
  numbers: (e: StepEvidence) => string;
  summary: (m: MarkerEvidence) => string;
}
const wordsOf = (subject: MarkerSubject): Words =>
  subject === 'maths'
    ? { levels: LEVEL_WORDS, numbers: evidenceText, summary: markerSummary }
    : { levels: PRACTICE_WORDS, numbers: practiceText, summary: (m) => practiceSummary(m, subject) };

/** The writing markers have no official codes ("W." ids are only ours), so none is shown. */
const shortId = (id: string) => (id.startsWith('W.') ? '' : id.replace(/^(MA|RA)\./, ''));

function StepRow({ e, words, related }: { e: StepEvidence; words: Words; related?: boolean }) {
  return (
    <li className={`mk-step mk-step--${e.level}${related ? ' mk-step--related' : ''}`}>
      <span className={`mk-level mk-level--${e.level}`}>{words.levels[e.level]}</span>
      <span className="mk-step__body">
        <span className="mk-step__name">
          {e.step.label}
          <span className="mk-step__link">{related ? 'related only' : `${e.link.strength} link`}</span>
        </span>
        <span className="mk-step__numbers">
          {words.numbers(e)}
          {e.last ? ` · last ${day(e.last)}` : ''}
        </span>
        <span className="mk-step__why">{e.link.why}</span>
      </span>
    </li>
  );
}

function AssessmentCellView({ cell }: { cell: AssessmentColumn[string] | undefined }) {
  if (!cell) return <p className="mk-assess mk-assess--none">Not assessed</p>;
  return (
    <div className={`mk-assess mk-assess--${cell.level}`}>
      <span className="mk-assess__level">{cell.label}</span>
      <span className="mk-assess__when">
        {cell.title.replace(' Maths Assessment', '')}, {whenOf(cell.when)}
      </span>
      <ul className="mk-assess__parts">
        {cell.parts.map((p) => (
          <li key={p.label}>
            {p.label.replace('Question ', 'Q')}: {p.mark}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Typed whole words, so they say more about spelling than a tap. Beside the level, never in it: the lists aren't matched to markers. */
function SpellingRow({ tests }: { tests: SpellingTests }) {
  return (
    <li className="mk-step mk-step--tests">
      <span className="mk-level mk-level--tests">Tests</span>
      <span className="mk-step__body">
        <span className="mk-step__name">Weekly spelling tests</span>
        <span className="mk-step__numbers">
          {tests.right} of {tests.words} words right over {tests.tests} {tests.tests === 1 ? 'test' : 'tests'}
          {tests.last ? ` · last ${day(tests.last)}` : ''}
        </span>
        <span className="mk-step__why">They typed the whole word. Shown beside the levels, never counted in them.</span>
      </span>
    </li>
  );
}

function Marker({ m, words, assessments, tests }: { m: MarkerEvidence; words: Words; assessments?: AssessmentColumn; tests?: SpellingTests | null }) {
  const tone = m.noStep ? 'nostep' : m.best;
  const related = m.related.filter((e) => e.level !== 'none');
  const withColumn = assessments !== undefined;
  return (
    <article className={`mk-marker mk-marker--${tone}${withColumn ? ' mk-marker--cols' : ''}`} aria-label={shortId(m.marker.id) || m.marker.text}>
      <div className="mk-marker__games">
      <header className="mk-marker__head">
        {shortId(m.marker.id) && <span className="mk-marker__id">{shortId(m.marker.id)}</span>}
        <span className="mk-marker__strand">{m.marker.strand}</span>
        <span className={`mk-marker__sum mk-marker__sum--${tone}`}>{words.summary(m)}</span>
      </header>
      <p className="mk-marker__text">{m.marker.text}</p>
      {(m.steps.length > 0 || tests) && (
        <ul className="mk-steps">
          {m.steps.map((e) => (
            <StepRow key={e.step.id} e={e} words={words} />
          ))}
          {tests && <SpellingRow tests={tests} />}
        </ul>
      )}
      {related.length > 0 && (
        <ul className="mk-steps mk-steps--related">
          {related.map((e) => (
            <StepRow key={e.step.id} e={e} words={words} related />
          ))}
        </ul>
      )}
      </div>
      {withColumn && (
        <aside className="mk-marker__assess" aria-label="Assessment">
          <span className="mk-marker__assess-head">Assessment</span>
          <AssessmentCellView cell={assessments[m.marker.id]} />
        </aside>
      )}
    </article>
  );
}

/** One subject's markers: the numbers behind them, the pupil's own year, then other years when asked for. */
function SubjectReport({ subject, report, showOther, assessments, tests, alone }: { subject: MarkerSubject; report: MarkerReport; showOther: boolean; assessments?: AssessmentColumn; tests?: SpellingTests | null; alone: boolean }) {
  const { own } = report;
  const words = wordsOf(subject);
  const maths = subject === 'maths';
  const withEvidence = own.filter((m) => m.best !== 'none').length;
  const cannot = own.filter((m) => m.noStep).length;
  const testsAt = tests ? spellingMarkerOf(report) : null;
  const otherYears = showOther ? [...new Set(report.other.map((m) => m.marker.year))] : [];
  const region = (name: string) => (maths ? name : `${name}, ${subject}`);
  return (
    <div className="mk-subject">
      {!alone && <h2 className="mk-subject__name">{SUBJECT_NAMES[subject]}</h2>}
      <p className="mk-window">
        {report.answers === 0
          ? `No ${subject} answers are saved for this pupil yet.`
          : `${report.answers.toLocaleString('en-NZ')} answers from ${day(report.firstDay)} to ${day(report.lastDay)}. ${report.countedAnswers.toLocaleString('en-NZ')} of them are on ${maths ? 'ladder steps' : 'skills'} that count towards a marker.`}
      </p>
      {own.length > 0 ? (
        <section aria-label={region('Own year')}>
          <h3 className="mk-section">
            {report.ownYears.map((y) => YEAR_NAMES[y]).join(' and ')} {maths ? '' : `${subject} `}markers
            <span className="mk-section__count">
              {maths ? 'evidence' : 'practice'} towards {withEvidence} of {own.length}
              {cannot ? ` · ${cannot} ${maths ? 'with no direct evidence step' : 'Games Hub can’t show'}` : ''}
            </span>
          </h3>
          <div className="mk-markers">
            {own.map((m) => (
              <Marker key={m.marker.id} m={m} words={words} assessments={assessments} tests={m.marker.id === testsAt ? tests : null} />
            ))}
          </div>
        </section>
      ) : (
        <p className="mk-window">This pupil’s year isn’t set, so there are no own-year markers to list. Set it on the Students tab, or tick “Show other years”.</p>
      )}
      {otherYears.map((y) => (
        <section key={y} aria-label={region(YEAR_NAMES[y])}>
          <h3 className="mk-section">
            {YEAR_NAMES[y]} {maths ? '' : `${subject} `}markers <span className="mk-section__count">only those with {maths ? 'evidence' : 'practice'}</span>
          </h3>
          <div className="mk-markers">
            {report.other
              .filter((m) => m.marker.year === y)
              .map((m) => (
                <Marker key={m.marker.id} m={m} words={words} assessments={assessments} />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** The assessment results, when any marker on the page has one. */
const columnFor = (report: MarkerReport, showOther: boolean, found?: AssessmentColumn | null): AssessmentColumn | undefined =>
  found && [...report.own, ...(showOther ? report.other : [])].some((m) => found[m.marker.id]) ? found : undefined;

/** `otherYears` adds the markers of other years that have evidence (James, 29 Nov 2026: own year only unless a box is ticked). */
export function MarkerReportView({
  pupil,
  subjects,
  today,
  otherYears = false,
  assessments,
}: {
  pupil: ReportPupil;
  subjects: readonly MarkerSubject[];
  today?: string;
  otherYears?: boolean;
  /** The maths assessment results, null while they load. */
  assessments?: AssessmentColumn | null;
}) {
  const yearName = pupil.year === null ? 'Year not set' : pupil.year === 0 ? 'New entrant' : `Year ${pupil.year}`;
  const yearWords = pupil.year !== null && pupil.yearBy === 'pupil' ? `Says ${yearName}` : yearName;
  const maths = subjects.includes('maths');
  const literacy = subjects.some((s) => s !== 'maths');
  const mathsReport = maths ? markerReport(pupil) : null;
  const column = mathsReport ? columnFor(mathsReport, otherYears, assessments) : undefined;
  const share = Math.round(EVIDENCE.secureShare * 100);
  const right = Math.round(EVIDENCE.someRight * 100);
  return (
    <div className="mk-report">
      <header className="mk-head">
        <div>
          <h2 className="mk-head__name">{pupil.realName ?? pupil.name}</h2>
          <p className="mk-head__facts">
            {pupil.realName && <span>{pupil.name}</span>}
            <span>{pupil.classes.length ? pupil.classes.join(', ') : 'Not in a class'}</span>
            <span>{yearWords}</span>
          </p>
        </div>
        <div className="mk-head__right">
          <strong>{subjects.length > 1 ? 'Progress markers' : `${SUBJECT_NAMES[subjects[0]]} progress markers`}</strong>
          <span>
            {[maths && 'Evidence from the maths ladder', literacy && 'Practice on the literacy ladder'].filter(Boolean).join(' · ')}
            {today ? ` · ${day(today)}` : ''}
          </span>
        </div>
      </header>

      {subjects.map((subject) => (
        <SubjectReport
          key={subject}
          subject={subject}
          report={subject === 'maths' ? mathsReport! : literacyMarkerReport(pupil, subject)}
          showOther={otherYears}
          assessments={subject === 'maths' ? column : undefined}
          tests={subject === 'writing' ? pupil.spelling : null}
          alone={subjects.length === 1}
        />
      ))}

      <footer className="mk-foot">
        {maths && (
          <>
            <p>
              {literacy && 'Maths. '}
              <b>Strong</b>: {share}% of the step’s facts are secure (right at least twice in a row). <b>Some</b>: at least {EVIDENCE.someAnswers} answers and{' '}
              {right}% right. <b>Started</b>: fewer answers or less right.
            </p>
            {column && (
              <p>
                The Assessment column is the newest Year 5 or 6 maths assessment, kept apart from the game evidence: Strong when at least 80% of the
                marker’s parts were Correct, Some when half or more were Correct or Partly.
              </p>
            )}
            <p>
              This is evidence towards a marker, not proof it is met: markers also ask pupils to explain, use materials and solve problems, which game answers
              can’t show. Made by fixed rules from Games Hub maths records. Game records start again each New Season.
            </p>
          </>
        )}
        {literacy && (
          <>
            <p>
              {maths && 'Reading and writing. '}
              <b>Secure</b>: {share}% of the skill’s question types are secure (right three times in a row). <b>Going well</b>: at least {EVIDENCE.someAnswers}{' '}
              answers and {right}% right. <b>Started</b>: fewer answers or less right.
            </p>
            <p>
              This is practice towards a marker, not proof it is met. Answers in a game can’t show reading aloud, explaining or a pupil’s own writing. Made by
              fixed rules from Games Hub literacy records.
            </p>
          </>
        )}
      </footer>
    </div>
  );
}
