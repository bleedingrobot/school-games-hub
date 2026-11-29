-- Silly Hero Titles (James, 30 Nov 2026 NZ): 20 more titles on the quest-reward list, e.g. Captain Noodle and the Wobbly.
-- hero_title_ids() gains them (mirrors HERO_TITLES in shared/quests/titles.ts; a test checks). Only adds ids, so every
-- owned_titles row and worn title stays valid.

create or replace function public.hero_title_ids()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'the-brave', 'the-kind', 'the-curious', 'the-bold', 'the-wise', 'the-cheerful', 'the-patient', 'the-steady',
    'moon-walker', 'star-seeker', 'gem-finder', 'dragon-friend', 'kind-captain', 'cloud-rider', 'wave-surfer',
    'number-explorer', 'puzzle-solver', 'map-maker', 'treasure-hunter', 'forest-ranger', 'sky-sailor', 'comet-chaser',
    'glow-worm-keeper', 'kiwi-guardian', 'storm-dancer', 'quest-keeper', 'rainbow-maker', 'monster-tamer',
    'castle-builder', 'river-runner', 'mountain-climber', 'light-bringer',
    'the-wobbly', 'captain-noodle', 'the-sneezy', 'sir-snacks-a-lot', 'sock-wizard',
    'banana-boss', 'the-giggly', 'professor-wiggles', 'pickle-pirate', 'duck-whisperer',
    'the-fluffy', 'toast-knight', 'jelly-legs', 'cheese-goblin', 'llama-drama',
    'the-upside-down', 'potato-prince', 'chicken-dancer', 'disco-penguin', 'bubble-blower'
  ]::text[]
$$;

revoke execute on function public.hero_title_ids() from public, anon, authenticated;
