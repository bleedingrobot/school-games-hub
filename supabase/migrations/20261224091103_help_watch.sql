-- "Watch it with Pip" in Help me (James, 24 Dec 2026): count the taps, and mark the helped answers that came after one, so
-- we can see whether pupils get their next question right more often (maths_help_uses.next_correct). Same shape as
-- "Show me" (20261205065205_help_me_tracking.sql). No function is re-created, and nothing is deleted.

alter table public.maths_help_clicks drop constraint maths_help_clicks_action_check;
alter table public.maths_help_clicks add constraint maths_help_clicks_action_check check (action in ('help', 'show', 'watch'));

alter table public.maths_help_uses add column watched boolean not null default false;

create function public.maths_help_watch(kind text default '')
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
  insert into public.maths_help_clicks (player, action, kind)
  values (me, 'watch', left(coalesce(maths_help_watch.kind, ''), 30));
end;
$$;
revoke execute on function public.maths_help_watch(text) from public, anon;
grant execute on function public.maths_help_watch(text) to authenticated;

-- A helped answer is saved: was the lesson watched since Help me was opened on this question?
create function public.maths_help_uses_watched()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.watched := exists (
    select 1
    from public.maths_help_pending h
    join public.maths_help_clicks c on c.player = h.player and c.action = 'watch' and c.at >= h.opened_at
    where h.player = new.player
  );
  return new;
end;
$$;
revoke execute on function public.maths_help_uses_watched() from public, anon, authenticated;
create trigger maths_help_uses_watched
before insert on public.maths_help_uses
for each row execute function public.maths_help_uses_watched();
