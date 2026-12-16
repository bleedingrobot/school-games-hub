-- Star Trader A.9 (docs/plans/trader-frontier/PLAN.md): cargo gifts between classmates.
--
-- Once a day a pupil can send up to 5 units of one good from their hold to a classmate. The sender's game keeps the
-- gift it sent today as `giftOut` {to, good, qty, day}; the receiver's game lists the gifts it opened as `giftsOpened`
-- (ids). This trigger turns both into rows of trader_gifts in the same database step as the game save, so a gift is
-- never lost or doubled: sending takes the goods out of the hold and makes the row together, and opening adds the goods
-- and marks the row together (a gift already opened makes the save fail, so it can't be opened twice).
-- The trader function is the only way in: no pupil or teacher reads or writes the table directly.

create table public.trader_gifts (
  id bigint generated always as identity primary key,
  sender uuid not null references public.profiles (id) on delete cascade,
  receiver uuid not null references public.profiles (id) on delete cascade,
  good smallint not null check (good between 0 and 9),
  qty smallint not null check (qty between 1 and 5),
  day integer not null,
  sent_at timestamptz not null default now(),
  opened_at timestamptz,
  unique (sender, day),
  check (sender <> receiver)
);
create index trader_gifts_waiting on public.trader_gifts (receiver) where opened_at is null;
create index trader_gifts_by_receiver on public.trader_gifts (receiver);
alter table public.trader_gifts enable row level security;
revoke all on public.trader_gifts from anon, authenticated;

create function public.trader_gifts_sync()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  sent jsonb := new.game -> 'giftOut';
  gid text;
begin
  if jsonb_typeof(sent) = 'object' and (old.game -> 'giftOut') is distinct from sent then
    if public.trader_gallery_class(new.player) is null
       or public.trader_gallery_class((sent ->> 'to')::uuid) is distinct from public.trader_gallery_class(new.player) then
      raise exception 'A Star Trader gift can only go to a classmate.' using errcode = '22023';
    end if;
    insert into public.trader_gifts (sender, receiver, good, qty, day)
    values (new.player, (sent ->> 'to')::uuid, (sent ->> 'good')::smallint, (sent ->> 'qty')::smallint, (sent ->> 'day')::integer)
    on conflict (sender, day) do nothing;
  end if;
  if jsonb_typeof(new.game -> 'giftsOpened') = 'array' then
    for gid in
      select jsonb_array_elements_text(new.game -> 'giftsOpened')
      except
      select jsonb_array_elements_text(case when jsonb_typeof(old.game -> 'giftsOpened') = 'array' then old.game -> 'giftsOpened' else '[]'::jsonb end)
    loop
      update public.trader_gifts g set opened_at = now()
      where g.id = gid::bigint and g.receiver = new.player and g.opened_at is null;
      if not found then
        raise exception 'That Star Trader gift is already open.' using errcode = '22023';
      end if;
    end loop;
  end if;
  return new;
end;
$$;

create trigger trader_gifts_sync
before update of game on public.trader_games
for each row
execute function public.trader_gifts_sync();

-- The gift box: classmates who play Star Trader (to send to) and the gifts waiting for this pupil, oldest first.
create function public.trader_gift_box(player uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  my_class uuid := public.trader_gallery_class(player);
  my_school integer;
begin
  select p.school_id into my_school from public.profiles p where p.id = trader_gift_box.player;
  return jsonb_build_object(
    'classmates', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'name', p.display_name) order by lower(p.display_name), p.id)
      from public.trader_games g
      join public.profiles p on p.id = g.player
      where my_class is not null and p.id <> trader_gift_box.player and p.school_id = my_school and p.role = 'student'
        and not p.hidden and public.current_class_of(p.id) = my_class), '[]'::jsonb),
    'waiting', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.id, 'from', p.display_name, 'good', x.good, 'qty', x.qty, 'day', x.day) order by x.id)
      from public.trader_gifts x
      join public.profiles p on p.id = x.sender
      where x.receiver = trader_gift_box.player and x.opened_at is null), '[]'::jsonb));
end;
$$;

-- One waiting gift for this pupil (the server opens it with the database's own good and amount), or null.
create function public.trader_gift_of(player uuid, gift bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', x.id, 'good', x.good, 'qty', x.qty)
  from public.trader_gifts x
  where x.id = gift and x.receiver = player and x.opened_at is null
$$;

revoke execute on function public.trader_gifts_sync(), public.trader_gift_box(uuid), public.trader_gift_of(uuid, bigint) from public, anon, authenticated;
grant execute on function public.trader_gift_box(uuid), public.trader_gift_of(uuid, bigint) to service_role;

insert into public.achievement_measures (measure) values
  ('trader_feat_gifts_sent'), ('trader_feat_gifts_opened');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-generous', 'trader', 'Generous', '🎁', 'trader_feat_gifts_sent', 10, 44, 'Send ten cargo gifts to classmates in Star Trader.', 2),
  ('trader-gift-opener', 'trader', 'Surprise!', '📦', 'trader_feat_gifts_opened', 5, 45, 'Open five cargo gifts from classmates in Star Trader.', 1);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-star-santa', 'trader', 'Star Santa', 'Send fifty cargo gifts to classmates in Star Trader.', 'trophy', 'once', null, 287);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-star-santa', 'gifts_sent', 50);
