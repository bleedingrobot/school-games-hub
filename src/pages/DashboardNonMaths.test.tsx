import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import { newPupil, setWorld } from './homePageFake';

/** The class switch for the non-maths games (chess, checkers, 101, Power Clash), seen from the home page. Only Supabase is faked. */
vi.mock('../lib/supabase', async () => (await import('./homePageFake')).fakeSupabase());

import { Dashboard } from './Dashboard';

const signedIn = (role = 'student') =>
  ({ status: 'signed-in', profile: { id: 'me', display_name: 'Speedy Otter 27', avatar: {}, role }, message: null }) as unknown as AuthState;

async function settle() {
  for (let i = 0; i < 30; i++) await act(() => new Promise((r) => setTimeout(r, 5)));
}

async function show(nonMaths: boolean | undefined, role?: string) {
  const world = newPupil();
  world.tables.app_settings = [
    { monsters_enabled: true, lord_enabled: true, clans_enabled: true, multiplayer_enabled: true, space_maths: 'choose', ...(nonMaths === undefined ? {} : { non_maths_games: nonMaths }) },
  ];
  setWorld(world);
  render(
    <AuthContext.Provider value={signedIn(role)}>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
  await settle();
  // The side menu shows one type of game at a time (James, 20 Dec 2026): All games puts every card on the page.
  await act(() => screen.getByRole('button', { name: /All games/ }).click());
}

const hrefs = () => screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '');

describe('the home page with the non-maths games switch', () => {

  it('hides the non-maths cards but keeps the maths games when it is off', async () => {
    await show(false);
    const links = hrefs();
    for (const id of ['chess', 'checkers', '101', 'power-clash']) {
      expect(links.some((h) => h === `/${id}` || h.startsWith(`/${id}?`))).toBe(false);
    }
    expect(links.some((h) => h.startsWith('/space'))).toBe(true);
    expect(links.some((h) => h.startsWith('/monsters'))).toBe(true);
    // Board & card games leaves the side menu with them; the pupil's choice of type is kept.
    expect(within(screen.getByRole('navigation', { name: 'Game types' })).queryByRole('button', { name: /Board & card games/ })).toBeNull();
    expect(screen.getByRole('button', { name: /All games/ })).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('home-layout:me')).toContain('menu:all');
    // No big Play button (James, 11 Nov 2026: My games takes its place), so nothing can point at a non-maths game from the top.
    expect(screen.queryByRole('link', { name: /^▶?\s*Play$/ })).toBeNull();
  });

  it('still shows a teacher every card', async () => {
    await show(false, 'teacher');
    expect(hrefs().some((h) => h.startsWith('/chess'))).toBe(true);
    // Each type shows only its own games.
    await act(() => screen.getByRole('button', { name: /Board & card games/ }).click());
    expect(hrefs().some((h) => h.startsWith('/chess'))).toBe(true);
    expect(hrefs().some((h) => h.startsWith('/monsters'))).toBe(false);
    // Find a game (James, 20 Dec 2026) looks through every type at once, without macrons or capitals mattering.
    await act(() => fireEvent.change(screen.getByRole('searchbox', { name: 'Find a game' }), { target: { value: 'MONSTERS' } }));
    expect(hrefs().some((h) => h.startsWith('/monsters'))).toBe(true);
    expect(hrefs().some((h) => h.startsWith('/chess'))).toBe(false);
    await act(() => fireEvent.change(screen.getByRole('searchbox', { name: 'Find a game' }), { target: { value: '2P' } }));
    expect(hrefs().some((h) => h.startsWith('/chess'))).toBe(true);
    expect(hrefs().some((h) => h.startsWith('/monsters'))).toBe(false);
    await act(() => fireEvent.change(screen.getByRole('searchbox', { name: 'Find a game' }), { target: { value: 'zzz' } }));
    expect(screen.getByRole('heading', { name: /No game matches/ })).toBeInTheDocument();
  });
});
