import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which linking words fit?' } satisfies Partial<BankType>;

export const LINKING_Y6: BankSkill = {
  id: 'linking-y6',
  help: { title: 'Linking words add on or show a difference', steps: ['Difference: although, however, whereas, instead.', 'Adding: also, in addition.', 'For example gives one case.'] },
  types: [
    { id: 'although-first', ...FITS, tip: 'Is the second part a surprise after the first part?', lines: [
      '__ we were tired, we kept going.|Although|Because|So',
      '__ she is only nine, she can bake bread.|Although|Because|So',
      '__ the hill was steep, nobody gave up.|Although|Because|So',
      '__ I had a big lunch, I am hungry again.|Although|Because|So',
      '__ the water was icy, Tama dived in.|Although|Because|So',
    ] },
    { id: 'although-middle', ...FITS, tip: 'Do you expect the first part after hearing the second?', lines: [
      'We got home dry, __ it rained.|although|because|so',
      'Mia wore shorts, __ it was frosty.|although|because|so',
      'The puppy is strong, __ he is tiny.|although|because|so',
      'He could not lift the box, __ it looked light.|although|because|so',
      'The bike squeaked, __ it was brand new.|although|because|so',
    ] },
    { id: 'however', ...FITS, tip: 'Does the second sentence turn the other way from the first?', lines: [
      'Bats are mammals. __, birds are not.|However|For example|In addition',
      'I wanted to fly the kite. __, there was no wind.|However|For example|In addition',
      'Most days are warm here. __, today is freezing.|However|For example|In addition',
      'Kea look cute. __, they can wreck a tent.|However|For example|Instead',
      'The map looked simple. __, we soon got muddled.|However|For example|In addition',
    ] },
    { id: 'in-addition', ...FITS, tip: 'Is the second sentence one more point of the same sort?', lines: [
      'The bus was full. __, it was late.|In addition|For example|Instead',
      'Swimming keeps you fit. __, it is lots of fun.|In addition|For example|Instead',
      'Our hens lay eggs. __, they eat our food scraps.|In addition|For example|Instead',
      'The hut has bunks. __, it has a wood stove.|In addition|For example|Instead',
      'Hana plays netball. __, she is learning guitar.|In addition|For example|Instead',
    ] },
    { id: 'for-example', ...FITS, tip: 'Does the second sentence give one case of what the first one says?', lines: [
      'Some birds cannot fly. __, kiwi cannot.|For example|However|Instead',
      'You can help at home. __, you could set the table.|For example|However|Instead',
      'Many sports use a ball. __, netball does.|For example|However|Instead',
      'Some fruit grows on vines. __, grapes do.|For example|However|Instead',
      'Lots of things float. __, a cork floats.|For example|However|Instead',
    ] },
    { id: 'instead', ...FITS, tip: 'Was one thing swapped for another?', lines: [
      'We did not walk. __, we took the ferry.|Instead|For example|Whereas',
      'Dad did not buy a cake. __, he baked one.|Instead|For example|Whereas',
      'Rua did not watch TV. __, Rua read a book.|Instead|For example|Whereas',
      'The class did not go out. __, we played inside.|Instead|For example|Whereas',
      'I did not throw the jar away. __, I made a lamp.|Instead|For example|Whereas',
    ] },
    { id: 'whereas', ...FITS, tip: 'Are two different things being set side by side?', lines: [
      'Cats purr, __ dogs bark.|whereas|for example|in addition',
      'Summer is hot, __ winter is cold.|whereas|for example|in addition',
      'My bag is blue, __ Ana’s is green.|whereas|for example|in addition',
      'Sione likes maths, __ Mia prefers art.|whereas|for example|in addition',
      'A snail is slow, __ a hawk is fast.|whereas|for example|in addition',
    ] },
    { id: 'job', ask: '', tip: 'Read what comes after the linking words. How does it connect to what came before?', lines: [
      '“Also, we saw a seal.” What does Also show?|one more thing|a difference|a reason',
      '“However, it did not work.” What does However show?|a difference|an example|a reason',
      '“For example, eels live here.” What does For example give?|an example|a difference|a reason',
      '“In addition, bring a hat.” What does In addition show?|one more thing|a difference|a reason',
      '“Although it rained, we had fun.” What does Although show?|a surprise|an example|one more thing',
    ] },
  ],
};
