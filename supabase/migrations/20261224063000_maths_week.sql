-- Today's "Who needs maths help" says why (James's pick, 24 Dec 2026): getting it wrong, right but slow, Help me on most
-- questions, or skipping them. The last two change no maths record, so those pupils were missed; and nothing kept what a pupil's
-- questions were about this week (Year 6 pupils placed on number facts were mostly answering times tables).
--   1. maths_days: how many answers each pupil gave to each question record on each NZ day, how many were right and how long
--      they took. Filled by a trigger on gem_keep_facts, so every game counts. Kept 28 days.
--   2. teacher_maths_week(class): the last 7 days for each pupil who did any maths.

create table public.maths_days (
  player uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  fact_key text not null,
  answers integer not null,
  correct integer not null,
  ms bigint not null,
  primary key (player, day, fact_key)
);
create index maths_days_day on public.maths_days (day);
alter table public.maths_days enable row level security;
revoke all on public.maths_days from public, anon, authenticated;

create function public.maths_days_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer := new.attempts;
  r integer := new.correct;
  t bigint := new.avg_ms::bigint * new.attempts;
begin
  if tg_op = 'UPDATE' then
    n := n - old.attempts;
    r := r - old.correct;
    t := t - old.avg_ms::bigint * old.attempts;
  end if;
  if n <= 0 then
    return null;
  end if;
  r := least(greatest(r, 0), n);
  -- The record keeps a rounded average, so this is within a second or so.
  t := least(greatest(t, 0), n * 120000::bigint);
  insert into public.maths_days as d (player, day, fact_key, answers, correct, ms)
  values (new.player, (coalesce(new.last_seen, now()) at time zone 'Pacific/Auckland')::date, new.fact_key, n, r, t)
  on conflict (player, day, fact_key) do update
    set answers = d.answers + excluded.answers, correct = d.correct + excluded.correct, ms = d.ms + excluded.ms;
  return null;
end;
$$;
revoke execute on function public.maths_days_count() from public, anon, authenticated;
create trigger maths_days_count
after insert or update of attempts on public.gem_keep_facts
for each row execute function public.maths_days_count();

create function public.maths_days_tidy()
returns void
language sql
security definer
set search_path = ''
as $$ delete from public.maths_days where day < (now() at time zone 'Pacific/Auckland')::date - 28 $$;
revoke execute on function public.maths_days_tidy() from public, anon, authenticated;
select cron.schedule('tidy-maths-days', '27 15 * * *', 'select public.maths_days_tidy()');

create function public.teacher_maths_week(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  kids uuid[];
  week timestamptz := now() - interval '7 days';
  first_day date := (now() at time zone 'Pacific/Auckland')::date - 6;
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select coalesce(array_agg(s.id), '{}') into kids
  from public.my_students() s(id)
  where exists (select 1 from public.class_members m where m.student_id = s.id and m.class_id = target_class);
  return (
    select coalesce(jsonb_object_agg(k.id, jsonb_build_object(
        'shown', coalesce(q.shown, 0), 'skipped', coalesce(q.skipped, 0), 'helped', coalesce(h.helped, 0),
        'answers', coalesce(a.answers, '[]'::jsonb))), '{}'::jsonb)
    from unnest(kids) k(id)
    left join (
      select l.player, count(*)::integer as shown, count(*) filter (where l.skipped)::integer as skipped
      from public.question_log l where l.player = any (kids) and l.at > week group by l.player) q on q.player = k.id
    left join (
      select u.player, count(*)::integer as helped
      from public.maths_help_uses u where u.player = any (kids) and u.answered_at > week group by u.player) h on h.player = k.id
    left join (
      select x.player, jsonb_agg(jsonb_build_array(x.fact_key, x.n, x.r, x.t) order by x.fact_key) as answers
      from (
        select d.player, d.fact_key, sum(d.answers)::integer as n, sum(d.correct)::integer as r, sum(d.ms)::bigint as t
        from public.maths_days d where d.player = any (kids) and d.day >= first_day group by d.player, d.fact_key) x
      group by x.player) a on a.player = k.id
    where q.player is not null or h.player is not null or a.player is not null);
end;
$$;
revoke execute on function public.teacher_maths_week(uuid) from public, anon;
grant execute on function public.teacher_maths_week(uuid) to authenticated;
