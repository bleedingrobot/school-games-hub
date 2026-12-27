import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../auth/AuthContext';
import { ALL_GAMES } from '../games/registry';
import { literacyCheers } from './cheers';
import { OLDER_LITERACY_GAMES } from './games';
import { LITERACY_SKILLS } from '../../shared/literacy/skills';
import { noteLiteracyOpen, useSubject } from './subject';
import { SubjectHome } from './SubjectHome';
import { SubjectWords } from './SubjectWords';
import { literacyWords } from './words';
import { rightParts, sessionSteps, withSecondGo } from './word-wizards/rules';
import { WORDS } from './word-wizards/words';
import { literacyRoutes } from './WordGamePage';

vi.mock('../data/literacy', () => ({ saveMySubject: vi.fn(async () => undefined), fetchLiteracyOpen: vi.fn(async () => false) }));
const words = vi.hoisted(() => ({ setGameWords: vi.fn(() => () => undefined) }));
vi.mock('../speech', () => ({ speak: vi.fn(), stopSpeaking: vi.fn(), canReadAloud: () => true, ...words }));

/** Stands in for the one home page. */
function Home() {
  return <h1>Home for {useSubject()}</h1>;
}

function open(role: 'student' | 'teacher', path = '/') {
  const auth = { status: 'signed-in', profile: { id: `made-up-${role}`, display_name: 'Calm Fox', avatar: {}, role }, message: null } as unknown as AuthState;
  render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route index element={<SubjectHome><Home /></SubjectHome>} />
          <Route path="bite" element={<div aria-label="Maths set">One maths answer in Maths Monsters<div data-own-words><i data-game-words>Maths boost: </i>“Maths is fun.” Fact or opinion?</div><SubjectWords /></div>} />
          {literacyRoutes()}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => sessionStorage.clear());

it('gives pupils the maths home page as before, from every address, until their class has literacy, and again once it closes', async () => {
  for (const path of ['/', '/literacy', '/literacy/word-wizards', '/word-battle']) {
    open('student', path);
    expect(await screen.findByRole('heading', { name: 'Home for maths' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    cleanup();
  }
  // Every game on the list is a game on the site, by the id its page has.
  expect(OLDER_LITERACY_GAMES.filter((id) => !ALL_GAMES.some((g) => g.id === id))).toEqual([]);
  open('student');
  act(() => noteLiteracyOpen('made-up-student', true));
  fireEvent.click(screen.getByRole('button', { name: /Literacy/ }));
  expect(screen.getByRole('heading', { name: 'Home for literacy' })).toBeInTheDocument();
  act(() => noteLiteracyOpen('made-up-student', false));
  expect(screen.getByRole('heading', { name: 'Home for maths' })).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

it('cheers when a literacy skill is halfway and when it is ticked', () => {
  const [first, next] = LITERACY_SKILLS;
  const secure = (n: number) => Array.from({ length: n }, (_, i) => ({ key: `lit:${first.id}:t${i}`, attempts: 3, box: 2 }));
  expect(literacyCheers(secure(1), secure(2))).toEqual([]);
  expect(literacyCheers(secure(2), secure(3))).toMatchObject([{ kind: 'halfway', line: `You are halfway through ${first.label}.` }]);
  expect(literacyCheers(secure(5), secure(6))).toMatchObject([{ kind: 'ticked', next: `Next up: ${next.label}.` }]);
});

it('asks a teacher once, keeps one home page for both subjects, and says literacy where a game says maths', async () => {
  open('teacher');
  fireEvent.click(screen.getByRole('button', { name: /Literacy/ }));
  expect(screen.getByRole('heading', { name: 'Home for literacy' })).toBeInTheDocument();
  cleanup();
  open('teacher', '/bite');
  expect(screen.getByLabelText('Literacy set')).toHaveTextContent('One literacy answer in Maths MonstersLiteracy boost: “Maths is fun.” Fact or opinion?');
  // The voice says it too.
  expect(words.setGameWords).toHaveBeenCalledWith(literacyWords);
  cleanup();
  open('teacher');
  fireEvent.click(await screen.findByRole('button', { name: 'Maths' }));
  expect(screen.getByRole('heading', { name: 'Home for maths' })).toBeInTheDocument();
  cleanup();
  // The old address opens the same page with Literacy picked.
  open('teacher', '/literacy');
  expect(await screen.findByRole('heading', { name: 'Home for literacy' })).toBeInTheDocument();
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

it('plays a word from hearing it to spelling it, showing which part to fix', async () => {
  open('teacher', '/literacy/word-wizards');
  await screen.findByRole('button', { name: 'Start' });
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
