-- Doodle Drive: a maths check at the flag (James, 21 Dec 2026: "maths check to finish level"). A course now counts as
-- finished only through a right answer to the flag question: doodle_claim takes a fourth moment, 'flag', and a right one
-- counts the finish (finishes, finish_days: the quests, achievements and the Golden Crayon Trophy read those), at most one
-- every 15 seconds. The server function no longer calls doodle_finish (left in place, unused). Same body as
-- 20261220224048_doodle.sql otherwise.

create or replace function public.doodle_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('turbo', 'tow', 'paint', 'flag') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.doodle_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = doodle_claim.player and t.seed = doodle_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.doodle_saves as s (player) values (doodle_claim.player) on conflict on constraint doodle_saves_pkey do nothing;
  update public.doodle_saves s
  set turbo = s.turbo + case when right_answer and activity = 'turbo' then 1 else 0 end,
      tow = s.tow + case when right_answer and activity = 'tow' then 1 else 0 end,
      paint = s.paint + case when right_answer and activity = 'paint' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = doodle_claim.player;

  -- The flag check: a right answer at the flag finishes the course (at most one counted every 15 seconds).
  if right_answer and activity = 'flag' then
    update public.doodle_saves s
    set finishes = s.finishes + 1,
        finish_days = s.finish_days + case when s.last_finish_day is distinct from today then 1 else 0 end,
        last_finish_day = today,
        last_finish_at = now(),
        updated_at = now()
    where s.player = doodle_claim.player
      and (s.last_finish_at is null or s.last_finish_at <= now() - interval '15 seconds');
  end if;

  if done then
    update public.doodle_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

