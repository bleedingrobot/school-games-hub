import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SoundProvider } from '../sound';
import CenturyPage from './CenturyPage';
import { trialBackend } from './trial';

describe('Century Club page', () => {
  it('shows today, starts a Speed set on My step, flashes a typed answer at once', async () => {
    render(
      <SoundProvider>
        <CenturyPage backend={trialBackend({ answered: 24 })} />
      </SoundProvider>,
    );
    expect(await screen.findByText('24')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /My step/ }));
    expect(await screen.findByRole('group', { name: 'Number pad' })).toBeInTheDocument();
    await act(async () => {
      for (const k of '99') fireEvent.keyDown(window, { key: k });
    });
    // A slow-enough wrong answer still counts towards the 100 (only very fast wrong guesses don't).
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(await screen.findByText(/It's \d+|Yes!/)).toBeInTheDocument();
  });
});
