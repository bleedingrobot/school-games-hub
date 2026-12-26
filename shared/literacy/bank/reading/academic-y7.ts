import type { BankSkill } from '../bank';

/** RS.Y7.CMP.VOC.P1: Academic words, Year 7 */
export const ACADEMIC_Y7: BankSkill = {
  id: 'academic-y7',
  help: { title: 'Try more than one way', steps: ['Read the words around it.', 'Look for word parts that you know.', 'Think which subject it is from, then test your meaning.'] },
  types: [
    { id: 'data', ask: '', tip: 'The words after the colon or full stop help you.', lines: [
      '“The data shows a trend: every year is warmer.” What is a trend?|a steady change over time|a single wrong number|a kind of weather',
      '“The results were consistent. Each test gave the same answer.” What does consistent mean?|staying the same|always wrong|hard to read',
      '“Collect evidence: facts, photos and dates.” What is evidence?|things that show it is true|a guess|a question',
      '“The two methods differ. One is quicker.” What does differ mean?|are not the same|are both slow|are finished',
      '“The sample was tiny: just four people.” What is a sample?|a small part of a group|a free gift|the whole town',
    ] },
    { id: 'task-words', ask: '', tip: 'This word tells you what to do.', lines: [
      '“Compare the two poems.” What should you do?|say how they are alike or not|copy them out|learn them by heart',
      '“Summarise the article.” What should you do?|give the main points|write it all again|find spelling errors',
      '“Justify your answer.” What should you do?|give reasons for it|change it|hide it',
      '“Evaluate the plan.” What should you do?|judge how good it is|draw it|follow it',
      '“Identify the main character.” What should you do?|say who it is|describe the cover|write a new ending',
    ] },
    { id: 'cause', ask: '', tip: 'Is it about what makes something happen, or what comes after?', lines: [
      '“Smoking is a factor in lung disease.” What is a factor here?|something that helps cause it|a cure|a number',
      '“The ban had consequences: shops closed.” What are consequences?|things that happen as a result|new rules|reasons before',
      '“The flood affected ten farms.” What does affected mean?|made a difference to|moved away from|was caused by',
      '“Rain contributed to the slip.” What did rain do?|helped cause it|stopped it|hid it',
      '“The outcome was a draw.” What is an outcome?|a result|a plan|a drawing',
    ] },
    { id: 'argument', ask: '', tip: 'Think about how people give opinions.', lines: [
      '“She has a valid point.” What does valid mean?|based on good reasons|silly|too long',
      '“From his perspective, it was unfair.” What is a perspective?|a point of view|a pair of glasses|a promise',
      '“It is a controversial plan.” What does controversial mean?|People argue about it.|Everyone likes it.|It is secret.',
      '“They reached a compromise.” What is a compromise?|each side gives up a little|one side wins it all|a long argument',
      '“He claims that it works.” What does claims mean?|says it is true|proves for sure|doubts',
    ] },
    { id: 'change', ask: '', tip: 'Did it go up, down, or into something new?', lines: [
      '“Numbers declined after 1990.” What happened to them?|They went down.|They went up.|They stayed the same.',
      '“The law was modified.” What happened to it?|It was changed a little.|It was thrown out.|It was read aloud.',
      '“The town expanded.” What did it do?|grew larger|got smaller|moved',
      '“They converted the church into a café.” What does converted mean?|changed into something else|knocked down|cleaned',
      '“Sales fluctuated all year.” What did they do?|went up and down|stayed flat|stopped',
    ] },
    { id: 'science', ask: '', tip: 'Think about how a science report is written.', lines: [
      '“Our hypothesis was that salt melts ice.” What is a hypothesis?|an idea to test|a final answer|a type of salt',
      '“Keep the other variables the same.” What are variables?|things that can change|people in the test|pieces of glass',
      '“We observed the ants for an hour.” What does observed mean?|watched carefully|fed|chased',
      '“The liquid is transparent.” What does transparent mean?|see-through|very thick|bright red',
      '“Repeat it to check that it is accurate.” What does accurate mean?|correct|fast|new',
    ] },
    { id: 'society', ask: '', tip: 'Think about people, places and history.', lines: [
      '“The region has many resources, such as coal.” What are resources?|useful things a place has|types of weather|people’s names',
      '“Rural schools are often small.” What does rural mean?|in the country|in a big city|online',
      '“The conflict lasted two years.” What is a conflict?|a fight or argument|a friendship|a drought',
      '“It was a significant event.” What does significant mean?|important|tiny|forgotten',
      '“They have diverse beliefs.” What does diverse mean?|of many kinds|all the same|very old',
    ] },
    { id: 'pick-word', ask: 'Which word fits best?', tip: 'Try each word in the sentence.', lines: [
      'The graph shows a clear __ between sleep and mood.|relationship|relative|relatively',
      'Two sources gave the same date, so we can be __.|confident|confidence|confide',
      'The author’s __ is that zoos should close.|argument|arguing|arguable',
      'Give an __ of a mammal that lays eggs.|example|exact|exit',
      'The __ of the study was to test the water.|purpose|purple|purposely',
    ] },
  ],
};
