import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Menagerie fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game instead (top left; the tower's count is in the middle).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="mng-hubbtns">
      <a className="mng-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="mng-hbtn__word">Hub</span></a>
      <button type="button" className="mng-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="mng-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="mng-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true">?</span><span className="mng-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="mng-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="mng-sr">Sound</span>
      </button>
      <MusicButton className="mng-hbtn" />
      <PhoneFullScreenButton className="mng-hbtn" />
    </span>
  );
}
