import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Falcon Flight covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
 * way back to the hub and the sound switch sit on the game's own screens.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="ff-hubbtns">
      <a className="ff-btn ff-btn--ghost ff-hubbtn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <MusicButton className="ff-btn ff-btn--ghost ff-hubbtn" />
      <button
        type="button" className="ff-btn ff-btn--ghost ff-hubbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="ff-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="ff-btn ff-btn--ghost ff-hubbtn" />
    </span>
  );
}
