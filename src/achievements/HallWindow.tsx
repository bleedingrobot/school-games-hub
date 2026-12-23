import { useEffect, useRef, type ReactNode } from 'react';
import hall from './art/hall.webp';
import hallSmall from './art/hall-800.webp';
import hallTall from './art/hall-tall.webp';
import hallTallSmall from './art/hall-tall-800.webp';
import './hall.css';
import './hallPages.css';

/**
 * The Achievement Hall's look, shared (James, 25 Nov 2026: the leaderboard and lobby match the achievements page): the painted hall
 * fills everything under the hub's own menu (24 Dec 2026: the same menu on every page; before, the halls hid it), with a slim top row:
 * a gold title and one button on the right.
 * `page` adds `.hall-page`, which repaints the hub's usual panels, chips, buttons and lists in the Hall's dark glass and gold
 * (hallPages.css), so a page keeps its own parts and markup.
 */
export function HallWindow({ title, action, page, children }: { title: ReactNode; action?: ReactNode; page?: string; children: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  return (
    <div className={page ? `hall-window hall-page hall-page--${page}` : 'hall-window'}>
      <picture className="ah-backdrop" aria-hidden="true">
        <source media="(orientation: portrait) and (max-width: 600px)" srcSet={hallTallSmall} />
        <source media="(orientation: portrait)" srcSet={hallTall} />
        <source media="(max-width: 900px)" srcSet={hallSmall} />
        <img src={hall} alt="" />
      </picture>
      <div className="ah-scroll">
      <div className="ah">
        <header className="ah-top">
          <span className="ah-top__spacer" aria-hidden="true" />
          <h1 className="ah-title" ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          <span className="ah-top__action">{action}</span>
        </header>
        {children}
      </div>
      </div>
    </div>
  );
}
