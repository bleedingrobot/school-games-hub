import { h } from './dom';
import { rootEl, uiLayer } from './root';

let host: HTMLDivElement | null = null;

function container(): HTMLDivElement {
  if (!host) {
    host = h('div', { class: 'sn-toasts', role: 'status', 'aria-live': 'polite' });
    uiLayer().appendChild(host);
  }
  return host;
}

/** Forgets the toast box (the game is closing, its elements go with the root). */
export function resetToasts(): void {
  host = null;
}

/** Small notification card that slides in and fades out. */
export function toast(title: string, body = '', opts: { icon?: string; img?: string; kind?: string; ms?: number } = {}): void {
  const c = container();
  const el = h(
    'div',
    { class: `sn-toast ${opts.kind ?? ''}` },
    opts.img ? h('img', { class: 'sn-toast-img', src: opts.img, alt: '' }) : opts.icon ? h('div', { class: 'sn-toast-icon' }, opts.icon) : null,
    h('div', { class: 'sn-toast-text' }, h('div', { class: 'sn-toast-title' }, title), body ? h('div', { class: 'sn-toast-body' }, body) : null),
  );
  c.appendChild(el);
  while (c.children.length > (rootEl().clientWidth < 760 ? 2 : 4)) c.removeChild(c.firstChild!);
  setTimeout(() => el.classList.add('sn-out'), opts.ms ?? 3200);
  setTimeout(() => el.remove(), (opts.ms ?? 3200) + 500);
}
