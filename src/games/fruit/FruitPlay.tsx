/** Fruit Slice Party in the hub, on the school's `fruit` server function (src/data/fruit.ts). */
import { liveFruit } from '../../data/fruit';
import { FruitGame } from './FruitGame';

export function FruitPlay() {
  return <FruitGame backend={liveFruit} />;
}
