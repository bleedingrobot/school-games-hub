import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * KleptoKitty fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (top left; the clock and loot sit top right).
 */
export function HubButtons({ onHelp, onGoals, onBack }: { onHelp: () => void; onGoals: () => void; onBack: (() => void) | null }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="kk-hubbtns">
      <a className="kk-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="kk-hbtn__word">Hub</span></a>
      {onBack && (
        <button type="button" className="kk-hbtn" onClick={onBack} aria-label="Back to the mansions"><span aria-hidden="true">🏰</span><span className="kk-hbtn__word" aria-hidden="true">Mansions</span></button>
      )}
      <button type="button" className="kk-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="kk-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="kk-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="kk-hbtn__icon">?</span><span className="kk-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="kk-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="kk-sr">Sound</span>
      </button>
      <MusicButton className="kk-hbtn" />
      <PhoneFullScreenButton className="kk-hbtn" />
    </span>
  );
}
