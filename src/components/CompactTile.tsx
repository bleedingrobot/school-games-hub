import { Link } from 'react-router';
import type { ComponentType, CSSProperties } from 'react';
import { gameCardArt } from './gameCardArt';
import './compactHome.css';

/**
 * A game on the compact home page (James, 17 Dec 2026): a small square of its painted picture with its name under it, the
 * whole tile one tap to play. Every card on the full page has one, so a new game gets its tile with no extra work: its
 * picture is found by name like the big card's, and with none yet it shows its own colours and icon.
 */
export function CompactTile({
  id,
  name,
  to,
  colours,
  Icon,
  dev = false,
  done = false,
  ready = false,
}: {
  id: string;
  name: string;
  to: string;
  colours: [string, string];
  Icon?: ComponentType<{ size?: number }>;
  /** Still "In development" (the tag stays for pupils, so they give feedback). */
  dev?: boolean;
  /** All of today's moves are used up. */
  done?: boolean;
  /** A daily game whose next part is ready today. */
  ready?: boolean;
}) {
  const art = gameCardArt(id);
  const style = { '--card-a': colours[0], '--card-b': colours[1] } as CSSProperties;
  const extra = [dev && 'in development', done && 'all done for today', ready && 'new part ready'].filter(Boolean).join(', ');
  return (
    <Link to={to} className={done ? 'mini-tile is-done' : 'mini-tile'} style={style} data-mini={id} aria-label={`Play ${name}${extra ? ` (${extra})` : ''}`}>
      <span className="mini-tile__pic" aria-hidden="true">
        {art ? <img src={art.small} alt="" loading="lazy" decoding="async" /> : Icon ? <Icon size={30} /> : null}
        {dev && <span className="mini-tile__dev" title="In development">In dev</span>}
        {done && <span className="mini-tile__badge">✓</span>}
        {!done && ready && <span className="mini-tile__badge mini-tile__badge--new">New</span>}
      </span>
      <span className="mini-tile__name">{name}</span>
    </Link>
  );
}
