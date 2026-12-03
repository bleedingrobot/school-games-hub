-- Year 1 maths tagged in the database too, like Years 4 to 8. One row per question type of the Year 1 ladder skills
-- (docs/plans/ladder-y1/PLAN.md) in maths_content_years. Kept in step with shared/maths/skillPacks/y1*.ts by shared/maths/y78.test.ts.

-- The table took Years 4 to 8; it now takes Year 1 as well (and 2 and 3, for the Year 2 and 3 reviews). Nothing in it changes.
alter table public.maths_content_years drop constraint maths_content_years_year_check;
alter table public.maths_content_years add constraint maths_content_years_year_check check (year between 1 and 8);

insert into public.maths_content_years (question_key, skill, skill_label, year) values
  ('ba1:after', 'before-after-20', 'The number before and after (to 20)', 1),
  ('ba1:before', 'before-after-20', 'The number before and after (to 20)', 1),
  ('ba1:gap', 'before-after-20', 'The number before and after (to 20)', 1),
  ('rep1:next', 'pattern-repeat', 'Repeating patterns of three', 1),
  ('rep1:gap', 'pattern-repeat', 'Repeating patterns of three', 1),
  ('day1:after', 'days-week', 'Days of the week', 1),
  ('day1:before', 'days-week', 'Days of the week', 1),
  ('day1:tomorrow', 'days-week', 'Days of the week', 1),
  ('ord1:next', 'ordinals', 'First, second, third … tenth', 1),
  ('ord1:row', 'ordinals', 'First, second, third … tenth', 1),
  ('shp1:name', 'shapes-2d-3d', 'Naming flat and solid shapes', 1),
  ('shp1:sides', 'shapes-2d-3d', 'Naming flat and solid shapes', 1),
  ('shp1:solid', 'shapes-2d-3d', 'Naming flat and solid shapes', 1),
  ('oc1:read', 'oclock', 'O’clock times', 1),
  ('oc1:digital', 'oclock', 'O’clock times', 1),
  ('oc1:later', 'oclock', 'O’clock times', 1),
  ('teen1:add', 'teens-add', 'Adding and taking away in the teens, and zero', 1),
  ('teen1:sub', 'teens-add', 'Adding and taking away in the teens, and zero', 1),
  ('teen1:zero', 'teens-add', 'Adding and taking away in the teens, and zero', 1),
  ('cnt1:on', 'count-on-back-100', 'Counting on and back in ones to 100', 1),
  ('cnt1:back', 'count-on-back-100', 'Counting on and back in ones to 100', 1),
  ('cnt1:next', 'count-on-back-100', 'Counting on and back in ones to 100', 1),
  ('reo1:read', 'te-reo-20', 'Numbers in te reo to 20', 1),
  ('reo1:say', 'te-reo-20', 'Numbers in te reo to 20', 1),
  ('grp1:groups', 'equal-groups-20', 'Equal groups and sharing to 20', 1),
  ('grp1:share', 'equal-groups-20', 'Equal groups and sharing to 20', 1),
  ('grp1:howmany', 'equal-groups-20', 'Equal groups and sharing to 20', 1);
