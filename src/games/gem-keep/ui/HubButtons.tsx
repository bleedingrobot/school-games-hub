import { MusicButton } from '../../GameMusic';
import { useSound } from '../../../sound';
import { PhoneFullScreenButton } from '../../../components/PhoneKit';

/**
 * Gem Keep fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
 * the hub and the sound switch sit in the campaign map's top bar instead.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="gk-hubbtns">
      <a className="gk-glass" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      <MusicButton className="gk-glass" />
      <button
        type="button" className="gk-glass" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="sr-only">Sound</span>
      </button>
      <PhoneFullScreenButton className="gk-glass" />
    </span>
  );
}
