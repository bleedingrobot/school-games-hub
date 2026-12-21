import { useSound } from '../../sound';
import { MusicButton } from '../GameMusic';
import { PhoneFullScreenButton } from '../../components/PhoneKit';

/**
 * Whisker Trap fills the whole window, over the hub's bar, so the way back to the hub, Goals, How to play, the sound switch
 * and the music switch sit on the game's own slim bar instead.
 */
export function HubButtons({ onHelp, onGoals }: { onHelp: () => void; onGoals: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="wt-hubbtns">
      <a className="wt-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="wt-hbtn__word">Hub</span></a>
      <button type="button" className="wt-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="wt-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="wt-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="wt-hbtn__icon">?</span><span className="wt-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="wt-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="wt-sr">Sound</span>
      </button>
      <MusicButton className="wt-hbtn" />
      <PhoneFullScreenButton className="wt-hbtn" />
    </span>
  );
}
