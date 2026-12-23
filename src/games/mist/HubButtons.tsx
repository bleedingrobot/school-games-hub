import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Marble Mist fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the game keeps its own settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="mst-hubbtns">
      <a className="mst-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="mst-hbtn__word">Hub</span></a>
      <button type="button" className="mst-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="mst-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="mst-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="mst-hbtn__icon">?</span><span className="mst-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="mst-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="mst-sr">Sound</span>
      </button>
      <MusicButton className="mst-hbtn" />
      <PhoneFullScreenButton className="mst-hbtn" />
    </span>
  );
}
