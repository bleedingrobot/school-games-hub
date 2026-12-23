import { supabase } from '../lib/supabase';

/** What I have unlocked for my avatar (public.my_avatar_items, docs/AVATAR-PLAN.md). Pieces are named "hat:wizard". */
export interface MyAvatarItems {
  /** A teacher, who can wear every piece. */
  all: boolean;
  /** The locked pieces I have unlocked. Free ones are not listed. */
  owned: string[];
  /** Unlocked and not looked at in the avatar maker yet, newest first. */
  fresh: string[];
  achievements: number;
  games: number;
  trophies: number;
}

/** Null if it can't be read: the avatar maker then offers the free pieces and what I'm wearing. */
export async function fetchMyAvatarItems(): Promise<MyAvatarItems | null> {
  const { data, error } = await supabase.rpc('my_avatar_items');
  return error || !data || !Array.isArray((data as MyAvatarItems).owned) ? null : (data as MyAvatarItems);
}

/** The new pieces were shown. A failure only means they are marked new once more. */
export async function markMyAvatarItemsSeen(): Promise<void> {
  await supabase.rpc('mark_my_avatar_items_seen');
}
