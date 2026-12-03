-- Legacy players (James, 4 Dec 2026 NZ; docs/plans/legacy-players/PLAN.md). Year 6 pupils leave for a new school, and their
-- school Google sign-in is switched off. They keep their account by linking a new (personal or new-school) Google email to it.
--
-- 1. The pupil asks on the sign-in screen: old school email + new email (the "legacy" server function → legacy_request).
-- 2. A school admin (not a teacher) approves or declines on Admin → Leaving pupils (admin_legacy_requests, admin_legacy_decide).
--    Approving moves the pupil into "Legacy class of <year they left>", out of their old class and its teacher's lists.
-- 3. The pupil signs in with Google using the new email. The sign-up hook now lets an APPROVED new email make an account, but
--    that account gets no profile and can read nothing (is_school_user() is false for it: its token's email isn't a school
--    email). The website then asks the "legacy" server function, which checks the link (legacy_account_for) and hands back a
--    one-time key for the OLD account, exactly like a QR badge. So the pupil plays as their old account, and the three
--    security locks stay as they were: every token that can read data still carries a school email.
--
-- Nothing is deleted. legacy_links keeps every request with who decided it and when (the log). Emails are stored here because
-- the link needs them; only school admins see them.

create table public.legacy_links (
  id bigint generated always as identity primary key,
  school_id integer not null references public.schools (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  old_email text not null check (old_email = lower(old_email)),
  new_email text not null check (new_email = lower(new_email) and new_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'removed')),
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references public.profiles (id) on delete set null,
  -- The year the pupil left (named in their legacy class).
  left_year integer not null check (left_year between 2020 and 2100),
  -- First time the pupil signed in with the new email.
  claimed_at timestamptz
);
-- One live request or link per pupil, and per new email.
create unique index legacy_links_one_per_pupil on public.legacy_links (student_id) where status in ('pending', 'approved');
create unique index legacy_links_one_per_email on public.legacy_links (new_email) where status in ('pending', 'approved');
create index legacy_links_school on public.legacy_links (school_id, requested_at desc);
create index legacy_links_recent on public.legacy_links (requested_at);

alter table public.legacy_links enable row level security;
-- No policy and no grant: only the functions below read or write it.
revoke all on public.legacy_links from public, anon, authenticated;

-- Classes made for legacy players: never shown to teachers as their own, never warped into.
alter table public.classes add column legacy boolean not null default false;

-- ---------------------------------------------------------------------------
-- 1. Asking (signed out, on the sign-in screen, through the "legacy" server function: signed-out visitors call no
--    database function directly)
-- ---------------------------------------------------------------------------

-- Server key only. At most 60 requests an hour across the whole site, 5 per account; the server function also limits each
-- internet address.
create function public.legacy_request(old_email text, new_email text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  old_mail text := lower(trim(coalesce(old_email, '')));
  new_mail text := lower(trim(coalesce(new_email, '')));
  pupil uuid;
  home integer;
  yr integer;
  live public.legacy_links;
  has_live boolean;
begin
  if old_mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or new_mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(new_mail) > 120 then
    raise exception 'Type both emails in full, like name@example.com.' using errcode = '22023';
  end if;
  home := public.school_for_email(old_mail);
  if home is null then
    raise exception 'The first email must be your old school email.' using errcode = '22023';
  end if;
  if public.school_for_email(new_mail) is not null then
    raise exception 'The new email can''t be a school email from this site. Use your own Google email.' using errcode = '22023';
  end if;
  if (select count(*) from public.legacy_links l where l.requested_at > now() - interval '1 hour') >= 60 then
    raise exception 'Lots of requests right now. Please try again in an hour.' using errcode = '22023';
  end if;

  select u.id into pupil
  from auth.users u join public.profiles p on p.id = u.id
  where lower(u.email) = old_mail and p.role = 'student' and p.school_id = home
  limit 1;
  yr := public.year_level_of(pupil);
  if pupil is null or yr is null or yr not in (6, 7) then
    raise exception 'We couldn''t find a Year 6 player with that school email. Check it, or ask your teacher.' using errcode = '22023';
  end if;

  select * into live from public.legacy_links l where l.student_id = pupil and l.status in ('pending', 'approved');
  has_live := found;
  if has_live and live.new_email = new_mail then
    return jsonb_build_object('status', live.status, 'newEmail', live.new_email);
  end if;
  if has_live and live.status = 'approved' then
    raise exception 'This account is already linked to another email. Ask the school office.' using errcode = '22023';
  end if;
  -- The same pair was declined or removed before: say so, don't ask again.
  if not has_live and exists (select 1 from public.legacy_links l where l.student_id = pupil and l.new_email = new_mail
                           and l.status in ('declined', 'removed')) then
    return jsonb_build_object('status', 'declined', 'newEmail', new_mail);
  end if;
  if exists (select 1 from auth.users u where lower(u.email) = new_mail)
     or exists (select 1 from public.legacy_links l where l.new_email = new_mail and l.status in ('pending', 'approved')
                and l.student_id <> pupil) then
    raise exception 'That new email is already used. Pick another one.' using errcode = '22023';
  end if;
  if (select count(*) from public.legacy_links l where l.student_id = pupil) >= 5 then
    raise exception 'Too many requests for this account. Ask the school office.' using errcode = '22023';
  end if;

  if has_live then
    -- A pending request with a different new email (a typo, say): the newest one counts.
    update public.legacy_links l set new_email = new_mail, requested_at = now() where l.id = live.id;
  else
    insert into public.legacy_links (school_id, student_id, old_email, new_email, left_year)
    values (home, pupil, old_mail, new_mail, public.nz_school_year() - (yr - 6));
  end if;
  return jsonb_build_object('status', 'pending', 'newEmail', new_mail, 'sent', true);
end;
$$;

-- ---------------------------------------------------------------------------
-- 2. Admin: the list, and approve / decline / remove
-- ---------------------------------------------------------------------------

create function public.admin_legacy_requests()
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
        'id', l.id, 'status', l.status, 'player', l.student_id,
        'name', p.display_name, 'realName', split_part(u.email, '@', 1),
        'className', c.name, 'year', public.year_level_of(l.student_id), 'leftYear', l.left_year,
        'oldEmail', l.old_email, 'newEmail', l.new_email,
        'requestedAt', l.requested_at, 'decidedAt', l.decided_at,
        'decidedBy', (select split_part(du.email, '@', 1) from auth.users du where du.id = l.decided_by),
        'claimedAt', l.claimed_at)
      order by (l.status = 'pending') desc, l.requested_at desc), '[]')
    from public.legacy_links l
    join public.profiles p on p.id = l.student_id
    left join auth.users u on u.id = l.student_id
    left join public.class_members m on m.student_id = l.student_id
    left join public.classes c on c.id = m.class_id
    where l.school_id = public.my_school()
  );
end;
$$;

-- The school's "Legacy class of <year>", made the first time it's needed.
create function public.legacy_class_for(school integer, left_year integer, maker uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  class_name text := 'Legacy class of ' || left_year;
  found_id uuid;
begin
  select c.id into found_id from public.classes c
  where c.school_id = school and c.name = class_name and c.legacy and not c.archived
  order by c.created_at limit 1;
  if found_id is null then
    insert into public.classes (school_id, name, school_year, warp_code, warp_mode, created_by, legacy)
    values (school, class_name, left_year, public.new_warp_code(), 'off', maker, true)
    on conflict (school_id, school_year, name) do nothing
    returning id into found_id;
    if found_id is null then
      -- A class with that name already exists (archived, or made by hand): use it as the legacy class.
      update public.classes c set legacy = true, archived = false, archived_at = null, warp_mode = 'off'
      where c.school_id = school and c.school_year = left_year and c.name = class_name
      returning c.id into found_id;
    end if;
  end if;
  return found_id;
end;
$$;

create function public.admin_legacy_decide(request bigint, approve boolean)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  l public.legacy_links;
  yr integer;
begin
  perform public.require_school_admin();
  select * into l from public.legacy_links x where x.id = request and x.school_id = public.my_school() for update;
  if not found then
    raise exception 'No such request.' using errcode = '22023';
  end if;

  if approve then
    if l.status <> 'pending' then
      raise exception 'That request isn''t waiting any more.' using errcode = '22023';
    end if;
    yr := public.year_level_of(l.student_id);
    if yr is null or yr not in (6, 7) then
      raise exception 'Only Year 6 pupils can keep their account this way.' using errcode = '22023';
    end if;
    -- The new email mustn't already sign in to a real account (an account with no profile is this link's own, from before).
    if exists (select 1 from auth.users u join public.profiles p on p.id = u.id where lower(u.email) = l.new_email) then
      raise exception 'That new email already signs in to another account.' using errcode = '22023';
    end if;
    update public.legacy_links x set status = 'approved', decided_at = now(), decided_by = auth.uid() where x.id = l.id;
    perform public.put_in_class(l.student_id, public.legacy_class_for(l.school_id, l.left_year, auth.uid()), 'teacher');
    return 'approved';
  end if;

  if l.status = 'pending' then
    update public.legacy_links x set status = 'declined', decided_at = now(), decided_by = auth.uid() where x.id = l.id;
    return 'declined';
  elsif l.status = 'approved' then
    -- Remove a link: the new email stops working. The account, and its legacy class, stay as they are.
    update public.legacy_links x set status = 'removed', decided_at = now(), decided_by = auth.uid() where x.id = l.id;
    return 'removed';
  end if;
  raise exception 'That request isn''t waiting any more.' using errcode = '22023';
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Signing in with the new email
-- ---------------------------------------------------------------------------

-- Is this new email linked? 'approved', 'pending' or null. For the sign-up hook.
create function public.legacy_email_status(email text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select l.status from public.legacy_links l
  where l.new_email = lower(trim(email)) and l.status in ('approved', 'pending')
  order by (l.status = 'approved') desc limit 1
$$;

-- Server key only (the "legacy" function): the OLD account's sign-in email for the account this new email made, or null.
create function public.legacy_account_for(account uuid)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  mail text;
  l public.legacy_links;
begin
  -- A real account (with a profile) never swaps.
  if account is null or exists (select 1 from public.profiles p where p.id = account) then
    return null;
  end if;
  select lower(u.email) into mail from auth.users u where u.id = account;
  select * into l from public.legacy_links x where x.new_email = mail and x.status = 'approved';
  if not found then
    return null;
  end if;
  update public.legacy_links x set claimed_at = coalesce(x.claimed_at, now()) where x.id = l.id;
  return (select u.email from auth.users u where u.id = l.student_id);
end;
$$;

-- Lock 2 (the sign-up hook): a school email, or an approved legacy email, may make an account.
create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  email text := event -> 'user' ->> 'email';
  legacy text;
begin
  if public.is_school_email(email) then
    return '{}'::jsonb;
  end if;
  legacy := public.legacy_email_status(email);
  if legacy = 'approved' then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object(
    'http_code', 403,
    'message', case when legacy = 'pending'
      then 'Your request to keep your account is still waiting for the school to approve it.'
      else 'Please sign in with your school Google account.' end
  ));
end;
$$;

-- The backstop trigger: an approved legacy email makes an account with NO profile (it only signs the pupil in to their old one).
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  home integer := public.school_for_email(new.email);
begin
  if home is null then
    if public.legacy_email_status(new.email) = 'approved' then
      return new;
    end if;
    raise exception 'Please sign in with your school Google account.' using errcode = '42501';
  end if;
  insert into public.profiles (id, display_name, school_id) values (new.id, public.pick_display_name(), home);
  return new;
end;
$$;

-- End of year: never delete a legacy player as a leaver.
create or replace function public.admin_delete_leavers(students uuid[], confirm text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  ids uuid[];
  n integer;
begin
  perform public.require_school_admin();
  select coalesce(array_agg(distinct x), '{}') into ids from unnest(coalesce(students, '{}')) as x where x is not null;
  if cardinality(ids) = 0 then
    raise exception 'Tick at least one student.' using errcode = '22023';
  end if;
  if confirm is distinct from cardinality(ids)::text then
    raise exception 'Type the number of students to confirm.' using errcode = '22023';
  end if;
  if exists (select 1 from public.legacy_links l where l.student_id = any (ids) and l.status = 'approved') then
    raise exception 'One of those students is a legacy player (kept their account after leaving). Untick them.' using errcode = '22023';
  end if;
  select count(*)::integer into n
  from public.profiles p
  where p.id = any (ids) and p.role = 'student' and p.school_id = public.my_school()
    and not exists (select 1 from public.class_members m join public.classes c on c.id = m.class_id
                    where m.student_id = p.id and not c.archived);
  if n <> cardinality(ids) then
    raise exception 'One of those students is still in a current class, or isn''t a student at your school.' using errcode = '22023';
  end if;
  delete from auth.users where id = any (ids);
  perform public.admin_log_add('leavers', jsonb_build_object('count', n));
  return n;
end;
$$;

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function public.legacy_request(text, text), public.admin_legacy_requests(),
  public.legacy_class_for(integer, integer, uuid), public.admin_legacy_decide(bigint, boolean),
  public.legacy_email_status(text), public.legacy_account_for(uuid)
from public, anon, authenticated;
grant execute on function public.admin_legacy_requests(), public.admin_legacy_decide(bigint, boolean) to authenticated;
grant execute on function public.legacy_request(text, text), public.legacy_account_for(uuid) to service_role;
grant execute on function public.legacy_email_status(text) to supabase_auth_admin;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
grant execute on function public.create_profile_for_new_user() to supabase_auth_admin;
