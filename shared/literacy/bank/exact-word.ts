import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Pick the exact word */
export const EXACT_WORD: BankSkill = {
  id: 'exact-word',
  help: { title: 'Say just what you mean', steps: ['Words with close meanings can be stronger, weaker, kinder or ruder.', 'Choose the one that fits the feeling you want.'] },
  types: [
    { id: 'strongest', ask: '', tip: 'Picture each word acted out. Which one is the most extreme?', lines: [
      'You look up “angry” in a thesaurus. Which word is the strongest?|furious|annoyed|cross',
      'Which word is the strongest way to say “scared”?|terrified|nervous|uneasy',
      'Which word is the strongest way to say “like”?|adore|enjoy|fancy',
      'Which word is the strongest way to say “bright”?|dazzling|shiny|light',
      'Which word is the strongest way to say “surprised”?|astounded|startled|puzzled',
    ] },
    { id: 'kind-word', ask: '', tip: 'Which word would the person be happiest to hear about themselves?', lines: [
      'You want to say someone is thin in a kind way. Which word fits?|slim|bony|scrawny',
      'You want to praise someone who saves money. Which word fits?|thrifty|stingy|miserly',
      'You want to say politely that someone is old. Which word fits?|elderly|ancient|decrepit',
      'You want to praise someone who asks lots of questions. Which word fits?|curious|nosy|prying',
      'You want to praise someone who won’t give up. Which word fits?|determined|stubborn|pig-headed',
    ] },
    { id: 'unkind-word', ask: 'Which word makes it sound like a bad thing?', tip: 'All three are close in meaning, but one is a complaint.', lines: [
      'Ben gets other people to do what he says.|bossy|confident|in charge',
      'Mia thinks she is very good at netball.|boastful|proud|pleased',
      'The fish shop has a strong smell.|stink|scent|aroma',
      'Leo wants to know what others are doing.|nosy|interested|curious',
      'Ana does not like to spend her money.|stingy|careful|thrifty',
    ] },
    { id: 'moved', ask: 'Which word fits?', tip: 'Think about how the person or animal feels as they move.', lines: [
      'Worn out after the tramp, we __ back to the hut.|trudged|skipped|pranced',
      'The proud rooster __ across the yard.|strutted|trudged|limped',
      'With a sore ankle, Hana __ off the court.|limped|strutted|skipped',
      'In no hurry at all, Koro __ along the beach.|ambled|bolted|marched',
      'The startled rabbit __ into its hole.|bolted|ambled|strolled',
    ] },
    { id: 'said', ask: 'Which word fits?', tip: 'Read what was said. How would it sound?', lines: [
      '“Shh, don’t wake the baby,” Mum __.|whispered|bellowed|cheered',
      '“Please, please can I come?” Mei __.|pleaded|ordered|boasted',
      '“Nobody is as fast as me,” Tama __.|boasted|apologised|sobbed',
      '“I’m so sorry I broke it,” Aroha __.|apologised|boasted|cheered',
      '“Hooray, we won!” the team __.|cheered|groaned|muttered',
    ] },
    { id: 'not-nice', ask: 'Which word says more than “nice” here?', tip: 'Think about what is being described.', lines: [
      'The soup Dad made was nice.|tasty|friendly|sunny',
      'The weather for our picnic was nice.|sunny|tasty|polite',
      'The new neighbour who waved was nice.|friendly|crunchy|mild',
      'The woollen blanket felt nice.|cosy|polite|juicy',
      'The view from the hilltop was nice.|stunning|polite|juicy',
    ] },
    { id: 'in-order', ask: '', tip: 'Start with the gentlest word and check each step gets stronger.', lines: [
      'Which list goes from weakest to strongest?|warm, hot, boiling|hot, warm, boiling|boiling, hot, warm',
      'Which list goes from weakest to strongest?|cool, cold, freezing|cold, cool, freezing|freezing, cold, cool',
      'Which list goes from weakest to strongest?|damp, wet, soaked|wet, damp, soaked|soaked, wet, damp',
      'Which list goes from weakest to strongest?|big, huge, gigantic|huge, big, gigantic|gigantic, huge, big',
      'Which list goes from weakest to strongest?|upset, angry, furious|angry, upset, furious|furious, angry, upset',
    ] },
    { id: 'effect', ask: 'Which word gives the effect you want?', tip: 'Say each word and notice the sound and feeling it gives.', lines: [
      'Make it sound calm: The stream __ past.|murmured|roared|thundered',
      'Make the sea sound wild: The waves __.|crashed|lapped|rippled',
      'Make it sound spooky: The old stairs __.|creaked|sang|purred',
      'Make it sound cosy: The little fire __.|crackled|screeched|boomed',
      'Make the bird sound happy: The tūī __.|warbled|screeched|groaned',
    ] },
  ],
};
