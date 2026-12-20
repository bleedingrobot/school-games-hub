-- Atelier Air Hockey: confirming two-player goals (James, 20 Dec 2026: "add check to confirm goal, or prevent ai scoring
-- against you. For multi player just to confirm goal"). Every computer goal can now be blocked with a right answer
-- (activity `saved`, as before), and every two-player goal counts only after a right answer (new activity `goal`, which
-- keeps no tally). hockey_claim is this game's own function (20261220184040_hockey.sql); only the activity list changes.

create or replace function public.hockey_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v record;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('saved', 'room', 'head', 'mallet', 'goal') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.hockey_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = hockey_claim.player and t.seed = hockey_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.hockey_saves as s (player) values (hockey_claim.player) on conflict on constraint hockey_saves_pkey do nothing;
  update public.hockey_saves s
  set saved = s.saved + case when right_answer and activity = 'saved' then 1 else 0 end,
      room = s.room + case when right_answer and activity = 'room' then 1 else 0 end,
      head = s.head + case when right_answer and activity = 'head' then 1 else 0 end,
      mallet = s.mallet + case when right_answer and activity = 'mallet' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = hockey_claim.player;

  if done then
    update public.hockey_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

update public.achievement_types set how = 'Answer right to block a computer goal.' where id = 'hockey-saved1';
update public.achievement_types set how = 'Block 10 computer goals.' where id = 'hockey-saved10';

revoke execute on function public.hockey_claim(uuid, text, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.hockey_claim(uuid, text, integer, boolean, text) to service_role;
