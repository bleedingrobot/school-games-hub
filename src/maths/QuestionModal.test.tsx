import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { } from '../../shared/maths/banded';
import type { AnswerResult, Question } from '../../shared/maths/skillPack';
import { } from '../../shared/space/random';
import { } from '../../shared/maths/skillPacks/generated';
import { LADDER, questionForKey } from '../../shared/maths/ladder';
import { seededRandom } from '../../shared/maths/serverQuestions';
import { friendlyParts, inSentence, QuestionModal } from './QuestionModal';
import { setHelpSink } from './questionLog';
import { typeChoice } from './questionKeys';
import { choiceLines, helpChunks, questionLine, sayAloud } from './readAloud';
import { setFeedbackSink } from './questionFeedback';

const question = (extra: Partial<Question> = {}): Question => ({
  id: 1,
  skill: 'times-tables',
  factKey: 'mul:7x8',
  kind: 'multiply',
  parts: ['7', '×', '8', '=', '?'],
  spoken: '7 times 8 equals what?',
  answer: 56,
  band: 'focus',
  ...extra,
});

function setup(q = question(), timeScale = 0) {
  const onSubmit = vi.fn(
    (answer: number): AnswerResult => ({ correct: answer === q.answer, fact: '7 × 8 = 56', boxBefore: 0, boxAfter: 1 }),
  );
  const onDone = vi.fn();
  const box = (shown: Question) => <QuestionModal question={shown} title="Mana Well" onSubmit={onSubmit} onDone={onDone} timeScale={timeScale} />;
  const view = render(box(q));
  /** A game drawing again, with the same question (or the next one) as a new object. */
  return { onSubmit, onDone, drawAgain: (change: Partial<Question> = {}) => view.rerender(box({ ...q, ...change })) };
}

describe('question box', () => {
  it('works by tapping the number pad or the keyboard, and reads the question aloud', async () => {
    // Hear it reads the question with the device voice (James, 4 Dec 2026).
    const said: string[] = [];
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(public text: string) {} });
    vi.stubGlobal('speechSynthesis', { cancel: () => {}, speak: (u: { text: string }) => said.push(u.text) });
    try {
      // A listening question says itself once, however often its game draws again (James, 28 Dec 2026: Potion Shop kept
      // starting it over, so only its first word was heard). The next question is said too.
      const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
      const toHear = question({ parts: [''], choices: [0, 1], choiceLabels: ['M', 'W'], literacy: { listen: true, say: ['Tap the letter you hear.', 'M.'], help: { title: 'Hear it', steps: ['Listen.'] } } });
      const heard = setup(toHear);
      heard.drawAgain();
      heard.drawAgain();
      expect(play).toHaveBeenCalledTimes(1);
      heard.drawAgain({ id: 2 });
      expect(play).toHaveBeenCalledTimes(2);
      play.mockRestore();
      cleanup();
      setup();
      await userEvent.setup().click(screen.getByRole('button', { name: 'Hear the question' }));
      expect(said).toEqual(['7 times 8 equals what?']);
      // The instruction is added only when the line isn't a question; word choices are read, picture ones never.
      expect(questionLine({ parts: ['0.5'], spoken: '0 point 5 as a fraction', prompt: 'Write it as a fraction.' })).toBe('0 point 5 as a fraction. Write it as a fraction.');
      expect(questionLine({ parts: ['After 3 comes ?'], spoken: 'What number comes after 3?', prompt: 'What number comes next?' })).toBe('What number comes after 3?');
      expect(choiceLines({ parts: [], choiceLabels: ['Tuesday', 'Monday', '3/4', '4th'] })).toEqual(['Tuesday.', 'Monday.', '3 quarters.', '4th.']);
      expect(choiceLines({ parts: [], choiceLabels: ['🐱', '🐶', '🐟', '🐦'] })).toEqual([]);
      // Help me for Years 1-3: a long card is heard in parts, the title with the first, signs in words.
      const parts = helpChunks({ title: 'Make a ten', steps: ['8 needs 2 more to make 10.', 'Take 2 from the 5, so 3 is left.', '10 and 3 more is 13.', 'So 8 + 5 = ?', 'Count on from 10 with your fingers if that helps you.'] });
      expect(parts.length).toBeGreaterThan(1);
      expect(parts[0]).toMatchObject({ from: 0, text: expect.stringMatching(/^Make a ten\. 8 needs/) });
      expect(sayAloud('12 − 3 = ? and 4 × 2')).toBe('12 take away 3 equals what and 4 times 2');
    } finally {
      vi.unstubAllGlobals();
      cleanup();
    }
    // Typing a number choice (James, 9 Dec 2026: typed 12.5 on a ruler question, the 1 key picked choice 1, 2.5): digits
    // type the number; a lone digit still picks by place, on a pause or when no choice starts with it; words pick by place.
    const labels4 = ['2.5', '12', '12.5', '25'];
    const typeIn = (keys: string) => [...keys].reduce<ReturnType<typeof typeChoice>>((t, k) => (t.pick !== undefined ? t : typeChoice(t.buffer, k, labels4)), { buffer: '' });
    expect([typeIn('12.5').pick, typeIn('25').pick, typeIn('4').pick]).toEqual([2, 3, 3]);
    expect([typeIn('12'), typeIn('1')]).toMatchObject([{ buffer: '12', onPause: 1 }, { buffer: '1', onPause: 0 }]);
    expect(typeChoice('', '2', ['north', 'south', 'east', 'west']).pick).toBe(1);
    // A lone "a" between words is the word, not algebra (James, 3 Dec 2026: "Untie a bundle").
    expect([inSentence(['Untie', 'a', 'bundle'], 1), inSentence(['3a', '+', 'a', '=', '?a'], 2), inSentence(['A', '=', '?'], 0)]).toEqual([true, false, false]);
    // Years 1-3 review (4 Dec 2026): a word label "= ?" is shown as a sentence; sums keep their equals sign.
    expect([['Biggest', '=', '?'], ['eighteen', '=', '?'], ['Birds', 'now', '=', '?'], ['Share 12 between 2', '=', '?'], ['How many 5s in 20', '=', '?'], ['3 groups of 2', '=', '?'], ['7', '+', '8', '=', '?'], ['½', '=', '?']].map((p) => friendlyParts(p).join(' '))).toEqual(
      ['The biggest is ?', 'eighteen is ?', 'Birds now: ?', 'Share 12 between 2. Each gets ?', 'How many 5s in 20? ?', '3 groups of 2 = ?', '7 + 8 = ?', '½ = ?'],
    );
    // PAT kid-friendly pass (5 Dec 2026): full stops between sentences, colons on labels, plain words for PAT shapes.
    expect([['The 5th is a Wednesday', 'The 12th is a', '?'], ['A book costs 80c', 'You pay $1', 'Change', '=', '?'], ['🐶🐱🐱', 'dogs', '=', '?'], ['100 beads, 30 showing', '=', '?'], ['Cubes in all', '=', '?'], ['The day after', 'Tuesday', 'is', '?'], ['2', 'tens', '=', '?']].map((p) => friendlyParts(p).join(' '))).toEqual(
      ['The 5th is a Wednesday. The 12th is a ?', 'A book costs 80c. You pay $1. Your change is ?', '🐶🐱🐱 Dogs: ?', '30 showing. Covered: ?', 'Cubes in all: ?', 'The day after Tuesday is ?', '2 tens is ?'],
    );
    // Equal rows typed in any game (9 Dec 2026): a question with a gap, not just "Plant 4 rows of 6".
    expect([['Plant', '4', 'rows', 'of', '6'], ['Which', 'is', '3', 'rows', 'of', '5'], ['Share', '24', 'into', '4', 'rows']].map((p) => friendlyParts(p).join(' '))).toEqual(
      ['Plant 4 rows of 6. How many shoots? ?', '3 rows of 5. How many shoots? ?', 'Share 24 shoots into 4 equal rows. How many in each row? ?'],
    );
    // Every ladder question, every year (James, 5 Dec 2026: "All questions should be kid friendly not just 1-3"): no shown line
    // ends in a word label "= ?" ("Biggest = ?", "Change = ?"). Choices that run out of a phone's buttons: `npm run ladder:shots`.
    const random = seededRandom('friendly');
    const all = LADDER.filter((s) => s.inAuto !== false).flatMap((s) => s.keys).flatMap((key) => [0, 1, 2].map((i) => questionForKey(key, i, random)));
    // A choice longer than 24 letters can't fit a phone button even with the whole row (choicesSize).
    expect(all.flatMap((q) => q?.choiceLabels ?? []).filter((l) => l.length > 24)).toEqual([]);
    const labels = all
      .map((q) => (q ? friendlyParts(q.parts) : []))
      .filter((p) => p.length >= 3 && p.at(-1) === '?' && p.at(-2) === '=' && /^[A-Za-zāēīōū ]+$/.test(p.at(-3)!))
      .map((p) => p.join(' '));
    expect(labels).toEqual([]);
    const user = userEvent.setup();
    const { onSubmit, onDone } = setup();
    expect(screen.getByRole('button', { name: 'Check my answer' })).toBeDisabled();
    // Timed facts say nothing about speed; an untimed skill (bedmas) says take your time (James, 1 Dec 2026).
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText(/take your time/)).toBeNull();
    const untimedBox = render(<QuestionModal question={question({ id: 2, factKey: 'bedmas:mul-first' })} title="Untimed" onSubmit={onSubmit} onDone={onDone} />);
    expect(await screen.findByText(/Speed doesn't matter for this question, take your time/)).toBeInTheDocument();
    // Every ladder question has a clock badge: timed, or crossed out (James, 2 Dec 2026); the change between them says so.
    expect(screen.getByRole('img', { name: 'Timed question' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Not timed' })).toBeInTheDocument();
    expect(screen.getByText('No clock on these. Take your time!')).toBeInTheDocument();
    // A server-marked game (Archery) sends the ladder skill, not the key, and still gets the clock.
    const served = render(<QuestionModal question={{ ...question({ id: 4, factKey: undefined }), ladderSkill: 'bedmas' } as Question} title="Served" onSubmit={onSubmit} onDone={onDone} />);
    expect(await served.findAllByRole('img', { name: 'Not timed' })).toHaveLength(2);
    served.unmount();
    untimedBox.unmount();
    await user.click(screen.getByRole('button', { name: '5' }));
    await user.click(screen.getByRole('button', { name: '9' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: '6' }));
    await user.click(screen.getByRole('button', { name: 'Check my answer' }));
    expect(onSubmit).toHaveBeenCalledWith(56, expect.any(Number));
    expect(screen.getByRole('status')).toHaveTextContent('Correct!');
    await vi.waitFor(() => expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ correct: true })));

    // The keyboard works as soon as a box opens, wherever the focus is, and the game behind doesn't hear it; 1 to 4 pick a choice.
    cleanup();
    const game = vi.fn();
    window.addEventListener('keydown', game);
    const typed = setup(question({ id: 3 }));
    expect(screen.getByRole('dialog')).toHaveFocus();
    (document.activeElement as HTMLElement).blur();
    await user.keyboard('56{Enter}');
    expect(typed.onSubmit).toHaveBeenCalledWith(56, expect.any(Number));
    expect(game).not.toHaveBeenCalled();
    window.removeEventListener('keydown', game);
    cleanup();
    const picked = setup(question({ id: 2, choices: [54, 56, 58, 64] }));
    expect(screen.getByRole('button', { name: /56/ })).toHaveAttribute('aria-keyshortcuts', '2');
    await user.keyboard('2');
    expect(picked.onSubmit).toHaveBeenCalledWith(56, expect.any(Number));

    // Help me (H1): opening it tells the database first, and the answer is only sent once it has heard.
    cleanup();
    let heard: () => void = () => {};
    const sink = { opened: vi.fn(() => new Promise<void>((done) => (heard = done))), cancelled: vi.fn() };
    setHelpSink(sink);
    const helpedQ = setup(question({ id: 4, parts: ['9', '÷', '4', '=', '2', 'r', '?'], answer: 1 }));
    await user.click(screen.getByRole('button', { name: 'Help me' }));
    expect(sink.opened).toHaveBeenCalledWith('remainder');
    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByRole('button', { name: 'Check my answer' }));
    expect(helpedQ.onSubmit).not.toHaveBeenCalled();
    heard();
    await vi.waitFor(() => expect(helpedQ.onSubmit).toHaveBeenCalledWith(1, expect.any(Number)));
    expect(sink.cancelled).not.toHaveBeenCalled();
    setHelpSink(null);

    // H2: every ladder question has a Help me card worked with its own numbers, a fact they know first, and never the answer.
    cleanup();
    setHelpSink({ opened: async () => {}, cancelled: () => {}, known: async () => ['mul:7x7'] });
    setup(question({ id: 5 }));
    await user.click(screen.getByRole('button', { name: 'Help me' }));
    const steps = await screen.findAllByRole('listitem');
    await vi.waitFor(() => expect(screen.getAllByRole('list')[0].textContent).toContain('7 × 7'));
    expect(steps.at(-1)?.textContent).toContain('?');
    expect(screen.getByRole('dialog').textContent).not.toMatch(/= 56|\b56\b/);
    // Still stuck (James, 4 Dec 2026): "Show me" finishes the working and gives the answer.
    await user.click(screen.getByRole('button', { name: 'Still stuck? Show me' }));
    expect(screen.getByRole('dialog').textContent).toContain('The answer is 56.');
    setHelpSink(null);

    // Watch it with Pip: opens from Help me, is counted once per tap, and its keys never answer the question underneath.
    cleanup();
    const watched = vi.fn(async () => {});
    setHelpSink({ opened: async () => {}, cancelled: () => {}, watched });
    const under = setup(question({ id: 8, choices: [54, 56, 58, 64] }));
    await user.click(screen.getByRole('button', { name: 'Help me' }));
    await user.click(screen.getByRole('button', { name: 'Watch it with Pip' }));
    expect(watched).toHaveBeenCalledTimes(1);
    // A game that draws again never starts the lesson again (James, 24 Dec 2026: the voice kept repeating the same words).
    await user.click(screen.getByRole('button', { name: 'Next' }));
    const saying = document.querySelector('.watch__say')!.textContent;
    under.drawAgain();
    under.drawAgain();
    expect(document.querySelector('.watch__say')!.textContent).toBe(saying);
    for (let i = 0; i < 12 && !screen.queryByText('40 and 16', { exact: false }); i++) await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.keyboard('2');
    expect(under.onSubmit).not.toHaveBeenCalled();
    const lessonBox = screen.getByRole('dialog', { name: 'Watch it with Pip' });
    await user.click([...lessonBox.querySelectorAll('button')].find((b) => b.textContent === '56')!);
    await user.click(screen.getByRole('button', { name: 'Now answer it yourself' }));
    expect(screen.queryByRole('dialog', { name: 'Watch it with Pip' })).toBeNull();
    await user.keyboard('2');
    await vi.waitFor(() => expect(under.onSubmit).toHaveBeenCalledWith(56, expect.any(Number)));
    setHelpSink(null);

    // Feedback on this question (teachers only): pupils get no tab; a teacher's note is saved with what the box showed.
    cleanup();
    setup(question({ id: 6 }));
    expect(screen.queryByRole('button', { name: /Feedback/ })).toBeNull();
    cleanup();
    const send = vi.fn(async () => {});
    setFeedbackSink({ send });
    setup(question({ id: 7, parts: ['23', '×', '4', '=', '?'], factKey: 'mul:23x4', answer: 92 }));
    await user.click(screen.getByRole('button', { name: /Feedback/ }));
    const panel = screen.getByRole('region', { name: 'Feedback on this question' });
    await user.click(screen.getByRole('button', { name: 'The picture' }));
    await user.type(screen.getByRole('textbox', { name: 'Your feedback' }), 'Box should say 20 and 3');
    await user.click(screen.getByRole('button', { name: 'Save feedback' }));
    expect(await screen.findByText('Saved. Thank you!')).toBeTruthy();
    expect(send).toHaveBeenCalledWith(expect.objectContaining({
      feedback: 'Box should say 20 and 3', tags: ['picture'], key: 'mul:23x4',
      question: expect.objectContaining({ title: 'Mana Well', parts: ['23', '×', '4', '=', '?'], answer: 92 }),
      picture: expect.objectContaining({ kind: 'split-box', tens: 20, ones: 3 }),
      help: [expect.objectContaining({ title: 'Use the box: tens and ones' })],
    }));
    expect(panel).toBeTruthy();
    // Typing the note never types into the answer.
    expect(screen.getByRole('dialog').querySelector('.question__blank')?.textContent).toBe('?');
    // With the scribble pad open too, the next question still shows one feedback panel, not one more each time (1 Dec 2026).
    cleanup();
    localStorage.setItem('sgh-scribble-open', '1');
    const modal = (id: number) => (
      <QuestionModal question={question({ id })} title="Mana Well" onSubmit={() => ({ correct: true, fact: '', boxBefore: 0, boxAfter: 1 })} onDone={() => {}} scribble />
    );
    const both = render(modal(8));
    for (const id of [9, 10]) both.rerender(modal(id));
    expect(screen.getAllByRole('region', { name: 'Feedback on this question' })).toHaveLength(1);
    setFeedbackSink(null);
    localStorage.clear();
    // A ? inside words (a coordinate, "Now at (7, ?)") is the answer box too.
    cleanup();
    const coord = render(
      <QuestionModal question={question({ id: 9, parts: ['Start at (7, 7)', 'Move 1 up', 'Now at (7, ?)'], answer: 8 })} title="Level up!" onSubmit={() => ({ correct: true, fact: '', boxBefore: 0, boxAfter: 0 })} onDone={() => {}} />,
    );
    const box = coord.container.querySelector('.question__word .question__blank');
    expect(box).toHaveTextContent('?');
    await user.click(screen.getByRole('button', { name: '8' }));
    expect(box).toHaveTextContent('8');

    // A literacy question asks the server for its answer and why, and gives time to read why after a wrong one.
    cleanup();
    {
      const end = { answer: 'igh', why: 'Night, light and right belong together.', say: ['Night, light and right belong together.'] };
      const q = question({
        factKey: 'lit:long-i:igh', parts: ['The br__t sun'], choices: [0, 1], choiceLabels: ['ie', 'igh'], answer: undefined as unknown as number,
        literacy: { say: ['The blank sun'], help: { title: 'Three ways to spell long i', steps: ['Say the word.'] }, more: [{ title: 'Word families', steps: ['Think of night.'] }] },
      });
      const onShowMe = vi.fn(async () => end);
      const onDone = vi.fn();
      render(<QuestionModal question={q} title="Boost" onShowMe={onShowMe} onSubmit={() => ({ correct: false, fact: '', boxBefore: 0, boxAfter: 0, answer: 1, end })} onDone={onDone} />);
      await userEvent.click(screen.getByRole('button', { name: 'Help me' }));
      expect(screen.getByText('Think of night.')).toBeInTheDocument();
      expect(screen.queryByText(end.why)).not.toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Still stuck? Show me' }));
      expect(await screen.findByText(end.why)).toBeInTheDocument();
      expect(screen.getByText('The answer is: igh')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: /ie/ }));
      await userEvent.click(await screen.findByRole('button', { name: 'Got it' }));
      expect(onDone).toHaveBeenCalledTimes(1);
    }
  });
});

