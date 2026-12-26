import type { BankSkill } from '../bank';

/** RS.Y7.CRA.CTX.P5: Two posts, one topic */
export const TWO_POSTS: BankSkill = {
  id: 'two-posts',
  help: { title: 'Compare how each one tells it', steps: ['Find the facts that both versions share.', 'Notice the words that show feelings or try to sell.', 'Ask who each one is for and what it wants.'] },
  texts: {
    pool: 'News: “The council says Tahi Street pool will close in May for roof repairs. It should reopen in spring.” ¶ Post: “They’re stealing our pool! First it’s May, then it’s forever. Turn up on Monday and shout!”',
    park: 'Council notice: “Five old pines in Kōwhai Park will be felled next week. Rot makes them unsafe. Natives will be planted in June.” ¶ Post: “Goodbye, gentle giants. I climbed those pines as a kid. My heart is broken.”',
    bus: 'News: “From July, the number 7 bus will run every 30 minutes, not every 20. The company says it is short of drivers.” ¶ Driver advert: “Love people? Love our town? Get behind the wheel! Full training is paid.”',
    library: 'Library poster: “Quiet? Not on Fridays! Games, makers’ club and toast from 3.30. All ages welcome.” ¶ Annual report: “Friday visits rose from 40 to 95 after the after school programme began.”',
    beach: 'Sign: “Dogs must be on a lead from 1 September to 31 March. Birds nest here.” ¶ Post: “Another rule! My dog has never hurt a fly. Now he can’t even run on his own beach.” ¶ Bird group blog: “One loose dog can scare a dotterel off its eggs. Please help us.”',
    market: 'Flyer: “Freshest veggies in the valley! Saturdays at the hall. Come hungry!” ¶ School newsletter: “Room 4 will sell lettuces at Saturday’s market to raise money for camp. Stalls open at 9.”',
    ice: 'News: “Sales of ice blocks at the school fair doubled this year, organisers say. The day reached 29 degrees.” ¶ Class blog: “We did it! Our amazing team sold every single ice block. Best stall ever!”',
    track: 'Trail website: “The Ridge Track is closed after a slip. Check back for updates.” ¶ Walker’s video title: “You won’t BELIEVE what happened to our favourite track!” ¶ Ranger’s radio talk: “The slip is wide. Please don’t try to cross it.”',
    bell: 'News: “Hillview School may start at 9.30 next year. Families can give their views until Friday.” ¶ Pupil’s post: “Sleep in, everyone! Say YES to 9.30!” ¶ Parent’s post: “Who will watch our kids before 9.30? Some of us start work at 8.”',
  },
  types: [
    { id: 'feeling', ask: '', quiet: true, tip: 'Look for words that carry a feeling, and for marks like ! that add force.', lines: [
      'pool: News: “Pool to close in May.” Post: “They’re stealing our pool!” Which one shows anger?|the post|the news',
      'park: Which one shows sadness?|the post|the council notice',
      'beach: Which one sounds annoyed?|the dog owner’s post|the sign|the bird group blog',
      'ice: Which one sounds proud?|the class blog|the news',
      'track: Which one tries hardest to stir up surprise?|the video title|the trail website|the ranger’s talk',
    ] },
    { id: 'purpose', ask: '', tip: 'Ask what the writer wants the reader to think, feel or do.', lines: [
      'pool: “They’re stealing our pool!” What is this post trying to do?|make people upset|give the pool hours|teach people to swim',
      'bus: What is the advert trying to do?|get people to apply|explain the new times|warn people off buses',
      'beach: What does the bird group want?|care around nesting birds|more dogs on the beach|the sign to be taken down',
      'market: What is the flyer mainly for?|drawing shoppers in|reporting camp news|teaching how to grow food',
      'bell: What does the pupil’s post try to do?|win support for 9.30|report both sides fairly|explain the closing date',
    ] },
    { id: 'same-fact', ask: 'What do they share?', tip: 'Find the one idea that every version in the text deals with.', lines: [
      'pool: The news and the post both say that the pool|will close|will never reopen|has a sound roof',
      'park: Both the notice and the post are about|losing the pines|planting natives|rot in the trees',
      'beach: All three are about|dogs on the beach|how to train a puppy|the price of dog food',
      'ice: Both the news and the blog tell us that the stall or fair|sold lots of ice blocks|lost money|was rained out',
      'bell: All three deal with|a later start to school|a longer school holiday|a new school bus',
    ] },
    { id: 'only-one', ask: '', tip: 'Check each version for the detail. Only one of them has it.', lines: [
      'pool: What does only the news tell us?|why the pool will close|that the pool is closing|which month it will close',
      'park: What does only the council notice give?|the reason for felling|a childhood memory|a feeling of loss',
      'library: What does only the annual report give?|visitor numbers|the start time|what food there is',
      'beach: What does only the sign give?|the dates of the rule|how the owner feels|how a bird is scared',
      'bell: What does only the news give?|when views close|the time 9.30|a worry about work',
    ] },
    { id: 'loaded-words', ask: 'Which words do this job?', tip: 'Pick the words that push a feeling and do more than tell a fact.', lines: [
      'pool: In the post, which word makes the council sound like thieves?|stealing|forever|Monday',
      'park: Which words in the post make the trees sound like old friends?|gentle giants|those pines|next week',
      'ice: Which word in the blog praises the team?|amazing|sold|block',
      'track: Which word in the video title is in capitals to grab you?|BELIEVE|track|happened',
      'market: Which words in the flyer boast about the food?|Freshest veggies|at the hall|Saturdays',
    ] },
    { id: 'audience', ask: '', tip: 'Think about who would read or hear it, and who it speaks to.', lines: [
      'bus: Who is the advert written for?|people who might drive buses|people waiting for bus 7|children who ride to school',
      'library: Who is the annual report most likely for?|those who run or fund it|toddlers at story time|shoppers looking for toast',
      'market: Who is the school newsletter mainly for?|families of the school|visitors from overseas|lettuce growers',
      'bell: Who is the parent most worried about?|families who start work early|pupils who like to sleep in|teachers who drive to school',
      'pool: Who is the post calling to act?|locals who use the pool|the roof repair team|people who never swim',
    ] },
    { id: 'why-differ', ask: '', tip: 'Think about where each one appears and what job it has to do there.', lines: [
      'park: Why does the council notice give reasons and dates?|Its job is to inform people|Its job is to share memories|It wants to sell the wood',
      'library: Why does the poster sound livelier than the report?|It wants people to come along|It is about a different place|It was written by a child',
      'track: Why is the ranger’s message so plain and direct?|People’s safety matters|The ranger wants more views|The slip is good news',
      'ice: Why does the news mention the heat, when the blog praises the team?|The news helps explain sales|The news ran the stall|The blog must stay neutral',
      'beach: Why does the post talk about “my dog”?|The writer is personally upset|Signs are written that way|The writer counts the birds',
    ] },
    { id: 'left-out', ask: '', tip: 'Compare the versions. What would a reader of just one of them miss?', lines: [
      'pool: A reader sees only the post. What might they wrongly think?|The pool is closing for good|The pool has a new roof|Swimmers are being banned',
      'beach: A reader sees only the dog owner’s post. What is missing?|why the rule was made|that there is a rule|how the owner feels',
      'bus: A rider sees only the advert. What will they not learn?|that buses will run less often|that training is paid|that drivers are wanted',
      'park: A reader sees only the post. What would they not know?|that new trees are coming|that the writer is sad|that the pines were climbed',
      'track: Someone reads only the video title. What do they not find out?|what closed the track|that something happened|that the track is a favourite',
    ] },
  ],
};
