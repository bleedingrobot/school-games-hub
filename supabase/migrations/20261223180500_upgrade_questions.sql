-- Light maths in the games that sell upgrades (James, 23 Dec 2026, on a card: "Upgrades, plus an offer after a win").
-- Each upgrade now asks one question, sent as the kind 'upgrade'. The answer is marked and counted in the pupil's set like any
-- other; no tally counts it. The only change to each game's own claim function is the list of kinds it takes, edited in place
-- (exact match on the newest body), so nothing else in it can be undone. Safe to run twice.
do $$
declare
  game text;
  body text;
  changed text;
begin
  foreach game in array array['blob', 'bumper', 'clay', 'ember', 'fluff', 'hyperforge', 'orbit', 'overdrive', 'pom', 'rocketcars',
    'saucer', 'slime', 'stride', 'tanks', 'tornado', 'valor', 'waveriders']
  loop
    body := pg_get_functiondef(format('public.%I(uuid, text, integer, boolean, text)', game || '_claim')::regprocedure);
    if body like '%''upgrade''%' then
      continue;
    end if;
    changed := regexp_replace(body, 'activity not in \((''[a-z]+''(, ''[a-z]+'')*)\)', 'activity not in (\1, ''upgrade'')');
    if changed = body then
      raise exception '%_claim does not list its kinds the way this migration expects', game;
    end if;
    execute changed;
  end loop;
end
$$;
