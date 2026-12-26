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
    ], whys: [
      'Being tired makes you want to stop, so keeping going is a surprise.',
      'Being only nine makes baking bread a bit of a surprise.',
      'A steep hill could make people give up, but nobody did.',
      'A big lunch should fill you up, so being hungry is a surprise.',
      'Icy water would keep most people out, but Tama still dived in.',
    ] },
    { id: 'although-middle', ...FITS, tip: 'Read the second part first. Would you expect the first part to happen then?', lines: [
      'We got home dry, __ it rained.|although|because|so',
      'Mia wore shorts, __ it was frosty.|although|because|so',
      'The puppy is strong, __ he is tiny.|although|because|so',
      'He could not lift the box, __ it looked light.|although|because|so',
      'The bike squeaked, __ it was brand new.|although|because|so',
    ], whys: [
      'Rain should make you wet, so getting home dry is a surprise.',
      'On a frosty day you would expect warm clothes, not shorts.',
      'You would not expect a tiny puppy to be strong.',
      'A light-looking box should be easy to lift, but it was not.',
      'A brand new bike should not squeak.',
    ] },
    { id: 'however', ...FITS, tip: 'Does the second sentence turn the other way, like a “but”? Which linking word does that?', lines: [
      'Bats are mammals. __, birds are not.|However|For example|In addition',
      'I wanted to fly the kite. __, there was no wind.|However|For example|In addition',
      'Most days are warm here. __, today is freezing.|However|For example|In addition',
      'Kea look cute. __, they can wreck a tent.|However|For example|Instead',
      'The map looked simple. __, we soon got muddled.|However|For example|In addition',
    ], whys: [
      'Bats are mammals but birds are not, so the second idea turns away.',
      'Wanting to fly a kite is stopped by no wind, so the idea turns.',
      'A freezing day goes against the usual warm days.',
      'Looking cute and wrecking a tent pull in opposite ways.',
      'The map looked simple, but the muddle shows the opposite.',
    ] },
    { id: 'in-addition', ...FITS, tip: 'Is the second sentence one more point of the same sort?', lines: [
      'The bus was full. __, it was late.|In addition|For example|Instead',
      'Swimming keeps you fit. __, it is lots of fun.|In addition|For example|Instead',
      'Our hens lay eggs. __, they eat our food scraps.|In addition|For example|Instead',
      'The hut has bunks. __, it has a wood stove.|In addition|For example|Instead',
      'Hana plays netball. __, she is learning guitar.|In addition|For example|Instead',
    ], whys: [
      'Full and late are two problems with the bus, so one is added to the other.',
      'Fitness and fun are two good things about swimming.',
      'Laying eggs and eating scraps are two helpful things the hens do.',
      'Bunks and a stove are two things the hut has.',
      'Netball and guitar are two things Hana does.',
    ] },
    { id: 'for-example', ...FITS, tip: 'Does the second sentence give one case of what the first one says?', lines: [
      'Some birds cannot fly. __, kiwi cannot.|For example|However|Instead',
      'You can help at home. __, you could set the table.|For example|However|Instead',
      'Many sports use a ball. __, netball does.|For example|However|Instead',
      'Some fruit grows on vines. __, grapes do.|For example|However|Instead',
      'Lots of things float. __, a cork floats.|For example|However|Instead',
    ], whys: [
      'Kiwi are one case of birds that cannot fly.',
      'Setting the table is one way of helping at home.',
      'Netball is one of the many sports that use a ball.',
      'Grapes are one fruit that grows on vines.',
      'A cork is one of the things that float.',
    ] },
    { id: 'instead', ...FITS, tip: 'Was one thing swapped for another? Which linking word means “in place of that”?', lines: [
      'We did not walk. __, we took the ferry.|Instead|For example|Whereas',
      'Dad did not buy a cake. __, he baked one.|Instead|For example|Whereas',
      'Rua did not watch TV. __, Rua read a book.|Instead|For example|Whereas',
      'The class did not go out. __, we played inside.|Instead|For example|Whereas',
      'I did not throw the jar away. __, I made a lamp.|Instead|For example|Whereas',
    ], whys: [
      'Taking the ferry happened in place of walking.',
      'Baking a cake happened in place of buying one.',
      'Reading a book happened in place of watching TV.',
      'Playing inside happened in place of going out.',
      'Making a lamp happened in place of throwing the jar away.',
    ] },
    { id: 'whereas', ...FITS, tip: 'Are two different things being set side by side?', lines: [
      'Cats purr, __ dogs bark.|whereas|for example|in addition',
      'Summer is hot, __ winter is cold.|whereas|for example|in addition',
      'My bag is blue, __ Ana’s is green.|whereas|for example|in addition',
      'Sione likes maths, __ Mia prefers art.|whereas|for example|in addition',
      'A snail is slow, __ a hawk is fast.|whereas|for example|in addition',
    ], whys: [
      'It sets cats beside dogs to show how their sounds differ.',
      'It sets summer beside winter to show how they differ.',
      'It sets two bags side by side to show their colours differ.',
      'It sets Sione beside Mia to show they like different things.',
      'It sets a snail beside a hawk to show how their speeds differ.',
    ] },
    { id: 'job', ask: '', tip: 'Think what might be said around it. Does it add, turn against, give one case or give a reason?', lines: [
      '“Also, we saw a seal.” What does Also show?|one more thing|a difference|a reason',
      '“However, it did not work.” What does However show?|a difference|an example|a reason',
      '“For example, eels live here.” What does For example give?|an example|a difference|a reason',
      '“In addition, bring a hat.” What does In addition show?|one more thing|a difference|a reason',
      '“Although it rained, we had fun.” What does Although show?|a surprise|an example|one more thing',
    ], whys: [
      '“Also” adds seeing a seal to other things already said.',
      '“However” turns against what was said before: something did not work.',
      '“For example” brings in eels as one case of a bigger idea.',
      '“In addition” adds bringing a hat to other things to do.',
      'You might expect rain to spoil things, but the fun happened anyway.',
    ] },
  ],
};
