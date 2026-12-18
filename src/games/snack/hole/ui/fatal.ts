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
  rootEl().querySelector('.sn-fatal')?.remove();
  const el = h(
    'div',
    { class: 'sn-fatal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'sn-fatal-title', 'aria-describedby': 'sn-fatal-body' },
    h(
      'div',
      { class: 'sn-fatal-box' },
      h('div', { class: 'sn-brand-hole sn-fatal-hole' }),
      h('h1', { id: 'sn-fatal-title' }, title),
      h('p', { id: 'sn-fatal-body' }, body),
      actions.length
        ? h('div', { class: 'sn-modal-actions' }, ...actions.map((a, i) => h('button', { class: `sn-btn ${i === 0 ? 'sn-primary' : 'sn-ghost'}`, onclick: a.onClick }, a.label)))
        : null,
    ),
  );
  uiLayer().appendChild(el);
  el.querySelector('button')?.focus();
}
