---
name: ladder-100
description: Century Club (id century): daily 100 ladder questions page, ALL stages L1-L8 LIVE and on for pupils 3 Dec 2026 NZ (PRs #1125-#1136)
metadata:
  type: project
---

2 Dec 2026: James asked for a daily-100 ladder questions page. He named it **Century Club** (code id `century`); use that name everywhere. Choices: 100 a day with 25/50/75 checkpoints; "push on" = build all stages L1-L8 to live without stopping.

Plan: docs/plans/ladder-100/PLAN.md. PR #1125 (branch claude/project-thread-1vfnlc). Page /century, CENTURY_ON true (PR #1130).

LIVE 3 Dec 2026 NZ: L1 server fn supabase/functions/century + migration 20261203060131_century.sql; L2 page src/century/; L3 awards 20261203062940_century_awards.sql (34 achievements, 4 trophies, 10 special titles century-*, 4 frames CENTURY_FRAMES / century_frame_ids()); L4 Century Chests 20261203063340_century_chests.sql (quest_rewards source 'century', reward 'chest', opened in My rewards for a Bonus Turns Day or coin pouch).

James, 3 Dec 2026: test-suite limit stays at 650 ("No, trim other tests"); make room by folding weaker tests, don't raise it.

2 Dec 2026 evening NZ: GitHub Actions stopped triggering for all PRs (GitHub outage, not billing). Don't push empty commits to retrigger.

Also LIVE 3 Dec: My ladder panel on the page (#1131); L5/L6 ladder-only looks in 17 games (#1133): list shared/century/unlocks.ts, my_century_days(), <CenturyLock> + useCenturyDays() in src/century/unlocks.tsx, picks kept on the device (localStorage), Rungo is a Monster Book den buddy (not a battle monster), Iron's Ladder Stripe is a row in the Garage Decals tab; Rename Scroll every 10th chest. L7 paintings docs/century-looks-art/config.json (5 being repainted 3 Dec: bow, mine lamp, goblin hero, iron stripe, kiwi party hat). L8 (#1136): Pulse row (also added Century + Iron Thunder to the Pulse dashboard artifact's six queries), 25 Century answers open Training before games, teacher Games-tab switch, Progress "Century Club / this week" column (teacher_century_week).

3 Dec 2026: James asked to unskip his own ladder skills; cleared ladder_places for his own teacher account ([removed]). A look-alike pupil account ([removed]) was cleared by mistake and restored the same morning (fraction-bonds rank 45, placement facts-10). Only James's account is [removed].

3 Dec: Century Chests open on the Century page itself ("🧰 My Century rewards", src/century/ChestWaiting.tsx, PR #1138); side skills no longer show as skipped (#1137).

James, 3 Dec: chest turns = DOUBLE the normal allowance, not unlimited (bonus_turns.double, settings_of double_days, double_today/turns_today, isDoubleFor/turnsToday; all 13 games, PR #1139). Century Club is a home card next to Training, not in the top bar (no home strip). James, 3 Dec: Past steps are practice only: never count to the 100, chests, looks days or the Training-lock 25 (handler counts=false for pick past, PR #1141).

Related: [[training-on-ladder]], [[hero-titles]], [[help-me-plan]].
