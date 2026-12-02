import { useEffect } from 'react';
import { DAILY_GOAL } from '../../shared/century/config';

const WORDS: Record<number, { big: string; line: string }> = {
  25: { big: '25!', line: 'A quarter of the way. Keep climbing!' },
  50: { big: 'Halfway!', line: '50 done. You’ve got this!' },
  75: { big: '75!', line: 'Nearly there. The top is in sight!' },
  100: { big: 'CENTURY!', line: 'You’re in the Century Club today!' },
};

/**
 * The checkpoint moment: a quick burst at 25, 50 and 75 that goes by itself, and the big one at 100 (the ladder lights up,
 * confetti falls) that stays until tapped.
 */
export function Celebration({ checkpoint, answered, onClose }: { checkpoint: number; answered: number; onClose: () => void }) {
  const big = checkpoint >= DAILY_GOAL;
  const words = WORDS[checkpoint] ?? WORDS[25];
  useEffect(() => {
    if (big) return;
    const t = window.setTimeout(onClose, 2200);
    return () => window.clearTimeout(t);
  }, [big, onClose]);
  if (!big) {
    return (
      <div className="cc-burst" role="status" onClick={onClose}>
        <span className="cc-burst__star" aria-hidden="true">★</span>
        <strong>{words.big}</strong>
        <span>{words.line}</span>
      </div>
    );
  }
  return (
    <div className="cc-hundred" role="dialog" aria-modal="true" aria-label="Century!">
      <div className="cc-confetti" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => (
          <span key={i} style={{ ['--i' as string]: i, ['--x' as string]: `${(i * 37) % 100}%` }} />
        ))}
      </div>
      <div className="cc-hundred__card">
        <div className="cc-hundred__ladder" aria-hidden="true">
          {Array.from({ length: 10 }, (_, i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
        <p className="cc-hundred__big">💯 {words.big}</p>
        <p className="cc-hundred__line">{words.line}</p>
        <p className="cc-hundred__small">{answered} questions today. A Century Chest is waiting for you on the Century Club page!</p>
        <button type="button" className="cc-btn cc-btn--go" onClick={onClose} autoFocus>
          Woohoo!
        </button>
      </div>
    </div>
  );
}
