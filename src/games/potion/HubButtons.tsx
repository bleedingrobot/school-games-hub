import { useSound } from '../../sound';
import { setMusic, trackUrl, useMusicSettings } from '../classlive/music';

/**
 * Potion Shop fills the whole window, over the hub's bar (James, 18 Nov 2026: like Star Trader), so the way back to
 * the hub, the music switch (once the game has music) and the sound switch sit on the painting instead.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  const music = useMusicSettings();
  const hasMusic = !!trackUrl('game-potion');
  return (
    <span className="ps-hubbtns">
      <a className="ps-btn ps-btn--glass" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      {hasMusic && (
        <button
          type="button" className="ps-btn ps-btn--glass" aria-pressed={music.on}
          onClick={() => setMusic(music.on ? { on: false } : { on: true, volume: music.volume > 0 ? music.volume : 0.35 })}
          title={music.on ? 'Music is on: click to stop it' : 'Music is off: click to turn it on'}
        >
          <span aria-hidden="true">🎵</span><span className="ps-sr">Music</span>
        </button>
      )}
      <button
        type="button" className="ps-btn ps-btn--glass" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="ps-sr">Sound</span>
      </button>
    </span>
  );
}
