/**
 * The letter teams (spelling patterns) of Word Battle. A word that uses the land's team hits twice as hard, and each boss
 * is finished off by hearing one of these words and spelling it. The first part of each line is the word, the second the
 * sentence Bella's friend reads out with it.
 */
export interface FinishWord {
  word: string;
  heard: string;
}
export interface Team {
  id: string;
  /** What the letters say together. */
  says: string;
  words: FinishWord[];
}

const team = (id: string, says: string, words: [string, string][]): Team => ({ id, says, words: words.map(([word, heard]) => ({ word, heard })) });

export const TEAMS: Team[] = [
  team('ai', 'the long a, as in rain', [
    ['train', 'The train rolled past the farm.'],
    ['paint', 'We used blue paint for the sky.'],
    ['snail', 'A snail left a trail on the path.'],
    ['chain', 'The bike chain fell off.'],
    ['waist', 'Tie the rope around your waist.'],
    ['afraid', 'I am not afraid of the dark.'],
    ['explain', 'Can you explain how it works?'],
    ['complain', 'Dad did not complain about the rain.'],
  ]),
  team('ea', 'the long e, as in beach', [
    ['beach', 'We built a castle at the beach.'],
    ['dream', 'I had a dream about a dragon.'],
    ['steam', 'Steam came out of the kettle.'],
    ['cheap', 'The old bike was cheap to buy.'],
    ['reason', 'Give me one good reason.'],
    ['season', 'Winter is the coldest season.'],
    ['teacher', 'The teacher rang the bell.'],
    ['squeak', 'I heard the mouse squeak.'],
  ]),
  team('oa', 'the long o, as in boat', [
    ['float', 'Will the boat float or sink?'],
    ['toast', 'I had toast for breakfast.'],
    ['coach', 'Our coach blew the whistle.'],
    ['throat', 'My throat is sore today.'],
    ['groan', 'We heard a groan from the cave.'],
    ['coast', 'We drove along the coast.'],
    ['loaf', 'She baked a loaf of bread.'],
    ['goal', 'He kicked the winning goal.'],
  ]),
  team('igh', 'the long i, as in night', [
    ['bright', 'The stars are bright tonight.'],
    ['fright', 'The spider gave me a fright.'],
    ['knight', 'The knight rode to the castle.'],
    ['tight', 'These shoes are too tight.'],
    ['flight', 'The flight to Nelson was short.'],
    ['midnight', 'The owl calls at midnight.'],
    ['lightning', 'The lightning lit up the sky.'],
    ['highest', 'She climbed to the highest branch.'],
  ]),
  team('ou', 'the sound in cloud', [
    ['cloud', 'A dark cloud hid the sun.'],
    ['shout', 'Do not shout in the library.'],
    ['proud', 'I am proud of my drawing.'],
    ['ground', 'The kite fell to the ground.'],
    ['mouth', 'Open your mouth wide.'],
    ['mountain', 'There is snow on the mountain.'],
    ['around', 'We ran around the field.'],
    ['count', 'Count to ten and then look.'],
  ]),
  team('ck', 'the k sound after a short vowel, as in duck', [
    ['truck', 'The truck was full of sand.'],
    ['brick', 'The house is made of brick.'],
    ['shock', 'The cold water was a shock.'],
    ['quick', 'Be quick or we will miss the bus.'],
    ['pocket', 'I have a coin in my pocket.'],
    ['chicken', 'The chicken laid an egg.'],
    ['rocket', 'The rocket flew to the moon.'],
    ['bucket', 'Fill the bucket with water.'],
  ]),
  team('tch', 'the ch sound after a short vowel, as in catch', [
    ['catch', 'Catch the ball with two hands.'],
    ['witch', 'The witch stirred her pot.'],
    ['scratch', 'The cat left a scratch on my arm.'],
    ['kitchen', 'Something smells good in the kitchen.'],
    ['stretch', 'Stretch your arms up high.'],
    ['match', 'We won the soccer match.'],
    ['switch', 'Please switch off the light.'],
    ['patch', 'There is a patch on my jeans.'],
  ]),
  team('dge', 'the j sound after a short vowel, as in bridge', [
    ['bridge', 'We walked across the bridge.'],
    ['fridge', 'The milk is in the fridge.'],
    ['badge', 'She pinned the badge on her shirt.'],
    ['hedge', 'The ball went over the hedge.'],
    ['judge', 'The judge picked the best cake.'],
    ['dodge', 'Dodge the ball or you are out.'],
    ['edge', 'Stay away from the edge.'],
    ['gadget', 'Grandad made a clever gadget.'],
  ]),
  team('ph', 'the f sound, as in dolphin', [
    ['phone', 'The phone rang in the middle of the night.'],
    ['photo', 'Smile for the photo.'],
    ['dolphin', 'A dolphin jumped beside the boat.'],
    ['elephant', 'The elephant sprayed water.'],
    ['alphabet', 'There are twenty-six letters in the alphabet.'],
    ['trophy', 'Our team won the trophy.'],
    ['graph', 'Draw a graph of the results.'],
    ['nephew', 'My nephew is two years old.'],
  ]),
  team('kn', 'the n sound, with a silent k, as in knee', [
    ['knife', 'Cut the bread with a knife.'],
    ['knock', 'Knock on the door first.'],
    ['kneel', 'Kneel down and look under the bed.'],
    ['knuckle', 'I hit my knuckle on the wall.'],
    ['knot', 'Tie a knot in the rope.'],
    ['known', 'I have known her for years.'],
    ['knight', 'The knight fought the dragon.'],
    ['knowledge', 'Her knowledge of sharks is amazing.'],
  ]),
  team('wh', 'the w sound, as in whale', [
    ['whale', 'A whale came up beside the boat.'],
    ['wheel', 'The wheel came off the cart.'],
    ['white', 'The snow was cold and white.'],
    ['whisper', 'Whisper so nobody hears you.'],
    ['whistle', 'The referee blew the whistle.'],
    ['while', 'Hold this while I tie my shoe.'],
    ['wheat', 'Bread is made from wheat.'],
    ['where', 'Where did you hide the key?'],
  ]),
  team('tion', 'shun, as in station', [
    ['station', 'The train stopped at the station.'],
    ['action', 'The film was full of action.'],
    ['fiction', 'That story is fiction, not fact.'],
    ['question', 'She asked a tricky question.'],
    ['direction', 'We walked in the wrong direction.'],
    ['fraction', 'One half is a fraction.'],
    ['invention', 'Her invention can fly.'],
    ['attention', 'Pay attention to the road.'],
  ]),
];

export const teamById = (id: string) => TEAMS.find((t) => t.id === id) ?? TEAMS[0];
/** The word on its own, a sentence, and the word again: one clip. */
export const finishLine = (w: FinishWord) => {
  const name = `${w.word[0].toUpperCase()}${w.word.slice(1)}.`;
  return `${name} ${w.heard} ${name}`;
};
export const allVoiceLines = () => TEAMS.flatMap((t) => t.words.map(finishLine));
