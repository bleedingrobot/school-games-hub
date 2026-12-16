-- Star Trader Fleet and Frontier, stage A.1 (docs/plans/trader-frontier/PLAN.md): the Hangar, ship types, four new ships
-- and the paint shop live in the game's own save (trader_games.game). This adds the shared base for the whole plan's
-- achievements and trophies, and A.1's own.
--
-- 1. trader_feat_rules: which trophy a feat counter (game -> 'feats' -> <key>) wins at which number. Later stages only
--    add rows here (and to the achievement and trophy tables).
-- 2. trader_counts: every feat counter becomes a measure 'trader_feat_<key>' for achievements, beside the quest counts.
-- 3. trader_feat_trophies(): a trigger on trader_games. When a save raises a feat past a rule's number, the trophy is
--    awarded (won once), and the achievements are checked. A problem here never loses the save.
-- 4. A.1's achievements (Fresh paint, Fleet of three, Fleet of six, Every ship) and the Fleet Admiral trophy.
-- Nothing is dropped or deleted.

create table public.trader_feat_rules (
  trophy text primary key references public.trophy_types (id),
  feat text not null check (feat ~ '^[a-z_]{1,30}$'),
  goal integer not null check (goal > 0)
);
alter table public.trader_feat_rules enable row level security;
-- No policies: only the functions below read it.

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
  || coalesce((
    select jsonb_object_agg('trader_feat_' || e.key, floor((e.value #>> '{}')::numeric)::integer)
    from public.trader_games g, jsonb_each(case when jsonb_typeof(g.game -> 'feats') = 'object' then g.game -> 'feats' else '{}'::jsonb end) e
    where g.player = who and jsonb_typeof(e.value) = 'number' and e.key ~ '^[a-z_]{1,30}$'
  ), '{}'::jsonb)
$$;

create function public.trader_feat_trophies()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  before_feats jsonb := case when jsonb_typeof(old.game -> 'feats') = 'object' then old.game -> 'feats' else '{}'::jsonb end;
  after_feats jsonb := case when jsonb_typeof(new.game -> 'feats') = 'object' then new.game -> 'feats' else '{}'::jsonb end;
begin
  if after_feats = before_feats then
    return new;
  end if;
  begin
    for r in select f.trophy, f.feat, f.goal from public.trader_feat_rules f loop
      if jsonb_typeof(after_feats -> r.feat) = 'number' and (after_feats ->> r.feat)::numeric >= r.goal
         and coalesce(case when jsonb_typeof(before_feats -> r.feat) = 'number' then (before_feats ->> r.feat)::numeric end, 0) < r.goal then
        perform public.award_trophy(new.player, r.trophy);
      end if;
    end loop;
    perform public.game_progress_changed(new.player, 'trader');
  exception when others then
    raise warning 'a Star Trader feat trophy step failed (%)', sqlstate;
  end;
  return new;
end;
$$;

create trigger trader_feat_trophies
after update of game on public.trader_games
for each row
execute function public.trader_feat_trophies();

insert into public.achievement_measures (measure) values
  ('trader_feat_paints'), ('trader_feat_ships_owned'), ('trader_feat_ship_kinds');

insert into public.achievement_types (id, game, name, emoji, measure, goal, sort, how, tier) values
  ('trader-fresh-paint', 'trader', 'Fresh paint', '🎨', 'trader_feat_paints', 1, 10, 'Buy a look for your ship at the Star Trader paint shop.', 1),
  ('trader-fleet-3', 'trader', 'Fleet of three', '🛸', 'trader_feat_ships_owned', 3, 11, 'Own three Star Trader ships at once (one flying, two in the Hangar).', 1),
  ('trader-fleet-6', 'trader', 'Fleet of six', '🚀', 'trader_feat_ships_owned', 6, 12, 'Own six Star Trader ships at once.', 2),
  ('trader-every-ship', 'trader', 'Every ship', '🌌', 'trader_feat_ship_kinds', 10, 13, 'Own every kind of Star Trader ship at some point.', 3);

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('trader-fleet-admiral', 'trader', 'Fleet Admiral', 'Own all ten Star Trader ships at once.', 'trophy', 'once', null, 280);

insert into public.trader_feat_rules (trophy, feat, goal) values
  ('trader-fleet-admiral', 'ships_owned', 10);

revoke execute on function public.trader_counts(uuid), public.trader_feat_trophies() from public, anon, authenticated;
