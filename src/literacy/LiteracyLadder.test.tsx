import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { focusIdOf } from '../../shared/literacy/show';
import { LITERACY_SKILLS } from '../../shared/literacy/skills';
import { LiteracyLadder } from './LiteracyLadder';

const literacy = vi.hoisted(() => ({ fetchMyLiteracyLadder: vi.fn(), saveMyLiteracyFocus: vi.fn() }));
vi.mock('../data/literacy', () => literacy);

it('is the maths focus card, for literacy: their own pick, then back to auto, and never over a teacher’s focus', async () => {
  const [skill] = LITERACY_SKILLS;
  const auto = { facts: [], focus: null, canChoose: true, own: null };
  const own = { source: 'student', skills: [skill.id], onlyThese: false, endsAt: null };
  literacy.fetchMyLiteracyLadder.mockResolvedValue(auto);
  literacy.saveMyLiteracyFocus.mockResolvedValueOnce({ ...auto, focus: own, own }).mockResolvedValueOnce(auto);
  const user = userEvent.setup();
  const { unmount } = render(<LiteracyLadder />);
  await user.click(await screen.findByRole('button', { name: 'Pick my own focus' }));
  await user.click(screen.getByRole('checkbox', { name: skill.label }));
  await user.click(screen.getByRole('button', { name: 'Save my focus' }));
  expect(literacy.saveMyLiteracyFocus).toHaveBeenLastCalledWith([focusIdOf(skill.id)], false);
  expect(await screen.findByText(`You picked ${skill.label}`)).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Change my focus' }));
  await user.click(screen.getByRole('button', { name: 'Back to auto' }));
  expect(literacy.saveMyLiteracyFocus).toHaveBeenLastCalledWith([], false);
  expect(await screen.findByText(/^Auto: the games pick the next literacy/)).toBeInTheDocument();
  unmount();
  literacy.fetchMyLiteracyLadder.mockResolvedValue({ ...auto, focus: { ...own, source: 'teacher-class' }, own });
  render(<LiteracyLadder />);
  expect(await screen.findByText(/^Your teacher picked/)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /focus/ })).not.toBeInTheDocument();
});
