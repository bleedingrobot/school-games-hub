import { useState } from 'react';
import { Link } from 'react-router';
import { newsToShow, NEWS_SHOWN, type NewsItem } from './hubNews';

/** The most lines the box ever lists, with "More news" open. */
const NEWS_MOST = 10;
import './whats-new.css';

const keyFor = (me: string) => `hub-news-seen:${me}`;

function readSeen(me: string): string[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(keyFor(me)) ?? '[]');
    return Array.isArray(saved) ? saved.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

function writeSeen(me: string, ids: string[]) {
  try {
    window.localStorage.setItem(keyFor(me), JSON.stringify(ids.slice(-60)));
  } catch {
    /* it just shows again next time */
  }
}

/** Whether the box has a line this device hasn't seen, so the home page can point to it. */
export const hasNews = (me: string, today: string, canSee: (game: string) => boolean): boolean => {
  const seen = readSeen(me);
  return newsToShow(today, canSee).some((n) => !seen.includes(n.id));
};

/**
 * The small "What's new" box at the top of the home page. It shows the newest few lines (hubNews.ts). Lines this device hasn't
 * seen yet have a "New" tag; ✕ marks them all seen and hides the box until something newer goes live.
 */
export function WhatsNew({ me, today, canSee, onClose, brief = false }: { me: string; today: string; canSee: (game: string) => boolean; onClose?: () => void; brief?: boolean }) {
  const news = newsToShow(today, canSee);
  const [seen, setSeen] = useState<string[]>(() => readSeen(me));
  const [more, setMore] = useState(false);
  // `brief` (the home page on a wide screen) starts as one line, so the games are not pushed off a classroom Chromebook's screen.
  const [open, setOpen] = useState(!brief);
  const unseen = news.filter((n) => !seen.includes(n.id));
  if (unseen.length === 0) return null;
  // Unseen lines first, then the rest, newest first in each. Never more than NEWS_MOST: a list of 130 lines is not news.
  const ordered = [...unseen, ...news.filter((n) => seen.includes(n.id))].slice(0, NEWS_MOST);
  const shown = more ? ordered : ordered.slice(0, NEWS_SHOWN);
  const close = () => {
    const all = [...new Set([...seen, ...news.map((n) => n.id)])];
    writeSeen(me, all);
    setSeen(all);
    onClose?.();
  };
  if (!open) {
    return (
      <section className="whats-new whats-new--brief" aria-labelledby="whats-new-title">
        <div className="whats-new__head">
          <h2 id="whats-new-title" className="whats-new__title">
            <span aria-hidden="true">✨</span> What’s new
          </h2>
          <p className="whats-new__first">{unseen[0].title}</p>
          <button type="button" className="whats-new__more" onClick={() => setOpen(true)} aria-expanded={false}>
            See what’s new
          </button>
          <button type="button" className="whats-new__close" onClick={close} aria-label="Got it, hide what’s new">
            ✕
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="whats-new" aria-labelledby="whats-new-title">
      <div className="whats-new__head">
        <h2 id="whats-new-title" className="whats-new__title">
          <span aria-hidden="true">✨</span> What’s new
        </h2>
        <button type="button" className="whats-new__close" onClick={close} aria-label="Got it, hide what’s new">
          ✕
        </button>
      </div>
      <ul className="whats-new__list">
        {shown.map((n) => (
          <NewsLine key={n.id} item={n} isNew={!seen.includes(n.id)} />
        ))}
      </ul>
      {ordered.length > NEWS_SHOWN && (
        <button type="button" className="whats-new__more" onClick={() => setMore((m) => !m)} aria-expanded={more}>
          {more ? 'Less' : 'More news'}
        </button>
      )}
    </section>
  );
}

function NewsLine({ item, isNew }: { item: NewsItem; isNew: boolean }) {
  const to = item.to ?? (item.game ? `/${item.game}` : undefined);
  return (
    <li className="whats-new__item">
      <span className="whats-new__emoji" aria-hidden="true">
        {item.emoji}
      </span>
      <p>
        {isNew && <span className="whats-new__tag">New</span>}
        <strong>{item.title}:</strong> {item.text}
        {to && (
          <>
            {' '}
            <Link to={to}>Have a look</Link>
          </>
        )}
      </p>
    </li>
  );
}
