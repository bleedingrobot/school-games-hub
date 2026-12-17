import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/** Cinderwatch covers the whole window, so the way back to the hub and the sound switch sit on its own screens. */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="cw-hubbtns">
      <a className="cw-btn cw-btn--ghost" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <button
        type="button" className="cw-btn cw-btn--ghost" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="cw-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="cw-btn cw-btn--ghost" />
    </span>
  );
}
