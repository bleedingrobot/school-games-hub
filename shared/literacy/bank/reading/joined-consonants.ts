import type { BankSkill } from '../bank';

/** RS.Y1.WRD.DEC.P1: Longer one-beat words */
export const JOINED_CONSONANTS: BankSkill = {
  id: 'joined-consonants',
  help: { title: 'Sound it out', steps: ['Look for letters that team up, like “sh” or “ee”.', 'Say each sound.', 'Push the sounds together.'] },
  types: [
    { id: 'start-two', ask: 'Which picture is it?', silent: true, tip: 'Say both sounds at the start of the last word.', lines: [
      'I can see a frog.|[a frog]|[a flag]|[a fox]',
      'I can see a crab.|[a crab]|[a cap]|[a crown]',
      'I can see a drum.|[a drum]|[a duck]|[a truck]',
      'I can see a snail.|[a snail]|[a sled]|[a snake]',
      'I can see a plant.|[a plant]|[a pan]|[a peg]',
    ], whys: [
      'Frog starts “fr”. Flag starts with “fl”.',
      'Crab starts “cr” and ends with “b”.',
      'Drum starts “dr” and ends with “m”.',
      'Snail starts “sn”, then has “ai”.',
      'Plant starts “pl” and ends with “nt”.',
    ] },
    { id: 'end-two', ask: 'Which picture is it?', silent: true, tip: 'Say both sounds at the end of the last word.', lines: [
      'I can see a tent.|[a tent]|[a tin]|[a nest]',
      'I can see a nest.|[a nest]|[a net]|[a tent]',
      'I can see a lamp.|[a lamp]|[a lid]|[a map]',
      'I can see a plant.|[a plant]|[a pan]|[a lamp]',
      'I can see a hand.|[a hand]|[a hat]|[a hen]',
    ], whys: [
      'Tent ends with “n” and “t” together.',
      'Nest ends with “s” and “t” together.',
      'Lamp ends with “m” and “p” together.',
      'Plant ends with “n” and “t” together.',
      'Hand ends with “n” and “d” together.',
    ] },
    { id: 'sh-ch-ck', ask: 'Which picture is it?', silent: true, tip: 'Two letters make one sound: “sh”, “ch”, “ck”.', lines: [
      'I can see a ship.|[a ship]|[a chick]|[a hut]',
      'I can see a fish.|[a fish]|[a fan]|[a flag]',
      'I can see a duck.|[a duck]|[a dog]|[a truck]',
      'I can see a shell.|[a shell]|[a bed]|[a sheep]',
      'I can see a chick.|[a chick]|[a ship]|[a duck]',
    ], whys: [
      'Ship starts with “sh”. Chick starts with “ch”.',
      'Fish ends with the “sh” team.',
      'Duck starts with “d” and ends with “ck”.',
      'Shell starts with “sh” and ends with “ll”.',
      'Chick starts with “ch” and ends with “ck”.',
    ] },
    { id: 'team-vowels', ask: 'Which picture is it?', silent: true, tip: 'Two vowels together make one sound.', lines: [
      'I can see a train.|[a train]|[a tree]|[a tent]',
      'I can see a boat.|[a boat]|[a goat]|[a bat]',
      'I can see a sheep.|[a sheep]|[a ship]|[a sled]',
      'I can see a snail.|[a snail]|[a snake]|[a train]',
      'I can see a tree.|[a tree]|[a train]|[a star]',
    ], whys: [
      'Train has “ai”. Tree has “ee”.',
      'Boat has “oa” and starts with “b”.',
      'Sheep has “ee”. Ship has just “i”.',
      'Snail starts “sn” and has the “ai” team.',
      'Tree has “ee”. Train has “ai”.',
    ] },
    { id: 'who', ask: 'Which picture is it?', silent: true, tip: 'Who is it? Look for the animal in the sentence.', lines: [
      'The frog is on the log.|[a frog on a log]|[a dog on a log]|[a snail on a log]',
      'The crab is on the rock.|[a crab on a rock]|[a goat on a rock]|[a snake on a rock]',
      'The duck is in the boat.|[a duck in a boat]|[a sheep in a boat]|[a goat in a boat]',
      'The chick is in the nest.|[a chick in a nest]|[a frog in a nest]|[a duck in a nest]',
      'The goat is on the truck.|[a goat on a truck]|[a sheep on a truck]|[a swan on a truck]',
    ], whys: [
      'The word is frog. It starts “fr”.',
      'The word is crab. It starts “cr”.',
      'The word is duck. It ends “ck”.',
      'The word is chick. It starts “ch”.',
      'The word is goat. It has “oa”.',
    ] },
    { id: 'where', ask: 'Which picture is it?', silent: true, tip: 'Where is it? Look at the last word.', lines: [
      'The snail is on the rock.|[a snail on a rock]|[a snail on a stool]|[a snail on a drum]',
      'The duck is on the sled.|[a duck on a sled]|[a duck on a ship]|[a duck on a bench]',
      'The frog is on the drum.|[a frog on a drum]|[a frog on a truck]|[a frog on a tent]',
      'The sheep is on the bench.|[a sheep on a bench]|[a sheep on a bed]|[a sheep on a sled]',
      'The snake is in the nest.|[a snake in a nest]|[a snake in a boat]|[a snake in a box]',
    ], whys: [
      'The last word is rock.',
      'The last word is sled.',
      'The last word is drum.',
      'The last word is bench.',
      'The last word is nest.',
    ] },
    { id: 'next-to', ask: 'Which picture is it?', silent: true, tip: 'Read to the end. Find the picture with both.', lines: [
      'The crab is next to the boat.|[a crab next to a boat]|[a sheep next to a boat]|[a crab next to a tent]',
      'The broom is next to the plant.|[a broom next to a plant]|[a spoon next to a plant]|[a broom next to a clock]',
      'The snail is next to the shell.|[a snail next to a shell]|[a crab next to a shell]|[a snail next to a rock]',
      'The sheep is next to the tree.|[a sheep next to a tree]|[a goat next to a tree]|[a sheep next to a train]',
      'The fish is next to the ship.|[a fish next to a ship]|[a frog next to a ship]|[a fish next to a drum]',
    ], whys: [
      'The sentence names a crab and a boat.',
      'The sentence names a broom and a plant.',
      'The sentence names a snail and a shell.',
      'The sentence names a sheep and a tree.',
      'The sentence names a fish and a ship.',
    ] },
    { id: 'and', ask: 'Which picture is it?', silent: true, tip: 'There are two of them. Find both.', lines: [
      'The frog and the crab are on the rock.|[a frog and a crab on a rock]|[a frog and a snail on a rock]|[a crab and a snail on a rock]',
      'The duck and the chick are on the bench.|[a duck and a chick on a bench]|[a duck and a swan on a bench]|[a chick and a swan on a bench]',
      'The goat and the sheep are on the sled.|[a goat and a sheep on a sled]|[a goat and a snake on a sled]|[a sheep and a snake on a sled]',
      'The snail and the snake are on the log.|[a snail and a snake on a log]|[a snail and a frog on a log]|[a snake and a frog on a log]',
      'The chick and the crab are on the drum.|[a chick and a crab on a drum]|[a chick and a duck on a drum]|[a crab and a duck on a drum]',
    ], whys: [
      'The sentence names a frog and a crab.',
      'The sentence names a duck and a chick.',
      'The sentence names a goat and a sheep.',
      'The sentence names a snail and a snake.',
      'The sentence names a chick and a crab.',
    ] },
  ],
};
