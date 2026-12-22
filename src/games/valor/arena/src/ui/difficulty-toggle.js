import { DIFFICULTY_HARD, DIFFICULTY_NORMAL } from '../data/hard.js';
import { t } from '../i18n/index.js';
import { h } from './dom.js';

// Two-way Normal / Hard switch, shown once Normal is beaten.
export function difficultyToggle({ value, onChange }) {
  const option = (id, label) => h('button', {
    class: `btn choice${value === id ? ' active' : ''}`, text: label, attrs: { 'aria-pressed': value === id }, onClick: () => onChange(id),
  });
  return h('div', { class: 'difficulty-toggle' },
    option(DIFFICULTY_NORMAL, t('difficulty.normal')),
    option(DIFFICULTY_HARD, t('difficulty.hard')));
}
