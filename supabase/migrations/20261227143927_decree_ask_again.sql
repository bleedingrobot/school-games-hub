-- Royal Decree: a reign can last days, so a pupil who changes between Maths and Literacy part way through gets the riddles
-- they haven't answered yet from the subject they are on now (shared/decree/server.ts). Riddles already answered stay as they
-- were. Additive: one new server-only function.
--
-- Returns the reign's riddles as they now are, or null when it isn't the pupil's open reign or the list is another length.
create function public.decree_ask_again(player uuid, reign bigint, questions jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  kept jsonb;
begin
  if jsonb_typeof(decree_ask_again.questions) is distinct from 'array' then
    raise exception 'That question list is not right.' using errcode = '22023';
  end if;
  update public.decree_reigns r set
    questions = (
      select jsonb_agg(case when r.answered ? (n.slot - 1)::text then r.questions -> (n.slot - 1)::integer else n.question end order by n.slot)
      from jsonb_array_elements(decree_ask_again.questions) with ordinality as n (question, slot))
  where r.id = decree_ask_again.reign and r.player = decree_ask_again.player and r.status = 'playing'
    and jsonb_array_length(r.questions) > 0
    and jsonb_array_length(r.questions) = jsonb_array_length(decree_ask_again.questions)
  returning r.questions into kept;
  return kept;
end;
$$;

revoke execute on function public.decree_ask_again(uuid, bigint, jsonb) from public, anon, authenticated;
grant execute on function public.decree_ask_again(uuid, bigint, jsonb) to service_role;
