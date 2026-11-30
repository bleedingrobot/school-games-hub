import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ASSESSMENTS } from '../../shared/assessments';
import type { DiagramRef } from '../../shared/assessments/types';
import { Diagram, DIAGRAM_IDS } from './diagrams';

it('every picture the assessments use is drawn, in millimetres so the paper sheet prints true', () => {
  const refs: DiagramRef[] = ASSESSMENTS.flatMap((a) =>
    a.questions.flatMap((q) => [
      ...(q.diagrams ?? []),
      ...q.parts.flatMap((p) => [...(p.diagram ? [p.diagram] : []), ...p.boxes.flatMap((b) => (b.options ?? []).flatMap((o) => (o.diagram ? [o.diagram] : [])))]),
    ]),
  );
  for (const ref of refs) {
    expect(DIAGRAM_IDS, ref.id).toContain(ref.id);
    expect(renderToStaticMarkup(<Diagram diagram={ref} />), ref.id).toMatch(/<svg[^>]* width="[\d.]+mm"/);
  }
});
