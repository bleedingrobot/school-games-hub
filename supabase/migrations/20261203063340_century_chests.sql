-- Century Chests (docs/plans/ladder-100/PLAN.md, stage L4): each daily 100 in Century Club gives a chest in My rewards
-- (at most 3 waiting). Opening one, the pupil picks a game and what it gives there:
--   turns  a Bonus Turns Day in a game with daily turns (shared/unlimited.ts UNLIMITED_GAMES): unlimited turns today,
--          no hub points for the extra turns, as every Bonus Turns Day.
--   coins  a pouch of that game's money (COIN_POUCH in shared/quests/rewards.ts), at most 2 a week for one game; the game
--          opens it next time it loads, exactly like a quest pouch.
-- Chests are quest_rewards rows with source 'century' and reward 'chest' (no quest, no kind). Rewards never give points.

alter table public.quest_rewards add column source text not null default 'quest' check (source in ('quest', 'century'));
alter table public.quest_rewards alter column kind drop not null;
alter table public.quest_rewards drop constraint quest_rewards_reward_check;
alter table public.quest_rewards add constraint quest_rewards_reward_check
  check (reward in ('scroll', 'title', 'turns', 'frame', 'coins', 'chest'));
alter table public.quest_rewards add constraint quest_rewards_kind_or_century check (kind is not null or source = 'century');
comment on column public.quest_rewards.source is 'quest: from a weekly class quest. century: a Century Chest from a daily 100.';

-- The games a chest can give a Bonus Turns Day in. Mirrors UNLIMITED_GAMES in shared/unlimited.ts (a test checks).
create function public.century_turns_games()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'dragon-maths',
    'clan-quest',
    'monsters',
    'diamond',
    'trader',
    'isles',
    'goblinstorm',
    'toonflap',
    'marble',
    'circuit',
    'bonkers',
    'neonjump',
    'iron'
  ]::text[]
$$;

-- Gives today's chest, unless 3 are already waiting. Called by century_awards() after a daily 100. Server only.
create function public.century_give_chest(who uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.quest_rewards q
      where q.player = who and q.source = 'century' and q.reward = 'chest' and q.used_at is null) < 3 then
    insert into public.quest_rewards (player, quest, kind, reward, source, detail)
    values (who, null, null, 'chest', 'century', jsonb_build_object('day', to_char(public.century_today(), 'YYYY-MM-DD')));
  end if;
end;
$$;

-- As 20261119000800_quest_frames.sql, plus opening a Century Chest.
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
      insert into public.bonus_turns (player, game, day, reward) values (auth.uid(), game, today, r.id);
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

-- As 20261119000800_quest_frames.sql, plus each reward's source (a chest has no kind; its game is in `game`).
create or replace function public.my_quest_rewards()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with mine as (
    select r.*, case
                  when r.used_at is not null then r.used_at
                  when r.reward = 'scroll' then coalesce(
                    s.used_at,
                    (select n.created_at from public.name_requests n where n.scroll_id = s.id and n.status = 'pending'),
                    case when s.id is null then r.got_at end)
                end as done_at
    from public.quest_rewards r
    left join public.name_scrolls s on s.id = (r.detail ->> 'scroll')::uuid
    where r.player = auth.uid() and public.is_school_user())
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', m.id, 'reward', m.reward, 'kind', m.kind, 'source', m.source, 'gotAt', m.got_at, 'usedAt', m.done_at,
           'title', m.detail ->> 'title', 'day', m.detail ->> 'day', 'frame', m.detail ->> 'frame',
           'game', m.detail ->> 'game', 'amount', (m.detail ->> 'got')::integer)
         order by m.done_at is not null, m.got_at desc), '[]'::jsonb)
  from mine m
$$;

revoke execute on function public.century_turns_games(), public.century_give_chest(uuid) from public, anon, authenticated;
