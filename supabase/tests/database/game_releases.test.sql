-- Games that come out a few at a time (20261228073824_game_releases.sql): held for pupils only, everywhere, until their day.
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

create function pg_temp.person(uid uuid, who text) returns void language sql as $$
  insert into auth.users (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', who || '@douglaspark.school.nz',
    '{"provider":"google","providers":["google"]}', '{}', now(), now());
$$;
create function pg_temp.sign_in(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'email',
    (select email from auth.users where id = uid), 'app_metadata', json_build_object('provider', 'google'))::text, true);
  set local role authenticated;
end $$;
select pg_temp.person('e0000000-0000-0000-0000-000000000001', 'pupil.release');
select pg_temp.person('e0000000-0000-0000-0000-000000000002', 'teacher.release');
update public.profiles set role = 'teacher', school_admin = true where id = 'e0000000-0000-0000-0000-000000000002';
update public.app_settings set orbit_enabled = true, golf_enabled = true, claw_enabled = true, bite_enabled = false;

create function pg_temp.plan_of(running boolean, hide integer) returns jsonb language sql security definer as $$
  select jsonb_build_object('running', running, 'hideFrom', public.nz_day(now()) + hide, 'games', jsonb_build_array(
    jsonb_build_object('game', 'orbit', 'on', public.nz_day(now()), 'star', true),
    jsonb_build_object('game', 'golf', 'on', public.nz_day(now()) + 7, 'star', true),
    jsonb_build_object('game', 'bite', 'on', public.nz_day(now()) + 3, 'star', true),
    jsonb_build_object('game', 'claw', 'on', null, 'star', false)))
$$;

select pg_temp.sign_in('e0000000-0000-0000-0000-000000000001');
select throws_ok($$ select public.admin_set_game_releases('{}') $$, '42501', null, 'a pupil can''t change the plan');
select throws_ok($$ select public.admin_game_releases() $$, '42501', null, 'or read it');
select is((select public.releases(s) from public.app_settings s), null, 'with no plan there is nothing to say');
reset role;

select pg_temp.sign_in('e0000000-0000-0000-0000-000000000002');
select lives_ok($$ select public.admin_set_game_releases(pg_temp.plan_of(true, 1)) $$, 'an admin saves a plan');
reset role;
select is((select golf_enabled from public.settings_of('e0000000-0000-0000-0000-000000000001')), true, 'nothing is held before the day the games go away');

select pg_temp.sign_in('e0000000-0000-0000-0000-000000000002');
select public.admin_set_game_releases(pg_temp.plan_of(true, 0));
select throws_ok($$ select public.admin_set_game_releases(jsonb_set(pg_temp.plan_of(true, 0), '{games,1,game}', '"chess"')) $$,
  '22023', null, 'a game with no switch can''t be in it');
reset role;
select is((select array[orbit_enabled, golf_enabled, claw_enabled] from public.settings_of('e0000000-0000-0000-0000-000000000001')),
  array[true, false, false], 'for a pupil: out today is on, next week''s and undated ones are off');
select is((select array[orbit_enabled, golf_enabled, claw_enabled] from public.settings_of('e0000000-0000-0000-0000-000000000002')),
  array[true, true, true], 'a teacher can open them all');

select pg_temp.sign_in('e0000000-0000-0000-0000-000000000001');
select is((select jsonb_build_array(r #>> '{now,game}', r #>> '{next,game}', r -> 'waiting', (select count(*) from jsonb_array_elements(r -> 'held')))
           from (select public.releases(s) as r from public.app_settings s) x),
  '["orbit", "golf", null, 3]'::jsonb, 'the pupil''s banner: out now and next, never a game the class has off');
reset role;
select pg_temp.sign_in('e0000000-0000-0000-0000-000000000002');
select is((select r -> 'held' from (select public.releases(s) as r from public.app_settings s) x), '[]'::jsonb, 'a teacher has nothing held');
select is((select jsonb_array_length(public.admin_game_releases() -> 'games')), 4, 'the admin reads the plan back');
select public.admin_set_game_releases(pg_temp.plan_of(false, 0));
reset role;
select is((select golf_enabled from public.settings_of('e0000000-0000-0000-0000-000000000001')), true, 'switched off, every game is back');

select * from finish();
rollback;
