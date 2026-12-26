import type { BankSkill } from '../bank';

/** RS.Y5.CMP.TXT.P2: Why the writer chose that word */
export const WORD_CHOICE_EFFECT: BankSkill = {
  id: 'word-choice-effect',
  help: { title: 'Why that word?', steps: ['Picture what the word makes you see, hear or feel.', 'Think of a plainer word, then ask what changes.'] },
  types: [
    { id: 'why-word', ask: '', tip: 'Compare it with the plain word. What is added?', lines: [
      '“The wind screamed.” Why say screamed, not blew?|to make it sound scary|to say it was warm|to make it sound calm',
      '“Leo crept down the hall.” Why say crept, not walked?|to show he was being quiet|to show he was running late|to show he was very proud',
      '“The sun scorched the field.” Why say scorched, not warmed?|to show the heat was fierce|to show it was a mild day|to show it was getting dark',
      '“Mia flung open the door.” Why say flung, not opened?|to show a sudden, big move|to show a slow, shy move|to show the door was locked',
      '“The old bus crawled uphill.” Why say crawled, not drove?|to show how slow it was|to show how new it was|to show it had stopped',
    ] },
    { id: 'what-it-tells', ask: '', tip: 'What is the thing being compared to known for?', lines: [
      '“He is a snail in the morning.” What does this tell you?|He is slow.|He is small.|He is wet.',
      '“Nan is a rock for our family.” What does this tell you?|She is steady.|She is hard to hug.|She is very old.',
      '“The classroom was a beehive.” What does this tell you?|It was busy.|It smelt sweet.|It was painted yellow.',
      '“Tama is a sponge for new facts.” What does this tell you?|He soaks them up.|He is often damp.|He forgets them fast.',
      '“The lake was a mirror.” What does this tell you?|It was very still.|It was easy to break.|It was very small.',
    ] },
    { id: 'pick-word', ask: 'Which word does the job best?', tip: 'Think about the feeling the writer is after.', lines: [
      'To sound fierce: The dog __ at the stranger.|snarled|glanced|yawned',
      'To sound joyful: The children __ across the grass.|skipped|trudged|shuffled',
      'To sound gentle: Snow __ onto the roof.|drifted|crashed|hammered',
      'To sound greedy: Ben __ the last slice.|snatched|accepted|saved',
      'To sound magical: The dew __ on the web.|sparkled|sat|dripped',
    ] },
    { id: 'feeling', ask: 'How does the writer want you to feel?', tip: 'Picture yourself in that place.', lines: [
      '“Gran’s kitchen wrapped around me like a blanket.”|safe and warm|trapped and cross|cold and lonely',
      '“The hall loomed, huge and silent, above the tiny boy.”|small and nervous|cheerful and silly|sleepy and full',
      '“Waves giggled and tickled our toes.”|playful|worried|bored',
      '“The clock dragged its hands towards three.”|tired of waiting|rushed and busy|proud and brave',
      '“Grey clouds sagged over the soggy, empty park.”|gloomy|excited|cosy',
    ] },
    { id: 'pick-sentence', ask: '', tip: 'Look at the doing word in each one.', lines: [
      'Which sentence makes the walk sound tiring?|We trudged home.|We skipped home.|We went home.',
      'Which one makes the voice sound angry?|“Stop,” she snapped.|“Stop,” she said.|“Stop,” she sang.',
      'Which one makes the rain sound heavy?|Rain pelted the tent.|Rain dotted the tent.|Rain was on the tent.',
      'Which one makes the cake sound tempting?|The cake oozed chocolate.|The cake had chocolate.|The cake was brown.',
      'Which one makes the runner sound fast?|Aroha flew past us.|Aroha came past us.|Aroha got past us.',
    ] },
    { id: 'writer-view', ask: 'What does the writer want you to think?', tip: 'Is the word kind or unkind to the person or thing?', lines: [
      '“The boys swaggered into the room.”|They seem too sure.|They seem shy.|They seem unwell.',
      '“Mrs Chen’s garden is a jewel box.”|It is a treasure.|It is locked up.|It is far too small.',
      '“A mob of gulls invaded our picnic.”|The gulls are pests.|The gulls are welcome.|The gulls are pretty.',
      '“He babbled on about his new socks.”|His talk is silly.|His talk is wise.|His talk is brief.',
      '“The hero of our street fixed every bike.”|The helper is admired.|The helper is nosy.|The helper is lazy.',
    ] },
    { id: 'swap-word', ask: '', tip: 'Picture it both ways. What is different?', lines: [
      '“Sione nibbled the pie.” If it said gobbled, what would change?|He would seem hungrier.|He would seem less keen.|The pie would seem hot.',
      '“The baby wailed.” If it said whimpered, what would change?|The cry would seem softer.|The cry would seem louder.|The baby would seem glad.',
      '“Priya stared at the box.” If it said peeked, what would change?|The look would be quicker.|The look would be longer.|The box would be bigger.',
      '“The stream raced by.” If it said trickled, what would change?|There would seem less water.|The water would seem wilder.|The stream would seem deeper.',
      '“Ana asked for help.” If it said begged, what would change?|She would seem desperate.|She would seem relaxed.|She would seem bossy.',
    ] },
    { id: 'word-pattern', ask: '', tip: 'Say it aloud. What does the pattern make you notice?', lines: [
      '“The road went on and on and on.” Why repeat “on”?|to make it feel very long|to show the road was steep|to make it feel exciting',
      '“Drip. Drip. Drip.” Why write it like this?|to make you hear each drop|to show a great flood|to show the drops are hot',
      '“She looked. She froze. She ran.” Why use short sentences?|to make it feel quick|to make it feel lazy|to show it took all day',
      '“Slippery, slimy, slithering eels.” Why start words alike?|to make a sliding sound|to make a banging sound|to show there are three',
      '“Not one bird. Not one bee.” Why say “not one” twice?|to stress the emptiness|to count the animals|to show it is crowded',
    ] },
  ],
};
