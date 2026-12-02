import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Clan Quest fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
 * the hub and the sound switch sit on the game's title instead.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="cq-hubbtns">
      <a className="cq-btn" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <MusicButton className="cq-btn" />
      <button
        type="button" className="cq-btn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="sr-only">Sound</span>
      </button>
      <PhoneFullScreenButton className="cq-btn" />
    </span>
  );
}
