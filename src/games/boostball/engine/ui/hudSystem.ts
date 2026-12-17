// Boost Ball's in-match display: KICKOFF's score, clock, boost dial, banners and feed (hud.ts), without its menus
// (the hub's React screens do those: ../../BoostBall.tsx). KICKOFF's ui.ts did this wiring along with its menus.
import './ui.css';
import type { Car } from '../sim/car';
import type { WorldEvent } from '../sim/world';
import type { Game } from '../game/game';
import type { MatchEvent } from '../game/match';
import type { CarEvent, Subsystem } from '../game/systems';
import { setBinds } from './glyphs';
import { Hud } from './hud';

export class HudSystem implements Subsystem {
  private hud: Hud | null = null;
  private root: HTMLElement | null = null;

  init(game: Game): void {
    setBinds(game.settings.binds);
    const root = document.createElement('div');
    root.className = 'kui';
    game.hud.querySelector('.kui')?.remove();
    game.hud.appendChild(root);
    this.root = root;
    this.hud = new Hud(root);
    this.hud.nameOf = (car) => (car === game.player.id ? 'You' : null);
    this.hud.reset(game, true);
  }
  onReset(game: Game): void {
    this.hud?.reset(game, game.world.tick === 0);
  }
  onWorldEvent(e: WorldEvent, game: Game): void {
    this.hud?.onWorldEvent(e, game);
  }
  onCarEvent(car: Car, e: CarEvent, game: Game): void {
    this.hud?.onCarEvent(car, e, game);
  }
  onMatchEvent(e: MatchEvent, game: Game): void {
    this.hud?.onMatchEvent(e, game);
  }
  frame(game: Game, dt: number): void {
    this.hud?.frame(game, dt, !game.menuOpen);
  }
  dispose(): void {
    this.root?.remove();
  }
}
