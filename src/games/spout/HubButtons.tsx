import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * Spout Town fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (top left, under the size ring: the game's own bar is along the top).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="spg-hubbtns">
      <a className="spg-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="spg-hbtn__word">Hub</span></a>
      <button type="button" className="spg-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="spg-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="spg-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="spg-hbtn__icon">?</span><span className="spg-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="spg-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="spg-sr">Sound</span>
      </button>
      <MusicButton className="spg-hbtn" />
      <PhoneFullScreenButton className="spg-hbtn" />
    </span>
  );
}
