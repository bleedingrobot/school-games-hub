/**
 * The printable A4 paper sheet: only the paper parts the teacher chose for this sitting, each with its booklet number
 * ("Question 5(a)") so it matches the on-screen card, the full question, its pictures at the booklet's size and room to
 * work. Name and Date and the title repeat at the top of every page (the table head repeats when printed). Black-and-white
 * friendly; no question is split across pages. Print at 100% (actual size) so the ruler and cm grid measure true.
 */
import type { Assessment } from '../../shared/assessments/types';
import { partLabel, type PartRef } from '../../shared/assessments';
import { Diagram } from './diagrams';
import { TableView, tableHasBoxes } from './parts';

export const PRINT_NOTE = 'Print at 100% (actual size), so the ruler and the 1 cm grid measure true.';

export function PaperSheet({ assessment, parts }: { assessment: Assessment; parts: PartRef[] }) {
  return (
    <div className="asmt-sheet">
      <table className="asmt-sheet__frame">
        <thead>
          <tr>
            <td>
              <div className="asmt-sheet__head">
                <div className="asmt-sheet__title">{assessment.title}: paper sheet</div>
                <div className="asmt-sheet__who">
                  <span>
                    Name: <span className="asmt-sheet__line asmt-sheet__line--name" />
                  </span>
                  <span>
                    Date: <span className="asmt-sheet__line asmt-sheet__line--date" />
                  </span>
                </div>
              </div>
            </td>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <p className="asmt-sheet__intro">Do these questions on this sheet. You need a pencil, a ruler and a protractor. Hand it to your teacher when you finish.</p>
              {parts.map(({ question, part }) => {
                const extraTable = question.table && !tableHasBoxes(question.table) ? question.table : null;
                return (
                  <section key={part.id} className="asmt-sheet__part">
                    <h3 className="asmt-sheet__label">{partLabel(question, part)}</h3>
                    {question.stem && <p className="asmt-sheet__stem">{question.stem}</p>}
                    {extraTable && <TableView question={question} table={extraTable} fill={() => ''} />}
                    {question.diagrams?.map((d, i) => <Diagram key={i} diagram={d} />)}
                    <p className="asmt-sheet__text">
                      {part.letter && <strong>({part.letter}) </strong>}
                      {part.paperText ?? part.text}
                    </p>
                    {part.diagram && <Diagram diagram={part.diagram} />}
                    {part.paper?.blank ? <div style={{ height: `${part.paper.blank}mm` }} /> : null}
                    {Array.from({ length: part.paper?.lines ?? 2 }, (_, i) => (
                      <div key={i} className="asmt-sheet__rule" />
                    ))}
                  </section>
                );
              })}
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td className="asmt-sheet__foot">{PRINT_NOTE}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
