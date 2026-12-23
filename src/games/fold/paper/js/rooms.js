/**
 * Every room. The sheet is x 0 to 400 and y 0 to 520 (up). Things on the back are given where they show through the front;
 * a corner pulled to F mirrors them across the line halfway between. `node scripts/fold-solve.mjs` finds a way through each
 * room and writes it into answers.js (the hints and the fewest folds): run it after changing a room or the rules.
 *
 * corners: which can be pulled. front, back: solid ink [x0, y0, x1, y1]. side 'f' or 'b', at [x, y] (a door's foot), up: which
 * way its top points on the sheet, so a door on the back can start upside down or on its side. key: the door is shut until it
 * is found. pins: sharp, r is the box. springs: bounce when they point up. move: ink that floats (b: on the back), d how far
 * each way, sp how fast. holes [x, y, r]: right through the sheet. bugs: walk from a to z and back. two: both corners can be
 * folded at once. pic: a picture cut in half, whole again when corner c is at `to`.
 */
export const BOOKS = [
  { id: 'maths', name: 'The Maths Book' }, { id: 'comic', name: 'The Comic' }, { id: 'music', name: 'The Music Book' },
  { id: 'map', name: 'The Treasure Map' }, { id: 'stars', name: 'The Star Chart' }, { id: 'origami', name: 'The Origami Box' },
];
const U = [0, 1], D = [0, -1];
const f = (x, y, up = U) => ({ side: 'f', at: [x, y], up }), b = (x, y, up = U) => ({ side: 'b', at: [x, y], up });
const pin = (side, r, up = U) => ({ side, r, up });

export const ROOMS = [
  // ---- The Maths Book: what a fold can do
  { name: 'Turn the page', hint: 'The door is on the back of the paper. Drag the top corner across to bring it here.',
    corners: ['TR'], front: [[0, 0, 90, 110]], back: [[285, 98, 400, 110]], start: [35, 110], door: b(325, 110), star: b(298, 172), show: [92, 520] },
  { name: 'The ferry', hint: 'Hop onto the back of the paper, then fold it out again. You go with it!',
    corners: ['TR'], front: [[0, 0, 80, 100], [310, 0, 400, 80]], back: [[335, 88, 400, 100]], start: [35, 100], door: f(370, 80), star: f(200, 168),
    pic: { name: 'Butterfly', kind: 'butterfly', c: 'TR', to: [160, 520], at: [160, 330], r: 44 } },
  { name: 'The lift', hint: 'Pull the top edge right down to the ground. It makes a good lift.',
    corners: ['TR'], front: [[0, 0, 400, 40], [280, 268, 400, 280]], back: [[90, 508, 220, 520]], start: [40, 40], door: f(360, 280), star: f(60, 450),
    pic: { name: 'Sun', kind: 'sun', c: 'TR', to: [400, 180], at: [320, 180], r: 46 } },
  { name: 'The wall', hint: 'You can’t climb this wall. But plain paper can cover it up!',
    corners: ['TR'], front: [[0, 0, 400, 60], [190, 60, 214, 520]], back: [], start: [50, 60], door: f(350, 60), star: b(310, 415) },
  { name: 'Quarter turn', hint: 'Fold on a slant and an up-and-down line lies flat.',
    corners: ['TR'], front: [[0, 0, 100, 150], [285, 0, 400, 90]], back: [[388, 250, 400, 450]], start: [40, 150], door: f(345, 90), star: b(295, 310),
    pic: { name: 'Fish', kind: 'fish', c: 'TR', to: [120, 240], at: [190, 240], r: 44 } },
  { name: 'Both corners', hint: 'Two corners to pull, one at a time. Go up first, then find the door.',
    corners: ['TR', 'TL'], front: [[0, 0, 130, 50], [285, 0, 400, 250]], back: [[70, 508, 210, 520], [0, 238, 95, 250]], start: [40, 50], door: b(65, 250), star: f(345, 400) },

  // ---- The Comic: pins to cover and keys to find
  { name: 'Mind the pins', hint: 'Pins are sharp! Cover them with paper and walk right over.',
    corners: ['TR'], front: [[0, 0, 400, 60]], back: [], pins: [pin('f', [120, 60, 290, 78])], start: [50, 60], door: f(350, 60), star: b(200, 420),
    pic: { name: 'Star', kind: 'bang', c: 'TR', to: [400, 240], at: [90, 240], r: 46 } },
  { name: 'Locked out', hint: 'The door is shut. The key is on the back, at the top.',
    corners: ['TR'], front: [[0, 0, 400, 50], [250, 50, 270, 520]], back: [[60, 466, 150, 478]], start: [180, 50], door: f(350, 50), key: b(100, 392), star: b(215, 370) },
  { name: 'Upside down', hint: 'This door hangs the wrong way up. Which fold will turn it over?',
    corners: ['TR'], front: [[0, 0, 150, 50], [0, 230, 90, 242]], back: [[180, 508, 400, 520]], pins: [pin('b', [225, 492, 290, 508], D)], start: [60, 50], door: b(360, 508, D), key: f(40, 275), star: b(258, 432) },
  { name: 'Pin shelf', hint: 'Ride up higher than the shelf, then jump down past the pins.',
    corners: ['TR'], front: [[0, 0, 400, 40], [230, 288, 400, 300]], back: [[60, 508, 190, 520]], pins: [pin('f', [230, 300, 285, 318])], start: [40, 40], door: f(365, 300), key: b(110, 402), star: f(200, 460),
    pic: { name: 'Rocket', kind: 'rocket', c: 'TR', to: [400, 150], at: [80, 150], r: 46 } },
  { name: 'Slide over', hint: 'This time the slant comes from the other side.',
    corners: ['TL'], front: [[300, 0, 400, 170], [0, 0, 110, 100]], back: [[0, 230, 12, 440]], pins: [pin('f', [110, 0, 300, 20])], start: [360, 170], door: f(30, 100), key: b(110, 330), star: f(70, 250) },
  { name: 'Carpet ride', hint: 'Ride the back of the paper over the pins. You can stop on the way.',
    corners: ['TR'], front: [[0, 0, 400, 60]], back: [[330, 105, 400, 117]], pins: [pin('f', [110, 60, 330, 80])], start: [45, 60], door: f(370, 60), key: f(215, 215), star: f(130, 212),
    pic: { name: 'Whale', kind: 'whale', c: 'TR', to: [200, 520], at: [200, 360], r: 48 } },

  // ---- The Music Book: springs, and notes that float
  { name: 'Boing!', hint: 'There is a spring on the back. Put it where you need it.',
    corners: ['TR'], front: [[0, 0, 130, 50], [0, 178, 100, 190]], back: [[290, 38, 400, 50]], springs: [b(350, 50)], start: [40, 50], door: f(35, 190), star: f(190, 225),
    pic: { name: 'Bell', kind: 'bell', c: 'TR', to: [240, 520], at: [240, 380], r: 46 } },
  { name: 'Ceiling spring', hint: 'Turn the whole room upside down.',
    corners: ['TR'], front: [[0, 0, 400, 40]], back: [[80, 508, 330, 520], [230, 350, 400, 362]], springs: [b(130, 508, D)], start: [40, 40], door: b(360, 350, D), star: b(60, 330) },
  { name: 'Floating note', hint: 'The note goes up and down on the back. Fold it down to where you can reach.',
    corners: ['TR'], front: [[0, 0, 400, 40]], back: [[240, 308, 400, 320]], move: [{ b: 1, r: [140, 418, 215, 430], d: [0, 58], sp: 1.1 }], start: [50, 40], door: b(360, 308, D), star: b(60, 390) },
  { name: 'Through the wall', hint: 'The note floats right through the wall. You need paper over the wall to do it.',
    corners: ['TR'], front: [[0, 0, 70, 100], [335, 0, 400, 100], [195, 100, 212, 520]], back: [], move: [{ r: [165, 88, 235, 100], d: [72, 0], sp: 0.9 }], start: [30, 100], door: f(370, 100), star: b(205, 440),
    pic: { name: 'Balloon', kind: 'balloon', c: 'TR', to: [400, 260], at: [110, 260], r: 46 } },
  { name: 'High note', hint: 'Bounce first. Then where should the ledge be?',
    corners: ['TR'], front: [[0, 0, 150, 40], [0, 312, 75, 324]], back: [[270, 178, 400, 190]], springs: [f(110, 40), b(380, 190)], start: [40, 40], door: f(25, 324), key: b(300, 262), star: b(360, 340) },
  { name: 'Spring lift', hint: 'A spring on a lift goes higher than either of them.',
    corners: ['TR'], front: [[0, 0, 400, 40], [300, 380, 400, 392]], back: [[60, 508, 250, 520]], springs: [b(90, 508, D)], start: [170, 40], door: f(365, 392), key: b(100, 330), star: f(330, 200),
    pic: { name: 'Drum', kind: 'drum', c: 'TR', to: [400, 200], at: [120, 200], r: 46 } },

  // ---- The Treasure Map: holes right through the paper
  { name: 'Hole in the plan', hint: 'A hole shows what is under it. Can you fold so it misses the wall?',
    corners: ['TR'], front: [[0, 0, 400, 60], [190, 60, 212, 520]], back: [], holes: [[200, 478, 40]], start: [50, 60], door: f(350, 60), star: b(300, 420) },
  { name: 'Dig down', hint: 'Paper covers ink. Can you dig a way down with it?',
    corners: ['TR'], front: [[0, 0, 400, 80], [0, 180, 400, 330]], back: [], start: [60, 330], door: f(350, 80), star: f(60, 125),
    pic: { name: 'Treasure', kind: 'chest', c: 'TR', to: [400, 240], at: [330, 240], r: 48 } },
  { name: 'Growing cliff', hint: 'Stand where the cliff should be, then let it grow back under you.',
    corners: ['TR'], front: [[0, 0, 400, 50], [0, 50, 130, 330]], back: [], start: [330, 50], door: f(40, 330), star: f(140, 405) },
  { name: 'Holey bridge', hint: 'The bridge has a hole in it. Jump!',
    corners: ['TL'], front: [[300, 0, 400, 160], [0, 0, 90, 100]], back: [[0, 200, 12, 440]], holes: [[6, 330, 34]], start: [365, 160], door: f(25, 100), star: b(100, 330) },
  { name: 'Buried key', hint: 'The key is in a cave. Dig in from the top.',
    corners: ['TR'], front: [[0, 0, 160, 250], [160, 0, 400, 90], [160, 170, 400, 250]], back: [], pins: [pin('f', [230, 90, 300, 106])], start: [40, 250], door: f(30, 250), key: f(365, 125), star: f(195, 130),
    pic: { name: 'Parrot', kind: 'parrot', c: 'TR', to: [400, 300], at: [90, 300], r: 46 } },
  { name: 'Keyhole', hint: 'The door is behind the flap. Is there a way to see it?',
    corners: ['TR'], front: [[0, 0, 110, 90], [250, 0, 400, 90]], back: [[250, 78, 400, 90]], holes: [[190, 100, 46]], start: [40, 90], door: f(370, 90), key: b(360, 200), star: b(225, 170) },

  // ---- The Star Chart: night bugs, and corners at the bottom
  { name: 'Night bug', hint: 'Night bugs nip. Cover it up with paper!',
    corners: ['TR'], front: [[0, 0, 400, 50], [0, 130, 400, 142]], back: [], bugs: [{ side: 'f', a: [110, 67], z: [320, 67], sp: 3.4 }, { side: 'f', a: [310, 90], z: [120, 90], sp: 2.7 }], start: [35, 50], door: f(360, 50), star: f(210, 105) },
  { name: 'Bottoms up', hint: 'Bottom corners fold up. What is hiding along the bottom edge?',
    corners: ['BR'], front: [[0, 268, 90, 280]], back: [[60, 0, 400, 12]], start: [40, 280], door: b(360, 0, D), star: f(250, 420),
    pic: { name: 'Moon', kind: 'moon', c: 'BR', to: [400, 180], at: [200, 180], r: 46 } },
  { name: 'Rising up', hint: 'A lift from the bottom! Step on and pull.',
    corners: ['BR'], front: [[0, 88, 80, 100], [320, 388, 400, 400], [0, 250, 80, 262]], back: [[60, 0, 300, 12]], start: [30, 100], door: f(370, 400), key: f(35, 300), star: f(300, 250) },
  { name: 'Bug on board', hint: 'There is a bug on the back too. Wait for your moment.',
    corners: ['TR'], front: [[0, 0, 80, 100], [310, 0, 400, 100]], back: [[230, 88, 400, 100]], bugs: [{ side: 'b', a: [250, 117], z: [370, 117], sp: 1.1 }], start: [30, 100], door: f(370, 100), star: b(390, 190),
    pic: { name: 'Comet', kind: 'comet', c: 'TR', to: [220, 520], at: [220, 370], r: 48 } },
  { name: 'Up and over', hint: 'Lift from the bottom, then bring the door from the top.',
    corners: ['BR', 'TR'], front: [[0, 88, 80, 100], [0, 288, 120, 300]], back: [[90, 0, 260, 12], [300, 288, 400, 300]], start: [35, 100], door: b(330, 300), star: f(45, 420) },
  { name: 'Shooting stars', hint: 'Watch the bug as you ride. Go when it turns away.',
    corners: ['BL'], front: [[320, 0, 400, 120], [0, 338, 70, 350]], back: [[90, 0, 300, 12]], bugs: [{ side: 'f', a: [90, 250], z: [320, 250], sp: 1.3 }], start: [365, 120], door: f(30, 350), star: f(345, 300) },

  // ---- The Origami Box: two folds at once
  { name: 'Two at once', hint: 'Now both folds can stay! One from the top and one from the bottom.', two: 1,
    corners: ['TR', 'BR'], front: [[0, 228, 60, 240]], back: [[270, 508, 400, 520], [50, 0, 280, 12]], start: [30, 240], door: b(360, 508, D), star: f(170, 330),
    pic: { name: 'Crane', kind: 'crane', c: 'BR', to: [400, 160], at: [120, 160], r: 46 } },
  { name: 'Open book', hint: 'The key is on one side and the door is on the other.', two: 1,
    corners: ['TL', 'TR'], front: [[165, 0, 235, 120]], back: [[0, 108, 90, 120], [310, 108, 400, 120]], pins: [pin('b', [0, 120, 26, 136])], start: [200, 120], door: b(325, 120), key: b(75, 185), star: f(200, 222) },
  { name: 'Paper sandwich', hint: 'Cover the wall from above, and lift a floor from below.', two: 1,
    corners: ['TR', 'BR'], front: [[0, 148, 70, 160], [330, 148, 400, 160], [190, 160, 206, 520]], back: [[60, 0, 340, 12]], start: [30, 160], door: f(370, 160), star: b(200, 400) },
  { name: 'Spring box', hint: 'Spring from the bottom, land on the top.', two: 1,
    corners: ['TR', 'BR'], front: [[0, 108, 90, 120], [0, 330, 70, 342]], back: [[200, 508, 400, 520], [80, 0, 260, 12]], springs: [b(180, 0, D)], start: [35, 120], door: b(370, 508, D), key: f(30, 380), star: f(292, 235),
    pic: { name: 'Flower', kind: 'flower', c: 'BR', to: [400, 200], at: [330, 200], r: 46 } },
  { name: 'Bug box', hint: 'One flap for the bug and one for the gap.', two: 1,
    corners: ['TL', 'TR'], front: [[0, 0, 130, 90], [130, 0, 270, 20]], back: [[300, 78, 400, 90], [0, 78, 110, 90]], pins: [pin('f', [130, 20, 270, 40])], bugs: [{ side: 'b', a: [320, 107], z: [390, 107], sp: 1.4 }], start: [115, 90], door: b(320, 90), key: b(15, 150), star: f(200, 190) },
  { name: 'The last fold', hint: 'Everything you know. Up, over, and through the golden door!', two: 1,
    corners: ['TR', 'BR'], front: [[0, 68, 70, 80], [0, 298, 80, 310], [330, 208, 400, 220]], back: [[60, 0, 230, 12], [240, 508, 400, 520]], pins: [pin('b', [240, 492, 300, 508], D)], bugs: [{ side: 'f', a: [110, 180], z: [290, 180], sp: 0.9 }], start: [30, 80], door: b(365, 508, D), key: f(370, 262), star: f(35, 355),
    pic: { name: 'Dragon', kind: 'dragon', c: 'BR', to: [400, 240], at: [200, 240], r: 48 } },
];
