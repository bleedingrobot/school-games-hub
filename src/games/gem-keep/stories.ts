/**
 * The Keeper's Tale (docs/plans/stories/PLAN.md, ST.4). Warlord Mudtooth's Grey Horde wants the valley's last magic gems.
 * The opening once, a chapter page before each level the first time (with that level's Tale challenge), a Tale page for
 * winning the challenge (that page being seen is the Tale star), and the ending once all ten Tale pages are won.
 * Paintings: art/story/<story id>-<page>.webp (docs/stories-art/gem-keep.json); a drawn stand-in until then.
 */
import type { ShelfStory, Story, StoryPage } from '../../../shared/kit/stories';
import { CAMPAIGN } from '../../../shared/gem-keep/levels';

const FILES = import.meta.glob('./art/story/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

function art(id: string, n: number): StoryPage['art'] {
  const wide = FILES[`./art/story/${id}-${n}.webp`];
  return wide ? { wide, small: FILES[`./art/story/${id}-${n}-800.webp`] ?? wide } : undefined;
}

type Words = { title: string; text: string; emoji: string; sky: [string, string] };
function story(id: string, title: string, pages: Words[]): Story {
  return { id, title, pages: pages.map((p, i) => ({ title: p.title, text: p.text, art: art(id, i + 1), standIn: { emoji: p.emoji, sky: p.sky } })) };
}

export const OPENING = story('gemkeep-opening', "The Keeper's Tale", [
  { title: 'The last gems', emoji: '💎', sky: ['#0c1424', '#3a5a8a'], text: 'At the top of Crystal Valley stands the Keep. Inside, the last magic gems glow, keeping the whole valley green and warm.' },
  { title: 'Warlord Mudtooth', emoji: '👹', sky: ['#1a1410', '#5a4a3a'], text: 'Far over the hills, Warlord Mudtooth hears about the gems. He wants them all for his crown, so he calls his Grey Horde.' },
  { title: 'You are the Keeper', emoji: '🗝️', sky: ['#14100c', '#7a5a2a'], text: 'The old Keeper is ready to rest, and hands you the big iron key. "Build towers, set the gems, and keep the valley safe."' },
]);

/** Before each level the first time: Mudtooth's next move, and the reason for its Tale challenge. Index = level. */
const CHAPTERS: Words[] = [
  { title: 'Scouts in the valley', emoji: '👀', sky: ['#0c1a10', '#3a6a3a'], text: "Mudtooth's scouts are creeping up the valley to count your towers. Don't let a single one reach the Keep and run home to tell." },
  { title: 'Dry hay', emoji: '🌾', sky: ['#1a1808', '#8a7a2a'], text: 'Every barn in the meadow is full of dry hay. One spark and it would all go up in flames. Keep the red fire gems out of your towers.' },
  { title: 'The wobbly bridge', emoji: '🌉', sky: ['#0c1820', '#3a6a7a'], text: 'The only bridge over the river is old and wobbly. Too many towers and it will tip into the water. Build no more than 8.' },
  { title: 'The blocked cave', emoji: '🪨', sky: ['#14120e', '#5a5048'], text: 'A rockfall has blocked the cave where the blue frost crystals grow. You will have to win this one without any blue gems.' },
  { title: 'Hiding in the woods', emoji: '🌳', sky: ['#0c140a', '#3a5a2a'], text: 'Families from the villages are hiding in the woods beside the road. Let no more than 2 enemies past, so nobody finds them.' },
  { title: 'The drummers', emoji: '🥁', sky: ['#1a1010', '#6a3a2a'], text: "Mudtooth's drummers bang on the Keep's wall as they march past. Keep the wall strong: finish with the Keep at 80 or more." },
  { title: 'Frozen mushrooms', emoji: '🍄', sky: ['#101a24', '#6a8aa4'], text: 'Up on Frost Ridge, the poison mushrooms are frozen solid, so the green gems have no power. Win without any green gems.' },
  { title: 'Wood for the gates', emoji: '🚪', sky: ['#18120c', '#6a4a2a'], text: 'The gate-keepers need wood to fix the Twin Gates. Build no more than 11 towers, so there is plenty left over.' },
  { title: 'Lightning', emoji: '⚡', sky: ['#10101a', '#4a4a7a'], text: 'Lightning crackles over the peaks. Yellow gems would pull it down onto your own towers. Leave the yellow gems out.' },
  { title: 'Mudtooth himself', emoji: '🏰', sky: ['#140c0c', '#6a2a2a'], text: "Mudtooth himself has come, with every soldier he has left. The Keep's old wall is cracked. Finish with the Keep at 50 or more." },
  // World 2, the Underdeep: chasing the Gem Thief.
  { title: 'Bat messengers', emoji: '🦇', sky: ['#0e0a1c', '#4a3a7a'], text: "The Gem Thief's bats carry messages down to his hideout. Let no more than 3 get past, so he can't hear you coming." },
  { title: 'Puffball spores', emoji: '🍄', sky: ['#120a18', '#6a3a6a'], text: 'The giant puffballs are full of fizzy spores. One spark and they go BANG. Keep the red fire gems out of your towers.' },
  { title: 'The old bridge', emoji: '🌉', sky: ['#0c0c18', '#3a3a6a'], text: 'Bat Bridge is made of old crumbly stone. Build no more than 10 towers or it might fall into the dark.' },
  { title: 'Echoes', emoji: '⛏️', sky: ['#120e0a', '#5a4a3a'], text: 'Every bump in the mine echoes all the way to the Thief. Keep the Keep strong: finish at 70 or more.' },
  { title: 'The glow fish', emoji: '🐟', sky: ['#081420', '#2a6a8a'], text: 'Tiny glow fish live in Crystal Lake. Lightning in the water would scare them. Win without purple gems.' },
  { title: 'Tangled roots', emoji: '🌳', sky: ['#0c1208', '#3a5a2a'], text: 'The tree roots are holding up the cave roof. Build no more than 12 towers, so you don\'t cut too many.' },
  { title: 'Boiling bog', emoji: '🌋', sky: ['#1a0a06', '#8a3a1a'], text: 'Near the lava, green poison bubbles boil over and make a terrible smell. Win without green gems.' },
  { title: 'The forge fires', emoji: '🔥', sky: ['#140806', '#6a2a14'], text: "The Thief's forge is dark and full of tricks. Let no more than 3 enemies reach the Keep." },
  { title: 'Ice everywhere', emoji: '🧊', sky: ['#0a1420', '#4a7aa4'], text: 'The Frozen Deep is slippery and cold. Keep the Keep warm and strong: finish at 60 or more.' },
  { title: 'The Heart Chamber', emoji: '❤️', sky: ['#1a0610', '#7a1a3a'], text: "The Heart Gem glows on a stone table, and the Gem Thief is waiting. Finish with the Keep at 50 or more to win it back." },
];

/** For winning each Tale challenge: the story's next beat. */
const TALES: Words[] = [
  { title: 'Nobody counted', emoji: '🤫', sky: ['#0c1a10', '#4a7a4a'], text: 'Not one scout got home. Mudtooth stamps his foot. "How many towers? Nobody knows how many towers!"' },
  { title: 'Strawberries', emoji: '🍓', sky: ['#1a1808', '#9a8a3a'], text: 'The hay is safe. The farmers bring you a basket of strawberries and promise to ring the bell if the Horde comes back.' },
  { title: 'The otters help', emoji: '🦦', sky: ['#0c1820', '#4a8a9a'], text: "The bridge still stands. The river otters patch it with sticks, and the Horde's rafts get stuck in the mud." },
  { title: 'A secret note', emoji: '📜', sky: ['#14120e', '#7a6a58'], text: "The miners dig out the blue cave and find a note a soldier dropped. Mudtooth has a secret plan for the Two Rivers." },
  { title: 'Safe and sound', emoji: '🏡', sky: ['#0c140a', '#4a7a3a'], text: 'The families come out of the woods, safe and sound, cheering. Their grandad gives you a horn to call them if you ever need help.' },
  { title: 'Drums down', emoji: '🥁', sky: ['#1a1010', '#8a4a2a'], text: 'The wall hardly has a scratch. The drummers look at each other, drop their drums, and walk home.' },
  { title: 'The mushrooms wake', emoji: '🤧', sky: ['#101a24', '#7a9a6a'], text: "Behind you the ice melts. The mushrooms wake up and sneeze green dust all over the Horde's backs. Achoo!" },
  { title: 'One road left', emoji: '🛡️', sky: ['#18120c', '#8a6a3a'], text: 'Spare wood mends both gates. Now only one road leads to the Keep, and Mudtooth is running out of soldiers.' },
  { title: 'Bonk! Bonk!', emoji: '🌩️', sky: ['#10101a', '#6a6aaa'], text: "The lightning finds the two bosses' tall metal helmets instead. Bonk! Bonk! They slide all the way down the mountain on their shields." },
  { title: 'The wall holds', emoji: '🏰', sky: ['#140c0c', '#8a5a2a'], text: 'The cracked old wall holds. Mudtooth stares up at the Keep, still standing, its gems still glowing. He has nothing left to send.' },
  { title: 'Not a squeak', emoji: '🤫', sky: ['#0e0a1c', '#5a4a9a'], text: 'Only a few bats got through, and they forgot their messages. The Gem Thief still has no idea you are coming.' },
  { title: 'No bang', emoji: '🎈', sky: ['#120a18', '#8a5a8a'], text: 'Not one puffball popped. The mushroom folk wave their caps and show you a secret path deeper down.' },
  { title: 'Still standing', emoji: '🪨', sky: ['#0c0c18', '#5a5a8a'], text: 'The bridge creaks, but it holds. On the far side you find a dropped mitten with a gem stuck to it. The Thief was here!' },
  { title: 'Quiet as a mouse', emoji: '🐭', sky: ['#120e0a', '#7a6a58'], text: 'The old miners give you a lantern and a map. "His hideout is past the lake," they whisper.' },
  { title: 'Rockjaw grumbles', emoji: '🦫', sky: ['#081420', '#4a8aaa'], text: 'Rockjaw the Mole King dusts off his crown. "Fine! The Thief promised me shiny gems, but he never paid me anyway."' },
  { title: 'The roots help', emoji: '🌱', sky: ['#0c1208', '#5a7a3a'], text: 'The happy roots wriggle aside and open a tunnel straight down. You can feel warm air coming up from below.' },
  { title: 'Fresh air', emoji: '🌬️', sky: ['#1a0a06', '#aa5a2a'], text: 'The bog stays calm. The lava snakes bow politely, and one of them points the way to the forge.' },
  { title: 'The forge goes cold', emoji: '🔨', sky: ['#140806', '#8a4a2a'], text: "You find the Thief's workshop full of stolen gems. You send them all home to their owners, one by one." },
  { title: 'Warm and cosy', emoji: '☕', sky: ['#0a1420', '#6a9ac4'], text: 'The ice melts a little. Behind it is a glowing red door, warm to touch. The Heart Chamber is just beyond.' },
  { title: 'The Heart Gem', emoji: '💖', sky: ['#1a0610', '#aa3a5a'], text: 'The Gem Thief drops the Heart Gem. "All right, all right, you win!" It glows so brightly the whole cave lights up.' },
];

/** World 2 opens: level 10's Level Key is passed, and the Gem Thief strikes. */
export const THIEF = story('gemkeep-thief', 'The Gem Thief', [
  { title: 'A party at the Keep', emoji: '🎉', sky: ['#14100c', '#7a5a2a'], text: 'The valley is safe and everyone is having a party. On top of the Keep, the Heart Gem glows brighter than ever.' },
  { title: 'A crack in the floor', emoji: '🕳️', sky: ['#0e0a1c', '#3a2a5a'], text: 'Then the floor cracks open. Out pops someone in a black mask, holding a sack. "Ooh, shiny!" he giggles.' },
  { title: 'Gone!', emoji: '🦹', sky: ['#120614', '#5a1a3a'], text: 'He grabs the Heart Gem and dives back down the hole. "Catch me if you can!" It is the Gem Thief!' },
  { title: 'Into the Underdeep', emoji: '🔦', sky: ['#0a0a14', '#2a3a5a'], text: 'Without the Heart Gem, the Keep will slowly go dark. Grab a lantern, Keeper. Into the caves below!' },
]);

/** All of World 2's Tale challenges won. */
export const ENDING_2 = story('gemkeep-ending-2', 'Home Again', [
  { title: 'Back on top', emoji: '💎', sky: ['#14100c', '#9a7a2a'], text: 'You carry the Heart Gem up out of the caves and set it back on top of the Keep. The whole valley glows again.' },
  { title: 'Sorry', emoji: '🦹', sky: ['#120614', '#7a3a5a'], text: 'The Gem Thief says sorry and gives back everything he took. He even promises to only collect shiny pebbles from now on.' },
  { title: 'A new page', emoji: '📖', sky: ['#1a1408', '#9a7a2a'], text: 'Your name gets a second page in the big book of Keepers: "Keeper of the Underdeep."' },
]);

export const ENDING = story('gemkeep-ending', 'The End of the Tale', [
  { title: 'Mudtooth gives up', emoji: '🪨', sky: ['#14100c', '#5a4a3a'], text: 'Mudtooth sits down on a rock. "I\'m tired," he says. "My feet hurt. And I don\'t even like gems that much."' },
  { title: 'Going home', emoji: '🚶', sky: ['#1a140c', '#7a6a4a'], text: 'The Grey Horde packs up and trudges home over the hills, grumbling. A few of them even wave goodbye.' },
  { title: 'The book of Keepers', emoji: '📖', sky: ['#1a1408', '#9a7a2a'], text: 'The whole valley has a party. Your name goes into the big book of Keepers, and the gems glow brighter than ever.' },
]);

export const chapterId = (i: number) => `gemkeep-chapter-${i + 1}`;
export const taleId = (i: number) => `gemkeep-tale-${i + 1}`;
export const chapterStory = (i: number): Story => story(chapterId(i), CAMPAIGN[i]?.name ?? `Level ${i + 1}`, [CHAPTERS[i]]);
export const taleStory = (i: number): Story => story(taleId(i), TALES[i].title, [TALES[i]]);

/** Every Gem Keep story, for the checks in src/games/stories.test.ts. */
export const ALL_STORIES: Story[] = [OPENING, ...CHAPTERS.map((_, i) => chapterStory(i)), ...TALES.map((_, i) => taleStory(i)), ENDING, THIEF, ENDING_2];

const WORLD = 10;
const worldWon = (won: (i: number) => boolean, world: 1 | 2) => Array.from({ length: WORLD }, (_, k) => won(k + (world - 1) * WORLD)).every(Boolean);

/** The Tale shelf: chapters reached, Tales won, each world's ending once its ten are won; the Gem Thief once World 2 opens. */
export function taleShelf(reached: (i: number) => boolean, won: (i: number) => boolean): ShelfStory[] {
  const out: ShelfStory[] = [{ story: OPENING, open: true }];
  CHAPTERS.forEach((_, i) => {
    if (i === WORLD) {
      out.push({ story: ENDING, open: worldWon(won, 1), hint: "Win World 1's ten Tale challenges" });
      out.push({ story: THIEF, open: reached(WORLD), hint: "Pass level 10's Level Key" });
    }
    out.push({ story: chapterStory(i), open: reached(i), hint: `Reach level ${i + 1}` });
    out.push({ story: taleStory(i), open: won(i), hint: `Win level ${i + 1}'s Tale challenge` });
  });
  out.push({ story: ENDING_2, open: worldWon(won, 2), hint: "Win World 2's ten Tale challenges" });
  return out;
}

export { worldWon };
