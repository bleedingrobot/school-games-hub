/**
 * The Fossil Museum (docs/DIAMOND-FOSSILS-PLAN.md): a card for each of the 12 skeletons, filling up one bone at a time.
 * Every bone is a fraction of its skeleton. A new bone waits to be fitted on: "Fit it on!" asks a short Fit the bone
 * fraction question (made and marked on the server), and the bone goes on whether the answer is right or not. Spare
 * copies of a bone go in the Bone Box, where 2 of them swap for a missing bone. Kept for good. Pictures are drawn
 * stand-ins until James's paintings arrive.
 */
import { useEffect, useRef, useState } from 'react';
import { FIRST_BED } from '../../../shared/diamond/config';
import {
  ALL_BONES, BONE_COUNT, SKELETONS, SWAP_COST, canSwap, fittedOf, fractionWords, museumBones, museumSkeletons, parseBone, swapChoices, waitingBones,
  type Museum, type Skeleton,
} from '../../../shared/diamond/fossils';
import type { Player } from '../../../shared/diamond/progress';
import { FOSSIL_TIER_COLOUR, drawAmmoniteShape, drawBoneShape } from './art/fossils';
import type { DiamondBackend, FitAsked } from './backend';
import { Sprite } from './Sprite';
import { paintFile } from './art/paint';

const TIER_NAME = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', super: 'Super rare' } as const;

/** "the Moa", "the T. rex". */
const theName = (s: Skeleton) => `the ${s.name}`;
const boneWords = (bone: string) => {
  const p = parseBone(bone);
  return p ? `${p.skeleton.name} bone ${p.n}` : bone;
};

/** The Fit the bone question's fraction bar: `have` parts shaded of `of`, the newest one bright. */
function FractionBar({ have, of }: { have: number; of: number }) {
  return (
    <div className="dd-fm__parts" style={{ ['--n' as string]: of }} aria-hidden="true">
      {Array.from({ length: of }, (_, i) => <span key={i} className={`dd-fm__part${i < have ? (i === have - 1 ? ' is-new' : ' is-fitted') : ''}`} />)}
    </div>
  );
}

/** Which of a skeleton's bones are fitted, found-and-waiting, or missing, in bone order. */
function PartsByBone({ s, m }: { s: Skeleton; m: Museum }) {
  return (
    <div className="dd-fm__parts" style={{ ['--n' as string]: s.bones }} aria-hidden="true">
      {Array.from({ length: s.bones }, (_, i) => {
        const page = m[`${s.id}-${i + 1}`];
        const cls = page && page.count > 0 ? (page.fit !== undefined ? ' is-fitted' : ' is-found') : '';
        return <span key={i} className={`dd-fm__part${cls}`} />;
      })}
    </div>
  );
}

/**
 * James's painting of the whole skeleton, cut into its bones as strips from head to tail: bones fitted on show, bones found
 * but not fitted yet are dim with a dashed edge, and bones still in the ground are dark. Nothing until the painting exists.
 */
function SkeletonPicture({ s, m }: { s: Skeleton; m: Museum }) {
  const url = paintFile('fossils', s.id);
  if (!url) return null;
  return (
    <div className="dd-fm__skel" aria-hidden="true">
      <div className="dd-fm__frame">
      <img src={url} alt="" loading="lazy" />
      <div className="dd-fm__strips">
        {Array.from({ length: s.bones }, (_, i) => {
          const page = m[`${s.id}-${i + 1}`];
          const state = page?.fit !== undefined ? 'on' : page && page.count > 0 ? 'found' : 'missing';
          return <span key={i} className={`dd-fm__strip is-${state}`} />;
        })}
      </div>
      </div>
    </div>
  );
}

export function FossilMuseum({ player, backend, onPlayer }: { player: Player; backend: DiamondBackend; onPlayer: (p: Player) => void }) {
  const museum: Museum = player.lifetime.fossils ?? {};
  const bones = museumBones(museum);
  const whole = museumSkeletons(museum);
  const waiting = waitingBones(museum);
  const spare = ALL_BONES.filter((b) => canSwap(museum, b));
  const canSwapNow = swapChoices(museum).length > 0;
  // Skeletons from a bed not reached yet show as a dark shape.
  const reached = FIRST_BED - 1 + Math.max(1, (player.beds?.deepest ?? 0) + 1);
  const [fitting, setFitting] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const ammonites = player.lifetime.ammonites ?? 0;

  const swap = async (bone: string) => {
    if (busy) return;
    setBusy(true);
    const r = await backend.swapBone(bone);
    setBusy(false);
    if (!r.ok) { setNote(r.message); return; }
    onPlayer(r.value.player);
    setNote(`You got ${parseBone(r.value.got)?.skeleton.name ?? ''} bone ${parseBone(r.value.got)?.n ?? ''}!`);
  };

  return (
    <section className="dd-fm" aria-labelledby="dd-fm-title">
      <div className="dd-mb__head">
        <span className="dd-mb__cover" aria-hidden="true">🦴</span>
        <div>
          <h3 id="dd-fm-title" className="dd-rarebook__title">The Fossil Museum</h3>
          <p className="dd-rarebook__lede">Every bone is a fraction of a skeleton. Dig bones up in the Fossil Dig, fit them on, and make each skeleton one whole. Kept for good, even after a New Season.</p>
          <div className="dd-rarebook__count" role="img" aria-label={`${bones} of ${BONE_COUNT} bones found`}>
            <div className="dd-rarebook__bar"><div style={{ width: `${(bones / BONE_COUNT) * 100}%` }} /></div>
            <span>{bones} / {BONE_COUNT}</span>
          </div>
          <p className="dd-small">Bones found: {bones} / {BONE_COUNT} · Skeletons finished: {whole} / {SKELETONS.length}</p>
        </div>
      </div>
      {waiting.length > 0 && <p className="dd-fm__waiting" role="status">🦴 You have {waiting.length} {waiting.length === 1 ? 'bone' : 'bones'} to fit on. Press <strong>Fit it on!</strong> on a skeleton.</p>}

      <ul className="dd-fm__grid">
        {SKELETONS.map((s) => {
          const found = Array.from({ length: s.bones }, (_, i) => museum[`${s.id}-${i + 1}`]).filter((p) => p && p.count > 0).length;
          if (found === 0 && s.from > reached) {
            return (
              <li key={s.id} className="dd-fm__card is-hidden">
                {paintFile('fossils', s.id)
                  ? <img className="dd-fm__pic is-shadow" src={paintFile('fossils', s.id)} alt="A skeleton not found yet" loading="lazy" />
                  : <Sprite size={72} label="A skeleton not found yet" draw={(c) => drawBoneShape(c, 50, 50, 32, -0.5, '#000', '#000')} />}
                <h4 className="dd-fm__name">? ? ?</h4>
                <p className="dd-small dd-soft">Found from bed {s.from - FIRST_BED + 1}</p>
              </li>
            );
          }
          const fitted = fittedOf(museum, s);
          const mine = waiting.filter((b) => parseBone(b)?.skeleton.id === s.id);
          const stars = Array.from({ length: s.bones }, (_, i) => museum[`${s.id}-${i + 1}`]).filter((p) => p?.fit === true).length;
          const done = fitted === s.bones;
          return (
            <li key={s.id} className={`dd-fm__card${done ? ' is-whole' : ''}`} style={{ ['--tier' as string]: FOSSIL_TIER_COLOUR[s.tier] }}>
              <div className="dd-fm__top">
                <Sprite size={56} label="" draw={(c) => drawBoneShape(c, 50, 50, 30, -0.5)} />
                <div>
                  <h4 className="dd-fm__name">{s.name}</h4>
                  <p className="dd-fm__chips">
                    {s.nz && <span className="dd-fm__chip dd-fm__chip--nz" title="Found in New Zealand">NZ</span>}
                    <span className="dd-fm__chip dd-fm__chip--tier">{TIER_NAME[s.tier]}</span>
                  </p>
                </div>
              </div>
              <p className="dd-small dd-fm__about">{s.about}</p>
              <SkeletonPicture s={s} m={museum} />
              <PartsByBone s={s} m={museum} />
              <p className="dd-fm__frac" aria-label={`${fractionWords(fitted, s.bones)} of ${theName(s)}`}>{fractionWords(fitted, s.bones)} of {theName(s)}</p>
              <p className="dd-small">
                {stars > 0 && <span title="Fit the bone answers right">⭐ {stars}</span>}
                {stars > 0 && ' · '}
                {found} of {s.bones} bones found{found > fitted ? ` · ${found - fitted} to fit` : ''}
              </p>
              {done && <p className="dd-fm__whole" role="status">🏆 Whole skeleton!</p>}
              {mine.length > 0 && (
                <div className="dd-row">
                  {mine.map((b) => (
                    <button key={b} type="button" className="button button--play dd-btn dd-btn--small dd-fm__fit" onClick={() => setFitting(b)} aria-label={`Fit it on! ${boneWords(b)}`}>
                      Fit it on!{mine.length > 1 ? ` (bone ${parseBone(b)!.n})` : ''}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
        <li className={`dd-fm__card dd-fm__card--ammonite${ammonites > 0 ? ' is-whole' : ' is-hidden'}`}>
          {paintFile('fossils', 'ammonite') ? <img className={`dd-fm__shell${ammonites > 0 ? '' : ' is-shadow'}`} src={paintFile('fossils', 'ammonite')} alt={ammonites > 0 ? 'Golden Ammonite' : 'A Golden Ammonite not found yet'} loading="lazy" /> : <Sprite size={72} animate={ammonites > 0} label={ammonites > 0 ? 'Golden Ammonite' : 'A Golden Ammonite not found yet'} draw={(c, t) => drawAmmoniteShape(c, 50, 50, 26, t, ammonites === 0)} />}
          <h4 className="dd-fm__name">{ammonites > 0 ? 'Golden Ammonite' : '? ? ?'}</h4>
          <p className="dd-small dd-soft">{ammonites > 0 ? `A shiny showpiece! Found ×${ammonites}.` : 'A shiny shell, 1 in 80 fossils. Keep digging!'}</p>
        </li>
      </ul>

      <section className="dd-fm__box" aria-labelledby="dd-fm-box-title">
        <h4 id="dd-fm-box-title" className="dd-mb__tiername">🧰 The Bone Box</h4>
        <p className="dd-small dd-soft">Spare bones go here. Keep one of each, and swap {SWAP_COST} spare copies of a bone for a bone you’re missing from a skeleton you’ve started.</p>
        {spare.length === 0 ? <p className="dd-small">No spare bones yet. Find a bone 3 times and the extra copies appear here.</p> : (
          <ul className="dd-fm__spares">
            {spare.map((b) => (
              <li key={b}>
                <span><strong>{boneWords(b)}</strong> × {museum[b]!.count} <span className="dd-soft dd-small">({museum[b]!.count - 1} spare)</span></span>
                <button type="button" className="button button--light dd-btn dd-btn--small" disabled={!canSwapNow || busy} onClick={() => void swap(b)}>
                  Swap {SWAP_COST} for a missing bone
                </button>
              </li>
            ))}
          </ul>
        )}
        {spare.length > 0 && !canSwapNow && <p className="dd-small dd-soft">You have every bone of the skeletons you’ve started, so there’s nothing to swap for yet.</p>}
        <p className="dd-fm__note" role="status" aria-live="polite">{note}</p>
      </section>

      {fitting && <FitDialog key={fitting} bone={fitting} backend={backend} onPlayer={onPlayer} onClose={() => setFitting(null)} />}
    </section>
  );
}

/** The Fit the bone pop-up: the question, the fraction bar, and the answer (typed, or one of two choices). */
function FitDialog({ bone, backend, onPlayer, onClose }: { bone: string; backend: DiamondBackend; onPlayer: (p: Player) => void; onClose: () => void }) {
  const [q, setQ] = useState<FitAsked | null>(null);
  const [trouble, setTrouble] = useState('');
  const [value, setValue] = useState('');
  const [result, setResult] = useState<{ correct: boolean; answer: number } | null>(null);
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLButtonElement>(null);
  const parsed = parseBone(bone)!;

  useEffect(() => {
    let current = true;
    void backend.fitQuestion(bone).then((r) => {
      if (!current) return;
      if (r.ok) setQ(r.value); else setTrouble(r.message);
    });
    return () => { current = false; };
  }, [backend, bone]);
  useEffect(() => { if (q && !q.choices) input.current?.focus(); }, [q]);
  useEffect(() => { if (result) done.current?.focus(); }, [result]);

  const send = async (v: number) => {
    if (sendingRef.current || result) return;
    sendingRef.current = true;
    setSending(true);
    const r = await backend.fitAnswer(bone, v);
    sendingRef.current = false;
    setSending(false);
    if (!r.ok) { setTrouble(r.message); return; }
    setResult({ correct: r.value.correct, answer: r.value.answer });
    onPlayer(r.value.player);
  };

  // 1 and 2 pick a choice, Escape closes. Taken first, so the game's own number keys don't also fire.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (q?.choices && !result && (e.key === '1' || e.key === '2')) { e.preventDefault(); void send(Number(e.key)); }
    else if (/^[0-9]$/.test(e.key) || e.key === 'Enter') { if (!(e.target instanceof HTMLInputElement)) e.preventDefault(); }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, []);

  const typed = value.trim() === '' ? null : Number(value);
  const submit = () => { if (typed !== null && Number.isInteger(typed)) void send(typed); };
  const answerWords = result ? (q?.choices ? q.choices[result.answer - 1] : String(result.answer)) : '';

  return (
    <div className="dd-overlay" role="dialog" aria-modal="true" aria-labelledby="dd-fit-title">
      <div className="dd-card dd-fit">
        <h2 id="dd-fit-title" className="dd-fit__title">Fit the bone: {parsed.skeleton.name}</h2>
        {trouble ? <p className="dd-trouble" role="alert">{trouble}</p> : !q ? <p role="status">Getting your question…</p> : (
          <>
            <p className="dd-fit__q">{q.text}</p>
            <FractionBar have={q.bar.have} of={q.bar.of} />
            <p className="dd-small dd-soft">{q.bar.have} of {q.bar.of} parts of the {parsed.skeleton.name}. The newest bone is the bright one.</p>
            {!result && (q.choices ? (
              <div className="dd-fit__choices">
                {q.choices.map((c, i) => (
                  <button key={i} type="button" className="button button--light dd-btn dd-fit__choice" disabled={sending} onClick={() => void send(i + 1)}>
                    <span className="dd-fit__key" aria-hidden="true">{i + 1}</span> {c}
                  </button>
                ))}
              </div>
            ) : (
              <form className="dd-row" onSubmit={(e) => { e.preventDefault(); submit(); }}>
                <label className="dd-sr" htmlFor="dd-fit-answer">Your answer</label>
                <input id="dd-fit-answer" ref={input} className="dd-fit__input" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={6} value={value} onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ''))} />
                <button type="submit" className="button button--play dd-btn" disabled={typed === null || sending}>Check</button>
              </form>
            ))}
            {result && (
              <div role="status">
                <p className={`dd-fit__result${result.correct ? ' is-right' : ''}`}>{result.correct ? 'Right! ⭐' : `Not quite: the answer was ${answerWords}. The bone still goes on.`}</p>
                <p>The {boneWords(bone)} is on the skeleton now.</p>
                <div className="dd-row"><button ref={done} type="button" className="button button--play dd-btn" onClick={onClose}>Done</button></div>
              </div>
            )}
          </>
        )}
        {!result && <div className="dd-row"><button type="button" className="button button--light-outline dd-btn dd-btn--small" onClick={onClose}>Not now</button></div>}
      </div>
    </div>
  );
}
