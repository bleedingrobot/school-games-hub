import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { MusicButton } from '../GameMusic';

/**
 * Citty fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to the hub,
 * How to play, Pip's Boutique and the sound switches sit on the town instead (top right).
 */
export function HubButtons({ onHelp, onBoutique }: { onHelp: () => void; onBoutique: () => void }) {
  const { soundOn, setSoundOn } = useSound();
  return (
    <span className="ct-hubbtns">
      <a className="ct-hbtn" href="#/"><span aria-hidden="true">⌂</span><span className="ct-hbtn__word">Hub</span></a>
      <button type="button" className="ct-hbtn" onClick={onBoutique} aria-label="Pip’s Boutique"><span aria-hidden="true">🎩</span><span className="ct-hbtn__word" aria-hidden="true">Boutique</span></button>
      <button type="button" className="ct-hbtn" onClick={onHelp} aria-label="How to play"><span aria-hidden="true" className="ct-hbtn__icon">?</span><span className="ct-hbtn__word" aria-hidden="true">How to play</span></button>
      <button
        type="button" className="ct-hbtn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="ct-sr">Sound</span>
      </button>
      <MusicButton className="ct-hbtn" />
      <PhoneFullScreenButton className="ct-hbtn" />
    </span>
  );
}
