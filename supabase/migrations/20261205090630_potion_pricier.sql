-- Potion Shop pricier decorations and shop fronts (James, 5 Dec 2026 NZ): 3 new decorations and 2 new shop fronts, so
-- "every decoration" (16) and "every shop front" (7) are no longer every one. The goals stay as they are (achievements
-- already earned keep counting); only the words change.
update public.achievement_types set how = 'Put 16 decorations in your potion shop.' where id = 'potion-grand-workshop';
update public.achievement_types set how = 'Buy 7 new shop fronts in Potion Shop.' where id = 'potion-among-stars';
