/** The touch pad area under (or over) the fight, plus the "turn me sideways" hint for an upright phone. */
import type { Hands } from './hands';
import { TouchPad } from './Pad';

export function Pad({ hands, on, superReady, turnTip, onCloseTurn }: { hands: Hands; on: boolean; superReady: boolean; turnTip: string | null; onCloseTurn: () => void }) {
  return (
    <div className="bb-padarea" data-on={on || undefined}>
      {turnTip && on && (
        <p className="bb-turn" role="note">
          <span className="bb-turn__ico" aria-hidden="true">📱↻</span> {turnTip}
          <button type="button" className="bb-btn bb-btn--small bb-btn--ghost" onClick={onCloseTurn} aria-label="Close this hint">✕</button>
        </p>
      )}
      {on && <TouchPad hands={hands} superReady={superReady} />}
      {!on && <p className="bb-keyhint">Keys: A D walk · W jump · S crouch · J punch · K kick · L block · I special · U super · P pause</p>}
    </div>
  );
}
