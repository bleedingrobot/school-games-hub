-- Help me tracking for teachers (James, 5 Dec 2026 NZ): "add something to the teacher dashboard that allows teachers to track
-- help usage by their kids: how many click help, how many click more help". Builds on the Help me panel
-- (20261126203455_teacher_help_uses.sql) and "Still stuck? Show me" (PR #1204, 4 Dec).
--
--   * maths_help_clicks: one row each time a pupil opens Help me ('help') or taps "Still stuck? Show me" ('show') on a
--     question (once per question each). Teachers are left out, as in maths_help_opened.
--   * maths_help_pending.showed / maths_help_uses.showed: the helped answer came after Show me (copied by a trigger, so
--     record_fact_answers is not touched).
--   * maths_help_uses.next_correct: was the pupil's NEXT saved answer after the helped one right? Filled by a trigger on
--     gem_keep_facts (like answer_totals_count) through maths_help_followup, at most one waiting row per pupil.
--   * teacher_help_report(class): today and the last 7 days per pupil, and per question record for the class.
-- Nothing is dropped or deleted; teacher_help_uses stays for old pages.

create table public.maths_help_clicks (
  id bigint generated always as identity primary key,
  player uuid not null references public.profiles (id) on delete cascade,
  action text not null check (action in ('help', 'show')),
  kind text not null default '',
  at timestamptz not null default now()
);
create index maths_help_clicks_player on public.maths_help_clicks (player, at desc);
alter table public.maths_help_clicks enable row level security;
revoke all on public.maths_help_clicks from anon, authenticated;

alter table public.maths_help_pending add column showed boolean not null default false;
alter table public.maths_help_uses add column showed boolean not null default false;
alter table public.maths_help_uses add column next_correct boolean;

create table public.maths_help_followup (
  player uuid primary key references public.profiles (id) on delete cascade,
  use_id bigint not null references public.maths_help_uses (id) on delete cascade,
  answered_at timestamptz not null
);
alter table public.maths_help_followup enable row level security;
revoke all on public.maths_help_followup from anon, authenticated;

-- Same function and arguments as 20261127062451_maths_help_teachers_count.sql, plus the click row (and showed reset).
create or replace function public.maths_help_opened(kind text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles p where p.id = me and p.role = 'teacher') then
    return;
  end if;
  insert into public.maths_help_pending as h (player, opened_at, kind, showed)
  values (me, now(), left(coalesce(maths_help_opened.kind, ''), 30), false)
  on conflict (player) do update set opened_at = excluded.opened_at, kind = excluded.kind, showed = false;
  insert into public.maths_help_clicks (player, action, kind)
  values (me, 'help', left(coalesce(maths_help_opened.kind, ''), 30));
end;
$$;

-- The pupil tapped "Still stuck? Show me" on the question showing now (after opening Help me on it).
create function public.maths_help_show(kind text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles p where p.id = me and p.role = 'teacher') then
    return;
  end if;
  update public.maths_help_pending h set showed = true where h.player = me;
  insert into public.maths_help_clicks (player, action, kind)
  values (me, 'show', left(coalesce(maths_help_show.kind, ''), 30));
end;
$$;
revoke execute on function public.maths_help_show(text) from public, anon;
grant execute on function public.maths_help_show(text) to authenticated;

-- A helped answer is saved: note whether Show me was tapped first.
create function public.maths_help_uses_showed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.showed := coalesce((select h.showed from public.maths_help_pending h where h.player = new.player), false);
  return new;
end;
$$;
revoke execute on function public.maths_help_uses_showed() from public, anon, authenticated;
create trigger maths_help_uses_showed
before insert on public.maths_help_uses
for each row execute function public.maths_help_uses_showed();

-- ...and wait for the pupil's next answer.
create function public.maths_help_uses_wait()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.maths_help_followup as f (player, use_id, answered_at)
  values (new.player, new.id, new.answered_at)
  on conflict (player) do update set use_id = excluded.use_id, answered_at = excluded.answered_at;
  return null;
end;
$$;
revoke execute on function public.maths_help_uses_wait() from public, anon, authenticated;
create trigger maths_help_uses_wait
after insert on public.maths_help_uses
for each row execute function public.maths_help_uses_wait();

-- The next answer saved to the records (attempts + 1) within 30 minutes of the helped one: was it right?
create function public.maths_help_next_answer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  f public.maths_help_followup;
  right_now boolean;
begin
  if tg_op = 'UPDATE' and new.attempts <= old.attempts then
    return null;
  end if;
  delete from public.maths_help_followup w where w.player = new.player returning * into f;
  if f.player is null or f.answered_at < now() - interval '30 minutes' then
    return null;
  end if;
  right_now := case when tg_op = 'INSERT' then new.correct > 0 else new.correct > old.correct end;
  update public.maths_help_uses u set next_correct = right_now where u.id = f.use_id;
  return null;
end;
$$;
revoke execute on function public.maths_help_next_answer() from public, anon, authenticated;
create trigger maths_help_next_answer
after insert or update of attempts on public.gem_keep_facts
for each row execute function public.maths_help_next_answer();

-- The teacher's Help me panel: per pupil (today in NZ, and the last 7 days) and per question record (last 7 days).
--   opened / shown: Help me and Show me taps; helped: answers given after help; right: of those, right; next / nextRight:
--   the answer after a helped one; questions: questions answered in the last 7 days (question_log), so the page can flag
--   pupils who tap Show me on most of them.
create function public.teacher_help_report(target_class uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  kids uuid[];
  week timestamptz := now() - interval '7 days';
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.require_teacher();
  if target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  select coalesce(array_agg(s.id), '{}') into kids
  from public.my_students() s(id)
  where exists (select 1 from public.class_members m where m.student_id = s.id and m.class_id = target_class);

  return jsonb_build_object(
    'pupils', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'id', k.id, 'name', p.display_name, 'realName', split_part(u.email, '@', 1),
          'today', jsonb_build_object(
            'opened', coalesce(c.opened_today, 0), 'shown', coalesce(c.shown_today, 0),
            'helped', coalesce(h.helped_today, 0), 'right', coalesce(h.right_today, 0),
            'next', coalesce(h.next_today, 0), 'nextRight', coalesce(h.next_right_today, 0)),
          'week', jsonb_build_object(
            'opened', coalesce(c.opened, 0), 'shown', coalesce(c.shown, 0),
            'helped', coalesce(h.helped, 0), 'right', coalesce(h.right_after, 0),
            'next', coalesce(h.next, 0), 'nextRight', coalesce(h.next_right, 0)),
          'questions', coalesce(q.answered, 0),
          'topKeys', (
            select coalesce(jsonb_agg(t.fact_key order by t.n desc, t.fact_key), '[]')
            from (
              select x.fact_key, count(*) as n from public.maths_help_uses x
              where x.player = k.id and x.answered_at > week
              group by x.fact_key order by count(*) desc, x.fact_key limit 3) t))
          order by coalesce(c.shown, 0) + coalesce(c.opened, 0) + coalesce(h.helped, 0) desc, p.display_name), '[]')
      from unnest(kids) k(id)
      join public.profiles p on p.id = k.id
      join auth.users u on u.id = k.id
      left join (
        select c.player,
               count(*) filter (where c.action = 'help')::integer as opened,
               count(*) filter (where c.action = 'show')::integer as shown,
               count(*) filter (where c.action = 'help' and (c.at at time zone 'Pacific/Auckland')::date = today)::integer as opened_today,
               count(*) filter (where c.action = 'show' and (c.at at time zone 'Pacific/Auckland')::date = today)::integer as shown_today
        from public.maths_help_clicks c
        where c.player = any (kids) and c.at > week
        group by c.player) c on c.player = k.id
      left join (
        select x.player,
               count(*)::integer as helped,
               count(*) filter (where x.correct)::integer as right_after,
               count(x.next_correct)::integer as next,
               count(*) filter (where x.next_correct)::integer as next_right,
               count(*) filter (where (x.answered_at at time zone 'Pacific/Auckland')::date = today)::integer as helped_today,
               count(*) filter (where x.correct and (x.answered_at at time zone 'Pacific/Auckland')::date = today)::integer as right_today,
               count(x.next_correct) filter (where (x.answered_at at time zone 'Pacific/Auckland')::date = today)::integer as next_today,
               count(*) filter (where x.next_correct and (x.answered_at at time zone 'Pacific/Auckland')::date = today)::integer as next_right_today
        from public.maths_help_uses x
        where x.player = any (kids) and x.answered_at > week
        group by x.player) h on h.player = k.id
      left join (
        select l.player, count(*)::integer as answered
        from public.question_log l
        where l.player = any (kids) and l.at > week and not l.skipped
        group by l.player) q on q.player = k.id
      where c.player is not null or h.player is not null),
    'keys', (
      select coalesce(jsonb_agg(jsonb_build_object(
          'key', x.fact_key, 'helped', x.helped, 'shown', x.shown, 'right', x.right_after, 'pupils', x.pupils)
          order by x.helped desc, x.fact_key), '[]')
      from (
        select h.fact_key,
               count(*)::integer as helped,
               count(*) filter (where h.showed)::integer as shown,
               count(*) filter (where h.correct)::integer as right_after,
               to_jsonb(array_agg(distinct h.player)) as pupils
        from public.maths_help_uses h
        where h.player = any (kids) and h.answered_at > week
        group by h.fact_key) x)
  );
end;
$$;
revoke all on function public.teacher_help_report(uuid) from public, anon;
grant execute on function public.teacher_help_report(uuid) to authenticated;
