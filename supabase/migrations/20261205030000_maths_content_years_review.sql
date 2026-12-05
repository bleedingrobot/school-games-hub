-- Year level corrections from the curriculum review of 5 Dec 2026: eight ladder skills move to the year the revised NZC
-- teaching sequence (maths-alignment-tool lib/curriculum-data) first teaches them. Telling the time to five minutes, to the
-- minute, and minutes past and to are Year 3 (MS.Y3.MEA.ME.P7); rounding to 10 000 and 100 000, division with a remainder,
-- 24-hour time, chance words and adding fractions with related denominators are Year 5. Kept in step with the ladder by
-- shared/maths/y78.test.ts (a later row for a key replaces an earlier one).

insert into public.maths_content_years (question_key, skill, skill_label, year) values
  ('clock5:read', 'clock-read', 'Telling the time on a clock face', 3),
  ('clock5:words', 'clock-read', 'Telling the time on a clock face', 3),
  ('clk4:read', 'clock-minute', 'Clock to the nearest minute', 3),
  ('pt4:to', 'time-past-to', 'Minutes past and minutes to', 3),
  ('pt4:quarter', 'time-past-to', 'Minutes past and minutes to', 3),
  ('pt4:words', 'time-past-to', 'Minutes past and minutes to', 3),
  ('huge:tenk', 'round-huge', 'Rounding to the nearest 10 000 and 100 000', 5),
  ('huge:hundredk', 'round-huge', 'Rounding to the nearest 10 000 and 100 000', 5),
  ('rem:left', 'remainders', 'Division with a remainder (38 ÷ 5)', 5),
  ('rem:times', 'remainders', 'Division with a remainder (38 ÷ 5)', 5),
  ('t24:to12', 'time-24', '24-hour time', 5),
  ('t24:to24', 'time-24', '24-hour time', 5),
  ('chw:event', 'chance-words', 'Chance words and the 0 to 1 scale', 5),
  ('chw:number', 'chance-words', 'Chance words and the 0 to 1 scale', 5),
  ('fa6:same', 'fraction-add-y6', 'Adding simple fractions (½ + ¼)', 5),
  ('fa6:double', 'fraction-add-y6', 'Adding simple fractions (½ + ¼)', 5)
on conflict (question_key) do update set skill = excluded.skill, skill_label = excluded.skill_label, year = excluded.year;
