-- Blocky Survivors: maths at every upgrade, after Goblin Storm (James, 20 Dec 2026 NZ: "the maths power up should not be
-- optional, and happen for each upgrade"). The Power crate and the Double chest! offer are gone; each level-up and each
-- boss chest of a solo run asks one question and the answer sets how many cards you pick from (2, 3, or 4 when quick).
-- The moments keep their code names `crate` and `chest` (blocky_saves columns, blocky_*_maths_right), so tallies carry
-- on; only three achievements' words change.
update public.achievement_types set name = 'Power Up', emoji = '⚡', how = 'Answer right at a level up.' where id = 'blocky-crate1';
update public.achievement_types set name = 'Power Surge', emoji = '🔋', how = 'Answer right at 10 level ups.' where id = 'blocky-crate10';
update public.achievement_types set name = 'Chest Cracker', how = 'Answer right at a boss chest.' where id = 'blocky-chest1';
