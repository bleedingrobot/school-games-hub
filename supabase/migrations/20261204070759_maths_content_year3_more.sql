-- Year 3 batch 2 (fractions, time facts, units, area) tagged like the batch 1 number skills (docs/plans/ladder-y3/PLAN.md).
-- Kept in step with shared/maths/skillPacks/y3Measure.ts by shared/maths/y78.test.ts.

insert into public.maths_content_years (question_key, skill, skill_label, year) values
  ('fn3:shaded', 'fraction-names', 'Naming fractions from a picture', 3),
  ('fn3:unshaded', 'fraction-names', 'Naming fractions from a picture', 3),
  ('fn3:whole', 'fraction-names', 'Naming fractions from a picture', 3),
  ('cf3:on', 'count-fractions', 'Counting in fractions up to 1', 3),
  ('cf3:back', 'count-fractions', 'Counting in fractions up to 1', 3),
  ('hw3:half', 'fraction-half-whole', 'Fractions that are a half or a whole', 3),
  ('hw3:whole', 'fraction-half-whole', 'Fractions that are a half or a whole', 3),
  ('hw3:bottom', 'fraction-half-whole', 'Fractions that are a half or a whole', 3),
  ('ar3:count', 'area-squares', 'Area by counting squares', 3),
  ('tf3:short', 'time-facts', 'Time facts to know', 3),
  ('tf3:long', 'time-facts', 'Time facts to know', 3),
  ('un3:length', 'units-y3', 'Choosing cm or m, g or kg, mL or L', 3),
  ('un3:mass', 'units-y3', 'Choosing cm or m, g or kg, mL or L', 3),
  ('un3:capacity', 'units-y3', 'Choosing cm or m, g or kg, mL or L', 3)
on conflict do nothing;
