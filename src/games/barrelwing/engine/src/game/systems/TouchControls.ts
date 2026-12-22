import type Phaser from 'phaser';
import { SaveManager } from './SaveManager';
import type { Player } from '../player/Player';
import type { Fighter } from '../brawl/Fighter';

type Action = 'jump' | 'dash' | 'pause' | 'attack';
let clearPointers: (() => void) | undefined;
export const touchInput = {
  held: new Set<Action>(), pressed: new Set<Action>(), released: new Set<Action>(), axisX: 0, axisY: 0, dashAim: 0, attackAim: 0,
  reset() { this.held.clear(); this.pressed.clear(); this.released.clear(); this.axisX = 0; this.axisY = 0; clearPointers?.(); },
};

/** A thumb stick on one side and big round buttons on the other. The style sheet shows them on touch screens only (the pause button always). */
export function installTouchControls(game: Phaser.Game): void {
  const root = document.createElement('nav'); root.id = 'touch-controls';
  root.setAttribute('aria-label', 'Game buttons'); root.hidden = true;
  const stick = document.createElement('div'); stick.id = 'joystick';
  stick.setAttribute('role', 'application'); stick.setAttribute('aria-label', 'Move');
  stick.innerHTML = '<span class="stick-knob"></span>';
  const knob = stick.querySelector<HTMLElement>('.stick-knob')!;
  let stickPointer: number | null = null;
  const moveStick = (e: PointerEvent) => {
    if (e.pointerId !== stickPointer) return;
    const bounds = stick.getBoundingClientRect();
    const radius = bounds.width * 0.34;
    const dx = e.clientX - bounds.x - bounds.width / 2, dy = e.clientY - bounds.y - bounds.height / 2;
    const distance = Math.hypot(dx, dy);
    const strength = Math.max(0, (Math.min(1, distance / radius) - 0.16) / 0.84);
    touchInput.axisX = distance ? dx / distance * strength : 0;
    touchInput.axisY = distance ? dy / distance * strength : 0;
    const visual = distance ? Math.min(radius, distance) / distance : 0;
    knob.style.transform = `translate(${dx * visual}px, ${dy * visual}px)`;
  };
  const stopMotion = () => {
    stickPointer = null;
    touchInput.axisX = 0;
    touchInput.axisY = 0;
    knob.style.transform = '';
    stick.classList.remove('held');
  };
  stick.addEventListener('pointerdown', e => {
    if (stickPointer !== null) return;
    e.preventDefault(); stickPointer = e.pointerId; stick.setPointerCapture(e.pointerId);
    stick.classList.add('held'); moveStick(e);
  });
  stick.addEventListener('pointermove', moveStick);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) stick.addEventListener(event, e => {
    if (e.pointerId === stickPointer) stopMotion();
  });
  root.append(stick);

  const pointerSets: Set<number>[] = [];
  const buttons = new Map<Action, HTMLButtonElement>();
  for (const [action, label, description] of [
    ['attack', 'Hit', 'Hit'], ['dash', 'Dash', 'Dash'], ['jump', 'Jump', 'Jump or flap'], ['pause', '❚❚', 'Pause'],
  ] as const) {
    const button = document.createElement('button'); button.type = 'button'; button.tabIndex = -1;
    button.innerHTML = `<span class="action-label">${label}</span>`;
    buttons.set(action, button);
    button.dataset.action = action; button.setAttribute('aria-label', description);
    const pointers = new Set<number>();
    pointerSets.push(pointers);
    button.addEventListener('pointerdown', e => {
      e.preventDefault(); button.setPointerCapture(e.pointerId); pointers.add(e.pointerId);
      const aim = touchInput.axisY < -0.4 ? -1 : touchInput.axisY > 0.55 ? 1 : 0;
      if (action === 'dash') touchInput.dashAim = aim;
      if (action === 'attack') touchInput.attackAim = aim;
      touchInput.held.add(action); touchInput.pressed.add(action); button.classList.add('held');
    });
    const release = (e: PointerEvent) => {
      if (pointers.delete(e.pointerId) && !pointers.size) {
        touchInput.held.delete(action);
        touchInput.released.add(action);
        button.classList.remove('held');
      }
    };
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) button.addEventListener(event, release);
    root.append(button);
  }
  clearPointers = () => {
    stopMotion();
    for (const pointers of pointerSets) pointers.clear();
    for (const button of buttons.values()) button.classList.remove('held');
  };
  document.getElementById('app')!.append(root);

  let previous = '', previousSettings = '';
  const feedback = (action: Action, label: string, progress: number, available: boolean) => {
    const button = buttons.get(action)!;
    const key = `${label}:${Math.round(progress * 20)}:${available}`;
    if (button.dataset.feedback === key) return;
    button.dataset.feedback = key;
    button.querySelector('.action-label')!.textContent = label;
    button.style.setProperty('--ready', String(progress));
    button.classList.toggle('waiting', !available);
  };
  const update = () => {
    const { touchScale, touchOpacity, leftHanded } = SaveManager.get().settings;
    const key = `${touchScale}:${touchOpacity}:${leftHanded}`;
    if (key !== previousSettings) {
      previousSettings = key;
      root.style.setProperty('--control-scale', String(touchScale));
      root.style.setProperty('--control-opacity', String(touchOpacity)); root.classList.toggle('left-handed', leftHanded);
    }
    const sprint = game.scene.getScene('SkySprint') as Phaser.Scene & { controlsActive?: boolean };
    const scene = game.scene.isActive('Brawl') ? 'Brawl' : game.scene.isActive('Game') ? 'Game' : game.scene.isActive('SkySprint') && sprint.controlsActive ? 'SkySprint' : '';
    if (scene) {
      const active = game.scene.getScene(scene) as Phaser.Scene & { player?: Player; human?: Fighter };
      const p = active.player, fighter = active.human;
      const flight = p?.mode === 'flight';
      root.classList.toggle('flying', !!flight);
      if (p) {
        const usable = !p.dead && !p.controlLocked;
        const air = !p.grounded && p.mode !== 'climb';
        feedback('jump', flight || air ? 'Flap' : 'Jump', 1, usable && (flight || !air || p.flapCharges > 0));
        feedback('dash', 'Dash', p.dashProgress, usable && p.dashReady);
      } else if (fighter) {
        feedback('jump', 'Jump', 1, !fighter.stunned && (fighter.grounded || fighter.airJumps > 0));
        const lift = touchInput.axisY < -0.4;
        feedback('dash', lift ? 'Zoom up' : touchInput.axisY > 0.55 ? 'Block' : 'Dash', fighter.dashProgress, !fighter.stunned && fighter.dashProgress === 1 && (!lift || fighter.canLift));
        feedback('attack', 'Hit', fighter.attackProgress, !fighter.stunned && fighter.attackProgress === 1);
      }
    }
    if (scene === previous) return;
    previous = scene;
    root.classList.toggle('sprinting', scene === 'SkySprint');
    root.classList.toggle('brawling', scene === 'Brawl'); root.hidden = !scene;
    touchInput.reset();
  };
  game.events.on('poststep', update);
  window.addEventListener('blur', () => touchInput.reset());
}
