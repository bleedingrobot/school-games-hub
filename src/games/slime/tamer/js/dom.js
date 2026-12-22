// Tiny DOM helpers.
export function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
export function btn(text, cls, onClick) {
  const b = el('button', 'btn ' + (cls || ''), text);
  b.type = 'button';
  b.addEventListener('click', (ev) => { ev.stopPropagation(); if (!b.disabled) onClick && onClick(ev); });
  return b;
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
export function bar(frac, cls) {
  const b = el('div', 'bar ' + (cls || ''));
  const f = el('i'); f.style.width = Math.max(0, Math.min(100, frac * 100)) + '%'; b.appendChild(f);
  return b;
}
let toastT = null;
export function toast(text, ms = 2000) {
  let t = $('#toast');
  if (!t) { t = el('div', '', ''); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = text; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
/**
 * A card with up to two buttons, in the game's own look (never the browser's own pop-up). A `gold` button is a maths offer:
 * big, gold and glowing, with the plain choice small under it. Gives 'gold', 'ok' or null (no, or Escape).
 */
export function dialog({ title, text = '', gold, goldNote, ok, no, picture }) {
  return new Promise((done) => {
    const wrap = el('div', 'askwrap'), box = el('div', 'askbox');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    const end = (v) => { removeEventListener('keydown', key, true); wrap.remove(); done(v); };
    const key = (e) => { if (e.key === 'Escape' && no) { e.stopPropagation(); end(null); } };
    if (picture) box.appendChild(picture);
    box.appendChild(el('h2', '', title));
    if (text) box.appendChild(el('p', '', text));
    if (gold) box.appendChild(goldBtn(gold, goldNote, () => end('gold')));
    const row = el('div', 'askrow');
    if (ok) row.appendChild(btn(ok, gold ? 'small ghost' : 'primary big', () => end('ok')));
    if (no) row.appendChild(btn(no, gold ? 'small ghost' : 'big ghost', () => end(null)));
    if (row.children.length) box.appendChild(row);
    wrap.appendChild(box);
    (document.getElementById('ui') || document.body).appendChild(wrap);
    addEventListener('keydown', key, true);
    box.querySelector('button')?.focus();
  });
}
/** The big gold button of a maths offer, with what it gives underneath. */
export function goldBtn(text, note, onClick) {
  const b = btn('', 'goldoffer', onClick);
  b.append(el('b', '', text)); if (note) b.append(el('span', '', note));
  return b;
}
