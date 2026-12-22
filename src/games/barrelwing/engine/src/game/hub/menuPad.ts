import { ActionInput } from '../systems/ActionInput';

/** A game controller in the menus: the stick or pad moves, A picks, B goes back. */
export function bindMenuPad(o: { active: () => boolean; move: (by: 1 | -1) => void; confirm: () => void; back: () => void }): void {
  const input = new ActionInput({ keyboard: false, touch: false });
  let was = false;
  const step = () => {
    requestAnimationFrame(step);
    const active = o.active();
    if (!active) { was = false; return; }
    if (!was) { input.flush(); was = true; }
    input.update();
    if (input.consume('down') || input.consume('right')) o.move(1);
    if (input.consume('up') || input.consume('left')) o.move(-1);
    if (input.consume('confirm')) o.confirm();
    if (input.consume('back')) o.back();
    input.endFrame();
  };
  step();
}
