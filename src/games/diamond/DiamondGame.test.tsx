import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DiamondGame } from './DiamondGame';
import { trialBackend } from './trialBackend';

describe('Diamond Drop screens', () => {
  // jsdom has no canvas: the pictures just don't draw.
  beforeAll(() => void vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null));
  // The level's clock is held still (no animation frames), so the Drop always counts at tick 0: on a slow machine a
  // frame or two could run before the click and the claw would have swung on.
  beforeAll(() => void vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(0));

  it('guides a new pupil’s first go, records a Drop, and reaches the level end screen with the server’s replay; hatches a Dig Pet and starts Treat Time; fights a boss from the Boss Hall', async () => {
    localStorage.clear();
    const u = userEvent.setup();
    // Each new level needs a seed of its own: 0.25 first, then others.
    let seeds = 0;
    const trial = trialBackend({ now: () => Date.UTC(2026, 10, 2, 22), random: () => (seeds++ === 0 ? 0.25 : 0.25 + seeds / 100) });
    render(<DiamondGame backend={trial.backend} />);
    await u.click(await screen.findByRole('button', { name: 'Play level 1' }));
    // The play screen's heading has focus, and the first go's big quartz is straight below the claw.
    expect(await screen.findByRole('heading', { name: /Level 1/, level: 2 })).toHaveFocus();
    // Nugget's guided first go follows what the pupil does, so it moves on as soon as they Drop.
    expect(screen.getByText(/Press Drop when it points straight down/)).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Drop' }));
    expect(screen.queryByText(/Press Drop when it points straight down/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Skip the guide' })).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Pause' }));
    await u.click(screen.getByRole('button', { name: 'Leave this level' }));
    expect(await screen.findByRole('heading', { name: 'So close!', level: 2 })).toHaveFocus();
    const end = trial.log.find((r) => r.type === 'levelEnd')!.body as { drops: number[] };
    expect(end.drops).toEqual([0]);
    // The replay brought up the big quartz from that one Drop.
    expect(screen.getByText(/Quartz × 1/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'On to the shop' })).toBeInTheDocument();
    // The quartz also dropped into the Gem Pouch, shown at the Jeweller's Bench (a Quartz Ring needs 5).
    await u.click(screen.getByRole('button', { name: 'Level map' }));
    await u.click(await screen.findByRole('button', { name: /Jeweller’s Bench/ }));
    expect(await screen.findByRole('heading', { name: 'Jeweller’s Bench', level: 2 })).toHaveFocus();
    expect(screen.getByText('Quartz × 1')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Make it!' })[0]).toBeDisabled();
    cleanup();

    // Dig Pets: past level 5 the Pet tile has an egg; hatch a kiwi, then Treat Time asks its first question.
    const pets = trialBackend({ now: () => Date.UTC(2026, 11, 16, 22), random: () => 0.5 });
    pets.tools.pet(0);
    render(<DiamondGame backend={pets.backend} />);
    await u.click(await screen.findByRole('button', { name: /Pet\s*Egg!/ }));
    await u.click(await screen.findByRole('button', { name: 'Hatch it!' }));
    await u.click(screen.getByRole('button', { name: 'Hatch a Kiwi' }));
    expect(await screen.findByText(/Your egg hatched/)).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Treat Time!' }));
    expect(await screen.findByText(/Question 1 of 5/)).toBeInTheDocument();
    expect(pets.log.map((r) => r.type)).toEqual(['load', 'hatch', 'treat']);

    // Burrow Boss: with every part passed, the Boss Hall lists all four bosses; a rematch with Grumble shows his health
    // bar, and leaving ends the fight with the server's replay.
    cleanup();
    trial.tools.bosses(1);
    render(<DiamondGame backend={trial.backend} />);
    await u.click(await screen.findByRole('button', { name: /Boss Hall/ }));
    expect(await screen.findByRole('heading', { name: 'Boss Hall', level: 2 })).toHaveFocus();
    expect(screen.getAllByRole('button', { name: 'Fight!' })).toHaveLength(3);
    await u.click(screen.getByRole('button', { name: 'Rematch' }));
    expect(await screen.findByRole('heading', { name: /Grumble/, level: 2 })).toHaveFocus();
    expect(screen.getByRole('img', { name: 'Grumble: 6 of 6 hits left' })).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Pause' }));
    await u.click(screen.getByRole('button', { name: 'Leave this level' }));
    expect(await screen.findByRole('heading', { name: 'Grumble is still standing!', level: 2 })).toHaveFocus();
    expect(trial.log.filter((r) => r.type === 'levelStart').map((r) => (r.body as { level: number }).level)).toEqual([1, 101]);
  });
});
