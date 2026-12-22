/** Pom Patrol in the hub, on the school's `pom` server function (src/data/pom.ts). */
import { livePom } from '../../data/pom';
import { PomGame } from './PomGame';

export function PomPlay() {
  return <PomGame backend={livePom} />;
}
