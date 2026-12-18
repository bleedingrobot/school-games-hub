import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * Paper Boat fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the
 * hub, How to play and the sound switch sit on the game instead (top left; the score, lanterns and drops sit top right).
 */
export function HubButtons({ onHelp, onGoals, onBack }: { onHelp: () => void; onGoals: () => void; onBack: (() => void) | null }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="pb-hubbtns">
      <a className="pb-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="pb-hbtn__word">Hub</span></a>
      {onBack && (
        <button type="button" className="pb-hbtn" onClick={onBack} aria-label="Back to the harbour"><span aria-hidden="true">⚓</span><span className="pb-hbtn__word" aria-hidden="true">Harbour</span></button>
      )}
      <button type="button" className="pb-hbtn" onClick={onGoals} aria-label="Goals"><span aria-hidden="true">🏆</span><span className="pb-hbtn__word" aria-hidden="true">Goals</span></button>
      <button type="button" className="pb-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="pb-hbtn__icon">?</span><span className="pb-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="pb-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="pb-sr">Sound</span>
      </button>
      <MusicButton className="pb-hbtn" />
      <PhoneFullScreenButton className="pb-hbtn" />
    </span>
  );
}
