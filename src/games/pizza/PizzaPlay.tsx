/** Block City Pizza Dash in the hub, on the school's `pizza` server function (src/data/pizza.ts). */
import { livePizza } from '../../data/pizza';
import { PizzaGame } from './PizzaGame';

export function PizzaPlay() {
  return <PizzaGame backend={livePizza} />;
}
