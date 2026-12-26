import type { BankSkill } from '../bank';

/** RS.Y8.CMP.STR.P2: Clues across two texts */
export const ACROSS_TEXTS_Y8: BankSkill = {
  id: 'across-texts-y8',
  help: { title: 'Joining clues', steps: ['Read both texts, then ask what each one leaves out.', 'Find a detail in one that explains something in the other.', 'Say what you now know that neither text says.'] },
  texts: {
    pie: 'Text A: Message from Mum to Kahu: Tonight’s pie is on the bench. Please put it in the fridge before you go to training! ¶ Text B: Message from Kahu to Mum: Just got home. Um, why is the pie dish on the floor? And why won’t Smudge touch her cat biscuits?',
    weeds: 'Text A: Notice on a gate: To whoever keeps weeding my garden at night: thank you! My back is too sore to do it now. Please take this bag of plums. Mr Ito ¶ Text B: Nan, on the phone: Wiki is so sleepy at breakfast, and there’s mud on her good jeans. She just smiles when I ask. And plums! Where does the girl keep getting plums?',
    race: 'Text A: School news: Isla won the cross-country after Grace, who was leading, stopped near the finish. Grace came in ninth. ¶ Text B: Card: Dear Grace, My ankle is much better. Mum says you half carried me to the first-aid tent. I’m sorry about your medal. You can walk my dog any time you like. From Ben, Year 4',
    hut: 'Text A: Hut book, 3 July: Snow up to the door. I used the last of the dry firewood, sorry. I’ll carry some more up as soon as I can. Ravi ¶ Text B: Hut book, 9 July: Arrived soaked and freezing, and found a full woodbox and a bar of chocolate on top! Whoever you are, thank you. The Moe family',
    violin: 'Text A: Note in the lift: Would the person in Flat 5 kindly stop that noise? It sounds like a cat in a bucket. Mrs Orr, Flat 6 ¶ Text B: Note in the lift, one year later: Concert in the courtyard, Sunday at 3. Violin: Dev, Flat 5. Cakes: Mrs Orr, Flat 6, who has already saved herself a seat in the front row.',
    theo: 'Text A: Message from Theo to Finn: The new school’s great! Loads of friends. Can’t call you on Friday, I’ve got a big party. ¶ Text B: Theo’s diary, Friday: Ate lunch in the library again. The librarian saves me a chair now. Stayed in tonight. Finn sent a message: “Have fun at the party!” He’s so pleased for me that I nearly told him.',
    birds: 'Text A: Trapping log, Fern Valley: March: 14 rats, 3 stoats. April: 6 rats, 1 stoat. May: 1 rat. Same traps, same places. ¶ Text B: Letter to the valley news, spring: I have to shut my window now if I want to sleep past dawn. The racket from those trees! Bellbirds, the first I’ve heard here since I was a girl. I’m not complaining.',
    koro: 'Text A: Koro’s calendar: Tuesday, 6 pm: class. Thursday, 6 pm: class again. Do NOT tell the kids. ¶ Text B: Message from Hine: Koro stood up at my prizegiving and gave a whole speech in te reo Māori! He always told us he’d never had the chance to learn it. Mum was in tears. When did he do that?',
  },
  types: [
    { id: 'what-really-happened', ask: '', tip: 'Join one clue from each text.', lines: [
      'pie: What most likely happened to the pie?|The cat ate it|Kahu took it to training|Mum put it in the fridge',
      'weeds: Who is weeding Mr Ito’s garden?|Wiki|Nan|Mr Ito',
      'race: Why did Grace stop near the finish?|to help Ben|to rest a sore ankle|to look after a dog',
      'birds: Why has the valley become noisier?|Birds have come back|Rats are in the trees|The traps clang at dawn',
      'koro: What were Koro’s classes most likely for?|learning te reo Māori|learning to use a calendar|teaching at Hine’s school',
    ] },
    { id: 'clue-that-links', ask: '', tip: 'Look for something that turns up, or makes sense, in both texts.', lines: [
      'pie: Which clue in Text B points to Smudge?|She won’t touch her biscuits|Kahu has just got home|Kahu sends Mum a message',
      'weeds: Which clue in Text B links Wiki to the gate in Text A?|the plums|the breakfast|her smile',
      'hut: Which clue in Text A tells you who filled the woodbox?|a promise to bring more|the snow at the door|the date of the visit',
      'theo: Which words in Text B show that Text A is untrue?|Stayed in tonight|Finn sent a message|so pleased for me',
      'birds: Which clue in Text A best explains the birds in Text B?|The catch kept shrinking|More traps were put out|Stoats outnumbered the rats',
    ] },
    { id: 'how-they-feel', ask: '', tip: 'People don’t always name their feelings. Use both texts.', lines: [
      'race: How does Ben feel when he writes to Grace?|thankful, and a bit guilty|cross that she didn’t win|jealous of Isla’s medal',
      'hut: How does the Moe family most likely feel on seeing the woodbox?|relieved|guilty|let down',
      'violin: How have Mrs Orr’s feelings about the music changed?|from annoyed to keen|from friendly to cross|from bored to jealous',
      'theo: How does Theo really feel at the new school?|lonely|popular|angry with Finn',
      'koro: Why was Mum most likely in tears?|She was proud and moved|She was cross with Koro|She missed the prizegiving',
    ] },
    { id: 'who-knows-what', ask: '', tip: 'Ask which text each person has not seen.', lines: [
      'weeds: What does Nan not know?|where Wiki goes at night|that Wiki seems tired|that Wiki’s jeans are muddy',
      'race: What does the school news leave out?|why Grace stopped|where Grace finished|who won the race',
      'hut: What does the Moe family not know?|that Ravi brought the wood|that there was chocolate|that the hut was stocked',
      'theo: What does Finn believe?|that Theo is doing well|that Theo misses him|that Theo eats lunch alone',
      'koro: What do we know that Hine doesn’t?|Koro has been to classes|Koro can give a speech|Mum was in tears',
    ] },
    { id: 'what-they-are-like', ask: '', tip: 'Judge people by what they do in both texts.', lines: [
      'violin: What do the two notes suggest about Dev?|Dev kept on practising|Dev moved to a new flat|Dev gave up the violin',
      'pie: What do the two messages suggest about Kahu?|Kahu can be forgetful|Kahu is a fussy eater|Kahu dislikes the cat',
      'weeds: What sort of person does Wiki seem to be?|kind, but quiet about it|lazy, and proud of it|greedy, but sorry for it',
      'race: What do the two texts together show about Grace?|She puts people first|She gives up easily|She cares most about winning',
      'birds: How does the letter writer really feel about the noise?|delighted|furious|frightened',
    ] },
    { id: 'between-the-texts', ask: '', tip: 'Ask what must have happened in the gap.', lines: [
      'violin: What probably happened in the year between the notes?|The neighbours got closer|Mrs Orr learned the violin|Flat 5 was left empty',
      'pie: What did Kahu do between the two messages?|went to training|fed the pie to Smudge|put the pie in the fridge',
      'hut: What most likely happened between 3 July and 9 July?|Ravi came back with wood|The Moe family cut some wood|The snow buried the hut',
      'birds: When was the letter written?|after the traps had worked|before any traps were set|when the rats were at a peak',
      'theo: Which text was written later, and how do you know?|B: the party night has come|A: it says Friday is coming|A: it mentions new friends',
    ] },
    { id: 'idea-in-both', ask: '', tip: 'Ask what the two texts say when you put them side by side.', lines: [
      'violin: Which idea do the two notes show together?|Opinions can change|Noise always ruins a home|Music is best kept private',
      'race: Which idea do the two texts show together?|Kindness may cost a prize|Winners never stop to help|Pets make the best friends',
      'weeds: Which idea do the two texts show together?|Good deeds can be secret|Sleep matters more than work|Helpers should ask to be paid',
      'hut: Which idea do the two texts show together?|Kind acts can help strangers|Huts should be kept locked up|Careless people spoil huts',
      'koro: Which idea do the two texts show together?|Learning has no age limit|Speeches should be kept short|Secrets always hurt a family',
    ] },
    { id: 'what-comes-next', ask: '', tip: 'Use what you worked out to look ahead.', lines: [
      'violin: If Dev plays again next year, what will Mrs Orr most likely do?|come and listen|complain in the lift|ask Dev to move out',
      'pie: What will Mum most likely work out from Text B?|Kahu forgot the fridge|Kahu missed training|Smudge is off her food',
      'birds: If the trapping stopped, what might the letter writer notice in time?|quieter mornings|louder mornings|fewer rats',
      'theo: What could Theo do that would most help Finn understand?|show him the diary|tell him about the party|send him more jokes',
      'koro: What would answer Hine’s last question?|Koro’s calendar|the prizegiving programme|a copy of the speech',
    ] },
  ],
};
