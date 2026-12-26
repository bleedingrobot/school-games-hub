import type { BankSkill } from '../bank';

/** RS.6M.CMP.TXT.P2: Words that make you feel */
export const FEELING_WORDS_6M: BankSkill = {
  id: 'feeling-words-6m',
  help: { title: 'Find the feeling word', steps: ['Think of the feeling.', 'Say each word.', 'Which one gives that feeling?'] },
  texts: {
    troll: 'The troll snarled. Goat trembled. The cave was stinky. Then Nan came. She stamped her foot. “Shoo!”',
    bed: 'Ben yawned in his cosy bed. Something growled outside. Ben gasped! It was only the cat.',
    pie: 'Tia’s pie fell in the smelly bin. Tia sobbed. Moe gave her a warm hug. Tia grinned.',
    cub: 'Cub’s soup was slimy. He scowled at it. Mum made him some toast. Cub smiled. Soon he was dozing.',
    pup: 'Thunder boomed. Pup shook under the bed. In came Mia! Pup wagged his tail. Then he napped on her lap.',
    tower: 'Kahu’s tower fell. Kahu cried. Ana glared at the dog. It gave them a slobbery lick. They giggled.',
    dragon: 'A dragon hissed. The king gulped. “I am lost,” the dragon wept. The king gave it a gentle pat.',
    baby: 'Baby wailed. Nan sang a sweet song. “Too loud!” Zac grumped. Soon Baby was snoozing.',
    hat: 'Duck cried. Her hat was gone! “Give it back!” she snapped. Goose was dozing in the fluffy hat.',
    dough: 'A monster crept in. Max screamed. Its hands were gooey. It was Dad, making bread! Max laughed.',
  },
  readTexts: true,
  types: [
    { id: 'happy', ask: '', tip: 'Think what your face or body does when you are happy.', lines: [
      'pie: Which word tells you Tia was happy?|grinned|sobbed|fell',
      'cub: Which word tells you Cub was happy?|smiled|scowled|made',
      'pup: Which word tells you Pup was happy?|wagged|shook|under',
      'tower: Which word tells you they were happy?|giggled|cried|fell',
      'dough: Which word tells you Max was happy?|laughed|screamed|hands',
    ] },
    { id: 'sad', ask: '', tip: 'Think what you do when you are sad.', lines: [
      'pie: Which word tells you Tia was sad?|sobbed|grinned|gave',
      'tower: Which word tells you Kahu was sad?|cried|giggled|gave',
      'dragon: Which word tells you the dragon was sad?|wept|gave|king',
      'baby: Which word tells you Baby was sad?|wailed|sang|snoozing',
      'hat: Which word tells you Duck was sad?|cried|hat|fluffy',
    ] },
    { id: 'cross', ask: '', tip: 'Think how a cross person looks and sounds.', lines: [
      'troll: Which word tells you Nan was cross?|stamped|came|foot',
      'cub: Which word tells you Cub was cross?|scowled|smiled|dozing',
      'tower: Which word tells you Ana was cross?|glared|giggled|lick',
      'baby: Which word tells you Zac was cross?|grumped|sang|soon',
      'hat: Which word tells you Duck was cross?|snapped|dozing|hat',
    ] },
    { id: 'scared', ask: '', tip: 'Think what your body does when you get a fright.', lines: [
      'troll: Which word tells you Goat was scared?|trembled|came|cave',
      'bed: Which word tells you Ben was scared?|gasped|yawned|cosy',
      'pup: Which word tells you Pup was scared?|shook|wagged|napped',
      'dragon: Which word tells you the king was scared?|gulped|gave|pat',
      'dough: Which word tells you Max was scared?|screamed|laughed|making',
    ] },
    { id: 'scary', ask: '', tip: 'Say each word in a big, scary voice.', lines: [
      'troll: Which word makes the troll scary?|snarled|then|came',
      'bed: Which word makes the noise sound scary?|growled|yawned|only',
      'pup: Which word makes the thunder scary?|boomed|wagged|lap',
      'dragon: Which word makes the dragon scary?|hissed|lost|pat',
      'dough: Which word makes the monster scary?|crept|laughed|bread',
    ] },
    { id: 'sleepy', ask: '', tip: 'Think what you do at bedtime.', lines: [
      'bed: Which word tells you Ben was sleepy?|yawned|gasped|outside',
      'cub: Which word tells you Cub was sleepy?|dozing|scowled|toast',
      'pup: Which word tells you Pup was sleepy?|napped|wagged|came',
      'baby: Which word tells you Baby was sleepy?|snoozing|wailed|sang',
      'hat: Which word tells you Goose was sleepy?|dozing|snapped|gone',
    ] },
    { id: 'yucky', ask: '', tip: 'Which word makes you want to say “yuck”?', lines: [
      'troll: Which word makes the cave sound yucky?|stinky|cave|then',
      'pie: Which word makes the bin sound yucky?|smelly|warm|fell',
      'cub: Which word makes the soup sound yucky?|slimy|toast|made',
      'tower: Which word makes the lick sound yucky?|slobbery|tower|gave',
      'dough: Which word makes the hands sound yucky?|gooey|bread|making',
    ] },
    { id: 'nice', ask: '', tip: 'Which word makes you feel good?', lines: [
      'bed: Which word makes the bed sound nice?|cosy|growled|outside',
      'pie: Which word makes the hug sound nice?|warm|smelly|fell',
      'dragon: Which word makes the pat sound nice?|gentle|hissed|lost',
      'baby: Which word makes the song sound nice?|sweet|loud|soon',
      'hat: Which word makes the hat sound nice?|fluffy|gone|snapped',
    ] },
  ],
};
