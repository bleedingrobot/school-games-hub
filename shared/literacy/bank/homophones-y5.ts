import type { BankSkill, BankType } from './bank';

const FITS = { ask: 'Which word fits?', sound: true } satisfies Partial<BankType>;

export const HOMOPHONES_Y5: BankSkill = {
  id: 'homophones-y5',
  help: { title: 'They sound the same, so look at what they mean', steps: ['Read the whole sentence and think what the missing word means.'] },
  types: [
    { id: 'queue', ...FITS, tip: 'queue: a line of people. cue: a signal to start, or a pool stick.', lines: [
      'We stood in the __ for tickets.|queue|cue',
      'There was a long __ at the ice cream van.|queue|cue',
      'Please __ quietly by the door.|queue|cue',
      'The actor waited for her __ to go on.|cue|queue',
      'He hit the white ball with a pool __.|cue|queue',
      'When I nod, that is your __ to start.|cue|queue',
    ] },
    { id: 'cereal', ...FITS, tip: 'cereal: grain food. serial: in a series, one after another.', lines: [
      'I had a bowl of __ for breakfast.|cereal|serial',
      'Pour some milk on your __.|cereal|serial',
      'Wheat and oats are __ crops.|cereal|serial',
      'Each new bike has a __ number.|serial|cereal',
      'The radio story is a __ in six parts.|serial|cereal',
    ] },
    { id: 'principal', ...FITS, tip: 'principal: a head of school, or main. principle: a rule you live by.', lines: [
      'The __ runs our school.|principal|principle',
      'Our __ spoke at assembly.|principal|principle',
      'The __ reason we came was to swim.|principal|principle',
      'Being fair is a good __ to live by.|principle|principal',
      'She will not cheat, as a matter of __.|principle|principal',
      'Sharing is a __ we follow in our class.|principle|principal',
    ] },
    { id: 'stationary', ...FITS, tip: 'stationary: standing still. stationery: paper, pens and such.', lines: [
      'The bus was __ at the red lights.|stationary|stationery',
      'Wait until the car is fully __.|stationary|stationery',
      'The train sat __ for ten minutes.|stationary|stationery',
      'We bought pens at the __ shop.|stationery|stationary',
      'The rulers live in the __ cupboard.|stationery|stationary',
      'Nana writes letters on pretty __.|stationery|stationary',
    ] },
    { id: 'peace', ...FITS, tip: 'piece: a part of something. peace: calm and quiet.', lines: [
      'May I have a __ of cake?|piece|peace',
      'One __ of the puzzle is missing.|piece|peace',
      'Write your name on a __ of paper.|piece|peace',
      'I read my book in __ and quiet.|peace|piece',
      'A white dove is a sign of __.|peace|piece',
      'The two teams made __ and shook hands.|peace|piece',
    ] },
    { id: 'weather', ...FITS, tip: 'weather: sun, rain and wind. whether: if.', lines: [
      'The __ is sunny today.|weather|whether',
      'Check the __ before you go tramping.|weather|whether',
      'Ducks love rainy __.|weather|whether',
      'I don’t know __ to swim or run.|whether|weather',
      'Tell me __ you can come.|whether|weather',
      'We asked __ the shop was open.|whether|weather',
    ] },
    { id: 'aloud', ...FITS, tip: 'allowed: you may. aloud: so people can hear.', lines: [
      'Are we __ to swim here?|allowed|aloud',
      'Dogs are not __ on the field.|allowed|aloud',
      'You are __ one more turn.|allowed|aloud',
      'Please read the poem __.|aloud|allowed',
      'The funny joke made me laugh __.|aloud|allowed',
      'Say the spelling words __.|aloud|allowed',
    ] },
    { id: 'past', ...FITS, tip: 'passed is something someone did. past is about time or going by.', lines: [
      'The bus __ us on the hill.|passed|past',
      'Tama __ the ball to Mia.|passed|past',
      'We all __ the swimming test.|passed|past',
      'We walked __ the dairy.|past|passed',
      'It is half __ three.|past|passed',
      'In the __, people wrote with feathers.|past|passed',
    ] },
  ],
};
