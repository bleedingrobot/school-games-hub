-- Potion Shop's weekly class quest "Master Brewer": 101 questions in the week, up from 40 (James, 30 Nov 2026 NZ).
-- Wins already made stay (quest_wins is kept; the quest bar reads "won" from it), so nobody loses a finished quest or its
-- reward. Everyone else, in running quests too, now needs 101. shared/quests/kinds.ts has the same number.
insert into public.quest_kinds (id, switch_column, sort, rule, measure, amount) values
  ('potion-total', 'potion_enabled', 171, 'total', 'potion_answers', 101)
on conflict (id) do update set amount = excluded.amount;
