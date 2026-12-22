/** Ember Rescue in the hub, on the school's `ember` server function (src/data/ember.ts). */
import { liveEmber } from '../../data/ember';
import { EmberGame } from './EmberGame';

export function EmberPlay() {
  return <EmberGame backend={liveEmber} />;
}
