import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Merry’s Big Escape fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (the game's own buttons fill the corners). The game makes its own music, so there is no hub music button: the sound switch mutes it all.
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="mb-hubbtns">
      <a className="mb-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="mb-hbtn__word">Hub</span></a>
      <button type="button" className="mb-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="mb-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="mb-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="mb-hbtn__icon">?</span><span className="mb-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="mb-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="mb-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="mb-hbtn" />
    </span>
  );
}
