-- Century Club L5/L6 (docs/plans/ladder-100/PLAN.md): ladder-only looks in other games, and a Rename Scroll with every
-- 10th Century Chest.
--
-- The looks are listed in shared/century/unlocks.ts: each opens at a number of daily 100s. Games ask my_century_days()
-- and show the look when the pupil has done enough days (looks only: nothing changes a game's scores or turns).

create function public.my_century_days()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select s.days_100 from public.century_stats s where s.player = auth.uid()), 0)
$$;

revoke execute on function public.my_century_days() from public, anon;
grant execute on function public.my_century_days() to authenticated;

alter table public.name_scrolls drop constraint name_scrolls_how_check;
alter table public.name_scrolls add constraint name_scrolls_how_check
  check (how in ('two-golds', 'pictures', 'teacher', 'quest', 'century'));

-- As 20261203063340_century_chests.sql, plus a Rename Scroll each time the chests given reach a multiple of 10.
create or replace function public.century_give_chest(who uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  given integer;
  scroll uuid;
begin
  if (select count(*) from public.quest_rewards q
      where q.player = who and q.source = 'century' and q.reward = 'chest' and q.used_at is null) < 3 then
    insert into public.quest_rewards (player, quest, kind, reward, source, detail)
    values (who, null, null, 'chest', 'century', jsonb_build_object('day', to_char(public.century_today(), 'YYYY-MM-DD')));
    -- An opened chest becomes its pick (coins, turns), so every century row but a scroll is a chest given.
    select count(*) into given from public.quest_rewards q where q.player = who and q.source = 'century' and q.reward <> 'scroll';
    if given % 10 = 0 then
      insert into public.name_scrolls (player, how) values (who, 'century') returning id into scroll;
      insert into public.quest_rewards (player, quest, kind, reward, source, detail)
      values (who, null, null, 'scroll', 'century', jsonb_build_object('scroll', scroll));
    end if;
  end if;
end;
$$;

revoke execute on function public.century_give_chest(uuid) from public, anon, authenticated;
