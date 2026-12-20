-- Whisker Trap's cheese spell (James, 20 Dec 2026 NZ: "maths question to turn cats into cheese"): during a level, once a
-- level, a right ladder answer turns every cat on the board into cheese. A fifth maths moment, `cheese`, with its own tally
-- and the Say Cheese! achievement. Replaces only Whisker Trap's own functions (20261220190653_whisker.sql): the same bodies
-- plus the cheese tally.

alter table public.whisker_saves add column cheese integer not null default 0 check (cheese >= 0);

create or replace function public.whisker_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('life', t.life, 'bonus', t.bonus, 'nap', t.nap, 'wear', t.wear, 'cheese', t.cheese,
                                                                  'visits', t.visits, 'days', t.days))
          from public.whisker_saves t where t.player = whisker_load.player);
end;
$$;

create or replace function public.whisker_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('life', 'bonus', 'nap', 'wear', 'cheese') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.whisker_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = whisker_claim.player and t.seed = whisker_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.whisker_saves as s (player) values (whisker_claim.player) on conflict on constraint whisker_saves_pkey do nothing;
  update public.whisker_saves s
  set life = s.life + case when right_answer and activity = 'life' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      nap = s.nap + case when right_answer and activity = 'nap' then 1 else 0 end,
      wear = s.wear + case when right_answer and activity = 'wear' then 1 else 0 end,
      cheese = s.cheese + case when right_answer and activity = 'cheese' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = whisker_claim.player;

  if done then
    update public.whisker_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

create or replace function public.whisker_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'whisker_life_maths_right', t.life, 'whisker_bonus_maths_right', t.bonus, 'whisker_nap_maths_right', t.nap,
    'whisker_wear_maths_right', t.wear, 'whisker_cheese_maths_right', t.cheese,
    'whisker_visits', t.visits, 'whisker_days', t.days)
    from public.whisker_saves t where t.player = who),
    jsonb_build_object('whisker_life_maths_right', 0, 'whisker_bonus_maths_right', 0, 'whisker_nap_maths_right', 0,
                       'whisker_wear_maths_right', 0, 'whisker_cheese_maths_right', 0,
                       'whisker_visits', 0, 'whisker_days', 0))
$$;

create or replace function public.teacher_whisker_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('life', t.life, 'bonus', t.bonus, 'nap', t.nap, 'wear', t.wear, 'cheese', t.cheese,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.whisker_saves t where t.player = student);
end;
$$;

insert into public.achievement_measures (measure) values ('whisker_cheese_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('whisker-cheese5', 'whisker', 'Say Cheese!', '🪄', 'whisker_cheese_maths_right', 5, 9, 'Turn the cats into cheese with the cheese spell 5 times.', 2);

revoke execute on function
  public.whisker_load(uuid), public.whisker_claim(uuid, text, integer, boolean, text), public.whisker_counts(uuid),
  public.teacher_whisker_student(uuid)
from public, anon, authenticated;
grant execute on function public.teacher_whisker_student(uuid) to authenticated;
grant execute on function public.whisker_load(uuid), public.whisker_claim(uuid, text, integer, boolean, text) to service_role;
