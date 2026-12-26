# Literacy ladder, Years 4 to 6: plan (26 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

- Picks page: https://claude.ai/artifact/3ZMmsSZKncWHAk76tBYuKK (source: `picker.html` here). His taps and comments are in the page's `picks` collection.
- Whole literacy plan (steps, reuse, games): https://claude.ai/artifact/4BmbynvCtCbHR8JN6e5gEL
- Word Wizards detail: https://claude.ai/artifact/79V9mHb9LR3SxWCWPdDFe6

## Starting point in the code (PR 1776, teachers only)

- `src/literacy/SubjectHome.tsx`: Maths or Literacy after signing in, then a bar to swap. `subject.ts` keeps the pick for the visit (`readSubject`): the
  thin slice reads it to decide which ladder a game asks from.
- Pupils go straight to maths until a school admin opens literacy to their class (the teacher area's Literacy tab, table `literacy_classes`). No class is open until James says so.
- There is no literacy page: the home page does both subjects (docs/plans/literacy-in-hub/PLAN.md, stage 3).
- Word Wizards has its own words and screens and saves nothing yet.

## 1. Rules for the questions

- One tap, two to four choices, a sentence a pupil can read. Not timed.
- Spelling questions ask for the missing letters or ending, so pupils don't study made-up misspellings of whole words. Apostrophe
  questions are the exception, because the mark is the whole point.
- Exactly one right answer. Watch other correct spellings and meanings (rooves/roofs, stake/steak): the sentence must rule them out.
- Words are our own. The repo is public, so the school's draft spelling lists never go in it; ask James on a card before using them.
- The literacy ladder and its saved progress stay apart from maths.

## 2. Proposed skills (58)

Practice codes are shortened: Y4 SPL.P1 is WS.Y4.TRA.SPL.P1. They are copied from the literacy plan; check them against the
curriculum tool before tagging. "First six" is Claude's suggestion for the thin slice (Bite, Boat, Neon Jump).

### Year 4

| id | Skill | Example questions → answers | Practice |
|---|---|---|---|
| `long-a` | Long a: ea and ey | We had a gr__t time at the beach. Which letters are missing? ea / ai / ey → **ea**<br>Dad cooked a st__k for tea. Which letters are missing? ai / ey / ea → **ea**<br>Th__ are my best friends. Which letters are missing? ai / ey / ay → **ey** | Y4 SPL.P1 |
| `long-e` | Long e at the end: y and ey | I saved my mon__ for a bike. Which letters are missing? ey / y / ie → **ey**<br>The pupp__ chewed my shoe. Which letters are missing? ey / ee / y → **y**<br>A donk__ lives on the farm. Which letters are missing? ea / ey / y → **ey** | Y4 SPL.P1 |
| `long-i` (first six) | Long i: igh, y and ie | The sun is br__t today. Which letters are missing? igh / ie / y → **igh**<br>A kererū can fl__. Which letters are missing? igh / ie / y → **y**<br>I ate a slice of apple p__. Which letters are missing? igh / ie / y → **ie** | Y4 SPL.P1 |
| `long-o-oo` | Long o and oo: oe, ew and ue | I stubbed my t__. Which letters are missing? oe / ow / oa → **oe**<br>The wind bl__ my hat away. Which letters are missing? ue / oo / ew → **ew**<br>Stick the paper down with gl__. Which letters are missing? oo / ue / ew → **ue** | Y4 SPL.P1 |
| `soft-c-g` | Soft c and soft g | Which word has a c that sounds like s? pencil / candle / picnic → **pencil**<br>Which word has a g that sounds like j? garden / goat / giant → **giant**<br>The bird is in its ca__. Which letters are missing? gg / ge / j → **ge** | Y4 SPL.P2 |
| `prefix-un-dis-re` (first six) | Word beginnings: un-, dis- and re- | Not happy is __happy. Which beginning fits? un / dis / re → **un**<br>Not to agree is to __agree. Which beginning fits? un / re / dis → **dis**<br>To build it again is to __build it. Which beginning fits? dis / re / un → **re** | Y4 SPL.P3 |
| `suffix-est-ful-less` | Word endings: -est, -ful and -less | Someone with no fear is fear__. Which ending fits? less / ful / est → **less**<br>Tama is the tall__ in our class. Which ending fits? ful / less / est → **est**<br>Someone who helps a lot is help__. Which ending fits? est / ful / less → **ful** | Y4 SPL.P3 |
| `contractions-y4` (first six) | Short forms with have, would and will | What is the short way to write “she will”? she’ll / she’d / she’s → **she’ll**<br>What is the short way to write “they have”? they’ll / they’d / they’ve → **they’ve**<br>“I’d love to come.” What does I’d mean here? I have / I would / I will → **I would** | Y4 SPL.P4 |
| `owner-one` | Apostrophe for one owner | One dog has a bowl. It is the __ bowl. dog’s / dogs / dogs’ → **dog’s**<br>This hat belongs to Mia. It is __ hat. Mias / Mias’ / Mia’s → **Mia’s**<br>Which one means the tail of one cat? the cats tail / the cat’s tail / the cats’ tail → **the cat’s tail** | Y4 SPL.P5 |
| `homophones-y4` (first six) | Words that sound the same | The dogs wagged __ tails. their / there / they’re → **their**<br>Can my sister come __? to / two / too → **too**<br>Listen! I can __ the sea. here / hear → **hear** | Y4 SPL.P6 |
| `doubling` | Doubling the last letter | The rabbit is hop__ away. Which ending fits? ping / ing / eing → **ping**<br>The baby is sit__ up. Which ending fits? ing / eing / ting → **ting**<br>It is rain__ again. Which ending fits? eing / ing / ning → **ing** | Y4 SPL.P7 |
| `ends-le` | Words ending in -le | We sat at the tab__. Which letters are missing? le / el / il → **le**<br>I can see a litt__ bird. Which letters are missing? el / al / le → **le**<br>The bott__ is full of water. Which letters are missing? il / le / el → **le** | Y4 SPL.P8 |
| `sentence-fragment` (first six) | Sentence, fragment or run-on | “Because the rain was heavy.” What is this? a fragment / a whole sentence / a run-on → **a fragment**<br>“We ran inside.” What is this? a fragment / a run-on / a whole sentence → **a whole sentence**<br>“I like swimming I go every day.” What is this? a fragment / a run-on / a whole sentence → **a run-on** | Y4 SGP.P1 |
| `sentence-kinds` | Statement, question, command or exclamation | “My bike has a flat tyre.” What kind of sentence is this? a statement / a question / a command → **a statement** |
| `simple-compound` | Simple or compound sentence | “The sun came out __.” Which words make this a compound sentence? so we went to the beach / … |
| `when-where-how` | Words that tell when, where and how | “After lunch, the class walked to the river.” Which words tell you when? After lunch / the class / to the river → **After lunch**<br>“The cat slept under the table all day.” Which words tell you where? all day / The cat / under the table → **under the table**<br>“At bedtime, Moana shut the door with great care.” Which words tell you how? the door / with great care / At bedtime → **with great care** | Y4 SGP.P4 |
| `start-end` | Starting and ending sentences | “Where are you going” What goes at the end? ? / . / , → **?**<br>“we went home on Friday.” Which word needs a capital letter? went / home / we → **we**<br>Which one is written correctly? My dog is big / My dog is big. / my dog is big. → **My dog is big.** | Y4 SGP.P5 |
| `commas-y4` | Commas in lists and after an opener | Which one has the comma in the right place? After tea, we played. / After, tea we played. / After tea we, played. → **After tea, we played.**<br>“I packed a hat a towel and a drink.” Where does the comma go? after packed / after and / after hat → **after hat**<br>“In the morning we went fishing.” Where does the comma go? after went / after morning / after the → **after morning** | Y4 SGP.P6 |
| `speech-marks` | Speech marks | Which one is written correctly? “Run!” yelled Mia. / “Run! yelled Mia.” / Run! “yelled Mia.” → **“Run!” yelled Mia.**<br>“I am hungry,” said Sione. Which words did Sione say? said Sione / hungry said / I am hungry → **I am hungry**<br>“Look at me! shouted Ben. Where does the closing speech mark go? after Ben / after me! / after shouted → **after me!** | Y4 SGP.P7 |
| `purpose-y4` | Who it is for, and why | “Come to our gala! You will love it!” What is the writer trying to do? persuade you / teach you facts / tell a story → **persuade you**<br>“Kiwi are birds. They cannot fly.” What is the writer trying to do? persuade you / tell a story / teach you facts → **teach you facts**<br>“Thank you for my new book, Nana.” Who is this written for? a shopkeeper / Nana / the whole school → **Nana** | Y4 APL.P1 |
| `strong-words` | Choosing the right word | Which word is the strongest way to say “very cold”? freezing / cool / chilly → **freezing**<br>Which word means “ran very fast”? jogged / strolled / sprinted → **sprinted**<br>The mouse __ quietly past the sleeping cat. Which word fits best? crashed / crept / stomped → **crept** | Y4 APL.P3 |
| `simile-metaphor` | Similes and metaphors | Which one is a simile? as quick as a fantail / a quick fantail / the fantail is quick → **as quick as a fantail**<br>“Her smile was as bright as the sun.” What is her smile compared to? a lamp / a star / the sun → **the sun**<br>Which one is a metaphor? The moon is bright. / The moon is a silver coin. / The moon is like a coin. → **The moon is a silver coin.** | Y4 APL.P4 |
| `linking-y4` (first six) | Linking words: because, but, or | I wore a coat __ it was cold. because / but / or → **because**<br>I wanted to swim, __ the pool was shut. because / or / but → **but**<br>Do you want milk __ juice? because / or / but → **or** | Y4 PER.P1 |
| `paragraph-parts` | Parts of a paragraph | “Kererū help the forest. They eat fruit. They drop the seeds.” Which sentence tells you the main idea? Kererū help the forest. / They eat fruit. / They drop the seeds. → **Kererū help the forest.**<br>“Bees are busy. They visit flowers. My bike is red. They make honey.” Which sentence does not belong? They visit flowers. / They make honey. / My bike is red. → **My bike is red.**<br>“Our zoo trip was fun. We saw lions. We fed the giraffes.” Which is the best last sentence? Lions have big teeth. / It was a great day. / First, we got on a bus. → **It was a great day.** | Y4 DRF.P2 |
| `mistake-y4` | Find the mistake | “We went too the shop.” Tap the part that is wrong. went / the shop / too / We → **too**<br>“They was playing tag.” Tap the part that is wrong. tag / was / They / playing → **was**<br>“On monday we had a swim.” Tap the part that is wrong. monday / On / we had / a swim → **monday** | Y4 REV.P3 |

### Year 5

| id | Skill | Example questions → answers | Practice |
|---|---|---|---|
| `eigh-ie` | Spelling with eigh and ie | My n__bour has a cat. Which letters are missing? eigh / ay / ai → **eigh**<br>The knight held up a sh__ld. Which letters are missing? ee / ea / ie → **ie**<br>The sl__ slid over the snow. Which letters are missing? ie / eigh / ay → **eigh** | Y5 SPL.P1 |
| `ough-ue-aw-au` | Spelling with ough, ue, aw and au | We went out, alth__ it was wet. Which letters are missing? ough / ow / oa → **ough**<br>The cat hurt its p__. Which letters are missing? au / ough / aw → **aw**<br>It is tr__ that whales are mammals. Which letters are missing? oo / ue / ew → **ue** | Y5 SPL.P1 |
| `prefix-y5` | Word beginnings: semi-, sub-, mis-, multi- and pre- | Half a circle is a __circle. Which beginning fits? semi / sub / pre → **semi**<br>A ship that goes under water is a __marine. Which beginning fits? multi / mis / sub → **sub**<br>To spell a word wrong is to __spell it. Which beginning fits? semi / mis / pre → **mis** | Y5 SPL.P2 |
| `tion-sion-cian` | Word endings: -tion, -sion and -cian | Someone who plays music is a musi__. Which ending fits? cian / tion / sion → **cian**<br>We caught the train at the sta__. Which ending fits? sion / cian / tion → **tion**<br>We watched a show on televi__. Which ending fits? cian / sion / tion → **sion** | Y5 SPL.P2 |
| `contractions-y5` | All short forms | What is the short way to write “will not”? won’t / wouldn’t / weren’t → **won’t**<br>What is the short way to write “should not”? couldn’t / wouldn’t / shouldn’t → **shouldn’t**<br>“It’s raining.” What does It’s mean here? It was / It is / It has → **It is** | Y5 SPL.P3 |
| `owner-many` | Apostrophe for many owners | Two boys have the same sister. She is the __ sister. boys’ / boy’s / boys → **boys’**<br>Lots of birds share one tree. It is the __ tree. bird’s / birds / birds’ → **birds’**<br>“This is the girls’ team.” How many girls does it belong to? more than one / just one → **more than one** | Y5 SPL.P4 |
| `homophones-y5` | Trickier words that sound the same | We stood in the __ for tickets. cue / queue → **queue**<br>I had a bowl of __ for breakfast. cereal / serial → **cereal**<br>The __ runs our school. principle / principal → **principal** | Y5 SPL.P5 |
| `y-to-i` | Keep the y or change it to i | happy + ness. What happens to the y? It changes to i. / It stays. → **It changes to i.**<br>play + ed. What happens to the y? It changes to i. / It stays. → **It stays.**<br>One baby, two bab__. Which ending fits? yes / ies / ys → **ies** | Y5 SPL.P6 |
| `stand-alone` | Clauses that can stand alone | Which one can be a sentence by itself? the dog barked / when the dog barked / because the dog barked → **the dog barked**<br>“When the bell rang, we ran outside.” Which part can stand alone? we ran outside / When the bell rang → **we ran outside**<br>“When the rain stopped, __.” Which words finish the sentence? and the sun / we went outside / in the garden → **we went outside** | Y5 SGP.P1 |
| `complex-sentences` | Complex sentences | One idea can stand alone and one part (when, because, if…) can’t. |
| `pick-sentence-kind` | Pick the right kind of sentence | Which one turns “Hana can swim.” into a question? Can Hana swim? / Swim, Hana. / Hana can swim well. → **Can Hana swim?** |
| `extra-detail` | Extra detail about a noun | “Mr Hill, our principal, waved.” Which words tell you who Mr Hill is? our principal / waved → **our principal**<br>“Kākāpō, the heaviest parrots, cannot fly.” Which words can you take out and still have a sentence? cannot fly / Kākāpō / the heaviest parrots → **the heaviest parrots**<br>“Rua, __, won the race.” Which words fit? he was happy / the fastest runner / ran fast → **the fastest runner** | Y5 SGP.P4 |
| `sentence-ends-y5` | Sentence punctuation in a paragraph | “The tide went out we looked for crabs.” Which word starts the second sentence? we / out / looked → **we**<br>“we saw a seal it was asleep we did not wake it” How many sentences should this be? 2 / 1 / 3 → **3**<br>“Are you coming home we are having pie.” What goes after home? , / ? / . → **?** | Y5 SGP.P5 |
| `commas-y5` | Commas around extra detail | Which one is written correctly? My dog, Rex, is old. / My dog Rex, is old. / My dog, Rex is old. → **My dog, Rex, is old.**<br>“Mr Lee our bus driver sings.” Where do the two commas go? after our and bus / after bus and sings / after Lee and driver → **after Lee and driver**<br>“Wellington our capital city is windy.” How many commas are missing? 3 / 2 / 1 → **2** | Y5 SGP.P6 |
| `speech-y5` | Punctuating speech | Which one is written correctly? “Wait,” said Tama. / “Wait”, said Tama. / “Wait” said Tama. → **“Wait,” said Tama.**<br>“Where is my shoe__” asked Lily. What goes in the gap? , / . / ? → **?**<br>Which one is written correctly? Tama said “Wait”. / Tama said, “Wait.” / Tama said, “wait.” → **Tama said, “Wait.”** | Y5 SGP.P7 |
| `show-feelings` | Words that show actions and feelings | Which one shows that Ana is nervous? Ana bit her nails. / Ana sat down. / Ana ate her lunch. → **Ana bit her nails.**<br>“Give it back!” he __. Which word shows he is angry? whispered / giggled / snapped → **snapped**<br>Which one shows that Tom is tired? Tom waved. / Tom yawned. / Tom laughed. → **Tom yawned.** | Y5 APL.P4 |
| `personification` | Simile, metaphor or personification | “The wind whispered in the trees.” What is this? a simile / personification → **personification**<br>“The lake was like glass.” What is this? a metaphor / personification / a simile → **a simile**<br>“My little brother is a tornado.” What is this? a simile / a metaphor → **a metaphor** | Y5 APL.P5 |
| `text-type` | The best kind of writing for the job | You want to teach someone to make pancakes. What should you write? a set of steps / a poem / a story → **a set of steps**<br>You want more bike racks at school. What should you write? a story / a set of steps / a letter with reasons → **a letter with reasons**<br>You want to share facts about tuatara. What should you write? a recipe / a report / a story → **a report** | Y5 APL.P1 |
| `sort-notes` | Sorting notes for a plan | You are planning a report on tūī. Where does “drinks flax nectar” go? Food / Home / Size → **Food**<br>You are planning a report on tūī. Where does “nests in trees” go? Food / Size / Home → **Home**<br>Which note does not belong under Food? drinks nectar / has white throat feathers / eats insects → **has white throat feathers** | Y5 PLN.P2 |
| `mistake-y5` | Find the mistake | “The boys was running.” Tap the part that is wrong. was / The boys / running → **was**<br>“She could of won.” Tap the part that is wrong. She / won / could of → **could of**<br>“Yesterday we walk to school.” Tap the part that is wrong. to school / walk / Yesterday → **walk** | Y5 REV.P3, REV.P4 |

### Year 6

| id | Skill | Example questions → answers | Practice |
|---|---|---|---|
| `augh-aigh` | Spelling with ough, eigh, aigh and augh | They have a son and a d__ter. Which letters are missing? augh / ough / or → **augh**<br>We drove str__t home. Which letters are missing? eigh / ay / aigh → **aigh**<br>The box w__s ten kilograms. Which letters are missing? ay / eigh / aigh → **eigh** | Y6 SPL.P1 |
| `silent-letters` | Silent letters: kn, mb, sc and wr | I hurt my __ist at netball. Which letters are missing? wr / r / kn → **wr**<br>Cut the paper with __issors. Which letters are missing? s / c / sc → **sc**<br>Can you cli__ that tree? Which letters are missing? mm / mb / m → **mb** | Y6 SPL.P1 |
| `air-are-ear` | The air sound: air, are and ear | A grizzly b__ can climb trees. Which letters are missing? ear / are / air → **ear**<br>We walked up the st__s. Which letters are missing? are / ear / air → **air**<br>Let’s sh__ the pizza. Which letters are missing? ear / are / air → **are** | Y6 SPL.P2 |
| `number-prefixes` | Word beginnings that are numbers | What does tri mean in triangle and tricycle? three / two / ten → **three**<br>A shape with eight sides is an __agon. Which beginning fits? hex / pent / oct → **oct**<br>One hundred years is a __ury. Which beginning fits? oct / cent / dec → **cent** | Y6 SPL.P3 |
| `noun-suffixes` | Word endings: -ment, -ism and -logy | When you enjoy a game, you feel enjoy__. Which ending fits? ment / ism / logy → **ment**<br>The study of living things is bio__. Which ending fits? ism / ment / logy → **logy**<br>Being very brave, like a hero, is hero__. Which ending fits? logy / ism / ment → **ism** | Y6 SPL.P3 |
| `apostrophes-all` | Apostrophes for owners, all kinds | The hats belong to the children. They are the __ hats. children’s / childrens’ / childrens → **children’s**<br>Two teams share a coach. She is the __ coach. team’s / teams / teams’ → **teams’**<br>The dog wagged __ tail. its / it’s → **its** | Y6 SPL.P4 |
| `f-to-ves` | Changing f to ves | One knife, two kni__. Which ending fits? ves / fs / fes → **ves**<br>One leaf, lots of lea__. Which ending fits? fs / fes / ves → **ves**<br>One chief, two chie__. Which ending fits? fes / fs / ves → **fs** | Y6 SPL.P5 |
| `clause-phrase` | Clause or phrase | Is “under the bridge” a phrase or a clause? a phrase / a clause → **a phrase**<br>Is “because we were late” a phrase or a clause? a phrase / a clause → **a clause**<br>Which one is a clause? at the front door / when the bell rang / after the bell → **when the bell rang** | Y6 SGP.P1 |
| `sentence-types` | Simple, compound or complex | Name the kind, count the clauses, spot what makes it so. |
| `describing-phrases` | Describing phrases | “The girl with the red bag ran home.” Which words describe the girl? ran home / with the red bag → **with the red bag**<br>“The house on the hill is empty.” Which words tell you which house? on the hill / is empty → **on the hill**<br>“The dog __ barked at us.” Which words fit? and then / with muddy paws / ran fast → **with muddy paws** | Y6 SGP.P4 |
| `sentence-ends-y6` | Sentence punctuation in longer writing | “The ferry was late. We waited on the wharf Dad bought us chips. They were hot.” Where is a full stop missing? after wharf / after waited / after Dad → **after wharf**<br>“we left at six. the road was icy. We drove slowly.” How many capital letters are missing? 1 / 3 / 2 → **2**<br>“Nobody spoke the door slowly opened.” Which word needs a full stop after it? slowly / spoke / door → **spoke** | Y6 SGP.P5 |
| `commas-y6` | Commas with no help | Which one is written correctly? If it rains, we will stay in. / If it rains we, will stay in. / If, it rains we will stay in. → **If it rains, we will stay in.**<br>Which one is written correctly? Lani who loves maps, led us. / Lani, who loves maps led us. / Lani, who loves maps, led us. → **Lani, who loves maps, led us.**<br>You are telling Nana that tea is ready. Which one is right? Let’s, eat Nana. / Let’s eat, Nana. / Let’s eat Nana. → **Let’s eat, Nana.** | Y6 SGP.P6 |
| `speech-y6` | Speech with no help | Which one is written correctly? “I think,” said Mia, “we are lost.” / “I think” said Mia “we are lost.” / “I think, said Mia, we are lost.” → **“I think,” said Mia, “we are lost.”**<br>Which one is written correctly? “Are you ready,” asked Dad? / “Are you ready”? asked Dad. / “Are you ready?” asked Dad. → **“Are you ready?” asked Dad.**<br>A new person starts to speak. What should you do? leave out speech marks / start a new line / use all capitals → **start a new line** | Y6 SGP.P7 |
| `linking-y6` | Linking words for difference and addition | __ it was late, we kept going. Although / Because / So → **Although**<br>Bats are mammals. __, birds are not. For example / In addition / However → **However**<br>The bus was full. __, it was late. Instead / In addition / For example → **In addition** | Y6 APL.P3 |
| `idioms` | Idioms, alliteration and word pictures | “The test was a piece of cake.” What does this mean? It was easy. / It was tasty. / It was long. → **It was easy.**<br>Which one uses alliteration? a big grey whale / the dog ran home / seven silly seals → **seven silly seals**<br>Which one paints the best picture? We went to the beach. / White foam fizzed on black sand. / The beach was nice. → **White foam fizzed on black sand.** | Y6 APL.P4 |
| `formal-casual` | Formal or casual | You are writing to the mayor. Which is the best start? Dear Mayor / Hey there / Hi mate → **Dear Mayor**<br>Which one is the most formal? Got a quick question! / Hey, can I ask you something? / I would like to ask a question. → **I would like to ask a question.**<br>You are writing to a good friend. Which is the best ending? Kind regards / See you soon! / Yours faithfully → **See you soon!** | Y6 APL.P1 |
| `best-planner` | The best planner for the job | You want to compare two birds. Which planner is best? a Venn diagram / a timeline / a story map → **a Venn diagram**<br>You want to put events in order. Which planner is best? a Venn diagram / a word web / a timeline → **a timeline**<br>You want reasons for and against. Which planner is best? a story map / a list with two columns / a timeline → **a list with two columns** | Y6 PLN.P1 |
| `mistake-y6` | Find the mistake | “Her and Ben went to the pool.” Tap the part that is wrong. to the pool / Her / and Ben / went → **Her**<br>“The dogs ate there dinner.” Tap the part that is wrong. there / The dogs / ate / dinner → **there**<br>“Each of the boys have a bike.” Tap the part that is wrong. Each / of the boys / a bike / have → **have** | Y6 REV.P3 |

## 3. Not ladder material

Spelling from memory (Word Wizards, and the weekly tests in [../spelling-tests/PLAN.md](../spelling-tests/PLAN.md)), rearranging sentences, keyboarding, handwriting, writing whole texts, goals and feedback.
Reading has its own ladders: [../ladder-reading/PLAN.md](../ladder-reading/PLAN.md).

## 4. James's choices

"Yes to all 58", by card, 26 Dec 2026. The first six go first, for teachers only, then the rest.

"Build it all", 26 Dec 2026: the 80 skills a careful check found missing (69 writing and talking, 11 reading), picked from
example questions on a page. The first plan covered Years 4 to 6 only, took reading steps from practices and not knowledge
items, and never looked at Oral Language.

## Help me on every question (26 Dec 2026)

James, after the help review: "Fix it all". Every literacy question now has:

- **Help me:** the skill's steps, then the type's `tip`, then the line's own `clues` (the word in another sentence, a way to remember a
  spelling). `also` is a second card, "Or try this": a word family, or what the names in the choices mean.
- **Show me** and **after a wrong answer:** the answer and why it is right (`why` for the type, or `whys`, one a line in order). The
  browser never has them before: Show me asks the game's server (`type: 'show'`, only for the question they are on), and a wrong
  answer's reply carries them (`end`). A game with its own server needs `onShowMe` on QuestionModal, a `show` action and `endIfWrong`.
- After a wrong answer the box waits for "Got it" (or 20 seconds).
- **Letter names** (`letters: true`): each letter to pick from with its picture; a tap says its name.
- A speaker beside each card and reason, for every year (not only Years 1 to 3).
- Bella reads every help card, and every answer and reason (27 Dec 2026, James: "Yes, record them"). A reason says word parts and te reo
  beats too, so give new ones their sounds in `scripts/literacy_say.py`, and listen to anything with "whaka" in it: a short "a" there
  sounds like a swear word.

A new type needs a `why` or `whys` (literacy.test.ts checks). Write reasons that say what in this question makes the answer right, read
well after "The answer is: …", stay under 130 letters, and put letters talked about in curly quotes so the voice spells them out.

## 5. Built

**The 80 missing skills (26 Dec 2026)**, teachers only: spelling and writing now runs from Year 1 to Year 8, "Talking and listening"
(`talk`) is a new ladder, and 11 steps joined the reading ladders. The 2026 curriculum gives writing and talking no codes, so
their `practice` is its page ("NZC English 2026 p. 54"); never make a code up. Fable answered all 3,211 questions without the
key; everything valid it listed was fixed, and it checked the changed ones again.


All 58 skills (26 Dec 2026; PR 1778), teachers only, in Bite, Paper Boat and Neon Jump.

- `shared/literacy/skills.ts`: the ladder in order (what screens read). `shared/literacy/bank/`: the questions, one file a skill,
  8 types each with 5 or 6 questions; server only (a test keeps it out of `src/`). `pack.ts` picks and makes questions.
- **Adding a skill**: a file in `bank/`, a line in `bank/index.ts`, a row in `skills.ts`, and a row in `shared/report/writing-markers.json`
  (../literacy-markers/PLAN.md). `npx vitest run shared/literacy`, then
  `LADDER_SHOTS=lit:<id> npm run ladder:shots` and look at every picture. Exactly one right answer; a choice has at most 30
  letters (22 or more use the smaller sentence size), so it stays on one line at 360px.
- **Bella reads every question** (James, 26 Dec 2026: she said "long a" as "long uh"; that was the device's own voice). Hear it
  plays `public/voice/literacy/`. `shared/literacy/voice.ts` turns what is shown into what is said ("ey" as "E Y", `__happy` as
  "blank happy"); `scripts/literacy_say.py` gives every word its exact sounds (British, te reo Māori by hand) and stops on a word
  it doesn't know. After changing or adding questions: `WRITE_VOICE_LINES=all npx vitest run shared/literacy/voice.test.ts`, then
  `scripts/literacy-voice.py`, which records only what is missing and listens back to each clip. Delete clips the test calls spare. A new skill may merge before its clips: the device’s voice reads it until then.
- **Open sets of questions** are read back through `openForSubject` (`supabase/functions/_shared/subject.ts`), so an old one gets
  today's help, reasons and recorded lines, not the ones it was made with.
- **Adding a game**: docs/plans/literacy-in-hub/PLAN.md; every game with an open set is joined up already.
- Database (`20261226143730_literacy_progress.sql`): the subject picked, and the records, apart from maths. `literacy_open_to()`
  says who may use it; opening it to pupils means changing that and `src/literacy/switch.ts`.
- Rules: never timed; a type is secure after three right in a row; a skill ticks at 70% of its types; an answer after Help me
  doesn't count; Hear it reads the finished sentence and never the letters to pick; Neon Jump's doors show only a short word.
- Not yet: teacher screens, ladder cheers for literacy, pupils.

## 6. Parts of speech: built (27 Dec 2026 NZ)

James: "Go" to all 14, 27 Dec 2026. Teachers only, like the rest. Bella has recorded every line. “or” is read as the word when the line is about joining
words, and letter by letter when it is about spelling (`joiningWords` in `shared/literacy/voice.ts`). Fable answered all 560 questions without the key and matched it every time;
what it listed was fixed. 14 skills that teach the names (the examples below are from the plan; the bank files are what is asked). Picks page: https://claude.ai/artifact/RdqdXkgAC9UcgQ7MJZsvs5
(slug `c78012a0-47f4-4751-a957-7f756ab99e3c`, collection `picks`). Source: `/mnt/project-files/parts-of-speech/`.

The curriculum has no list of parts of speech; the names turn up inside other lines. It explains nouns and verbs in passing (pp. 47, 56),
what an adverb is (Year 6, p. 69) and predicate nouns and adjectives (Year 8, p. 81). It never names prepositions, or common and
proper nouns, so those years are Claude's suggestion. "taught" = the curriculum teaches it, "used" = its words are there but
pupils aren't asked to name them, "extra" = not asked for by name.

| id | Skill | Year | Page | Curriculum | Example questions → answers |
|---|---|---|---|---|---|
| `naming-doing` | Naming words and doing words | 1 | 56 | taught | “The dog barks.” Which word is the naming word? barks / dog / The → **dog**<br>“Mia jumps.” Which word is the doing word? jumps / Mia → **jumps**<br>The __ is asleep. Which naming word fits? cat / jumped / sang → **cat** |
| `nouns-verbs` | Nouns and verbs | 2 | 47 | used | What is a noun? a doing word / a joining word / a naming word → **a naming word**<br>“The bird sang loudly.” Which word is a noun? bird / loudly / sang → **bird**<br>“The girl kicked the ball.” Which word is a verb? ball / girl / kicked → **kicked** |
| `adjectives` | Adjectives | 2 | 56 | used | “I patted the soft kitten.” Which word is an adjective? kitten / patted / soft → **soft**<br>“The soup was hot.” Which word is an adjective? hot / soup / was → **hot**<br>“The spider has long legs.” Which noun does “long” describe? legs / spider → **legs** |
| `being-verbs` | Verbs that aren’t actions: is, are, have | 3 | 56 | used | “Koro is happy.” Which word is the verb? happy / is / Koro → **is**<br>“The clouds were grey.” Which word is the verb? clouds / grey / were → **were**<br>“We have two cats.” Which word is the verb? cats / have / two → **have** |
| `proper-nouns` | Common and proper nouns | 3 | 56 | used | Which word is a proper noun? city / river / Wellington → **Wellington**<br>“My friend Sione has a dog.” Which word is a proper noun? dog / friend / Sione → **Sione**<br>Which noun always needs a capital letter? monday / morning / week → **monday** |
| `adverbs` | Adverbs that tell how | 3 | 56 | used | “Leo quietly shut the door.” Which word is an adverb? door / quietly / shut → **quietly**<br>“The kererū flew slowly.” Which verb does “slowly” tell us about? flew / kererū → **flew**<br>She sang __. Which adverb fits? beautiful / beautifully / beauty → **beautifully** |
| `conjunctions` | Conjunctions | 3 | 56 | used | What does a conjunction do? describes a thing / joins words or ideas / names a thing → **joins words or ideas**<br>“I ran, but I missed the bus.” Which word is a conjunction? but / missed / ran → **but**<br>“We went home because it rained.” Which word is a conjunction? because / home / rained → **because** |
| `pronouns` | Pronouns | 4 | 51 | extra | “Hana was cold, so she went inside.” Which word is a pronoun? cold / Hana / she → **she**<br>Ben and Ari are late. __ missed the bus. Which pronoun fits? He / Them / They → **They**<br>Dad gave the book to Mia and __. Which pronoun fits? I / me → **me** |
| `prepositions` | Prepositions | 4 | 69 | extra | “The cat hid under the bed.” Which word is a preposition? bed / hid / under → **under**<br>We have netball __ Monday. Which preposition fits? at / in / on → **on**<br>“The keys fell behind the couch.” What does “behind” tell you? when they fell / where they fell / who dropped them → **where they fell** |
| `word-type-endings` | Endings that change the word type | 5 | 67 | taught | “teach” is a verb. Which word is a noun? taught / teacher / teaches → **teacher**<br>“danger” is a noun. Which word is an adjective? dangerous / dangerously / dangers → **dangerous**<br>“careful” is an adjective. Which word is an adverb? carefully / careless / cares → **carefully** |
| `one-word-two-jobs` | One word, two jobs | 5 | 67 | extra | “We went for a walk.” What is “walk” here? a noun / a verb → **a noun**<br>“I water the plants.” What is “water” here? a noun / a verb → **a verb**<br>Which one uses “light” as an adjective? My bag is light. / Please light the fire. / Turn on the light. → **My bag is light.** |
| `adverbs-y6` | Adverbs: how, when, where and how much | 6 | 69 | taught | “Yesterday, we swam slowly.” Which adverb tells you when? slowly / Yesterday → **Yesterday**<br>“The very old ferry left late.” Which adverb tells you how old? ferry / late / very → **very**<br>“Ari ran fast.” What is “fast” here? a verb / an adjective / an adverb → **an adverb** |
| `parts-of-speech` | Name the part of speech | 6 | 69 | extra | “They crept past the guard.” What part of speech is “They”? a noun / a pronoun / a verb → **a pronoun**<br>“The shy tuatara hid under a log.” Which word is a preposition? hid / shy / under → **under**<br>“Nan baked bread, and we ate it.” What part of speech is “and”? a conjunction / a preposition / an adverb → **a conjunction** |
| `after-is` | Nouns and adjectives after “is” | 8 | 81 | taught | “Tama became captain.” Which word is the linking verb? became / captain / Tama → **became**<br>“The water looks cold.” What is “cold” here? a linking verb / a predicate adjective / a predicate noun → **a predicate adjective**<br>“My aunty is a pilot.” What is “pilot” here? a linking verb / a predicate adjective / a predicate noun → **a predicate noun** |
