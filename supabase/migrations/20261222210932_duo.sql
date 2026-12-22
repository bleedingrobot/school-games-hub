-- Two-player and co-op games on two devices (docs/game-guide/12-two-player-live.md): everything they share in the database.
-- The match itself runs in a Cloudflare room (cloudflare/duo-rooms); this keeps who may meet, the questions and what counts.
--
--   duo_games      one row a game, added by that game's own migration, with its class switch.
--   duo_players    one row a pupil a game: the game's own save (decides nothing that counts) and the tallies the server keeps.
--                  A game reads its own part through a view (`<id>_saves`), so the boards and hooks work as for any game.
--   duo_sets       five questions from the pupil's own ladder, with their answers (never sent) and marks.
--   duo_matches    two friends' match, made when one says yes to the other's invite. duo_ends: each round counted once each.
--
-- Challenges are the board games' invites (board_invites, 20261120000800_name_invites.sql): the same rules (same school, never
-- hidden, "Play other classes", friends' games on for both), plus the game's own switch on for both. These are maths games,
-- so the non-maths switch doesn't pause them. duo_here(game) lists who is here to challenge.
--
-- Pupils can't read or change any of it directly; the `duo` server function does everything but duo_here().

create table public.duo_games (
  id text primary key check (id ~ '^[a-z][a-z0-9-]{1,30}$'),
  switch_column text not null check (switch_column ~ '^[a-z][a-z0-9_]*$')
);

create table public.duo_players (
  player uuid not null references public.profiles (id) on delete cascade,
  game text not null references public.duo_games (id) on update cascade on delete cascade,
  stash jsonb not null default '{}'::jsonb check (jsonb_typeof(stash) = 'object'),
  version integer not null default 1 check (version >= 1),
  -- Sets of questions finished, NZ days with one, right answers, and right answers by moment ({ "snack": 12 }).
  sets integer not null default 0,
  days integer not null default 0,
  last_day date,
  right_count integer not null default 0,
  won jsonb not null default '{}'::jsonb,
  -- Rounds finished (won or not) and NZ days with one; rounds with a friend, and those won.
  finishes integer not null default 0,
  finish_days integer not null default 0,
  last_finish_at timestamptz,
  last_finish_day date,
  friends integer not null default 0,
  friend_wins integer not null default 0,
  -- From friends' rounds only (the room signs them): numbers added up, and the best of each.
  sums jsonb not null default '{}'::jsonb,
  bests jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (player, game)
);
create index duo_players_by_game on public.duo_players (game);

create table public.duo_sets (
  player uuid not null references public.profiles (id) on delete cascade,
  id text not null check (id ~ '^[0-9]{6,18}$'),
  game text not null references public.duo_games (id) on update cascade on delete cascade,
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  marks jsonb not null default '{}'::jsonb check (jsonb_typeof(marks) = 'object'),
  open boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (player, id)
);
create unique index duo_sets_open on public.duo_sets (player, game) where open;
create index duo_sets_created on public.duo_sets (created_at);

create table public.duo_matches (
  id bigint generated always as identity primary key,
  game text not null references public.duo_games (id) on update cascade on delete cascade,
  seat_a uuid not null references public.profiles (id) on delete cascade,
  seat_b uuid not null references public.profiles (id) on delete cascade,
  name_a text not null,
  name_b text not null,
  seed bigint not null default floor(random() * 2147483647)::bigint,
  setup jsonb,
  -- The newest round counted, and when.
  rounds integer not null default 0,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  check (seat_a <> seat_b)
);
create index duo_matches_a on public.duo_matches (seat_a, last_at);
create index duo_matches_b on public.duo_matches (seat_b, last_at);
create index duo_matches_last on public.duo_matches (last_at);

create table public.duo_ends (
  match bigint not null references public.duo_matches (id) on delete cascade,
  player uuid not null references public.profiles (id) on delete cascade,
  round integer not null check (round between 1 and 100),
  won boolean not null,
  at timestamptz not null default now(),
  primary key (match, player, round)
);
create index duo_ends_player on public.duo_ends (player);

alter table public.duo_games enable row level security;
alter table public.duo_players enable row level security;
alter table public.duo_sets enable row level security;
alter table public.duo_matches enable row level security;
alter table public.duo_ends enable row level security;
revoke all on public.duo_games, public.duo_players, public.duo_sets, public.duo_matches, public.duo_ends from public, anon, authenticated;
grant all on public.duo_games, public.duo_players, public.duo_sets, public.duo_matches, public.duo_ends to service_role;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create function public.is_duo_game(game text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.duo_games d where d.id = game)
$$;

-- Is a two-player game switched on in this settings row (settings_of, as jsonb)?
create function public.duo_switch(settings jsonb, game text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select (settings ->> d.switch_column)::boolean from public.duo_games d where d.id = game), false)
$$;

-- Two sets of numbers put together: 'add', 'max' or 'min' for a name in both.
create function public.duo_merge(base jsonb, more jsonb, how text)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  select coalesce(base, '{}'::jsonb) || coalesce((
    select jsonb_object_agg(m.key, case
      when jsonb_typeof(base -> m.key) is distinct from 'number' then m.value::numeric
      when how = 'add' then (base ->> m.key)::numeric + m.value::numeric
      when how = 'max' then greatest((base ->> m.key)::numeric, m.value::numeric)
      else least((base ->> m.key)::numeric, m.value::numeric) end)
    from jsonb_each_text(coalesce(more, '{}'::jsonb)) m), '{}'::jsonb)
$$;

-- ---------------------------------------------------------------------------
-- The server function's jobs (service role only)
-- ---------------------------------------------------------------------------

-- One pupil's tallies in a game, named as shared/duo/server.ts `Tallies`; every game's counts_fn starts from this too.
create function public.duo_tallies(player uuid, game text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('sets', t.sets, 'days', t.days, 'right', t.right_count, 'won', t.won, 'finishes', t.finishes,
                            'finishDays', t.finish_days, 'friends', t.friends, 'friendWins', t.friend_wins, 'sums', t.sums, 'bests', t.bests)
  from public.duo_players t where t.player = duo_tallies.player and t.game = duo_tallies.game
$$;

-- { stash, version, tallies } or null if they've never played.
create function public.duo_load(player uuid, game text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  return (select jsonb_build_object('stash', t.stash, 'version', t.version, 'tallies', public.duo_tallies(t.player, t.game))
          from public.duo_players t where t.player = duo_load.player and t.game = duo_load.game);
end;
$$;

create function public.duo_open_set(player uuid, game text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('id', s.id, 'questions', s.questions, 'marks', s.marks)
  from public.duo_sets s where s.player = duo_open_set.player and s.game = duo_open_set.game and s.open
$$;

-- Keeps a new set and closes any other open one of this game.
create function public.duo_keep_set(player uuid, game text, set_id text, questions jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(questions) is distinct from 'array' or jsonb_array_length(questions) not between 1 and 20 then
    raise exception 'That set is not right.' using errcode = '22023';
  end if;
  update public.duo_sets s set open = false where s.player = duo_keep_set.player and s.game = duo_keep_set.game and s.open;
  insert into public.duo_sets (player, id, game, questions) values (player, set_id, game, questions);
  return true;
end;
$$;

-- Marks one answer of an open set, once. { finished, right }, or null if it was marked already or the set isn't open.
create function public.duo_mark(player uuid, game text, set_id text, slot integer, right_answer boolean, activity text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  s record;
  today date := (now() at time zone 'Pacific/Auckland')::date;
  done boolean;
begin
  if slot is null or slot not between 0 and 19 or right_answer is null or activity !~ '^[a-z]{1,12}$' then
    raise exception 'That answer is not right.' using errcode = '22023';
  end if;
  update public.duo_sets t
  set marks = t.marks || jsonb_build_object(slot::text, right_answer),
      open = (select count(*) from jsonb_object_keys(t.marks)) + 1 < jsonb_array_length(t.questions)
  where t.player = duo_mark.player and t.game = duo_mark.game and t.id = set_id and t.open and not (t.marks ? slot::text)
  returning t.marks, t.open into s;
  if not found then
    return null;
  end if;
  done := not s.open;
  insert into public.duo_players (player, game) values (duo_mark.player, duo_mark.game) on conflict on constraint duo_players_pkey do nothing;
  update public.duo_players p
  set right_count = p.right_count + case when right_answer then 1 else 0 end,
      won = case when right_answer then public.duo_merge(p.won, jsonb_build_object(activity, 1), 'add') else p.won end,
      sets = p.sets + case when done then 1 else 0 end,
      days = p.days + case when done and p.last_day is distinct from today then 1 else 0 end,
      last_day = case when done then today else p.last_day end,
      updated_at = now()
  where p.player = duo_mark.player and p.game = duo_mark.game;
  return jsonb_build_object('finished', done, 'right', (select count(*) from jsonb_each(s.marks) m where m.value = 'true'::jsonb));
end;
$$;

-- Saves the game's own save if the version still matches (0: no save yet).
create function public.duo_save(player uuid, game text, version integer, stash jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.gem_keep_check_player(player);
  if jsonb_typeof(stash) is distinct from 'object' or version is null or version < 0 or length(stash::text) > 50000 then
    raise exception 'That save is not right.' using errcode = '22023';
  end if;
  if version = 0 then
    insert into public.duo_players (player, game, stash) values (player, game, stash) on conflict on constraint duo_players_pkey do nothing;
  else
    update public.duo_players p set stash = duo_save.stash, version = p.version + 1, updated_at = now()
    where p.player = duo_save.player and p.game = duo_save.game and p.version = duo_save.version;
  end if;
  return found;
end;
$$;

-- A round with the computer: counted if the last round counted was at least gap_ms ago.
create function public.duo_finish(player uuid, game text, gap_ms integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  insert into public.duo_players (player, game) values (duo_finish.player, duo_finish.game) on conflict on constraint duo_players_pkey do nothing;
  update public.duo_players p
  set finishes = p.finishes + 1,
      finish_days = p.finish_days + case when p.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today, last_finish_at = now(), updated_at = now()
  where p.player = duo_finish.player and p.game = duo_finish.game
    and (p.last_finish_at is null or p.last_finish_at <= now() - make_interval(secs => greatest(coalesce(gap_ms, 0), 0) / 1000.0));
  return found;
end;
$$;

-- A friends' round, from the room's signed result: once per pupil per round.
create function public.duo_finish_friend(player uuid, game text, match bigint, round integer, won boolean, add_up jsonb, highest jsonb, lowest jsonb)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  today date := (now() at time zone 'Pacific/Auckland')::date;
begin
  perform public.gem_keep_check_player(player);
  if not exists (select 1 from public.duo_matches m where m.id = match and m.game = duo_finish_friend.game and duo_finish_friend.player in (m.seat_a, m.seat_b)) then
    return false;
  end if;
  insert into public.duo_ends (match, player, round, won) values (duo_finish_friend.match, duo_finish_friend.player, duo_finish_friend.round, coalesce(duo_finish_friend.won, false))
  on conflict on constraint duo_ends_pkey do nothing;
  if not found then
    return false;
  end if;
  update public.duo_matches m set rounds = greatest(m.rounds, round), last_at = now() where m.id = match;
  insert into public.duo_players (player, game) values (duo_finish_friend.player, duo_finish_friend.game) on conflict on constraint duo_players_pkey do nothing;
  update public.duo_players p
  set finishes = p.finishes + 1,
      finish_days = p.finish_days + case when p.last_finish_day is distinct from today then 1 else 0 end,
      last_finish_day = today, last_finish_at = now(),
      friends = p.friends + 1,
      friend_wins = p.friend_wins + case when duo_finish_friend.won then 1 else 0 end,
      sums = public.duo_merge(p.sums, add_up, 'add'),
      bests = public.duo_merge(public.duo_merge(p.bests, highest, 'max'), lowest, 'min'),
      updated_at = now()
  where p.player = duo_finish_friend.player and p.game = duo_finish_friend.game;
  return true;
end;
$$;

-- Yes to an invite: takes it (every rule checked again), makes the match, and tells the inviter where it is. The match, or
-- null if the invite isn't there to take.
create function public.duo_accept(player uuid, game text, invite bigint)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  t record;
  made bigint;
begin
  if not public.is_duo_game(game) then
    return null;
  end if;
  select * into t from public.board_invite_take(invite, player, game);
  if not found then
    return null;
  end if;
  insert into public.duo_matches (game, seat_a, seat_b, name_a, name_b, setup)
  select duo_accept.game, a.id, b.id, a.display_name, b.display_name, t.setup
  from public.profiles a, public.profiles b where a.id = t.seat_a and b.id = duo_accept.player
  returning id into made;
  perform public.board_invite_made(invite, '/' || game || '?match=' || made);
  return made;
end;
$$;

-- A pupil's seat in a recent match (their way back in after a drop), or null.
create function public.duo_match(player uuid, game text, match bigint)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('match', m.id, 'game', m.game, 'seat', case when m.seat_a = duo_match.player then 0 else 1 end,
                            'names', jsonb_build_array(m.name_a, m.name_b), 'seed', m.seed, 'setup', m.setup)
  from public.duo_matches m
  where m.id = duo_match.match and m.game = duo_match.game and duo_match.player in (m.seat_a, m.seat_b)
    and m.last_at > now() - interval '6 hours'
$$;

-- Old questions go after two days and old matches after 60 (the tallies stay).
create function public.duo_tidy()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.duo_sets s where s.created_at < now() - interval '2 days' and not s.open;
  delete from public.duo_matches m where m.last_at < now() - interval '60 days';
$$;
select cron.schedule('tidy-duo', '37 3 * * *', 'select public.duo_tidy()');

-- ---------------------------------------------------------------------------
-- Challenges: the board games' invites, for these games too
-- ---------------------------------------------------------------------------

alter table public.board_invites drop constraint board_invites_game_check;
alter table public.board_invites add constraint board_invites_game_check check (game ~ '^[a-z0-9][a-z0-9-]{0,30}$');
alter table public.board_invites drop constraint board_invites_path_check;
alter table public.board_invites add constraint board_invites_path_check
  check (path is null or path ~ '^/[a-z0-9-]+(/[0-9a-f-]{36}|\?match=[0-9]{1,15})$');

create or replace function pg_temp.edit_function(sig text, edits text[][])
returns void
language plpgsql
as $$
declare
  def text := pg_get_functiondef(sig::regprocedure);
  i integer;
begin
  for i in 1 .. array_length(edits, 1) loop
    if (length(def) - length(replace(def, edits[i][1], ''))) / length(edits[i][1]) <> 1 then
      raise exception '% edit % did not match exactly once; nothing was changed', sig, i;
    end if;
    def := replace(def, edits[i][1], edits[i][2]);
  end loop;
  execute def;
end;
$$;

select pg_temp.edit_function('public.board_invite_why(uuid, uuid, text)', array[
  array['(game <> ''space'' and not coalesce(sa.non_maths_games, true))',
        '(game <> ''space'' and not public.is_duo_game(game) and not coalesce(sa.non_maths_games, true))'],
  array['(game <> ''space'' and not coalesce(sb.non_maths_games, true))',
        '(game <> ''space'' and not public.is_duo_game(game) and not coalesce(sb.non_maths_games, true))'],
  array[E'  return null;\n',
        E'  if public.is_duo_game(game) and not public.duo_switch(to_jsonb(sa), game) then\n'
        || E'    return ''Your teacher has turned this game off for now.'';\n'
        || E'  end if;\n'
        || E'  if public.is_duo_game(game) and not public.duo_switch(to_jsonb(sb), game) then\n'
        || E'    return ''Their class has paused this game right now.'';\n'
        || E'  end if;\n'
        || E'  return null;\n']
]);
select pg_temp.edit_function('public.board_invite_send(text, uuid, jsonb)', array[
  array['game not in (''chess'', ''checkers'', ''101'', ''space'', ''power-clash'')',
        '(game not in (''chess'', ''checkers'', ''101'', ''space'', ''power-clash'') and not public.is_duo_game(game))'],
  array['case when game in (''space'', ''101'') then setup end',
        'case when game in (''space'', ''101'') or (public.is_duo_game(game) and octet_length(setup::text) <= 1500) then setup end']
]);

-- "Played recently" in the Lobby counts these games too.
select pg_temp.edit_function('public.lobby_played_with(uuid, timestamptz)', array[array[
  E'  ) x\n  where x.other is not null',
  E'    union all\n'
  || E'    select case when m.seat_a = me then m.seat_b else m.seat_a end, m.last_at from public.duo_matches m\n'
  || E'      where me in (m.seat_a, m.seat_b) and m.rounds > 0 and m.last_at > since\n'
  || E'  ) x\n  where x.other is not null'
]]);

-- Who I can challenge to this game now (the Lobby's rules exactly), my invite that is waiting, and a match of mine to go
-- back to (made in the last 20 minutes, or a round finished in them).
create function public.duo_here(game text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  my_class uuid;
  my_school integer;
  my_open boolean;
  mine jsonb;
begin
  if not public.is_school_user() or not public.is_duo_game(game)
    or not exists (select 1 from public.profiles p where p.id = me and p.role = 'student' and not p.hidden) then
    return jsonb_build_object('friends', false, 'online', '[]'::jsonb);
  end if;
  mine := (select to_jsonb(s) from public.settings_of(me) s);
  if not coalesce((mine ->> 'multiplayer_enabled')::boolean, false) or not public.duo_switch(mine, game) then
    return jsonb_build_object('friends', false, 'online', '[]'::jsonb);
  end if;
  my_class := public.current_class_of(me);
  my_open := public.play_other_classes_on(me);
  select p.school_id into my_school from public.profiles p where p.id = me;
  return jsonb_build_object(
    'friends', true,
    'online', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', p.id, 'name', p.display_name, 'avatar', p.avatar,
               'sameClass', coalesce(k.class_id = my_class, false), 'className', k.class_name, 'starred', public.lobby_starred(me, p.id),
               'state', case
                 when not coalesce((t.cfg ->> 'multiplayer_enabled')::boolean, false) or not public.duo_switch(t.cfg, duo_here.game) then 'off'
                 when exists (select 1 from public.board_invites i where i.seat_b = p.id and i.status in ('asked', 'taking') and i.deadline > now()) then 'busy'
                 else 'ok' end)
             order by coalesce(k.class_id = my_class, false) desc, p.display_name)
      from public.hub_here h
      join public.profiles p on p.id = h.player
      left join lateral public.class_card_of(p.id) k on true
      left join lateral (select to_jsonb(s) as cfg from public.settings_of(p.id) s) t on true
      where h.seen_at > now() - interval '75 seconds'
        and p.id <> me and p.role = 'student' and not p.hidden and p.school_id = my_school
        and ((my_class is not null and k.class_id = my_class) or (my_open and public.play_other_classes_on(p.id)))), '[]'::jsonb),
    'invite', (
      select jsonb_build_object('id', i.id, 'with', i.name_b, 'deadline', i.deadline) from public.board_invites i
      where i.seat_a = me and i.game = duo_here.game and i.status = 'asked' and i.deadline > now() limit 1),
    'match', (
      select jsonb_build_object('id', m.id, 'with', case when m.seat_a = me then m.name_b else m.name_a end) from public.duo_matches m
      where me in (m.seat_a, m.seat_b) and m.game = duo_here.game and m.last_at > now() - interval '20 minutes'
      order by m.last_at desc limit 1));
end;
$$;

-- ---------------------------------------------------------------------------
-- The hub, once for every two-player game: the Progress tab's "Other games" column and the class quests (the measure
-- `<id>_finishes`, with - as _). A game's own migration adds the rest: its hub_games row, achievements, quests and trophies.
-- ---------------------------------------------------------------------------

select pg_temp.edit_function('public.teacher_progress_other_games(uuid)', array[array[
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n',
  E'        from public.hearthlight_tallies ht join students s on s.id = ht.player\n'
  || E'      union all\n'
  || E'      select dp.player, dp.game, dp.finishes, dp.updated_at\n'
  || E'        from public.duo_players dp join students s on s.id = dp.player\n'
]]);

create function public.duo_quest_tally()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.finishes > old.finishes then
    perform public.quest_add(new.player, replace(new.game, '-', '_') || '_finishes', new.finishes - old.finishes);
  end if;
  return null;
exception when others then
  raise warning 'a two-player quest tally failed (%)', sqlstate;
  return null;
end;
$$;
create trigger quest_tally_when_saved after update of finishes on public.duo_players
for each row execute function public.duo_quest_tally();

-- ---------------------------------------------------------------------------
-- Who can call what
-- ---------------------------------------------------------------------------

revoke execute on function
  public.is_duo_game(text), public.duo_switch(jsonb, text), public.duo_merge(jsonb, jsonb, text), public.duo_tallies(uuid, text),
  public.duo_load(uuid, text), public.duo_open_set(uuid, text), public.duo_keep_set(uuid, text, text, jsonb),
  public.duo_mark(uuid, text, text, integer, boolean, text), public.duo_save(uuid, text, integer, jsonb),
  public.duo_finish(uuid, text, integer), public.duo_finish_friend(uuid, text, bigint, integer, boolean, jsonb, jsonb, jsonb),
  public.duo_accept(uuid, text, bigint), public.duo_match(uuid, text, bigint), public.duo_tidy(), public.duo_here(text),
  public.duo_quest_tally()
from public, anon, authenticated;
grant execute on function public.duo_here(text) to authenticated;
grant execute on function
  public.duo_load(uuid, text), public.duo_open_set(uuid, text), public.duo_keep_set(uuid, text, text, jsonb),
  public.duo_mark(uuid, text, text, integer, boolean, text), public.duo_save(uuid, text, integer, jsonb),
  public.duo_finish(uuid, text, integer), public.duo_finish_friend(uuid, text, bigint, integer, boolean, jsonb, jsonb, jsonb),
  public.duo_accept(uuid, text, bigint), public.duo_match(uuid, text, bigint)
to service_role;
