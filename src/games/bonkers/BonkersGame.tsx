/**
 * Smash Quest's screens (docs/BONKERS-PLAN.md), on any backend: the school's server (BonkersPlay) or the preview's
 * trial in the browser. The path is fixed, like a Sky Isles turn: home > pick 1 of 2 quests > the fights > the
 * trainer (when the star bar is full) > the chest > back home. Drawn stand-ins (emoji) until the paintings (B.6).
 */
import { useCallback, useEffect, useState } from 'react';
import type { Progress } from '../../../shared/bonkers/engine';
import type { HeroClass, Look } from '../../../shared/bonkers/content';
import { BonkersError, type AdventureView, type BonkersBackend, type FinishReply, type LoadReply } from './backend';
import { Fight } from './Fight';
import { HeroPick, Inn, Results } from './Screens';
import { MonsterBook, Shop } from './Shop';
import type { ShopKind } from '../../../shared/bonkers/content';
import { HubButtons } from './HubButtons';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { useSound } from '../../sound';
import { useMusic, type Track } from '../classlive/music';
import { playBq } from './sfx';
import './bonkers.css';

type View =
  | { at: 'loading' }
  | { at: 'error'; message: string }
  | { at: 'inn'; loaded: LoadReply }
  | { at: 'hero'; loaded: LoadReply }
  | { at: 'shop'; loaded: LoadReply }
  | { at: 'book'; loaded: LoadReply }
  | { at: 'fight'; loaded: LoadReply; current: AdventureView }
  | { at: 'results'; loaded: LoadReply; before: Progress; result: FinishReply; current: AdventureView };

/** Reloads the page, once for each adventure (never a loop). False when it already did. */
function reloadOnce(seed: string): boolean {
  const key = `bq-reloaded-${seed}`;
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, '1');
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

const words = (e: unknown) => (e instanceof BonkersError || e instanceof Error ? e.message : 'Something went wrong. Please try again soon.');

export function BonkersGame({ backend, extra }: { backend: BonkersBackend; extra?: (h: { reload: () => void }) => React.ReactNode }) {
  const [view, setView] = useState<View>({ at: 'loading' });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const { soundOn } = useSound();
  const sfx = (...a: Parameters<typeof playBq>) => { if (soundOn) playBq(...a); };
  // Music (made on James's PC, src/games/classlive/music/game-bonkers*.mp3): home, fights, and the class boss.
  const track: Track = view.at === 'fight' ? (view.current.adventure.quest.kind === 'boss' ? 'game-bonkers-boss' : 'game-bonkers-fight') : 'game-bonkers';
  useMusic(track, true);

  const load = useCallback(async () => {
    setView({ at: 'loading' });
    try {
      const loaded = await backend.load();
      if (loaded.current) setView({ at: 'fight', loaded, current: loaded.current });
      else setView({ at: loaded.progress.hero ? 'inn' : 'hero', loaded });
    } catch (e) {
      setView({ at: 'error', message: words(e) });
    }
  }, [backend]);

  useEffect(() => {
    void load();
  }, [load]);

  // Each screen starts at the top of the window.
  useEffect(() => {
    document.querySelector('.bq-layer')?.scrollTo?.(0, 0);
  }, [view.at]);

  const pickHero = async (loaded: LoadReply, cls: HeroClass, look: Look) => {
    setBusy(true);
    try {
      const progress = await backend.hero(cls, look);
      sfx('pick');
      setView({ at: 'inn', loaded: { ...loaded, progress } });
    } catch (e) {
      setNote(words(e));
    } finally {
      setBusy(false);
    }
  };

  const shopping = async (loaded: LoadReply, act: () => Promise<Progress>, sound: 'buy' | 'wear') => {
    setBusy(true);
    setNote(null);
    try {
      const progress = await act();
      sfx(sound);
      setView({ at: 'shop', loaded: { ...loaded, progress } });
    } catch (e) {
      setNote(words(e));
    } finally {
      setBusy(false);
    }
  };
  const buy = (loaded: LoadReply, id: string) => shopping(loaded, () => backend.buy(id), 'buy');
  const wear = (loaded: LoadReply, kind: ShopKind, id: string | null) => shopping(loaded, () => backend.wear(kind, id), 'wear');

  const startQuest = async (loaded: LoadReply, quest: string) => {
    setBusy(true);
    setNote(null);
    try {
      const r = await backend.start(quest);
      const next = { ...loaded, ...(r.progress ? { progress: r.progress } : {}), ...(r.waiting !== undefined ? { waiting: r.waiting } : {}) };
      setView({ at: 'fight', loaded: next, current: r.current });
    } catch (e) {
      if (e instanceof BonkersError && e.code === 'stale') {
        void load();
        return;
      }
      setNote(words(e));
    } finally {
      setBusy(false);
    }
  };

  const finish = async (loaded: LoadReply, current: AdventureView) => {
    try {
      const result = await backend.finish(current.seed);
      setView({ at: 'results', loaded, before: loaded.progress, result, current });
    } catch (e) {
      if (e instanceof BonkersError && e.code === 'ended') {
        void load();
        return;
      }
      // The server's rules say the adventure isn't over: this page is an older copy of the game than the server's
      // (James, 29 Nov 2026: stuck on "Open the chest!" after the rules changed). Reload once to get the new game.
      if (e instanceof BonkersError && e.code === 'not-done' && reloadOnce(current.seed)) return;
      throw e;
    }
  };

  const backToInn = (loaded: LoadReply, result: FinishReply) =>
    setView({ at: 'inn', loaded: { ...loaded, progress: result.progress, waiting: result.waiting, quests: result.quests, current: null, boss: result.boss ?? loaded.boss } });

  return (
    <div
      className="bq-layer" data-testid="bonkers"
      // A little pop on every button (the fight's big buttons have their own sounds on top).
      onPointerDown={(e) => { if ((e.target as Element).closest?.('.bq-btn:not(:disabled), .bq-quest:not(:disabled)')) sfx('tap'); }}
    >
      <header className="bq-top">
        <span className="bq-title"><span aria-hidden="true">🥄</span> Smash Quest</span>
        <HubButtons />
      </header>
      <main className="bq-main">
        {view.at === 'loading' && <p className="bq-loading" role="status">Polishing the rolling pins…</p>}
        {view.at === 'error' && (
          <div className="bq-card bq-center">
            <p>{view.message}</p>
            <button type="button" className="bq-btn" onClick={() => void load()}>Try again</button>
          </div>
        )}
        {(view.at === 'inn' || view.at === 'hero') && !view.loaded.enabled && (
          <div className="bq-card bq-center"><p>Smash Quest isn’t switched on for your class yet.</p></div>
        )}
        {view.at === 'hero' && view.loaded.enabled && (
          <HeroPick busy={busy} hero={view.loaded.progress.hero} onPick={(cls, look) => void pickHero(view.loaded, cls, look)} />
        )}
        {view.at === 'inn' && view.loaded.enabled && (
          <Inn
            loaded={view.loaded}
            busy={busy}
            note={note}
            onQuest={(id) => void startQuest(view.loaded, id)}
            onChangeLook={() => setView({ at: 'hero', loaded: view.loaded })}
            onShop={() => { setNote(null); setView({ at: 'shop', loaded: view.loaded }); }}
            onBook={() => setView({ at: 'book', loaded: view.loaded })}
          />
        )}
        {view.at === 'shop' && (
          <Shop
            progress={view.loaded.progress} busy={busy} note={note}
            onBuy={(id) => void buy(view.loaded, id)} onWear={(k, id) => void wear(view.loaded, k, id)}
            onHome={() => { setNote(null); setView({ at: 'inn', loaded: view.loaded }); }}
          />
        )}
        {view.at === 'book' && <MonsterBook progress={view.loaded.progress} onHome={() => setView({ at: 'inn', loaded: view.loaded })} />}
        {view.at === 'fight' && (
          <Fight backend={backend} progress={view.loaded.progress} start={view.current} onDone={(current) => finish(view.loaded, current)} />
        )}
        {view.at === 'results' && (
          <Results before={view.before} result={view.result} current={view.current} onInn={() => backToInn(view.loaded, view.result)} offline={backend.offline} />
        )}
        <TrophyWonLine games={['bonkers']} watch={view.at === 'results' ? view.result : null} off={backend.offline} />
        {extra?.({ reload: () => void load() })}
      </main>
    </div>
  );
}
