/** Grandad Cog's 20 missions: four in each place, the last one against a robot boss. Tuned with scripts/stride-play.mjs. No page needed. */

/**
 * Every robot. hp, speed (metres a second), range it likes to fight from, sight, rate (seconds between shots), dmg of one shot, value in cogs.
 * All of them are robots: they fall to bits, and the bits go back to the workshop.
 */
export const ROBOTS = {
  zipper: { name: 'Zipper', emoji: '🟡', s: 0.72, hp: 75, speed: 15, range: 34, sight: 125, rate: 1.5, dmg: 9, turn: 2.8, value: 10, about: 'Small and quick.' },
  basher: { name: 'Basher', emoji: '🔴', s: 1, hp: 150, speed: 10, range: 50, sight: 130, rate: 1.7, dmg: 12, turn: 2, value: 18, about: 'Never backs off.' },
  drone: { name: 'Buzzer', emoji: '🛸', s: 0.8, hp: 55, speed: 13, range: 42, sight: 135, rate: 2, dmg: 8, turn: 3, value: 14, fly: 15, about: 'Flies. Look up!' },
  sniper: { name: 'Longshot', emoji: '🎯', s: 0.95, hp: 95, speed: 9, range: 115, sight: 175, rate: 3.6, dmg: 30, turn: 1.8, value: 22, aim: 1.25, about: 'Aims, then fires one big shot. Step aside!' },
  heavy: { name: 'Stomper', emoji: '🟤', s: 1.3, hp: 330, speed: 7.5, range: 70, sight: 145, rate: 2.2, dmg: 14, turn: 1.3, value: 32, rockets: 7, about: 'Big, slow, and full of rockets.' },
  turret: { name: 'Popgun', emoji: '🗼', s: 1, hp: 120, speed: 0, range: 95, sight: 105, rate: 2, dmg: 11, turn: 1.6, value: 16, still: true, about: 'Stuck to the ground.' },
  truck: { name: 'Hauler', emoji: '🚚', s: 1, hp: 190, speed: 7, value: 25, road: true, about: 'Drives round and round the road.' },
  mast: { name: 'Signal mast', emoji: '📡', s: 1, hp: 230, speed: 0, value: 25, still: true, about: 'Tells the other robots where you are.' },
  golden: { name: 'Goldie', emoji: '🌟', s: 0.72, hp: 80, speed: 13.5, sight: 110, turn: 3, value: 150, flees: true, about: 'Runs away! Worth 150 cogs.' },
  clanker: { name: 'Clanker', emoji: '🚜', s: 1.75, hp: 1700, speed: 7, range: 40, sight: 260, rate: 1.7, dmg: 15, turn: 1.2, value: 150, boss: true, tricks: ['stomp'], about: 'Boss of Green Valley.' },
  dune: { name: 'Duchess Dune', emoji: '🪲', s: 1.6, hp: 2100, speed: 9, range: 55, sight: 260, rate: 1.4, dmg: 15, turn: 1.8, value: 180, boss: true, tricks: ['charge'], about: 'Boss of Rusty Canyon.' },
  frost: { name: 'Frostbyte', emoji: '🧊', s: 1.8, hp: 2300, speed: 8, range: 60, sight: 260, rate: 1.4, dmg: 16, turn: 1.4, value: 210, boss: true, tricks: ['bubble'], rockets: 8, about: 'Boss of Frozen Pass.' },
  fizz: { name: 'Professor Fizz', emoji: '⚡', s: 1.65, hp: 2500, speed: 9, range: 65, sight: 260, rate: 1.2, dmg: 15, turn: 1.6, value: 240, boss: true, tricks: ['call', 'stomp'], about: 'Boss of the Lost City.' },
  warlord: { name: 'The Warlord', emoji: '👑', s: 2.1, hp: 4200, speed: 8.5, range: 60, sight: 280, rate: 1.1, dmg: 17, turn: 1.4, value: 400, boss: true, tricks: ['stomp', 'charge', 'bubble', 'call'], rockets: 7, about: 'Boss of all the robots.' },
};
export const KINDS = Object.keys(ROBOTS);
export const TRICKS = { stomp: 'Stomps when you get close', charge: 'Charges at you', bubble: 'Hides in a bubble: pop it with rockets', call: 'Calls for Buzzers' };

/** The steps of a mission: what to do, one after another. */
const go = (at, text) => ({ t: 'go', at, text });
const beat = (at, foes, text, o = {}) => ({ t: 'beat', at, foes, text, ...o });
const convoy = (n, foes, text = 'Stop the convoy') => ({ t: 'convoy', n, foes, text });
const cores = (n, foes, text = 'Collect the power cores') => ({ t: 'cores', n, foes, text });
const masts = (n, foes, text = 'Break the signal masts') => ({ t: 'masts', n, foes, text });
const hold = (at, secs, foes, text) => ({ t: 'hold', at, secs, foes, text });
const boss = (key, foes = []) => ({ t: 'boss', at: 'base', key, foes, text: `Beat ${ROBOTS[key].name}` });
const X = (kind, n = 1) => Array(n).fill(kind);

const m = (name, icon, say, ...steps) => ({ name, icon, say, steps });
export const MISSIONS = [
  m('First Steps', '🥾', 'Hello there! I am Grandad Cog, and that is your very own mech. Stride over to the radar tower and see what is about.', go('tower', 'Walk to the radar tower'), beat('tower', X('zipper', 3), 'Zap the Zippers', { alert: true })),
  m('Convoy Crash', '🚚', 'The Haulers are taking our spare parts away. Follow the road and stop them!', convoy(3, X('zipper', 2)), beat('ruins', ['basher', 'zipper', 'zipper'], 'Beat the robots at the ruins')),
  m('Power Up', '🔋', 'Our power cores have rolled all over the valley. Walk over each one to pick it up.', cores(5, [...X('zipper', 3), 'basher']), beat('tower', ['basher', 'basher', 'zipper'], 'Clear the radar tower')),
  m('Clanker', null, 'Clank, clank! Who is stomping on my grass? I am the only one who stomps here!', beat('ruins', ['basher', 'zipper', 'zipper'], 'Beat his lookouts'), boss('clanker', ['zipper', 'zipper'])),

  m('Into the Canyon', '🏜️', 'Welcome to Rusty Canyon. The rocks are tall, so use them to hide behind.', go('ruins', 'Walk to the stone ring'), beat('ruins', ['basher', ...X('zipper', 3)], 'Beat the robots at the ruins', { alert: true }), beat('base', X('basher', 3), 'Clear the old base')),
  m('Cut the Signal', '📡', 'Those masts tell every robot where you are. Break all three!', masts(3, ['turret', 'turret', 'turret', 'basher']), beat('tower', ['heavy', 'zipper', 'zipper'], 'Beat the Stomper at the tower')),
  m('Hold the Tower', '🛡️', 'I am fixing the radar. Stay in the ring and keep the robots away until I am done.', go('tower', 'Walk to the radar tower'), hold('tower', 60, ['zipper', 'zipper', 'basher'], 'Stay in the ring')),
  m('Duchess Dune', null, 'This canyon is mine, all mine. I shall charge right through you!', beat('tower', ['basher', 'basher', 'zipper'], 'Beat her guards'), boss('dune', X('zipper', 3))),

  m('Snow Boots', '🥶', 'Brrr! Buzzers fly in the pass, so look up. And if a Longshot points a red line at you, step aside.', beat('ruins', X('drone', 5), 'Swat the Buzzers'), beat('tower', ['sniper', 'basher', 'basher'], 'Beat the Longshot')),
  m('Ice Road', '🧊', 'Another convoy, and this one has a big friend with it. Rockets are good for big friends.', convoy(4, ['heavy', 'drone', 'drone']), beat('ruins', ['basher', 'basher', 'sniper'], 'Clear the ruins')),
  m('Cores on Ice', '🔋', 'More lost power cores! Watch out for Longshots on the hills.', cores(6, ['sniper', 'sniper', 'basher', 'drone']), beat('ruins', ['basher', 'basher', 'heavy'], 'Clear the ruins')),
  m('Frostbyte', null, 'Nobody gets past my bubble. Lasers just bounce off! Do not even think about rockets.', beat('tower', ['sniper', 'drone', 'drone', 'basher'], 'Beat his lookouts'), boss('frost', ['drone', 'drone'])),

  m('Street Sweepers', '🧹', 'The Lost City is full of robots hiding round corners. Sweep them up!', beat('ruins', ['basher', 'basher', 'zipper', 'zipper', 'drone'], 'Sweep the east side'), beat('tower', ['heavy', 'basher', 'drone', 'drone'], 'Sweep the west side'), beat('base', ['sniper', 'heavy', 'zipper'], 'Sweep the old base')),
  m('Quiet, Please', '📡', 'Four noisy masts this time, with Popguns all round. Be quick on your feet.', masts(4, [...X('turret', 4), 'sniper', 'basher']), beat('base', ['heavy', 'drone', 'drone'], 'Clear the old base')),
  m('City Watch', '🛡️', 'The old city lights are nearly working. Hold the ring while I flick the switches!', go('ruins', 'Walk to the ruins'), hold('ruins', 75, ['basher', 'zipper', 'drone', 'zipper'], 'Stay in the ring')),
  m('Professor Fizz', null, 'Fizz, pop, bang! Come out, my Buzzers. We have a visitor to zap!', beat('ruins', ['heavy', 'drone', 'drone', 'zipper'], 'Beat his helpers'), boss('fizz', ['drone', 'drone'])),

  m('Hot Feet', '🌋', 'This is Ember Mountain. Keep out of the lava, because it makes your mech too hot.', cores(6, ['basher', 'basher', 'drone', 'drone']), beat('ruins', ['heavy', 'heavy', 'zipper', 'zipper'], 'Beat the Stompers')),
  m('The Last Convoy', '🚚', 'The Warlord wants those parts badly. Four Haulers and lots of guards. You can do it!', convoy(5, ['heavy', 'basher', 'drone', 'sniper']), beat('tower', ['heavy', 'sniper', 'basher'], 'Clear the tower')),
  m('Knock, Knock', '🛡️', 'Break the masts, then hold the tower. After that there is only the Warlord left.', masts(3, ['turret', 'turret', 'basher', 'drone']), go('tower', 'Walk to the radar tower'), hold('tower', 70, ['basher', 'zipper', 'heavy', 'drone'], 'Stay in the ring')),
  m('The Warlord', null, 'So, you are the little mech who broke all my robots. Now you face me, the Warlord!', beat('ruins', ['heavy', 'basher', 'drone', 'drone'], 'Beat his guards'), boss('warlord', ['basher', 'drone'])),
].map((x, i) => { const b = x.steps.find((s) => s.t === 'boss')?.key ?? null; return { ...x, i, place: Math.floor(i / 4), boss: b, level: 0.62 + 0.024 * i, sky: ['day', 'day', 'dusk', 'day'][i % 4], roam: i === 0 || b ? 0 : Math.min(3, 1 + Math.floor(i / 6)) }; });

/** Each time a mission is lost it gets a little easier next time. */
export const easeFor = (losses) => Math.max(0.5, 1 - 0.1 * losses);

/** The robots of wave n in a Robot Rush. */
export function waveOf(n, r = Math.random) {
  const out = [], pick = [['zipper', 1, 1], ['basher', 2, 1], ['drone', 1.4, 2], ['sniper', 2.4, 4], ['heavy', 3.8, 5]].filter((x) => x[2] <= n);
  let left = 2 + n * 1.5;
  while (left > 0.9 && out.length < 10) { const c = pick.filter((x) => x[1] <= left + 0.3), x = c[Math.floor(r() * c.length)]; if (!x) break; out.push(x[0]); left -= x[1]; }
  if (n % 5 === 0) out.push(['clanker', 'dune', 'frost', 'fizz', 'warlord'][Math.min(4, n / 5 - 1)]);
  return out;
}
