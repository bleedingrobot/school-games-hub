/** CatDuck Pinball in the hub, on the school's `catduck` server function (src/data/catduck.ts). */
import { liveCatDuck } from '../../data/catduck';
import { CatDuckGame } from './CatDuckGame';

export function CatDuckPlay() {
  return <CatDuckGame backend={liveCatDuck} />;
}
