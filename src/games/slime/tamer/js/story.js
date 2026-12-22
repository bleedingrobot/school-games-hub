// The story in short book pages, read aloud by Bella (public/voice/slime/, one clip a page: the hub's voiceLines.ts reads
// this file). A chapter opens when its gate is cleared. The tale is ywchen0711's (MIT), retold for the hub's readers.
export const STORY = {
  intro: {
    title: 'Morning in Wobbleton',
    pages: [
      'Everything in Jellyvale wobbles. The dew wobbles on the leaves. The puddings wobble on their plates. It all wobbles because of the Wobble Heart, a jelly heart as big as a mountain.',
      'One spring night, the Wobble Heart skipped a beat. Strange glowing gates popped open all over the valley. The slimes inside them had gone grumpy and shy.',
      'You walked into Wobbleton that very morning, with an empty slime basket. “Just in time!” said Granny Pudding. “The Wobble Heart has cracked into nine shards. There is one at the bottom of each gate.”',
      '“Slimes like to make friends,” said Granny. “Show them what your team can do, and some will come home with you.” She popped a little slime into your basket. “Off you go, tamer!”',
    ],
  },
  gate: {
    1: 'The meadow guardian rolled over and giggled. A tiny shard, clear as a dewdrop, bounced into your hand. Granny Pudding put it in the fountain and the whole town wobbled. “That’s one,” she said. “Eight to go!”',
    2: 'The second shard smelled of vanilla. The guardian hid behind a bush, looking sorry. “It isn’t a bad slime,” said the Meldmaster. “Something made it forget how to wobble.”',
    3: 'Inside the third shard was a bubble that never popped. On the beach you found a note. It said, “Things should stay STILL.” Every letter was perfectly straight.',
    4: 'You pulled a grey icicle off the garden guardian, and it let out a big happy sigh. “The Stillness Lord!” said Granny Pudding. “It hates anything that wobbles. It must have woken up.”',
    5: 'The Mistbog shard was covered in mud, but it glowed a warm green inside. The slimes here had lots of eyes and wobbly teeth. They looked spooky, and all they wanted was someone to play with.',
    6: 'The Stitchworks guardian shook off its tangled threads and gave you a shiny button to say thank you. Six shards glowed in the fountain. That night the town rocked gently, like a bowl of jelly.',
    7: 'When the bells of Bonebell Hollow went quiet, you heard something else. Thump. Thump. It was slow and far away. “That’s the Wobble Heart,” said the Meldmaster. “It’s still trying!”',
    8: 'The two moons over the castle were really two giant jellies. They floated together and made one round, smiling moon. Then the ninth gate opened, and there was no sound at all.',
  },
  final: {
    title: 'A world that wobbles',
    before: 'A huge grey jelly hung in the cold air. “Why wobble?” it said. “Wobbly things fall over. I will make everything stay still.” Your slimes wobbled as hard as they could.',
    after: [
      'A tiny crack ran across the Stillness Lord. Inside it was soft, glowing jelly. It gave one small wobble. “Oh,” it said. “So that’s what it feels like. It tickles!”',
      'Nine shards flew home to the Wobble Heart. Thump, thump, thump! The dew wobbled, the bubbles wobbled, and all the many-eyed slimes wobbled too. Everyone ran out to dance around the fountain.',
      'Granny Pudding put a tiny crown on your head. It was really a cherry. The Stillness Lord lives at the ranch now and does wobble practice every day. And deep under the valley, one last gate is bubbling.',
    ],
  },
  post: 'At the bottom of the Wobble Abyss, a very old slime gave an enormous yawn. “I haven’t had this much fun in ages!” It blew you a bubble that sings. Your Slime Book is still waiting for more friends.',
};
/** Every page, for the voice clips. */
export const STORY_LINES = [...STORY.intro.pages, ...Object.values(STORY.gate), STORY.final.before, ...STORY.final.after, STORY.post];
