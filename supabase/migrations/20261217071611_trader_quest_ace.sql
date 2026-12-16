-- Star Trader Ace quests (docs/plans/trader-quests-4/PLAN.md): quests 16 to 20 in the Quest Log, with 2 hub points
-- each, and Star Quest Ace for all twenty.
--
-- 1. The Quest Log takes the twenty quest ids (it took fifteen).
-- 2. trader_quest_finished: Star Quest Hero now counts the first fifteen ids only; the new Star Quest Ace trophy is all
--    twenty in one Star Trader season (bronze, then silver, then gold).
-- 3. trader_save: as in 20261203124720, with the twenty ids.
-- 4. trader_counts: trader_quests_hero counts the first fifteen ids; a new measure trader_quests_ace (every quest in the
--    log) for the Star Quest Ace achievement at 20. The Rainbow Ring is in the game's own save (system), not here.
-- 5. Back-award: none needed (no pupil could finish quests 16 to 20 before this went live with them).
-- Nothing is dropped except the old check on the log's quest ids, which is replaced by a wider one.

alter table public.trader_quest_log drop constraint trader_quest_log_quest_check;
alter table public.trader_quest_log add constraint trader_quest_log_quest_check
  check (quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable', 'burrow', 'marlo', 'hoot', 'ember', 'coralia', 'nibs', 'pemberton', 'ziggy', 'dusty', 'vega'));

create or replace function public.trader_quest_finished(player uuid, quest text, season integer, points boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  sid integer;
  added integer := 0;
begin
  select p.school_id into sid from public.profiles p where p.id = player;
  insert into public.trader_quest_log (player, quest, season, school_id)
  values (player, quest, season, sid)
  on conflict do nothing;
  get diagnostics added = row_count;
  if added = 0 then
    return;
  end if;
  if points then
    -- add_game_points checks the achievements too.
    perform public.add_game_points(player, 'trader', 2, 'quest:' || player || ':' || season || ':' || quest);
  else
    perform public.game_progress_changed(player, 'trader');
  end if;
  if (select count(distinct l.quest) from public.trader_quest_log l
      where l.player = trader_quest_finished.player and l.season = trader_quest_finished.season
        and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai')) >= 5 then
    perform public.award_trophy(player, 'trader-quest-master', '{}'::jsonb, season);
  end if;
  if (select count(distinct l.quest) from public.trader_quest_log l
      where l.player = trader_quest_finished.player and l.season = trader_quest_finished.season
        and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable')) >= 10 then
    perform public.award_trophy(player, 'trader-quest-legend', '{}'::jsonb, season);
  end if;
  if (select count(distinct l.quest) from public.trader_quest_log l
      where l.player = trader_quest_finished.player and l.season = trader_quest_finished.season
        and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable', 'burrow', 'marlo', 'hoot', 'ember', 'coralia')) >= 15 then
    perform public.award_trophy(player, 'trader-quest-hero', '{}'::jsonb, season);
  end if;
  if (select count(distinct l.quest) from public.trader_quest_log l
      where l.player = trader_quest_finished.player and l.season = trader_quest_finished.season) >= 20 then
    perform public.award_trophy(player, 'trader-quest-ace', '{}'::jsonb, season);
  end if;
end;
$$;

create or replace function public.trader_save(
  player uuid,
  expected_version integer,
  new_game jsonb,
  new_day integer,
  new_net_worth integer,
  new_moon boolean,
  new_season integer,
  request_id text,
  reply jsonb,
  claims jsonb,
  market jsonb default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  sid integer;
  new_version integer;
  was_moon boolean;
  was_finished jsonb := '[]'::jsonb;
  q text;
begin
  perform public.gem_keep_check_player(player);
  select p.school_id into sid from public.profiles p where p.id = player;
  if expected_version = 0 then
    insert into public.trader_games (player, school_id, season, game, day, net_worth, moon)
    values (player, sid, new_season, new_game, new_day, new_net_worth, new_moon)
    on conflict on constraint trader_games_pkey do nothing
    returning version into new_version;
    was_moon := false;
  else
    select g.moon, coalesce(g.game -> 'quests' -> 'finished', '[]'::jsonb) into was_moon, was_finished
    from public.trader_games g where g.player = trader_save.player and g.version = expected_version;
    update public.trader_games g
    set game = new_game, day = new_day, net_worth = new_net_worth, moon = new_moon, version = g.version + 1,
        season = new_season, updated_at = now()
    where g.player = trader_save.player and g.version = expected_version
    returning g.version into new_version;
  end if;
  if new_version is null then
    return null;
  end if;
  if claims is not null and jsonb_typeof(claims) = 'object' and claims <> '{}'::jsonb then
    update public.trader_days d set answered = d.answered || claims where d.player = trader_save.player and d.day = new_day;
  end if;
  if new_moon and not coalesce(was_moon, false) then
    insert into public.trader_moons (player, season, school_id) values (player, new_season, sid) on conflict do nothing;
  end if;
  if market is not null then
    perform public.trader_push_market(sid, new_day, market);
  end if;
  -- Quests finished in this save (the server's own game says so). A problem here never loses the save.
  if jsonb_typeof(new_game -> 'quests' -> 'finished') = 'array' then
    for q in select jsonb_array_elements_text(new_game -> 'quests' -> 'finished') loop
      if q in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable', 'burrow', 'marlo', 'hoot', 'ember', 'coralia', 'nibs', 'pemberton', 'ziggy', 'dusty', 'vega') and not (coalesce(was_finished, '[]'::jsonb) ? q) then
        begin
          perform public.trader_quest_finished(player, q, new_season);
        exception when others then
          raise warning 'a Star Trader quest log step failed (%)', sqlstate;
        end;
      end if;
    end loop;
  end if;
  insert into public.trader_requests (player, request_id, reply) values (player, request_id, reply) on conflict do nothing;
  return new_version;
end;
$$;

create or replace function public.trader_counts(who uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'trader_quests', (select count(distinct l.quest) from public.trader_quest_log l
                      where l.player = who and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai')),
    'trader_quests_all', (select count(distinct l.quest) from public.trader_quest_log l
                          where l.player = who and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable')),
    'trader_quests_hero', (select count(distinct l.quest) from public.trader_quest_log l
                           where l.player = who and l.quest in ('zuzu', 'sprocket', 'nettle', 'vex', 'kai', 'puddle', 'gorbo', 'zip', 'pippop', 'sable', 'burrow', 'marlo', 'hoot', 'ember', 'coralia')),
    'trader_quests_ace', (select count(distinct l.quest) from public.trader_quest_log l where l.player = who))
$$;

insert into public.achievement_measures (measure) values ('trader_quests_ace');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-quest-ace', 'trader', 'Star Quest Ace', '🚀', 'trader_quests_ace', 20, 4, 'Finish all twenty Star Trader quests.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-quest-ace', 'trader', 'Star Quest Ace', 'Finish all twenty Star Trader quests in one season.', 'trophy', 'season', null, 264);

revoke execute on function
  public.trader_quest_finished(uuid, text, integer, boolean),
  public.trader_save(uuid, integer, jsonb, integer, integer, boolean, integer, text, jsonb, jsonb, jsonb),
  public.trader_counts(uuid)
from public, anon, authenticated;
grant execute on function
  public.trader_save(uuid, integer, jsonb, integer, integer, boolean, integer, text, jsonb, jsonb, jsonb)
to service_role;
