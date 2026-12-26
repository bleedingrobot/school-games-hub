# Weekly spelling tests

James, 26 Dec 2026, by card: "Build it, Years 4 to 6 first" (the school's draft lists, teachers only until he opens it to a class)
and "Only Bella" (one voice throughout; a new word waits for a recording run). The school's draft lists "can go in public code".

## How a week goes

1. A teacher sets a week on the class's **Spelling** tab: one of the school's weeks, their own words, or both. Each word is on the
   green (easiest), blue or red list, or on more than one. Each student has one list; blue until a teacher changes it.
2. **First try** (can be left out): the student spells every word once. Only the words they miss go into practice.
3. **Practice**: the Word Wizards steps (hear, build, spell, write it in its sentence), up to six words at a time, least practised first.
4. **Test**: open from when the teacher opens it until they close it. Bella says the word, a sentence and the word again, as often as
   asked. No timer. Each word saves as it goes, so a refresh carries on. Marks come only at the end.
5. **Comebacks**: a word missed in a test is in the next one (up to 3), then once more about three weeks later. Right both times: won back.
6. The teacher sees who has done it, what was typed and the words to teach again, can change a mark, and can let one student go again.

### The daily plan

James, 27 Dec 2026, by card: "Yes, but teachers choose". Each week starts with this plan, and a teacher can swap or turn off any day, any
time until the test opens (or stop the plan for a week, which then works as above):

| Day | Activity | What it is |
|---|---|---|
| Monday | First try | Step 2 above |
| Tuesday | Build the words | The week's rule, then hear, build and spell |
| Wednesday | Word Eater game | Find the letters he bit out of each word, then spell it to win it back (`WordEater.tsx`) |
| Thursday | Words in sentences | Spell each word into its sentence, then write two sentences in their book (nothing is typed or kept) |
| Friday | Test | It still waits for the teacher to open it |

"All the steps" (step 3) is there to swap in. The first try has to come first and the test last.

- A day opens on its own date (New Zealand time) and stays open. A missed day is done next, before the later ones.
- Each activity takes six words: the ones missed in the first try, least practised first, then the rest of the list. So a student who
  knew every word still has something each day.
- A week isn't shown to students before its Monday, so weeks can be set ahead.
- The teacher sees who has done which day ("Each day" in the results).
- Weeks set before the plan existed have none; "Add a daily plan" gives them one.

Rules: students never see a colour, a rank or anyone else's words. A finished test is evidence for a practice, never proof of it.
Capitals only count in a word that needs one; macrons, apostrophes, hyphens and spaces always count.

## Where things are

- `shared/spelling/`: `weeks.ts` (the lists, with our own rules), `words.ts` (every word, its parts and sentence), `voice.ts` (clip names,
  which never show the word), `marks.ts` (what a slip was, American spellings, reading a pasted list), `decoys.ts` (wrong tiles).
- `shared/spelling/days.ts` and `supabase/migrations/20261227071330_spelling_days.sql`: the daily plan. Both have its rules.
- `src/spelling/`: the student page (`/spelling`), the test, practice, the home page card. `src/teacher/spelling/`: the teacher's tab.
- `supabase/migrations/20261226200002_spelling_tests.sql`: the tables (nothing can be read directly) and every rule about who may do what.
  A student's browser is never sent a test's words before it is finished.
- Practice uses `WizardSession` from `src/literacy/word-wizards/WordWizards.tsx`; Word Wizards itself is still a try-out page.
- A teacher tries a week as a student from the tab (`/spelling?week=…&colour=…`). Their goes are never in the results.

## Opening it to a class

A school admin taps "Open it to this class" on the Spelling tab. Nothing else needs changing, and closing it loses nothing.

## Recording a new word

Teachers' requests wait in `spelling_asks` (word and sentence). To add them:

1. Check the New Zealand spelling and write a sentence that has the word once and makes its meaning clear. No students' names.
2. Add `word|p/ar/t/s|Sentence.` to `shared/spelling/words.ts`.
3. `WRITE_VOICE_LINES=1 npx vitest run shared/spelling`, then `scripts/literacy-voice.py --folder spelling` (its top comment says how to
   set up Kokoro; it records only what is missing). A word it can't say goes in `scripts/literacy_say.py`.
4. Read `public/voice/spelling/doubts-*.txt` and listen to those clips. Publish. The teacher's tab then says the word is recorded.

Changing a word's sentence later doesn't change weeks already set, so keep the old clip while a week uses it (the test in `voice.test.ts`
would ask to delete it: set the week again instead).

## Changed from the drafts

- **Taken out**: intercourse, serial-killer, overferred, bouldering (not an ough word), comfortably-warm, honest-man, space-magician,
  prefix-power, directional-sign, stationery-box, easily-done, crying-shame, lightweight-champion, pediatric-clinician, stationary-car,
  paper-stationery, although-though, passed-by, shouldn't-have, wouldn't-have, couldn't-have, whakapapa-chart, kete-mātauranga and
  marae-stay (whakapapa and mātauranga are there instead), ply, "a" as a tricky word.
- **New Zealand spelling**: neighbour, neighbourhood, neighbourly, colour, counsellor, councillor, paediatric, paediatrician, generalisation,
  reorganising.
- **Macrons**: tūrangawaewae, mātauranga.
- **No hyphen**: safety net, relief worker, tissue paper, raw material, weather forecast, blank cheque, graphic artist, wrecking ball, past
  tense, wholehearted.
- **Wrong sound for the week** (Year 4 week 5, long a spelled ea): breakfast, healthy, pleasant, measure, breathtaking and breakfast-time became
  daybreak, outbreak, breaking, greatly, breakthrough, unbreakable and greatness.
- **Word parts that aren't words** (Year 5 weeks 25 and 26, green): now photo, graph, phone, gram, scope, photos, graphs; and port, report,
  export, import, expect, erupt, tractor, extract.
- **Other slips**: worriest is worried, metaphoric is metaphorical, playfield is playground, un-co-operative is unco-operative. In the Year 6
  week 5 dictation "where comparing" should be "were comparing" (dictations aren't used yet).

## Not yet

Achievements and trophies (planned with the word games' ones, once literacy has them: a whole week done, five whole weeks, the Word Eater
beaten with every word right first go, ten words won back); a class trial; Years 1 to 3, 7 and 8; dictation sentences; a printed list to take home; results on the parent report.
