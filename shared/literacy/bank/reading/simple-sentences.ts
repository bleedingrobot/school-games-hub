import type { BankSkill } from '../bank';

/** RS.6M.CMP.SEN.P1: Simple sentences */
export const SIMPLE_SENTENCES: BankSkill = {
  id: 'simple-sentences',
  help: { title: 'Read it all', steps: ['Read every word.', 'Who is it? Where is it?', 'Look for the picture with both.'] },
  types: [
    { id: 'in-on', ask: 'Which picture is it?', silent: true, tip: 'Is it in or on? Look at the little word.', lines: [
      'The dog is in the box.|[a dog in a box]|[a dog on a box]|[a cat in a box]',
      'The cat is on the bin.|[a cat on a bin]|[a cat in a bin]|[a hen on a bin]',
      'The rat is in the pot.|[a rat in a pot]|[a rat on a pot]|[a bug in a pot]',
      'The hen is on the tub.|[a hen on a tub]|[a hen in a tub]|[a fox on a tub]',
      'The pig is in the tub.|[a pig in a tub]|[a pig on a tub]|[a dog in a tub]',
    ], whys: [
      'It says the dog is in the box.',
      'It says the cat is on the bin.',
      'It says the rat is in the pot.',
      'It says the hen is on the tub.',
      'It says the pig is in the tub.',
    ] },
    { id: 'who', ask: 'Which picture is it?', silent: true, tip: 'Who is it? Look for the animal in the sentence.', lines: [
      'The pig is on the log.|[a pig on a log]|[a dog on a log]|[a hen on a log]',
      'The fox is on the bed.|[a fox on a bed]|[a cat on a bed]|[a pig on a bed]',
      'The bug is on the cup.|[a bug on a cup]|[a rat on a cup]|[a cub on a cup]',
      'The hen is in the box.|[a hen in a box]|[a pig in a box]|[a fox in a box]',
      'The cub is on the rug.|[a cub on a rug]|[a cat on a rug]|[a bug on a rug]',
    ], whys: [
      'It says the pig is on the log.',
      'It says the fox is on the bed.',
      'It says the bug is on the cup.',
      'It says the hen is in the box.',
      'It says the cub is on the rug.',
    ] },
    { id: 'where', ask: 'Which picture is it?', silent: true, tip: 'Where is it? Look at the last word.', lines: [
      'The cat is on the bed.|[a cat on a bed]|[a cat on a log]|[a cat on a rug]',
      'The dog is on the rug.|[a dog on a rug]|[a dog on a log]|[a dog on a bed]',
      'The rat is on the log.|[a rat on a log]|[a rat on a bun]|[a rat on a box]',
      'The fox is in the bin.|[a fox in a bin]|[a fox in a box]|[a fox in a tub]',
      'The bug is on the bun.|[a bug on a bun]|[a bug on a nut]|[a bug on a log]',
    ], whys: [
      'The last word is “bed”, so the cat is there.',
      'The last word is “rug”, so the dog is there.',
      'The last word is “log”, so the rat is there.',
      'The last word is “bin”, so the fox is there.',
      'The last word is “bun”, so the bug is there.',
    ] },
    { id: 'big', ask: 'Which picture is it?', silent: true, tip: 'Is it big or little?', lines: [
      'The big pig is on the log.|[a big pig on a log]|[a little pig on a log]|[a big dog on a log]',
      'The big bug is on the box.|[a big bug on a box]|[a little bug on a box]|[a big rat on a box]',
      'The big cat is on the rug.|[a big cat on a rug]|[a little cat on a rug]|[a big hen on a rug]',
      'The big fox is on the bed.|[a big fox on a bed]|[a little fox on a bed]|[a big cub on a bed]',
      'The big hen is on the bin.|[a big hen on a bin]|[a little hen on a bin]|[a big cat on a bin]',
    ], whys: [
      'It says the big pig is on the log.',
      'It says the big bug is on the box.',
      'It says the big cat is on the rug.',
      'It says the big fox is on the bed.',
      'It says the big hen is on the bin.',
    ] },
    { id: 'and', ask: 'Which picture is it?', silent: true, tip: 'There are two of them. Find both.', lines: [
      'The cat and the dog are on the rug.|[a cat and a dog on a rug]|[a cat and a pig on a rug]|[a dog and a pig on a rug]',
      'The hen and the fox are on the log.|[a hen and a fox on a log]|[a hen and a cat on a log]|[a fox and a cat on a log]',
      'The pig and the rat are on the bed.|[a pig and a rat on a bed]|[a pig and a dog on a bed]|[a rat and a dog on a bed]',
      'The dog and the cub are on the log.|[a dog and a cub on a log]|[a dog and a hen on a log]|[a cub and a hen on a log]',
      'The fox and the pig are on the rug.|[a fox and a pig on a rug]|[a fox and a bug on a rug]|[a pig and a bug on a rug]',
    ], whys: [
      'It says the cat and the dog. Both are there.',
      'It says the hen and the fox. Both are there.',
      'It says the pig and the rat. Both are there.',
      'It says the dog and the cub. Both are there.',
      'It says the fox and the pig. Both are there.',
    ] },
    { id: 'i-can-see', ask: 'Which picture is it?', silent: true, tip: 'Look for the one that fits every word.', lines: [
      'I can see a bug in the cup.|[a bug in a cup]|[a bug on a cup]|[a rat in a cup]',
      'I can see a cat in the bag.|[a cat in a bag]|[a dog in a bag]|[a cat in a bin]',
      'I can see a rat on the bun.|[a rat on a bun]|[a bug on a bun]|[a rat on a bus]',
      'I can see a hen on the hut.|[a hen on a hut]|[a hen on a bed]|[a pig on a hut]',
      'I can see a cub in the bin.|[a cub in a bin]|[a cub on a bin]|[a cub in a tub]',
    ], whys: [
      'It says a bug in the cup.',
      'It says a cat in the bag.',
      'It says a rat on the bun.',
      'It says a hen on the hut.',
      'It says a cub in the bin.',
    ] },
    { id: 'not', ask: 'Which picture is it?', silent: true, tip: 'Read both sentences. Where is it now?', lines: [
      'The cat is not on the bed. It is on the rug.|[a cat on a rug]|[a cat on a bed]|[a dog on a rug]',
      'The rat is not in the pan. It is in the cup.|[a rat in a cup]|[a rat in a pan]|[a bug in a cup]',
      'The pig is not in the box. It is on the box.|[a pig on a box]|[a pig in a box]|[a fox on a box]',
      'The dog is not on the log. It is in the tub.|[a dog in a tub]|[a dog on a log]|[a hen in a tub]',
      'The bug is not on the nut. It is on the hut.|[a bug on a hut]|[a bug on a nut]|[a rat on a hut]',
    ], whys: [
      'The cat is not on the bed. It is on the rug.',
      'The rat is not in the pan. It is in the cup.',
      'The pig is not in the box. It is on top.',
      'The dog is not on the log. It is in the tub.',
      'The bug is not on the nut. It is on the hut.',
    ] },
    { id: 'more', ask: 'Which picture is it?', silent: true, tip: 'Are there two or just one? Look for the “s”.', lines: [
      'The pigs are on the log.|[two pigs on a log]|[a pig on a log]|[two dogs on a log]',
      'The cats are in the box.|[two cats in a box]|[a cat in a box]|[two rats in a box]',
      'The hens are on the bed.|[two hens on a bed]|[a hen on a bed]|[two cats on a bed]',
      'The bugs are in the pan.|[two bugs in a pan]|[a bug in a pan]|[two rats in a pan]',
      'The dogs are on the rug.|[two dogs on a rug]|[a dog on a rug]|[two cats on a rug]',
    ], whys: [
      '“Pigs” ends in “s”, so it means more than one.',
      '“Cats” ends in “s”, so it means more than one.',
      '“Hens” ends in “s”, so it means more than one.',
      '“Bugs” ends in “s”, so it means more than one.',
      '“Dogs” ends in “s”, so it means more than one.',
    ] },
  ],
};
