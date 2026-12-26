-- Fixes from the blind review of literacy (docs/plans/literacy-in-hub/PLAN.md "Review"). Nothing is dropped or deleted.
--   1. question_log notes which questions were literacy, and the maths reports leave them out.
--   2. Help me opened on a literacy question no longer uses up the next maths answer, nor the other way round, and isn't counted
--      in the maths Help me report.
--   3. Which teacher's focus is running for a student is worked out in one place, running_focus(), for both subjects.
--   4. teacher_class_literacy() also gives each student's literacy focus.

-- 1.
alter table public.question_log add column literacy boolean not null default false;

-- 3. The rules maths_focus_of() already had, for the subject asked.
create function public.running_focus(player uuid, literacy boolean)
returns public.maths_focuses
language sql
stable
security definer
set search_path = ''
as $$
  -- A teacher focus only counts while it is running, and only in the class it was made for.
  select f.* from public.maths_focuses f
  where f.class_id = public.current_class_of(running_focus.player)
    and (f.skills[1] like 'lit-%') = running_focus.literacy
    and f.starts_at <= now()
    and least(f.ends_at, coalesce(f.ended_at, 'infinity')) > now()
    and (f.scope = 'class'
         or (f.scope = 'student' and f.student_id = running_focus.player)
         or (f.scope = 'group' and exists (
               select 1 from public.class_group_members gm where gm.group_id = f.group_id and gm.student_id = running_focus.player)))
  order by case f.scope when 'student' then 1 when 'group' then 2 else 3 end, f.starts_at desc, f.id
  limit 1
$$;
revoke execute on function public.running_focus(uuid, boolean) from public, anon, authenticated;

create or replace function public.literacy_focus_of(player uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object('source', 'teacher-' || f.scope, 'skills', to_jsonb(f.skills), 'onlyThese', f.only_these,
                            'endsAt', least(f.ends_at, coalesce(f.ended_at, f.ends_at)))
  from public.running_focus(literacy_focus_of.player, true) f where f.id is not null
$$;

do $edit$
declare
  edits text[][] := array[
    ['log_questions(jsonb)', $q$(player, game, spot, skipped, shown_ms, at)$q$, $q$(player, game, spot, skipped, shown_ms, at, literacy)$q$],
    ['log_questions(jsonb)', $q$least(to_timestamp((e ->> 'at')::numeric / 1000.0), now())$q$,
      $q$least(to_timestamp((e ->> 'at')::numeric / 1000.0), now()), coalesce(e -> 'literacy' = 'true'::jsonb, false)$q$],
    ['teacher_maths_week(uuid)', $q$l.at > week group by l.player$q$, $q$l.at > week and not l.literacy group by l.player$q$],
    ['teacher_question_skips(uuid, integer)', $q$q.at > since$q$, $q$q.at > since and not q.literacy$q$],
    ['teacher_help_report(uuid)', $q$c.at > week$q$, $q$c.at > week and c.kind <> 'literacy'$q$],
    ['teacher_help_report(uuid)', $q$l.at > week and not l.skipped$q$, $q$l.at > week and not l.skipped and not l.literacy$q$],
    ['record_fact_answers(uuid, text, uuid, jsonb, integer, integer, integer, integer)',
      $q$h.player = record_fact_answers.player for update$q$, $q$h.player = record_fact_answers.player and h.kind <> 'literacy' for update$q$],
    ['record_literacy_answers(uuid, uuid, jsonb)',
      $q$h.player = record_literacy_answers.player for update$q$, $q$h.player = record_literacy_answers.player and h.kind = 'literacy' for update$q$],
    ['teacher_class_literacy(uuid)', $q$'facts', public.literacy_facts_of(p.id),$q$,
      $q$'facts', public.literacy_facts_of(p.id), 'focus', public.literacy_focus_of(p.id),$q$]];
  expected integer;
  def text;
  found integer;
  a integer;
  b integer;
begin
  for i in 1 .. array_length(edits, 1) loop
    def := pg_get_functiondef(('public.' || edits[i][1])::regprocedure);
    found := (length(def) - length(replace(def, edits[i][2], ''))) / length(edits[i][2]);
    expected := case edits[i][1] when 'teacher_question_skips(uuid, integer)' then 3 else 1 end;
    if found <> expected then
      raise exception '% has changed (found %); nothing was changed', edits[i][1], found;
    end if;
    execute replace(def, edits[i][2], edits[i][3]);
  end loop;

  -- maths_focus_of() asks running_focus() instead of keeping its own copy of the rules.
  def := pg_get_functiondef('public.maths_focus_of(uuid)'::regprocedure);
  a := strpos(def, 'select * into running from public.maths_focuses f');
  b := strpos(def, 'limit 1;');
  if a = 0 or b < a or strpos(substr(def, a, b - a), $q$not like 'lit-%'$q$) = 0 then
    raise exception 'maths_focus_of() has changed; nothing was changed';
  end if;
  execute substr(def, 1, a - 1) || 'select * into running from public.running_focus(player, false);' || substr(def, b + length('limit 1;'));
end;
$edit$;
