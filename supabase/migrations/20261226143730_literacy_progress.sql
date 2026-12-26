-- Literacy progress (docs/plans/ladder-literacy/PLAN.md; James, 26 Dec 2026: "Yes to all 58"). All new tables and functions;
-- nothing is changed, dropped or deleted, and the maths records, focuses and ladder are never touched.
--   1. literacy_subjects: Maths or Literacy, as last picked after signing in. set_my_subject() saves it.
--   2. literacy_facts: one row per question type a player has answered ("lit:long-i:ight"), kept apart from the maths records.
--   3. literacy_open_to(): who may use literacy. Teachers only for now; a later migration opens it to a class.
--   4. subject_context(): what a game asks from. The literacy records when the player is on literacy, else space_maths_context().
--   5. record_literacy_answers(): saves marked answers. Never timed: three right in a row makes a type secure, and it goes to
--      the top box after right answers on two different days. A miss drops it, as on the maths ladder. An answer after Help me
--      changes nothing.
--   6. my_literacy(): the player's own records, for the literacy home page.
create table public.literacy_subjects (
  player uuid primary key references public.profiles (id) on delete cascade,
  subject text not null check (subject in ('maths', 'literacy')),
  updated_at timestamptz not null default now()
);
create table public.literacy_facts (
  player uuid not null references public.profiles (id) on delete cascade,
  fact_key text not null check (fact_key ~ '^lit:[a-z0-9-]{1,40}:[a-z0-9-]{1,40}$'),
  attempts integer not null default 0,
  correct integer not null default 0,
  run integer not null default 0,
  box smallint not null default 0 check (box between 0 and 4),
  right_days date[] not null default '{}',
  last_seen timestamptz,
  updated_at timestamptz not null default now(),
  primary key (player, fact_key)
);
alter table public.literacy_subjects enable row level security;
alter table public.literacy_facts enable row level security;
-- No policy and no grant: only the functions below touch them.
revoke all on public.literacy_subjects, public.literacy_facts from public, anon, authenticated;

create function public.literacy_open_to(player uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.id = literacy_open_to.player and p.role = 'teacher')
$$;

create function public.literacy_on(player uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.literacy_subjects s where s.player = literacy_on.player and s.subject = 'literacy')
     and public.literacy_open_to(literacy_on.player)
$$;

create function public.set_my_subject(subject text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if set_my_subject.subject is null or set_my_subject.subject not in ('maths', 'literacy') then
    raise exception 'Pick maths or literacy.' using errcode = '22023';
  end if;
  perform public.gem_keep_check_player(auth.uid());
  if set_my_subject.subject = 'literacy' and not public.literacy_open_to(auth.uid()) then
    raise exception 'Literacy isn''t open to you yet.' using errcode = '42501';
  end if;
  insert into public.literacy_subjects as s (player, subject) values (auth.uid(), set_my_subject.subject)
  on conflict (player) do update set subject = excluded.subject, updated_at = now() where s.subject <> excluded.subject;
end;
$$;

create function public.literacy_facts_of(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', f.fact_key, 'attempts', f.attempts, 'correct', f.correct, 'avgMs', 0, 'box', f.box,
    'lastSeen', coalesce((extract(epoch from f.last_seen) * 1000)::bigint, 0), 'quickDays', to_jsonb(f.right_days::text[]))
    order by f.fact_key), '[]'::jsonb)
  from public.literacy_facts f where f.player = literacy_facts_of.player
$$;

create function public.subject_context(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.literacy_on(player)
    then jsonb_build_object('subject', 'literacy', 'facts', public.literacy_facts_of(player))
    else public.space_maths_context(player) end
$$;

create function public.record_literacy_answers(player uuid, batch_id uuid, answers jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  a record;
  f public.literacy_facts;
  help public.maths_help_pending;
  answered timestamptz;
  day date;
  was integer;
  added integer := 0;
begin
  perform public.gem_keep_check_player(player);
  insert into public.fact_answer_batches (player, batch_id) values (player, batch_id) on conflict do nothing;
  if not found then
    return 0;
  end if;
  select * into help from public.maths_help_pending h where h.player = record_literacy_answers.player for update;
  for a in
    select e ->> 'key' as key, (e ->> 'correct')::boolean as correct, (e ->> 'at')::bigint as at
    from jsonb_array_elements(answers) with ordinality as x(e, n)
    order by x.n
  loop
    answered := to_timestamp(a.at / 1000.0);
    -- The first answer after Help me was opened (within 10 minutes) is the helped one: it changes nothing, as in maths.
    if help.player is not null and answered >= help.opened_at - interval '2 seconds'
       and answered < help.opened_at + interval '10 minutes' then
      delete from public.maths_help_pending h where h.player = record_literacy_answers.player;
      help := null;
      continue;
    end if;
    day := (answered at time zone 'Pacific/Auckland')::date;
    select * into f from public.literacy_facts l
    where l.player = record_literacy_answers.player and l.fact_key = a.key for update;
    if not found then
      f := row(player, a.key, 0, 0, 0, 0, '{}', null, now())::public.literacy_facts;
    end if;
    f.attempts := f.attempts + 1;
    f.last_seen := answered;
    if a.correct then
      f.correct := f.correct + 1;
      f.run := least(f.run + 1, 100);
      if not day = any (f.right_days) then
        f.right_days := (select array_agg(d order by n) from (
          select d, n from unnest(f.right_days || day) with ordinality as q(d, n) order by n desc limit 2) last_days);
      end if;
      was := f.box;
      f.box := least(was + 1, case when cardinality(f.right_days) >= 2 then 4 else 3 end);
      -- Every literacy question is pick-one: not secure until three in a row are right. One already higher keeps its place.
      f.box := greatest(f.box, was);
      if was < 2 and f.box >= 2 and f.run < 3 then
        f.box := 1;
      end if;
    else
      f.box := case when f.box >= 3 then 1 else 0 end;
      f.run := 0;
    end if;
    insert into public.literacy_facts (player, fact_key, attempts, correct, run, box, right_days, last_seen)
    values (player, a.key, f.attempts, f.correct, f.run, f.box, f.right_days, f.last_seen)
    on conflict on constraint literacy_facts_pkey do update set
      attempts = excluded.attempts, correct = excluded.correct, run = excluded.run, box = excluded.box,
      right_days = excluded.right_days, last_seen = excluded.last_seen, updated_at = now();
    added := added + 1;
  end loop;
  return added;
end;
$$;

create function public.my_literacy()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.literacy_open_to(auth.uid()) then public.literacy_facts_of(auth.uid()) else '[]'::jsonb end
$$;

revoke execute on function
  public.literacy_open_to(uuid), public.literacy_on(uuid), public.set_my_subject(text), public.literacy_facts_of(uuid),
  public.subject_context(uuid), public.record_literacy_answers(uuid, uuid, jsonb), public.my_literacy()
  from public, anon, authenticated;
grant execute on function
  public.literacy_open_to(uuid), public.literacy_on(uuid), public.subject_context(uuid), public.record_literacy_answers(uuid, uuid, jsonb)
  to service_role;
grant execute on function public.set_my_subject(text), public.my_literacy() to authenticated;
