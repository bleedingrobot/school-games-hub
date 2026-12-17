import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Reel Bay covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"), so the
 * way back to the hub and the sound switch sit on the game's own screens.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="rb-hubbtns">
      <a className="rb-btn rb-btn--ghost rb-hubbtn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <MusicButton className="rb-btn rb-btn--ghost rb-hubbtn" />
      <button
        type="button" className="rb-btn rb-btn--ghost rb-hubbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="rb-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="rb-btn rb-btn--ghost rb-hubbtn" />
    </span>
  );
}
