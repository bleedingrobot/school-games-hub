import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * Cozy Island fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the island instead (top right: the island's own menu is top left).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="ci-hubbtns">
      <a className="ci-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="ci-hbtn__word">Hub</span></a>
      <button type="button" className="ci-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="ci-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="ci-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="ci-hbtn__icon">?</span><span className="ci-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="ci-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="ci-sr">Sound</span>
      </button>
      <MusicButton className="ci-hbtn" />
      <PhoneFullScreenButton className="ci-hbtn" />
    </span>
  );
}
