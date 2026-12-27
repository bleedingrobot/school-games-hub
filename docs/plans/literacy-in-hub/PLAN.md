# Literacy inside the hub maths already uses (27 Dec 2026 NZ)

James: "Get ready for a class, but I want to use as much of games hub maths stuff as possible. I didn't really want a second whole
page with two things to update all the time, this should be fully integrated as much as possible."

One of everything. Only each student's literacy level and results stay apart from their maths ones (`literacy_facts`, and
`shared/literacy/`). Literacy stays teachers only until James opens it to a class. Maths must keep working exactly as it did.

## Stages

1. **Games ask literacy through one shared piece.** `shared/literacy/visit.ts` `withLiteracy` goes round a game's server rules and adds
   Show me and the reason after a wrong answer; `openForSubject` and `subjectContext` (`supabase/functions/_shared/subject.ts`) pick the
   subject. The game's own `shared/<id>/server.ts` knows nothing about literacy. 76 games with an open set, the 21 two-player games
   (`duo`) and Neon Jump. A test in `shared/literacy/literacy.test.ts` plays every one and fails for a new game that isn't joined up.
2. **Older games** that keep questions their own way. Joined: Smash Quest, Boost Ball, Bolt Brawlers, Cinderwatch, Deepglow, Falcon Flight,
   Hearthlight, Reel, Thrill Park, Tiny Town, Toon Flap (short words on its answer gaps) and Harvest Hollow. No Show me in these; a Smash Quest
   adventure already going finishes on its old subject. Not Star Web: it asks no questions (times-table facts are the game).
3. **Students: one home page.** Done. Maths or Literacy (`useSubject`, `src/literacy/subject.ts`) only changes what is asked, which games
   show (`src/literacy/games.ts`; a game with a hub file shows by itself) and which ladder is under them. The word games are cards like any
   other, each with its own address. `/literacy` goes to the home page. `src/literacy/SubjectWords.tsx` says "literacy" where a game's
   words say "maths", on the screen and in the recorded voice.
4. **Students: ladder, cheers, answers counted.** Built. Literacy answers count in `answer_totals` ("literacy") and `maths_days` (`lit:` keys, which
   the maths week leaves out), by a trigger on `literacy_facts`. The ladder pop-ups cheer for the literacy ladder while Literacy is picked
   (`src/literacy/cheers.ts`). A teacher's focus is an ordinary focus whose skills are `lit-<skill id>` (`shared/literacy/focus.ts`): the same table,
   screens and results, all maths or all literacy, and each subject only follows its own. Students pick their own too ("The last gaps").
5. **Teachers: a subject switch** in the class header (`src/teacher/teacherSubject.ts`). Built. This week, Focus, Skill map, Progress markers and the student's page show
   literacy from one call, `teacher_class_literacy` (rules in `src/teacher/literacy/rules.ts`). Pages only maths has (Progress, Videos and so on)
   hide while it is on Literacy. The same tab has the switch that opens literacy to the class: school admins only, and **no class is open
   until James says so**.
6. **Word games save to accounts.** Built. Word Battle, Word Factory, Mega Mech and Word Wizards share one table, `word_game_saves`, and one
   client file, `src/literacy/wordSaves.ts`: each game still writes to the device as it is played, and a copy goes up a few seconds later (each
   game's `SaveKind` says how to join two devices' saves). The server counts finished goes, and gives points (3 a go, first 5 a day),
   achievements, a trophy each and leaderboards. `hub_games.literacy` marks a game as only for people literacy is open to, so
   `hub_games_off()` hides its achievements and points rules from everybody else; in the browser they are `WORD_GAME_LIST` (`src/games/registry.ts`).

7. **Century Club** asks literacy too, in the same daily 100 (docs/plans/ladder-100/PLAN.md, "Literacy").

## Seventeen more games (27 Dec 2026)

James: "Do all the race, build and action puzzle games, also drain maybe, gem keep, mags monsters."

- **Asked by their own server** (`subjectContext`, as in stage 2): Circuit Racer, Iron Thunder, Marble Rush, Mine Runner, Kingdom Keeper, Potion Shop,
  Sky Isles, Star Trader, Archery, Clan Quest, Diamond Drop, Goblin Storm, Royal Decree, Dragon Maths, and Wormholes & Black Holes against friends
  (`space-game`). Signs in the world (Circuit's gates, Marble's tunnels, Trader's junk gates) take a short word with a gap, 3 choices at most.
  Nothing is timed under Literacy, and a right answer earns what a quick one does.
- **Asked in the browser** (Gem Keep, Maths Monsters, Wormholes on one device): the question bank never goes there, so they fetch questions from the
  `literacy` function. It keeps nothing: each question carries its answer sealed (`supabase/functions/_shared/literacyTokens.ts`), an answer is
  marked and saved there once, and the reply has a receipt that Monsters' and Wormholes' checked saves send in place of the maths. The browser's side
  is `src/literacy/asks.ts` (`LiteracyAsks`, a pack like the maths ones). With no internet they say so and let the player try again.
- **Changing subject part way**: unanswered questions change to the subject picked now. Star Trader keeps a second list for the day; Royal Decree swaps the
  riddles still to come (`decree_ask_again`). A Kingdom year, an Isles turn and a clan fight already open finish on their old subject.
- To try one: `PREVIEW=<id> PREVIEW_LITERACY=1 npx vite --config vite.game-preview.config.ts`; Star Trader, Gem Keep, Monsters and Wormholes use `?literacy`.
  Clan Quest has no trial copy that asks questions.
- **Site ids, not server names**: `src/literacy/games.ts` lists a game by its address (`clan-quest`, `dragon-maths`), which isn't always its server
  function's name (`clans`, `lord`). With the server names, those two were missing from the Literacy home page until the play-test below.
- Kingdom Keeper is ready but its card has been off the site since 6 Nov 2026 (Royal Decree took its place).

**Play-test, two signed-in made-up students on a full local copy (27 Dec 2026).** Clan Quest (mines, market, quest, duel, Village Raid, monster week),
Dragon Maths clash, Archery duel and speed round, Sky Isles races, Wormholes with a classmate, and an Iron Thunder live race (trial copy). Fixed:
the two missing games; a duel challenge not showing to a friend already in the Duel Arena; the lobby sending literacy students to the maths warm-up;
Wormholes with friends giving 20 seconds to read a question (60 now, `LITERACY_QUESTION_SECONDS`, moved by the server when it is asked); words
promising a clock or "Quick!" where literacy has none; and three squashed phone layouts (raid siege, lobby choices, race prize).
Only a two-player turn has a clock under Literacy: 60 seconds a round in clan duels and Dragon Maths clashes, and that Wormholes question.

## Groups

Class set-up makes maths groups and literacy groups (27 Dec 2026): the same tables, codes and screens, with `class_groups.subject`. A student is in
at most one group of each subject, and both subjects may use the same name. A focus is only for a group of its own subject; videos are for maths
groups. Screens ask `groupsFor` and `groupOf` (`src/data/classes.ts`). `group` in `teacher_class_detail` and `groupName` in `my_class` are the maths
one; a student sees their literacy group's name only once literacy is open to them.

## The last gaps (27 Dec 2026)

James: "Fill the gaps first".

- **Students choosing their own literacy focus.** One card for both subjects, `src/components/FocusCard.tsx`. The pick is kept in
  `student_literacy_focus`, underneath a teacher's focus; `literacy_focus_of()` falls back to it, so the games and the teacher's screens
  ("Own: ...") follow it. The class switch "Students can choose their own focus" is one switch for both subjects. As in maths, Century
  Club's "My step" follows only a teacher's focus.
- **Parent report** (`src/teacher/ParentReport.tsx`): a student who has done any literacy gets a Literacy part under Maths, from the same
  component, still on one printed page. Everybody else's report is as it was.
- **Today** follows the header's subject switch: who needs help (`MathsHelp.tsx`) and this week's numbers
  (`literacy/LiteracyWeekLines.tsx`). Running focuses show for both subjects.
- **Voice.** `speak()` says "literacy" for "maths" while Literacy is picked (`src/literacy/words.ts`). `voiceLinesSuite` lists each such
  line a second time for games that ask both, so they are recorded with the game's other lines. A question's own words never change
  (`data-own-words` on the question box): "Maths is fun" stays that in a fact or opinion question.

## Try a game with literacy questions

`PREVIEW=<id> PREVIEW_LITERACY=1 npx vite --config vite.game-preview.config.ts`

## Review (27 Dec 2026)

Reviewers who hadn't seen the build checked a running copy, and answered 1,960 questions without the answers (one of every kind). No progress was
lost, and maths asked, marked and saved the same as before. Fixed: literacy answers and skips counted in the maths reports; Help me in one subject
switching off the other's next answer (migration `20261227110144_literacy_review.sql`); a game opened by a link or in a second tab asking
the wrong subject (`src/literacy/SubjectGate.tsx`); a new student on Literacy sent to the maths warm-up; the Students tab showing maths under
Literacy; long texts and pictures pushing the choices off the screen (`data-read` in `src/maths/maths.css`; all 10,057 questions measured at
five sizes); about 40 tips and wordings.

Left as they are: the maths-only games (17 of them joined later the same day: "Seventeen more games"); the 12 older games have no Show me; Spelling has its own class switch. Not used any more, not deleted:
`public.my_literacy()`, and `preview/literacy` overlaps `preview/word-wizards`.
