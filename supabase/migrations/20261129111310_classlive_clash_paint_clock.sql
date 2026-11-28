-- Colour Clash: a move sometimes painted nothing (and "Test and publish" went red on 29 Nov 2026 NZ, classlive_clash test 4).
-- classlive_clash_paint read the clock once, then classlive_move read it again to save the spot, and painting needed the two
-- to be the same millisecond. Now a move paints when classlive_move saved it in this call (its time is newer than the spot
-- before). Same as 20261127164215_classlive_clash_wide.sql otherwise; grants stay (create or replace keeps them).

create or replace function public.classlive_clash_paint(target bigint, x double precision, y double precision, since bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  now_ms bigint := floor(extract(epoch from clock_timestamp()) * 1000);
  prev public.classlive_spots%rowtype;
  had boolean;
  cur public.classlive_spots%rowtype;
  spots jsonb;
  g jsonb;
  r jsonb;
  n integer := 0;
  zero bigint;
  t bigint;
  tm integer;
  brush_to bigint;
  wide boolean;
  gap double precision;
  steps integer;
  s integer;
  px double precision;
  py double precision;
  cx integer;
  cy integer;
  dx integer;
  dy integer;
  hole boolean;
  w double precision;
  cols integer;
  tw double precision;
  idxs integer[] := '{}';
begin
  if me is null then
    return null;
  end if;
  select * into prev from public.classlive_spots sp where sp.room = target and sp.player = me;
  had := found;
  spots := public.classlive_move(target, x, y);
  if spots is null then
    return null;
  end if;
  select st.session -> 'game' into g from public.classlive_state st where st.room = target;
  if g is null or g ->> 'kind' is distinct from 'clash' then
    return jsonb_build_object('spots', spots, 'round', 0, 'now', now_ms, 'tiles', '[]'::jsonb);
  end if;
  r := g -> 'round';
  -- The board is w wide (1 high) for games started since the wide map; older ones are square. Same maths as colsOf / tileW
  -- in shared/classlive/clash.ts: round(24 * w) columns, 24 rows.
  w := coalesce((g ->> 'w')::double precision, 1);
  cols := round(24 * w)::integer;
  tw := w / cols;
  if r is not null and jsonb_typeof(r) = 'object' then
    n := coalesce((r ->> 'n')::integer, 0);
  end if;
  zero := (g ->> 'zeroMs')::bigint;
  select * into cur from public.classlive_spots sp where sp.room = target and sp.player = me;
  -- Paint only a move saved by this call, while this round's painting is on.
  if n > 0 and zero is not null and had and cur.at_ms > prev.at_ms and coalesce(jsonb_typeof(r -> 'result'), 'null') = 'null' then
    t := now_ms - zero;
    tm := (g -> 'mine' -> me::text ->> 'team')::integer;
    if tm between 1 and 4 and t >= (r ->> 'paintFrom')::bigint and t < (r ->> 'paintTo')::bigint then
      brush_to := (g -> 'mine' -> me::text ->> 'brushTo')::bigint;
      wide := brush_to is not null and t < brush_to;
      hole := coalesce((r ->> 'hole')::boolean, false);
      gap := sqrt((cur.x - prev.x) ^ 2 + (cur.y - prev.y) ^ 2);
      -- A long jump (a teleport, a new round's start) paints only where they land.
      if gap > 0.6 * least(5, greatest(0, now_ms - prev.at_ms) / 1000.0) + 0.06 then
        prev.x := cur.x;
        prev.y := cur.y;
        gap := 0;
      end if;
      steps := greatest(1, ceil(gap / (1.0 / 48))::integer);
      for s in 0..steps loop
        px := prev.x + (cur.x - prev.x) * s / steps;
        py := prev.y + (cur.y - prev.y) * s / steps;
        cx := least(cols - 1, greatest(0, floor(px / tw)::integer));
        cy := least(23, greatest(0, floor(py * 24)::integer));
        for dy in (case when wide then -1 else 0 end)..(case when wide then 1 else 0 end) loop
          for dx in (case when wide then -1 else 0 end)..(case when wide then 1 else 0 end) loop
            if cx + dx between 0 and cols - 1 and cy + dy between 0 and 23
              and not (hole and sqrt(((cx + dx + 0.5) * tw - w / 2) ^ 2 + ((cy + dy + 0.5) / 24 - 0.5) ^ 2) < 0.15) then
              idxs := idxs || ((cy + dy) * cols + cx + dx);
            end if;
          end loop;
        end loop;
      end loop;
      perform public.classlive_clash_put(target, n, tm, me, idxs, now_ms);
    end if;
  end if;
  return jsonb_build_object('spots', spots, 'round', n, 'now', now_ms,
    'tiles', case when n > 0 then public.classlive_clash_changes(target, n, since) else '[]'::jsonb end);
end;
$$;
