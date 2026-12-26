import type { BankSkill } from '../bank';

/** RS.Y7.CMP.STR.P3: Key ideas and themes */
export const THEMES_Y7: BankSkill = {
  id: 'themes-y7',
  help: { title: 'Finding the theme', steps: ['Ask what the whole text says about life, not just what happens.', 'Look for details that keep pointing the same way.', 'Check that your theme fits the ending too.'] },
  texts: {
    koro: 'Every Saturday Mere raced Koro to the letterbox, and every Saturday Koro won. Then his knee got sore. That week Mere walked beside him, stopping whenever he stopped to look at the neighbour’s roses. It took ten minutes. “You would have won today,” said Koro. ¶ Mere shrugged and handed him the letters. “I saw a yellow one I’d never noticed before,” she said.',
    slip: 'A bare slip on a hillside looks like the end of a forest. Yet mosses and small ferns soon take hold on the clay. Mānuka follows, and its shade shelters the seedlings of taller trees. Birds drop more seeds as they pass over. After many, many years, big trees may stand where there was only mud.',
    river: 'The river doesn’t shout at stones. ¶ It slides around, it hums, it waits. ¶ A thousand winters, soft and slow, ¶ and now the stones are smooth as plates. ¶ My brother shouts. I count to ten. ¶ I pour the milk. He laughs again.',
    name: 'Dear Aunty Sefina, ¶ My first week here was hard. Nobody could say my name, so I answered to “Sam”. On Thursday a girl called Priya asked how to say it properly. She practised all lunchtime: Samuelu, Samuelu. On Friday she introduced me to the whole netball team. The gym is cold, but I’ve joined anyway. ¶ Love, Samuelu',
    bridge: 'Hana’s bridge of ice-block sticks snapped under two books. She drew the break in her notebook. The next bridge twisted, so she drew that too. By Friday her notebook was full of broken bridges, and bridge number nine was holding up eleven books. ¶ “How did you know what to do?” asked Leo. ¶ Hana passed him the notebook.',
    mower: 'Our street has thirty houses and, I would guess, thirty lawnmowers. Each one works for an hour a week and sleeps for the rest. Last spring, five families bought one good mower together. It cost each of us less, our shed has room in it again, and I now know all four of the other families by name.',
    curtain: 'Everyone clapped when Ivy sang her solo. Nobody saw Tom in the dark at the side, holding the torn curtain shut with both hands for the whole song. When the lights came up, Ivy took her bow. Then she turned to the side of the stage and pointed. The crowd clapped again, though most of them didn’t know why.',
    dive: 'Wiremu’s legs shook all the way up the ladder to the high board. His little cousin was watching, so he told her the truth. “I’m scared,” he said. Then he breathed out, and he jumped. ¶ Afterwards she climbed up to the lowest board. “I’m scared too,” she told him, and in she went.',
  },
  types: [
    { id: 'theme', ask: '', tip: 'Pick the idea that fits the whole text, not just one part.', lines: [
      'koro: What is the main theme?|time together matters most|practice makes a faster runner|gardens need daily care',
      'slip: What is the main idea?|A forest heals in stages|Slips ruin a forest for good|Birds eat most of the seeds',
      'river: What is the main theme?|gentle patience has power|rivers are risky in winter|families should share jobs',
      'bridge: What is the main theme?|mistakes can teach you|notebooks should be kept neat|it pays to copy a friend',
      'dive: What is the main theme?|you can be scared and brave|it is best to hide your fear|big kids don’t get scared',
    ] },
    { id: 'detail-that-builds', ask: '', tip: 'Test each detail: does it really show the idea in the question?', lines: [
      'name: Which detail best shows that a name matters?|Priya practised it at lunch|The gym was cold|Samuelu wrote to his aunty',
      'mower: Which detail best shows that sharing brings people closer?|knowing the neighbours’ names|having more room in the shed|paying less for a mower',
      'curtain: Which detail best shows that hidden work matters?|Tom held the curtain shut|Ivy sang her solo|The lights came up at the end',
      'koro: Which detail best shows what Mere gained by going slowly?|She noticed a yellow rose|She raced him each Saturday|She handed over the letters',
      'slip: Which detail best shows one plant helping another?|mānuka shading the seedlings|moss growing on the bare clay|big trees standing there',
    ] },
    { id: 'what-a-detail-adds', ask: '', tip: 'Ask what the text would lose if that detail were gone.', lines: [
      'river: Why does the poet bring in the brother?|to show patience with people|to show that rivers are noisy|to show that milk is healthy',
      'name: What does the practising at lunchtime add to the theme?|It shows real respect|It shows that she was bored|It shows the name is too hard',
      'bridge: Why are we told that the notebook was full of broken bridges?|to show how often she tried|to show that she drew badly|to show she wanted to give up',
      'mower: Why does the writer say that each mower “sleeps” most of the week?|to show what is wasted|to show that mowers are quiet|to show that lawns grow slowly',
      'dive: Why are we told that Wiremu’s legs shook?|to show his fear was real|to show the ladder was loose|to show he was cold and tired',
    ] },
    { id: 'what-the-ending-shows', ask: '', tip: 'Endings often point back to the theme.', lines: [
      'koro: What does Mere’s last line show?|She valued the slow walk|She wished she had raced|She was cross about losing',
      'name: What does signing off as “Samuelu” show?|He is proud of his own name|He now likes being called Sam|He has chosen a new name',
      'bridge: Why does Hana answer Leo by passing him the notebook?|Her mistakes are the answer|She wants him to draw for her|She has no more room in it',
      'curtain: What does Ivy’s pointing show?|She knew she’d had help|She wanted louder clapping|She had dropped something',
      'dive: What does the cousin’s jump show about Wiremu’s words?|His honesty gave her courage|His words made her want to win|His advice came too late',
    ] },
    { id: 'title-for-the-idea', ask: '', tip: 'A good title fits the big idea, not one small detail.', lines: [
      'name: Which title best fits the main idea?|Say My Name|My Netball Season|The Cold Gym',
      'mower: Which title best fits the main idea?|What We Gained by Sharing|How to Choose a Good Mower|Thirty Tidy Gardens',
      'curtain: Which title best fits the main idea?|The Hands Behind the Show|The Day the Curtain Fell|How to Sing a Solo',
      'river: Which title best fits the main idea?|Soft Wins|The Flooded River|Too Much Milk',
      'slip: Which title best fits the main idea?|From Clay to Canopy|How Slips Are Cleared|A Walk in the Bush',
    ] },
    { id: 'same-theme', ask: '', tip: 'Name the theme first, then find another event that shows it.', lines: [
      'river: Which event would show the same theme?|calming a pup by sitting still|winning a loud shouting game|skimming stones on a lake',
      'bridge: Which event would show the same theme?|learning from a sunken cake|buying a cake from a shop|baking a cake right first time',
      'mower: Which event would show the same theme?|a street sharing one trailer|a shop selling new trailers|a family painting its trailer',
      'curtain: Which event would show the same theme?|thanking the team’s bus driver|cheering for the top scorer|learning a song for a concert',
      'dive: Which event would show the same theme?|speaking up with shaky hands|teasing someone who is afraid|jumping in without a thought',
    ] },
    { id: 'linking-details', ask: '', tip: 'Ask what the details have in common.', lines: [
      'koro: What do the ten-minute walk and the yellow rose show together?|Slowing down has rewards|The letterbox is too far away|Koro is a skilled gardener',
      'slip: What do the moss, the mānuka and the birds have in common?|Each helps the forest return|Each was brought in by people|Each one needs deep shade',
      'river: How are the river and the speaker alike?|Both stay calm and wait|Both shout to get their way|Both like to be left alone',
      'curtain: What links Tom’s job and the crowd’s second clap?|Few people knew of his work|The crowd wanted another song|Tom came out to take a bow',
      'mower: What do the cost, the shed and the names have in common?|All are gains from sharing|All are problems with mowers|All are reasons to move house',
    ] },
    { id: 'matters-least', ask: '', tip: 'Two choices push the theme along. Find the one that doesn’t.', lines: [
      'koro: Which detail matters least to the theme?|It was a Saturday|Mere walked beside Koro|Mere spotted a yellow rose',
      'slip: Which extra fact would help the main idea least?|how to drive past a slip|how mosses hold on to clay|how far birds carry seeds',
      'name: Which detail matters least to the theme?|the cold gym|the question Priya asked|answering to “Sam”',
      'bridge: Which detail matters least to the theme?|The sticks were for ice blocks|She drew every break|Bridge nine held eleven books',
      'dive: Which detail matters least to the theme?|The high board had a ladder|Wiremu said he was scared|The cousin went in after him',
    ] },
  ],
};
