import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PulseEdges } from '../../data/pulse';

const edges: PulseEdges = {
  hasTerms: false,
  since: '2026-11-21',
  days: [
    {
      d: '2026-12-04',
      kind: 'school',
      pupils: [
        { id: 'a', part: 'before', name: 'Lord Puddle', realName: 'tessr', classes: 'Room 4', year: 6, games: [{ game: 'iron', from: '2026-12-03T18:35:00Z', to: '2026-12-03T18:40:00Z', n: 11 }] },
        { id: 'b', part: 'after', name: 'Sky Fox', realName: 'mikaj', classes: 'Room 2', year: 3, games: [{ game: 'placement', from: '2026-12-04T02:22:00Z', to: '2026-12-04T02:22:00Z', n: 1 }] },
      ],
    },
    { d: '2026-11-29', kind: 'sunday', pupils: [] },
  ],
};

vi.mock('../../data/pulse', async (orig) => ({
  ...(await orig<typeof import('../../data/pulse')>()),
  fetchPulseEdges: vi.fn(async () => edges),
}));

const { EdgesPanel, daySummary, edgeGameName } = await import('./Edges');

describe('before and after school panel', () => {
  it('counts each part of a school day and a Sunday', () => {
    expect(daySummary(edges.days[0])).toBe('1 before 8:15 · 1 after 3 pm');
    expect(daySummary({ d: '2026-11-29', kind: 'sunday', pupils: [edges.days[0].pupils[0]] })).toBe('0 pupils played');
  });

  it('names games, with a readable fallback', () => {
    expect(edgeGameName('placement')).toBe('Maths ladder');
    expect(edgeGameName('some-new-game')).toBe('Some new game');
  });

  it('shows real names, made-up names and NZ times', async () => {
    render(<EdgesPanel />);
    expect(await screen.findByText('tessr')).toBeTruthy();
    expect(screen.getByText('Lord Puddle')).toBeTruthy();
    expect(screen.getByText('7:35–7:40 am')).toBeTruthy();
    expect(screen.getByText('3:22 pm')).toBeTruthy();
    expect(screen.getByText(/every Monday to Friday counts/)).toBeTruthy();
  });
});
