-- The furthest place on the maths ladder could not be saved past step 200 (second review, 23 Dec 2026).
-- `ladder_places.rank` was checked "between 0 and 200" when the ladder had about 100 skills. It now has 249, so
-- record_ladder_place failed for any pupil reaching the last skills ("place: not updated"; 43 failed saves on 23 Dec).
-- The cap is only a sanity check. It is now 1000, and scripts/ladder-rank-cap.test.ts fails long before the ladder gets there.
-- Nothing is deleted: the old check is swapped for a wider one, so every saved row still passes.
alter table public.ladder_places
  drop constraint ladder_places_rank_check,
  add constraint ladder_places_rank_check check (rank between 0 and 1000);
