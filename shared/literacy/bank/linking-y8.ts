import type { BankSkill } from './bank';

/** NZC English 2026 p. 82: similarly, consequently, conversely */
export const LINKING_Y8: BankSkill = {
  id: 'linking-y8',
  help: { title: 'Linking words show how ideas connect', steps: ['similarly means in the same way.', 'consequently means as a result.', 'conversely means the other way round.'] },
  types: [
    { id: 'three', ask: 'Which word fits?', tip: 'Is the second idea alike, a result, or the opposite way round?', lines: [
      'Most cats hunt alone. __, lions hunt in groups.|Conversely|Similarly|Consequently',
      'The bridge fell. __, the road was shut.|Consequently|Similarly|Conversely',
      'Kiwi cannot fly. __, takahē stay on the ground.|Similarly|Consequently|Conversely',
      'I forgot my togs. __, I could not swim.|Consequently|Similarly|Conversely',
      'Days are long in summer. __, they are short in winter.|Conversely|Consequently|Similarly',
    ], whys: [
      'Hunting in groups is the other way round from hunting alone.',
      'The road was shut because the bridge fell, so it is a result.',
      'Both birds stay on the ground, so the ideas are alike.',
      'Missing the swim happened because the togs were forgotten.',
      'Long summer days are turned the other way round in winter.',
    ] },
    { id: 'relation', ask: 'How does the second idea link to the first?', tip: 'Cover the linking word. Are the two ideas alike, opposite, or does one cause the other?', lines: [
      'Rain fell all week. Consequently, the pitch closed.|a result|a likeness|an opposite',
      'Bats hunt at night. Similarly, moreporks hunt after dark.|a likeness|a result|an opposite',
      'Oil floats. Conversely, a stone sinks.|an opposite|a result|a likeness',
      'The shop sold out. Therefore, we made our own.|a result|an opposite|a likeness',
      'Ana loves noise. In contrast, Ben likes quiet.|an opposite|a likeness|a result',
    ], whys: [
      'The rain caused the pitch to close.',
      'Bats and moreporks both hunt at night.',
      'Floating is the opposite of sinking.',
      'Selling out is the reason we made our own.',
      'Loving noise and liking quiet are opposites.',
    ] },
    { id: 'next-idea', ask: 'Which sentence follows best?', tip: 'The linking word sets up what kind of idea must come next.', lines: [
      'Plants need water. Similarly, …|animals need it to live.|the tap was turned off.|rocks can stay dry.',
      'The power went out. Consequently, …|the fridge began to warm.|the power stayed on.|a cat has four legs.',
      'Snails move slowly. Conversely, …|hawks dive very fast.|shells are often brown.|a snail is not fast.',
      'Hana practised every day. Consequently, …|her playing improved.|her brother plays too.|she never practised.',
      'Kea are cheeky in the hills. Similarly, …|weka will pinch your lunch.|some birds are very shy.|the hills are steep.',
    ], whys: [
      'Animals needing water is the same kind of idea as plants needing it.',
      'A fridge warming up is what a power cut leads to.',
      'A fast hawk is the opposite of a slow snail.',
      'Better playing is the result of practising every day.',
      'A weka pinching lunch is cheeky too, so the ideas are alike.',
    ] },
    { id: 'more-links', ask: 'Which linking word fits?', tip: '“Furthermore” adds more. “For instance” and “For example” give a case, and “Nevertheless” means even so.', lines: [
      'The track was muddy. __, we kept going.|Nevertheless|Consequently|Similarly',
      'Many birds cannot fly. __, the kiwi cannot.|For instance|Nevertheless|Conversely',
      'The hall is warm. __, it has plenty of room.|Furthermore|Nevertheless|Conversely',
      'We were very tired. __, we finished the job.|Nevertheless|For instance|Similarly',
      'Some metals rust. __, iron turns brown and flaky.|For example|Nevertheless|Conversely',
    ], whys: [
      'A muddy track might stop you, but we kept going anyway.',
      'The kiwi is one case of a bird that cannot fly.',
      'Having room is one more good thing about the hall.',
      'We finished even though we were very tired.',
      'Iron is one case of a metal that rusts.',
    ] },
    { id: 'same-meaning', ask: '', tip: 'Make up two short sentences joined by the word. Then swap in each choice to test it.', lines: [
      'Which means nearly the same as “consequently”?|as a result|in the same way|on the other hand',
      'Which means nearly the same as “similarly”?|in the same way|as a result|even so',
      'Which means nearly the same as “conversely”?|on the other hand|as well as that|for that reason',
      'Which means nearly the same as “furthermore”?|in addition|in contrast|even so',
      'Which means nearly the same as “nevertheless”?|even so|so then|for example',
    ], whys: [
      'Both show that one thing happened because of another.',
      'Both show that the next idea is like the one before.',
      'Both show that the next idea is the other way round.',
      'Both add one more point.',
      'Both mean that something happens despite what came before.',
    ], clues: [
      'A consequence is what happens because of something.',
      'Similar means alike, as two kittens can be similar.',
      'The converse of something is its reverse.',
      'Further means more, as in going further along the road.',
      'It was freezing. Nevertheless, we still went swimming.',
    ] },
    { id: 'phrase', ask: 'Which phrase fits?', tip: 'Are the two things alike, is one the result of the other, or are they opposite?', lines: [
      'The slip blocked the road. __, we turned back.|As a result|In the same way|On the other hand',
      'Bees carry pollen. __, some moths spread it.|In the same way|As a result|On the other hand',
      'The north was sunny. __, the south had snow.|On the other hand|As a result|In the same way',
      'Our team lacked a goalie. __, Mei stepped in.|For this reason|In the same way|For example',
      'Exercise helps your body. __, sleep does.|In the same way|On the other hand|For this reason',
    ], whys: [
      'Turning back happened because the slip blocked the road.',
      'Bees and moths do the same job.',
      'A sunny north and a snowy south are opposites.',
      'Mei stepped in because there was no goalie.',
      'Exercise and sleep both help your body.',
    ] },
    { id: 'time', ask: 'Which linking word fits?', tip: 'Look for a clue about when the second event happens.', lines: [
      'Mum made the tea. __, I set the table.|Meanwhile|Conversely|For example',
      'We mixed the batter. __, we heated the pan.|Next|Conversely|Similarly',
      'The crew rowed for hours. __, they saw land.|At last|Conversely|For example',
      'We planted seeds in spring. __, we picked beans.|Later|Conversely|Similarly',
      'First, wash your hands. __, start cooking.|After that|Conversely|For instance',
    ], whys: [
      'One job goes on while the other is done, which is “Meanwhile”.',
      'You mix first and then heat the pan, so “Next” fits.',
      'After hours of rowing, the land came into view at last.',
      'Beans are picked some time after planting, so “Later” fits.',
      '“First” starts the steps, and “After that” gives the one to follow.',
    ] },
    { id: 'wrong-link', ask: 'Which word should replace the one in capitals?', tip: 'The sentences make sense, but the link does not. Name the real connection.', lines: [
      'The dam broke. CONVERSELY, the paddock flooded.|Consequently|Similarly|Nevertheless',
      'Ice is cold. SIMILARLY, fire is hot.|Conversely|Consequently|Therefore',
      'Ducks have webbed feet. CONSEQUENTLY, swans do.|Similarly|Conversely|Nevertheless',
      'Sione studied hard. CONVERSELY, Sione passed.|Consequently|Similarly|Meanwhile',
      'Ana saves her money. SIMILARLY, Leo spends all of his.|Conversely|Consequently|Therefore',
    ], whys: [
      'The dam breaking caused the flood, so the link shows a result.',
      'Cold ice and hot fire are opposites.',
      'Ducks and swans are alike in this, so the link shows a likeness.',
      'Passing was the result of studying hard.',
      'Saving money and spending it all are opposites.',
    ] },
  ],
};
