// Valor Strike HUD (Hard battles only): a gauge and one button. Reads state.valor; never writes it.
import { t } from '../../i18n/index.js';
import { canStrike } from '../../engine/valor.js';
import { h } from '../dom.js';

const PERCENT = 100;

export function makeValorHud(onClick) {
  const bar = h('div', { class: 'valor-fill' });
  const label = h('span', { class: 'valor-label', text: t('battle.valor.label') });
  const button = h('button', {
    class: 'btn valor-btn', text: t('battle.valor.strike'), disabled: true, onClick: () => onClick?.(),
  });
  const el = h('div', { class: 'valor-hud is-off' }, label, h('div', { class: 'valor-bar' }, bar), button);
  return { el, bar, label, button };
}

// What the button sends, or null when there is nothing to send.
export const valorButtonCommand = (state) => (canStrike(state) ? { type: 'valorStrike' } : null);

function buttonModel(state) {
  if (state.valor.used) return { text: t('battle.valor.used'), cls: 'btn valor-btn', disabled: true };
  const ready = canStrike(state);
  return { text: t('battle.valor.strike'), cls: ready ? 'btn valor-btn is-ready' : 'btn valor-btn', disabled: !ready };
}

function setIf(cache, key, value, apply) {
  if (cache.get(key) === value) return;
  cache.set(key, value);
  apply(value);
}

export function patchValorHud(cache, view, state) {
  const { valor } = state;
  setIf(cache, 'valor:cls', !valor ? 'valor-hud is-off' : `valor-hud${valor.used ? ' is-used' : ''}`, (c) => { view.el.className = c; });
  if (!valor) return;
  const pct = Math.min(PERCENT, Math.round((valor.gauge / valor.max) * PERCENT));
  setIf(cache, 'valor:fill', `${pct}%`, (w) => { view.bar.style.width = w; });
  const model = buttonModel(state);
  setIf(cache, 'valor:btncls', model.cls, (c) => { view.button.className = c; });
  setIf(cache, 'valor:btntext', model.text, (text) => { view.button.textContent = text; });
  setIf(cache, 'valor:dis', model.disabled, (d) => { view.button.disabled = d; });
}
