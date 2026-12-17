/**
 * The campaign map: ten levels a world along a trail (World 2, the Underdeep, once level 11 opens), with stars, and each one
 * practises, and locks until the level before's Level Key is passed.
 *
 * With the painted night map (art.ts), wide screens get the painting with a small gem button for each
 * level on its trail, joined by a glowing dotted route, and one card that tells about the level being
 * pointed at, focused or picked. Narrow screens (and no painting) get the list of stops.
 */
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { CAMPAIGN } from "../../../../shared/gem-keep/levels";
import { WORLD_SIZE, worldOf } from "../../../../shared/gem-keep/config";
import { KeyBadge } from "../../../kit";
import { CAMPAIGN_MARKERS, CAMPAIGN_MARKERS_2, campaignUrl } from "../art";
import { KEEP_LOOKS, type KeepLook } from "../../../../shared/gem-keep/modes";
import { isUnlocked, totalStars, type CampaignProgress } from "../progress";
import { TEXT } from "../strings";
import { HubButtons } from "./HubButtons";

const IDS = CAMPAIGN.map((l) => l.id);

/** Wide enough for the painting with stops on it (narrower screens get the list). */
const WIDE = "(min-width: 761px)";
function useWide(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia?.(WIDE);
      query?.addEventListener("change", notify);
      return () => query?.removeEventListener("change", notify);
    },
    () => window.matchMedia?.(WIDE).matches ?? false,
  );
}

export function CampaignMap({
  progress,
  note = TEXT.savedHere,
  focusNote = null,
  onPlay,
  taleWon = [],
  taleWords,
  taleButton,
  heroic = [],
  onHeroic,
  endless,
  look = 'castle',
  onLook,
}: {
  progress: CampaignProgress;
  /** Level ids won on Heroic (a purple 4th star). */
  heroic?: string[];
  /** Plays a 3-star level on Heroic. */
  onHeroic?: (index: number) => void;
  /** Endless Depths, once level 12 is won: the best wave and how to start. */
  endless?: { best: number; onPlay: () => void };
  /** The Keep look picked, and picking another. */
  look?: KeepLook;
  onLook?: (look: KeepLook) => void;
  /** Which levels' Tale challenges are won (docs/plans/stories/PLAN.md, ST.4). */
  taleWon?: boolean[];
  /** A level's Tale challenge, in words. */
  taleWords?: (index: number) => string;
  /** The Keeper's Tale button, in the header. */
  taleButton?: ReactNode;
  /** The line under the map, about saving. */
  note?: string;
  /** Why the maths isn't the level's tables: "Your teacher picked ×6 until Friday". Null when nothing changes them. */
  focusNote?: string | null;
  onPlay: (index: number) => void;
}) {
  const open = CAMPAIGN.map((_, i) => isUnlocked(progress, IDS, i));
  // The furthest open level that hasn't been won yet glows.
  const next = open.lastIndexOf(true);
  // World 2 (the Underdeep) opens with level 11; the map shows one world at a time, starting on the newest level's.
  const world2Open = open[WORLD_SIZE] ?? false;
  const [world, setWorld] = useState<1 | 2>(worldOf(Math.max(0, next)));
  const shownLevels = CAMPAIGN.map((_, i) => i).filter((i) => worldOf(i) === world);
  const painting = campaignUrl(false, world);
  const wide = useWide();
  const trailStyle = painting
    ? ({ "--gk-map-small": `url(${campaignUrl(true, world)})` } as React.CSSProperties)
    : undefined;
  return (
    <section
      className="gk-campaign"
      data-night={painting ? true : undefined}
      data-deep={world === 2 || undefined}
      data-world={(painting && wide) || undefined}
      aria-labelledby="gk-map-title"
    >
      <header className="gk-campaign__head">
        <div>
          <h1 id="gk-map-title">{world === 2 ? TEXT.mapTitle2 : TEXT.mapTitle}</h1>
          <p>{world === 2 ? TEXT.mapIntro2 : TEXT.mapIntro}</p>
          {onLook && (
            <span className="gk-looks" role="group" aria-label={TEXT.looksLabel}>
              {KEEP_LOOKS.map((l) => {
                const open = totalStars(progress) >= l.stars;
                return (
                  <button key={l.id} type="button" className="button gk-looks__button" aria-pressed={look === l.id} disabled={!open}
                    title={open ? l.name : TEXT.lookLocked(l.stars)} onClick={() => onLook(l.id)}>
                    <span aria-hidden="true">{open ? l.emoji : '🔒'}</span> {l.name}
                  </button>
                );
              })}
            </span>
          )}
          {world2Open && (
            <span className="gk-worlds" role="group" aria-label={TEXT.worldsLabel}>
              {([1, 2] as const).map((w) => (
                <button key={w} type="button" className="button gk-worlds__button" aria-pressed={world === w} onClick={() => setWorld(w)}>
                  {TEXT.worldName(w)}
                </button>
              ))}
            </span>
          )}
        </div>
        <span className="gk-campaign__side">
          <span className="gk-campaign__total">
            ★ {TEXT.totalStars(totalStars(progress), CAMPAIGN.length * 3)}
          </span>
          {taleButton}
          <HubButtons />
        </span>
      </header>
      {focusNote && (
        <p className="gk-campaign__focus" role="status">
          <span aria-hidden="true">🎯</span> {focusNote}. {TEXT.focusAllLevels}
        </p>
      )}
      {painting && wide ? (
        <PaintedWorld
          key={world}
          first={world === 2 ? WORLD_SIZE : 0}
          markers={world === 2 ? CAMPAIGN_MARKERS_2 : CAMPAIGN_MARKERS}
          painting={painting}
          progress={progress}
          open={open}
          next={next}
          onPlay={onPlay}
          taleWon={taleWon}
          taleWords={taleWords}
          heroic={heroic}
          onHeroic={onHeroic}
        />
      ) : (
        <ol
          className="gk-trail"
          data-painted={painting ? true : undefined}
          style={trailStyle}
        >
          {shownLevels.map((i) => {
            const level = CAMPAIGN[i];
            const k = i % WORLD_SIZE;
            const stars = progress[level.id]?.stars ?? 0;
            return (
              <li key={level.id}>
                <button
                  type="button"
                  className="gk-stop"
                  data-key={k < 9 ? String(k + 1) : undefined}
                  disabled={!open[i]}
                  data-next={
                    (i === next && !progress[level.id]?.keyPassed) || undefined
                  }
                  aria-label={`${TEXT.levelLabel(i + 1, level.name)}. ${TEXT.levelStars(stars)}.${open[i] ? "" : ` ${TEXT.locked(i)}.`}`}
                  title={open[i] ? level.intro : TEXT.locked(i)}
                  onClick={() => onPlay(i)}
                >
                  {k < 9 && <KeyBadge k={String(k + 1)} />}
                  <span className="gk-stop__number" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="gk-stop__name">{level.name}</span>
                  <Stars stars={stars} className="gk-stop__stars" />
                  {taleWon[i] && <span className="gk-stop__tale" title="Tale challenge won">📜</span>}
                  {heroic.includes(level.id) && <span className="gk-stop__heroic" title={TEXT.heroicWon}>★</span>}
                  {!open[i] && (
                    <span className="gk-stop__lock">
                      <span aria-hidden="true">🔒</span> {TEXT.locked(i)}
                    </span>
                  )}
                </button>
                {onHeroic && stars === 3 && (
                  <button type="button" className="button gk-heroic" data-won={heroic.includes(level.id) || undefined}
                    title={TEXT.heroicAbout} onClick={() => onHeroic(i)}>⚔️ {TEXT.heroic}</button>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {world === 2 && world2Open && (
        <div className="gk-endless">
          <h2>🕳️ {TEXT.endlessName}</h2>
          {endless ? (
            <>
              <p>{TEXT.endlessAbout(endless.best)}</p>
              <button type="button" className="button button--play" onClick={endless.onPlay}>{TEXT.endlessName}</button>
            </>
          ) : (
            <p>🔒 {TEXT.endlessLocked}</p>
          )}
        </div>
      )}
      <p className="gk-campaign__note" role="status">
        {note}
      </p>
    </section>
  );
}

function Stars({ stars, className }: { stars: number; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <span key={n} data-on={n <= stars || undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

/** The painting with a gem button per level on its trail, and one card about the level shown. */
function PaintedWorld({
  first,
  markers,
  painting,
  progress,
  open,
  next,
  onPlay,
  taleWon,
  taleWords,
  heroic,
  onHeroic,
}: {
  heroic: string[];
  onHeroic?: (index: number) => void;
  /** The world's first level (0 or 10) and where its ten stops sit on the painting. */
  first: number;
  markers: [number, number][];
  painting: string;
  progress: CampaignProgress;
  open: boolean[];
  next: number;
  onPlay: (index: number) => void;
  taleWon: boolean[];
  taleWords?: (index: number) => string;
}) {
  // The card shows the level pointed at, otherwise the one focused or picked (the next level to start with).
  const [picked, setPicked] = useState(Math.min(first + WORLD_SIZE - 1, Math.max(first, next)));
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? picked;
  const level = CAMPAIGN[shown];
  const stars = progress[level.id]?.stars ?? 0;
  const route = markers.slice(0, WORLD_SIZE)
    .map(([x, y]) => `${(x * 100).toFixed(2)},${(y * 100).toFixed(2)}`)
    .join(" ");
  return (
    <div className="gk-world">
      <div
        className="gk-world__paper"
        style={{ backgroundImage: `url(${painting})` }}
      >
        <svg
          className="gk-world__route"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline className="gk-world__route-glow" points={route} />
          <polyline className="gk-world__route-dots" points={route} />
        </svg>
        <ol className="gk-world__stops">
          {CAMPAIGN.slice(first, first + WORLD_SIZE).map((l, k) => {
            const i = first + k;
            const [x, y] = markers[k] ?? [0.5, 0.5];
            const s = progress[l.id]?.stars ?? 0;
            return (
              <li
                key={l.id}
                style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              >
                <button
                  type="button"
                  className="gk-gemstop"
                  data-key={k < 9 ? String(k + 1) : undefined}
                  aria-label={TEXT.stopLabel(i + 1, l.name, s, !open[i])}
                  aria-describedby="gk-world-card"
                  aria-pressed={i === picked}
                  data-locked={!open[i] || undefined}
                  data-next={
                    (i === next && !progress[l.id]?.keyPassed) || undefined
                  }
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setPicked(i)}
                  onClick={() =>
                    i === picked && open[i] ? onPlay(i) : setPicked(i)
                  }
                >
                  <span aria-hidden="true">{open[i] ? i + 1 : "🔒"}</span>
                </button>
                <span className="gk-gemstop__pips" aria-hidden="true">
                  {[1, 2, 3].map((n) => (
                    <i key={n} data-on={n <= s || undefined} />
                  ))}
                  {taleWon[i] && <b className="gk-gemstop__tale">📜</b>}
                  {heroic.includes(l.id) && <b className="gk-gemstop__heroic">★</b>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="gk-world__card" id="gk-world-card" aria-live="polite">
        <p className="gk-world__level">Level {shown + 1}</p>
        <h2>{level.name}</h2>
        {level.intro && <p>{level.intro}</p>}
        <p className="gk-world__meta">
          <Stars stars={stars} className="gk-world__stars" />
        </p>
        {taleWords && open[shown] && (
          <p className="gk-world__tale" data-won={taleWon[shown] || undefined}>
            <span aria-hidden="true">📜</span> {taleWords(shown)}{taleWon[shown] ? ' ✓' : ''}
          </p>
        )}
        {open[shown] ? (
          <button
            type="button"
            className="button button--play gk-world__play"
            data-key="enter"
            onClick={() => onPlay(shown)}
          >
            {TEXT.playLevel(shown + 1)}
          </button>
        ) : null}
        {open[shown] && onHeroic && stars === 3 ? (
          <button type="button" className="button gk-heroic" data-won={heroic.includes(level.id) || undefined}
            title={TEXT.heroicAbout} onClick={() => onHeroic(shown)}>⚔️ {TEXT.heroic}{heroic.includes(level.id) ? ' ★' : ''}</button>
        ) : null}
        {open[shown] ? null : (
          <p className="gk-world__lock">
            <span aria-hidden="true">🔒</span> {TEXT.locked(shown)}
          </p>
        )}
      </div>
    </div>
  );
}
