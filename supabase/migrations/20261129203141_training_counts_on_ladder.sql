-- Training answers count on the maths ladder (James, 29 Nov 2026: a pupil with 1,600 Training answers was barely moving up the
-- ladder, because Training kept its own records and only game answers moved the ladder).
--
-- Training already checks each answer against the real fact on the server. From now on the training server function also
-- copies its times-table and division answers (mul:6x7, div:42/6) into the games' shared record (gem_keep_facts), through the
-- one approved saver, record_fact_answers, so they move boxes, the ladder, the skill map and the teacher views exactly as a
-- game answer would (right and quick moves a fact up, wrong knocks it back).
--   * record_training_fact_answers: the server's call for that copy. It marks the transaction as a copy, then calls
--     record_fact_answers.
--   * record_fact_answers: same function and arguments, body copied from 20261126200655_maths_help_me.sql; a copied Training
--     answer is never taken as a Help me answer.
--   * answer_totals_from_facts: same trigger function; a copied Training answer isn't added to the running total again
--     (training_answers' own trigger has already counted it).
--   * Catch-up: Training answers newer than the games' record of that fact are replayed into it, oldest first, so pupils get
--     credit for the Training they've already done. Older ones can't be put back in order, so they are left out.
-- Nothing is dropped or deleted.

create or replace function public.answer_totals_from_facts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(current_setting('hub.training_copy', true), '') = 'on' then
    return null;
  end if;
  if tg_op = 'INSERT' then
    perform public.answer_totals_add(new.player, new.pack, new.attempts, new.correct);
  elsif new.attempts > old.attempts then
    perform public.answer_totals_add(new.player, new.pack, new.attempts - old.attempts, new.correct - old.correct);
  end if;
  return null;
end;
$$;
revoke execute on function public.answer_totals_from_facts() from public, anon, authenticated;

create or replace function public.record_fact_answers(
  player uuid,
  pack text,
  batch_id uuid,
  answers jsonb,
  quick_ms integer,
  fluent_days integer,
  top_box integer,
  min_ms integer default 0
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  a record;
  f public.gem_keep_facts;
  answered timestamptz;
  day date;
  added integer := 0;
  help public.maths_help_pending;
  copying boolean := coalesce(current_setting('hub.training_copy', true), '') = 'on';
begin
  perform public.gem_keep_check_player(player);
  insert into public.fact_answer_batches (player, batch_id) values (player, batch_id) on conflict do nothing;
  if not found then
    return 0;
  end if;
  select * into help from public.maths_help_pending h where h.player = record_fact_answers.player for update;
  for a in
    select e ->> 'key' as key, (e ->> 'correct')::boolean as correct, (e ->> 'ms')::integer as ms,
           (e ->> 'at')::bigint as at, e ->> 'given' as given
    from jsonb_array_elements(answers) with ordinality as x(e, n)
    order by x.n
  loop
    answered := to_timestamp(a.at / 1000.0);
    -- Help me (H1): the first answer saved after help was opened (within 10 minutes) is the helped one. It is kept apart
    -- and changes nothing in the records. Two seconds of slack for the server's clock against the database's.
    -- A Training answer copied into the records (record_training_fact_answers) is never a helped one: Training has no Help me.
    if not copying and help.player is not null and answered >= help.opened_at - interval '2 seconds'
       and answered < help.opened_at + interval '10 minutes' then
      insert into public.maths_help_uses (player, pack, fact_key, correct, kind, answered_at)
      values (player, pack, a.key, a.correct, help.kind, answered);
      delete from public.maths_help_pending h where h.player = record_fact_answers.player;
      help := null;
      continue;
    end if;
    day := (answered at time zone 'Pacific/Auckland')::date;
    select * into f from public.gem_keep_facts g
    where g.player = record_fact_answers.player and g.pack = record_fact_answers.pack and g.fact_key = a.key
    for update;
    if not found then
      f := row(player, pack, a.key, 0, 0, 0, 0, null, '{}', now(), '[]'::jsonb, now())::public.gem_keep_facts;
    end if;
    f.attempts := f.attempts + 1;
    f.correct := f.correct + case when a.correct then 1 else 0 end;
    f.avg_ms := round(f.avg_ms + (a.ms - f.avg_ms)::numeric / f.attempts);
    f.last_seen := answered;
    if not a.correct then
      f.box := 1;
      -- P10: remember what they said, the last three wrong answers (oldest first). An old client sends no `given`.
      if a.given is not null and a.given <> '' then
        f.wrong_recent := (select coalesce(jsonb_agg(v order by n), '[]'::jsonb) from (
          select v, n from jsonb_array_elements(f.wrong_recent || to_jsonb(left(a.given, 20))) with ordinality as w(v, n)
          order by n desc limit 3) last_wrong);
      end if;
    elsif a.ms >= min_ms and a.ms <= quick_ms then
      if not day = any (f.quick_days) then
        f.quick_days := (select coalesce(array_agg(d order by n), '{}') from (
          select d, n from unnest(f.quick_days || day) with ordinality as q(d, n)
          order by n desc limit fluent_days) last_days);
      end if;
      f.box := least(f.box + 1, case when cardinality(f.quick_days) >= fluent_days then top_box else top_box - 1 end);
    end if;
    insert into public.gem_keep_facts as g (player, pack, fact_key, attempts, correct, avg_ms, box, last_seen, quick_days, wrong_recent)
    values (player, pack, a.key, f.attempts, f.correct, f.avg_ms, f.box, f.last_seen, f.quick_days, f.wrong_recent)
    on conflict on constraint gem_keep_facts_pkey do update set
      attempts = excluded.attempts, correct = excluded.correct, avg_ms = excluded.avg_ms, box = excluded.box,
      last_seen = excluded.last_seen, quick_days = excluded.quick_days, wrong_recent = excluded.wrong_recent, updated_at = now();
    added := added + 1;
  end loop;
  return added;
end;
$$;
revoke execute on function public.record_fact_answers(uuid, text, uuid, jsonb, integer, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.record_fact_answers(uuid, text, uuid, jsonb, integer, integer, integer, integer) to service_role;

-- The training server function's copy of its answers into the records. Same arguments as record_fact_answers.
create function public.record_training_fact_answers(
  player uuid,
  pack text,
  batch_id uuid,
  answers jsonb,
  quick_ms integer,
  fluent_days integer,
  top_box integer,
  min_ms integer default 0
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  added integer;
begin
  if pack not in ('times-tables', 'division') then
    raise exception 'Training only copies times-table and division answers.' using errcode = '22023';
  end if;
  perform set_config('hub.training_copy', 'on', true);
  added := public.record_fact_answers(player, pack, batch_id, answers, quick_ms, fluent_days, top_box, min_ms);
  perform set_config('hub.training_copy', '', true);
  return added;
end;
$$;
revoke execute on function public.record_training_fact_answers(uuid, text, uuid, jsonb, integer, integer, integer, integer)
  from public, anon, authenticated;
grant execute on function public.record_training_fact_answers(uuid, text, uuid, jsonb, integer, integer, integer, integer) to service_role;

-- Catch-up for Training already done: per pupil and pack, the answers newer than the record's own last answer, oldest first.
-- Quick is 5 seconds (QUICK_MS), fluent needs 2 days (FLUENT_DAYS), top box 4 (TOP_BOX), times kept to 2 minutes (keptMs).
do $$
declare
  r record;
begin
  perform set_config('hub.training_copy', 'on', true);
  for r in
    select t.player, case when t.fact_key like 'mul:%' then 'times-tables' else 'division' end as pack,
           jsonb_agg(jsonb_build_object(
             'key', t.fact_key, 'correct', t.correct, 'ms', least(greatest(t.answer_ms, 0), 120000),
             'at', (extract(epoch from t.answered_at) * 1000)::bigint, 'given', t.given::text)
             order by t.answered_at, t.id) as answers
    from public.training_answers t
    join public.profiles p on p.id = t.player and p.role = 'student'
    left join public.gem_keep_facts g
      on g.player = t.player and g.fact_key = t.fact_key
     and g.pack = case when t.fact_key like 'mul:%' then 'times-tables' else 'division' end
    where t.fact_key ~ '^(mul:[0-9]+x[0-9]+|div:[0-9]+/[0-9]+)$'
      and (g.last_seen is null or t.answered_at > g.last_seen)
    group by t.player, 2
  loop
    perform public.record_fact_answers(r.player, r.pack, md5('training-catch-up:' || r.player || ':' || r.pack)::uuid,
      r.answers, 5000, 2, 4, 0);
  end loop;
  perform set_config('hub.training_copy', '', true);
end;
$$;
