-- Several sittings can run at once (a Year 5 and a Year 6 one for a mixed class): opening one no longer ends the others.

create or replace function public.assessment_open(target_class uuid, assessment text, chosen text[], modes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  school integer := public.my_school();
  new_code text;
  new_id bigint;
begin
  if not public.is_teacher() or target_class is null or not public.teaches_class(target_class) then
    raise exception 'That isn''t one of your classes.' using errcode = '42501';
  end if;
  perform public.assessment_clean_pick(assessment, chosen, modes);
  if cardinality(chosen) = 0 then raise exception 'Pick at least one part.' using errcode = '22023'; end if;

  -- A code no open sitting or Class Live game of the school is using (the Lobby's code box takes both).
  for i in 1..30 loop
    new_code := (1000 + floor(random() * 9000))::int::text;
    exit when not exists (
      select 1 from public.assessment_sittings s
      where s.school_id = school and s.code = new_code and public.assessment_is_open(s)
    ) and not exists (
      select 1 from public.classlive_rooms r left join public.classlive_state st on st.room = r.id
      where r.school_id = school and r.state <> 'over' and r.opened_at > now() - interval '3 hours'
        and (r.code = new_code or st.session ->> 'joinCode' = new_code)
    );
    new_code := null;
  end loop;
  if new_code is null then raise exception 'No free code right now. Try again.' using errcode = '55000'; end if;

  insert into public.assessment_sittings (teacher, class_id, school_id, assessment, chosen, modes, code)
  values (auth.uid(), target_class, school, assessment, chosen, modes, new_code)
  returning id into new_id;
  return jsonb_build_object('id', new_id, 'code', new_code);
end;
$$;
