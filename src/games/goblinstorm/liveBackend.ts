/**
 * Goblin Storm talking to the school's server (the `goblinstorm` function, docs/GOBLINSTORM-PLAN.md "Server"). The
 * function makes and marks the level-up questions and replays each run; the preview uses `standInBackend` instead.
 */
import { supabase } from '../../lib/supabase';
import { askGameFunction } from '../../lib/gameFunction';
import { fromServer, GoblinStormError, type BuyReply, type GoblinStormBackend, type MySave } from './backend';

export const liveGoblinStorm: GoblinStormBackend = fromServer(async (body) => {
  return askGameFunction('goblinstorm', body, 'The storm couldn’t be reached. Check the internet and try again.', 15_000);
}, async () => {
  // The pupil's own save only (the function reads auth.uid()); an empty one before their first finished run.
  const { data, error } = await supabase.rpc('my_goblinstorm');
  if (error || !data) throw new GoblinStormError('Your save couldn’t be loaded. Check the internet and try again.');
  return data as Partial<MySave>;
}, async (item) => {
  // One locked update on the pupil's own save: it checks the gold and the top level, so it can never overspend.
  const { data, error } = await supabase.rpc('buy_goblinstorm', { item });
  if (error || !data) throw new GoblinStormError('That couldn’t be bought. Check the internet and try again.');
  return data as BuyReply;
}, async () => {
  // Only ever sets the pupil's own "has had the guide" to true; if it fails, the guide just shows again next time.
  const { error } = await supabase.rpc('goblinstorm_guide_seen');
  if (error) throw new GoblinStormError('Couldn’t save that.');
});
