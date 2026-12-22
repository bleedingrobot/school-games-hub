/** The Valley button's other tabs (docs/HOLLOW-PLAN.md section 7): friends, the golden crops book and the weekly fair. */
import { useState } from 'react';
import { BEST_FRIEND_PAY, CROPS, FAIR_LEVEL, GOLDEN_STARS, HEARTS_AT, RIBBONS, TOWNSFOLK, itemName } from '../../../shared/hollow/config';
import { fairWeek, goldenStars, heartsOf, ribbonsOf, type Farm } from '../../../shared/hollow/engine';
import { ItemPic } from './ItemPic';
import { cropPainting, paintUrl } from './ground';
import { STORIES } from './stories';

export function FriendsPanel({ farm, portrait, onRead }: { farm: Farm; portrait: (id: string) => string | undefined; onRead: (text: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      <h2 className="hh-h">💛 Friends <small>{farm.hearts} of {TOWNSFOLK.length * HEARTS_AT.length} hearts</small></h2>
      <p className="hh-note">Fill someone’s orders to earn hearts. Each heart brings a gift of coins and a new story. Best friends pay {Math.round((BEST_FRIEND_PAY - 1) * 100)}% more for every order.</p>
      <div className="hh-places">
        {TOWNSFOLK.map((t) => {
          const n = farm.friends[t.id] ?? 0;
          const h = heartsOf(n);
          const to = HEARTS_AT[h];
          return (
            <section key={t.id} className={`hh-place${to === undefined ? ' hh-place--done' : ''}`}>
              <img className="hh-face" src={portrait(t.id)} alt="" />
              <div className="hh-place__body">
                <h3 className="hh-h3">{t.name} <span className="hh-hearts" aria-label={`${h} of ${HEARTS_AT.length} hearts`}>{HEARTS_AT.map((_, i) => (i < h ? '💛' : '🤍')).join('')}</span></h3>
                <p className="hh-note">{to === undefined ? 'Best friends!' : `${to - n} more ${to - n === 1 ? 'order' : 'orders'} to the next heart.`}</p>
                {h > 0 && (
                  <button type="button" className="hh-btn hh-btn--plain" aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? null : t.id)}>
                    📜 {open === t.id ? 'Close' : h === 1 ? 'Read 1 story' : `Read ${h} stories`}
                  </button>
                )}
                {open === t.id && (
                  <ul className="hh-stories">
                    {STORIES[t.id].slice(0, h).map((s) => (
                      <li key={s}><button type="button" className="hh-hear" onClick={() => onRead(s)} aria-label="Hear it">🔊</button>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export function GoldenPanel({ farm }: { farm: Farm }) {
  const pic = paintUrl('extras/golden-basket');
  return (
    <div>
      <h2 className="hh-h">{pic ? <img className="hh-pic" src={pic} alt="" /> : '✨'} Golden book <small>{farm.goldenKinds} of {CROPS.length} found</small></h2>
      <p className="hh-note">Now and then a harvest hides a golden crop. It goes in your book and pays a big bag of coins. Slow crops hide more gold. Find {GOLDEN_STARS[1]} and {GOLDEN_STARS[2]} of the same crop for more stars.</p>
      <div className="hh-book">
        {CROPS.map((c) => {
          const n = farm.golden[c.id] ?? 0;
          const url = cropPainting(c.id);
          return (
            <div key={c.id} className={`hh-page${n ? ' hh-page--gold' : ''}`}>
              {url ? <img src={url} alt="" /> : <span className="hh-page__emoji"><ItemPic id={c.id} /></span>}
              <b>{n || c.level <= farm.level ? c.name : `Level ${c.level}`}</b>
              <small>{n ? `${'⭐'.repeat(goldenStars(n))} × ${n}` : 'Not found yet'}</small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FairPanel({ farm, now, onShow }: { farm: Farm; now: number; onShow: (week: string, stall: number, n: number) => void }) {
  const scene = paintUrl('extras/fair-800') ?? paintUrl('extras/fair');
  const fair = farm.fair;
  const days = 7 - Math.floor((now - Date.parse(`${fairWeek(now)}T00:00:00+12:00`)) / 86_400_000);
  return (
    <div>
      {scene && <img className="hh-banner" src={scene} alt="" />}
      <h2 className="hh-h">🎪 Harvest Fair <small>{farm.blue} blue {farm.blue === 1 ? 'ribbon' : 'ribbons'} won</small></h2>
      {!fair ? <p className="hh-note">🔒 The fair opens to your farm at level {FAIR_LEVEL}.</p> : (
        <>
          <p className="hh-note">Show your best crops and goods to win ribbons and prizes. A new fair opens every Monday. {days <= 1 ? 'This is the last day!' : `${days} days left.`}</p>
          <div className="hh-places">
            {fair.stalls.map((s, i) => {
              const won = ribbonsOf(s);
              const most = s.goals[s.goals.length - 1];
              const give = Math.min(most - s.shown, farm.barn[s.item] ?? 0);
              return (
                <section key={s.item} className={`hh-place${won === RIBBONS.length ? ' hh-place--done' : ''}`}>
                  <span className="hh-stall"><ItemPic id={s.item} /></span>
                  <div className="hh-place__body">
                    <h3 className="hh-h3">{itemName(s.item)}</h3>
                    <div className="hh-ribbons">
                      {RIBBONS.map((colour, k) => {
                        const pic = paintUrl(`extras/ribbon-${colour}`);
                        return (
                          <span key={colour} className={`hh-ribbon${k < won ? ' hh-ribbon--won' : ''}`}>
                            {pic ? <img src={pic} alt="" /> : <span aria-hidden="true">🏵️</span>}
                            <small>{k < won ? 'Won!' : `${colour[0].toUpperCase()}${colour.slice(1)}: ${s.goals[k]}`}</small>
                          </span>
                        );
                      })}
                    </div>
                    <div className="hh-give">
                      <span className="hh-bar"><span style={{ width: `${(s.shown / most) * 100}%` }} /></span>
                      <small>{s.shown} of {most}</small>
                      {won === RIBBONS.length
                        ? <b className="hh-have">✓</b>
                        : <button type="button" className="hh-btn" disabled={give < 1} onClick={() => onShow(fair.week, i, give)}>Show {give}</button>}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
