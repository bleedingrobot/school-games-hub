// Quick-skill variant choice for one hero: locked line, two-button group, or a read-only readout.
import { HERO_BY_ID, heroDefFor } from '../data/heroes.js';
import { usesVariant } from '../game/party.js';
import { t } from '../i18n/index.js';
import { h } from './dom.js';

function option({ labelKey, skill, picked, onPick }) {
  return h('button', {
    class: `btn variant-option${picked ? ' active' : ''}`,
    attrs: { 'aria-pressed': picked },
    onClick: onPick,
  },
  h('strong', { text: t(labelKey, { name: skill.name }) }),
  h('span', { class: 'variant-option-desc dim', text: skill.desc }));
}

// null for a hero with only one small skill.
export function variantPicker({ heroId, save, onChoose }) {
  if (!HERO_BY_ID[heroId].variant) return null;
  const chosen = usesVariant(save, heroId);
  return h('div', { class: 'variant-picker', attrs: { role: 'group', 'aria-label': t('party.variant.title') } },
    option({ labelKey: 'party.variant.base', skill: heroDefFor(heroId, false).skills[0], picked: !chosen, onPick: () => onChoose(false) }),
    option({ labelKey: 'party.variant.alt', skill: heroDefFor(heroId, true).skills[0], picked: chosen, onPick: () => onChoose(true) }));
}
