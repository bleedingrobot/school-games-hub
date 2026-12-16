import { MapMaker, PEOPLE, TD, TT, towerRooms } from './lib.mjs';

/*
 * Planet Numora (docs/plans/monsters-alien-world/PLAN.md). Area 7 is Crater Landing, the planet's town; the six
 * regions (areas 8 to 13) follow in AW.3 and AW.4. Tiles are stand-ins until the painted maps arrive.
 */

// ───────────────────────── Crater Landing (the planet's town) ─────────────────────────
export function craterLanding() {
  const m = new MapMaker('crater-landing', 'Crater Landing', 22, 16, 7, [], 'cave');
  m.border([[10, 0], [11, 0]], (x, y) => m.crystal(x, y));
  m.path(10, 0, 2, 13); m.path(3, 10, 16, 2); m.path(4, 6, 3, 4);
  m.hut(3, 3, 6, 6, 'Nurse Pip', 'Welcome to the healing pod! Space travel is tiring for monsters.', 'right');
  m.rocket('Rocket', 10, 14, 'Your rocket, parked in the crater. It can fly you home to Harbour Town any time.');
  m.spot('rocket', 10, 13, 'up');
  m.welcome('crater-sign', 13, 12, 'Crater Landing, Planet Numora. Two moons hang in the purple sky, but they have no light.\nEvery monster here is an alien. Your Earth monsters wear space helmets!');
  m.person('Zib', PEOPLE.monk, 14, 9, 'left', 'Blip blip! You are an EARTH trainer? I am Zib! I have never seen monsters like yours.\nOur two moons lost their light and all the aliens are sleepy and grumpy. Each Star Dome keeps a piece of moonlight.\nThe path north goes to Wobble Swamp, the first region. Win the Star badges in the Star Domes and bring the moonlight back!');
  m.person('Market keeper Vex', PEOPLE.wizard, 17, 6, 'down', 'The alien market is still unpacking its crates. Come back soon for Star nets and Moon berries!');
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
  m.sign('dome-sign', 11, 6, 'The Goo Dome. Beat the Dome Leader to win the Goo Star badge.');
  m.sign('hut-sign', 18, 15, 'Healing pod. Nurse Blip will heal your team for free.');
  m.sign('gate-sign', 5, 4, 'North-west: the jelly wall to Crystal Canyons. You need the Goo Star badge.');
  m.person('Wibble', PEOPLE.villager, 18, 10, 'down', 'I am Wibble! Here we count in jelly cubes. 8 jelly cubes and 7 more make 15. Wobbly maths is still maths!');
  m.person('Old Glorp', PEOPLE.elder, 12, 11, 'right', 'Tip: Goo beats Plasma, but Void swallows Goo right up. An Ice monster from Earth is extra good against Goo, too!');
  m.trainer('Jelly fan Bop', PEOPLE.man, 12, 8, 'left', { sight: 2, text: 'Boing! Nobody bounces past me without a battle!', win: 'You out-wobbled me!', team: 'blorbit:47,gloopop:48', loot: 'trainer-small' });
  m.trainer('Swamp ranger Quix', PEOPLE.ranger, 7, 3, 'left', { sight: 3, text: 'You smell like Earth. Like rain and toast! Let us battle!', win: 'Earth trainers are tough!', team: 'squishle:49,zappik:49', loot: 'trainer-big' });
  m.chest('Chest in the jelly', 22, 10, 'balls', 'A chest is stuck in a blob of jelly. You pull it out with a SHLURP and lift the lid...');
  m.chest('Chest by the pools', 6, 3, 'mixed', 'A chest wobbles by the jelly pools. You lift the lid...');
  m.spot('entrance', 21, 18, 'up');
  m.spot('trainer-approach', 11, 9, 'up');
  m.spot('grass-edge', 12, 14, 'down');
  m.spot('nurse', 20, 16, 'left');
  m.spot('chest', 22, 11, 'up');
  m.spot('dome-door', 10, 6, 'up');
  m.spot('gate', 3, 2, 'up');
  m.scatter(14, (x, y) => m.bush(x, y), { seed: 21, y0: 2 });
  m.scatter(8, (x, y) => m.boulder(x, y), { seed: 22 });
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
  m.spot('entrance', 3, 18, 'up');
  m.spot('trainer-approach', 12, 10, 'up');
  m.spot('grass-edge', 7, 14, 'down');
  m.spot('nurse', 9, 12, 'up');
  m.spot('chest', 20, 12, 'right');
  m.spot('dome-door', 12, 6, 'up');
  m.spot('gate', 20, 2, 'up');
  m.scatter(14, (x, y) => m.crystal(x, y), { seed: 23, y0: 2 });
  m.scatter(8, (x, y) => m.stalagmite(x, y), { seed: 24 });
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
  m.object('far', 'far half', 0, 0, {}, { w: 25, h: 10 });
  m.border([[20, 19]], (x, y) => m.boulder(x, y, true));
  m.path(20, 12, 2, 7); m.path(10, 12, 12, 2); m.path(13, 6, 2, 8); m.path(4, 6, 11, 2); m.path(4, 2, 2, 5);
  m.rock(16, 2, 7, 4); m.rock(2, 10, 5, 3); // gaps between the floating rocks
  m.longGrass(11, 15, 5, 3); m.longGrass(2, 14, 6, 3); m.longGrass(16, 8, 6, 3); m.longGrass(6, 8, 5, 3); m.longGrass(7, 2, 3, 3);
  m.towerBuilding(11, 1, 'dome');
  m.warp('to-dome', 13, 5, 'dome-3-hall', 5, 7, 'up');
  m.hut(16, 15, 19, 16, 'Nurse Zora', 'Hold on tight, it is a bit floaty in here! Let me heal your monsters.', 'left');
  m.warp('to-canyons', 20, 19, 'crystal-canyons', 20, 1, 'down');
  m.welcome('rocks-sign', 22, 17, 'Floating Rocks. Big rocks drift in the sky here. Gravity monsters push and pull them about!\nThe Gravity Dome keeps the third piece of moonlight.');
  m.sign('dome-sign', 15, 6, 'The Gravity Dome. Beat the Dome Leader to win the Gravity Star badge.');
  m.sign('hut-sign', 18, 15, 'Healing pod. Nurse Zora will heal your team for free.');
  m.sign('gate-sign', 6, 4, 'North: Glowshroom Forest. The rock bridge there is still drifting into place.');
  m.person('Hoverly', PEOPLE.man, 17, 11, 'down', 'Up here a jump takes 3 seconds up and 3 seconds down. That is 6 seconds a jump. 5 jumps is 30 seconds of flying!');
  m.person('Nana Plonk', PEOPLE.elder, 12, 10, 'right', 'What did one floating rock say to the other?\nNothing. It just hung around!');
  m.person('Ranger Drift', PEOPLE.woman, 8, 5, 'right', 'Tip: Gravity beats Spore, but Crystal cracks Gravity. A Stone monster from Earth is extra good against Gravity!');
  m.trainer('Zib', PEOPLE.monk, 15, 9, 'left', { sight: 3, text: 'Blip blip! Earth trainer! You found Moon boots! Now let us see who is stronger. Battle time!', win: 'Bleep… you win! My monsters need more practice. See you at Plasma Falls!', team: 'zappik:56,blorbit:57,floatbit:58', loot: 'trainer-big' });
  m.trainer('Sky diver Pell', PEOPLE.hooded, 9, 3, 'down', { sight: 3, text: 'I jump off rocks for fun. Then I float back up! Battle?', win: 'You brought me back down to earth. Well, to Numora!', team: 'squonk:56,tumblob:57', loot: 'trainer-small' });
  m.chest('Chest on a floating rock', 22, 9, 'balls', 'A chest bobs up and down on a little rock. You grab it and lift the lid...');
  m.chest('Chest by the path', 2, 4, 'super', 'A chest is tied to the path so it cannot float away. You lift the lid...');
  m.spot('entrance', 20, 18, 'up');
  m.spot('trainer-approach', 14, 9, 'right');
  m.spot('grass-edge', 13, 14, 'down');
  m.spot('nurse', 20, 16, 'left');
  m.spot('chest', 22, 10, 'up');
  m.spot('dome-door', 13, 6, 'up');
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
