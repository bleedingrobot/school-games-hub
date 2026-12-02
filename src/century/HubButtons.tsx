import { PhoneFullScreenButton } from '../components/PhoneKit';
import { useSound } from '../sound';

/** Century Club fills the window, over the hub's bar, so the way back to the hub and the sound switch sit on the page. */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="cc-hubbtns">
      <a className="cc-btn cc-btn--glass" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <button
        type="button" className="cc-btn cc-btn--glass" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="cc-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="cc-btn cc-btn--glass" />
    </span>
  );
}
