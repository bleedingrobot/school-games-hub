# 10. Removing a game

For a thread asked to take a game off the site, hide it, or delete it. Worked example: Little Lines (`lines`), removed and deleted 21 Dec 2026 NZ in PR #1555 with [`20261221122155_lines_drop.sql`](../../supabase/migrations/20261221122155_lines_drop.sql).

## 1. Pick the level (question card first)

There are three levels, from gentlest to strongest. Unless James's message already names one ("remove and delete" = level 3), ask him on a question card, with what each level means for pupils, and recommend the gentlest one that does what he wants.

| Level | What pupils see | What is kept | Undo |
|---|---|---|---|
| **1. Hide** | The card goes from home and search. | Everything: code, saves, achievements, trophies. | Set the switch back to `true`. |
| **2. Take the code off** | Same as hide. | The database (saves, earned achievements and trophies, tables). | Revert the PR. |
| **3. Delete everything** | Same as hide; achievements and trophies from the game vanish from profiles. | Nothing but the old migration files. | None. **Needs James's yes on a card.** |

Before the card, count what level 3 would delete, read-only, and put the numbers on the card ("1 save, nothing earned"):

```sql
select (select count(*) from public.<id>_saves) as saves,
       (select count(*) from public.achievements a join public.achievement_types t on t.id = a.achievement where t.game = '<id>') as achievements,
       (select count(*) from public.trophies x join public.trophy_types t on t.id = x.trophy where t.game = '<id>') as trophies,
       (select count(*) from public.game_points where game = '<id>') as points,
       (select count(*) from public.scored_games where game = '<id>') as goes;
```

Check the table and column names in the game's migration first. A teacher who only wants it gone for their class uses the teacher switch on the Games tab: no code change.

## 2. Level 1: hide

One small PR:
- `const <ID>_ON = false` in `src/games/<id>/switch.ts`.
- A game with a hub file (`shared/<id>/hub.ts`): keep the file while its data stays. Take its `news` lines that invite pupils to it out (the hub file needs one line, so set its `until` to yesterday). For an older game, take the id out of `NEW_GAMES` (`src/data/newGames.ts`) and any What's new line that invites pupils to it (`src/news/hubNews.ts`).
- Add its id to the switched-off list (`['kingdom']`) in `src/games/registry.test.ts`.
- Plan's Status line: "Hidden <date> (PR #n), code and data kept."

The server function and tables stay, so a pupil with the address gets "not switched on" if the function checks the teacher switch (it should: [5-server-and-saving.md](5-server-and-saving.md)).

## 3. Level 2: take the code off

1. **Find every file the game touched.** The build PR and every later PR for it:
   ```sh
   gh api 'repos/bleedingrobot/school-games-hub/pulls/<n>/files?per_page=100&page=1' --jq '.[] | "\(.status) \(.filename)"'
   git log --oneline --all -- 'src/games/<id>/' 'shared/<id>/' 'supabase/functions/<id>/'
   ```
   Then search for the id so nothing added later is missed: `git grep -n -i -E "<id>|<Name>" -- ':!supabase/migrations'`.
2. **Delete the game's own files.** Usually: `src/games/<id>/`, `shared/<id>/`, `supabase/functions/<id>/`, `public/<id>/`, `public/voice/<id>/`, `preview/<id>/`, `vendor/<engine>/`, `src/data/<id>*.ts`, `scripts/<id>*`, `src/assets/home/<id>.webp` and `<id>-small.webp`, its trophy pictures in `src/avatar/art/trophies/`, its quest pictures in `src/quests/art/`, `supabase/tests/database/<id>.test.sql`, and the docs `docs/<ID>-PLAN.md`, `docs/<ID>-ART-PLAN.md`, `docs/<id>-art/`, `docs/<id>-trophies-art/`.
3. **Undo its lines in shared files** (each was a one-line add, so take the line out):
   - `src/data/games.ts` (switch column), `src/games/registry.test.ts` (every list), `src/data/newGames.ts`, `src/data/unlimitedTurns.ts`
   - `src/news/hubNews.ts` (its What's new lines), `src/teacher/pulse/games.ts` (`UNITS`), `src/avatar/paintedArt.ts`
   - A game with a hub file is in none of these lists (deleting `shared/<id>/` takes it out of all of them); also delete `docs/privacy/<id>.md` and `docs/<id>-quests-art/`. For an older game: `shared/quests/kinds.ts`; its rows in `docs/quests-art/config.json` and `picks.json`; its rows in `docs/CLASS-QUESTS-PLAN.md`
   - `vite.game-preview.config.ts`, `package.json` scripts, `.gitignore` (built engine folders), `shared/README.md`, `docs/PRIVACY-SUMMARY.md`
   - Class Live game: its `LIVE_GAMES` entry and any room code under `cloudflare/classlive-edge/`.
4. **Never touch a migration that has already run on live** (the game's own migration and any later one that mentions it). Level 2 leaves the database alone, so shared functions that read the game's tables keep working.
5. **The deployed server function stays** on Supabase after its folder is deleted: the publish only deploys, it never removes. It does nothing once the site stops calling it. Leave it, and say so in the PR.
6. `npm run typecheck`, `npm run test:changed`, `npm run build`. `src/games/art.test.ts` fails on a spare or missing home picture, `scripts/game-guide.test.ts` on a dead link to the game's docs.

## 4. Level 3: delete everything (after James's card)

Do level 2, plus a drop migration in the same PR. Copy [templates/drop-migration.sql](templates/drop-migration.sql) and fill it in from the game's own migration(s).

- **Number** from `node scripts/migration-numbers.mjs`, name `<number>_<id>_drop.sql`.
- **Order:** rows in shared tables first, children before parents: `quest_days`, `quest_wins`, `quest_rewards`, `class_quests`, `quest_kinds`; `trophies`, `trophy_types`; `achievement_types` (earned `achievements` go with it, by cascade), `achievement_measures`; `game_points`, `scored_games`; `hub_games`. Then take the game's block out of shared functions, then drop its functions, then its tables (their triggers and indexes go with them), then trigger functions, then `alter table public.app_settings drop column <id>_enabled`.
- **Shared functions with a block for the game** (`teacher_progress_other_games`, `pulse_plays`, `teacher_junior_classes`, `teacher_foundational_class` and any other the game's migration edited): edit the **live** body with the `pg_temp.edit_function` exact-match helper in the template, never by pasting an old copy over it (other games' blocks were added since). Find them with `git grep -l "<id>" supabase/migrations/` and check live with `select pg_get_functiondef('public.<fn>(<args>)'::regprocedure) like '%<id>%';`.
- **Destructive marker:** the file needs `-- live-ok: destructive`, added only after the card ([8-going-live.md](8-going-live.md) step 1).
- **Shared database tests** keep a lowest-allowed total of quests and achievements so none vanish by accident: lower it in `class_quests_more.test.sql` and `progress_access.test.sql`, and fix `security.test.sql` (its function names) and any other the database checks show.
- **Test on a scratch copy** built from `main`'s migrations plus yours ([7-testing.md](7-testing.md)), never on live. Don't run the drop by hand on live, through the Supabase connector or otherwise: the merge applies it.

## 5. Merge and check

Follow [8-going-live.md](8-going-live.md): update from `main` right before merging (this PR touches shared files), merge when green, then check the "Test and publish" run on `main` went green. Then:
- The card is gone on https://gameshub.nz (home and search).
- Level 3: `select to_regclass('public.<id>_saves');` is null and `select count(*) from public.hub_games where id = '<id>';` is 0.
- Other games' Progress columns and the Pulse tab still load for a teacher.

## 6. Write it down

- The plan's Status line, if the plan is kept elsewhere (or the PR body, if the plan was deleted): "Removed <date> NZ (PR #n), level <1/2/3>."
- Project memory: update the game's note (description says REMOVED, why, what not to rebuild, lessons for a replacement). Take it off any list of live games in memory or `docs/`.
- The Games Hub Prompts board: mark its open prompts done or dropped.
- The "Games Hub Pulse" dashboard (old account, can't be edited from here): note in the PR that its row can go.
