/**
 * Reel Bay's catch book: every fish, crab, critter, bit of junk, trash, special and legend. Ported from Tidewater's FishTable.js (MIT, see TIDEWATER-LICENSE.md): the same fields (kg range,
 * price per kg, fight, stamina, best time, rarity, habitat, length-weight), with New Zealand fish, and prices in coins.
 *
 * Exports (keep stable): FISH, FISH_IDS, FishId, FishDef, Medal, fishCoins(id, grams), fishLengthCm(id, grams) (display only),
 * sizeMedal(id, grams), isGiant(id, grams), sizeShare(id, grams).
 */
import type { Habitat, TimePref } from './config';

export type FishId =
  | 'sprat' | 'spotty' | 'mullet' | 'kahawai' | 'snapper' | 'gurnard' | 'flounder' | 'trevally' | 'kingfish' | 'bluecod' | 'parore'
  | 'moki' | 'wrasse' | 'butterfish' | 'johndory' | 'tarakihi' | 'hapuku' | 'bluenose' | 'conger' | 'octopus' | 'albacore' | 'gumboot'
  // Shore fish
  | 'maomao' | 'goatfish' | 'leatherjacket' | 'porae' | 'piper' | 'mackerel' | 'seaperch' | 'yellowbelly'
  // Deep sea
  | 'ling' | 'gemfish' | 'ribbonfish' | 'sunfish' | 'frostfish' | 'roughy'
  // Sharks and rays
  | 'rig' | 'schoolshark' | 'elephantfish' | 'stingray' | 'eagleray' | 'mako'
  // Squid, eels and odd ones
  | 'squid' | 'longfin' | 'moray' | 'porcupine'
  // Rock pools: crabs
  | 'hermit' | 'paddlecrab' | 'purplecrab' | 'hairycrab' | 'halfcrab' | 'spidercrab' | 'mudcrab' | 'redcrab' | 'pumpkincrab'
  // Rock pools: critters
  | 'starfish' | 'cushionstar' | 'kina' | 'paua' | 'catseye' | 'anemone' | 'seaslug' | 'seahorse' | 'babyoctopus'
  // Funny junk
  | 'duck' | 'jandal' | 'piratehat' | 'teddy' | 'toyboat' | 'teapot' | 'undies'
  // Trash (recycled for coins, fills the class's Clean Bay meter)
  | 'plasticbottle' | 'can' | 'chippacket' | 'tyre' | 'oldnet'
  // Specials
  | 'bottle' | 'chest' | 'mermaid'
  // Legends
  | 'goldie' | 'ghosteel' | 'moonfish' | 'kingkahawai' | 'bertha';

/** What sort of catch it is. Crabs and critters only come from the Rock Pools (scooped, not reeled). */
export type CatchKind = 'fish' | 'crab' | 'critter' | 'junk' | 'trash' | 'special' | 'legend';
/** Baits and lures (gear.ts sells them; a trip picks one). 'plain' is the bait everyone has. */
export type BaitId = 'plain' | 'squid' | 'pilchard' | 'spinner' | 'glow' | 'bread';

export interface FishDef {
  name: string;
  /** The te reo Māori name, where the fish has one that is different from its English name. */
  reo?: string;
  /** Lightest and heaviest, in kg. */
  kg: [number, number];
  /** Coins per kg at the fish stand. */
  price: number;
  /** 0..1: how hard it pulls. */
  fight: number;
  /** Seconds of good pressure it takes to tire a typical one. */
  stamina: number;
  time: TimePref;
  /** 0..1: how often it bites compared with the others in the same water. */
  rarity: number;
  habitat: Partial<Record<Habitat, number>>;
  /** Length-weight: weight (g) = a * length (cm) ^ b. */
  lw: [number, number];
  /** One sentence for the catch book (Bella reads it). */
  fact: string;
  /** Default 'fish'. */
  kind?: CatchKind;
  /** A legend only bites on this bait. */
  bait?: BaitId;
  /** Only in this season (NZ dates, extras.ts seasonOn). */
  season?: 'spooky';
  /** Never bites by chance: the trip puts it there (the treasure chest). */
  forced?: true;
}

export const FISH: Record<FishId, FishDef> = {
  sprat: { name: 'Sprat', kg: [0.02, 0.06], price: 40, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.5, habitat: { shallows: 1, pier: 0.8, bay: 0.2 }, lw: [0.0075, 3.1], fact: 'Sprats swim in huge schools, and lots of bigger fish and seabirds love to eat them.' },
  spotty: { name: 'Spotty', kg: [0.05, 0.25], price: 30, fight: 0.15, stamina: 2.5, time: 'day', rarity: 0.8, habitat: { pier: 1, reef: 0.8, shallows: 0.5 }, lw: [0.012, 3.05], fact: 'Spotties can change from girls into boys as they grow up.' },
  mullet: { name: 'Yellow-eyed mullet', reo: 'aua', kg: [0.15, 0.9], price: 14, fight: 0.3, stamina: 4, time: 'day', rarity: 0.8, habitat: { shallows: 1, pier: 0.5, bay: 0.2 }, lw: [0.0112, 2.98], fact: 'Yellow-eyed mullet really do have bright yellow eyes.' },
  kahawai: { name: 'Kahawai', kg: [0.5, 4], price: 9, fight: 0.65, stamina: 9, time: 'dawnDusk', rarity: 0.6, habitat: { pier: 0.6, bay: 0.7, shallows: 0.3 }, lw: [0.0095, 3.05], fact: 'Kahawai are strong swimmers that often leap right out of the water.' },
  snapper: { name: 'Snapper', reo: 'tāmure', kg: [0.4, 8], price: 16, fight: 0.5, stamina: 8, time: 'dawnDusk', rarity: 0.8, habitat: { reef: 0.5, bay: 0.8, pier: 0.3 }, lw: [0.0173, 2.98], fact: 'A big old snapper grows a bump on its head, and some live for over 50 years.' },
  gurnard: { name: 'Red gurnard', reo: 'kumukumu', kg: [0.3, 2.5], price: 15, fight: 0.3, stamina: 5, time: 'any', rarity: 0.6, habitat: { bay: 0.8, shallows: 0.4 }, lw: [0.009, 3.1], fact: 'Red gurnard walk along the sea floor on finger-like fins, and they can grunt!' },
  flounder: { name: 'Sand flounder', reo: 'pātiki', kg: [0.2, 1.5], price: 18, fight: 0.25, stamina: 4, time: 'day', rarity: 0.6, habitat: { shallows: 1, bay: 0.3 }, lw: [0.022, 2.95], fact: 'A flounder starts life like a normal fish, then one eye moves over so both eyes are on top.' },
  trevally: { name: 'Trevally', reo: 'araara', kg: [0.4, 5], price: 13, fight: 0.7, stamina: 9, time: 'dawnDusk', rarity: 0.5, habitat: { pier: 0.5, bay: 0.6, reef: 0.2 }, lw: [0.02, 2.93], fact: 'Trevally swim in big schools near the surface and feed on tiny plankton.' },
  kingfish: { name: 'Yellowtail kingfish', reo: 'haku', kg: [4, 30], price: 12, fight: 0.9, stamina: 18, time: 'dawnDusk', rarity: 0.4, habitat: { bay: 0.6, deep: 0.6 }, lw: [0.008, 3.05], fact: 'Kingfish are the strongest fighters in the harbour, so they are called the kings of the reef.' },
  bluecod: { name: 'Blue cod', reo: 'rāwaru', kg: [0.4, 3.5], price: 20, fight: 0.4, stamina: 6, time: 'day', rarity: 0.5, habitat: { reef: 0.8, deep: 0.2 }, lw: [0.0116, 3.04], fact: 'Blue cod are curious fish that swim right up to see what is going on.' },
  parore: { name: 'Parore', kg: [0.3, 2], price: 8, fight: 0.35, stamina: 5, time: 'day', rarity: 0.6, habitat: { pier: 0.7, shallows: 0.4, reef: 0.4 }, lw: [0.0209, 2.95], fact: 'Parore graze on seaweed, a bit like cows on a paddock.' },
  moki: { name: 'Red moki', kg: [0.5, 4.5], price: 14, fight: 0.55, stamina: 8, time: 'any', rarity: 0.45, habitat: { reef: 1 }, lw: [0.0151, 3.02], fact: 'Red moki have red and white stripes and can live for more than 50 years.' },
  wrasse: { name: 'Banded wrasse', reo: 'paketi', kg: [0.1, 0.6], price: 22, fight: 0.25, stamina: 3, time: 'day', rarity: 0.5, habitat: { reef: 0.9, shallows: 0.2 }, lw: [0.0151, 3.07], fact: 'Banded wrasse sleep on the reef at night, tucked into a gap in the rocks.' },
  butterfish: { name: 'Butterfish', reo: 'mararī', kg: [0.2, 1.2], price: 20, fight: 0.3, stamina: 4, time: 'day', rarity: 0.4, habitat: { reef: 0.8 }, lw: [0.0089, 3.1], fact: 'Butterfish are seaweed eaters that live among the kelp forests.' },
  johndory: { name: 'John dory', reo: 'kuparu', kg: [0.6, 4], price: 22, fight: 0.4, stamina: 7, time: 'dawnDusk', rarity: 0.3, habitat: { bay: 0.6, deep: 0.3, pier: 0.2 }, lw: [0.0263, 2.9], fact: 'The John dory has a big dark spot on its side to scare other fish away.' },
  tarakihi: { name: 'Tarakihi', kg: [0.4, 2.5], price: 15, fight: 0.35, stamina: 5, time: 'day', rarity: 0.6, habitat: { bay: 0.6, reef: 0.3, deep: 0.3 }, lw: [0.0155, 3.0], fact: 'Tarakihi have a black band behind their head, like a little saddle.' },
  hapuku: { name: 'Hāpuku', kg: [5, 40], price: 14, fight: 0.8, stamina: 20, time: 'any', rarity: 0.35, habitat: { deep: 1 }, lw: [0.0122, 3.0], fact: 'Hāpuku can grow bigger than a grown-up person and live in deep water.' },
  bluenose: { name: 'Bluenose', kg: [3, 20], price: 13, fight: 0.75, stamina: 16, time: 'any', rarity: 0.35, habitat: { deep: 0.8 }, lw: [0.0124, 3.0], fact: 'Bluenose live in deep water, more than 200 metres down.' },
  conger: { name: 'Conger eel', reo: 'kōiro', kg: [1.5, 15], price: 8, fight: 0.6, stamina: 12, time: 'night', rarity: 0.5, habitat: { reef: 0.5, pier: 0.3, deep: 0.2 }, lw: [0.0007, 3.1], fact: 'Conger eels hide in holes in the reef by day and hunt at night.' },
  octopus: { name: 'Octopus', reo: 'wheke', kg: [0.5, 3.5], price: 14, fight: 0.4, stamina: 7, time: 'night', rarity: 0.35, habitat: { reef: 0.6, shallows: 0.2 }, lw: [0.05, 3.0], fact: 'An octopus has three hearts, blue blood and eight arms.' },
  albacore: { name: 'Albacore tuna', kg: [5, 25], price: 12, fight: 0.95, stamina: 22, time: 'dawnDusk', rarity: 0.3, habitat: { deep: 0.8 }, lw: [0.0145, 3.0], fact: 'Albacore tuna swim across whole oceans, thousands of kilometres every year.' },
  gumboot: { name: 'Old gumboot', kg: [1, 1], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.15, habitat: { shallows: 0.4, pier: 0.4, bay: 0.3, reef: 0.2, deep: 0.1 }, lw: [0.0233, 3.0], kind: 'junk', fact: 'Someone lost their gumboot! Rubbish in the sea can hurt sea creatures, so it is good to take it home.' },
  // Shore fish
  maomao: { name: 'Blue maomao', reo: 'maomao', kg: [0.3, 2], price: 18, fight: 0.4, stamina: 5, time: 'day', rarity: 0.45, habitat: { reef: 0.9, pier: 0.2 }, lw: [0.02, 2.95], fact: 'Blue maomao swim in bright blue clouds around the reef, eating tiny plankton.' },
  goatfish: { name: 'Goatfish', reo: 'ahuruhuru', kg: [0.2, 1.5], price: 18, fight: 0.3, stamina: 4, time: 'day', rarity: 0.45, habitat: { shallows: 0.5, reef: 0.6 }, lw: [0.015, 3.0], fact: 'Goatfish have two whiskers under their chin to feel for food in the sand, like a goat beard.' },
  leatherjacket: { name: 'Leatherjacket', reo: 'kōkiri', kg: [0.2, 1.2], price: 16, fight: 0.3, stamina: 4, time: 'day', rarity: 0.45, habitat: { reef: 0.8, pier: 0.4 }, lw: [0.02, 2.95], fact: 'Leatherjackets have rough skin like sandpaper and a spike on their head.' },
  porae: { name: 'Porae', kg: [0.5, 3], price: 15, fight: 0.45, stamina: 6, time: 'day', rarity: 0.35, habitat: { reef: 0.8, bay: 0.2 }, lw: [0.018, 2.98], fact: 'Porae are cousins of the red moki and use their thick lips to suck up crabs and worms.' },
  piper: { name: 'Garfish (piper)', reo: 'takeke', kg: [0.05, 0.3], price: 40, fight: 0.2, stamina: 2.5, time: 'day', rarity: 0.55, habitat: { shallows: 0.7, pier: 0.6, river: 0.4 }, lw: [0.002, 3.1], fact: 'Piper have a long pointy lower jaw and skip across the top of the water.' },
  mackerel: { name: 'Blue mackerel', reo: 'tawatawa', kg: [0.3, 1.5], price: 15, fight: 0.55, stamina: 5, time: 'dawnDusk', rarity: 0.55, habitat: { pier: 0.6, bay: 0.6 }, lw: [0.009, 3.05], fact: 'Blue mackerel swim fast in big schools and have wavy dark stripes on their backs.' },
  seaperch: { name: 'Sea perch', kg: [0.2, 1.5], price: 14, fight: 0.3, stamina: 4, time: 'night', rarity: 0.45, habitat: { reef: 0.6, deep: 0.3, wreck: 0.4 }, lw: [0.018, 3.0], fact: 'Sea perch have a big mouth and spiky fins, and they hunt at night.' },
  yellowbelly: { name: 'Yellowbelly flounder', reo: 'pātiki', kg: [0.2, 1.5], price: 20, fight: 0.25, stamina: 4, time: 'day', rarity: 0.55, habitat: { river: 1, shallows: 0.3 }, lw: [0.022, 2.95], fact: 'Yellowbelly flounder like the muddy water where rivers meet the sea.' },
  // Deep sea
  ling: { name: 'Ling', reo: 'hokarari', kg: [2, 15], price: 11, fight: 0.55, stamina: 12, time: 'any', rarity: 0.4, habitat: { deep: 0.8, wreck: 0.4 }, lw: [0.0016, 3.2], fact: 'Ling are long fish that hide in burrows on the deep sea floor.' },
  gemfish: { name: 'Gemfish', kg: [2, 12], price: 12, fight: 0.7, stamina: 12, time: 'dawnDusk', rarity: 0.35, habitat: { deep: 0.8 }, lw: [0.006, 3.1], fact: 'Gemfish shine like silver and blue jewels, which is how they got their name.' },
  ribbonfish: { name: 'Ribbonfish', kg: [1, 5], price: 12, fight: 0.4, stamina: 7, time: 'night', rarity: 0.25, habitat: { deep: 0.7, wreck: 0.3 }, lw: [0.0002, 3.3], fact: 'Ribbonfish are long, flat and silver, like a shiny ribbon in the deep.' },
  sunfish: { name: 'Sunfish', kg: [20, 60], price: 4, fight: 0.4, stamina: 18, time: 'day', rarity: 0.12, habitat: { deep: 0.8, bay: 0.1 }, lw: [0.03, 3.0], fact: 'Sunfish are the heaviest bony fish in the world and lie on their side to sunbathe.' },
  frostfish: { name: 'Frostfish', reo: 'pārā', kg: [1, 4], price: 14, fight: 0.45, stamina: 7, time: 'night', rarity: 0.25, habitat: { deep: 0.7 }, lw: [0.0003, 3.3], fact: 'Frostfish have sharp fang-like teeth and sometimes wash up on frosty beaches.' },
  roughy: { name: 'Orange roughy', kg: [1, 3.5], price: 20, fight: 0.35, stamina: 6, time: 'night', rarity: 0.15, habitat: { deep: 0.6, wreck: 0.3 }, lw: [0.03, 2.95], fact: 'Orange roughy live very deep and very slowly: some are over 100 years old!' },
  // Sharks and rays
  rig: { name: 'Rig (lemon fish)', reo: 'pioke', kg: [2, 12], price: 10, fight: 0.6, stamina: 11, time: 'any', rarity: 0.35, habitat: { bay: 0.7, shallows: 0.4 }, lw: [0.003, 3.15], fact: 'Rig are small spotty sharks with flat teeth for crunching crabs.' },
  schoolshark: { name: 'School shark', reo: 'tupere', kg: [5, 25], price: 8, fight: 0.75, stamina: 15, time: 'any', rarity: 0.25, habitat: { bay: 0.5, deep: 0.5 }, lw: [0.003, 3.15], fact: 'School sharks travel thousands of kilometres and can live for 50 years.' },
  elephantfish: { name: 'Elephant fish', reo: 'reperepe', kg: [1, 5], price: 12, fight: 0.45, stamina: 7, time: 'day', rarity: 0.3, habitat: { bay: 0.5, river: 0.5 }, lw: [0.008, 3.0], fact: 'Elephant fish use their bendy nose like a trunk to find shellfish in the sand.' },
  stingray: { name: 'Short-tail stingray', reo: 'whai', kg: [5, 40], price: 3, fight: 0.6, stamina: 14, time: 'any', rarity: 0.3, habitat: { shallows: 0.6, river: 0.5, bay: 0.3 }, lw: [0.04, 2.9], fact: 'Stingrays glide like birds and hide flat in the sand. Always shuffle your feet in shallow water!' },
  eagleray: { name: 'Eagle ray', kg: [3, 20], price: 3, fight: 0.65, stamina: 12, time: 'day', rarity: 0.25, habitat: { shallows: 0.5, bay: 0.5 }, lw: [0.03, 2.95], fact: 'Eagle rays flap their wide fins like wings and dig up shellfish with their snouts.' },
  mako: { name: 'Mako shark', reo: 'makō', kg: [30, 90], price: 4, fight: 1, stamina: 26, time: 'any', rarity: 0.06, habitat: { deep: 0.8 }, lw: [0.005, 3.1], fact: 'The mako is the fastest shark in the sea and can leap high out of the water.' },
  // Squid, eels and odd ones
  squid: { name: 'Arrow squid', reo: 'ngū', kg: [0.2, 1.2], price: 18, fight: 0.35, stamina: 4, time: 'night', rarity: 0.45, habitat: { pier: 0.6, bay: 0.5 }, lw: [0.05, 2.8], fact: 'Arrow squid squirt ink to escape and can change colour in a flash.' },
  longfin: { name: 'Longfin eel', reo: 'tuna', kg: [1, 12], price: 6, fight: 0.6, stamina: 11, time: 'night', rarity: 0.5, habitat: { river: 1 }, lw: [0.0006, 3.2], fact: 'Longfin eels live only in Aotearoa and swim all the way to the Pacific Ocean to lay their eggs.' },
  moray: { name: 'Moray eel', kg: [1, 8], price: 5, fight: 0.6, stamina: 10, time: 'night', rarity: 0.35, habitat: { wreck: 0.8, reef: 0.3 }, lw: [0.0006, 3.2], fact: 'Moray eels open and close their mouths to breathe, so they always look like they are talking.' },
  porcupine: { name: 'Porcupine fish', kg: [0.5, 3], price: 6, fight: 0.25, stamina: 4, time: 'day', rarity: 0.25, habitat: { reef: 0.4, wreck: 0.5 }, lw: [0.04, 2.9], fact: 'A porcupine fish puffs up into a spiky ball when it is scared.' },
  // Rock pools: crabs
  hermit: { name: 'Hermit crab', kg: [0.01, 0.06], price: 200, fight: 0, stamina: 1, time: 'any', rarity: 0.8, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'crab', fact: 'Hermit crabs live in old shells and move house when they grow too big.' },
  paddlecrab: { name: 'Paddle crab', reo: 'pāpaka', kg: [0.05, 0.4], price: 60, fight: 0, stamina: 1, time: 'any', rarity: 0.5, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'crab', fact: 'Paddle crabs have flat back legs like paddles, so they can swim.' },
  purplecrab: { name: 'Purple rock crab', kg: [0.03, 0.2], price: 80, fight: 0, stamina: 1, time: 'any', rarity: 0.7, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'crab', fact: 'Purple rock crabs scuttle sideways very fast and hide under rocks.' },
  hairycrab: { name: 'Hairy-handed crab', kg: [0.01, 0.05], price: 200, fight: 0, stamina: 1, time: 'any', rarity: 0.6, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'crab', fact: 'Hairy-handed crabs have fuzzy claws that help them catch food.' },
  halfcrab: { name: 'Half crab', kg: [0.005, 0.02], price: 400, fight: 0, stamina: 1, time: 'any', rarity: 0.55, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'crab', fact: 'Half crabs are tiny and flat, and they can drop a leg to get away.' },
  spidercrab: { name: 'Spider crab', kg: [0.02, 0.3], price: 70, fight: 0, stamina: 1, time: 'any', rarity: 0.35, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'crab', fact: 'Spider crabs stick seaweed on their shells to hide in plain sight.' },
  mudcrab: { name: 'Mud crab', kg: [0.02, 0.1], price: 120, fight: 0, stamina: 1, time: 'any', rarity: 0.5, habitat: { pool: 0.8 }, lw: [0.4, 3.0], kind: 'crab', fact: 'Mud crabs dig burrows in the mud and come out to eat when the tide is low.' },
  redcrab: { name: 'Red rock crab', kg: [0.05, 0.3], price: 150, fight: 0, stamina: 1, time: 'night', rarity: 0.12, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'crab', fact: 'Red rock crabs are rare in Aotearoa and come out at night.' },
  pumpkincrab: { name: 'Pumpkin crab', kg: [0.05, 0.2], price: 150, fight: 0, stamina: 1, time: 'any', rarity: 0.4, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'crab', season: 'spooky', fact: 'This orange crab only turns up in late October. Spooky!' },
  // Rock pools: critters
  starfish: { name: 'Starfish', reo: 'pātangaroa', kg: [0.02, 0.3], price: 60, fight: 0, stamina: 1, time: 'any', rarity: 0.7, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'critter', fact: 'A starfish can grow a new arm if it loses one.' },
  cushionstar: { name: 'Cushion star', kg: [0.01, 0.05], price: 200, fight: 0, stamina: 1, time: 'any', rarity: 0.6, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'critter', fact: 'Cushion stars are small, puffy starfish with very short arms.' },
  kina: { name: 'Kina', kg: [0.05, 0.4], price: 50, fight: 0, stamina: 1, time: 'any', rarity: 0.55, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'critter', fact: 'Kina are sea urchins covered in spines, and they walk on tiny tube feet.' },
  paua: { name: 'Pāua', kg: [0.05, 0.4], price: 80, fight: 0, stamina: 1, time: 'any', rarity: 0.35, habitat: { pool: 1 }, lw: [0.4, 3.0], kind: 'critter', fact: 'Pāua shells shine blue, green and purple inside.' },
  catseye: { name: 'Cat’s eye snail', reo: 'pūpū', kg: [0.01, 0.04], price: 250, fight: 0, stamina: 1, time: 'any', rarity: 0.7, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'critter', fact: 'A cat’s eye snail closes its shell with a round door that looks like an eye.' },
  anemone: { name: 'Sea anemone', kg: [0.01, 0.1], price: 120, fight: 0, stamina: 1, time: 'any', rarity: 0.6, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'critter', fact: 'Sea anemones look like flowers but are animals with stinging arms.' },
  seaslug: { name: 'Sea slug', kg: [0.005, 0.03], price: 400, fight: 0, stamina: 1, time: 'any', rarity: 0.3, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'critter', fact: 'Sea slugs can be bright pink, orange or blue to warn fish that they taste yucky.' },
  seahorse: { name: 'Seahorse', kg: [0.005, 0.02], price: 500, fight: 0, stamina: 1, time: 'any', rarity: 0.15, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'critter', fact: 'With seahorses, the dads carry the babies in a pouch.' },
  babyoctopus: { name: 'Baby octopus', reo: 'wheke', kg: [0.02, 0.1], price: 150, fight: 0, stamina: 1, time: 'night', rarity: 0.25, habitat: { pool: 1 }, lw: [0.3, 3.0], kind: 'critter', fact: 'A baby octopus can squeeze through any gap bigger than its beak.' },
  // Funny junk
  duck: { name: 'Rubber duck', kg: [0.05, 0.05], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.05, habitat: { shallows: 0.4, pier: 0.4, river: 0.5, bay: 0.2 }, lw: [0.03, 3.0], kind: 'junk', fact: 'In 1992, thousands of bath toys fell off a ship and floated all around the world.' },
  jandal: { name: 'Lost jandal', kg: [0.2, 0.2], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.06, habitat: { shallows: 0.5, pier: 0.4, river: 0.3 }, lw: [0.03, 3.0], kind: 'junk', fact: 'Jandals are a Kiwi summer favourite, but this one lost its partner.' },
  piratehat: { name: 'Pirate hat', kg: [0.3, 0.3], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.04, habitat: { wreck: 0.8, deep: 0.2, bay: 0.2 }, lw: [0.03, 3.0], kind: 'junk', fact: 'Arr! Maybe it came from the old shipwreck.' },
  teddy: { name: 'Soggy teddy', kg: [0.4, 0.4], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.04, habitat: { shallows: 0.3, pier: 0.4, river: 0.3 }, lw: [0.03, 3.0], kind: 'junk', fact: 'This teddy needs a wash and a cuddle.' },
  toyboat: { name: 'Toy boat', kg: [0.3, 0.3], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.04, habitat: { shallows: 0.4, pier: 0.3, bay: 0.2 }, lw: [0.03, 3.0], kind: 'junk', fact: 'A little boat that sailed too far from home.' },
  teapot: { name: 'Teapot', kg: [0.8, 0.8], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.03, habitat: { wreck: 0.6, bay: 0.2, pier: 0.2 }, lw: [0.03, 3.0], kind: 'junk', fact: 'Who has been having tea parties under the sea?' },
  undies: { name: 'Undies', kg: [0.1, 0.1], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.04, habitat: { shallows: 0.4, pier: 0.3, river: 0.3 }, lw: [0.03, 3.0], kind: 'junk', fact: 'Someone went home from the beach a bit cold!' },
  // Trash
  plasticbottle: { name: 'Plastic bottle', kg: [0.05, 0.05], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.12, habitat: { shallows: 0.4, pier: 0.5, bay: 0.3, river: 0.4 }, lw: [0.03, 3.0], kind: 'trash', fact: 'A plastic bottle can take 450 years to break down in the sea.' },
  can: { name: 'Fizzy can', kg: [0.02, 0.02], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.1, habitat: { shallows: 0.3, pier: 0.5, river: 0.3 }, lw: [0.03, 3.0], kind: 'trash', fact: 'Cans can be recycled again and again into new cans.' },
  chippacket: { name: 'Chip packet', kg: [0.01, 0.01], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.1, habitat: { shallows: 0.4, pier: 0.4, river: 0.3 }, lw: [0.03, 3.0], kind: 'trash', fact: 'Turtles can mistake floating packets for jellyfish, so pick up your rubbish.' },
  tyre: { name: 'Old tyre', kg: [8, 8], price: 0, fight: 0.15, stamina: 2.5, time: 'any', rarity: 0.05, habitat: { pier: 0.3, bay: 0.3, wreck: 0.3 }, lw: [0.03, 3.0], kind: 'trash', fact: 'Old tyres can be recycled into playground matting.' },
  oldnet: { name: 'Tangled net', kg: [1.5, 1.5], price: 0, fight: 0.1, stamina: 2, time: 'any', rarity: 0.06, habitat: { bay: 0.3, deep: 0.3, wreck: 0.4 }, lw: [0.03, 3.0], kind: 'trash', fact: 'Lost fishing nets are called ghost nets, and they can trap sea animals. Good job getting it out!' },
  // Specials
  bottle: { name: 'Message in a bottle', kg: [0.5, 0.5], price: 0, fight: 0.05, stamina: 1.5, time: 'any', rarity: 0.06, habitat: { shallows: 0.4, pier: 0.3, bay: 0.4, river: 0.2, deep: 0.3, wreck: 0.3 }, lw: [0.03, 3.0], kind: 'special', fact: 'People have found messages in bottles that floated for over 100 years.' },
  chest: { name: 'Treasure chest', kg: [5, 5], price: 0, fight: 0.2, stamina: 3, time: 'any', rarity: 0, habitat: { bay: 1, deep: 1, wreck: 1, river: 1, shallows: 1, pier: 1, reef: 1 }, lw: [0.03, 3.0], kind: 'special', forced: true, fact: 'You followed the map pieces and found the treasure!' },
  mermaid: { name: 'Marina the mermaid', kg: [0, 0], price: 0, fight: 0, stamina: 1, time: 'any', rarity: 0.015, habitat: { bay: 0.6, deep: 0.8, wreck: 0.6 }, lw: [0.03, 3.0], kind: 'special', fact: 'Marina looks after the bay. She gives a pearl to fishers who answer her riddle.' },
  // Legends (only on their bait; the clue board says where and when)
  goldie: { name: 'Old Goldie', reo: 'tāmure', kg: [10, 16], price: 30, fight: 0.8, stamina: 20, time: 'dawnDusk', rarity: 0.05, habitat: { bay: 1 }, lw: [0.0173, 2.98], kind: 'legend', bait: 'pilchard', fact: 'Old Goldie is a golden snapper older than your grandparents. Fishers have told stories about her for years.' },
  ghosteel: { name: 'Ghost Eel', reo: 'tuna', kg: [8, 14], price: 20, fight: 0.8, stamina: 20, time: 'night', rarity: 0.05, habitat: { river: 1 }, lw: [0.0006, 3.2], kind: 'legend', bait: 'glow', fact: 'The Ghost Eel is a pale, glowing eel that comes up the river on foggy nights.' },
  moonfish: { name: 'Moonfish', kg: [20, 45], price: 12, fight: 0.85, stamina: 22, time: 'night', rarity: 0.05, habitat: { deep: 1 }, lw: [0.03, 2.95], kind: 'legend', bait: 'squid', fact: 'The moonfish, or opah, is round like the moon and keeps its body warm like we do.' },
  kingkahawai: { name: 'King Kahawai', kg: [6, 9], price: 30, fight: 0.95, stamina: 20, time: 'dawnDusk', rarity: 0.05, habitat: { river: 1 }, lw: [0.0095, 3.05], kind: 'legend', bait: 'spinner', fact: 'King Kahawai leaps higher than any fish in the bay and shakes off most hooks.' },
  bertha: { name: 'Big Bertha', reo: 'hāpuku', kg: [45, 70], price: 10, fight: 1, stamina: 28, time: 'any', rarity: 0.05, habitat: { wreck: 1 }, lw: [0.0122, 3.0], kind: 'legend', bait: 'squid', fact: 'Big Bertha is a giant hāpuku who lives inside the old shipwreck.' },
};

export const FISH_IDS = Object.keys(FISH) as FishId[];

export type Medal = 'bronze' | 'silver' | 'gold';

/** How far up its weight range a catch is, 0 to 1 (a fixed-size catch counts 0). */
export function sizeShare(id: FishId, grams: number): number {
  const [lo, hi] = FISH[id].kg;
  if (hi <= lo) return 0;
  return Math.max(0, Math.min(1, (grams / 1000 - lo) / (hi - lo)));
}

/** Coins at the fish stand: price per kg, a bit more for trophy-sized ones (Tidewater's fishValue). At least 1, except the gumboot. */
export function fishCoins(id: FishId, grams: number): number {
  const f = FISH[id];
  if (f.price <= 0) return 0;
  const t = sizeShare(id, grams);
  return Math.max(1, Math.round(f.price * (grams / 1000) * (1 + (0.25 * Math.max(0, t - 0.7)) / 0.3)));
}

/** Total length in cm from the length-weight relation. For drawing the catch card only (uses Math.pow). */
export function fishLengthCm(id: FishId, grams: number): number {
  const [a, b] = FISH[id].lw;
  return Math.round(Math.pow(Math.max(grams, 1) / a, 1 / b));
}

/** Bronze for any size, silver half way up its range, gold 85% up. */
export function sizeMedal(id: FishId, grams: number): Medal {
  const t = sizeShare(id, grams);
  return t >= 0.85 ? 'gold' : t >= 0.5 ? 'silver' : 'bronze';
}

/** A hāpuku or a kingfish at 85% of its top weight. */
export function isGiant(id: FishId, grams: number): boolean {
  return (id === 'hapuku' || id === 'kingfish') && sizeShare(id, grams) >= 0.85;
}

/** What sort of catch it is ('fish' when not set). */
export const kindOf = (id: FishId): CatchKind => FISH[id].kind ?? 'fish';
/** Scooped from the Rock Pools (crabs and critters), not reeled in. */
export const isPoolCatch = (id: FishId): boolean => kindOf(id) === 'crab' || kindOf(id) === 'critter';
/** The ones that swim: fish and legends (size medals, monsters, albinos). */
export const isFishy = (id: FishId): boolean => kindOf(id) === 'fish' || kindOf(id) === 'legend';
/** The 22 kinds of the first Reel Bay: the Master Angler trophy is still "all 22". */
export const FIRST_FISH: FishId[] = FISH_IDS.slice(0, 22);
/** Coins for each bit of trash taken to the recycling bin. */
export const RECYCLE_COINS = 5;
