-- Paper Plane checkpoints (James, 22 Dec 2026: "can we add Maths check points every 200m"). Every 200 m from the window the
-- plane hangs still for a ladder question; a right answer gives a gust that lasts the rest of the flight. The server marks
-- it like the other moments (activity 'gate'); plane_saves.gates counts the right ones, for two achievements and the
-- Checkpoint Cup (100 checkpoints). Same functions as 20261221202528_plane.sql with gates added; nothing else changes.

alter table public.plane_saves add column gates integer not null default 0 check (gates >= 0);

create or replace function public.plane_load(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version,
                                    'tallies', jsonb_build_object('wind', t.wind, 'extra', t.extra, 'paper', t.paper, 'gates', t.gates,
                                                                  'visits', t.visits, 'days', t.days,
                                                                  'rounds', t.rounds, 'roundDays', t.round_days))
          from public.plane_saves t where t.player = plane_load.player);
end;
$$;

-- Marks one answer of an open visit, once (now also the 'gate' checkpoint question).
create or replace function public.plane_claim(player uuid, seed text, slot integer, right_answer boolean, activity text)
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
  if slot is null or slot < 0 or slot > 19 or right_answer is null or activity not in ('wind', 'extra', 'paper', 'log', 'gate') then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.plane_visits t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      right_count = t.right_count + case when right_answer then 1 else 0 end
  where t.player = plane_claim.player and t.seed = plane_claim.seed and t.open and not (t.marks ? slot::text)
  returning t.id, t.marks, t.questions, t.right_count into v;
  if not found then
    return null;
  end if;
  done := (select count(*) from jsonb_object_keys(v.marks)) >= jsonb_array_length(v.questions);

  insert into public.plane_saves as s (player) values (plane_claim.player) on conflict on constraint plane_saves_pkey do nothing;
  update public.plane_saves s
  set wind = s.wind + case when right_answer and activity = 'wind' then 1 else 0 end,
      extra = s.extra + case when right_answer and activity = 'extra' then 1 else 0 end,
      paper = s.paper + case when right_answer and activity = 'paper' then 1 else 0 end,
      gates = s.gates + case when right_answer and activity = 'gate' then 1 else 0 end,
      visits = s.visits + case when done then 1 else 0 end,
      days = s.days + case when done and s.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else s.last_day end,
      updated_at = now()
  where s.player = plane_claim.player;

  -- The log book check: a right answer after a round stamps it in the log book (at most one counted every 20 seconds).
  if right_answer and activity = 'log' then
    update public.plane_saves s
    set rounds = s.rounds + 1,
        round_days = s.round_days + case when s.last_round_day is distinct from today then 1 else 0 end,
        last_round_day = today,
        last_round_at = now(),
        updated_at = now()
    where s.player = plane_claim.player
      and (s.last_round_at is null or s.last_round_at <= now() - interval '20 seconds');
  end if;

  if done then
    update public.plane_visits t set open = false, finished_at = now(), finished_day = today where t.id = v.id;
  end if;
  return jsonb_build_object('finished', done, 'right', v.right_count);
end;
$$;

create or replace function public.plane_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce((select jsonb_build_object(
    'plane_wind_maths_right', t.wind, 'plane_extra_maths_right', t.extra, 'plane_paper_maths_right', t.paper, 'plane_gate_maths_right', t.gates,
    'plane_visits', t.visits, 'plane_rounds', t.rounds, 'plane_round_days', t.round_days)
    from public.plane_saves t where t.player = who),
    jsonb_build_object('plane_wind_maths_right', 0, 'plane_extra_maths_right', 0, 'plane_paper_maths_right', 0, 'plane_gate_maths_right', 0,
                       'plane_visits', 0, 'plane_rounds', 0, 'plane_round_days', 0))
$$;

create or replace function public.teacher_plane_student(student uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_teacher_of(student);
  return (select jsonb_build_object('wind', t.wind, 'extra', t.extra, 'paper', t.paper, 'gates', t.gates,
                                    'visits', t.visits, 'days', t.days, 'rounds', t.rounds, 'roundDays', t.round_days,
                                    'lastPlayed', t.updated_at)
          from public.plane_saves t where t.player = student);
end;
$$;

insert into public.achievement_measures (measure) values ('plane_gate_maths_right');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('plane-gate1', 'plane', 'Checkpoint!', '🏁', 'plane_gate_maths_right', 1, 9, 'Pass a 200 m checkpoint with a right answer.', 1),
  ('plane-gate25', 'plane', 'Long Hauler', '🛫', 'plane_gate_maths_right', 25, 10, 'Pass 25 checkpoints with right answers.', 2);

-- The Checkpoint Cup: 100 checkpoints passed with right answers.
insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('plane-checkpoint-trophy', 'plane', 'Checkpoint Cup', 'Pass 100 Paper Plane checkpoints with right answers.', 'trophy', 'once', null, 611);

create function public.plane_gate_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.gates >= 100 and (tg_op = 'INSERT' or old.gates < 100) then
    perform public.award_trophy(new.player, 'plane-checkpoint-trophy', '{}'::jsonb);
  end if;
  return null;
exception when others then
  raise warning 'a Paper Plane checkpoint trophy failed (%)', sqlstate;
  return null;
end;
$$;

create trigger gate_trophies_when_saved
after insert or update of gates on public.plane_saves
for each row
execute function public.plane_gate_trophies();

revoke execute on function public.plane_gate_trophies() from public, anon, authenticated;
