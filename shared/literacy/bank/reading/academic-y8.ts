import type { BankSkill } from '../bank';

/** RS.Y8.CMP.VOC.P1: Academic words, Year 8 */
export const ACADEMIC_Y8: BankSkill = {
  id: 'academic-y8',
  help: { title: 'Try more than one way', steps: ['Read the words around it.', 'Look for word parts that you know.', 'Test your meaning in the sentence.'] },
  types: [
    { id: 'unclear', ask: '', tip: 'The next sentence tells you what the word means.', lines: [
      '“The clue was ambiguous. It could mean two things.” What does ambiguous mean?|having no one clear meaning|easy to understand|completely false',
      '“His account was plausible. It could have happened.” What does plausible mean?|believable|impossible|boring',
      '“The rule is arbitrary. No one had a reason for it.” What does arbitrary mean?|not based on a reason|fair to all|very old',
      '“The link is tenuous. It could easily be wrong.” What does tenuous mean?|weak|strong|ten times bigger',
      '“Her reply was concise. It was only six words.” What does concise mean?|short and clear|long and dull|rude',
    ] },
    { id: 'research', ask: '', tip: 'Think about how we judge information.', lines: [
      '“Is the website reliable?” What does reliable mean?|able to be trusted|new|popular',
      '“He was biased and chose his own team.” What does biased mean?|unfairly favouring one side|careful to be fair|bad at sport',
      '“The report is objective.” What does objective mean here?|based on facts, not feelings|full of opinions|a goal',
      '“That is a subjective view.” What does subjective mean?|based on personal feelings|proven by tests|about a school subject',
      '“Cite your sources.” What should you do?|say where it came from|delete them|visit them',
    ] },
    { id: 'argue', ask: '', tip: 'Think about how a writer builds an argument.', lines: [
      '“The evidence refutes his claim.” What does refutes mean?|shows that it is wrong|supports it|repeats it',
      '“She concedes that it costs more.” What does concedes mean?|admits|denies|forgets',
      '“The figures reinforce her argument.” What do they do?|make it stronger|make it weaker|make it longer',
      '“This implies that he knew.” What does implies mean?|suggests without saying|states clearly|asks',
      '“They advocate for clean rivers.” What does advocate mean?|speak up in support|work against|swim in',
    ] },
    { id: 'order-link', ask: '', tip: 'These words show how ideas are linked.', lines: [
      '“He was ill. Nevertheless, he played.” What does nevertheless mean?|in spite of that|because of that|at the same time',
      '“It rained; consequently, we stayed in.” What does consequently mean?|as a result|by surprise|before that',
      '“She sings. Furthermore, she writes songs.” What does furthermore mean?|also|but|never',
      '“The former was red, the latter blue.” Which was blue?|the second one|the first one|both',
      '“Initially it failed.” What does initially mean?|at first|in the end|always',
    ] },
    { id: 'system', ask: '', tip: 'Think about how parts work together.', lines: [
      '“Water is an essential component.” What is a component?|one part of a whole|the whole thing|a compliment',
      '“The process is complex.” What does complex mean?|made of many linked parts|simple|quick',
      '“They allocated two hours for it.” What does allocated mean?|set aside|wasted|lost',
      '“The new rule supersedes the old one.” What does supersedes mean?|takes the place of|is the same as|came before',
      '“Exercise regulates your mood.” What does regulates mean?|helps control|ruins|hides',
    ] },
    { id: 'society', ask: '', tip: 'Think about people and power.', lines: [
      '“They were denied autonomy.” What is autonomy?|the power to run your own life|a type of car|a free lunch',
      '“The treaty was a catalyst for change.” What is a catalyst here?|something that sets off change|something that stops it|a list',
      '“The gap between rich and poor is a disparity.” What is a disparity?|a big difference|a sameness|a sadness',
      '“The tribe retained its land.” What does retained mean?|kept|sold|explored',
      '“It was a contemporary account.” It was written that year. What does contemporary mean here?|from the same time|from long after|made up',
    ] },
    { id: 'author', ask: '', tip: 'Think about what a writer does and how it sounds.', lines: [
      '“The tone is ironic.” What is irony?|saying the opposite on purpose|speaking loudly|using rhyme',
      '“The author alludes to an old myth.” What does alludes mean?|hints at|argues against|writes out in full',
      '“The poem evokes sadness.” What does evokes mean?|brings out a feeling|hides a feeling|cures',
      '“The narrator is unreliable.” What should a reader do?|question what they say|believe it all|stop reading',
      '“A recurring image of water runs through it.” What does recurring mean?|coming up again and again|seen once|very wet',
    ] },
    { id: 'pick-word', ask: 'Which word fits best?', tip: 'Try each word in the sentence. Check the ending too.', lines: [
      'There is not __ evidence to prove it.|sufficient|sufficiently|efficiency',
      'We can __ from the tracks that a deer passed by.|infer|inference|inferior',
      'The two theories are not __; both could be right.|contradictory|contradict|contradiction',
      'She gave a __ explanation, covering every step.|comprehensive|comprehend|comprehension',
      'The writer’s __ of the city is a gloomy one.|portrayal|portrayed|portray',
    ] },
  ],
};
