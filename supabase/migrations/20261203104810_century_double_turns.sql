-- Century Chests give DOUBLE turns, not unlimited (James, 3 Dec 2026: "unlimited is too much as a reward, let's do double
-- the normal amount, otherwise it can break games like Dragon Maths").
--
-- A chest's "turns" pick now gives a Double Turns Day: for the rest of that NZ day, that game's daily allowance is twice
-- the normal one for that pupil (the extra turns follow the unlimited-day rule: full game rewards, no hub points).
-- Class quest Bonus Turns Days and the teacher's switches stay unlimited.
--
-- How the games see it: bonus_turns.double marks a double day. settings_of() keeps double days out of unlimited_days and
-- lists them in double_days (a settings column that is never stored, only filled in by settings_of, like the bonus days),
-- and double_today(player, game) answers for the SQL games. shared/unlimited.ts isDoubleFor() for the TS games.

alter table public.bonus_turns add column double boolean not null default false;
comment on column public.bonus_turns.double is 'A Century Chest Double Turns Day: twice the normal allowance, not unlimited.';

alter table public.app_settings add column double_days jsonb not null default '{}'::jsonb;
comment on column public.app_settings.double_days is 'Never stored: settings_of() fills it with the pupil''s Double Turns Days { game id: NZ date }.';

-- As 20261122001200_teacher_unlimited.sql, but double bonus days go to double_days instead of unlimited_days.
create or replace function public.settings_of(player uuid)
returns setof public.app_settings
language sql
stable
security definer
set search_path = ''
as $$
  select merged.*
  from public.app_settings s
  cross join lateral jsonb_populate_record(s, jsonb_build_object('unlimited_days', s.unlimited_days
    || coalesce(
      (select jsonb_object_agg(e.key, e.value)
       from public.class_teachers t
       join public.classes c on c.id = t.class_id and not c.archived
       join public.app_settings cs on cs.class_id = t.class_id
       cross join lateral jsonb_each_text(cs.unlimited_days) e
       where t.teacher_id = settings_of.player
         and e.value = to_char((now() at time zone 'Pacific/Auckland')::date, 'YYYY-MM-DD')),
      '{}'::jsonb)
    || coalesce(
      (select jsonb_object_agg(b.game, to_char(b.day, 'YYYY-MM-DD'))
       from public.bonus_turns b
       where b.player = settings_of.player and not b.double and b.day = (now() at time zone 'Pacific/Auckland')::date),
      '{}'::jsonb),
    'double_days', coalesce(
      (select jsonb_object_agg(b.game, to_char(b.day, 'YYYY-MM-DD'))
       from public.bonus_turns b
       where b.player = settings_of.player and b.double and b.day = (now() at time zone 'Pacific/Auckland')::date),
      '{}'::jsonb))) merged
  where s.id = public.settings_id_of(player)
$$;

-- Does the pupil have a Double Turns Day in this game today (and not an unlimited day, which beats it)?
create function public.double_today(player uuid, game text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select s.double_days ->> game = to_char((now() at time zone 'Pacific/Auckland')::date, 'YYYY-MM-DD')
       and coalesce(s.unlimited_days ->> game, '') <> to_char((now() at time zone 'Pacific/Auckland')::date, 'YYYY-MM-DD')
     from public.settings_of(coalesce(double_today.player, auth.uid())) s),
    false)
$$;
revoke execute on function public.double_today(uuid, text) from public, anon, authenticated;

-- The daily allowance a game should use today: twice `normal` on a Double Turns Day.
create function public.turns_today(player uuid, game text, normal integer)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select case when public.double_today(player, game) then normal * 2 else normal end
$$;
revoke execute on function public.turns_today(uuid, text, integer) from public, anon, authenticated;

-- As 20261203063340_century_chests.sql, but a chest's turns pick gives a Double Turns Day.
create or replace function public.use_quest_reward(reward_id uuid, choice jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  r public.quest_rewards;
  picked text := choice ->> 'title';
  picked_frame text := choice ->> 'frame';
  today date := (now() at time zone 'Pacific/Auckland')::date;
  game text;
  pick text := choice ->> 'pick';
begin
  perform public.require_school_user();
  select * into r from public.quest_rewards q where q.id = reward_id and q.player = auth.uid() for update;
  if r.id is null then
    raise exception 'That reward isn''t yours.' using errcode = '42501';
  end if;
  if r.used_at is not null then
    raise exception 'You''ve already used that reward.' using errcode = '22023';
  end if;

  -- A Century Chest: the pupil picks a game and what it gives there (shared/century/rewards.ts).
  if r.reward = 'chest' then
    game := choice ->> 'game';
    if pick = 'turns' then
      if game is null or not (game = any (public.century_turns_games())) then
        raise exception 'Pick a game from the list.' using errcode = '22023';
      end if;
      if public.unlimited_today(auth.uid(), game) then
        raise exception 'You already have unlimited turns in that game today. Pick another game!' using errcode = '22023';
      end if;
      if exists (select 1 from public.bonus_turns b where b.player = auth.uid() and b.game = (choice ->> 'game') and b.day = today) then
        raise exception 'You already have double turns in that game today. Pick another game!' using errcode = '22023';
      end if;
      insert into public.bonus_turns (player, game, day, reward, double) values (auth.uid(), game, today, r.id, true);
      update public.quest_rewards q
      set reward = 'turns', used_at = now(),
          detail = jsonb_build_object('game', game, 'day', to_char(today, 'YYYY-MM-DD'), 'chest', true)
      where q.id = r.id;
      return;
    end if;
    if pick = 'coins' then
      if game is null or public.quest_coins_amount(game) is null then
        raise exception 'Pick a game from the list.' using errcode = '22023';
      end if;
      if (select count(*) from public.quest_rewards q
          where q.player = auth.uid() and q.source = 'century' and q.reward = 'coins' and q.detail ->> 'game' = game
            and (q.detail ->> 'picked')::date > today - 7) >= 2 then
        raise exception 'That''s 2 pouches for that game this week. Pick another game!' using errcode = '22023';
      end if;
      -- Left unused: the game opens it next time it loads, like a quest pouch.
      update public.quest_rewards q
      set reward = 'coins',
          detail = jsonb_build_object('game', game, 'amount', public.quest_coins_amount(game), 'picked', to_char(today, 'YYYY-MM-DD'), 'chest', true)
      where q.id = r.id;
      return;
    end if;
    raise exception 'Pick what your chest gives.' using errcode = '22023';
  end if;

  if r.reward = 'turns' then
    game := r.detail ->> 'game';
    if game is null then
      raise exception 'That reward can''t be used here yet.' using errcode = '22023';
    end if;
    if public.unlimited_today(auth.uid(), game) then
      raise exception 'You already have unlimited turns in that game today. Save this for another day!' using errcode = '22023';
    end if;
    insert into public.bonus_turns (player, game, day, reward) values (auth.uid(), game, today, r.id);
    update public.quest_rewards q
    set used_at = now(), detail = q.detail || jsonb_build_object('day', to_char(today, 'YYYY-MM-DD'))
    where q.id = r.id;
    return;
  end if;

  if r.reward = 'frame' then
    if picked_frame is null or not (picked_frame = any (public.quest_frame_ids())) then
      raise exception 'Pick a frame from the list.' using errcode = '22023';
    end if;
    if exists (select 1 from public.owned_frames o where o.player = auth.uid() and o.frame = picked_frame) then
      raise exception 'You already have that frame. Pick a new one!' using errcode = '22023';
    end if;
    insert into public.owned_frames (player, frame) values (auth.uid(), picked_frame);
    update public.quest_rewards q set used_at = now(), detail = jsonb_build_object('frame', picked_frame) where q.id = r.id;
    update public.profiles p set avatar = p.avatar || jsonb_build_object('frame', picked_frame) where p.id = auth.uid();
    return;
  end if;

  if r.reward <> 'title' then
    raise exception 'That reward can''t be used here yet.' using errcode = '22023';
  end if;
  if picked is null or not (picked = any (public.hero_title_ids())) then
    raise exception 'Pick a title from the list.' using errcode = '22023';
  end if;
  if exists (select 1 from public.owned_titles o where o.player = auth.uid() and o.title = picked) then
    raise exception 'You already have that title. Pick a new one!' using errcode = '22023';
  end if;
  insert into public.owned_titles (player, title) values (auth.uid(), picked);
  update public.quest_rewards q set used_at = now(), detail = jsonb_build_object('title', picked) where q.id = r.id;
  update public.profiles p set avatar = p.avatar || jsonb_build_object('title', picked) where p.id = auth.uid();
end;
$$;

