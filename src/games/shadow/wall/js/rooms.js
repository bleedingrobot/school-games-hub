/**
 * Every room. x is 0 to 640 across the wall, heights are above the skirting board, z is out from the wall (the lamp can go
 * from `zmin`, 140 unless it says, to 295). `node scripts/shadow-solve.mjs` finds a way through each room and writes the
 * lamp spots and the fewest lamp moves it found into answers.js: run it after changing a room or the rules.
 *
 * toys: k (shapes.js), x, z, size, lift, flip; walk (speed; round and round), bob [how far, how fast], spin (speed),
 * drag [from, to] (can be slid). wet: water along the bottom. moths [x0, y0, x1, y1, speed]. key: the door is shut until it is
 * found. torch: the blue light that rubs shadows out. swing [how far, how fast]: the lamp hangs and swings by itself.
 */
export const NIGHTS = [
  { id: 'bedroom', name: 'The Bedroom' }, { id: 'bathroom', name: 'The Bathroom' }, { id: 'kitchen', name: 'The Kitchen' },
  { id: 'attic', name: 'The Attic' }, { id: 'treehouse', name: 'The Treehouse' }, { id: 'rooftop', name: 'The Rooftop' },
];

export const ROOMS = [
  // ---- The Bedroom: what a lamp can do
  { name: 'The lift', hint: 'Hop on the book’s shadow. Then drag the lamp up, towards the wall.',
    lamps: [[320, 285]], toys: [{ k: 'book', x: 320, z: 110 }], start: [60, 0], shelves: [[480, 640, 215]], door: [570, 215], star: [150, 285] },
  { name: 'Paper stairs', hint: 'A lamp close to the wall makes big stairs.',
    lamps: [[320, 290]], toys: [{ k: 'stairs', x: 300, z: 105 }], start: [40, 0], shelves: [[520, 640, 330]], door: [590, 330], star: [110, 250],
    chalk: { name: 'Stairs', lamp: [200, 230] } },
  { name: 'Dinosaur mountain', hint: 'A small dinosaur can be a very big hill.',
    lamps: [[320, 290]], toys: [{ k: 'dino', x: 300, z: 108 }], start: [40, 0], shelves: [[520, 640, 385]], door: [590, 385], star: [50, 400],
    chalk: { name: 'Dinosaur', lamp: [420, 200] } },
  { name: 'Ruler bridge', hint: 'Paper hates water! Slide the lamp to stretch the ruler across.', wet: 1,
    lamps: [[440, 280]], toys: [{ k: 'ruler', x: 320, z: 110 }], start: [50, 150], shelves: [[0, 125, 150], [515, 640, 250]], door: [585, 250], star: [320, 365],
    chalk: { name: 'Ruler', lamp: [250, 180] } },
  { name: 'Hats off', hint: 'Things further from the wall grow faster.',
    lamps: [[320, 290]], zmin: 160, toys: [{ k: 'hat', x: 190, z: 128 }, { k: 'book', x: 430, z: 70 }], start: [40, 0], shelves: [[540, 640, 300]], door: [595, 300], star: [60, 300],
    chalk: { name: 'Top hat', lamp: [184, 205] } },
  { name: 'Duck and cloud', hint: 'Ride the duck to the cloud. Then take the lamp past the duck, and its shadow goes.', wet: 1,
    lamps: [[250, 290]], zmin: 112, toys: [{ k: 'cloud', x: 350, z: 88 }, { k: 'duck', x: 250, z: 165 }], start: [45, 70], shelves: [[0, 95, 70], [520, 640, 370]], door: [590, 370], star: [90, 360],
    chalk: { name: 'Duck', toy: 1, lamp: [150, 235] } },

  // ---- The Bathroom: things that move by themselves
  { name: 'Cat taxi', hint: 'The cat walks past again and again. Catch a ride on its back.', wet: 1,
    lamps: [[320, 260]], zmin: 152, toys: [{ k: 'cat', x: 40, z: 118, walk: 36 }], start: [45, 80], shelves: [[0, 100, 80], [530, 640, 215]], door: [590, 215], star: [320, 285] },
  { name: 'Set sail', hint: 'The sail is a hill. Which way should the boat lean?', wet: 1,
    lamps: [[320, 290]], toys: [{ k: 'boat', x: 310, z: 108, flip: true }], start: [45, 60], shelves: [[0, 90, 60], [540, 640, 320]], door: [595, 320], star: [160, 330],
    chalk: { name: 'Sailing boat', lamp: [420, 210] } },
  { name: 'Whale of a time', hint: 'The door is shut. Find the key first.', wet: 1,
    lamps: [[320, 285]], toys: [{ k: 'whale', x: 300, z: 112 }], start: [320, 120], shelves: [[270, 370, 60], [540, 640, 190]], door: [595, 190], key: [60, 215], star: [330, 300],
    chalk: { name: 'Whale', lamp: [400, 200] } },
  { name: 'Umbrella ferry', hint: 'Move the lamp and the umbrella goes the other way.', wet: 1,
    lamps: [[430, 280]], toys: [{ k: 'umbrella', x: 300, z: 112 }], start: [45, 130], shelves: [[0, 90, 130], [550, 640, 330]], door: [600, 330], star: [120, 420],
    chalk: { name: 'Umbrella', lamp: [320, 190] } },
  { name: 'Two ducks', hint: 'One duck is nearer the lamp, so it moves more.', wet: 1,
    lamps: [[320, 290]], zmin: 150, toys: [{ k: 'duck', x: 190, z: 140 }, { k: 'duck', x: 440, z: 80, flip: true }], start: [45, 90], shelves: [[0, 80, 90], [560, 640, 260]], door: [605, 260], star: [320, 290] },
  { name: 'Crab walk', hint: 'Ride the crab, then hop onto the cloud.', wet: 1,
    lamps: [[320, 280]], zmin: 118, toys: [{ k: 'crab', x: 60, z: 112, walk: 34 }, { k: 'cloud', x: 430, z: 100, lift: -14 }], start: [45, 90], shelves: [[0, 90, 90], [0, 80, 330]], door: [35, 330], star: [590, 300] },

  // ---- The Kitchen: toys you can slide
  { name: 'Slide the mug', hint: 'Toys with arrows can be slid along the floor.',
    lamps: [[60, 200]], fixed: 1, toys: [{ k: 'mug', flip: true, x: 210, z: 90, drag: [130, 330] }], start: [40, 0], shelves: [[545, 640, 155]], door: [598, 155], star: [320, 185] },
  { name: 'Teapot top', hint: 'Slide the teapot, move the lamp, or do both.',
    lamps: [[320, 290]], toys: [{ k: 'teapot', x: 240, z: 115, drag: [150, 480] }], start: [40, 0], shelves: [[550, 640, 270]], door: [600, 270], star: [60, 270],
    chalk: { name: 'Teapot', lamp: [235, 170] } },
  { name: 'Under the table', hint: 'You can walk under a big enough table.',
    lamps: [[320, 290]], toys: [{ k: 'table', x: 320, z: 112 }], start: [40, 0], shelves: [[0, 80, 260], [550, 640, 200]], door: [600, 200], key: [320, 45], star: [30, 283],
    chalk: { name: 'Table', lamp: [240, 180] } },
  { name: 'Banana boat', hint: 'Sit in the banana and swing the lamp.', wet: 1,
    lamps: [[320, 290]], toys: [{ k: 'banana', x: 300, z: 110 }], start: [45, 150], shelves: [[0, 90, 150], [545, 640, 340]], door: [598, 340], star: [60, 330],
    chalk: { name: 'Banana', lamp: [260, 200] } },
  { name: 'Biscuit tower', hint: 'Slide one shadow under the other.', wet: 1,
    lamps: [[320, 290]], zmin: 170, toys: [{ k: 'book', x: 170, z: 130, drag: [110, 330] }, { k: 'ruler', x: 430, z: 100 }], start: [45, 70], shelves: [[0, 85, 70], [555, 640, 260]], door: [602, 260], star: [320, 290] },
  { name: 'The night train', hint: 'All aboard! Mind the chimney.', wet: 1,
    lamps: [[320, 270]], zmin: 150, toys: [{ k: 'train', x: 60, z: 118, walk: 38 }], start: [45, 90], shelves: [[0, 95, 90], [540, 640, 250]], door: [595, 250], key: [320, 240], star: [90, 260] },

  // ---- The Attic: the blue light
  { name: 'The rubber light', hint: 'The blue light rubs out shadows. Step inside it, then drag it and it carries you.',
    lamps: [[320, 300]], fixed: 1, torch: [155, 54], toys: [{ k: 'castle', x: 345, z: 220 }], start: [50, 0], shelves: [[470, 610, 270]], door: [560, 270], star: [240, 320] },
  { name: 'Three towers', hint: 'Walk along with the blue light to get through.',
    lamps: [[320, 300]], fixed: 1, torch: [90, 60], toys: [{ k: 'tower', x: 270, z: 200, size: 1.2 }, { k: 'tower', x: 320, z: 200, size: 1.2 }, { k: 'tower', x: 370, z: 200, size: 1.2 }], start: [30, 0], shelves: [[560, 640, 60]], door: [605, 60], star: [470, 300] },
  { name: 'Treasure tomb', hint: 'The key is deep inside. Dig it out with the light.',
    lamps: [[320, 300]], fixed: 1, torch: [60, 200], toys: [{ k: 'pyramid', x: 330, z: 225, size: 1.35 }], start: [30, 0], shelves: [[560, 640, 230]], door: [605, 230], key: [360, 120], star: [250, 60] },
  { name: 'Moth trouble', hint: 'Moths nibble paper. Wait for a gap!',
    lamps: [[320, 300]], fixed: 1, torch: [155, 54], toys: [{ k: 'castle', x: 345, z: 220 }], moths: [[330, 80, 330, 370, 1.1]], start: [50, 0], shelves: [[480, 610, 130]], door: [565, 130], star: [230, 330] },
  { name: 'Cave in a cave', hint: 'The light can carry you up, down and along.',
    lamps: [[320, 300]], fixed: 1, torch: [90, 60], toys: [{ k: 'castle', x: 320, z: 222, size: 1.05 }], moths: [[200, 230, 440, 230, 0.9]], start: [90, 0], shelves: [[30, 130, 330], [500, 600, 330]], door: [80, 330], key: [550, 353], star: [320, 80] },
  { name: 'Lamp and light', hint: 'Now you have both: the lamp makes shadows, and the light rubs them out.',
    lamps: [[320, 290]], zmin: 170, torch: [500, 350], toys: [{ k: 'tower', x: 330, z: 90, size: 1.5 }, { k: 'book', x: 200, z: 125 }], start: [40, 0], shelves: [[550, 640, 260]], door: [600, 260], star: [80, 260] },

  // ---- The Treehouse: swinging, spinning and bobbing
  { name: 'Swing low', hint: 'This lamp swings by itself. You choose how near the wall it hangs.',
    lamps: [[320, 285]], swing: [130, 1], toys: [{ k: 'book', x: 320, z: 110 }], start: [60, 0], shelves: [[530, 640, 230]], door: [590, 230], star: [100, 280] },
  { name: 'Big wheel', hint: 'Hop on an arm and ride it round.',
    lamps: [[320, 285]], toys: [{ k: 'wheel', x: 310, z: 112, spin: -0.55 }], start: [40, 0], shelves: [[545, 640, 300]], door: [598, 300], star: [90, 330] },
  { name: 'Yo-yo', hint: 'Up and down it goes. Hop off at the top.', wet: 1,
    lamps: [[320, 285]], toys: [{ k: 'yoyo', x: 300, z: 108, bob: [26, 1.3] }], start: [50, 110], shelves: [[0, 110, 110], [530, 640, 340]], door: [590, 340], star: [160, 400] },
  { name: 'Kite string', hint: 'The top of the kite is flat enough to stand on.',
    lamps: [[320, 290]], zmin: 150, toys: [{ k: 'slide', x: 200, z: 120 }, { k: 'kite', x: 400, z: 85 }], start: [30, 0], shelves: [[0, 80, 330]], door: [35, 330], star: [590, 380],
    chalk: { name: 'Kite', toy: 1, lamp: [300, 175] } },
  { name: 'Rope bridge', hint: 'The bridge swings with the lamp. Ride it across!', wet: 1,
    lamps: [[320, 270]], swing: [120, 0.8], zmin: 150, toys: [{ k: 'ruler', x: 320, z: 112 }], start: [45, 130], shelves: [[0, 95, 130], [545, 640, 250]], door: [598, 250], star: [320, 350] },
  { name: 'Moonrise', hint: 'Climb the moon while it rocks.', wet: 1,
    lamps: [[320, 285]], zmin: 150, toys: [{ k: 'moon', x: 380, z: 90, bob: [8, 1] }, { k: 'whale', x: 200, z: 125, walk: 30 }], start: [45, 100], shelves: [[0, 95, 100], [560, 640, 330]], door: [605, 330], star: [330, 400] },

  // ---- The Rooftop: two lamps, and everything at once
  { name: 'Two lamps', hint: 'Two lamps, two shadows of every toy. Drag the one you want.',
    lamps: [[160, 285], [500, 285]], toys: [{ k: 'book', x: 320, z: 110 }], start: [40, 0], shelves: [[570, 640, 245]], door: [608, 245], star: [60, 245] },
  { name: 'Two hats', hint: 'Use one shadow to reach the other.',
    lamps: [[200, 285], [460, 285]], toys: [{ k: 'hat', x: 300, z: 112 }], moths: [[180, 260, 460, 260, 0.8]], start: [600, 0], shelves: [[0, 90, 290]], door: [45, 290], star: [590, 250] },
  { name: 'Rooftop cat', hint: 'One cat, two lamps, two taxis.', wet: 1,
    lamps: [[180, 260], [470, 260]], zmin: 155, toys: [{ k: 'cat', x: 100, z: 118, walk: -30, flip: true }], start: [595, 80], shelves: [[545, 640, 80], [0, 90, 240]], door: [45, 240], star: [320, 310] },
  { name: 'Moth moon', hint: 'Ride high, but watch the moths.', wet: 1,
    lamps: [[250, 285]], toys: [{ k: 'cloud', x: 310, z: 92 }, { k: 'crab', x: 180, z: 120 }], zmin: 130, moths: [[260, 150, 260, 330, 1.2]], start: [45, 80], shelves: [[0, 90, 80], [550, 640, 350]], door: [600, 350], star: [120, 380] },
  { name: 'The clock tower', hint: 'Climb, spin and get the key!',
    lamps: [[320, 285]], zmin: 165, toys: [{ k: 'wheel', x: 440, z: 95, spin: 0.5, size: 0.8 }, { k: 'stairs', x: 260, z: 125 }], start: [30, 0], shelves: [[560, 640, 200], [0, 70, 270]], door: [32, 270], key: [605, 223], star: [400, 270] },
  { name: 'The moon door', hint: 'The last door. Use everything you know!', wet: 1,
    lamps: [[320, 285], [120, 290]], zmin: 122, toys: [{ k: 'boat', x: 300, z: 115, walk: 22 }, { k: 'cloud', x: 420, z: 96 }], moths: [[150, 280, 420, 280, 0.7]], start: [45, 90], shelves: [[0, 95, 90], [275, 365, 350]], door: [320, 350], key: [600, 260], star: [60, 330] },
];
