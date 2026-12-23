import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { LADDER, questionForKey } from '../../shared/maths/ladder';
import { lessonSkillOf } from '../../shared/maths/lessons';
import { seededRandom } from '../../shared/maths/serverQuestions';
import { QuestionModal } from './QuestionModal';

const seen = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('../data/lessonVideos', () => ({ lessonVideoSeen: seen }));

it('Help me offers the video, typing in it never answers the question, and only real watching counts', async () => {
  // A times table's record finds its table's video; a skill with no video has no button.
  expect(lessonSkillOf({ factKey: 'mul:7x7' })).toBe('tables-7');
  expect(lessonSkillOf({ ladderSkill: 'te-reo-20' })).toBeNull();
  const key = LADDER.find((s) => s.id === 'remainders')!.keys[0];
  const question = { ...questionForKey(key, 1, seededRandom('lesson'))!, ladderSkill: 'remainders' };
  const onSubmit = vi.fn(() => ({ correct: true, fact: '', boxBefore: 0, boxAfter: 1 }) as never);
  const user = userEvent.setup();
  render(<QuestionModal question={question} title="Test" onSubmit={onSubmit} onDone={() => {}} />);
  expect(screen.queryByRole('button', { name: /Watch a lesson/ })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Help me' }));
  await user.click(screen.getByRole('button', { name: /Watch a lesson/ }));
  const frame = screen.getByTitle<HTMLIFrameElement>(/^Video:/);
  expect(frame.src).toContain('https://www.youtube-nocookie.com/embed/BIGX05Mp5nw');
  expect(frame.getAttribute('sandbox')).not.toMatch(/popups|top-navigation/);
  await user.keyboard('1234{Enter}');
  expect(onSubmit).not.toHaveBeenCalled();

  const say = (info: object) =>
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin: 'https://www.youtube-nocookie.com', source: frame.contentWindow, data: JSON.stringify({ event: 'infoDelivery', info }) }));
    });
  say({ currentTime: 1 });
  say({ currentTime: 140 }); // skipped to the end
  expect(seen).not.toHaveBeenCalledWith('remainders', true);
  for (let t = 0; t <= 120; t += 1) say({ currentTime: t });
  await vi.waitFor(() => expect(seen).toHaveBeenCalledWith('remainders', true));
  say({ playerState: 0 });
  // The frame goes at the end, so YouTube's own suggestions never show.
  expect(screen.queryByTitle(/^Video:/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'I’m ready' }));
  expect(screen.queryByText(/Video by Khan Academy/)).toBeNull();
  cleanup();
});
