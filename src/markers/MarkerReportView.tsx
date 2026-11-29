/**
 * One pupil's progress marker report, as a page that also prints (the rules are in shared/report/markerEvidence.ts).
 * Every marker of the pupil's own year is shown, with the ladder steps that count towards it and the numbers behind
 * each; markers with nothing yet say so. Markers of other years are left off unless asked for, and then show only where
 * there is evidence.
 */
import { evidenceText, EVIDENCE, LEVEL_WORDS, markerSummary, type MarkerEvidence, type MarkerReport, type StepEvidence } from '../../shared/report/markerEvidence';
import type { MarkerYear } from '../../shared/report/ladderMarkers';

const YEAR_NAMES: Record<MarkerYear, string> = { '6M': 'First 6 months', Y1: 'Year 1', Y2: 'Year 2', Y3: 'Year 3', Y4: 'Year 4', Y5: 'Year 5', Y6: 'Year 6', Y7: 'Year 7', Y8: 'Year 8' };
const day = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' }) : '');
const shortId = (id: string) => id.replace('MA.', '');

function StepRow({ e, related }: { e: StepEvidence; related?: boolean }) {
  return (
    <li className={`mk-step mk-step--${e.level}${related ? ' mk-step--related' : ''}`}>
      <span className={`mk-level mk-level--${e.level}`}>{LEVEL_WORDS[e.level]}</span>
      <span className="mk-step__body">
        <span className="mk-step__name">
          {e.step.label}
          <span className="mk-step__link">{related ? 'related only' : `${e.link.strength} link`}</span>
        </span>
        <span className="mk-step__numbers">
          {evidenceText(e)}
          {e.last ? ` · last ${day(e.last)}` : ''}
        </span>
        <span className="mk-step__why">{e.link.why}</span>
      </span>
    </li>
  );
}

function Marker({ m }: { m: MarkerEvidence }) {
  const tone = m.noStep ? 'nostep' : m.best;
  const related = m.related.filter((e) => e.level !== 'none');
  return (
    <article className={`mk-marker mk-marker--${tone}`} aria-label={shortId(m.marker.id)}>
      <header className="mk-marker__head">
        <span className="mk-marker__id">{shortId(m.marker.id)}</span>
        <span className="mk-marker__strand">{m.marker.strand}</span>
        <span className={`mk-marker__sum mk-marker__sum--${tone}`}>{markerSummary(m)}</span>
      </header>
      <p className="mk-marker__text">{m.marker.text}</p>
      {m.steps.length > 0 && (
        <ul className="mk-steps">
          {m.steps.map((e) => (
            <StepRow key={e.step.id} e={e} />
          ))}
        </ul>
      )}
      {related.length > 0 && (
        <ul className="mk-steps mk-steps--related">
          {related.map((e) => (
            <StepRow key={e.step.id} e={e} related />
          ))}
        </ul>
      )}
    </article>
  );
}

/** `otherYears` adds the markers of other years that have evidence (James, 29 Nov 2026: own year only unless a box is ticked). */
export function MarkerReportView({ report, today, otherYears: showOther = false }: { report: MarkerReport; today?: string; otherYears?: boolean }) {
  const { pupil, own } = report;
  const withEvidence = own.filter((m) => m.best !== 'none').length;
  const cannot = own.filter((m) => m.noStep).length;
  const yearName = pupil.year === null ? 'Year not set' : pupil.year === 0 ? 'New entrant' : `Year ${pupil.year}`;
  const yearWords = pupil.year !== null && pupil.yearBy === 'pupil' ? `Says ${yearName}` : yearName;
  const otherYears = showOther ? [...new Set(report.other.map((m) => m.marker.year))] : [];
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
          <strong>Maths progress markers</strong>
          <span>Evidence from the maths ladder{today ? ` · ${day(today)}` : ''}</span>
        </div>
      </header>

      <p className="mk-window">
        {report.answers === 0
          ? 'No maths answers are saved for this pupil yet.'
          : `${report.answers.toLocaleString('en-NZ')} answers from ${day(report.firstDay)} to ${day(report.lastDay)}. ${report.countedAnswers.toLocaleString('en-NZ')} of them are on ladder steps that count towards a marker.`}
      </p>

      {own.length > 0 ? (
        <section aria-label="Own year">
          <h3 className="mk-section">
            {report.ownYears.map((y) => YEAR_NAMES[y]).join(' and ')} markers
            <span className="mk-section__count">
              evidence towards {withEvidence} of {own.length}
              {cannot ? ` · ${cannot} with no ladder step that counts` : ''}
            </span>
          </h3>
          <div className="mk-markers">
            {own.map((m) => (
              <Marker key={m.marker.id} m={m} />
            ))}
          </div>
        </section>
      ) : (
        <p className="mk-window">This pupil’s year isn’t set, so there are no own-year markers to list. Set it on the Students tab, or tick “Show other years”.</p>
      )}

      {otherYears.map((y) => (
        <section key={y} aria-label={YEAR_NAMES[y]}>
          <h3 className="mk-section">
            {YEAR_NAMES[y]} markers <span className="mk-section__count">only those with evidence</span>
          </h3>
          <div className="mk-markers">
            {report.other
              .filter((m) => m.marker.year === y)
              .map((m) => (
                <Marker key={m.marker.id} m={m} />
              ))}
          </div>
        </section>
      ))}

      <footer className="mk-foot">
        <p>
          <b>Strong</b>: {Math.round(EVIDENCE.secureShare * 100)}% of the step’s facts are secure (right at least twice in a row). <b>Some</b>: at least{' '}
          {EVIDENCE.someAnswers} answers and {Math.round(EVIDENCE.someRight * 100)}% right. <b>Started</b>: fewer answers or less right.
        </p>
        <p>
          This is evidence towards a marker, not proof it is met: markers also ask pupils to explain, use materials and solve problems, which game answers can’t
          show. Made by fixed rules from Games Hub maths records. Game records start again each New Season.
        </p>
      </footer>
    </div>
  );
}
