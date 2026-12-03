-- Year 3 maths tagged in the database too, like Years 4 to 8. One row per question type of the Year 3 ladder skills
-- (docs/plans/ladder-y3/PLAN.md) in maths_content_years. Kept in step with shared/maths/skillPacks/y3*.ts by shared/maths/y78.test.ts.

-- The table takes Years 1 to 8 (the Year 1 and 2 builds widen it the same way; running this twice changes nothing).
alter table public.maths_content_years drop constraint if exists maths_content_years_year_check;
alter table public.maths_content_years add constraint maths_content_years_year_check check (year between 1 and 8);

insert into public.maths_content_years (question_key, skill, skill_label, year) values
  ('pv3:worth', 'place-1000', 'Place value to 1000', 3),
  ('pv3:make', 'place-1000', 'Place value to 1000', 3),
  ('pv3:split', 'place-1000', 'Place value to 1000', 3),
  ('cmp3:biggest', 'compare-1000', 'Comparing numbers to 1000', 3),
  ('cmp3:smallest', 'compare-1000', 'Comparing numbers to 1000', 3),
  ('cmp3:true', 'compare-1000', 'Comparing numbers to 1000', 3),
  ('cnt3:more', 'count-10-100', 'Counting in 10s and 100s from any number', 3),
  ('cnt3:less', 'count-10-100', 'Counting in 10s and 100s from any number', 3),
  ('cnt3:next', 'count-10-100', 'Counting in 10s and 100s from any number', 3),
  ('oe3:even', 'odd-even-1000', 'Odd and even numbers to 1000', 3),
  ('oe3:odd', 'odd-even-1000', 'Odd and even numbers to 1000', 3),
  ('oe3:next', 'odd-even-1000', 'Odd and even numbers to 1000', 3),
  ('fh3:add', 'facts-hundreds', 'Facts with tens and hundreds (700 + 200)', 3),
  ('fh3:take', 'facts-hundreds', 'Facts with tens and hundreds (700 + 200)', 3),
  ('fh3:missing', 'facts-hundreds', 'Facts with tens and hundreds (700 + 200)', 3),
  ('fh3:cross', 'facts-hundreds', 'Facts with tens and hundreds (700 + 200)', 3),
  ('as3:ones', 'add-sub-1000', 'Adding and taking away to 1000 in your head', 3),
  ('as3:tens', 'add-sub-1000', 'Adding and taking away to 1000 in your head', 3),
  ('as3:hundreds', 'add-sub-1000', 'Adding and taking away to 1000 in your head', 3),
  ('as3:two', 'add-sub-1000', 'Adding and taking away to 1000 in your head', 3),
  ('miss3:add', 'missing-y3', 'Missing numbers and true or false (8 + ? = 15)', 3),
  ('miss3:take', 'missing-y3', 'Missing numbers and true or false (8 + ? = 15)', 3),
  ('miss3:times', 'missing-y3', 'Missing numbers and true or false (8 + ? = 15)', 3),
  ('miss3:true', 'missing-y3', 'Missing numbers and true or false (8 + ? = 15)', 3),
  ('back3:twos', 'count-back-y3', 'Counting back in 2s and 3s', 3),
  ('back3:threes', 'count-back-y3', 'Counting back in 2s and 3s', 3),
  ('pat3:up', 'pattern-y3', 'Growing patterns in 1s and 2s', 3),
  ('pat3:down', 'pattern-y3', 'Growing patterns in 1s and 2s', 3),
  ('pat3:gap', 'pattern-y3', 'Growing patterns in 1s and 2s', 3),
  ('est3:add', 'estimate-y3', 'Estimating by rounding to 10 or 100', 3),
  ('est3:take', 'estimate-y3', 'Estimating by rounding to 10 or 100', 3)
on conflict do nothing;
