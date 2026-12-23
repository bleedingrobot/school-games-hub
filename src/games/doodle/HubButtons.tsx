import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Doodle Drive fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="dd-hubbtns">
      <a className="dd-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="dd-hbtn__word">Hub</span></a>
      <button type="button" className="dd-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="dd-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="dd-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="dd-hbtn__icon">?</span><span className="dd-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="dd-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="dd-sr">Sound</span>
      </button>
      <MusicButton className="dd-hbtn" />
      <PhoneFullScreenButton className="dd-hbtn" />
    </span>
  );
}
