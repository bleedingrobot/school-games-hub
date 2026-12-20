-- Rugby Goal Kick goal bonus (docs/RUGBY-PLAN.md; James, 21 Dec 2026 NZ: "Bonus question after each goal"): a fourth maths
-- moment, `bonus`, asked after every goal in Match and Daily (a right answer adds 1 point to the match score). The server
-- keeps a tally of bonuses won (rugby_saves.bonus) and one new achievement counts it. The functions below are the
-- newest bodies from 20261221053429_rugby.sql with `bonus` added; grants stay as they were (create or replace keeps them).

alter table public.rugby_saves add column bonus integer not null default 0 check (bonus >= 0);

create or replace function public.rugby_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('tip', t.tip, 'retry', t.retry, 'ball', t.ball, 'bonus', t.bonus,
                                                                  'visits', t.visits, 'days', t.days))
          from public.rugby_saves t where t.player = rugby_load.player);
end;
$$;

create or replace function public.rugby_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('tip', 'retry', 'ball', 'bonus') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.rugby_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = rugby_claim.player and t.seed = rugby_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.rugby_saves as s (player) values (rugby_claim.player) on conflict on constraint rugby_saves_pkey do nothing;
  update public.rugby_saves s
  set tip = s.tip + case when right_answer and activity = 'tip' then 1 else 0 end,
      retry = s.retry + case when right_answer and activity = 'retry' then 1 else 0 end,
      ball = s.ball + case when right_answer and activity = 'ball' then 1 else 0 end,
      bonus = s.bonus + case when right_answer and activity = 'bonus' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = rugby_claim.player;

  if done then
    update public.rugby_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

create or replace function public.rugby_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'rugby_tip_maths_right', t.tip, 'rugby_retry_maths_right', t.retry, 'rugby_ball_maths_right', t.ball, 'rugby_bonus_maths_right', t.bonus,
    'rugby_visits', t.visits, 'rugby_days', t.days)
    from public.rugby_saves t where t.player = who),
    jsonb_build_object('rugby_tip_maths_right', 0, 'rugby_retry_maths_right', 0, 'rugby_ball_maths_right', 0, 'rugby_bonus_maths_right', 0,
                       'rugby_visits', 0, 'rugby_days', 0))
$$;

create or replace function public.teacher_rugby_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('tip', t.tip, 'retry', t.retry, 'ball', t.ball, 'bonus', t.bonus,
                                    'visits', t.visits, 'days', t.days, 'lastPlayed', t.updated_at)
          from public.rugby_saves t where t.player = student);
end;
$$;

insert into public.achievement_measures (measure) values ('rugby_bonus_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('rugby-bonus10', 'rugby', 'Bonus Boot', '👟', 'rugby_bonus_maths_right', 10, 9, 'Win 10 goal bonuses.', 2);
