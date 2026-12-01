-- Ladder timing (James, 2 Dec 2026): a school admin switches any Maths Ladder skill between timed and untimed on
-- Admin → Ladder timing, and the change reaches every game on the pupils' next question, with no new release.
-- The defaults stay in shared/maths/untimed.ts; this table keeps only the skills switched away from them. One list for the
-- whole hub, as the ladder is the same for everyone.

create table public.ladder_timing (
  skill text primary key check (skill ~ '^[a-z0-9-]{1,40}$'),
  untimed boolean not null,
  changed_by uuid references auth.users (id) on delete set null,
  changed_at timestamptz not null default now()
);
alter table public.ladder_timing enable row level security;
revoke all on public.ladder_timing from public, anon, authenticated;

-- The switched skills, for games and the question box: anyone signed in, and the server key.
create function public.ladder_timing_list()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object('skill', t.skill, 'untimed', t.untimed) order by t.skill), '[]'::jsonb)
  from public.ladder_timing t
$$;

-- The switched skills with who changed each and when, for Admin → Ladder timing.
create function public.admin_ladder_timing()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
        'skill', t.skill, 'untimed', t.untimed, 'changedAt', t.changed_at, 'changedBy', coalesce(p.display_name, '')
      ) order by t.skill), '[]'::jsonb)
    from public.ladder_timing t
    left join public.profiles p on p.id = t.changed_by
  );
end;
$$;

-- Switch skills: untimed true or false keeps the choice; null puts them back to the default (the row goes).
create function public.set_ladder_timing(skills text[], make_untimed boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_school_admin();
  if skills is null or cardinality(skills) = 0 or cardinality(skills) > 200 then
    raise exception 'Choose between 1 and 200 skills.' using errcode = '22023';
  end if;
  if make_untimed is null then
    delete from public.ladder_timing where skill = any (skills);
  else
    insert into public.ladder_timing (skill, untimed, changed_by, changed_at)
    select s, make_untimed, auth.uid(), now() from unnest(skills) as s
    on conflict (skill) do update set untimed = excluded.untimed, changed_by = excluded.changed_by, changed_at = excluded.changed_at;
  end if;
end;
$$;

revoke all on function public.ladder_timing_list() from public, anon;
revoke all on function public.admin_ladder_timing() from public, anon;
revoke all on function public.set_ladder_timing(text[], boolean) from public, anon;
grant execute on function public.ladder_timing_list() to authenticated, service_role;
grant execute on function public.admin_ladder_timing() to authenticated;
grant execute on function public.set_ladder_timing(text[], boolean) to authenticated;
