import { MapMaker, PEOPLE, TD, TT, X, towerRooms } from './lib.mjs';

/*
 * Planet Numora (docs/plans/monsters-alien-world/PLAN.md). Area 7 is Crater Landing, the planet's town; the six
 * regions (areas 8 to 13) follow in AW.3 and AW.4. Tiles are stand-ins until the painted maps arrive.
 */

// ───────────────────────── Crater Landing (the planet's town) ─────────────────────────
/** The comet crater (alien world AW.7): today's comet visitor waits here when the comet lands in this region. */
function comet(m, x, y) {
  m.object('comet', 'Comet crater', x, y, { text: 'A round crater, still warm. Comets sometimes land here!', gid: X(18) });
  m.wall(x, y, X(18));
}

export function craterLanding() {
  const m = new MapMaker('crater-landing', 'Crater Landing', 22, 16, 7, [], 'cave');
  m.paintBiome = 'crater';
  m.border([[10, 0], [11, 0]], (x, y) => m.crystal(x, y));
  m.path(10, 0, 2, 13); m.path(3, 10, 16, 2); m.path(4, 6, 3, 4);
  m.hut(3, 3, 6, 6, 'Nurse Pip', 'Welcome to the healing pod! Space travel is tiring for monsters.', 'right');
  m.rocket('Rocket', 10, 14, 'Your rocket, parked in the crater. It can fly you home to Harbour Town any time.');
  m.spot('rocket', 10, 13, 'up');
  m.welcome('crater-sign', 13, 12, 'Crater Landing, Planet Numora. Two moons hang in the purple sky, but they have no light.\nEvery monster here is an alien. Your Earth monsters wear space helmets!');
  m.person('Zib', PEOPLE.monk, 14, 9, 'left', 'Blip blip! You are an EARTH trainer? I am Zib! I have never seen monsters like yours.\nOur two moons lost their light and all the aliens are sleepy and grumpy. Each Star Dome keeps a piece of moonlight.\nThe path north goes to Wobble Swamp, the first region. Win the Star badges in the Star Domes and bring the moonlight back!');
  m.market('Market keeper Vex', PEOPLE.wizard, 17, 6, 'down', 'Welcome to the alien market! Alien monsters drop Star bits when you beat them. Spend them here!\nStar nets catch aliens twice as well, Moon berries heal, and every week I have one meteor egg.');
  m.person('Old Orbo', PEOPLE.elder, 6, 12, 'right', 'Alien monsters have their own wheel: Goo beats Plasma, Plasma beats Crystal, Crystal beats Gravity, Gravity beats Spore, Spore beats Void, and Void beats Goo.\nYour Earth monsters each have one alien buddy type they are extra good against. Look at the two-ring wheel in your menu!');
  m.sign('north-sign', 12, 1, 'North: Wobble Swamp, the first region of Planet Numora.');
  m.warp('to-swamp', 10, 0, 'wobble-swamp', 21, 18, 'up');
  m.warp('to-swamp-2', 11, 0, 'wobble-swamp', 21, 18, 'up');
  m.puzzle('Alien number door', 'number-door', 18, 11, 'A round door covered in alien number signs. Zib says Moon boots are kept behind it.');
  m.spot('start', 10, 12, 'up');
  m.spot('nurse', 7, 6, 'left');
  m.scatter(10, (x, y) => m.crystal(x, y), { seed: 41 });
  m.scatter(6, (x, y) => m.stalagmite(x, y), { seed: 42 });
  m.save();
}

// ───────────────────────── Region 1: Wobble Swamp (Goo), area 8 ─────────────────────────
export function wobbleSwamp() {
  const wild = ['blorbit', 'blorbit', 'squishle', 'squishle', 'gloopop', 'gloopop', 'zappik', 'kitelash', 'puffpod', 'floatbit', 'eyebob', 'chompuff', 'zingle', 'wobbluxe'];
  const m = new MapMaker('wobble-swamp', 'Region 1: Wobble Swamp', 25, 20, 8, wild, 'green');
  m.paintBiome = 'swamp';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[21, 19], [3, 0]], (x, y) => m.bush(x, y));
  m.path(20, 12, 2, 7); m.path(9, 12, 13, 2); m.path(9, 6, 2, 8); m.path(3, 6, 8, 2); m.path(3, 2, 2, 5);
  m.longGrass(10, 15, 5, 3); m.longGrass(2, 9, 6, 2); m.longGrass(13, 7, 8, 3); m.longGrass(5, 8, 3, 1); m.longGrass(5, 2, 2, 3);
  m.water(15, 1, 9, 5); m.water(1, 12, 6, 6); m.water(12, 9, 2, 2); // jelly pools
  m.towerBuilding(8, 1, 'dome');
  m.warp('to-dome', 10, 5, 'dome-1-hall', 5, 7, 'up');
  m.hut(16, 15, 19, 16, 'Nurse Blip', 'Bloop! Welcome, Earth trainer. Let me wobble your monsters better.', 'left');
  m.gate('region-2-gate', 3, 1, 'goo', 'A wall of wobbly jelly blocks the way north. A sign says: "Crystal Canyons. Only for trainers with the Goo Star badge!"');
  m.warp('to-crystal-canyons', 3, 0, 'crystal-canyons', 3, 18, 'up');
  m.warp('to-crater', 21, 19, 'crater-landing', 10, 1, 'down');
  m.welcome('swamp-sign', 22, 17, 'Wobble Swamp. Everything here wobbles, even the ground! Goo monsters love it.\nThe Goo Dome keeps the first piece of moonlight.');
  m.puzzle('Bouncy jellies', 'jelly-bounce', 22, 15, 'Big wobbly jellies sit in a line across the mud. Some have numbers on them.'); // AW.8
  comet(m, 20, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 11, 6, 'The Goo Dome. Beat the Dome Leader to win the Goo Star badge.');
  m.sign('hut-sign', 18, 15, 'Healing pod. Nurse Blip will heal your team for free.');
  m.sign('gate-sign', 5, 4, 'North-west: the jelly wall to Crystal Canyons. You need the Goo Star badge.');
  m.person('Wibble', PEOPLE.villager, 18, 10, 'down', 'I am Wibble! Here we count in jelly cubes. 8 jelly cubes and 7 more make 15. Wobbly maths is still maths!');
  m.person('Old Glorp', PEOPLE.elder, 12, 11, 'right', 'Tip: Goo beats Plasma, but Void swallows Goo right up. An Ice monster from Earth is extra good against Goo, too!');
  m.trainer('Jelly fan Bop', PEOPLE.man, 12, 8, 'left', { sight: 2, text: 'Boing! Nobody bounces past me without a battle!', win: 'You out-wobbled me!', team: 'blorbit:47,gloopop:48', loot: 'trainer-small' });
  m.trainer('Swamp ranger Quix', PEOPLE.ranger, 7, 3, 'left', { sight: 3, text: 'You smell like Earth. Like rain and toast! Let us battle!', win: 'Earth trainers are tough!', team: 'squishle:49,zappik:49', loot: 'trainer-big' });
  m.chest('Chest in the jelly', 22, 10, 'balls', 'A chest is stuck in a blob of jelly. You pull it out with a SHLURP and lift the lid...');
  m.chest('Chest by the pools', 6, 3, 'mixed', 'A chest wobbles by the jelly pools. You lift the lid...');
  m.spot('jelly-pool', 13, 12, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 21, 18, 'up');
  m.spot('trainer-approach', 11, 9, 'up');
  m.spot('grass-edge', 12, 14, 'down');
  m.spot('nurse', 20, 16, 'left');
  m.spot('chest', 22, 11, 'up');
  m.spot('dome-door', 10, 6, 'up');
  m.spot('gate', 3, 2, 'up');
  m.scatter(14, (x, y) => m.bush(x, y), { seed: 21, y0: 2 });
  m.scatter(8, (x, y) => m.boulder(x, y), { seed: 22 });
  // The sleeping space giant Gloopzilla blocks the way east to the Jelly Caves (AW.5).
  m.open(24, 11);
  m.giant('Gloopzilla', 23, 11, 'gloopzilla', X(18));
  m.warp('to-jelly-caves', 24, 11, 'jelly-caves', 1, 7, 'right');
  m.save();
  towerRooms({
    dome: true, n: 1, area: 8, label: 'Goo', outside: 'wobble-swamp', outsideX: 10, outsideY: 6, guide: 'Dome guide Splorp', sprite: PEOPLE.villager, badge: 'goo',
    hint: 'Welcome to the Goo Dome! Goo monsters smother Plasma, but Void monsters gobble them up.\nThe maths in here comes from your own maths ladder, same as on Earth. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Gloria', trainerSprite: PEOPLE.knight,
    text: 'Squelch! I am Gloria, the Goo Dome Leader. My monsters are squishy, sticky and very hard to beat. Wobble if you dare!',
    win: 'Splendid splatting! The Goo Star badge is yours, and here is the first piece of moonlight. Crystal Canyons is open now.',
    team: 'blorbit:50,squishle:51,gloopop:52',
  });
}

// ───────────────────────── Region 2: Crystal Canyons (Crystal), area 9 ─────────────────────────
export function crystalCanyons() {
  const wild = ['zingle', 'zingle', 'glintsnail', 'glintsnail', 'quartzling', 'quartzling', 'blorbit', 'gloopop', 'fungeye', 'mossmop', 'floatbit', 'squonk', 'fizzlit', 'geodon'];
  const m = new MapMaker('crystal-canyons', 'Region 2: Crystal Canyons', 25, 20, 9, wild, 'cave');
  m.paintBiome = 'canyon';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[3, 19], [20, 0]], (x, y) => m.crystal(x, y));
  m.path(3, 12, 2, 7); m.path(3, 12, 12, 2); m.path(12, 6, 2, 8); m.path(12, 6, 10, 2); m.path(19, 2, 2, 5);
  m.longGrass(6, 15, 6, 3); m.longGrass(17, 15, 3, 3); m.longGrass(2, 3, 7, 4); m.longGrass(2, 8, 4, 3); m.longGrass(22, 3, 2, 4); m.longGrass(15, 9, 3, 2);
  m.rock(17, 9, 6, 3); m.rock(20, 15, 3, 3); m.rock(1, 15, 2, 3); m.rock(6, 1, 3, 2);
  m.towerBuilding(10, 1, 'dome');
  m.warp('to-dome', 12, 5, 'dome-2-hall', 5, 7, 'up');
  m.hut(6, 8, 9, 11, 'Nurse Quib', 'Ting ting! The crystals ring when tired monsters come in. Let me help.', 'left');
  m.gate('region-3-gate', 20, 1, 'moon-boots', 'The rocks up here float away into the sky! You would need Moon boots to walk on them.');
  m.warp('to-floating-rocks', 20, 0, 'floating-rocks', 20, 18, 'up');
  m.warp('to-swamp', 3, 19, 'wobble-swamp', 3, 1, 'down');
  m.welcome('canyon-sign', 5, 17, 'Crystal Canyons. The glass rocks ring when the wind blows. Crystal monsters shine everywhere!\nThe Crystal Dome keeps the second piece of moonlight.');
  m.puzzle('Crystal beam', 'mirror-beams', 4, 15, 'A moon crystal glows at the back of a maze of crystal walls. A light beam waits to be sent in.'); // AW.8
  comet(m, 3, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 14, 6, 'The Crystal Dome. Beat the Dome Leader to win the Crystal Star badge.');
  m.sign('hut-sign', 10, 11, 'Healing pod. Nurse Quib will heal your team for free.');
  m.sign('gate-sign', 18, 4, 'North-east: the floating rocks. You need Moon boots. Zib in Crater Landing might know where to find some!');
  m.person('Tinkle', PEOPLE.woman, 8, 14, 'right', 'Our crystals grow in rows. 6 rows of 4 crystals is 24 crystals. Rows make counting quick!');
  m.person('Shard', PEOPLE.man, 15, 11, 'down', 'Why did the crystal go to school?\nTo get a bit sharper!');
  m.person('Old Prisma', PEOPLE.elder, 16, 3, 'down', 'Tip: Crystal beats Gravity, but Plasma melts Crystal. A Fire monster from Earth is extra good against Crystal!');
  m.trainer('Gem hunter Lix', PEOPLE.ranger, 10, 9, 'right', { sight: 2, text: 'Every crystal here is mine! Well, the shiny ones. Battle!', win: 'You shine brighter than my gems!', team: 'zingle:51,glintsnail:52', loot: 'trainer-small' });
  m.trainer('Echo singer Vee', PEOPLE.guard, 17, 3, 'down', { sight: 3, text: 'La la LAAA! The canyon sings and so do my monsters!', win: 'What a finale!', team: 'quartzling:53,zingle:53', loot: 'trainer-big' });
  m.chest('Chest by the glass rocks', 21, 12, 'balls', 'A chest glitters between the glass rocks. You lift the lid...');
  m.chest('Chest by the Dome', 9, 4, 'super', 'A chest hides in the Dome’s shadow. You lift the lid...');
  m.spot('ringing-rock', 6, 12, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 3, 18, 'up');
  m.spot('trainer-approach', 12, 10, 'up');
  m.spot('grass-edge', 7, 14, 'down');
  m.spot('nurse', 9, 12, 'up');
  m.spot('chest', 20, 12, 'right');
  m.spot('dome-door', 12, 6, 'up');
  m.spot('gate', 20, 2, 'up');
  m.scatter(14, (x, y) => m.crystal(x, y), { seed: 23, y0: 2 });
  m.scatter(8, (x, y) => m.stalagmite(x, y), { seed: 24 });
  // The sleeping space giant Prismaw blocks the way east to the Mirror Maze (AW.5).
  m.open(24, 7);
  m.giant('Prismaw', 23, 7, 'prismaw', X(21));
  m.warp('to-mirror-maze', 24, 7, 'mirror-maze', 1, 7, 'right');
  m.save();
  towerRooms({
    dome: true, n: 2, area: 9, label: 'Crystal', outside: 'crystal-canyons', outsideX: 12, outsideY: 6, guide: 'Dome guide Glint', sprite: PEOPLE.monk, badge: 'crystal',
    hint: 'Welcome to the Crystal Dome! Crystal monsters crack Gravity monsters, but Plasma melts them.\nYour Power up question still comes from your own maths ladder. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Facet', trainerSprite: PEOPLE.viking,
    text: 'Ting! I am Facet, keeper of the Crystal Dome. My monsters are hard as diamonds and twice as shiny. Ready?',
    win: 'Crystal clear: you win! The Crystal Star badge is yours, with the second piece of moonlight. Find some Moon boots for the floating rocks!',
    team: 'zingle:54,glintsnail:55,quartzling:56',
  });
}

// ───────────────────────── Region 3: Floating Rocks (Gravity), area 10 ─────────────────────────
export function floatingRocks() {
  const wild = ['floatbit', 'floatbit', 'squonk', 'squonk', 'tumblob', 'tumblob', 'zingle', 'quartzling', 'puffpod', 'fungeye', 'zappik', 'fizzlit', 'eyebob', 'orbitoad'];
  const m = new MapMaker('floating-rocks', 'Region 3: Floating Rocks', 25, 20, 10, wild, 'ash');
  m.paintBiome = 'sky';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[20, 19], [4, 0]], (x, y) => m.boulder(x, y, true));
  m.path(20, 12, 2, 7); m.path(10, 12, 12, 2); m.path(13, 6, 2, 8); m.path(4, 6, 11, 2); m.path(4, 2, 2, 5);
  m.rock(16, 2, 7, 4); m.rock(2, 10, 5, 3); // gaps between the floating rocks
  m.longGrass(11, 15, 5, 3); m.longGrass(2, 14, 6, 3); m.longGrass(16, 8, 6, 3); m.longGrass(6, 8, 5, 3); m.longGrass(7, 2, 3, 3);
  m.towerBuilding(11, 1, 'dome');
  m.warp('to-dome', 13, 5, 'dome-3-hall', 5, 7, 'up');
  m.hut(16, 15, 19, 16, 'Nurse Zora', 'Hold on tight, it is a bit floaty in here! Let me heal your monsters.', 'left');
  m.warp('to-canyons', 20, 19, 'crystal-canyons', 20, 1, 'down');
  m.welcome('rocks-sign', 22, 17, 'Floating Rocks. Big rocks drift in the sky here. Gravity monsters push and pull them about!\nThe Gravity Dome keeps the third piece of moonlight.');
  m.puzzle('Gravity flip', 'gravity-flip', 22, 15, 'A floating rock garden with no gravity at all. A landing pad blinks far below.'); // AW.8
  comet(m, 20, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 15, 6, 'The Gravity Dome. Beat the Dome Leader to win the Gravity Star badge.');
  m.sign('hut-sign', 18, 15, 'Healing pod. Nurse Zora will heal your team for free.');
  m.sign('gate-sign', 6, 4, 'North-west: the rock bridge to Glowshroom Forest. You need the Gravity Star badge.');
  m.gate('region-4-gate', 4, 1, 'gravity', 'The rock bridge drifts out of reach. A sign says: "Glowshroom Forest. Only for trainers with the Gravity Star badge!"');
  m.warp('to-glowshroom-forest', 4, 0, 'glowshroom-forest', 4, 18, 'up');
  m.person('Hoverly', PEOPLE.man, 17, 11, 'down', 'Up here a jump takes 3 seconds up and 3 seconds down. That is 6 seconds a jump. 5 jumps is 30 seconds of flying!');
  m.person('Nana Plonk', PEOPLE.elder, 12, 10, 'right', 'What did one floating rock say to the other?\nNothing. It just hung around!');
  m.person('Ranger Drift', PEOPLE.woman, 8, 5, 'right', 'Tip: Gravity beats Spore, but Crystal cracks Gravity. A Stone monster from Earth is extra good against Gravity!');
  m.trainer('Zib', PEOPLE.monk, 15, 9, 'left', { sight: 3, text: 'Blip blip! Earth trainer! You found Moon boots! Now let us see who is stronger. Battle time!', win: 'Bleep… you win! My monsters need more practice. See you at Plasma Falls!', team: 'zappik:56,blorbit:57,floatbit:58', loot: 'trainer-big' });
  m.trainer('Sky diver Pell', PEOPLE.hooded, 9, 3, 'down', { sight: 3, text: 'I jump off rocks for fun. Then I float back up! Battle?', win: 'You brought me back down to earth. Well, to Numora!', team: 'squonk:56,tumblob:57', loot: 'trainer-small' });
  m.chest('Chest on a floating rock', 22, 9, 'balls', 'A chest bobs up and down on a little rock. You grab it and lift the lid...');
  m.chest('Chest by the path', 2, 4, 'super', 'A chest is tied to the path so it cannot float away. You lift the lid...');
  m.spot('sky-ledge', 11, 13, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 20, 18, 'up');
  m.spot('trainer-approach', 14, 9, 'right');
  m.spot('grass-edge', 13, 14, 'down');
  m.spot('nurse', 20, 16, 'left');
  m.spot('chest', 22, 10, 'up');
  m.spot('dome-door', 13, 6, 'up');
  m.spot('gate', 4, 2, 'up');
  m.scatter(14, (x, y) => m.boulder(x, y, true), { seed: 25, y0: 2 });
  m.scatter(8, (x, y) => m.stalagmite(x, y), { seed: 26 });
  m.save();
  towerRooms({
    dome: true, n: 3, area: 10, label: 'Gravity', outside: 'floating-rocks', outsideX: 13, outsideY: 6, guide: 'Dome guide Heft', sprite: PEOPLE.villager, badge: 'gravity',
    hint: 'Welcome to the Gravity Dome! Gravity monsters squash Spore monsters flat, but Crystal monsters crack them.\nThe maths in here comes from your own maths ladder. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Orbit', trainerSprite: PEOPLE.guard,
    text: 'Feel heavy? That is me. I am Orbit. My monsters bend the sky itself. Try not to fall over!',
    win: 'You defied gravity! The Gravity Star badge is yours, with the third piece of moonlight. Halfway to the moons!',
    team: 'floatbit:58,squonk:59,tumblob:60',
  });
}

// ───────────────────────── Region 4: Glowshroom Forest (Spore), area 11 ─────────────────────────
export function glowshroomForest() {
  const wild = ['puffpod', 'puffpod', 'fungeye', 'fungeye', 'mossmop', 'mossmop', 'floatbit', 'squonk', 'eyebob', 'shadoodle', 'glintsnail', 'kitelash', 'gloopop', 'sporacorn'];
  const m = new MapMaker('glowshroom-forest', 'Region 4: Glowshroom Forest', 25, 20, 11, wild, 'green');
  m.paintBiome = 'glow';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[4, 19], [19, 0]], (x, y) => m.bigTree(x, y));
  m.path(4, 12, 2, 7); m.path(4, 12, 10, 2); m.path(11, 6, 2, 8); m.path(11, 6, 10, 2); m.path(19, 2, 2, 5);
  m.longGrass(8, 15, 5, 3); m.longGrass(2, 8, 6, 3); m.longGrass(2, 2, 6, 5); m.longGrass(15, 9, 4, 3); m.longGrass(22, 13, 2, 4);
  m.water(17, 16, 4, 2); m.water(2, 15, 3, 2); // glowing puddles
  m.towerBuilding(9, 1, 'dome');
  m.warp('to-dome', 11, 5, 'dome-4-hall', 5, 7, 'up');
  m.hut(14, 14, 13, 14, 'Nurse Mella', 'Shh, the mushrooms are sleeping. Come in and let your monsters rest.', 'right');
  m.gate('region-5-gate', 19, 1, 'spore', 'A curtain of glowing spores blocks the way north. A sign says: "Plasma Falls. Only for trainers with the Spore Star badge!"');
  m.warp('to-plasma-falls', 19, 0, 'plasma-falls', 19, 18, 'up');
  m.warp('to-floating-rocks', 4, 19, 'floating-rocks', 4, 1, 'down');
  m.welcome('forest-sign', 6, 17, 'Glowshroom Forest. Giant mushrooms glow in the dark here. Spore monsters puff about!\nThe Spore Dome keeps the fourth piece of moonlight.');
  m.puzzle('Spore box', 'spore-count', 7, 15, 'A box made of mushroom, with a 3-number lock. The mushrooms around it glow.'); // AW.8
  comet(m, 5, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 13, 6, 'The Spore Dome. Beat the Dome Leader to win the Spore Star badge.');
  m.sign('hut-sign', 15, 13, 'Healing pod. Nurse Mella will heal your team for free.');
  m.sign('gate-sign', 17, 4, 'North-east: the spore curtain to Plasma Falls. You need the Spore Star badge.');
  m.person('Lumi', PEOPLE.wizard, 7, 6, 'right', 'I am Lumi, the lantern maker. The Dark Side never sees the sun, so nobody can go there without a Star lantern.\nCome back when you have five Star badges and I will make you one!');
  m.person('Spudge', PEOPLE.man, 16, 11, 'down', 'Each big mushroom has 8 little mushrooms around it. 3 big ones means 24 little ones. Multiplying is just quick adding!');
  m.person('Nana Fungi', PEOPLE.elder, 12, 10, 'right', 'Tip: Spore beats Void, but Gravity squashes Spore. A Leaf monster from Earth is extra good against Spore!');
  m.trainer('Mushroom picker Tam', PEOPLE.ranger, 8, 12, 'down', { sight: 2, text: 'Hands off my mushrooms! Unless you beat me.', win: 'Fine, have a mushroom. Just one!', team: 'puffpod:59,fungeye:60', loot: 'trainer-small' });
  m.trainer('Glow dancer Ree', PEOPLE.woman, 20, 8, 'left', { sight: 3, text: 'Dance with me in the glow! Battle dance!', win: 'You have the moves!', team: 'mossmop:61,fungeye:61', loot: 'trainer-big' });
  m.chest('Chest under a mushroom', 22, 11, 'balls', 'A chest hides under a giant glowing mushroom. You lift the lid...');
  m.chest('Chest in the spores', 3, 4, 'super', 'A chest is covered in sparkly spores. Achoo! You lift the lid...');
  m.spot('mushroom-ring', 7, 13, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 4, 18, 'up');
  m.spot('trainer-approach', 8, 13, 'up');
  m.spot('grass-edge', 9, 14, 'down');
  m.spot('nurse', 13, 13, 'down');
  m.spot('chest', 22, 12, 'up');
  m.spot('dome-door', 11, 6, 'up');
  m.spot('gate', 19, 2, 'up');
  m.scatter(14, (x, y) => m.autumnTree(x, y), { seed: 27, y0: 2 });
  m.scatter(8, (x, y) => m.bush(x, y), { seed: 28 });
  m.save();
  towerRooms({
    dome: true, n: 4, area: 11, label: 'Spore', outside: 'glowshroom-forest', outsideX: 11, outsideY: 6, guide: 'Dome guide Puff', sprite: PEOPLE.villager, badge: 'spore',
    hint: 'Welcome to the Spore Dome! Spore monsters smother Void monsters, but Gravity monsters squash them flat.\nThe maths in here comes from your own maths ladder. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Myco', trainerSprite: PEOPLE.monk,
    text: 'Achoo! Excuse me. I am Myco of the Spore Dome. My monsters will make you sneeze all the way home!',
    win: 'Bless you, champion! The Spore Star badge is yours, with the fourth piece of moonlight. Plasma Falls is open now.',
    team: 'puffpod:62,mossmop:63,fungeye:64',
  });
}

// ───────────────────────── Region 5: Plasma Falls (Plasma), area 12 ─────────────────────────
export function plasmaFalls() {
  const wild = ['zappik', 'zappik', 'kitelash', 'kitelash', 'fizzlit', 'fizzlit', 'blorbit', 'squishle', 'zingle', 'quartzling', 'puffpod', 'mossmop', 'chompuff', 'plasmink'];
  const m = new MapMaker('plasma-falls', 'Region 5: Plasma Falls', 25, 20, 12, wild, 'beach');
  m.paintBiome = 'plasma';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[19, 19], [14, 0]], (x, y) => m.crystal(x, y));
  m.path(19, 12, 2, 7); m.path(6, 12, 15, 2); m.path(8, 6, 2, 8); m.path(8, 6, 8, 2); m.path(14, 1, 2, 6);
  m.longGrass(2, 14, 5, 3); m.longGrass(9, 15, 4, 3); m.longGrass(11, 8, 3, 3); m.longGrass(2, 8, 4, 3);
  m.water(17, 1, 7, 6); m.water(18, 8, 5, 2); // the pink falls
  m.towerBuilding(6, 1, 'dome');
  m.warp('to-dome', 8, 5, 'dome-5-hall', 5, 7, 'up');
  m.hut(14, 14, 17, 14, 'Nurse Zappa', 'Bzzt! The falls are full of energy. Let me top your monsters up.', 'left');
  m.gate('region-6-gate', 14, 1, 'star-lantern', 'Past here it is pitch black: the Dark Side. You need a Star lantern to see. Lumi in Glowshroom Forest makes them.');
  m.warp('to-dark-side', 14, 0, 'dark-side', 21, 18, 'up');
  m.warp('to-glowshroom-forest', 19, 19, 'glowshroom-forest', 19, 1, 'down');
  m.welcome('falls-sign', 21, 17, 'Plasma Falls. Waterfalls of pink light pour off the cliffs. Plasma monsters fizz and crackle!\nThe Plasma Dome keeps the fifth piece of moonlight.');
  m.puzzle('Star stones', 'star-join', 21, 14, 'Stepping stars float across the pink falls, each with a number on it.'); // AW.8
  comet(m, 19, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 11, 6, 'The Plasma Dome. Beat the Dome Leader to win the Plasma Star badge.');
  m.sign('hut-sign', 16, 13, 'Healing pod. Nurse Zappa will heal your team for free.');
  m.sign('gate-sign', 13, 4, 'North: the Dark Side. You need the Plasma Star badge and a Star lantern.');
  m.person('Fizz', PEOPLE.man, 5, 11, 'right', 'The falls drop 100 metres. Half way down is 50 metres, a quarter is 25. I measure them every day!');
  m.person('Old Spark', PEOPLE.elder, 12, 11, 'down', 'Tip: Plasma beats Crystal, but Goo smothers Plasma. A Water monster from Earth is extra good against Plasma!');
  m.trainer('Zib', PEOPLE.monk, 9, 9, 'right', { sight: 3, text: 'Bleep! Earth trainer again! I trained SO hard since the Floating Rocks. Round two!', win: 'Zzzt… beaten again! You really are the best. I will see you before the Star Keeper. Last time, I promise!', team: 'zappik:64,floatbit:65,puffpod:65', loot: 'trainer-big' });
  m.trainer('Falls diver Kix', PEOPLE.guard, 11, 3, 'down', { sight: 3, text: 'I dive into the falls and come out glowing. Battle me!', win: 'You glow brighter than me now!', team: 'kitelash:64,fizzlit:65', loot: 'trainer-small' });
  m.chest('Chest by the falls', 22, 11, 'balls', 'A chest fizzes by the pink falls. You lift the lid...');
  m.chest('Chest behind the Dome', 4, 5, 'super', 'A chest sits behind the Dome. You lift the lid...');
  m.spot('fizz-pool', 15, 13, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 19, 18, 'up');
  m.spot('trainer-approach', 10, 10, 'down');
  m.spot('grass-edge', 10, 14, 'down');
  m.spot('nurse', 17, 13, 'down');
  m.spot('chest', 22, 12, 'up');
  m.spot('dome-door', 8, 6, 'up');
  m.spot('gate', 14, 2, 'up');
  m.scatter(10, (x, y) => m.crystal(x, y), { seed: 29, y0: 2 });
  m.scatter(8, (x, y) => m.palm(x, y), { seed: 30, y0: 2 });
  m.save();
  towerRooms({
    dome: true, n: 5, area: 12, label: 'Plasma', outside: 'plasma-falls', outsideX: 8, outsideY: 6, guide: 'Dome guide Volt', sprite: PEOPLE.monk, badge: 'plasma',
    hint: 'Welcome to the Plasma Dome! Plasma monsters melt Crystal monsters, but Goo monsters smother them.\nYour Power up question still comes from your own maths ladder. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Nova', trainerSprite: PEOPLE.viking,
    text: 'Zzzap! I am Nova, the brightest Dome Leader on Numora. Let us see if you can handle the heat and the sparkle!',
    win: 'Dazzling! The Plasma Star badge is yours, with the fifth piece of moonlight. Only the Dark Side is left!',
    team: 'zappik:66,kitelash:67,fizzlit:68',
  });
}

// ───────────────────────── Region 6: The Dark Side (Void), area 13 ─────────────────────────
export function darkSide() {
  const wild = ['eyebob', 'eyebob', 'chompuff', 'chompuff', 'shadoodle', 'shadoodle', 'tumblob', 'squonk', 'fungeye', 'puffpod', 'squishle', 'gloopop', 'fizzlit', 'nullowl'];
  const m = new MapMaker('dark-side', 'Region 6: The Dark Side', 25, 20, 13, wild, 'cave');
  m.paintBiome = 'dark';
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[21, 19], [3, 0]], (x, y) => m.rock(x, y));
  m.path(20, 12, 2, 7); m.path(9, 12, 13, 2); m.path(9, 6, 2, 8); m.path(3, 6, 8, 2); m.path(3, 2, 2, 5);
  m.longGrass(10, 15, 5, 3); m.longGrass(2, 9, 6, 2); m.longGrass(13, 7, 8, 3); m.longGrass(5, 8, 3, 1); m.longGrass(5, 2, 2, 3);
  m.rock(15, 1, 9, 5); m.water(1, 12, 6, 6); m.rock(12, 9, 2, 2);
  m.towerBuilding(8, 1, 'dome');
  m.warp('to-dome', 10, 5, 'dome-6-hall', 5, 7, 'up');
  m.hut(16, 15, 19, 16, 'Nurse Umbra', 'Your lantern is lovely and bright! Come in and let your monsters rest in the dark.', 'left');
  m.warp('to-plasma-falls', 21, 19, 'plasma-falls', 14, 1, 'down');
  m.welcome('dark-sign', 22, 17, 'The Dark Side. The sun never shines here, only your Star lantern. Void monsters hide in the shadows!\nThe Void Dome keeps the last piece of moonlight.');
  m.puzzle('Moon door', 'moon-phase', 22, 15, 'A round door with three little moons on it. Each moon shows a pattern of numbers.'); // AW.8
  comet(m, 20, 16); // AW.7: today's comet visitor lands here some days
  m.sign('dome-sign', 11, 6, 'The Void Dome. Beat the Dome Leader to win the Void Star badge.');
  m.sign('hut-sign', 18, 15, 'Healing pod. Nurse Umbra will heal your team for free.');
  m.sign('keeper-sign', 5, 4, 'North: the Star Keeper’s door. It has six round holes, one for each Star badge.');
  m.person('Gloam', PEOPLE.hooded, 18, 10, 'down', 'Out here we count the stars we cannot see. There are 1000 of them in each patch of sky. 3 patches is 3000 stars!');
  m.person('Old Nox', PEOPLE.elder, 12, 11, 'right', 'Tip: Void beats Goo, but Spore smothers Void. A Spark monster from Earth is extra good against Void!');
  m.trainer('Shadow hunter Vex', PEOPLE.ranger, 12, 8, 'left', { sight: 2, text: 'I can see in the dark. Can you? Battle!', win: 'Your lantern was too bright for me!', team: 'eyebob:67,chompuff:68', loot: 'trainer-small' });
  m.trainer('Night watcher Oona', PEOPLE.woman, 7, 3, 'left', { sight: 3, text: 'Nobody gets near the Star Keeper without passing me!', win: 'Go on, then. The Keeper is waiting.', team: 'shadoodle:68,tumblob:68', loot: 'trainer-big' });
  m.chest('Chest in the shadows', 22, 10, 'balls', 'A chest hides in the shadows. Your lantern finds it. You lift the lid...');
  m.chest('Chest by the dark pool', 6, 3, 'super', 'A chest sits by a pool of black water. You lift the lid...');
  m.spot('shadow-hollow', 16, 12, 'up'); // a meteor egg hatching spot (AW.6)
  m.spot('entrance', 21, 18, 'up');
  m.spot('trainer-approach', 11, 9, 'up');
  m.spot('grass-edge', 12, 14, 'down');
  m.spot('nurse', 20, 16, 'left');
  m.spot('chest', 22, 11, 'up');
  m.spot('dome-door', 10, 6, 'up');
  m.scatter(12, (x, y) => m.stalagmite(x, y), { seed: 31, y0: 2 });
  m.scatter(8, (x, y) => m.boulder(x, y, true), { seed: 32 });
  // The sleeping space giant Snoozar blocks the way east to the Moon Crater (AW.5).
  m.open(24, 11);
  m.giant('Snoozar', 23, 11, 'snoozar', X(19));
  m.warp('to-moon-crater', 24, 11, 'moon-crater', 1, 7, 'right');
  // The Star Keeper's door: open with all six Star badges (the Void badge is the last).
  m.gate('keeper-door', 3, 1, 'void', 'A round stone door with six round holes. The holes match the six Star badges!');
  m.warp('to-keeper-hall', 3, 0, 'keeper-hall', 7, 11, 'up');
  m.spot('gate', 3, 2, 'up');
  m.save();
  towerRooms({
    dome: true, n: 6, area: 13, label: 'Void', outside: 'dark-side', outsideX: 10, outsideY: 6, guide: 'Dome guide Hush', sprite: PEOPLE.hooded, badge: 'void',
    hint: 'Welcome to the Void Dome! Void monsters swallow Goo monsters, but Spore monsters smother them.\nThe maths in here comes from your own maths ladder. Heal up first, then climb to the Dome Leader!',
    trainerName: 'Dome Leader Eclipse', trainerSprite: PEOPLE.knight,
    text: 'Welcome to the dark. I am Eclipse. My monsters have never lost in the shadows. Light your lantern and let us begin.',
    win: 'The dark could not hide from you. The Void Star badge is yours, the last piece of moonlight! Now the Star Keeper’s door will open.',
    team: 'eyebob:68,chompuff:69,shadoodle:70',
  });
}

// ───────────────────────── Bonus places behind the space giants (AW.5) ─────────────────────────
export function jellyCaves() {
  const wild = ['blorbit', 'squishle', 'gloopop', 'wobbluxe', 'wobbluxe', 'plasmink', 'nullowl'];
  const m = new MapMaker('jelly-caves', 'Jelly Caves', 20, 14, 8, wild, 'green');
  m.paintBiome = 'swamp';
  m.border([[0, 7]], (x, y) => m.bush(x, y));
  m.path(1, 7, 10, 2); m.path(9, 3, 2, 5); m.path(9, 9, 2, 3);
  m.water(12, 2, 5, 3); // a lake of jelly
  m.longGrass(2, 2, 6, 4); m.longGrass(2, 10, 6, 3); m.longGrass(12, 7, 6, 5);
  m.welcome('caves-sign', 3, 9, 'The Jelly Caves. Gloopzilla used to sleep in front of these. Rare aliens wobble about in here!');
  m.trainer('Jelly queen Wob', PEOPLE.woman, 10, 12, 'up', { sight: 3, text: 'Welcome to my wobbly kingdom! Bow, or battle!', win: 'Fine. You may wobble here any time.', team: 'wobbluxe:52,squishle:52', loot: 'trainer-big' });
  m.warp('to-wobble-swamp', 0, 7, 'wobble-swamp', 22, 11, 'left');
  m.spot('entrance', 1, 7, 'right');
  m.nest('Meteor nest', 8, 5, 'jelly', 'A sticky nest in the jelly. A meteor egg lands in it every week.');
  m.scatter(8, (x, y) => m.bush(x, y), { seed: 33 });
  m.save();
}

export function mirrorMaze() {
  const wild = ['zingle', 'glintsnail', 'quartzling', 'geodon', 'geodon', 'orbitoad', 'sporacorn'];
  const m = new MapMaker('mirror-maze', 'Mirror Maze', 20, 14, 9, wild, 'cave');
  m.paintBiome = 'canyon';
  m.border([[0, 7]], (x, y) => m.crystal(x, y));
  m.path(1, 7, 8, 2); m.path(7, 3, 2, 5); m.path(7, 9, 2, 3);
  m.rock(11, 3, 7, 7);
  m.longGrass(2, 2, 4, 4); m.longGrass(2, 10, 4, 3); m.longGrass(9, 11, 8, 2);
  m.welcome('maze-sign', 3, 9, 'The Mirror Maze. Prismaw used to guard it. Everything shines twice in here, even the rare aliens!');
  m.trainer('Mirror twin Lu', PEOPLE.hooded, 8, 12, 'up', { sight: 3, text: 'Did you see my twin? No? That was my reflection. Battle!', win: 'Two of me still could not beat you!', team: 'geodon:56,zingle:56', loot: 'trainer-big' });
  m.warp('to-crystal-canyons', 0, 7, 'crystal-canyons', 22, 7, 'left');
  m.spot('entrance', 1, 7, 'right');
  m.nest('Meteor nest', 15, 11, 'gem', 'A nest of glass shards. A meteor egg lands in it every week.');
  m.scatter(8, (x, y) => m.crystal(x, y), { seed: 34 });
  m.save();
}

export function moonCrater() {
  const wild = ['eyebob', 'chompuff', 'shadoodle', 'nullowl', 'nullowl', 'wobbluxe', 'plasmink'];
  const m = new MapMaker('moon-crater', 'Moon Crater', 20, 14, 13, wild, 'cave');
  m.paintBiome = 'moon';
  m.border([[0, 7]], (x, y) => m.rock(x, y));
  m.path(1, 7, 10, 2); m.path(9, 3, 2, 5); m.path(9, 9, 2, 3);
  m.rock(12, 2, 5, 3);
  m.longGrass(2, 2, 6, 4); m.longGrass(2, 10, 6, 3); m.longGrass(12, 7, 6, 5);
  m.welcome('crater-sign', 3, 9, 'The Moon Crater. A piece of moon fell here long ago. Snoozar slept on top of it to keep it safe.');
  m.trainer('Moon watcher Sol', PEOPLE.elder, 10, 12, 'up', { sight: 3, text: 'I have watched this crater for a hundred years. Battle me, young one!', win: 'A hundred years, and you are the best I have seen.', team: 'nullowl:68,eyebob:68', loot: 'trainer-big' });
  m.warp('to-dark-side', 0, 7, 'dark-side', 22, 11, 'left');
  m.spot('entrance', 1, 7, 'right');
  m.nest('Meteor nest', 8, 5, 'shadow', 'A dark nest in the moon rock. A meteor egg lands in it every week.');
  m.scatter(8, (x, y) => m.stalagmite(x, y), { seed: 35 });
  m.save();
}

// ───────────────────────── The Star Keeper's hall (AW.5) ─────────────────────────
export function keeperHall() {
  const m = new MapMaker('keeper-hall', 'The Star Keeper’s hall', 15, 13, 13, [], 'cave');
  m.paintBiome = 'keeper';
  m.border([[7, 12]], (x, y) => m.rock(x, y));
  m.path(7, 2, 1, 10);
  m.giant('Star Keeper', 7, 2, 'starkeeper', X(21));
  m.object('star', 'Moon altar', 9, 5, { text: 'An altar with six round holes, one for each piece of moonlight. A note says: "Only a true friend of Numora may wake the Keeper."', gid: X(21) });
  m.wall(9, 5, X(21));
  m.trainer('Zib', PEOPLE.monk, 6, 7, 'right', { sight: 2, text: 'Earth trainer! My family has kept the moonlight for the Keeper for a thousand years. One last battle. If you win, you are a true friend of Numora!', win: 'You did it! You really are our friend. Go to the Moon altar, quick!', team: 'blorbit:69,zappik:69,floatbit:70', loot: 'tower' });
  m.warp('to-dark-side', 7, 12, 'dark-side', 3, 1, 'down');
  m.spot('entrance', 7, 11, 'up');
  m.spot('altar', 8, 5, 'right');
  m.spot('keeper', 7, 3, 'up');
  m.save();
}
