-- Blocky Survivors: maths at level-ups, as in Goblin Storm (James, 20 Dec 2026 NZ). The Power crate is gone; every third
-- level-up of a solo run asks one question and the answer sets how many cards you pick from (2, 3, or 4 when quick).
-- The moment keeps its code name `crate` (blocky_saves.crate, blocky_crate_maths_right), so tallies carry on; only the
-- two achievements' words change.
update public.achievement_types set name = 'Power Up', emoji = '⚡', how = 'Answer right at a level up.' where id = 'blocky-crate1';
update public.achievement_types set name = 'Power Surge', emoji = '🔋', how = 'Answer right at 10 level ups.' where id = 'blocky-crate10';
