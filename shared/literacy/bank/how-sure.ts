import type { BankSkill } from './bank';

/** NZC English 2026 p. 76: How sure is that? */
export const HOW_SURE: BankSkill = {
  id: 'how-sure',
  help: { title: 'Weigh the claim', steps: ['Words like might, likely and certainly show how sure someone is.', 'A good source was there, checked it or has the job of knowing.', 'More evidence makes a stronger argument.'] },
  types: [
    { id: 'likelihood-word', ask: '', tip: 'Think of a scale from impossible to certain. Where does it sit?', lines: [
      'Which word means it will probably happen?|likely|impossible|unlikely',
      'Which word means it will probably not happen?|unlikely|certain|probable',
      'Which word means there is no doubt at all?|certain|possible|likely',
      'Which word means it cannot happen?|impossible|doubtful|unlikely',
      'Which word means it may or may not happen?|possible|certain|impossible',
    ] },
    { id: 'less-reliable', ask: '', quiet: true, tip: 'Ask who has checked, and whose job it is to know.', lines: [
      'Which source is least reliable for a bus time?|a friend’s guess|the sign at the stop|the bus company',
      'Which source is least reliable for a tide time?|a memory of last month|today’s tide table|the harbour notice',
      'Which source is least reliable for a school trip date?|a rumour at lunch|the signed notice|the school calendar',
      'Which source is most reliable for a plant’s name?|a botanist who checked it|a guess from the car|an unsigned comment',
      'Which source is most reliable for what happened at a game?|the referee’s written report|a fan who left at half time|someone who heard about it',
    ] },
    { id: 'surest', ask: '', quiet: true, tip: 'Compare the small words that show how certain each speaker is.', lines: [
      'Which claim is the most certain?|It will certainly rain.|It may well rain.|It could possibly rain.',
      'Which claim is the most certain?|This is definitely a kea.|This is probably a kea.|This might be a kea.',
      'Which claim is the most cautious?|The track might be closed.|The track is closed.|The track must be closed.',
      'Which claim is the most cautious?|This could perhaps help.|This will help.|This should surely help.',
      'Which one says it is likely, but not certain?|We will probably win.|We are sure to win.|We could never win.',
    ] },
    { id: 'stronger-argument', ask: 'Which argument is strongest?', quiet: true, tip: 'Look for a reason that can be checked and links to the point.', lines: [
      'We need a new bike rack.|“Ten bikes miss out daily.”|“New racks are just nicer.”|“I think we really should.”',
      'The library should open at lunch.|“60 pupils asked to use it.”|“Libraries are good things.”|“My friend wants it a lot.”',
      'We should plant trees by the court.|“We found no shade at noon.”|“Everybody just loves trees.”|“It would be so cool.”',
      'The crossing needs a warden.|“We logged five near misses.”|“Roads can be scary places.”|“Other schools may have one.”',
      'The class should compost scraps.|“We binned 4 kg of peels.”|“Compost is a fun word.”|“Everyone should just do it.”',
    ] },
    { id: 'how-convincing', ask: 'Which fits best?', tip: 'Weigh how much evidence there is, and how good it is.', lines: [
      'Only one person saw it, so the story is __ convincing.|less|more|fully',
      'Three separate tests agree, so the result is __ reliable.|more|less|barely',
      'The writer gives no facts, so the argument is __.|weak|strong|proven',
      'The clouds are thick and dark, so rain is __.|likely|unlikely|impossible',
      'The page has no author or date, so treat it as __ reliable.|less|more|highly',
    ] },
    { id: 'match-evidence', ask: 'How sure should you be?', tip: 'Strong evidence is not the same as proof.', lines: [
      'It has rained on 18 of the last 20 days. Rain tomorrow is|likely|certain|unlikely',
      'A bag holds only red marbles. Pulling out a blue one is|impossible|likely|certain',
      'The bus has been late once all year. It being late today is|unlikely|likely|impossible',
      'Every marble in a bag is green. Pulling out a green one is|certain|unlikely|doubtful',
      'A fair coin is tossed once. Getting heads is|as likely as not|very likely|very unlikely',
    ] },
    { id: 'goes-too-far', ask: 'Which claim goes further than the evidence?', quiet: true, tip: 'Watch for words that promise more than the facts can show.', lines: [
      'In our class of 30, 21 like netball.|Everyone in NZ loves netball.|Most of our class likes it.|Some of us may not like it.',
      'Two seedlings in the sun grew taller than two in shade.|Sun makes all plants tall.|Sun may have helped these.|More tests would tell us more.',
      'A reading app was tried by five pupils for a week.|It will help every reader.|It might suit some readers.|A longer trial is needed.',
      'The stall sold out on one hot Saturday.|It will always sell out.|It sold well that day.|Heat may have helped sales.',
      'Three of my friends walk to school.|No one here ever takes a bus.|Some pupils here walk.|I know three who walk.',
    ] },
    { id: 'more-convincing', ask: 'What would make it more convincing?', quiet: true, tip: 'Add evidence that is wider, checked or counted.', lines: [
      '“Our pupils want a water fountain. I asked my friend.”|survey pupils in every year|ask the same friend again|say it in a louder voice',
      '“This cleaner works best. The advert says so.”|test it against other cleaners|read the advert twice|pick the brightest bottle',
      '“The birds are back. I saw one tūī.”|count birds over many weeks|draw the tūī you saw|say tūī are lovely birds',
      '“Our paper bridge is the strongest. It looks solid.”|load each bridge with weights|paint the bridge grey|ask its builder if it is',
      '“The new path is quicker. It felt quick.”|time both routes several times|walk the new path slowly|choose the prettier route',
    ] },
  ],
};
