import type { BankSkill } from './bank';

export const STRONG_WORDS: BankSkill = {
  id: 'strong-words',
  help: { title: 'Pick the word that says it best', steps: ['Think about how big, fast or loud it is.', 'Try each word and picture it.', 'A strong word paints a clear picture.'] },
  types: [
    { id: 'strongest', ask: '', tip: 'All the words are close. Which one means the most?', lines: [
      'Which word is the strongest way to say “very cold”?|freezing|cool|chilly',
      'Which word is the strongest way to say “very hot”?|boiling|warm|mild',
      'Which word is the strongest way to say “very big”?|enormous|biggish|largish',
      'Which word is the strongest way to say “very hungry”?|starving|peckish|a bit hungry',
      'Which word is the strongest way to say “very tired”?|exhausted|sleepy|drowsy',
      'Which word is the strongest way to say “very happy”?|overjoyed|pleased|content',
    ] },
    { id: 'a-little', ask: '', tip: 'This time you want a gentle word, not a strong one.', lines: [
      'Which word means “only a little wet”?|damp|soaked|drenched',
      'Which word means “only a little warm”?|lukewarm|boiling|scorching',
      'Which word means “only a little hungry”?|peckish|starving|famished',
      'Which word means “only a little rain”?|drizzle|downpour|flood',
      'Which word means “only a little wind”?|breeze|gale|storm',
    ] },
    { id: 'means-move', ask: '', tip: 'Picture someone moving in each way.', lines: [
      'Which word means “ran very fast”?|sprinted|jogged|strolled',
      'Which word means “walked in a slow, relaxed way”?|strolled|sprinted|dashed',
      'Which word means “walked quietly on your toes”?|tiptoed|stomped|marched',
      'Which word means “moved on hands and knees”?|crawled|skipped|galloped',
      'Which word means “jumped on one foot”?|hopped|crawled|slid',
      'Which word means “walked with heavy, noisy steps”?|stomped|tiptoed|glided',
    ] },
    { id: 'means-say', ask: '', tip: 'Say each word the way it sounds. How loud or clear is it?', lines: [
      'Which word means “said very quietly”?|whispered|shouted|yelled',
      'Which word means “said in a very loud, deep voice”?|bellowed|whispered|mumbled',
      'Which word means “said in a way that is hard to hear”?|mumbled|announced|cheered',
      'Which word means “laughed in a light, silly way”?|giggled|yawned|sighed',
      'Which word means “shouted with joy”?|cheered|groaned|muttered',
    ] },
    { id: 'fit-action', ask: 'Which word fits best?', tip: 'Read the whole sentence. Other words in it give a clue.', lines: [
      'The mouse __ quietly past the sleeping cat.|crept|stomped|crashed',
      'The rocket __ up into the sky with a roar.|zoomed|strolled|crawled',
      'The snail __ slowly across the wet path.|slid|raced|zoomed',
      'The elephant __ noisily through the mud.|stomped|tiptoed|floated',
      'A feather __ gently down to the ground.|drifted|crashed|thumped',
    ] },
    { id: 'fit-size', ask: 'Which word fits best?', tip: 'Look for a clue about size in the rest of the sentence.', lines: [
      'The __ giant could touch the clouds.|enormous|tiny|little',
      'The __ kitten could sit in a teacup.|tiny|huge|giant',
      'It took ten people to hug the __ old tree.|massive|skinny|little',
      'An ant is so __ it can hide under a leaf.|small|tall|wide',
      'The __ giraffe peeped in the top window.|tall|short|flat',
    ] },
    { id: 'fit-describe', ask: 'Which word fits best?', tip: 'What would it feel, look or sound like?', lines: [
      'After a week of rain, the grass was __.|soggy|dusty|crispy',
      'The library was so __ I heard a page turn.|silent|noisy|busy',
      'The hot chips were golden and __.|crunchy|icy|furry',
      'The kitten’s fur felt as __ as a cloud.|soft|rough|prickly',
      'The sun on the water was so __ I blinked.|dazzling|dull|dim',
      'The mud on my boots was thick and __.|sticky|fluffy|crispy',
    ] },
    { id: 'fit-feeling', ask: 'Which word fits best?', tip: 'What just happened? Think how that would feel.', lines: [
      'Mia was __ when she won first prize.|thrilled|grumpy|bored',
      'Ben was __ after waiting all day with nothing to do.|bored|thrilled|cheerful',
      'Ana felt __ on her first day, so she hid behind Mum.|shy|proud|silly',
      'Tama felt __ when he finally tied his own laces.|proud|gloomy|cross',
      'Hana was so __ that she could not stop yawning.|sleepy|excited|jumpy',
    ] },
  ],
};
