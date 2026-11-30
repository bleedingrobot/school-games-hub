import { useSound } from '../../sound';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { useReadAloud } from '../../speech';
import { VOICE_ON_BY_DEFAULT } from './voice';
import { setMusic, trackUrl, useMusicSettings } from '../classlive/music';

/**
 * Smash Quest covers the whole window, over the hub's bar, so the way back to the hub, Bella's speaker (she reads Granny
 * Jetpack aloud), the music switch (once the game has music) and the sound switch sit in its top bar.
 */
export function HubButtons() {
  const { soundOn, setSoundOn } = useSound();
  const voice = useReadAloud({ defaultOn: VOICE_ON_BY_DEFAULT });
  const voiceOn = voice.on && soundOn;
  const music = useMusicSettings();
  const hasMusic = !!trackUrl('game-bonkers');
  return (
    <span className="bq-hubbtns">
      <a className="bq-btn bq-btn--ghost" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
      {voice.available && (
        <button
          type="button" className={`bq-btn bq-btn--ghost${voiceOn ? '' : ' bq-btn--dim'}`} aria-pressed={voice.on} aria-label="Read aloud"
          onClick={() => voice.setOn(!voice.on)}
          title={!soundOn ? 'Read aloud: turn the sound on to hear it' : voice.on ? 'Read aloud is on: click to stop' : 'Read aloud is off: click to turn on'}
        >
          <span aria-hidden="true">🗣️</span>
        </button>
      )}
      {hasMusic && (
        <button
          type="button" className={`bq-btn bq-btn--ghost${music.on ? '' : ' bq-btn--dim'}`} aria-pressed={music.on} aria-label="Music"
          onClick={() => setMusic(music.on ? { on: false } : { on: true, volume: music.volume > 0 ? music.volume : 0.35 })}
          title={music.on ? 'Music is on: click to stop it' : 'Music is off: click to turn it on'}
        >
          <span aria-hidden="true">🎵</span>
        </button>
      )}
      <button
        type="button" className="bq-btn bq-btn--ghost" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="bq-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="bq-btn bq-btn--ghost" />
    </span>
  );
}
