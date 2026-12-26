import type { BankSkill } from './bank';

/** NZC English 2026 p. 76: How sure is that? */
export const HOW_SURE: BankSkill = {
  id: 'how-sure',
  help: { title: 'Weigh the claim', steps: ['Words like might, likely and certainly show how sure someone is.', 'A good source was there, checked it or has the job of knowing.', 'More evidence makes a stronger argument.'] },
  types: [
    { id: 'likelihood-word', ask: '', tip: '“Un” or “im” at the start often means not. Ask how big the chance is.', lines: [
      'Which word means it will probably happen?|likely|impossible|unlikely',
      'Which word means it will probably not happen?|unlikely|certain|probable',
      'Which word means there is no doubt at all?|certain|possible|likely',
      'Which word means it cannot happen?|impossible|doubtful|unlikely',
      'Which word means it may or may not happen?|possible|certain|impossible',
    ], whys: [
      '“Likely” means there is a good chance.',
      '“Un” means not, so “unlikely” means not likely.',
      '“Certain” means completely sure.',
      '“Im” means not, so “impossible” means not possible.',
      '“Possible” means it can happen, but it might not.',
    ], clues: [
      'Dark clouds mean rain has a good chance. Which word says that?',
      '“Un” means not, so it turns a good chance around.',
      '“I am sure the sun will rise.” Which word means sure?',
      '“Im” at the start means not, as in “impolite”.',
      '“It might snow.” Which word fits something that only might happen?',
    ] },
    { id: 'less-reliable', ask: '', quiet: true, tip: 'Ask who has checked, and whose job it is to know.', lines: [
      'Which source is least reliable for a bus time?|a friend’s guess|the sign at the stop|the bus company',
      'Which source is least reliable for a tide time?|a memory of last month|today’s tide table|the harbour notice',
      'Which source is least reliable for a school trip date?|a rumour at lunch|the signed notice|the school calendar',
      'Which source is most reliable for a plant’s name?|a botanist who checked it|a guess from the car|an unsigned comment',
      'Which source is most reliable for what happened at a game?|the referee’s written report|a fan who left at half time|someone who heard about it',
    ], whys: [
      'A guess has not been checked against anything.',
      'Tide times change every day, so a memory from last month will not do.',
      'A rumour is passed around with no one checking it.',
      'A botanist’s job is to know plants, and this one checked.',
      'A referee watched the whole game and has the job of recording it.',
    ] },
    { id: 'surest', ask: '', quiet: true, tip: 'Compare the small words that show how certain each speaker is.', lines: [
      'Which claim is the most certain?|It will certainly rain.|It may well rain.|It could possibly rain.',
      'Which claim is the most certain?|This is definitely a kea.|This is probably a kea.|This might be a kea.',
      'Which claim is the most cautious?|The track might be closed.|The track is closed.|The track must be closed.',
      'Which claim is the most cautious?|This could perhaps help.|This will help.|This should surely help.',
      'Which one says it is likely, but not certain?|We will probably win.|We are sure to win.|We could never win.',
    ], whys: [
      '“Certainly” means sure. “May” and “possibly” show some doubt.',
      '“Definitely” means completely sure.',
      '“Might” leaves it open, while “is” and “must” sound sure.',
      '“Could perhaps” is very careful and makes little promise.',
      '“Probably” means a good chance, but not a sure thing.',
    ] },
    { id: 'stronger-argument', ask: 'Which argument is strongest?', quiet: true, tip: 'Look for a reason that can be checked and links to the point.', lines: [
      'We need a new bike rack.|“Ten bikes miss out daily.”|“New racks are just nicer.”|“I think we really should.”',
      'The library should open at lunch.|“60 pupils asked to use it.”|“Libraries are good things.”|“My friend wants it a lot.”',
      'We should plant trees by the court.|“We found no shade at noon.”|“Everybody just loves trees.”|“It would be so cool.”',
      'The crossing needs a warden.|“We logged five near misses.”|“Roads can be scary places.”|“Other schools may have one.”',
      'The class should compost scraps.|“We binned 4 kg of peels.”|“Compost is a fun word.”|“Everyone should just do it.”',
    ], whys: [
      'It is a count you can check, and it shows the rack is too small.',
      'A number of pupils asking shows a real need.',
      'Looking for shade is a check, and it links to why trees would help.',
      'Logged near misses are recorded evidence of danger at that crossing.',
      'A weight of peels shows how much could be composted.',
    ] },
    { id: 'how-convincing', ask: 'Which fits best?', tip: 'Weigh how much evidence there is, and how good it is.', lines: [
      'Only one person saw it, so the story is __ convincing.|less|more|fully',
      'Three separate tests agree, so the result is __ reliable.|more|less|barely',
      'The writer gives no facts, so the argument is __.|weak|strong|proven',
      'The clouds are thick and dark, so rain is __.|likely|unlikely|impossible',
      'The page has no author or date, so treat it as __ reliable.|less|more|highly',
    ], whys: [
      'One person can be mistaken, and nobody else backs it up.',
      'When separate tests agree, a mistake is much less likely.',
      'With no facts, there is little to support the argument.',
      'Thick dark clouds often bring rain, though not always.',
      'Without a name or date, you cannot check who wrote it or when.',
    ] },
    { id: 'match-evidence', ask: 'How sure should you be?', tip: 'Could it turn out another way? If it can’t, there is no doubt. If it can, ask how often.', lines: [
      'It has rained on 18 of the last 20 days. Rain tomorrow is|likely|certain|unlikely',
      'A bag holds only red marbles. Pulling out a blue one is|impossible|likely|certain',
      'The bus has been late once all year. It being late today is|unlikely|likely|impossible',
      'Every marble in a bag is green. Pulling out a green one is|certain|unlikely|doubtful',
      'A fair coin is tossed once. Getting heads is|as likely as not|very likely|very unlikely',
    ], whys: [
      'It has rained most days, but a dry day can still happen.',
      'There is no blue marble in the bag to pull out.',
      'It has almost always been on time, though it could be late again.',
      'There is only green in the bag, so nothing else can come out.',
      'A fair coin has two sides with the same chance each.',
    ] },
    { id: 'goes-too-far', ask: 'Which claim goes further than the evidence?', quiet: true, tip: 'Watch for words that promise more than the facts can show.', lines: [
      'In our class of 30, 21 like netball.|Everyone in NZ loves netball.|Most of our class likes it.|Some of us may not like it.',
      'Two seedlings in the sun grew taller than two in shade.|Sun makes all plants tall.|Sun may have helped these.|More tests would tell us more.',
      'A reading app was tried by five pupils for a week.|It will help every reader.|It might suit some readers.|A longer trial is needed.',
      'The stall sold out on one hot Saturday.|It will always sell out.|It sold well that day.|Heat may have helped sales.',
      'Three of my friends walk to school.|No one here ever takes a bus.|Some pupils here walk.|I know three who walk.',
    ], whys: [
      'One class cannot tell you about everyone in New Zealand.',
      'Four seedlings cannot show what all plants will do.',
      'Five pupils for a week cannot show it will help every reader.',
      'One hot day cannot tell you it will happen every time.',
      'Knowing about three friends says nothing about everyone else.',
    ] },
    { id: 'more-convincing', ask: 'What would make it more convincing?', quiet: true, tip: 'Add evidence that is wider, checked or counted.', lines: [
      '“Our pupils want a water fountain. I asked my friend.”|survey pupils in every year|ask the same friend again|say it in a louder voice',
      '“This cleaner works best. The advert says so.”|test it against other cleaners|read the advert twice|pick the brightest bottle',
      '“The birds are back. I saw one tūī.”|count birds over many weeks|draw the tūī you saw|say tūī are lovely birds',
      '“Our paper bridge is the strongest. It looks solid.”|load each bridge with weights|paint the bridge grey|ask its builder if it is',
      '“The new path is quicker. It felt quick.”|time both routes several times|walk the new path slowly|choose the prettier route',
    ], whys: [
      'A survey asks many pupils, not just one.',
      'A fair test shows how it does next to others.',
      'Counting over weeks shows a pattern that one bird cannot.',
      'Weights give a measured way to compare the bridges.',
      'Timing both routes more than once gives numbers to compare.',
    ] },
  ],
};
