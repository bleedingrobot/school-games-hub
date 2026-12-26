import type { BankSkill } from '../bank';

/** RS.Y5.CMP.STR.P3: How the ideas join up */
export const SUMMARY_Y5: BankSkill = {
  id: 'summary-y5',
  help: { title: 'Join the big ideas', steps: ['Find the main idea in each part.', 'Ask how one idea leads to the next.', 'Pick the answer that joins them all.'] },
  texts: {
    cafe: 'When the bridge closed for repairs, no cars came past the café. Lin and Bo nearly shut its doors. Then they put tables by the river path and sold ice blocks to walkers. The bridge is open again now, but most of their customers still come on foot.',
    wetland: 'Wetlands act like giant sponges. In heavy rain they soak up water, so less of it rushes into towns. Long ago, most of New Zealand’s wetlands were drained, often to make farms. Now some farmers are bringing them back, and the birds are coming back too.',
    song: 'Mele’s great-gran knew a song about a red canoe. No one had ever written it down. Mele recorded her singing it, and a cousin worked out the notes. On Saturday, sixty of us sang it at the reunion. Great-gran didn’t sing. She just listened and smiled.',
    kiwi: 'In the wild, stoats kill most kiwi chicks. So rangers collect some eggs and hatch them in a safe place. The chicks stay safe until they weigh about a kilogram. By then they are strong enough to fight off a stoat, and they go back to the bush.',
    play: 'Room 5 wanted a loud playground. Room 6 wanted a quiet one. They argued for a week. Then Tūī drew a map. The drums and slide went by the road, and the hammocks went under the trees. Now both classes say it was their idea.',
    glass: 'A bottle breaks and falls into the sea. Its edges are sharp. For years, the waves roll each piece over sand and stones. Slowly, the edges wear away and the shine turns cloudy. At last a piece washes up, as smooth as a lolly, and someone takes it home.',
    run: 'Week 1: I ran to the letterbox and had to sit down. ¶ Week 4: I ran to school and walked back. ¶ Week 8: I ran all the way to the beach with Dad. He needed a rest. I didn’t. ¶ Week 10: We’ve both signed up for the fun run.',
    flax: 'Harakeke is cut with care. Weavers leave the young shoot in the middle, the rito, and the leaves on each side of it. Together they are seen as a child and its parents. Only older, outer leaves are taken. That way, the plant keeps growing.',
    van: 'Dear Editor, ¶ Our library van may be stopped. It visits six valleys that have no library. My gran gets her talking books from it, and I do my homework there. It costs less to run than our town’s fireworks. Please keep it on the road. ¶ Noa, aged 10',
    cards: 'When the power went off, Levi groaned. No games and no TV! Nana lit the lamp and got out the cards. She cheated. He cheated back. They laughed until the lights came on at nine. Levi got up, switched them off, and dealt the next hand.',
  },
  types: [
    { id: 'best-summary', ask: '', tip: 'It should join the start, the middle and the end.', lines: [
      'cafe: Which is the best summary?|Walkers saved a quiet café.|A bridge was shut for repairs.|Lin and Bo sell ice blocks.',
      'wetland: Which is the best summary?|Useful wetlands are returning.|Wetlands are like sponges.|Farms once needed more land.',
      'song: Which is the best summary?|A family saved an old song.|Sixty people met on Saturday.|Great-gran likes to listen.',
      'play: Which is the best summary?|One plan suited both classes.|Room 5 and Room 6 argued.|Drums are too loud for some.',
      'van: Which is the best summary?|People need the library van.|Gran listens to talking books.|Six valleys have no library.',
    ] },
    { id: 'missing-idea', ask: '', tip: 'What do you need to join the two ideas?', lines: [
      'wetland: “Wetlands slow floods. Farmers are bringing them back.” Which idea is missing?|Most of them were drained.|Sponges soak up water.|Heavy rain can fall on towns.',
      'song: “Great-gran knew a song. Sixty of us sang it.” Which idea is missing?|how the song was saved|what the song was about|which day we sang it',
      'kiwi: “Stoats kill chicks. Rangers hatch eggs safely.” Which idea is missing?|Strong chicks go back.|Stoats live in the wild.|Some eggs are left behind.',
      'play: “Two classes argued. Now both are happy.” Which idea is missing?|a map with space for each|a slide next to the road|a week of arguing',
      'glass: “Sharp glass falls into the sea. Smooth glass washes up.” Which idea is missing?|what the waves do|who picks it up|what was in the bottle',
    ] },
    { id: 'small-detail', ask: '', tip: 'Which one could go, and the big idea would stay?', lines: [
      'song: Which is only a small detail?|The canoe was red.|The song was recorded.|The family sang the song.',
      'play: Which is only a small detail?|The slide is by the road.|The classes disagreed.|A map solved the problem.',
      'glass: Which is only a small detail?|Someone takes a piece home.|The waves roll the glass.|The edges wear away.',
      'van: Which is only a small detail?|Noa is ten years old.|The van may be stopped.|The valleys have no library.',
      'cards: Which is only a small detail?|The lights came on at nine.|The power went off.|They had fun with the cards.',
    ] },
    { id: 'wrong-join', ask: '', tip: 'Check how the ideas are joined, not just the words.', lines: [
      'cafe: Which summary joins the ideas in the wrong way?|The new bridge saved the café.|Losing cars changed the café.|Tables outside drew walkers.',
      'kiwi: Which summary joins the ideas in the wrong way?|Tiny chicks go to the bush.|Eggs hatch in a safe place.|Big chicks can fight stoats.',
      'run: Which summary joins the ideas in the wrong way?|Running got harder each week.|Each run was longer.|Practice led to a fun run.',
      'flax: Which summary joins the ideas in the wrong way?|Cutting the rito is best.|Leaving the rito is best.|Outer leaves can be taken.',
      'cards: Which summary joins the ideas in the wrong way?|Levi was glad to see TV again.|A power cut led to some fun.|Cards cheered Levi up.',
    ] },
    { id: 'because', ask: '', tip: 'Find the idea in the text that gives the reason.', lines: [
      'cafe: Why does the café have customers now?|It began to serve walkers.|It moved across the bridge.|It cut its prices.',
      'wetland: Why do wetlands matter to towns?|They hold back flood water.|They give towns more farms.|They keep birds out of town.',
      'kiwi: Why do rangers wait until chicks weigh about a kilogram?|Then they can fight stoats.|Then they can lay eggs.|Then they are easy to carry.',
      'glass: Why is the glass smooth when it washes up?|Sand and stones wore it down.|Someone polished it at home.|It broke only a day ago.',
      'flax: Why do weavers leave the middle of the plant?|so the plant can live on|so the next weaver can cut it|so it is easy to find',
    ] },
    { id: 'start-to-end', ask: '', tip: 'Put the first idea beside the last one.', lines: [
      'cafe: How does the end join back to the start?|A loss led to something new.|A bridge was never fixed.|The cars all came back.',
      'song: How does the end join back to the start?|One singer became many.|A lost canoe was found.|A song was forgotten.',
      'glass: How does the end join back to the start?|Something sharp became smooth.|Something smooth became sharp.|Something lost was mended.',
      'run: How does the end join back to the start?|A tiny run led to a big one.|A big race led to a walk.|A slow runner gave up.',
      'cards: How does the end join back to the start?|Levi now chooses the dark.|Levi still wants his games.|Levi is tired of the cards.',
    ] },
    { id: 'job-of-a-part', ask: '', tip: 'Ask what you would lose if that part was gone.', lines: [
      'wetland: What is the job of the first two sentences?|to show why wetlands matter|to show who drained them|to show how to make a sponge',
      'kiwi: What is the job of the last sentence?|to show why the plan works|to show how eggs are found|to show that stoats have gone',
      'run: What is the job of the week numbers?|to show change over time|to show how far each run was|to show the days Dad came',
      'flax: What does the part about a child and its parents add?|a reason to leave the middle|a rule about who can weave|a way to tell a plant’s age',
      'van: What is the job of the part about the fireworks?|to show the van isn’t costly|to ask for more fireworks|to show what Gran enjoys',
    ] },
    { id: 'big-idea', ask: '', tip: 'Which idea do all the parts point to?', lines: [
      'play: Which big idea runs through the text?|A good plan can suit everyone.|Quiet places are always best.|The loudest group should win.',
      'run: Which big idea runs through the text?|Small steps add up.|Running is easy at first.|It is best to run alone.',
      'flax: Which big idea runs through the text?|Take some, and leave some.|Take the middle first.|Leave every leaf alone.',
      'van: Which big idea runs through the text?|The van is worth its cost.|Homework is best at home.|Six valleys is too far to go.',
      'cards: Which big idea runs through the text?|Fun doesn’t need a screen.|Nobody likes a cheat.|Always keep a lamp ready.',
    ] },
  ],
};
