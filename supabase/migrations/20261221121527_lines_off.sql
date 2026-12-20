-- Little Lines is taken off the site (James, 21 Dec 2026: "remove and delete little lines"). The game, its server
-- function code and its art are gone from the repo. This switches it off in every class, so its quests, achievements and
-- trophy stop showing, and new classes start with it off. Pupils' saves and earned rows are kept until James decides
-- whether to drop them (that would be a separate step, pasted by James).

alter table public.app_settings alter column lines_enabled set default false;
update public.app_settings set lines_enabled = false where lines_enabled;
