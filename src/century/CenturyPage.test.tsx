import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { makeLiteracySet } from '../../shared/century/literacySet';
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

  it('asks literacy in the same 100: no Speed, one skill or a mix, Show me, and the switch back to maths', async () => {
    const pick = vi.fn();
    const backend = trialBackend({ answered: 24, literacySet: makeLiteracySet });
    render(
      <SoundProvider>
        <CenturyPage backend={backend} subjects={{ now: 'literacy', ready: true, failed: false, retry: () => {}, pick }} />
      </SoundProvider>,
    );
    fireEvent.click(await screen.findByRole('button', { name: /My steps/ }));
    expect(screen.queryByRole('radio', { name: /Speed/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Mix them all/ }));
    expect(await screen.findByRole('dialog', { name: 'Question 1 of 10' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Help me/ }));
    fireEvent.click(screen.getByRole('button', { name: /Show me/ }));
    expect(await screen.findByText(/The answer is/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    fireEvent.click(await screen.findByRole('button', { name: /Maths/ }));
    expect(pick).toHaveBeenCalledWith('maths');
  });
});
