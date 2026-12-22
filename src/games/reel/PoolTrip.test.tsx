import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { tideAt } from '../../../shared/reel/extras';
import type { StartReply } from '../../../shared/reel/server';
import { whereToFish } from './FishLog';
import { PoolTrip } from './PoolTrip';

describe('PoolTrip', () => {
  it('shows one rock for each cast and the low tide note, and the log sends crabs here', () => {
    expect(whereToFish('redcrab')).toBe('Scoop it up in the Rock Pools');
    const bites = Array.from({ length: 7 }, (_, i) => ({ fish: 'crab' as never, grams: 50, waitSteps: 0, fightSeed: i }));
    const start = { seed: 's', spot: 'pools', time: 'day', maths: false, bites, questions: [], tide: { ...tideAt(0), tide: 'low' } } as unknown as StartReply;
    render(<PoolTrip backend={{} as never} start={start} onFinished={vi.fn()} onLeave={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /Lift rock/ })).toHaveLength(7);
    expect(screen.getByText(/Low tide: 2 extra rocks/)).toBeTruthy();
  });
});
