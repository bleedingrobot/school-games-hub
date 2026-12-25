import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import LiteracyPage from './LiteracyPage';
import { SubjectHome } from './SubjectHome';
import { rightParts, sessionSteps, withSecondGo } from './word-wizards/rules';
import { WORDS } from './word-wizards/words';

vi.mock('../speech', () => ({ speak: vi.fn(), stopSpeaking: vi.fn(), canReadAloud: () => true }));

function open(role: 'student' | 'teacher', path = '/') {
  const auth = { status: 'signed-in', profile: { id: `made-up-${role}`, display_name: 'Calm Fox', avatar: {}, role }, message: null } as unknown as AuthState;
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route index element={<SubjectHome maths={<h1>Maths home</h1>} />} />
          <Route path="literacy/*" element={<LiteracyPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => sessionStorage.clear());

it('gives pupils the maths home page as before, from every address, while literacy is off', () => {
  for (const path of ['/', '/literacy', '/literacy/word-wizards']) {
    open('student', path);
    expect(screen.getByRole('heading', { name: 'Maths home' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    cleanup();
  }
});

it('asks a teacher once, remembers the pick for the visit, and lets them swap', () => {
  open('teacher');
  fireEvent.click(screen.getByRole('button', { name: /Literacy/ }));
  expect(screen.getByRole('heading', { name: 'Literacy' })).toBeInTheDocument();
  cleanup();
  open('teacher');
  expect(screen.getByRole('heading', { name: 'Literacy' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Maths' }));
  expect(screen.getByRole('heading', { name: 'Maths home' })).toBeInTheDocument();
});

it('marks a spelling by its sounds and gives a word that needed a look one second go', () => {
  const [bright, , , , lightning] = WORDS.map((w) => w.parts);
  expect(rightParts(bright, 'briet')).toEqual([true, true, false, true]);
  expect(rightParts(bright, 'brihgt')[2]).toBe(false);
  expect(rightParts(bright, 'brightt')).toEqual([true, true, true, true]);
  expect(rightParts(lightning, 'lighning')).toEqual([true, true, false, true, true, true]);
  expect(WORDS.every((w) => w.parts.join('') === w.word)).toBe(true);

  const steps = sessionSteps(WORDS.length);
  const at = steps.findIndex((s) => s.kind === 'spell');
  const more = withSecondGo(steps, at);
  expect(more[at + 3]).toEqual({ kind: 'spell', word: steps[at].word, again: true });
  expect(withSecondGo(more, at + 3)).toBe(more);
});

it('plays a word from hearing it to spelling it, showing which part to fix', () => {
  open('teacher', '/literacy/word-wizards');
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
  press('Start');
  for (const w of WORDS.slice(0, 3)) {
    press('Build it');
    w.parts.forEach((part) => press(part));
    expect(screen.getByRole('status')).toHaveTextContent(`Yes! That spells ${w.word}.`);
    press('Next');
  }
  const type = (word: string) => [...word, 'Enter'].forEach((key) => fireEvent.keyDown(window, { key }));
  type('briet');
  expect(screen.getByRole('status')).toHaveTextContent(/long i sound/);
  type('bright');
  expect(screen.getByRole('heading', { name: 'You spelled it!' })).toBeInTheDocument();
});
