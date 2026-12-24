-- Quick looks' pond and moonlight gardens (docs/SUBITISING-PLAN.md section 16): 21 stages instead of 7, garden friends
-- (one for the first whole round of each day), and three trophies. Nothing is taken from anyone: the seven stages, their
-- plants and the Garden Gate stay as they are.
--
-- The settings stay in training_students.typing under "q". "f" (stages finished) now goes up to 21, and there are two new,
-- optional parts: "r" (days with a whole round = garden friends) and "d" (the last of those days).

insert into public.trophy_types (id, game, name, how, kind, repeat, art, sort) values
  ('quick-looks-pond', 'quick-looks', 'Lotus Cup', 'Grow the whole pond garden in Quick looks: all seven beds in flower.', 'trophy', 'once', null, 5241),
  ('quick-looks-moon', 'quick-looks', 'Moonlight Cup', 'Grow the whole moonlight garden in Quick looks: all seven beds in flower.', 'trophy', 'once', null, 5242),
  ('quick-looks-visitors', 'quick-looks', 'Garden Friends Cup', 'Bring all 21 friends to your Quick looks gardens. One comes for the first whole round of each day.', 'trophy', 'once', null, 5243);

-- A tab with older settings never takes a friend away (like "f", which record_training_student keeps at its highest).
create function public.quick_looks_keep_friends()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.typing ? 'q' and jsonb_typeof(old.typing -> 'q' -> 'r') = 'number'
     and (jsonb_typeof(new.typing -> 'q' -> 'r') is distinct from 'number'
          or (new.typing -> 'q' ->> 'r')::numeric < (old.typing -> 'q' ->> 'r')::numeric) then
    new.typing := jsonb_set(new.typing, '{q}', (new.typing -> 'q') || jsonb_strip_nulls(jsonb_build_object('r', old.typing -> 'q' -> 'r', 'd', old.typing -> 'q' -> 'd')));
  end if;
  return new;
end;
$$;

create trigger quick_looks_keep_friends before update of typing on public.training_students
for each row execute function public.quick_looks_keep_friends();

-- The gardens' trophies, on the same trigger as the Garden Gate. Never stops the save it rides on.
create or replace function public.garden_gate_after_save()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  grown integer := case when coalesce(new.typing -> 'q' ->> 'f', '') ~ '^[0-9]{1,2}$' then (new.typing -> 'q' ->> 'f')::integer else 0 end;
  friends integer := case when coalesce(new.typing -> 'q' ->> 'r', '') ~ '^[0-9]{1,3}$' then (new.typing -> 'q' ->> 'r')::integer else 0 end;
  won text;
begin
  for won in
    select t.id
    from (values ('quick-looks-gate', grown >= 7), ('quick-looks-pond', grown >= 14), ('quick-looks-moon', grown >= 21),
                 ('quick-looks-visitors', friends >= 21)) t(id, earned)
    where t.earned and not exists (select 1 from public.trophies w where w.player = new.player and w.trophy = t.id)
  loop
    begin
      perform public.award_trophy(new.player, won);
    exception when others then
      raise warning 'quick looks trophy % for %: %', won, new.player, sqlerrm;
    end;
  end loop;
  return null;
end;
$$;

revoke execute on function public.quick_looks_keep_friends(), public.garden_gate_after_save() from public, anon, authenticated;
