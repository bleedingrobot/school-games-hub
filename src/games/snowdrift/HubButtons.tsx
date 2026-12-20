import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Snowdrift Valley fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the garden keeps its own music and settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="sd-hubbtns">
      <a className="sd-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="sd-hbtn__word">Hub</span></a>
      <button type="button" className="sd-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="sd-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="sd-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="sd-hbtn__icon">?</span><span className="sd-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="sd-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="sd-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="sd-hbtn" />
    </span>
  );
}
