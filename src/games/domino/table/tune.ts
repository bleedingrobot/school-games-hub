/** The music: one tune while building, one at the Topple Party (made for the game, music/MAKING.json). Quiet, and quieter during a question. */
import { useEffect, useRef } from 'react';

const TUNES = import.meta.glob<string>('../music/*.mp3', { eager: true, query: '?url', import: 'default' });
const tuneUrl = (name: string) => TUNES[`../music/${name}.mp3`];
const VOLUME = 0.26;

export function useTune(on: boolean, name: 'build' | 'party', hush: boolean) {
  const player = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const url = tuneUrl(name);
    if (!on || !url || typeof Audio === 'undefined') return;
    const a = new Audio(url);
    a.loop = true;
    a.volume = VOLUME;
    player.current = a;
    // A browser that wants a tap first: try again on the next one.
    const play = () => void a.play().catch(() => {});
    const hidden = () => (document.hidden ? a.pause() : play());
    play();
    window.addEventListener('pointerdown', play, { once: true });
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('pointerdown', play);
      document.removeEventListener('visibilitychange', hidden);
      a.pause();
      a.src = '';
      player.current = null;
    };
  }, [on, name]);
  useEffect(() => {
    if (player.current) player.current.volume = hush ? VOLUME * 0.3 : VOLUME;
  }, [hush, on, name]);
}
