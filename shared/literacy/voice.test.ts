import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { voiceLinesSuite } from '../../src/kit/voiceLinesSuite';
import { voiceSlug } from '../../src/speech';
import { BANK } from './bank';
import { keyOf, literacyQuestion } from './pack';
import { LITERACY_SKILLS } from './skills';
import { blankAloud, letterNames, helpWords, sayWords } from './voice';

const recorded = (line: string) => existsSync(join(process.cwd(), 'public/voice/literacy', `${voiceSlug(line)}.mp3`));

/**
 * Every line Hear it can say, then the help (its cards, and the first years' answers with their reasons), each once. Lines that differ only in marks ("Shh!" and "Shh.") share a clip. A skill nobody has
 * recorded yet (under half its questions have clips) waits, so a new skill can merge first: the device's own voice reads it until then.
 * WRITE_VOICE_LINES=all lists every skill, ready to record; =1 only the recorded ones.
 */
function allVoiceLines(): string[] {
  const lines = new Map<string, string>();
  for (const skill of BANK.values()) {
    const questions = skill.types.flatMap((type) => type.lines.map((_, n) => literacyQuestion(keyOf(skill.id, type.id), n, () => 0)));
    const said = questions.map((q) => q.literacy!.say);
    // The answer and why: Bella's for the first years, who can't read it yet. From Year 4 the device's own voice reads it (10,000 more clips).
    const whys = LITERACY_SKILLS.find((s) => s.id === skill.id)!.year <= 3 ? questions.map(({ end }) => [...end!.say].reverse()) : [];
    const help = questions.map(({ literacy, choiceLabels }) => [
      ...[literacy!.help, ...(literacy!.more ?? [])].flatMap((c) => [c.title, ...c.steps]).map(helpWords),
      ...(literacy!.letters ? choiceLabels!.map(letterNames) : []),
    ]);
    for (const part of [said, help, whys]) {
      if (process.env.WRITE_VOICE_LINES !== 'all' && part.filter(([first]) => recorded(first)).length < part.length / 2) continue;
      for (const line of part.flat()) if (!lines.has(voiceSlug(line))) lines.set(voiceSlug(line), line);
    }
  }
  // In one order, so where a skill sits on the ladder doesn't change the list.
  return [...lines].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, line]) => line);
}

voiceLinesSuite('literacy', allVoiceLines, { title: 'Literacy voice clips (recorded with scripts/literacy-voice.py)' });

it('says letters by name, long vowels as long, and word parts and gaps as words', () => {
  const said: [string, string, boolean?][] = [
    ['In which word does “ey” sound like long a?', 'In which word does “E Y” sound like long A?'],
    ['Long a says its own name.', 'Long A says its own name.'],
    ['a.', 'A.', true],
    ['igh.', 'I G H.', true],
    ['It has a long tail.', 'It has a long tail.'],
    ['“I c-can’t find it’s owner.”', '“I c-can’t find it’s owner.”'],
    ['happy + ness. What happens to the y?', 'happy, plus ness. What happens to the Y?'],
    ['Which word can take “ful” on the end?', 'Which word can take “full” on the end?'],
    ['logy.', 'luh-jee.', true],
    ['In which word does a say its name?', 'In which word does A say its name?'],
    ['A sentence does not sound right.', 'A sentence does not sound right.'],
    ['Year 8s run the desk.', 'Year 8s run the desk.'],
    ['All begin with “bl”.', 'All begin with “B L”.'],
  ];
  for (const [shown, words, choice] of said) expect(sayWords(shown, choice)).toBe(words);
  expect(helpWords('Light ends in “ight”, and “n’t” is short for not.')).toBe('Light ends in “I G H T”, and “N, apostrophe T” is short for not.');
  expect(blankAloud('Not happy is __happy.')).toBe('Not happy is blank happy.');
  expect(blankAloud('A shape with six sides is a __agon.')).toBe('A shape with six sides is a blank.');
  expect(blankAloud('Wait here. __ be back soon.')).toBe('Wait here. Blank be back soon.');
});
