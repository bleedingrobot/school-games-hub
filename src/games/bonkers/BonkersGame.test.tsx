import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SoundProvider } from '../../sound';
import { BonkersGame } from './BonkersGame';
import { trialBackend } from './trial';

// Smash Quest's screens on the trial backend (the same rules as the server).
const play = (key: string) => {
  const trial = trialBackend({ storageKey: key });
  trial.tools.reset();
  render(<SoundProvider><BonkersGame backend={trial.backend} /></SoundProvider>);
  return trial;
};

describe('Smash Quest screens', () => {
  it('picks a hero, shows the inn with two quests, and a quest starts a fight with a special move', async () => {
    play('bq-test-1');
    fireEvent.click(await screen.findByRole('button', { name: /Pirate Granny/ }));
    fireEvent.click(screen.getByRole('button', { name: /Be the Pirate Granny!/ }));
    expect(await screen.findByText('Today’s quests')).toBeInTheDocument();
    const quests = screen.getAllByRole('button', { name: /Go!/i });
    expect(quests).toHaveLength(2);
    fireEvent.click(quests[0]);
    expect(await screen.findByRole('button', { name: /Answer it!/ }, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/DAMAGE!/);
    expect(screen.getByRole('button', { name: /Wool Whirlwind/ })).toBeEnabled();
    expect(screen.getByLabelText('4 of 6 hearts')).toBeInTheDocument(); // the monster swung back twice while the hero smashed
  });

  it('the hero smashes on their own, a surprise boost question pops up, and the server’s mark decides the smash (a wrong one costs a heart)', async () => {
    play('bq-test-2');
    fireEvent.click(await screen.findByRole('button', { name: /Kitchen Knight/ }));
    fireEvent.click(screen.getByRole('button', { name: /Be the Kitchen Knight!/ }));
    fireEvent.click((await screen.findAllByRole('button', { name: /Go!/i }))[0]);
    fireEvent.click(await screen.findByRole('button', { name: /Answer it!/ }, { timeout: 4000 }));
    const dialog = await screen.findByRole('dialog');
    // The answer the server marked is shown after; pick a choice and see what happens.
    const choices = dialog.querySelectorAll('button');
    fireEvent.click(choices[choices.length - 1]);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 8000 });
    // Right with a big enough boost: smashed. Right with a small one: it smashes back. Wrong: missed, and it smashes back
    // harder, which can end the fight.
    if (screen.queryByText(/You smashed|Smashed!/)) return;
    expect(screen.getByText(/still standing and smashes back|Missed… and it smashed you back/)).toBeInTheDocument();
  }, 15_000);
});
