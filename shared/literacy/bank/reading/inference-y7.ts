import type { BankSkill } from '../bank';

/** RS.Y7.CMP.STR.P2: Inferences and proof */
export const INFERENCE_Y7: BankSkill = {
  id: 'inference-y7',
  help: { title: 'Read between the lines', steps: ['Collect clues from the whole text, not one line.', 'Ask what they add up to.', 'Go back and find the words that prove it.'] },
  texts: {
    violin: 'Every Thursday, Miss Oduya opened her window at four o’clock. She told the postie that the room got stuffy. Downstairs, the boy in flat two tuned his violin. He played the same piece, with the same wrong note. ¶ One Thursday, the note was right. Above him, someone clapped, and then a window shut very quickly.',
    shop: 'Mr Chen polished the counter, although no one had leaned on it since Monday. He turned the jar so that the best lollies faced the street. Across the road, the lights of the big new store buzzed all night. ¶ “Quiet today,” said his wife. ¶ “It’ll pick up,” he said, and he polished the counter again.',
    ridge: 'Salt had eaten the paint from the letterbox, and every tree on the ridge leaned the same way. Moana tied down the lid of the woodbox, then the gate, then, laughing, her little brother’s hat. He giggled and saluted. ¶ “Inside by dark, you two,” called Dad. He was checking the ropes again. Out at sea, the sky had gone the colour of slate.',
    gorge: 'When Ana Toma was eleven, she drew a bridge on the back of a maths test. “Very pretty,” said her teacher, “but do the sums.” ¶ Ana kept the drawing. At thirty-four, she was asked to design the crossing at Pike Gorge. ¶ In the glass case by the bridge, there is no photo of Ana. There is an old test, marked four out of ten, turned over so that you can see the back.',
    frame: 'There were pale squares on the walls where the pictures had been. Kiri’s voice bounced off the floorboards. “Echo!” she yelled, and she raced through every room. ¶ Mum ran her thumb down the pencil marks on the door frame. Kiri, 4. Kiri, 5. Kiri, 6. ¶ “Come on, Mum, the truck’s waiting!” ¶ Mum took a photo of the door frame. Then she took another one.',
    chess: 'Koro lost his queen on the sixth move. “Oh dear,” he said, and he looked out of the window. Beau pounced. ¶ At dinner, Beau told everyone that he had beaten Koro twice. “Did you, now?” said Nan, and she raised her eyebrows at Koro. ¶ On the shelf behind her stood a row of small gold cups, each with a knight on top, and each with Koro’s name.',
    joe: 'They painted the old bench blue last spring. ¶ The sign says only, “For Joe, who liked to sit.” ¶ On Sundays a woman brings two cups of tea. ¶ She drinks one slowly. She talks a bit. ¶ Nobody minds. The ducks come near. ¶ And when it rains, she holds her umbrella ¶ over the empty half of the bench.',
    chips: 'Zoe: How was the audition?? ¶ Finn: Fine. ¶ Zoe: Fine good or fine bad? ¶ Finn: There were lots of really good people. ¶ Zoe: I’m coming over. I have chips. ¶ Finn: You don’t have to. ¶ Zoe: Already at your gate. ¶ Finn: What flavour?',
  },
  types: [
    { id: 'character', ask: '', tip: 'Weigh what they say against what they do.', lines: [
      'violin: What is Miss Oduya like?|kind, but shy about it|easily annoyed by noise|proud of her own playing',
      'shop: What is Mr Chen like?|He holds on to hope.|He is too busy to talk.|He is glad of the new store.',
      'gorge: What does keeping the drawing show about Ana?|She believed in her idea.|She wanted a better mark.|She was cross with herself.',
      'chess: What is Beau like after the games?|proud, and missing a clue|kind to a poor player|bored with chess',
      'chips: What is Zoe like?|a friend who acts fast|a person who gives up easily|a rival for the same part',
    ] },
    { id: 'setting', ask: '', tip: 'Gather the small details of place and ask what they have in common.', lines: [
      'violin: What sort of place do Miss Oduya and the boy live in?|a block of flats|a music school|a house on a farm',
      'shop: What do we learn about this street?|Shoppers are going elsewhere.|It is closed to traffic.|All of its shops are shut.',
      'ridge: What is this place like most of the time?|windy|sheltered|crowded',
      'frame: What are the rooms like now?|bare|full of boxes|newly painted',
      'joe: Where is the bench most likely to be?|beside a pond|inside a café|at a bus stop',
    ] },
    { id: 'theme', ask: '', tip: 'Ask what the whole text says about people, not just these people.', lines: [
      'violin: Which idea runs through the whole text?|Support can be quiet.|Hard work is rarely noticed.|Neighbours should complain.',
      'gorge: Which idea runs through the whole text?|An early dream can last.|High marks lead to success.|Fame matters more than work.',
      'chess: Which idea runs through the whole text?|Winning isn’t everything.|Old people forget the rules.|Cups make people boast.',
      'joe: Which idea runs through the whole poem?|Love goes on.|Rain can spoil a good day.|Old things need new paint.',
      'chips: Which idea runs through the whole text?|Friends hear what isn’t said.|Talent matters most of all.|Messages cause arguments.',
    ] },
    { id: 'proof-character', ask: '', tip: 'Pick the words that would win the argument for you.', lines: [
      'shop: Which words best show that Mr Chen still hopes for customers?|lollies faced the street|Quiet today|buzzed all night',
      'ridge: Which words best show that Dad is careful?|checking the ropes again|He giggled and saluted|the colour of slate',
      'gorge: Which words best show that the teacher missed what was special?|but do the sums|on the back|asked to design',
      'chess: Which words best prove that Koro is a skilled player?|a row of small gold cups|lost his queen|looked out of the window',
      'chips: Which words best show that Finn is glad of the visit after all?|What flavour?|You don’t have to|Fine',
    ] },
    { id: 'proof-setting', ask: '', tip: 'Picture the place, then find the words that put that picture there.', lines: [
      'violin: Which word best shows that the boy lives below Miss Oduya?|Downstairs|Thursday|stuffy',
      'shop: Which words best show that the shop has had no customers for days?|since Monday|all night|Across the road',
      'ridge: Which words best show that strong wind often blows here?|leaned the same way|Inside by dark|the lid of the woodbox',
      'frame: Which words best show that there is nothing left to soften the sound?|bounced off the floorboards|raced through every room|the truck’s waiting',
      'joe: Which words best show that the bench is near water?|The ducks come near|when it rains|two cups of tea',
    ] },
    { id: 'relationship', ask: '', tip: 'Notice how they speak to each other, and what they leave unsaid.', lines: [
      'ridge: How do Moana and her brother get on?|They have fun together.|They quarrel over a hat.|They hardly speak.',
      'frame: How do Mum and Kiri feel about going?|Mum finds it harder.|Kiri finds it harder.|Neither of them minds.',
      'chess: What do Nan’s raised eyebrows tell Koro?|She has guessed what he did.|She is cross about dinner.|She thinks he should practise.',
      'joe: Who was Joe, most likely?|someone the woman loved|the painter of the bench|a stranger to the woman',
      'chips: How can Zoe tell that “Fine” isn’t good news?|She knows Finn well.|She was at the audition too.|Finn told her the result.',
    ] },
    { id: 'motive', ask: '', tip: 'The reason someone gives isn’t always the real one.', lines: [
      'violin: Why does Miss Oduya really open her window?|to listen to the violin|to cool down the room|to talk to the postie',
      'gorge: Why is the old test in the glass case?|It holds her first bridge.|It shows her best marks.|It was found in the gorge.',
      'frame: Why does Mum photograph the door frame?|to keep a memory|to show that it needs paint|to help sell the pictures',
      'chess: Why did Koro most likely lose his queen so soon?|He wanted Beau to win.|He had forgotten the rules.|He was in a hurry for dinner.',
      'joe: Why does the woman hold the umbrella over the empty half?|as if Joe were still there|to keep the ducks dry|to save the new paint',
    ] },
    { id: 'whole-text', ask: '', tip: 'Put the first clue and the last clue together.', lines: [
      'shop: What is happening to Mr Chen’s shop?|It is losing business.|It is moving across the road.|It is about to be painted.',
      'ridge: What is the family getting ready for?|a storm|a boat race|a move to a new house',
      'gorge: What does the whole text suggest about the mark on the test?|It missed her real talent.|It put an end to her dream.|It was added up wrongly.',
      'frame: What is really going on?|The family is moving out.|The family is moving in.|The family is redecorating.',
      'chips: What does Finn most likely believe about the audition?|that it didn’t go well|that the part is certain|that it was unfair',
    ] },
  ],
};
