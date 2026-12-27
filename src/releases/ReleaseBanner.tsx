import { Link } from 'react-router';
import type { Release } from '../data/gameReleases';
import { advertFor, daysBetween, longDay } from './advert';
import './releases.css';

const comingWords = (today: string, on: string) => {
  const days = daysBetween(today, on);
  return days === 1 ? 'Out tomorrow' : `Coming ${longDay(on)}`;
};

/**
 * The top of the home page: the game that has just come out (tap to play) and the next one coming, each with its screenshot
 * and what it is (James, 28 Dec 2026). `suits` leaves out a game the page's subject doesn't have.
 */
export function ReleaseBanner({ now, next, today, suits = () => true }: { now: Release | null; next: Release | null; today: string; suits?: (id: string) => boolean }) {
  const out = now && suits(now.game) ? advertFor(now.game) : null;
  const coming = next && suits(next.game) ? advertFor(next.game) : null;
  if (!out && !coming) return null;
  return (
    <section className={out && coming ? 'release-banner release-banner--two' : 'release-banner'} aria-label="New games">
      {out && now && (
        <Link className="release-card release-card--now" to={`/${now.game}`} data-release="now">
          {out.picture && <img className="release-card__pic" src={out.picture} alt="" decoding="async" />}
          <span className="release-card__text">
            <span className="release-card__tag">New game out now!</span>
            <strong className="release-card__name">{out.name}</strong>
            <span className="release-card__about">{out.about ?? out.tagline}</span>
            <span className="release-card__go">
              <span aria-hidden="true">▶</span> Play
            </span>
          </span>
        </Link>
      )}
      {coming && next && (
        <div className="release-card release-card--next" data-release="next">
          {coming.picture && <img className="release-card__pic" src={coming.picture} alt="" decoding="async" />}
          <span className="release-card__text">
            <span className="release-card__tag">{comingWords(today, next.on)}</span>
            <strong className="release-card__name">{coming.name}</strong>
            <span className="release-card__about">{coming.about ?? coming.tagline}</span>
          </span>
        </div>
      )}
    </section>
  );
}
