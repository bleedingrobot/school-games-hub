import type { BankSkill } from '../bank';

/** RS.Y7.CMP.TXT.P2: How setting and plot build meaning */
export const STORY_TOOLS: BankSkill = {
  id: 'story-tools',
  help: { title: 'What is the writer building?', steps: ['Ask what the place makes you feel.', 'Ask what actions show about a person.', 'Ask why events happen in that order.'] },
  texts: {
    clock: 'The clock had stopped. Dust lay on every chair.',
    smile: 'She smiled, but her hands shook.',
    shed: 'Tama shoved the shed door. Sunlight fell on Koro’s old waka paddle. He had not touched it since last summer. He lifted it, felt the smooth worn grip, and carried it down to the river.',
    race: 'Mei led the whole way. Near the line, she heard a cry. Ana had tripped. Mei looked at the ribbon, then turned back and held out her hand.',
    storm: '“It will be a perfect picnic,” said Dad. Behind him, black clouds piled over the hills, and the washing began to snap on the line.',
    new: 'Leo stood at the classroom door. Inside, everyone was laughing together. He checked his shoes. He checked his bag. Then someone slid a chair out and patted it.',
    nan: 'Every night, Nan left the porch light on. Priya used to call it a waste. Tonight, walking home late through the fog, she saw it glowing and walked faster.',
    lift: 'Sione said he was not scared of heights. On the lookout, he stayed by the stairs and said the view was just as good from there.',
  },
  types: [
    { id: 'setting', ask: 'What does the setting suggest?', tip: 'Ask what the details tell you about this place or moment.', lines: [
      'clock: The room|No one has been here lately.|The room is being painted.|A party is about to start.',
      'storm: The sky and the washing|The weather is turning bad.|It will stay calm all day.|It is late at night.',
      'nan: The fog and the dark|The walk home feels lonely.|It is a bright, busy noon.|The town is having a fair.',
      'shed: The sun on the paddle|The paddle matters.|The shed is on fire.|The paddle is brand new.',
      'new: The laughing inside|Leo is outside the group.|The class is cross.|School has ended.',
    ] },
    { id: 'character', ask: 'What do we learn about the person?', tip: 'Watch what they do, not just what they say.', lines: [
      'smile: Her shaking hands|She is hiding her fear.|She is about to laugh.|She is very happy.',
      'race: Mei turning back|She puts Ana before winning.|She is too tired to run.|She has forgotten the race.',
      'new: Leo checking his shoes and bag|He feels unsure.|He likes being tidy.|He is in a rush to leave.',
      'lift: Sione staying by the stairs|He is hiding some fear.|He loves high places.|He wants to go up higher.',
      'storm: Dad saying it will be perfect|He hasn’t noticed the clouds.|He is sad about the picnic.|He wants to stay inside.',
    ] },
    { id: 'mood', ask: 'What mood does the writer build?', tip: 'Think how you would feel reading it slowly.', lines: [
      'clock: The whole scene|still and forgotten|busy and joyful|silly and loud',
      'storm: The last sentence|uneasy|sleepy|proud',
      'nan: The glowing light at the end|comfort|jealousy|boredom',
      'new: The pushed out chair|welcome|danger|gloom',
      'race: The cry near the line|sudden worry|calm rest|great joy',
    ] },
    { id: 'evidence', ask: '', tip: 'Find the words that prove it.', lines: [
      'smile: Which words show she is not as calm as she looks?|“her hands shook”|“She smiled”|“She”',
      'clock: Which words show dirt has had time to settle?|“Dust lay”|“every chair”|“The clock”',
      'storm: Which words hint that Dad may be wrong?|“black clouds piled”|“a perfect picnic”|“said Dad”',
      'new: Which words show someone wants Leo to join?|“patted it”|“laughing together”|“checked his bag”',
      'nan: Which words show the light now helps Priya?|“walked faster”|“a waste”|“Every night”',
    ] },
    { id: 'plot-turn', ask: 'Which moment changes the story?', tip: 'Look for where things start to go a new way.', lines: [
      'race: Mei’s race|Ana trips near the line.|Mei starts in the lead.|The ribbon is at the end.',
      'shed: Tama’s day|He opens the shed door.|The paddle has a grip.|Last summer ended.',
      'new: Leo’s first day|A chair is slid out.|He carries a bag.|He wears shoes.',
      'nan: Priya’s view of the light|She sees it through the fog.|Nan has a porch.|She calls it a waste.',
      'race: Mei’s choice|She looks, then turns back.|She hears the crowd cheer.|She crosses the line first.',
    ] },
    { id: 'what-next', ask: 'What is the plot setting you up for?', tip: 'Writers plant clues about what is coming.', lines: [
      'storm: After the picnic plan|The picnic gets rained on.|The day stays hot and still.|Dad wins a race.',
      'shed: After he reaches the river|Tama takes out the waka.|Tama paints the shed.|Tama goes to sleep.',
      'new: After the chair|Leo starts to feel at home.|Leo goes home at once.|He is left out for good.',
      'race: After the hand is held out|The two finish together.|Mei sprints off alone.|The race starts again.',
      'lift: If friends ask him to climb higher|He will find an excuse.|He will race to the top.|He will climb the rail.',
    ] },
    { id: 'why-this-way', ask: 'Why does the writer do this?', tip: 'Ask what would be lost without it.', lines: [
      'storm: Putting clouds right after Dad’s words|to clash with his hopes|to prove Dad is right|to show what they will eat',
      'nan: Telling what Priya used to think|to show she has changed|to show Nan is wasteful|to explain how lamps work',
      'lift: Telling what Sione said first|to contrast words and actions|to describe the stairs|to show the view is poor',
      'race: Letting Mei lead the whole way|so turning back costs more|so Ana seems unkind|so the race seems short',
      'smile: Joining the smile and shaking with “but”|to show two feelings at odds|to show which came first|to show she is cold',
    ] },
    { id: 'big-idea', ask: 'What bigger idea is the story building?', tip: 'Think about what the person learns or shows.', lines: [
      'race: Mei’s story|Kindness can matter more.|Winning is all that counts.|Running is easy.',
      'nan: Priya’s story|Care can be quiet.|Fog is fun to walk in.|Lights cost too much.',
      'new: Leo’s story|A small act can welcome.|Shoes should be clean.|Laughing is rude.',
      'shed: Tama’s story|Old joys can call us back.|Sheds should stay shut.|Summer is too hot.',
      'lift: Sione’s story|People may hide their fears.|Views are best from stairs.|Heights are never scary.',
    ] },
  ],
};
