import { MapMaker, PEOPLE, TD, TT } from './lib.mjs';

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
  m.person('Zib', PEOPLE.monk, 14, 9, 'left', 'Blip blip! You are an EARTH trainer? I am Zib! I have never seen monsters like yours.\nOur two moons lost their light and all the aliens are sleepy and grumpy. Each Star Dome keeps a piece of moonlight.\nThe path north goes to Wobble Swamp. It is still too wobbly to cross. Come back soon!');
  m.person('Market keeper Vex', PEOPLE.wizard, 17, 6, 'down', 'The alien market is still unpacking its crates. Come back soon for Star nets and Moon berries!');
  m.person('Old Orbo', PEOPLE.elder, 6, 12, 'right', 'Alien monsters have their own wheel: Goo beats Plasma, Plasma beats Crystal, Crystal beats Gravity, Gravity beats Spore, Spore beats Void, and Void beats Goo.\nYour Earth monsters each have one alien buddy type they are extra good against. Look at the two-ring wheel in your menu!');
  m.sign('north-sign', 12, 1, 'North: Wobble Swamp. The path is too wobbly to cross for now.');
  m.object('closed', 'Wobbly path', 10, 0, { text: 'The ground here wobbles like jelly. Zib says it will settle soon.' });
  m.wall(10, 0, TT(81));
  m.object('closed', 'Wobbly path east', 11, 0, { text: 'The ground here wobbles like jelly. Zib says it will settle soon.' });
  m.wall(11, 0, TT(81));
  m.spot('start', 10, 12, 'up');
  m.spot('nurse', 7, 6, 'left');
  m.scatter(10, (x, y) => m.crystal(x, y), { seed: 41 });
  m.scatter(6, (x, y) => m.stalagmite(x, y), { seed: 42 });
  m.save();
}
