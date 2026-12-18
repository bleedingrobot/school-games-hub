import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * Snack Hole fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (top left, under the size ring: the game's own bar is along the top).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="snk-hubbtns">
      <a className="snk-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="snk-hbtn__word">Hub</span></a>
      <button type="button" className="snk-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="snk-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="snk-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="snk-hbtn__icon">?</span><span className="snk-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="snk-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="snk-sr">Sound</span>
      </button>
      <MusicButton className="snk-hbtn" />
      <PhoneFullScreenButton className="snk-hbtn" />
    </span>
  );
}
