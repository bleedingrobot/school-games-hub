/**
 * The six Poms and what each can learn during a patrol: two paths of three steps, and once one path reaches its third step the other stops at two.
 * Numbers after Pom Patrol (Mangodude1, MIT). `r`: how far they reach. `gap`: seconds between goes. `foot`: how much room they need.
 */
export const POMS = {
  barker: { id: 'barker', name: 'Barker', cost: 200, say: 'Barks rings of sound at cats.', r: 14, gap: 0.85, dmg: 5, shot: 'ring', fly: 34, foot: 1.5, hop: 0.5, from: 0 },
  zoomie: { id: 'zoomie', name: 'Zoomie', cost: 300, say: 'Flicks kibble super fast, close up.', r: 9.5, gap: 0.22, dmg: 1.6, shot: 'kibble', fly: 48, foot: 1.4, hop: 0.25, from: 1 },
  snow: { id: 'snow', name: 'Snowball', cost: 350, say: 'Snowy puffs slow the cats down.', r: 12, gap: 1.4, dmg: 2, shot: 'frost', fly: 24, slow: 0.5, slowT: 2.5, cloud: 4.5, foot: 1.5, hop: 0.4, from: 2 },
  fetch: { id: 'fetch', name: 'Fetch', cost: 350, say: 'Bounces tennis balls a very long way. Sees Shadow Cats.', r: 28, gap: 2.1, dmg: 22, shot: 'ball', fly: 70, sees: true, foot: 1.5, hop: 0.35, from: 4 },
  baker: { id: 'baker', name: 'Baker', cost: 300, say: 'Bakes biscuits: more bones after every round.', r: 6, gap: 1e9, dmg: 0, shot: '', bake: 70, foot: 1.5, hop: 0.3, from: 6 },
  alpha: { id: 'alpha', name: 'Big Paws', cost: 700, say: 'A ground thump bumps every cat close by.', r: 9.5, gap: 2.1, dmg: 11, shot: 'thump', foot: 1.9, hop: 1.6, from: 9 },
};
export const POM_LIST = Object.values(POMS);

const t = (name, cost, say, fx) => ({ name, cost, say, fx });
export const LEARN = {
  barker: [
    ['Loud lungs', t('Bigger Woof', 100, 'Reaches further', (s) => { s.r += 3; }), t('Double Bark', 180, 'Barks faster', (s) => { s.gap *= 0.7; }), t('Thunder Bark', 450, 'Much louder, and the cats beside feel it too', (s) => { s.dmg += 5; s.splash = 3; })],
    ['Keen nose', t('Sniffer', 90, 'Reaches further', (s) => { s.r += 2; }), t('Clever Nose', 180, 'Can find Shadow Cats', (s) => { s.sees = true; }), t('Pack Leader', 400, 'Louder and faster', (s) => { s.dmg += 3; s.gap *= 0.85; })],
  ],
  zoomie: [
    ['Zoomies', t('Treat Pouch', 150, 'Harder kibble', (s) => { s.dmg += 1; }), t('Faster Paws', 220, 'Flicks faster', (s) => { s.gap *= 0.75; }), t('Turbo Zoom', 500, 'So fast it is a blur', (s) => { s.gap *= 0.6; s.dmg += 1; })],
    ['Bouncy kibble', t('Long Flick', 120, 'Reaches further', (s) => { s.r += 2.5; }), t('Bouncy', 260, 'Kibble bounces to 1 more cat', (s) => { s.chain = 1; }), t('Super Bouncy', 600, 'Bounces to 3 more cats', (s) => { s.chain = 3; s.dmg += 1; })],
  ],
  snow: [
    ['Deep freeze', t('Big Puff', 180, 'Bigger cloud, slow for longer', (s) => { s.cloud += 1.5; s.slowT += 1; }), t('Shivers', 280, 'Cats go even slower', (s) => { s.slow = 0.35; }), t('Deep Freeze', 700, 'Cats stop still for a moment', (s) => { s.freeze = 1.2; })],
    ['Snow day', t('Long Throw', 120, 'Reaches further', (s) => { s.r += 3; }), t('Hard Pack', 240, 'Snowballs push harder', (s) => { s.dmg += 3; }), t('Blizzard', 650, 'Throws faster, bigger cloud', (s) => { s.gap *= 0.6; s.cloud += 1.5; })],
  ],
  fetch: [
    ['Big throw', t('Long Arm', 200, 'Reaches further', (s) => { s.r += 8; }), t('Heavy Ball', 350, 'A much bigger bonk', (s) => { s.dmg += 14; }), t('Lucky Bounce', 750, 'Some balls bonk 3 times as hard', (s) => { s.lucky = 0.3; })],
    ['Quick paws', t('Ball Bag', 250, 'Throws faster', (s) => { s.gap *= 0.75; }), t('Quick Fetch', 400, 'Throws a lot faster', (s) => { s.gap *= 0.65; }), t('Eagle Eyes', 700, 'Faster and further', (s) => { s.r += 10; s.gap *= 0.7; })],
  ],
  baker: [
    ['More biscuits', t('Second Tray', 200, '+45 bones a round', (s) => { s.bake += 45; }), t('Big Oven', 350, '+80 bones a round', (s) => { s.bake += 80; }), t('Bakery', 700, '+170 bones a round', (s) => { s.bake += 170; })],
    ['Sharing', t('Good Smell', 180, 'Poms close by go faster', (s) => { s.cheer = 0.12; s.r += 3; }), t('Warm Biscuits', 300, 'Poms further away go faster too', (s) => { s.cheer = 0.2; s.r += 4; }), t('Feast', 650, 'And they bump harder', (s) => { s.cheer = 0.25; s.feast = 0.3; })],
  ],
  alpha: [
    ['Heavy paws', t('Bigger Thump', 350, 'Thumps harder', (s) => { s.dmg += 6; }), t('Heavier Thump', 550, 'Thumps much harder', (s) => { s.dmg += 10; }), t('Mega Thump', 1000, 'The biggest thump there is', (s) => { s.dmg += 25; })],
    ['Earth shaker', t('Wide Thump', 300, 'Reaches further', (s) => { s.r += 2; }), t('Quick Thump', 500, 'Thumps faster', (s) => { s.gap *= 0.75; }), t('Earth Shaker', 900, 'Further, and cats stop still', (s) => { s.r += 3; s.stun = 1.2; })],
  ],
};
export const TOP_STEP = 3;
/** Which cat a Pom goes for. */
export const AIMS = [['first', 'First in line'], ['strong', 'Strongest'], ['close', 'Closest']];

/** A Pom's numbers after what it has learned (`steps`: how far up each path) and the pack's training (shop.js). */
export function pomStats(id, steps, train) {
  const p = POMS[id], s = { r: p.r, gap: p.gap, dmg: p.dmg, sees: !!p.sees, slow: p.slow ?? 1, slowT: p.slowT ?? 0, cloud: p.cloud ?? 0, bake: p.bake ?? 0, splash: 0, chain: 0, lucky: 0, freeze: 0, stun: 0, cheer: 0, feast: 0 };
  LEARN[id].forEach(([, ...path], k) => { for (let i = 0; i < steps[k]; i++) path[i].fx(s); });
  s.r *= train.reach; s.gap /= train.quick; s.dmg *= train.loud; s.bake *= train.bake;
  return s;
}
/** The next step on a path: { step, why } where `why` says what is in the way ('' if nothing but bones). */
export function nextStep(id, steps, k) {
  const n = steps[k];
  if (n >= TOP_STEP) return { step: null, why: 'top' };
  if (n === 2 && steps[1 - k] === 3) return { step: null, why: 'other' };
  return { step: LEARN[id][k][n + 1], why: '' };
}
