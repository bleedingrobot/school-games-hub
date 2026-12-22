import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

const signInWithBadge = vi.hoisted(() => vi.fn(() => new Promise(() => {})));
vi.mock('./data/badge', async (load) => ({ ...(await load<typeof import('./data/badge')>()), signInWithBadge }));
vi.mock('./auth/AuthContext', () => ({
  useAuth: () => ({ status: 'signed-out', message: null, signIn: vi.fn() }),
}));

import { RootRoutes } from './Root';

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <RootRoutes />
    </MemoryRouter>,
  );
}

describe('the top of the site', () => {
  it('sends a signed-out visitor to sign in without loading the rest', async () => {
    open('/leaderboard');
    expect(await screen.findByRole('heading', { name: 'Student sign in' })).toBeInTheDocument();
  });

  it('opens a badge link', async () => {
    open('/badge/ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
    expect(await screen.findByRole('heading', { name: /Signing you in|Oops/ })).toBeInTheDocument();
  });
});
