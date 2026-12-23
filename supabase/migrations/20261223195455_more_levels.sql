-- More levels in four games (full review, 23 Dec 2026): Musical Match Saga 21 to 40, Doodle Drive 16 to 25 and Moon Touchdown's
-- six Commander flights, so their boards need higher limits. (Magic Star Adventure's worlds 11 to 20 already fit.)
update public.game_measures set high = 40 where game = 'match' and id = 'level';
update public.game_measures set high = 25 where game = 'doodle' and id = 'courses';
update public.game_measures set high = 75 where game = 'doodle' and id = 'stars';
update public.game_measures set high = 36 where game = 'moon' and id = 'stars';
