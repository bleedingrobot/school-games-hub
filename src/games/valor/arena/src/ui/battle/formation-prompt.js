// When a boss gets its second wind, the battle stops once to offer a new team plan.
import { canSwitchFormation } from '../../engine/formation.js';
import { t } from '../../i18n/index.js';
import { availableFormations } from '../formation-view.js';
import { h } from '../dom.js';

const PHASE_TWO = 2;

function optionButton(def, currentId, pick) {
  const current = def.id === currentId;
  return h('button', { class: `btn formation-option${current ? ' active' : ''}`, attrs: { 'data-formation': def.id }, onClick: () => pick(def.id) },
    h('strong', { text: current ? t('battle.formation.current', { name: def.name }) : def.name }),
    h('span', { class: 'formation-option-desc dim', text: def.desc }));
}

export function maybeShowFormationPrompt(ctx, events) {
  const { ui } = ctx;
  if (ui.formationPromptShown || ui.state.outcome !== null || !events.some((e) => e.type === 'phase' && e.phase === PHASE_TWO)) return;
  const options = availableFormations(ctx.save);
  if (options.length === 0 || !canSwitchFormation(ui.state)) return;
  ui.formationPromptShown = true;
  ctx.hold('formation');
  const currentId = ui.state.formationId;
  const pick = (id) => {
    layer.remove();
    if (id !== null && id !== currentId) ctx.loop.queue({ type: 'setFormation', formationId: id });
    ctx.release('formation');
  };
  const layer = h('div', { class: 'tutorial-layer' }, h('div', { class: 'tutorial-card formation-prompt' },
    h('p', { class: 'tutorial-text', text: t('battle.formation.prompt') }),
    h('div', { class: 'formation-prompt-options' }, ...options.map((def) => optionButton(def, currentId, pick))),
    h('button', { class: 'btn btn-primary', text: t('battle.formation.skip'), onClick: () => pick(null) })));
  ctx.screenEl.append(layer);
}
