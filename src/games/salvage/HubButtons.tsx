import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Deep Salvage fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (top left, shown on the ship and the pause screen; the sea has its own music).
 */
export function HubButtons({ onHelp, onGoals, onBack }: { onHelp: () => void; onGoals: () => void; onBack: (() => void) | null }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="sv-hubbtns">
      <a className="sv-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="sv-hbtn__word">Hub</span></a>
      {onBack && (
        <button type="button" className="sv-hbtn" onClick={onBack} aria-label="Back to the ship"><span aria-hidden="true">⚓</span><span className="sv-hbtn__word" aria-hidden="true">Ship</span></button>
      )}
      <button type="button" className="sv-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="sv-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="sv-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="sv-hbtn__icon">?</span><span className="sv-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="sv-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="sv-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="sv-hbtn" />
    </span>
  );
}
