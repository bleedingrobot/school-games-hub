/** Is this played by touch? True on phones and tablets, and on a touch laptop once its screen is touched. */
let touch = window.matchMedia('(pointer: coarse)').matches;
const mark = () => document.body.classList.toggle('touch', touch);
mark();
window.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !touch) { touch = true; mark(); }
}, true);
window.addEventListener('keydown', e => {
  // A keyboard on a tablet: the arrow keys put the touch buttons away.
  if (touch && e.isTrusted && ['ArrowLeft', 'ArrowRight'].includes(e.key)) { touch = false; mark(); }
}, true);
export const isTouch = (): boolean => touch;
