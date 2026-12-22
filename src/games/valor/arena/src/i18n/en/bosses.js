// The 21 bosses: what they are like (one line), how to beat them (up to two), the third star and their moves.
// A move's hint says what to press. Bosses get tired and nap; nobody is hurt.
const boss = (id, { name, trait, tips, star3, moves, extra = {} }) => ({
  [`boss.${id}.name`]: name,
  [`boss.${id}.traits`]: [trait],
  [`boss.${id}.tips`]: tips,
  [`boss.${id}.star3`]: star3,
  ...Object.fromEntries(Object.entries(moves).flatMap(([move, [label, hint]]) => [
    [`boss.${id}.ability.${move}.name`, label],
    [`boss.${id}.ability.${move}.hint`, hint],
  ])),
  ...Object.fromEntries(Object.entries(extra).map(([key, value]) => [`boss.${id}.${key}`, value])),
});

const NO_LOW = 'Keep every hero above 30% health';

export default {
  ...boss('stone-golem', {
    name: 'Mossback Golem',
    trait: 'A grumpy old rock who wants the forest to himself.',
    tips: ['When he lifts his fists, shield your Defender.', 'Magic works best on stone.'],
    star3: 'Block every Earth Smash with a shield',
    moves: { 'earth-smash': ['Earth Smash', 'A big thump at the front! Shield up'] },
  }),
  ...boss('spore-king', {
    name: 'Sporecap King',
    trait: 'He puffs out tickly spores that make everyone feel poorly.',
    tips: ['Heal or cure your team after each puff.', 'Magic works best on him.'],
    star3: NO_LOW,
    moves: { 'spore-burst': ['Spore Puff', 'Tickly spores for everyone! Heal or cure'] },
  }),
  ...boss('goblin-chief', {
    name: 'Goblin Chief',
    trait: 'He blows a horn, and all his little goblins come running.',
    tips: ['When he starts to shout, press Stop.', 'Use a Hit all skill on the little goblins.'],
    star3: 'Stop every Big Shout',
    moves: {
      'call-goblins': ['Goblin Horn', 'Little goblins! Hit them all'],
      'war-cry': ['Big Shout', 'He is about to shout! Stop him'],
    },
    extra: {
      'hard.traits': ['On Hard he gets very cross when he is tired, and jumps at your back row.'],
      'hard.phaseHint.2': 'The Goblin Chief is very cross!',
      'hard.ability.berserk-ambush.name': 'Cross Leap',
      'hard.ability.berserk-ambush.hint': 'He is leaping at your back row! Shield or heal',
    },
  }),
  'enemy.goblin.name': 'Little Goblin',

  ...boss('lava-colossus', {
    name: 'Magma Giant',
    trait: 'He hides in a hot shell that pops if you leave it too long.',
    tips: ['Break his shell fast with Big hit skills.', 'Shield your Defender from his slam.'],
    star3: 'Block every Molten Slam with a shield',
    moves: {
      'magma-shell': ['Magma Shell', 'He is in his shell! Break it fast'],
      'molten-slam': ['Molten Slam', 'A big thump at the front! Shield up'],
    },
  }),
  ...boss('flame-shaman', {
    name: 'Ember Wizard',
    trait: 'His hot song warms the whole room, and his fire imps love it.',
    tips: ['Stop his song every time.', 'Use a Hit all skill on the fire imps.'],
    star3: 'Stop every Hot Song',
    moves: {
      'summon-imps': ['Fire Imps', 'Fire imps! Hit them all'],
      'inferno-chant': ['Hot Song', 'He is starting to sing! Stop him'],
    },
  }),
  'enemy.ember-imp.name': 'Fire Imp',
  ...boss('magma-dragon', {
    name: 'Magma Dragon',
    trait: 'The biggest sneezer in the Lava Caves. His sneezes are made of fire.',
    tips: ['Stop his roar, or he gets stronger.', 'Shield and heal everyone when he breathes fire.'],
    star3: NO_LOW,
    moves: {
      'dragon-breath': ['Fire Breath', 'Fire for everyone! Shield up, then heal'],
      'dragon-roar': ['Mighty Roar', 'He is about to roar! Stop him'],
    },
    extra: {
      'hard.traits': ['On Hard his scales glow hot half way through, and hitting them stings.'],
      'hard.phaseHint.2': 'His scales are glowing hot! Hitting him stings!',
    },
  }),

  ...boss('frost-yeti', {
    name: 'Frosty Yeti',
    trait: 'He loves snowball fights, and he throws the whole hill.',
    tips: ['Shield your Defender from his snow slam.', 'Heal or cure everyone after the cold wind.'],
    star3: 'Block every Snow Slam with a shield',
    moves: {
      'avalanche-slam': ['Snow Slam', 'A big thump at the front! Shield up'],
      'frost-bite': ['Cold Wind', 'Brrr! Everyone is cold and slow. Heal or cure'],
    },
  }),
  ...boss('ice-lich', {
    name: 'Professor Frostbeard',
    trait: 'An icy old wizard who wants winter to last for ever.',
    tips: ['Stop his freezing spell.', 'Break his ice wall fast with Big hit skills.'],
    star3: 'Stop every Freezing Spell',
    moves: {
      'summon-wisp': ['Snow Sprites', 'Snow sprites! Hit them all'],
      'glacial-curse': ['Freezing Spell', 'He is casting a spell! Stop him'],
      'frost-barrier': ['Ice Wall', 'He is behind an ice wall! Break it fast'],
    },
  }),
  'enemy.frost-wisp.name': 'Snow Sprite',
  ...boss('frost-wyrm', {
    name: 'Everfrost Dragon',
    trait: 'She breathes blizzards and sleeps on a pile of icicles.',
    tips: ['Stop her Big Freeze, or she gets stronger.', 'Shield, heal and cure when she breathes snow.'],
    star3: NO_LOW,
    moves: {
      'blizzard-breath': ['Blizzard Breath', 'Snow for everyone! Shield up, then heal'],
      'absolute-zero': ['Big Freeze', 'She is starting the Big Freeze! Stop her'],
    },
    extra: {
      'hard.traits': ['On Hard she learns to pop your strongest hero inside an ice cube.'],
      'hard.phaseHint.2': 'It is getting even colder!',
      'hard.ability.ice-prison.name': 'Ice Cube',
      'hard.ability.ice-prison.hint': 'Your strongest hero is stuck in ice! Cure them',
    },
  }),

  ...boss('abyss-gargoyle', {
    name: 'Grumble Gargoyle',
    trait: 'A stone statue who woke up on the wrong side of the roof.',
    tips: ['Shield your Defender when he dives.', 'Magic works best on stone.'],
    star3: 'Block every Stone Dive with a shield',
    moves: {
      'stone-dive': ['Stone Dive', 'He is diving at the front! Shield up'],
      'abyss-howl': ['Grumbly Howl', 'What a noise! Heal or cure everyone'],
    },
  }),
  ...boss('abyss-assassin', {
    name: 'Night Sneak',
    trait: 'He tiptoes past the front row to bother the heroes at the back.',
    tips: ['Shield or heal the hero he points at.', 'Break his shadow cloak fast with Big hit skills.'],
    star3: 'Shield or heal every time he sneaks up',
    moves: {
      'shadow-ambush': ['Sneak Up', 'He is after a hero at the back! Shield or heal'],
      'shadow-veil': ['Shadow Cloak', 'He is in his cloak! Break it fast'],
    },
  }),
  ...boss('void-mage', {
    name: 'Wizard of Nowhere',
    trait: 'He makes socks, spoons and heroes vanish.',
    tips: ['Stop his spell every time.', 'Cure a hero who is stuck in his cage.'],
    star3: 'Cure your friend from every Star Cage',
    moves: {
      'void-chant': ['Nowhere Spell', 'He is casting a spell! Stop him'],
      'void-cage': ['Star Cage', 'Someone will be stuck! Get a cure ready'],
    },
    extra: {
      'hard.traits': ['On Hard he shakes the whole sky half way through.'],
      'hard.phaseHint.2': 'His magic is going wild!',
      'hard.ability.void-collapse.name': 'Sky Shake',
      'hard.ability.void-collapse.hint': 'The sky is shaking! Everyone shield up',
    },
  }),

  ...boss('temple-warden', {
    name: 'Temple Guard',
    trait: 'He has guarded an empty temple for a thousand years. He is very bored.',
    tips: ['Stop his song every time.', 'Shield your Defender from his big swing.'],
    star3: 'Stop every Temple Song',
    moves: {
      'warden-slash': ['Big Swing', 'A big swing at the front! Shield up'],
      'temple-hymn': ['Temple Song', 'He is starting to sing! Stop him'],
    },
  }),
  ...boss('storm-hawk-knight', {
    name: 'Stormhawk Rider',
    trait: 'She rides the wind and swoops down on the back row.',
    tips: ['Shield or heal the hero she swoops at.', 'Use a Hit all skill on the little stormhawks.'],
    star3: NO_LOW,
    moves: {
      'gale-ambush': ['Swoop', 'She is after a hero at the back! Shield or heal'],
      'call-hawks': ['Hawk Whistle', 'Little stormhawks! Hit them all'],
    },
  }),
  'enemy.storm-hawk.name': 'Little Stormhawk',
  ...boss('fallen-angel', {
    name: 'Sky Queen Stormheart',
    trait: 'She lost her temper, and her sunny sky turned to storm clouds.',
    tips: ['Stop her song. Break her light wall fast.', 'Half way through she grows prickles, so keep healing.'],
    star3: 'Shield or heal every Storm Dive',
    moves: {
      'holy-chant': ['Sky Song', 'She is starting to sing! Stop her'],
      'radiant-ward': ['Light Wall', 'She is behind a wall of light! Break it fast'],
      'dark-ambush': ['Storm Dive', 'She is diving at the back row! Shield or heal'],
    },
    extra: {
      'phaseHint.2': 'The Sky Queen has grown prickles! Hitting her stings!',
      'hard.traits': ['On Hard she calls down one last giant flash.'],
      'hard.phaseHint.2': 'The Sky Queen has grown prickles, and a bright light is gathering!',
      'hard.ability.final-judgment.name': 'Giant Flash',
      'hard.ability.final-judgment.hint': 'A giant flash is coming! Everyone shield up',
    },
  }),

  ...boss('coral-crab', {
    name: 'Coral Crab',
    trait: 'He pinches first and says sorry later.',
    tips: ['Shield your Defender from his claw.', 'Look after the hero he pokes at the back.'],
    star3: 'Block every Big Pinch with a shield',
    moves: {
      'claw-crush': ['Big Pinch', 'A big pinch at the front! Shield up'],
      'coral-ambush': ['Coral Poke', 'He is poking the back row! Shield or heal'],
    },
  }),
  ...boss('abyss-siren', {
    name: 'Coral Queen Bubbles',
    trait: 'She pops visitors into bubbles so they will stay for tea.',
    tips: ['Cure a hero who is stuck in a bubble.', 'Use a Hit all skill on the nibbly fish.'],
    star3: 'Cure your friend from every bubble',
    moves: {
      'bubble-cage': ['Bubble Trap', 'Someone will be stuck! Get a cure ready'],
      'call-piranhas': ['Nibbly Fish', 'Nibbly fish! Hit them all'],
    },
  }),
  'enemy.piranha-swarm.name': 'Nibbly Fish',
  ...boss('abyss-leviathan', {
    name: 'Deep Sea Giant',
    trait: 'When he splashes in the bath, the whole ocean moves.',
    tips: ['Stop his mumbling. Save team shields for the giant waves.', 'One last huge wave comes at the end.'],
    star3: 'Shield the whole team from every giant wave',
    moves: {
      'final-wave': ['Last Huge Wave', 'The biggest wave of all! Everyone shield up'],
      'abyss-chant': ['Deep Mumble', 'He is mumbling a spell! Stop him'],
      'tidal-wave': ['Giant Wave', 'A giant wave is coming! Everyone shield up'],
    },
    extra: {
      'phaseHint.2': 'The Deep Sea Giant is splashing faster!',
      'hard.traits': ['On Hard he also traps your strongest hero in a bubble.'],
      'hard.phaseHint.2': 'He is splashing faster, and bubbles are rising!',
      'hard.ability.bubble-prison.name': 'Bubble Trap',
      'hard.ability.bubble-prison.hint': 'Your strongest hero is in a bubble! Cure them',
    },
  }),

  ...boss('bog-crocodile', {
    name: 'Bog Crocodile',
    trait: 'All teeth, all grin, and up to his tummy in mud.',
    tips: ['Heal your Defender after every chomp.', 'Hit the little leeches before too many come.'],
    star3: 'Keep every hero above 10% health',
    moves: {
      'jaw-crush': ['Big Chomp', 'A big chomp at the front! Get ready to heal'],
      'mud-ambush': ['Mud Hide', 'He is after a hero at the back! Shield or heal'],
      'call-leeches': ['Leech Call', 'Wriggly leeches! Hit them all'],
    },
  }),
  'enemy.leech-swarm.name': 'Wriggly Leeches',
  ...boss('sticky-slime', {
    name: 'Sticky Slime',
    trait: 'Small, wobbly, and stuck to everything.',
    tips: ['Stop the Big Gulp every time.', 'Cure a stuck hero. Break the jelly shell in one go.'],
    star3: 'Stop every Big Gulp',
    moves: {
      gulp: ['Big Gulp', 'It is puffing up! Stop it'],
      'sticky-goo': ['Sticky Goo', 'Someone will be stuck! Get a cure ready'],
      'jelly-shell': ['Jelly Shell', 'It is in its jelly shell! Break it fast'],
    },
  }),
  ...boss('plague-matron', {
    name: 'Moth Queen',
    trait: 'She has the worst cold in the world, and she is sharing it.',
    tips: ['Cure the Sneezles before they spread.', 'Shield and heal everyone for the Giant Sneeze.'],
    star3: 'Never let the Sneezles spread',
    moves: {
      'plague-touch': ['Sneezles', 'Someone will catch the Sneezles! Get a cure ready'],
      'miasma-surge': ['Giant Sneeze', 'Ah, ah, ah... Everyone shield up'],
    },
    extra: {
      rescue: 'The jaguar is free, and wants to help you.',
      'hard.traits': ['On Hard the Sneezles spread faster half way through.'],
      'hard.phaseHint.2': 'The Moth Queen feels an even bigger sneeze coming!',
      'hard.ability.rot-bloom.name': 'Sneezle Storm',
      'hard.ability.rot-bloom.hint': 'Everyone has the sniffles! Heal and cure',
    },
  }),
};
