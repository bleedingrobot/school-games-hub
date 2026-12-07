-- Stage T4 of docs/plans/teacher-shared/PLAN.md: the 11 junior games' old Games tab reads. The site has asked
-- teacher_junior_classes (one call) instead since 30 Nov 2026 (T2, PR #1040); the API logs showed no call to any of
-- these from then to 7 Dec 2026, no code calls them and no database function does. James OK'd dropping them on a card,
-- 7 Dec 2026 NZ. (Dropping a function isn't one of the publish's guarded destructive lines; no data goes.)
drop function if exists public.teacher_beanstalk_class(uuid);
drop function if exists public.teacher_hop_class(uuid);
drop function if exists public.teacher_korora_class(uuid);
drop function if exists public.teacher_lizard_class(uuid);
drop function if exists public.teacher_parrot_class(uuid);
drop function if exists public.teacher_pigeon_class(uuid);
drop function if exists public.teacher_pipi_class(uuid);
drop function if exists public.teacher_robin_class(uuid);
drop function if exists public.teacher_swamphen_class(uuid);
drop function if exists public.teacher_tui_class(uuid);
drop function if exists public.teacher_weka_class(uuid);
