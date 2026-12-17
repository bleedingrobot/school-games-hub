/**
 * The Garage: cars, paint and boost colours bought with coins. Every purchase asks one maths question first (the server makes
 * and marks it): right buys it, wrong keeps the coins and the pupil may try again. Fitting something already owned is free.
 */
import { useState } from 'react';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { GARAGE, type GarageItem, type GarageKind } from '../../../shared/boostball/config';
import { BoostballError, type Backend, type PublicProgress } from './backend';
import type { Looks } from './engine/mount';
import { factText, SAY } from './words';

const item = (id: string): GarageItem | undefined => GARAGE.find((g) => g.id === id);

/** What the 3D car should look like for this progress (the free car before anything loads). */
export function looksOf(p: PublicProgress | null): Looks {
  return {
    car: item(p?.fitted.car ?? 'hatch')?.look ?? 'box-hatch',
    paint: item(p?.fitted.paint ?? 'paint-blue')?.look ?? '#2f7bff',
    boost: p && p.fitted.boost !== 'boost-fire' ? (item(p.fitted.boost)?.look ?? 'team') : 'team',
  };
}

const KINDS: { kind: GarageKind; title: string; icon: string }[] = [
  { kind: 'car', title: 'Cars', icon: '🚗' },
  { kind: 'paint', title: 'Paint', icon: '🎨' },
  { kind: 'boost', title: 'Boost colour', icon: '🔥' },
];

function Swatch({ g }: { g: GarageItem }) {
  if (g.kind === 'car') return <img className="bb-swatch bb-swatch--car" src={`${import.meta.env.BASE_URL}boostball/garage/${g.id}.webp`} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />;
  if (g.kind === 'paint') return <span className="bb-swatch" style={{ background: g.look }} aria-hidden="true" />;
  const bg = g.look === 'rainbow'
    ? 'linear-gradient(90deg,#ff3d3d,#ffb13d,#f7ff3d,#3dff6e,#3dd6ff,#a83dff)'
    : g.look.includes(',') ? `linear-gradient(90deg,${g.look})` : 'linear-gradient(90deg,#1f6bff,#6a2bff)';
  return <span className="bb-swatch bb-swatch--flame" style={{ background: bg }} aria-hidden="true" />;
}

export function Garage({ backend, progress, talk, onProgress, onBack }: {
  backend: Backend; progress: PublicProgress; talk: (text: string) => void; onProgress: (p: PublicProgress) => void; onBack: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ask, setAsk] = useState<{ item: GarageItem; q: PublicQuestion } | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const go = async (f: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await f();
    } catch (e) {
      setError(e instanceof BoostballError ? e.message : 'That didn’t work. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  const buy = (g: GarageItem) => go(async () => {
    setNote(null);
    const r = await backend.shopAsk(g.id);
    onProgress(r.progress);
    if (r.ask) setAsk({ item: g, q: r.ask });
  });
  const fit = (g: GarageItem) => go(async () => {
    onProgress(await backend.fit(g.id));
    setNote(`${g.name} fitted!`);
  });

  const submit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    try {
      const r = await backend.shopAnswer(value, ms);
      onProgress(r.progress);
      const answer = r.answer ?? NaN;
      return { correct: !!r.correct, fact: ask && Number.isFinite(answer) ? factText(ask.q.parts, answer) : '', boxBefore: 0, boxAfter: 0, answer, ...(r.bought && ask ? { reward: `${ask.item.name} is yours!` } : {}) };
    } catch (e) {
      setError(e instanceof BoostballError ? e.message : 'That didn’t work. Try again in a moment.');
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  };

  return (
    <main className="bb-panel bb-panel--wide bb-garage" aria-labelledby="bb-garage-h">
      <div className="bb-top">
        <h2 id="bb-garage-h" className="bb-title">🛠️ Garage</h2>
        <span className="bb-coins" title="Coins to spend">🪙 {progress.coins}</span>
        <button type="button" className="bb-btn" onClick={onBack}>Back</button>
      </div>
      <p className="bb-small">Each new thing asks one maths question. Right answer: it’s yours! Wrong answer: you keep your coins and can try again.</p>
      {error && <p className="bb-error" role="alert">{error}</p>}
      {note && <p className="bb-note" role="status">{note}</p>}
      {KINDS.map((k) => (
        <section key={k.kind} className="bb-shelf" aria-labelledby={`bb-shelf-${k.kind}`}>
          <h3 id={`bb-shelf-${k.kind}`} className="bb-h3"><span aria-hidden="true">{k.icon}</span> {k.title}</h3>
          <ul className="bb-items">
            {GARAGE.filter((g) => g.kind === k.kind).map((g) => {
              const owned = progress.owned.includes(g.id);
              const fitted = progress.fitted[g.kind] === g.id;
              const short = g.price - progress.coins;
              return (
                <li key={g.id} className={`bb-item${fitted ? ' bb-item--on' : ''}`}>
                  <Swatch g={g} />
                  <span className="bb-item__name">{g.name}</span>
                  {fitted ? <span className="bb-item__tag">✓ Fitted</span>
                    : owned ? <button type="button" className="bb-btn bb-btn--small" disabled={busy} onClick={() => void fit(g)}>Fit</button>
                      : short > 0 ? <span className="bb-item__price" title={`Need ${short} more coins`}>🪙 {g.price} · need {short} more</span>
                        : <button type="button" className="bb-btn bb-btn--small bb-btn--go" disabled={busy} onClick={() => void buy(g)}>Buy 🪙 {g.price}</button>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {ask && (
        <QuestionModal
          question={{ id: 0, parts: ask.q.parts, spoken: ask.q.spoken, prompt: ask.q.prompt, choices: ask.q.choices, choiceLabels: ask.q.choiceLabels, maxLength: ask.q.maxLength, input: ask.q.input, figure: ask.q.figure }}
          title={`Buy ${ask.item.name}`}
          note="Right answer: it’s yours!"
          spot="boostball-garage"
          onSubmit={submit}
          onDone={(res) => {
            if (res.correct) {
              talk(SAY.bought);
              setNote(`${ask.item.name} is yours! Tap Fit to use it.`);
            } else setNote('Not this time. Your coins are safe: try again!');
            setAsk(null);
          }}
        />
      )}
    </main>
  );
}
