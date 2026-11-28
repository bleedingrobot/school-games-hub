-- Potion Shop's board on the 🎮 Game boards tab (James, 29 Nov 2026: "Leader board for potion shop should be on current
-- coins per second, as well as that other stuff already there"). Pupils only, own school (board_pupils), ranked by the
-- shop's coins a second at full speed, then coins made in all. The achievements board for the game stays beside it.
--
-- potion_speed(shop) is engine.ts's speed(): sum over kinds of rate × owned × 2^(milestones passed) × (1 + 0.1 × stones).
-- The rates and milestones are copied from shared/potion/config.ts (a change there must change them here too).

create function public.potion_speed(shop jsonb)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(r.rate * o.n * power(2::numeric, (select count(*) from unnest(array[25, 50, 100, 150, 200]) m where o.n >= m))), 0)
         * (1 + 0.1 * greatest(coalesce((shop ->> 'stones')::numeric, 0), 0))
  from unnest(array[0.3, 3, 24, 160, 1100, 8000, 55000, 400000]::numeric[]) with ordinality r(rate, i)
  join lateral (
    select least(greatest(coalesce((shop -> 'owned' ->> (r.i::integer - 1))::numeric, 0), 0), 500) as n
  ) o on true
  where jsonb_typeof(shop -> 'owned') = 'array';
$$;

-- [{ place, name, avatar, speed, made, is_me }], the top 10 and the caller.
create function public.potion_board(scope text default 'school')
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_school_user();
  return coalesce((
    with pupils as (select * from public.board_pupils(scope)),
    placed as (
      select p.id, p.display_name, p.avatar, round(public.potion_speed(s.data -> 'shop'), 1) as speed,
             floor(coalesce((s.data -> 'shop' ->> 'allTime')::numeric, 0)) as made
      from pupils p join public.potion_shops s on s.player = p.id),
    ranked as (
      select r.*, rank() over (order by r.speed desc, r.made desc)::integer as place,
             row_number() over (order by r.speed desc, r.made desc, r.display_name)::integer as n
      from placed r where r.speed > 0)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'speed', r.speed,
                                        'made', r.made, 'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()), '[]'::jsonb);
end;
$$;

revoke execute on function public.potion_speed(jsonb), public.potion_board(text) from public, anon, authenticated;
grant execute on function public.potion_board(text) to authenticated;
