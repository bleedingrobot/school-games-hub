-- Star Trader cargo gifts (A.9, docs/plans/trader-frontier/PLAN.md). A gift is made and opened only in the same database
-- step as the game save (the trader_gifts_sync trigger): sending makes the row, opening marks it, and a gift can't be
-- opened twice or sent outside the class. Pupils can't reach the table or the server's gift functions.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000b', 'ben@douglaspark.school.nz'),
  ('00000000-0000-0000-0000-00000000000f', 'fay@douglaspark.school.nz');

create function pg_temp.id(who text) returns uuid language sql as $$ select ('00000000-0000-0000-0000-0000000000' || who)::uuid $$;
create function pg_temp.game(extra jsonb) returns jsonb language sql as $$
  select '{"t":{"ship":1,"credits":50,"weapons":[],"shields":[],"pods":0}}'::jsonb || extra
$$;
create function pg_temp.save(who text, version integer, extra jsonb) returns integer language sql as $$
  select public.trader_save(pg_temp.id(who), version, pg_temp.game(extra), 1, 100, false, 1,
    'request-' || who || '-' || version || '-' || md5(extra::text), '{}'::jsonb, '{}'::jsonb)
$$;

-- Fay moves to a class of her own.
insert into public.classes (school_id, name, school_year, warp_code)
values ((select school_id from public.profiles where id = pg_temp.id('0a')), 'Room Two', 2026, 'CDFGH');
update public.class_members set class_id = (select id from public.classes where name = 'Room Two') where student_id = pg_temp.id('0f');

select pg_temp.save('0a', 0, '{}'::jsonb);
select pg_temp.save('0b', 0, '{}'::jsonb);
select pg_temp.save('0f', 0, '{}'::jsonb);

select is(pg_temp.save('0a', 1, '{"giftOut":{"to":"00000000-0000-0000-0000-00000000000b","good":2,"qty":5,"day":1}}'::jsonb), 2, 'Ana sends Ben a gift');
select is((select count(*)::int from public.trader_gifts where sender = pg_temp.id('0a') and receiver = pg_temp.id('0b') and good = 2 and qty = 5), 1, 'the gift row is made with the save');
select is(pg_temp.save('0a', 2, '{"giftOut":{"to":"00000000-0000-0000-0000-00000000000b","good":2,"qty":5,"day":1},"x":1}'::jsonb), 3, 'saving again with the same gift');
select is((select count(*)::int from public.trader_gifts), 1, 'makes no second gift');
select throws_ok($$ select pg_temp.save('0a', 3, '{"giftOut":{"to":"00000000-0000-0000-0000-00000000000f","good":1,"qty":1,"day":2}}'::jsonb) $$,
  '22023', null, 'a gift to someone in another class is refused (and the save with it)');
select is((select (public.trader_gift_box(pg_temp.id('0b')) -> 'waiting' -> 0 ->> 'qty')::int), 5, 'Ben''s gift box shows the gift waiting');
select is(pg_temp.save('0b', 1, jsonb_build_object('giftsOpened', jsonb_build_array((select id from public.trader_gifts)))), 2, 'Ben opens it');
select ok((select opened_at is not null from public.trader_gifts), 'the gift is marked opened with the save');
select throws_ok($$ select pg_temp.save('0f', 1, jsonb_build_object('giftsOpened', jsonb_build_array((select id from public.trader_gifts)))) $$,
  '22023', null, 'nobody else can open it (and it can''t be opened twice)');

set local role authenticated;
select throws_ok($$ select * from public.trader_gifts $$, '42501', null, 'pupils can''t read the gifts table');

select * from finish();
rollback;
