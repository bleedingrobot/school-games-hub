-- Potion Shop's "Most moonstones" board (James, 29 Nov 2026), beside coins a second on the 🎮 Game boards tab.
-- Pupils only, own school (board_pupils), ranked by moonstones, then new shops opened, then coins made in all.
-- [{ place, name, avatar, stones, shops, is_me }], the top 10 and the caller.
create function public.potion_stones_board(scope text default 'school')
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
      select p.id, p.display_name, p.avatar,
             greatest(floor(coalesce((s.data -> 'shop' ->> 'stones')::numeric, 0)), 0)::integer as stones,
             greatest(floor(coalesce((s.data -> 'shop' ->> 'shops')::numeric, 0)), 0)::integer as shops,
             floor(coalesce((s.data -> 'shop' ->> 'allTime')::numeric, 0)) as made
      from pupils p join public.potion_shops s on s.player = p.id),
    ranked as (
      select r.*, rank() over (order by r.stones desc, r.shops desc)::integer as place,
             row_number() over (order by r.stones desc, r.shops desc, r.made desc, r.display_name)::integer as n
      from placed r where r.stones > 0)
    select jsonb_agg(jsonb_build_object('place', r.place, 'name', r.display_name, 'avatar', r.avatar, 'stones', r.stones,
                                        'shops', r.shops, 'is_me', r.id = auth.uid()) order by r.n)
    from ranked r where r.n <= 10 or r.id = auth.uid()), '[]'::jsonb);
end;
$$;

revoke execute on function public.potion_stones_board(text) from public, anon, authenticated;
grant execute on function public.potion_stones_board(text) to authenticated;
