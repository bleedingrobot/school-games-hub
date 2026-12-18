-- Hearthlight (migration 20261218185635_classlive_hearth.sql, Class Live activity 'hearth'): the activity row and its
-- trophies. Run on a throw-away copy: scripts/scratch-test.sh classlive supabase/tests/database/classlive_hearth.test.sql
begin;
create extension if not exists pgtap with schema extensions;
select plan(3);

select is((select moves from public.classlive_activities where id = 'hearth'), false, 'Hearthlight has no moving Class Live avatars');
select is((select name from public.classlive_activities where id = 'hearth'), 'Hearthlight', '... named Hearthlight for the lobby button');
select is((select count(*)::int from public.achievement_types where measure like 'classlive_hearth_%'), 2, 'two Hearthlight trophies');

select * from finish();
rollback;
