/**
 * Alien relics (docs/plans/trader-frontier/PLAN.md, A.6): 24 mysterious things found in wrecks, mining, nebulas, junk runs
 * and the Kraken, kept on the Relic shelf (Ship screen). Each has a two-line mystery story.
 */
import { seededRandom } from '../maths/serverQuestions';

export const RELICS = [
  { id: 'hum-stone', name: 'Humming stone', icon: '🪨', story: 'It hums a tune nobody knows. When two are close, they hum in harmony.' },
  { id: 'glass-key', name: 'Glass key', icon: '🗝️', story: 'A key made of glass that never breaks. No lock in the galaxy fits it. Yet.' },
  { id: 'star-map', name: 'Folded star map', icon: '🗺️', story: 'It shows stars that are not there. Or stars that are not there yet.' },
  { id: 'tiny-crown', name: 'Tiny crown', icon: '👑', story: 'Far too small for any head. Someone very small was very important once.' },
  { id: 'echo-shell', name: 'Echo shell', icon: '🐚', story: 'Hold it to your ear and you hear tomorrow\'s weather. It is always sunny.' },
  { id: 'clock-seed', name: 'Clockwork seed', icon: '🌰', story: 'It ticks. Plant it, and a tiny brass tree grows one leaf every hour.' },
  { id: 'warm-egg', name: 'Warm stone egg', icon: '🥚', story: 'It stays warm in the coldest space. Something inside is sleeping, not dead.' },
  { id: 'rainbow-feather', name: 'Rainbow feather', icon: '🪶', story: 'From a bird nobody has seen. It floats upwards when you let it go.' },
  { id: 'sky-coin', name: 'Sky coin', icon: '🪙', story: 'A coin with a different planet on each side. It always lands on its edge.' },
  { id: 'singing-bell', name: 'Singing bell', icon: '🔔', story: 'Ring it once and every robot nearby starts to dance. Nobody knows why.' },
  { id: 'moon-lantern', name: 'Moon lantern', icon: '🏮', story: 'It glows brighter when you are lost. It is very bright in a nebula.' },
  { id: 'ink-pot', name: 'Bottomless ink pot', icon: '🫙', story: 'Pour it out all day and it is still full. The ink writes in a strange alphabet.' },
  { id: 'gear-heart', name: 'Gear heart', icon: '⚙️', story: 'A little heart made of gears. It beats faster when pirates are near.' },
  { id: 'comet-tear', name: 'Comet tear', icon: '💧', story: 'A frozen drop from a comet\'s tail. It never melts, even in your hand.' },
  { id: 'dream-dice', name: 'Dream dice', icon: '🎲', story: 'Roll it before sleep and you dream the number. Six is a very good dream.' },
  { id: 'old-robot-eye', name: 'Old robot eye', icon: '👁️', story: 'It still blinks. Bolt says it is "rude to stare" and will not look at it.' },
  { id: 'crystal-flute', name: 'Crystal flute', icon: '🎶', story: 'It plays by itself when the wind blows. There is no wind in space. It plays anyway.' },
  { id: 'mirror-shard', name: 'Mirror shard', icon: '🪞', story: 'Your reflection waves a second after you do. Sometimes it waves first.' },
  { id: 'ancient-sock', name: 'Ancient sock', icon: '🧦', story: 'Only one. The other is somewhere in the galaxy, waiting.' },
  { id: 'gravity-marble', name: 'Gravity marble', icon: '🔮', story: 'It rolls uphill. Little things float round it like tiny moons.' },
  { id: 'kraken-pearl', name: 'Pearl of the deep', icon: '🫧', story: 'Left behind by the Space Kraken. It shows the sea of a faraway world.' },
  { id: 'star-diamond', name: 'Star diamond', icon: '💎', story: 'Dug from deep inside an asteroid. It shines with a light all of its own.' },
  { id: 'nebula-jar', name: 'Jar of nebula', icon: '🌌', story: 'Someone bottled a piece of a nebula. It swirls slowly when nobody is looking.' },
  { id: 'first-message', name: 'The first message', icon: '📜', story: 'A message in a language nobody can read. The last word looks like "soon".' },
] as const;
export type RelicId = (typeof RELICS)[number]['id'];
export const isRelic = (id: unknown): id is RelicId => typeof id === 'string' && RELICS.some((r) => r.id === id);

/** A relic not yet owned, picked from the seed (special ones, like the Star diamond, only come from their own place). */
const SPECIAL: readonly string[] = ['kraken-pearl', 'star-diamond', 'nebula-jar'];
export function pickRelic(seed: string, owned: readonly string[]): RelicId | null {
  const left = RELICS.filter((r) => !SPECIAL.includes(r.id) && !owned.includes(r.id));
  if (!left.length) return null;
  return left[Math.floor(seededRandom(`trader-relic:${seed}`)() * left.length)].id;
}
