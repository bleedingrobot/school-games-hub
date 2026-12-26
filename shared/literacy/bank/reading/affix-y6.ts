import type { BankSkill } from '../bank';

/** RS.Y6.CMP.VOC.P1: Challenging words, no help */
export const AFFIX_Y6: BankSkill = {
  id: 'affix-y6',
  help: { title: 'Work it out from the clues', steps: ['Look for a base word or root you know.', 'Read the whole sentence, and the one after it.', 'Swap in your meaning and read it again.'] },
  types: [
    { id: 'in-un', ask: '', tip: 'The beginning means not. What is the rest about?', lines: [
      '“Her voice was inaudible over the wind.” What does inaudible mean?|unable to be heard|very loud|full of anger',
      '“The handwriting was illegible.” What does illegible mean?|unable to be read|neat and clear|in another language',
      '“The damage was irreversible.” What does irreversible mean?|cannot be undone|easy to fix|hard to see',
      '“He was inconsolable when his dog died.” What does inconsolable mean?|too sad to be comforted|quick to forget|very calm',
      '“The two puzzles were indistinguishable.” What does this mean?|You could not tell them apart.|They were both broken.|They were very different.',
    ] },
    { id: 'inter-trans', ask: '', tip: 'inter- means between. trans- means across.', lines: [
      '“It was an international match.” What does international mean?|between countries|inside one school|played at night',
      '“They transported the logs by rail.” What does transported mean?|carried across|cut into pieces|set on fire',
      '“The heavy rain interrupted the game.” What does interrupted mean?|broke into and stopped|made more fun|started',
      '“She translated the letter for Koro.” What does translated mean?|put into another language|threw out|posted',
      '“The pages are interactive.” What can you do?|make them respond to you|only look at them|eat them',
    ] },
    { id: 'clue-contrast', ask: '', tip: 'Although, but and unlike show an opposite.', lines: [
      '“Unlike his talkative sister, Finn was reserved.” What does reserved mean here?|quiet|booked|noisy',
      '“The task looked daunting, but it was easy.” What does daunting mean?|scary to start|quick to do|fun to watch',
      '“Although the soil was barren, one flower grew.” What does barren mean?|not good for growing|rich and dark|very wet',
      '“The lake was tranquil, but the sea was wild.” What does tranquil mean?|calm|deep|salty',
      '“She was generous, while he was stingy.” What does stingy mean?|not willing to share|kind to all|covered in bees',
    ] },
    { id: 'clue-example', ask: '', tip: 'The examples show you what the word means.', lines: [
      '“Bring utensils, such as forks and spoons.” What are utensils?|tools for eating|types of food|warm clothes',
      '“Nocturnal hunters, such as the ruru, sleep by day.” What does nocturnal mean?|active at night|very small|able to swim',
      '“Several obstacles, such as logs and mud, slowed us.” What is an obstacle?|something in the way|something to eat|a short cut',
      '“Citrus fruits, such as lemons, are sour.” Which is a citrus fruit?|an orange|a banana|a plum',
      '“He has many talents, such as juggling.” What is a talent?|something you do well|a type of ball|a silly mistake',
    ] },
    { id: 'clue-result', ask: '', tip: 'What happened because of it? That is your clue.', lines: [
      '“The bridge was so precarious that no one would cross.” What does precarious mean?|not safe|very wide|brand new',
      '“The smell was so repulsive that we ran.” What does repulsive mean?|disgusting|sweet|faint',
      '“The clue was so obscure that no one got it.” What does obscure mean?|hard to understand|easy to see|very long',
      '“She was so meticulous that she found every error.” What does meticulous mean?|very careful|very fast|very bored',
      '“The rope was so frayed that it snapped.” What does frayed mean?|worn into loose threads|tied in a knot|thick and new',
    ] },
    { id: 'roots', ask: '', tip: 'The root gives you the main idea.', lines: [
      'Port means carry. What does “portable” mean?|able to be carried|near the sea|very heavy',
      'Spect means look. What does a spectator do?|watches|builds|sings',
      'Vis means see. What does “visible” mean?|able to be seen|able to be heard|able to be eaten',
      'Rupt means break. What does “erupt” mean?|break out suddenly|join together|fall asleep',
      'Struct means build. What does “construct” mean?|build|pull down|paint',
    ] },
    { id: 'feeling', ask: '', tip: 'What do the person’s actions tell you?', lines: [
      '“Anxious, Mere checked the clock again and again.” What does anxious mean?|worried|sleepy|proud',
      '“He was furious and slammed the gate.” What does furious mean?|very angry|very shy|very pleased',
      '“Bewildered, she turned the map upside down.” What does bewildered mean?|confused|delighted|certain',
      '“Jubilant fans danced in the street.” What does jubilant mean?|very happy|very tired|very quiet',
      '“He was reluctant and dragged his feet.” What does reluctant mean?|not keen|very fast|excited',
    ] },
    { id: 'pick-word', ask: 'Which word fits best?', tip: 'Say the sentence with each word in it.', lines: [
      'The path was __ after weeks with no one cutting it.|overgrown|growth|grower',
      'Her excuse was so silly that it was __.|unbelievable|believer|believing',
      'The old photo was __, so we could not see any faces.|indistinct|distinctly|distinction',
      'We were __ by the loud alarm and could not think.|distracted|distraction|attraction',
      'The __ of the wētā surprised us. It leapt a metre.|agility|agile|fragile',
    ] },
  ],
};
