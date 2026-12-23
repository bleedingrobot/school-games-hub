import { MusicButton } from '../GameMusic';
import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Rail Builder fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play and the sound switch
 * sit on the game's own slim bar instead (the railway keeps its own sound and settings inside).
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="rl-hubbtns">
      <a className="rl-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="rl-hbtn__word">Hub</span></a>
      <button type="button" className="rl-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="rl-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="rl-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="rl-hbtn__icon">?</span><span className="rl-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="rl-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="rl-sr">Sound</span>
      </button>
      <MusicButton className="rl-hbtn" />
      <PhoneFullScreenButton className="rl-hbtn" />
    </span>
  );
}
