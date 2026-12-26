import type { BankSkill } from '../bank';

/** RS.Y1.CMP.TXT.P2: Words that make you feel, Year 1 */
export const FEELING_WORDS_Y1: BankSkill = {
  id: 'feeling-words-y1',
  help: { title: 'Find the feeling word', steps: ['Who is the question about?', 'Listen for what they did.', 'Which word gives the feeling?'] },
  texts: {
    gate: 'The old gate creaked. Rua whimpered. Then Koro came and stroked his hair. After the long walk, Rua flopped into a chair.',
    fox: 'Fox sneered at Hen’s old hat. Hen sniffled. Duck stomped over. “Stop that!” she said. Then she cuddled Hen.',
    camp: 'Zoe bounced on her seat. Camp at last! The driver scowled at the rain. That night, the wind moaned in the trees. Zoe yawned in her bunk.',
    crab: 'A gull snatched Crab’s shell and flew off with it. Crab wept. A huge wave came. Crab cringed. Turtle hugged him until the wave left.',
    parade: 'Ravi squealed. The parade was here! Then a big boy shoved past him. Now he couldn’t see. Ravi’s lip wobbled. “Hey!” snapped Dad.',
    cave: 'The cave was gloomy. Isla gulped and went in. Then she saw the glow-worms. She clapped her hands! Later, she trudged up the hill to bed.',
    fog: 'Fog crept over the hill. The lost lamb sobbed. Ani picked it up and rocked it in her arms. Soon the lamb was snoozing.',
    race: '“Too slow!” Hare teased. Mouse glared at him. The crowd cheered as the race began. Then a dog ran up, and Hare cowered by a log.',
    tent: 'Something scratched at the tent. Sione froze. “Go away, cat!” bellowed Dad. Then he slumped back onto his pillow.',
    team: '“You can’t play,” Max jeered. Finn moped by the fence. Kiri spoke to him softly. “Will you be on my team?” Finn leapt up!',
  },
  readTexts: true,
  types: [
    { id: 'scared', ask: '', tip: 'Think what your body does when you get a fright.', lines: [
      'gate: Which word tells you Rua was scared?|whimpered|flopped|walk',
      'crab: Which word tells you Crab was scared?|cringed|hugged|flew',
      'cave: Which word tells you Isla was scared?|gulped|clapped|saw',
      'race: Which word tells you Hare was scared?|cowered|teased|began',
      'tent: Which word tells you Sione was scared?|froze|slumped|back',
    ] },
    { id: 'sad', ask: '', tip: 'Think how a sad person looks and sounds.', lines: [
      'fox: Which word tells you Hen was sad?|sniffled|hat|cuddled',
      'crab: Which word tells you Crab was sad?|wept|came|hugged',
      'parade: Which word tells you Ravi was sad?|wobbled|squealed|parade',
      'fog: Which word tells you the lamb was sad?|sobbed|rocked|snoozing',
      'team: Which word tells you Finn was sad?|moped|leapt|spoke',
    ] },
    { id: 'cross', ask: '', tip: 'Think how a cross person looks, moves and sounds.', lines: [
      'fox: Which word tells you Duck was cross?|stomped|cuddled|said',
      'camp: Which word tells you the driver was cross?|scowled|bounced|yawned',
      'parade: Which word tells you Dad was cross?|snapped|squealed|here',
      'race: Which word tells you Mouse was cross?|glared|cheered|began',
      'tent: Which word tells you Dad was cross?|bellowed|slumped|pillow',
    ] },
    { id: 'tired', ask: '', tip: 'Think how you move after a very long day.', lines: [
      'gate: Which word tells you Rua was tired?|flopped|whimpered|stroked',
      'camp: Which word tells you Zoe was tired?|yawned|bounced|scowled',
      'cave: Which word tells you Isla was tired?|trudged|clapped|gulped',
      'fog: Which word tells you the lamb was tired?|snoozing|sobbed|picked',
      'tent: Which word tells you Dad was tired?|slumped|bellowed|scratched',
    ] },
    { id: 'excited', ask: '', tip: 'Think what you do when you can’t wait for something.', lines: [
      'camp: Which word tells you Zoe was excited?|bounced|yawned|night',
      'parade: Which word tells you Ravi was excited?|squealed|wobbled|past',
      'cave: Which word tells you Isla was excited?|clapped|trudged|gulped',
      'race: Which word shows the crowd was excited?|cheered|cowered|glared',
      'team: Which word tells you Finn was excited?|leapt|moped|softly',
    ] },
    { id: 'spooky', ask: '', tip: 'Which word would you say in a spooky voice?', lines: [
      'gate: Which word makes the gate sound spooky?|creaked|stroked|long',
      'camp: Which word makes the wind sound spooky?|moaned|bounced|seat',
      'cave: Which word makes the cave sound spooky?|gloomy|clapped|hill',
      'fog: Which word makes the fog sound spooky?|crept|rocked|picked',
      'tent: Which word makes the noise sound spooky?|scratched|slumped|pillow',
    ] },
    { id: 'gentle', ask: '', tip: 'Which word shows someone being soft and kind?', lines: [
      'gate: Which word shows that Koro was gentle?|stroked|creaked|flopped',
      'fox: Which word shows that Duck was gentle?|cuddled|stomped|sneered',
      'crab: Which word shows that Turtle was gentle?|hugged|snatched|flew',
      'fog: Which word shows that Ani was gentle?|rocked|lost|sobbed',
      'team: Which word shows that Kiri was gentle?|softly|jeered|leapt',
    ] },
    { id: 'mean', ask: '', tip: 'Which word shows someone being unkind?', lines: [
      'fox: Which word makes Fox sound mean?|sneered|cuddled|said',
      'crab: Which word makes the gull sound mean?|snatched|wept|came',
      'parade: Which word makes the big boy sound mean?|shoved|squealed|see',
      'race: Which word makes Hare sound mean?|teased|cheered|ran',
      'team: Which word makes Max sound mean?|jeered|spoke|leapt',
    ] },
  ],
};
