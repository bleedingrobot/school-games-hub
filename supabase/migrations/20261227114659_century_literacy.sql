-- Century Club asks literacy too (docs/plans/ladder-100/PLAN.md, "Literacy"). It stays one daily 100, filled with maths, literacy or both.
-- Nothing is dropped or deleted but a size check, which comes back larger.
--   1. century_days.literacy: how many of a day's counted answers were literacy (its sets name their skills "lit-...").
--   2. teacher_century_week() also gives that count, so a teacher's maths table can say which answers weren't maths.
--   3. "Learn something new" remembers every step tried: both ladders together have more than the 400 it had room for.

alter table public.century_days add column literacy integer not null default 0 check (literacy >= 0);

alter table public.century_stats drop constraint century_stats_new_skills_check;
alter table public.century_stats add constraint century_stats_new_skills_check check (cardinality(new_skills) <= 2000);

do $edit$
declare
  edits text[][] := array[
    ['century_record(uuid, text, jsonb, integer, jsonb, integer)',
      $q$on_new = x.on_new + case when s.pick = 'new' then added else 0 end,$q$,
      $q$on_new = x.on_new + case when s.pick = 'new' then added else 0 end,
    literacy = x.literacy + case when s.skills[1] like 'lit-%' then added else 0 end,$q$],
    ['teacher_century_week(uuid)', $q$'done', (select jsonb_agg($q$,
      $q$'literacy', (select jsonb_agg(coalesce(x.literacy, 0) order by g.n)
               from generate_series(0, 4) g(n)
               left join public.century_days x on x.player = m.student_id and x.day = monday + g.n),
      'done', (select jsonb_agg($q$]];
  def text;
begin
  for i in 1 .. array_length(edits, 1) loop
    def := pg_get_functiondef(('public.' || edits[i][1])::regprocedure);
    if (length(def) - length(replace(def, edits[i][2], ''))) / length(edits[i][2]) <> 1 then
      raise exception '% has changed; nothing was changed', edits[i][1];
    end if;
    execute replace(def, edits[i][2], edits[i][3]);
  end loop;
end;
$edit$;
