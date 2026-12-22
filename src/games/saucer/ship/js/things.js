/**
 * Everything a saucer can snatch: how heavy it is (light, medium, heavy, huge), what it is worth, its picture in the Space Zoo and what the
 * Mothership says about it. The farm's values and most of its jokes are Hover to Abduct's (IsaacSuo, MIT); the town, beach, snow and moon are the
 * hub's. Everything goes home after tea, and nothing here is a person.
 */
const t = (cls, value, name, emoji, quips = [], o = {}) => ({ cls, value, name, emoji, quips, ...o });

export const KINDS = {
  // the farm
  wheat: t('light', 2, 'wheat', '🌾', [], { scenery: true, mul: 0.8 }),
  pumpkin: t('light', 50, 'pumpkin', '🎃', ['GOURD-GEOUS!', 'OH MY GOURD!']),
  chicken: t('light', 60, 'chicken', '🐔', ['WHY DID THE CHICKEN CROSS THE BEAM?', 'BAWK TO THE FUTURE!']),
  crow: t('light', 70, 'crow', '🐦‍⬛', ['CAW-GHT!', 'SOMETHING TO CROW ABOUT!']),
  milk: t('light', 80, 'milk can', '🥛', ['UDDERLY GREAT!']),
  sheepdog: t('light', 140, 'sheepdog', '🐕', ['WHO LET THE DOG UP?', 'GOOD BOY!']),
  fence: t('medium', 30, 'fence', '🚧', ['DE-FENCE!'], { mul: 1.5 }),
  hay: t('medium', 40, 'hay bale', '🌿', ['HAY, PUT ME DOWN!', 'HAY THERE!'], { mul: 1.3 }),
  rock: t('medium', 40, 'rock', '🪨', ['YOU ROCK!'], { mul: 1.2 }),
  scarecrow: t('medium', 160, 'scarecrow', '👒', ['OUTSTANDING IN ITS FIELD!']),
  tree: t('medium', 150, 'tree', '🌳', ['TREE-MENDOUS!', 'LEAF IT TO US!'], { mul: 0.8 }),
  sheep: t('medium', 180, 'sheep', '🐑', ['EWE ARE COMING WITH US!', 'BAA-BYE!']),
  pig: t('medium', 180, 'pig', '🐷', ['WHEN PIGS FLY!', 'HOG-WASH!']),
  cow: t('medium', 350, 'cow', '🐄', ['MOO-VING DAY!', 'HOLY COW!', 'TO THE MOOOON!'], { mul: 0.8 }),
  pumpkin_big: t('heavy', 700, 'giant pumpkin', '🧡', ['THAT IS ONE BIG PIE!']),
  well: t('heavy', 500, 'well', '🪣', ['OH, WELL!']),
  coop: t('heavy', 600, 'coop', '🥚', ['FLEW THE COOP!']),
  tractor: t('heavy', 800, 'tractor', '🚜', ['TRACTOR BEAM MEETS TRACTOR!', 'WHEELY GOOD!']),
  car: t('heavy', 850, 'car', '🚗', ['PARKING: SOLVED!', 'NO MORE TRAFFIC!'], { mul: 1.1 }),
  silo: t('huge', 2200, 'silo', '🛢️', ['SILO-NARA!'], { mul: 1.15 }),
  tower: t('huge', 2000, 'tower', '🗼', ['TALL ORDER!', 'GONE WITH THE WIND!'], { mul: 1.2 }),
  farmhouse: t('huge', 2800, 'farmhouse', '🏡', ['EXTREME HOME MAKEOVER!'], { pool: 'house' }),
  barn: t('huge', 3200, 'barn', '🛖', ['BARN TO BE WILD!'], { pool: 'house' }),
  // the town
  flower: t('light', 2, 'flower', '🌷', [], { scenery: true }),
  duck: t('light', 90, 'duck', '🦆', ['A COUSIN!', 'QUACK TO THE SHIP!']),
  cat: t('light', 110, 'cat', '🐈', ['CAT-TASTIC!', 'PURR-FECT!']),
  gnome: t('light', 80, 'garden gnome', '🧙', ['GNOME SWEET GNOME!', 'GNOME-BODY SAW!']),
  cone: t('light', 50, 'road cone', '🔶', ['CONE AWAY!']),
  letterbox: t('medium', 70, 'letterbox', '📮', ['AIR MAIL!'], { mul: 1.3 }),
  hydrant: t('medium', 90, 'hydrant', '🧯', ['WATER SURPRISE!']),
  bin: t('medium', 60, 'rubbish bin', '🗑️', ['TAKING OUT THE BINS!', 'BIN THERE, DONE THAT!'], { mul: 1.2 }),
  bench: t('medium', 90, 'park bench', '🪑', ['TAKE A SEAT!']),
  trolley: t('medium', 170, 'shopping trolley', '🛒', ['OFF ITS TROLLEY!', 'SPACE SHOPPING!']),
  trampoline: t('medium', 260, 'trampoline', '🤸', ['BOING!', 'UP, UP AND NOT COMING DOWN!']),
  lamp: t('medium', 120, 'street lamp', '💡', ['LIGHTS OUT!', 'BRIGHT IDEA!']),
  bush: t('medium', 50, 'bush', '🪴', ['BUSH WHACKED!'], { mul: 1.2 }),
  icecream: t('heavy', 1100, 'ice cream truck', '🍦', ['SPRINKLES, PLEASE!', 'BEST. LOOT. EVER.'], { mul: 1.1 }),
  bus: t('huge', 1900, 'bus', '🚌', ['ALL ABOARD!', 'NEXT STOP: SPACE!'], { mul: 1.3 }),
  fountain: t('heavy', 900, 'fountain', '⛲', ['MAKE A WISH!', 'WHAT A SPLASH!']),
  shop: t('huge', 3300, 'ice cream shop', '🍨', ['SCOOPED IT!', 'THE WHOLE SHOP!'], { pool: 'house' }),
  clocktower: t('huge', 2600, 'clock tower', '🕰️', ['TIME FLIES!', 'STOLE SOME TIME!'], { mul: 1.1 }),
  // the beach
  shell: t('light', 2, 'shell', '🐚', [], { scenery: true }),
  starfish: t('light', 60, 'starfish', '⭐', ['A STAR IS BORNE!']),
  crab: t('light', 100, 'crab', '🦀', ['SOMEONE IS CRABBY!', 'NIPPED IT!']),
  gull: t('light', 70, 'seagull', '🐦', ['BYE BYE, BIRDIE!', 'NO MORE CHIPS FOR YOU!']),
  beachball: t('light', 80, 'beach ball', '🏐', ['HAVING A BALL!']),
  bucket: t('light', 60, 'bucket and spade', '🪏', ['BUCKET LIST!']),
  sandcastle: t('medium', 220, 'sandcastle', '🏰', ['KING OF THE CASTLE!'], { mul: 0.9 }),
  umbrella: t('medium', 130, 'sun umbrella', '⛱️', ['SHADY BUSINESS!'], { mul: 1.2 }),
  deckchair: t('medium', 90, 'deckchair', '🏖️', ['SIT BACK AND RELAX!'], { mul: 1.2 }),
  surfboard: t('medium', 150, 'surfboard', '🏄', ['SURF\'S UP! WAY UP!', 'SPACE WAVES!']),
  turtle: t('medium', 230, 'turtle', '🐢', ['TURTLE-Y AWESOME!', 'SLOW AND STEADY!']),
  seal: t('medium', 330, 'seal', '🦭', ['SEAL-ED THE DEAL!', 'SEAL OF APPROVAL!']),
  palm: t('medium', 160, 'palm tree', '🌴', ['HIGH PALM!'], { mul: 0.8 }),
  icecreamcart: t('heavy', 650, 'ice cream cart', '🍧', ['COOL CART!']),
  rowboat: t('heavy', 500, 'rowing boat', '🚣', ['ROW, ROW, ROW YOUR SAUCER!'], { mul: 1.2 }),
  sailboat: t('heavy', 1200, 'sailing boat', '⛵', ['SAIL AWAY!', 'ALL ABOAT!']),
  hut: t('huge', 2000, 'lifeguard hut', '🛟', ['BEACH CLOSED!'], { mul: 1.2 }),
  beachhouse: t('huge', 2800, 'beach house', '🏠', ['HOLIDAY HOME, ANYONE?'], { pool: 'house' }),
  lighthouse: t('huge', 3400, 'lighthouse', '🚨', ['LIGHT AS A FEATHER!', 'WHAT A BRIGHT FIND!'], { pool: 'house' }),
  // the snow
  snowtuft: t('light', 2, 'snow', '❄️', [], { scenery: true }),
  penguin: t('light', 120, 'penguin', '🐧', ['WADDLE WE DO NOW?', 'P-P-PICKED UP A PENGUIN!']),
  parcel: t('light', 90, 'parcel', '🎁', ['SPECIAL DELIVERY!', 'IT IS A WRAP!']),
  lantern: t('light', 70, 'lantern', '🏮', ['LIGHT-FINGERED!']),
  sled: t('medium', 160, 'sled', '🛷', ['SLEIGH-ED IT!']),
  snowman: t('medium', 200, 'snowman', '⛄', ['SNOW WAY!', 'ICE TO MEET YOU!']),
  reindeer: t('medium', 340, 'reindeer', '🦌', ['OH DEER!', 'REINDEER CAN FLY!']),
  bear: t('heavy', 800, 'polar bear', '🐻‍❄️', ['BEAR-Y NICE!', 'UN-BEAR-ABLY CUTE!'], { mul: 1.2 }),
  snowmobile: t('heavy', 700, 'snowmobile', '🏍️', ['ICE RIDE!'], { mul: 1.2 }),
  igloo: t('heavy', 1100, 'igloo', '🧊', ['IGLOO-K AT THAT!', 'COOL HOUSE!']),
  skilift: t('huge', 2100, 'ski lift', '🚡', ['GOING UP!', 'GIVE US A LIFT!'], { mul: 1.2 }),
  cabin: t('huge', 2700, 'cabin', '🏘️', ['CABIN FEVER!'], { pool: 'house' }),
  chalet: t('huge', 3500, 'ski lodge', '🏔️', ['DIS-LODGED!'], { pool: 'house' }),
  // the moon
  moonrock: t('light', 2, 'moon rock', '🌑', [], { scenery: true }),
  cheese: t('light', 80, 'moon cheese', '🧀', ['SAY CHEESE!', 'SO IT IS MADE OF CHEESE!']),
  sprout: t('light', 90, 'space sprout', '🌱', ['EAT YOUR SPROUTS!']),
  robot: t('medium', 260, 'robot', '🤖', ['BEEP BEEP, BYE BYE!', 'DOES NOT COMPUTE!']),
  alien: t('light', 160, 'little alien', '👽', ['NEED A LIFT, COUSIN?', 'TAKE ME TO YOUR LEADER!']),
  crystal: t('medium', 230, 'moon crystal', '🔮', ['CRYSTAL CLEAR!', 'SHINY!']),
  solar: t('medium', 180, 'solar panel', '🔆', ['POWER GRAB!']),
  mooncow: t('medium', 400, 'moon cow', '🐮', ['SHE JUMPED OVER IT!', 'THE MOO-N!'], { mul: 0.8 }),
  capsule: t('heavy', 750, 'space capsule', '🛰️', ['LOST PROPERTY!']),
  rover: t('heavy', 850, 'moon rover', '🛞', ['GOOD ROVER!', 'ROVER AND OUT!']),
  mooncar: t('heavy', 900, 'moon buggy', '🚙', ['PARKING FINE: ONE PLANET!'], { mul: 1.1 }),
  dish: t('heavy', 1200, 'big dish', '📡', ['DISH OF THE DAY!', 'BAD SIGNAL!']),
  mast: t('huge', 2200, 'radio mast', '📶', ['NO MORE WI-FI!'], { mul: 1.25 }),
  moondome: t('huge', 3000, 'moon dome', '🛸', ['DOME SWEET DOME!'], { pool: 'house' }),
  rocket: t('huge', 3600, 'rocket', '🚀', ['WE HAVE LIFT-OFF!', 'ROCKET? POCKET!']),
  // one hides in every place
  golden: t('light', 1500, 'golden one', '🏆', ['GOLD! GOLD! GOLD!', 'THE MOTHERSHIP IS CHEERING!'], { mul: 0.7 }),
};
export const DROP_QUIPS = ['BUTTERFINGERS!', 'OOPS!', 'ALIEN FUMBLE!', 'GRAVITY STILL WORKS!', 'LOOK OUT BELOW!'];
/** a: what fell. b: what it fell on. */
export const LANDING_QUIPS = [(a, b) => `${a} VS ${b}: ${a} WINS!`, (a, b) => `SPECIAL DELIVERY FOR ${b}!`, (a, b) => `GRAVITY 1, ${b} 0!`, (a, b) => `A ${a} FELL ON A ${b}. CLASSIC.`];
/** This many things in one beam. */
export const BULK_TIERS = [[4, 150, 'BULK ORDER!'], [7, 400, 'WHOLESALE!'], [11, 900, 'CLEARANCE SALE!']];
/** Things in the Space Zoo (everything but the ground cover). */
export const ZOO = Object.keys(KINDS).filter((k) => !KINDS[k].scenery);
