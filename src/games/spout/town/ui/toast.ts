import { h } from './dom';
import { rootEl, uiLayer } from './root';

let host: HTMLDivElement | null = null;

function container(): HTMLDivElement {
  if (!host) {
    host = h('div', { class: 'spt-toasts', role: 'status', 'aria-live': 'polite' });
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
    { class: `spt-toast ${opts.kind ?? ''}` },
    opts.img ? h('img', { class: 'spt-toast-img', src: opts.img, alt: '' }) : opts.icon ? h('div', { class: 'spt-toast-icon' }, opts.icon) : null,
    h('div', { class: 'spt-toast-text' }, h('div', { class: 'spt-toast-title' }, title), body ? h('div', { class: 'spt-toast-body' }, body) : null),
  );
  c.appendChild(el);
  while (c.children.length > (rootEl().clientWidth < 760 ? 2 : 4)) c.removeChild(c.firstChild!);
  setTimeout(() => el.classList.add('spt-out'), opts.ms ?? 3200);
  setTimeout(() => el.remove(), (opts.ms ?? 3200) + 500);
}
