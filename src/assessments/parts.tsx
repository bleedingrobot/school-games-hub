/** Pieces shared by the assessment screens: mode badges and a question's table. */
import type { ReactNode } from 'react';
import type { AnswerBox, PartMode, Question, QuestionTable } from '../../shared/assessments/types';

export const MODE_LABEL: Record<PartMode, string> = {
  auto: 'Auto',
  choice: 'Multi choice',
  teacher: 'Teacher marks',
  paper: 'Paper',
};

export function ModeBadge({ mode, quiet }: { mode: PartMode; quiet?: boolean }) {
  return <span className={`asmt-badge asmt-badge--${mode}${quiet ? ' asmt-badge--quiet' : ''}`}>{MODE_LABEL[mode]}</span>;
}

/** The answer a box expects, in short, for the teacher. */
export function boxAnswer(b: AnswerBox): string {
  if (b.kind === 'choice') return b.options?.find((o) => o.correct)?.text ?? '';
  if (b.anyOf) return `any of ${b.anyOf.join(', ')}`;
  if (b.range) return `${b.range[0]}–${b.range[1]}${b.unit ?? ''}`;
  if (!b.accept?.length) return b.kind === 'text' ? 'teacher reads it' : 'see the key';
  const unit = b.unit && !/[a-z°³²]/i.test(b.accept[0].replace(/^[\d.\s,/:-]+/, '')) ? ` ${b.unit}` : '';
  return `${b.accept[0]}${unit}`;
}

/**
 * A question's table. A cell that is a box shows `fill(boxId)`: the key's answer on the preview, an input on the pupil's screen, or
 * nothing on the paper sheet.
 */
export function TableView({ question, table, fill }: { question: Question; table: QuestionTable; fill: (boxId: string) => ReactNode }) {
  const known = new Set(question.parts.flatMap((p) => p.boxes.map((b) => b.id)));
  const cell = (c: QuestionTable['rows'][number][number], key: number, head: boolean) => {
    if (typeof c === 'string') {
      const Tag = head ? 'th' : 'td';
      return <Tag key={key}>{c}</Tag>;
    }
    return (
      <td key={key} className="asmt-table__box">
        {known.has(c.box) ? fill(c.box) : '?'}
      </td>
    );
  };
  return (
    <table className={`asmt-table${table.wide ? ' asmt-table--wide' : ''}`}>
      {table.head && (
        <thead>
          <tr>{table.head.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
      )}
      <tbody>
        {table.rows.map((row, r) => (
          <tr key={r}>{row.map((c, i) => cell(c, i, !!table.sideways && i === 0))}</tr>
        ))}
      </tbody>
    </table>
  );
}

/** True when a question's table has gaps to fill (so it belongs to a part, not to the paper sheet). */
export const tableHasBoxes = (table: QuestionTable) => table.rows.some((row) => row.some((c) => typeof c !== 'string'));
