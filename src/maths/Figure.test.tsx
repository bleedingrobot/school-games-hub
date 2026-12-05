import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FIGURE_KINDS, isFigure, type Figure as Spec } from '../../shared/maths/figure';
import { Figure } from './Figure';

const SAMPLES: Spec[] = [
  { kind: 'triangle', angles: ['50°', '60°', '?'] },
  { kind: 'triangle', angles: ['70°', '70°', '?'], equal: 'two' },
  { kind: 'line', angles: ['115°', '?'] },
  { kind: 'point', angles: ['100°', '120°', '?'] },
  { kind: 'crossing', angles: ['40°', '?'] },
  { kind: 'right-angle', angles: ['35°', '?'] },
  { kind: 'rectangle', width: '6 cm', height: '4 cm', inside: '?' },
  { kind: 'triangle-area', base: '8 cm', height: '5 cm', inside: '?' },
  { kind: 'parallelogram', base: '9 m', height: '4 m', inside: '?' },
  { kind: 'trapezium', top: '4 cm', bottom: '10 cm', height: '5 cm', inside: '?' },
  { kind: 'cuboid', length: '5 cm', width: '3 cm', height: '2 cm' },
  { kind: 'cuboid', length: '3 cm', width: '', height: '', cube: true },
  { kind: 'prism', base: '6 cm', height: '4 cm', length: '10 cm' },
  { kind: 'circle', radius: '7 cm', diameter: '?' },
  { kind: 'polygon', sides: 6, label: '?' },
  { kind: 'compass', from: 'N', to: 'SE' },
  { kind: 'shape', name: 'kite' },
  { kind: 'shape', name: 'octagon' },
  { kind: 'shape', name: 'oval' },
  { kind: 'shape', name: 'semicircle' },
  { kind: 'solid', name: 'cone' },
  { kind: 'solid', name: 'pyramid' },
  { kind: 'solid', name: 'cylinder' },
  { kind: 'solid', name: 'cuboid' },
  { kind: 'solid', name: 'cube' },
  { kind: 'solid', name: 'sphere' },
  { kind: 'grid', size: 6, points: [{ x: 2, y: 3, label: '?' }] },
  { kind: 'spinner', parts: 8, shaded: 3 },
  { kind: 'angle', degrees: 130 },
  { kind: 'angle', degrees: 90 },
  { kind: 'angle', degrees: 250 },
  { kind: 'clock', hour: 7, minute: 25 },
  { kind: 'graph', type: 'bar', labels: ['Mon', 'Tue', 'Wed', 'Thu'], values: [6, 10, 4, 1], step: 1, title: 'Rain (mm)' },
  { kind: 'graph', type: 'bar', labels: ['Apple', 'Banana', 'Kiwi'], values: [15, 5, 20], step: 5 },
  { kind: 'graph', type: 'pictogram', labels: ['Kiri', 'Ben', 'Mere', 'Sione'], values: [8, 4, 2, 6], symbol: '⭐', each: 2 },
  { kind: 'graph', type: 'table', head: ['Name', 'Goals'], labels: ['Ari', 'Bo', 'Kiri', 'Leo', 'Tui'], values: [3, 0, 7, 2, 5] },
  { kind: 'scale', tool: 'ruler', from: 2, to: 7, thing: 'pencil' },
  { kind: 'scale', tool: 'ruler', from: 0, to: 6.5, thing: 'bar' },
  { kind: 'scale', tool: 'jug', max: 200, step: 10, label: 50, level: 70 },
  { kind: 'bag', items: [{ colour: 'red', n: 2 }, { colour: 'blue', n: 5 }, { colour: 'yellow', n: 1 }, { colour: 'purple', n: 3 }] },
  { kind: 'scale', tool: 'jug', max: 500, step: 50, label: 100, level: 350 },
];

describe('question pictures', () => {
  it('draws every kind, with the asked label highlighted', () => {
    expect(new Set(SAMPLES.map((s) => s.kind))).toEqual(new Set(FIGURE_KINDS));
    for (const f of SAMPLES) {
      const { container, unmount } = render(<Figure figure={f} />);
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(container.innerHTML).not.toContain('NaN');
      if (JSON.stringify(f).includes('?')) expect(container.querySelector('.fig__label--ask')).not.toBeNull();
      unmount();
    }
    // Only figures it can draw are shown.
    expect(isFigure({ kind: 'triangle', angles: ['', '', ''] })).toBe(true);
    expect(isFigure({ kind: 'hexagon-ish' })).toBe(false);
    expect(isFigure(null)).toBe(false);

    // Graphs and measuring tools (PAT skills): every number to read, and any it could only half draw is dropped.
    const text = (f: Spec) => {
      const { container, unmount } = render(<Figure figure={f} />);
      const out = [...container.querySelectorAll('text')].map((t) => t.textContent);
      const bars = container.querySelectorAll('rect').length;
      unmount();
      return { out, bars };
    };
    // A bar chart: a number on every gridline (0 to one step over the tallest bar), a label under each bar.
    const bar = text({ kind: 'graph', type: 'bar', labels: ['Mon', 'Tue', 'Wed'], values: [4, 10, 6], step: 2 });
    expect(bar.out).toEqual(expect.arrayContaining(['0', '2', '10', '12', 'Mon', 'Tue', 'Wed']));
    expect(bar.out).not.toContain('14');
    // A pictogram where each picture is 2: half as many pictures as the number, and the key.
    const picto = text({ kind: 'graph', type: 'pictogram', labels: ['Kiri', 'Ben', 'Mere'], values: [8, 4, 2], symbol: '⭐', each: 2 });
    expect(picto.out.filter((t) => t === '⭐')).toHaveLength(7);
    expect(picto.out).toContain('Each ⭐ = 2');
    // A table: the header and every name and number.
    const table = text({ kind: 'graph', type: 'table', head: ['Name', 'Goals'], labels: ['Ari', 'Bo', 'Kiri'], values: [3, 0, 7] });
    expect(table.out).toEqual(['Name', 'Goals', 'Ari', '3', 'Bo', '0', 'Kiri', '7']);
    // A ruler numbered 0 to 15; a jug numbered at every label mark.
    expect(text({ kind: 'scale', tool: 'ruler', from: 2, to: 7 }).out).toEqual(expect.arrayContaining(['0', '7', '15', 'cm']));
    expect(text({ kind: 'scale', tool: 'jug', max: 200, step: 10, label: 50, level: 70 }).out).toEqual(['50', '100', '150', '200', 'mL']);
    // Odd data is dropped, never half drawn.
    expect(isFigure({ kind: 'graph', type: 'bar', labels: ['A', 'B', 'C'], values: [1, 2], step: 1 })).toBe(false);
    expect(isFigure({ kind: 'graph', type: 'bar', labels: ['A', 'B', 'C'], values: [1, 2, 30], step: 1 })).toBe(false);
    expect(isFigure({ kind: 'graph', type: 'pictogram', labels: ['A', 'B', 'C'], values: [1, 2, 3], symbol: '⭐', each: 2 })).toBe(false);
    expect(isFigure({ kind: 'graph', type: 'table', labels: ['A', 'B', 'C'], values: [1, 2, 3] })).toBe(false);
    expect(isFigure({ kind: 'scale', tool: 'ruler', from: 7, to: 2 })).toBe(false);
    expect(isFigure({ kind: 'scale', tool: 'ruler', from: 0, to: 6.3 })).toBe(false);
    expect(isFigure({ kind: 'scale', tool: 'jug', max: 100, step: 10, label: 50, level: 170 })).toBe(false);
    expect(isFigure({ kind: 'scale', tool: 'jug', max: 1000, step: 10, label: 50, level: 70 })).toBe(false);
    expect(isFigure({ kind: 'scale', tool: 'jug', max: 200, step: 10, label: 50, level: 70 })).toBe(true);
  });
});
