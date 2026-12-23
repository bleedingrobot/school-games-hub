import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { LADDER, questionForKey } from '../../shared/maths/ladder';
import { lessonSkillOf } from '../../shared/maths/lessons';
import { sharedAudio } from '../lib/audio';
import { seededRandom } from '../../shared/maths/serverQuestions';
import { QuestionModal } from './QuestionModal';

const seen = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock('../data/lessonVideos', () => ({ lessonVideoSeen: seen }));

it('Help me offers the video, typing in it never answers the question, and only real watching counts', async () => {
  // A times table's record finds its table's video; a skill with no video has no button. (Triangle names have no Pip lesson, so the video shows.)
  expect(lessonSkillOf({ factKey: 'mul:7x7' })).toBe('tables-7');
  expect(lessonSkillOf({ ladderSkill: 'te-reo-20' })).toBeNull();
  const key = LADDER.find((s) => s.id === 'triangle-types')!.keys[0];
  const question = { ...questionForKey(key, 1, seededRandom('lesson'))!, ladderSkill: 'triangle-types' };
  const onSubmit = vi.fn(() => ({ correct: true, fact: '', boxBefore: 0, boxAfter: 1 }) as never);
  const user = userEvent.setup();
  // The game's sound player, playing.
  const sound = { state: 'running', suspend: vi.fn(async () => void (sound.state = 'suspended')), resume: vi.fn(async () => void (sound.state = 'running')) };
  vi.stubGlobal('AudioContext', function AudioContext() { return sound; });
  sharedAudio();
  render(<QuestionModal question={question} title="Test" onSubmit={onSubmit} onDone={() => {}} />);
  expect(screen.queryByRole('button', { name: /Watch a lesson/ })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Help me' }));
  await user.click(screen.getByRole('button', { name: /Watch a lesson/ }));
  const frame = screen.getByTitle<HTMLIFrameElement>(/^Video:/);
  expect(frame.src).toContain('https://www.youtube-nocookie.com/embed/D5lZ3thuEeA');
  expect(frame.getAttribute('sandbox')).not.toMatch(/popups|top-navigation/);
  await user.keyboard('1234{Enter}');
  expect(onSubmit).not.toHaveBeenCalled();
  // A tap in the box, or a game sound, doesn't bring the game's music back over the lesson.
  await user.click(screen.getByText(/Video by Khan Academy/));
  sharedAudio();
  expect(sound.state).toBe('suspended');

  const say = (info: object) =>
    act(() => {
      window.dispatchEvent(new MessageEvent('message', { origin: 'https://www.youtube-nocookie.com', source: frame.contentWindow, data: JSON.stringify({ event: 'infoDelivery', info }) }));
    });
  const lost = /blocked or taken down/;
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { origin: 'https://www.youtube-nocookie.com', source: frame.contentWindow, data: JSON.stringify({ event: 'onError', info: 150 }) }));
  });
  expect(screen.getByText(lost)).toBeTruthy();
  say({ currentTime: 1 });
  say({ currentTime: 356 }); // skipped to the end
  expect(seen).not.toHaveBeenCalledWith('triangle-types', true);
  for (let t = 0; t <= 339; t += 1) say({ currentTime: t });
  await vi.waitFor(() => expect(seen).toHaveBeenCalledWith('triangle-types', true));
  say({ playerState: 0 });
  // The frame goes at the end, so YouTube's own suggestions never show.
  expect(screen.queryByTitle(/^Video:/)).toBeNull();
  await user.click(screen.getByRole('button', { name: 'I’m ready' }));
  expect(screen.queryByText(/Video by Khan Academy/)).toBeNull();
  expect(sound.state).toBe('running');
  cleanup();
  vi.unstubAllGlobals();
});
