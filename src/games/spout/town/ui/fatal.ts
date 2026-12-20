import { h } from './dom';
import { rootEl, uiLayer } from './root';

export interface FatalAction {
  label: string;
  onClick: () => void;
}

/**
 * Full-screen message (inside the game's own box) for problems the game cannot recover from: no WebGL, a failed
 * start, or a frame that keeps throwing. Plain DOM, so it works even when the renderer never came up.
 */
export function showFatal(title: string, body: string, actions: FatalAction[] = []): void {
  rootEl().querySelector('.spt-fatal')?.remove();
  const el = h(
    'div',
    { class: 'spt-fatal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'spt-fatal-title', 'aria-describedby': 'spt-fatal-body' },
    h(
      'div',
      { class: 'spt-fatal-box' },
      h('div', { class: 'spt-brand-hole spt-fatal-hole' }),
      h('h1', { id: 'spt-fatal-title' }, title),
      h('p', { id: 'spt-fatal-body' }, body),
      actions.length
        ? h('div', { class: 'spt-modal-actions' }, ...actions.map((a, i) => h('button', { class: `spt-btn ${i === 0 ? 'spt-primary' : 'spt-ghost'}`, onclick: a.onClick }, a.label)))
        : null,
    ),
  );
  uiLayer().appendChild(el);
  el.querySelector('button')?.focus();
}
