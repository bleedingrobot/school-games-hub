// Choosing a team plan before a battle, and its name during one.
import { t } from '../i18n/index.js';
import { DEFAULT_FORMATION_ID, FORMATIONS, FORMATION_BY_ID } from '../data/formations.js';
import { formationsUnlocked } from '../game/progression.js';
import { h } from './dom.js';

// 均衡加上這個存檔已解鎖的陣形(依表上順序);沒解鎖任何陣形就是空陣列
export function availableFormations(save) {
  if (!formationsUnlocked(save)) return [];
  const owned = new Set(save.unlockedFormations);
  return FORMATIONS.filter((f) => f.id === DEFAULT_FORMATION_ID || owned.has(f.id));
}

// Nothing at all until the first team plans are won.
export function formationPicker({ save, selectedId, onSelect }) {
  const options = availableFormations(save);
  if (options.length === 0) return null;
  return h('div', { class: 'formation-picker', attrs: { role: 'group', 'aria-label': t('formation.title') } },
    h('span', { class: 'formation-picker-title', text: t('formation.title') }),
    ...options.map((f) => {
      const picked = f.id === selectedId;
      return h('button', {
        class: `btn formation-option${picked ? ' active' : ''}`,
        attrs: { 'aria-pressed': picked, 'data-formation': f.id },
        onClick: () => onSelect(f.id),
      },
      h('span', { class: 'formation-option-head' },
        h('strong', { text: f.name }),
        picked ? h('span', { class: 'formation-option-badge', text: `✓ ${t('party.picked')}` }) : null),
      h('span', { class: 'formation-option-desc dim', text: f.desc }));
    }),
    // Phones show names only in the row; this line carries the selected one's description there.
    h('p', { class: 'formation-picker-note dim', text: options.find((f) => f.id === selectedId)?.desc ?? '' }));
}

// 戰鬥 HUD 的小標籤文字;均衡或不認得的 id 回傳空字串
export function formationLabelText(formationId) {
  const def = typeof formationId === 'string' ? FORMATION_BY_ID[formationId] : null;
  return def && def.id !== DEFAULT_FORMATION_ID ? def.name : '';
}
