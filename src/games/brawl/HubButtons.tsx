import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Bolt Brawlers covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the way
 * back to the hub and the sound switch sit on the game's own screens.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="bb-hubbtns">
      <a className="bb-btn bb-btn--ghost bb-hubbtn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <MusicButton className="bb-btn bb-btn--ghost bb-hubbtn" />
      <button
        type="button" className="bb-btn bb-btn--ghost bb-hubbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="bb-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="bb-btn bb-btn--ghost bb-hubbtn" />
    </span>
  );
}
