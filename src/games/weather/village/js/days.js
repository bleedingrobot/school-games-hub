/** The 36 forecasts, 6 to a village: what the village may ask for, the day's twist, and which critter hides where. */
import { NOOKS, ORDER, VILLAGES } from './places.js';
import { KIND } from './world.js';

// [name, tip, places, asked for first, twists]
const all = (v) => Object.keys(VILLAGES[v].spots).join(' ');
const D = {
  seaside: [
    ['Thirsty gardens', 'Drag anywhere to float. Hold Rain over a garden. Drink from the sea!', 'carrots flowers pumpkins', 'carrots flowers'],
    ['Washing day', 'New: Wind! Blow the washing dry. Don’t rain on clean sheets.', 'washing windmill carrots flowers', 'washing windmill'],
    ['Hold on to your hat', 'Wind blows things away from you. Get behind the hat and push it home.', 'hat boat barbecue pumpkins washing', 'hat barbecue boat'],
    ['Cold snap', 'New: Snow! Freeze the pond for the skaters. Gardens hate the cold.', 'pond snowman flowers carrots washing windmill', 'pond snowman'],
    ['Scorcher', 'Nana is too hot. Just float over her for shade!', 'nana icecream barbecue flowers pumpkins pond', 'nana icecream barbecue'],
    ['Fair day', 'Everyone is out, and everyone wants something. Good luck!', all('seaside'), 'pumpkins washing snowman'],
  ],
  farm: [
    ['Muddy pigs', 'Pigs love mud, and mud needs rain. Drink from the round lake.', 'mud corn carrots washing windmill', 'mud corn'],
    ['Shoo, crows!', 'Crows are eating the corn! Blow them away, quick.', 'crows corn apples mud hat', 'crows apples'],
    ['Round up the sheep', 'Three sheep to blow into the pen, one at a time or all together.', 'sheep crows corn carrots pond', 'sheep corn'],
    ['Grumbo!', 'Grumbo the storm cloud rains on everything. Blow him right off the edge!', 'corn washing cow apples windmill', 'washing cow', 'grumbo'],
    ['Dry spell', 'It is so hot that you shrink all by yourself. Keep drinking!', 'bonfire cow mud corn pond apples', 'cow bonfire mud', 'hot'],
    ['Harvest day', 'The whole farm needs you, and Grumbo knows it.', all('farm'), 'corn sheep crows', 'grumbo'],
  ],
  mountain: [
    ['Ski school', 'The slope is bare. Hold Snow over it!', 'ski kite saplings snowman washing', 'ski kite'],
    ['The hungry yeti', 'Yeti wants a big bowl of snow. No rain in it, please.', 'yeti chimney ski kite saplings', 'yeti chimney'],
    ['Up, up and away', 'Blow the hot air balloon back to its landing flag.', 'balloon hat yeti saplings pond', 'balloon yeti'],
    ['Gusty', 'A big wind pushes you to and fro today. Push back!', 'balloon washing kite snowman chimney flowers', 'kite chimney', 'windy'],
    ['Grumbo on the slopes', 'Rain melts snow. Keep Grumbo away from the ski slope!', 'ski yeti snowman pond bonfire hat', 'ski snowman', 'grumbo'],
    ['Winter games', 'Halfway through, everybody asks at once. Get ready!', all('mountain'), 'ski pond kite', 'rush'],
  ],
  city: [
    ['Power cut!', 'New: Zap! Hold it, wait for the crackle, and wake up the clock.', 'clock tram fountain flowers', 'clock tram'],
    ['Rooftop gardens', 'Zap machines, but never gardens, washing or people!', 'flowers fountain washing clock kite icecream', 'flowers clock'],
    ['Robot parade', 'The robots have run down. Zap them, and keep them dry.', 'robot tram barbecue hat boat fountain', 'robot barbecue'],
    ['Rush hour', 'Halfway through, everybody asks at once!', 'tram clock hat icecream washing robot pond', 'tram icecream', 'rush'],
    ['Heat wave', 'You shrink in this heat. Sip from the harbour often.', 'icecream fountain flowers barbecue tram pond', 'icecream fountain', 'hot'],
    ['City lights', 'Grumbo hates bright lights. Zap or blow him away!', all('city'), 'clock robot flowers', 'grumbo'],
  ],
  island: [
    ['Sleepy volcano', 'The volcano is waking up. Cool it down with rain!', 'volcano palms hammock kite', 'palms volcano'],
    ['Turtle dash', 'Blow the three baby turtles to the rock pool.', 'turtles hammock palms volcano icecream', 'turtles palms'],
    ['Light the lighthouse', 'Zap the lighthouse, then blow the pirates home.', 'lighthouse ship bonfire nana palms', 'lighthouse ship'],
    ['Trade winds', 'The sea wind pushes everything about today.', 'ship kite hat turtles iceslide hammock', 'iceslide kite', 'windy'],
    ['Grumbo’s holiday', 'Grumbo has come to the beach. He did not bring a towel.', 'nana hammock icecream volcano iceslide lighthouse', 'nana iceslide', 'grumbo'],
    ['Island feast', 'A party on the beach, and they all ask at once!', all('island'), 'bonfire palms lighthouse', 'rush'],
  ],
  carnival: [
    ['Lantern night', 'Puff the lanterns up into the sky.', 'lanterns candyfloss flowers popcorn', 'lanterns flowers'],
    ['The big wheel', 'Zap the big wheel to get it turning.', 'ferris iceslide lanterns candyfloss boat', 'ferris iceslide'],
    ['Boing!', 'The bouncy castle has gone flat. Blow it up!', 'bouncy hat robot popcorn flowers ferris', 'bouncy robot'],
    ['Popcorn panic', 'Hot popcorn, cross Grumbo, and not much time.', 'popcorn candyfloss lanterns iceslide hat bouncy', 'popcorn candyfloss', 'grumbo'],
    ['Fireworks', 'Zap the fireworks, but a gusty wind is about.', 'fireworks ferris robot flowers boat bouncy', 'fireworks flowers', 'windy'],
    ['The greatest show', 'The last night. Everyone at once, and Grumbo too!', all('carnival'), 'fireworks ferris bouncy', 'grumbo rush'],
  ],
};

const NAMES = ['Ribbit', 'Socks', 'Hoot', 'Waddle', 'Clover', 'Rusty', 'Prickles', 'Puddle', 'Crumb', 'Kiri', 'Truffle', 'Ember',
  'Lily', 'Midnight', 'Biscuit', 'Pebble', 'Snowdrop', 'Copper', 'Bramble', 'Sunny', 'Button', 'Manu', 'Petal', 'Sizzle',
  'Pickle', 'Ginger', 'Twilight', 'Captain Flip', 'Marshmallow', 'Blaze', 'Conker', 'Admiral Quack', 'Moonbeam', 'Tama', 'Sir Oinks', 'Spark'];
export const KINDS = ['frog', 'cat', 'owl', 'penguin', 'bunny', 'fox', 'hedgehog', 'duck', 'mouse', 'kiwi', 'pig', 'dragon'];
export const CRITTERS = NAMES.map((name, i) => ({ id: i + 1, name, kind: KINDS[i % 12], tint: Math.floor(i / 12) }));

export const powersOn = (n) => (n === 1 ? ['rain'] : n < 4 ? ['rain', 'wind'] : n < 19 ? ['rain', 'wind', 'frost'] : ['rain', 'wind', 'frost', 'zap']);
const LEN = [50, 60, 65, 70, 75, 85], GAP = [5.2, 4.7, 5.2, 4.5, 4.4, 3.8], WAIT = [19, 18, 18, 17.5, 17, 17], MOST = [2, 3, 3, 3, 4, 5];

export const DAYS = ORDER.flatMap((village, wk) => D[village].map(([name, tip, places, first, twist = ''], d) => {
  const n = wk * 6 + d + 1, powers = powersOn(n), ways = [...powers, ...(n > 4 ? ['shade'] : [])];
  return {
    n, village, name, tip, places: places.split(' '), first: first.split(' '), powers,
    ...Object.fromEntries(twist.split(' ').filter(Boolean).map((t) => [t, true])),
    len: wk ? LEN[d] + (d ? 0 : 12) : LEN[d], gap: wk ? GAP[d] - 0.05 * wk - (d ? 0 : 0.3) : GAP[d], max: wk ? Math.max(3, MOST[d]) : MOST[d], wait: WAIT[d] - 0.2 * wk + (/rush/.test(twist) ? 3.5 : 0) + (/hot/.test(twist) ? 2 : 0) + (/grumbo/.test(twist) ? 1.5 : 0),
    critter: { who: n, at: NOOKS[(n * 3) % 4], need: ways[(n * 5) % ways.length] },
  };
}));

/** Forever Day: no clock. Wishes come faster and faster until the village goes inside. */
export function forever(village, powers) {
  const places = Object.keys(VILLAGES[village].spots).filter((id) => ['shade', ...powers].includes(KIND[id].need));
  return {
    n: 99, village, name: 'Forever Day', places, first: [], powers, len: 0, grumbo: powers.includes('wind'), grumboFrom: 45,
    pace: (t) => ({ gap: Math.max(1.7, 4.8 - t / 34), max: Math.min(8, 2 + Math.floor(t / 18)), wait: Math.max(9, 19 - t / 15) }),
  };
}
