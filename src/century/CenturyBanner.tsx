import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { DAILY_GOAL } from '../../shared/century/config';
import { fetchMyCentury, type MyCentury } from '../data/century';
import { partOf, type HomePage } from '../data/homePage';
import { backdrop } from './art';
import { Ring } from './Ring';
import './banner.css';

/** The home page's Century Club strip: today's ring, the streak and a big Go. Says nothing if it can't load or is off. */
export function CenturyBanner({ homePage }: { homePage?: Promise<HomePage> | null }) {
  const [me, setMe] = useState<MyCentury | null>(null);
  useEffect(() => {
    let live = true;
    partOf(homePage ?? undefined, 'century', (raw) => raw as MyCentury | null, fetchMyCentury).then((m) => live && setMe(m), () => {});
    return () => {
      live = false;
    };
  }, [homePage]);
  if (!me?.on) return null;
  const answered = me.today?.answered ?? 0;
  const done = answered >= DAILY_GOAL;
  const streak = me.stats?.streak ?? 0;
  return (
    <Link to="/century" className="cc-banner" data-done={done || undefined} style={backdrop('home-strip', done ? 'rgba(120, 60, 0, 0.5)' : 'rgba(40, 20, 120, 0.5)')}>
      <Ring answered={answered} size={64} label={false} />
      <span className="cc-banner__text">
        <strong>Century Club</strong>
        <span>
          {done ? `Century done today: ${answered}!` : answered ? `${answered} of ${DAILY_GOAL} today. Keep climbing!` : `Answer ${DAILY_GOAL} ladder questions today`}
          {streak > 1 ? ` · 🔥 ${streak} days` : ''}
        </span>
      </span>
      <span className="cc-banner__go">{done ? 'More' : answered ? 'Carry on' : 'Go'} <span aria-hidden="true">▶</span></span>
    </Link>
  );
}
