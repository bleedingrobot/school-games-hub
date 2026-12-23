-- Ladder skills are harder to tick off (James's pick, 23 Dec 2026). A wrong answer used to leave a fact one quick right answer
-- away from secure (box 2), so a pupil wrong half the time passed every skill. Now a wrong answer drops a fact to box 0 from
-- box 2 or lower (two quick right answers in a row to be secure again) and to box 1 from box 3 or 4 (three of the last four).
-- The four pick-one skills made of a single fact also need 4 right answers. Same rules as shared/maths/leitner.ts
-- `afterAnswer`; ladder.test.ts checks the four keys.
--   * record_fact_answers: same function and arguments, body copied from 20261201170000_wrong_new_fact_stays_box0.sql with
--     only the two lines that set f.box changed.
-- Records already saved are left as they are: nobody loses a skill they have ticked off.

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
      f.box := case when f.box >= 3 then 1 else 0 end;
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
      f.box := least(
        f.box + 1,
        case when cardinality(f.quick_days) >= fluent_days then top_box else top_box - 1 end,
        -- A pick-one skill that is this one fact: 4 right answers before it can be secure. Never below where it already was.
        case when f.correct < 4 and a.key in ('clk4:read', 'divis:by', 'nf:est-times', 'nf:ftimes') then greatest(f.box, 1) end
      );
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

-- The Year 3 patterns skill counts in 2s, 3s, 5s and 10s now, so it has a new name (James's pick, 23 Dec 2026).
update public.maths_content_years set skill_label = 'Number patterns that go up and down' where skill = 'pattern-y3';
