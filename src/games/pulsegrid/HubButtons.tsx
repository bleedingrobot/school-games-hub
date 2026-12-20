import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Pulse Grid fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the game keeps its own volume and settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="pg-hubbtns">
      <a className="pg-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="pg-hbtn__word">Hub</span></a>
      <button type="button" className="pg-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="pg-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="pg-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="pg-hbtn__icon">?</span><span className="pg-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="pg-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="pg-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="pg-hbtn" />
    </span>
  );
}
