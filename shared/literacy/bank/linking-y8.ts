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
    ] },
    { id: 'relation', ask: 'How does the second idea link to the first?', tip: 'Look at the linking word at the start of the second sentence.', lines: [
      'Rain fell all week. Consequently, the pitch closed.|a result|a likeness|an opposite',
      'Bats hunt at night. Similarly, moreporks hunt after dark.|a likeness|a result|an opposite',
      'Oil floats. Conversely, a stone sinks.|an opposite|a result|a likeness',
      'The shop sold out. Therefore, we made our own.|a result|an opposite|a likeness',
      'Ana loves noise. In contrast, Ben likes quiet.|an opposite|a likeness|a result',
    ] },
    { id: 'next-idea', ask: 'Which sentence follows best?', tip: 'The linking word sets up what kind of idea must come next.', lines: [
      'Plants need water. Similarly, …|animals need it to live.|the tap was turned off.|rocks can stay dry.',
      'The power went out. Consequently, …|the fridge began to warm.|the power stayed on.|a cat has four legs.',
      'Snails move slowly. Conversely, …|hawks dive very fast.|shells are often brown.|a snail is not fast.',
      'Hana practised every day. Consequently, …|her playing improved.|her brother plays too.|she never practised.',
      'Kea are cheeky in the hills. Similarly, …|weka will pinch your lunch.|some birds are very shy.|the hills are steep.',
    ] },
    { id: 'more-links', ask: 'Which linking word fits?', tip: 'Say what the second sentence is doing: adding, giving an example, or pushing back.', lines: [
      'The track was muddy. __, we kept going.|Nevertheless|Consequently|Similarly',
      'Many birds cannot fly. __, the kiwi cannot.|For instance|Nevertheless|Conversely',
      'The hall is warm. __, it has plenty of room.|Furthermore|Nevertheless|Conversely',
      'We were very tired. __, we finished the job.|Nevertheless|For instance|Similarly',
      'Some metals rust. __, iron turns brown and flaky.|For example|Nevertheless|Conversely',
    ] },
    { id: 'same-meaning', ask: '', tip: 'Put each choice where the word would go and see if the meaning stays.', lines: [
      'Which means nearly the same as “consequently”?|as a result|in the same way|on the other hand',
      'Which means nearly the same as “similarly”?|in the same way|as a result|even so',
      'Which means nearly the same as “conversely”?|on the other hand|as well as that|for that reason',
      'Which means nearly the same as “furthermore”?|in addition|in contrast|even so',
      'Which means nearly the same as “nevertheless”?|even so|so then|for example',
    ] },
    { id: 'phrase', ask: 'Which phrase fits?', tip: 'Read both sentences and decide how the second one is linked.', lines: [
      'The slip blocked the road. __, we turned back.|As a result|In the same way|On the other hand',
      'Bees carry pollen. __, some moths spread it.|In the same way|As a result|On the other hand',
      'The north was sunny. __, the south had snow.|On the other hand|As a result|In the same way',
      'Our team lacked a goalie. __, Mei stepped in.|For this reason|In the same way|For example',
      'Exercise helps your body. __, sleep does.|In the same way|On the other hand|For this reason',
    ] },
    { id: 'time', ask: 'Which linking word fits?', tip: 'Look for a clue about when the second event happens.', lines: [
      'Mum made the tea. __, I set the table.|Meanwhile|Conversely|For example',
      'We mixed the batter. __, we heated the pan.|Next|Conversely|Similarly',
      'The crew rowed for hours. __, they saw land.|At last|Conversely|For example',
      'We planted seeds in spring. __, we picked beans.|Later|Conversely|Similarly',
      'First, wash your hands. __, start cooking.|After that|Conversely|For instance',
    ] },
    { id: 'wrong-link', ask: 'Which word should replace the one in capitals?', tip: 'The sentences make sense, but the link does not. Name the real connection.', lines: [
      'The dam broke. CONVERSELY, the paddock flooded.|Consequently|Similarly|Nevertheless',
      'Ice is cold. SIMILARLY, fire is hot.|Conversely|Consequently|Therefore',
      'Ducks have webbed feet. CONSEQUENTLY, swans do.|Similarly|Conversely|Nevertheless',
      'Sione studied hard. CONVERSELY, Sione passed.|Consequently|Similarly|Meanwhile',
      'Ana saves her money. SIMILARLY, Leo spends all of his.|Conversely|Consequently|Therefore',
    ] },
  ],
};
