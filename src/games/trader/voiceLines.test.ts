import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { storyVoiceLine } from '../../../shared/kit/stories';
import { PAGE_READERS, QUEST_STORIES, QUEST_VOICES } from './stories';
import { NEWS_VOICE_LINES, newsVoiceLine } from './newsVoice';
import { DECODE_STEPS } from '../../../shared/trader/invasion';

// Each quest giver reads their own story (docs/plans/trader-quests/PLAN.md, Q.3, and trader-quests-2, R.3), in their own
// Kokoro voice; Pip and Pop take turns, a page each. After changing a story, rewrite the lists with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/trader/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py quest-<id> (the voice is its VOICE_FOR line there).
for (const id of Object.keys(QUEST_VOICES)) {
  const voices = PAGE_READERS[id] ? [...new Set(PAGE_READERS[id].map((r) => r.voice))].join(' and ') : QUEST_VOICES[id];
  voiceLinesSuite(`quest-${id}`, () => QUEST_STORIES[id].pages.map(storyVoiceLine), { title: `${QUEST_STORIES[id].title} voice clips (${voices})` });
}

it('records each quest with the voices the game names (VOICE_FOR and LINE_VOICES in scripts/voice-clips.py)', () => {
  const script = readFileSync(join(process.cwd(), 'scripts/voice-clips.py'), 'utf8');
  for (const [id, voice] of Object.entries(QUEST_VOICES)) expect(script).toContain(`VOICE_FOR['quest-${id}'] = ('${voice}',`);
  for (const [id, readers] of Object.entries(PAGE_READERS)) {
    expect(readers).toHaveLength(QUEST_STORIES[id].pages.length);
    expect(script).toContain(`'quest-${id}': [${readers.map((r) => `'${r.voice}'`).join(', ')}]`);
  }
});

// Bella reads the alien invasion news (B.1 on): every news line the server writes gets a recorded line.
voiceLinesSuite('trader-news', () => NEWS_VOICE_LINES, { title: 'Invasion news voice clips (af_bella)' });

it('gives every kind of invasion news line a recorded line for Bella', () => {
  const samples = [
    'Alien drones are raiding your Forge system! Its tech zapped 3. Defend it from the Trade screen.',
    'BREAKING: the Hive Queen is beaten! Star Hopper has saved the galaxy. Captain, you are a Galaxy Defender!',
    'Zeta is free! The Hive\'s last shield panel fell, and its people are cheering. Its market opens on your next visit.',
    'Shield panel 2 of 4 over Zeta is broken.',
    'A Glim called Pibbli has joined your crew! Alien goods now sell for more.',
    'A refugee convoy is following you to Zeta. Keep them safe!',
    'The Resistance engineers fitted your ship with a Phase shield!',
    'The Resistance rebuilt a captured Hive ship for you: the Glim Skimmer! It waits in your Hangar.',
    'Peace! The Hive lays down its drones and opens alien shops on every planet.',
    'Your defence grid now guards Zeta. The Hive can\'t take it back.',
    'Star Hopper picks up a crackly signal from beyond the stars. Dr Ione Quill wants to decode it.',
    `Fragment 5 of ${DECODE_STEPS.length}: ${DECODE_STEPS[4].found}`,
    'BREAKING: a purple rift tears open at the edge of the galaxy. The aliens are here! Red alert!',
    'The Hive took Zeta back! A defence grid would keep a freed planet safe.',
    'A Mimic was caught pretending to be a trader. Well spotted, Captain!',
    '1 refugee ship reached safety, thanks to a brave captain.',
    'A Hive mothership was driven off! Its whole swarm was zapped.',
  ];
  for (const text of samples) expect(NEWS_VOICE_LINES, text).toContain(newsVoiceLine(text));
  // Every news text in the server is one of the kinds above (a new kind needs a line here and in newsVoice.ts).
  const server = readFileSync(join(process.cwd(), 'shared/trader/server.ts'), 'utf8') + readFileSync(join(process.cwd(), 'shared/trader/invasion.ts'), 'utf8');
  expect((server.match(/(addNews|invasionNews)\(/g) ?? []).length).toBe(22); // 20 news lines and the two functions themselves
});
