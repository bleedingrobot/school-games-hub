-- Magic Attic: Relaxed mode costs one maths question each room (James, 20 Dec 2026: "Each level started in relax mode should
-- ask a question before it starts to enable it", and "At half way through each level it should ask a maths question").
-- New activities `relax` and `half`, which keep no tally. attic_claim is this game's own
-- function (20261220191951_attic.sql); only the activity list changes.

create or replace function public.attic_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('boost', 'rescue', 'bonus', 'relax', 'half') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.attic_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = attic_claim.player and t.seed = attic_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.attic_saves as s (player) values (attic_claim.player) on conflict on constraint attic_saves_pkey do nothing;
  update public.attic_saves s
  set boost = s.boost + case when right_answer and activity = 'boost' then 1 else 0 end,
      rescue = s.rescue + case when right_answer and activity = 'rescue' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = attic_claim.player;

  if done then
    update public.attic_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

revoke execute on function public.attic_claim(uuid, text, integer, boolean, text) from public, anon, authenticated;
grant execute on function public.attic_claim(uuid, text, integer, boolean, text) to service_role;
