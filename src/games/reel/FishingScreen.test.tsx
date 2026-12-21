import { tideAt } from '../../../shared/reel/extras';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { botReel } from '../../../shared/reel/bot';
import { emptyProgress } from '../../../shared/reel/collection';
import { encodeInputs, newFight, stepFight } from '../../../shared/reel/fight';
import { memoryServices } from '../../../shared/reel/memoryServices';
import { handleReel, type FinishReply, type LoadReply, type StartReply } from '../../../shared/reel/server';
import { Dock } from './Dock';
import { fromServer } from './serverBackend';

describe('Reel Bay trip', () => {
  it('a trip played as FishingScreen plays it (one question per bite, the fight stepped and recorded) is the one the server replays', async () => {
    let clock = Date.UTC(2026, 11, 20, 0, 0);
    const services = memoryServices({ now: () => clock });
    const backend = fromServer((body) => handleReel(services, 'pupil', body));
    const start = (await handleReel(services, 'pupil', { type: 'start', spot: 'wharf', time: 'morning' })).body as unknown as StartReply;
    expect(start.firstTrip).toBe(true);
    expect(start.questions).toHaveLength(start.bites.length);

    const fights: string[] = [];
    const live: string[] = [];
    for (const [slot, b] of start.bites.entries()) {
      // The first bite is answered right (the server's own answer); the rest are answered wrong and the fish steals the bait.
      const q = services.data.runs[0].run.questions[slot];
      const marked = await backend.answer(start.seed, slot, slot === 0 ? q.answer : q.answer + 1, 3000);
      expect(marked.correct).toBe(slot === 0);
      if (!marked.correct) {
        fights.push('');
        live.push('missed');
        continue;
      }
      const f = newFight(b, start.stats, { gentle: start.gentle, safe: start.firstTrip });
      const reels: boolean[] = [];
      while (f.state === 'fighting' && f.steps < 3000) {
        const reeling = botReel(f);
        reels.push(reeling);
        stepFight(f, reeling);
        clock += 1000 / 30;
      }
      fights.push(encodeInputs(reels));
      live.push(f.state);
    }
    expect(live[0]).toBe('caught');
    const done = (await backend.finish(start.seed, fights)) as FinishReply;
    expect(done.results.map((r) => r.outcome)).toEqual(live);
    expect(done.coins).toBeGreaterThan(0);
    expect(done.progress.trips).toBe(1);
    expect(done.progress.guideDone).toBe(true);
    // the dock opens the Wharf and says what opens each locked spot
    {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
      const loaded: LoadReply = {
        enabled: true, maths: true, gentle: false, progress: { ...emptyProgress(), trips: 1, coins: 120 }, today: '2026-12-20', nextStep: 'Try the Rocks: different fish live there', pointTripsLeft: 8,
        tide: tideAt(0), weather: { morning: 'sun', day: 'sun', evening: 'sun', night: 'sun' }, cleanBay: null, boost: false,
        moana: { id: 'fish5', text: 'Catch 5 fish.', n: 5 }, potReady: false, now: 0,
      };
      render(<Dock loaded={loaded} onGo={() => undefined} onShed={() => undefined} onLog={() => undefined} onHowTo={() => undefined} onCrabs={() => undefined} busy={false} error={null} />);
      expect(screen.getByRole('button', { name: /^The Wharf/ })).toBeEnabled();
      expect(screen.getByRole('button', { name: /The Harbour.*Locked: Buy the Dinghy to open/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: /The Deep.*Locked: Buy the Launch to open/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: /Night.*Locked: needs the lantern/ })).toBeDisabled();
      expect(screen.getByRole('button', { name: /Go fishing: The Wharf, Morning/ })).toBeEnabled();
      expect(screen.getByText('Try the Rocks: different fish live there')).toBeInTheDocument();
    }
  });
});

describe('whereToFish', () => {
  it('sends crabs to the Rock Pools', async () => {
    const { whereToFish } = await import('./FishLog');
    expect(whereToFish('redcrab')).toBe('Scoop it up in the Rock Pools');
  });
});
