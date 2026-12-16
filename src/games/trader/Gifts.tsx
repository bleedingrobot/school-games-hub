/**
 * Cargo gifts (A.9, docs/plans/trader-frontier/PLAN.md): a box on the Trade screen with gifts from classmates to open,
 * and once a day a small crate (up to GIFT_MAX of one good from the hold) to send to a classmate.
 */
import { useEffect, useState } from 'react';
import { GOODS } from '../../../shared/trader/config';
import { GIFT_MAX, type GiftMate, type GiftWaiting } from '../../../shared/trader/gifts';
import type { Action, Game } from '../../../shared/trader/server';
import { freeHolds } from '../../../shared/trader/state';
import type { TraderApi } from '../../data/trader';
import { goodIcon } from './text';

export function GiftsBox({ api, game, busy, onAct }: { api: TraderApi; game: Game; busy: boolean; onAct: (action: Action, done: string) => void }) {
  const [box, setBox] = useState<{ classmates: GiftMate[]; waiting: GiftWaiting[] } | null>(null);
  const [to, setTo] = useState('');
  const [good, setGood] = useState(-1);
  const [qty, setQty] = useState(1);
  // Looked at again on each landing and each new day: a gift waits for the next planet the pupil docks at.
  const where = `${game.t.day}:${game.t.location}`;
  useEffect(() => {
    let live = true;
    void api.gifts().then((r) => live && r.ok && setBox(r.value));
    return () => void (live = false);
  }, [api, where]);
  if (!box || (!box.classmates.length && !box.waiting.length)) return null;
  const t = game.t;
  const opened = new Set(game.giftsOpened ?? []);
  const waiting = box.waiting.filter((w) => !opened.has(w.id));
  const sentToday = game.giftOut?.day === t.day;
  const held = GOODS.map((_, i) => i).filter((i) => t.cargo[i] > 0);
  const pick = held.includes(good) ? good : held[0] ?? -1;
  const most = pick >= 0 ? Math.min(GIFT_MAX, t.cargo[pick]) : 0;
  const n = Math.min(qty, most);
  const mate = box.classmates.find((m) => m.id === to) ?? box.classmates[0];
  const sentTo = sentToday ? box.classmates.find((m) => m.id === game.giftOut?.to)?.name : undefined;
  return (
    <section className="st-gifts" aria-label="Cargo gifts">
      <h3>🎁 Cargo gifts</h3>
      {waiting.map((w) => (
        <p key={w.id} className="st-gift">
          <span>📦 A gift from <strong>{w.from}</strong>: {w.qty} {goodIcon(w.good)} {GOODS[w.good]}</span>
          <button type="button" className="st-btn st-btn--small st-btn--primary" disabled={busy || freeHolds(t) < w.qty}
            title={freeHolds(t) < w.qty ? 'Make room in your hold first' : undefined}
            onClick={() => onAct({ type: 'openGift', id: w.id, good: w.good, qty: w.qty }, `You opened ${w.from}'s gift: ${w.qty} ${GOODS[w.good]}!`)}>
            Open it
          </button>
        </p>
      ))}
      {box.classmates.length > 0 && (sentToday ? (
        <p className="st-note">You sent today's gift{sentTo ? ` to ${sentTo}` : ''}. You can send another tomorrow.</p>
      ) : held.length === 0 ? (
        <p className="st-note">Once a day you can send a classmate up to {GIFT_MAX} of one good from your hold. Buy some cargo first!</p>
      ) : (
        <div className="st-gift-send">
          <label>
            Send
            <select value={n} onChange={(e) => setQty(Number(e.target.value))} disabled={busy}>
              {Array.from({ length: most }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Good</span>
            <select value={pick} onChange={(e) => setGood(Number(e.target.value))} disabled={busy}>
              {held.map((i) => <option key={i} value={i}>{goodIcon(i)} {GOODS[i]}</option>)}
            </select>
          </label>
          <label>
            to
            <select value={mate?.id ?? ''} onChange={(e) => setTo(e.target.value)} disabled={busy}>
              {box.classmates.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <button type="button" className="st-btn st-btn--small" disabled={busy || !mate || n < 1}
            onClick={() => mate && onAct({ type: 'gift', to: mate.id, good: pick, qty: n }, `🎁 Your gift is on its way to ${mate.name}!`)}>
            Send gift
          </button>
        </div>
      ))}
    </section>
  );
}
