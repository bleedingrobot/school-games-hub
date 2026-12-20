import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Little Lines fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the railway keeps its own sound and settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="ll-hubbtns">
      <a className="ll-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="ll-hbtn__word">Hub</span></a>
      <button type="button" className="ll-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="ll-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="ll-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="ll-hbtn__icon">?</span><span className="ll-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="ll-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="ll-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="ll-hbtn" />
    </span>
  );
}
