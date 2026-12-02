-- Century Club on the home page (docs/plans/ladder-100/PLAN.md): the home strip's ring and streak come in my_home_page()'s
-- one answer, as 'century' (my_century()), so the home page still makes one request (docs/SERVER-LOAD-PLAN.md, S.2).
-- Same exact-text edit as 20261121000200_class_quests_two.sql.
do $migration$
declare
  def text := pg_get_functiondef('public.my_home_page()'::regprocedure);
  needle text := '''classQuest'', public.my_class_quest(),';
begin
  if (length(def) - length(replace(def, needle, ''))) / length(needle) <> 1 then
    raise exception 'my_home_page edit did not match exactly once; nothing was changed';
  end if;
  def := replace(def, needle, '''century'', public.my_century(), ' || needle);
  execute def;
end;
$migration$;
