/**
 * The Jeweller's Bench (docs/DIAMOND-JEWELLER-PLAN.md): the Gem Pouch, the 16 pieces to make, the Polish! pop-up (3 questions
 * from the pupil's own maths, made and marked on the server) and the Jewel Case, where one piece can be put on Nugget.
 * Every rule is the shared one (shared/diamond/jeweller.ts); the server decides everything that counts.
 */
import { useEffect, useRef, useState } from 'react';
import { GEMS, RARE_GEMS, gemOf, type GemId } from '../../../shared/diamond/config';
import {
  JEWEL_PERK_PERCENT, MAX_SPARKLES, PIECES, POLISH_COST, canCraft, jewelKinds, needsHave, polishCost, pouchCount, pouchRares, type Piece,
} from '../../../shared/diamond/jeweller';
import type { Player } from '../../../shared/diamond/progress';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { DiamondBackend } from './backend';
import { drawGem, drawNugget } from './art/draw';
import { drawJewel, drawWornJewel } from './art/jewels';
import { paintFile } from './art/paint';
import { factText } from './factText';
import { Sprite } from './Sprite';
import { KeyBadge } from '../../kit';

export type BenchTab = 'bench' | 'case';

const sparkleWords = (n: number) => (n === 0 ? 'no sparkles yet' : `${n} ${n === 1 ? 'sparkle' : 'sparkles'}`);
const prettyDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** What a piece needs, in pupil words: "5 Quartz", "3 rare gems (any kind)", "10 monsters in your Monster Book". */
function recipeLines(piece: Piece, p: Player): { text: string; have: number; need: number; gem?: GemId }[] {
  const lines: { text: string; have: number; need: number; gem?: GemId }[] = (Object.entries(piece.gems) as [GemId, number][]).map(([g, n]) => ({
    text: `${n} ${gemOf(g).name}`, have: pouchCount(p.lifetime.pouch, g), need: n, gem: g,
  }));
  if (piece.anyRare) lines.push({ text: `${piece.anyRare} rare gems (any kind)`, have: pouchRares(p.lifetime.pouch), need: piece.anyRare });
  const have = needsHave(p);
  if (piece.needs?.monsters) lines.push({ text: `${piece.needs.monsters} monsters in your Monster Book`, have: have.monsters, need: piece.needs.monsters });
  if (piece.needs?.skeletons) lines.push({ text: `a whole skeleton in your Fossil Museum`, have: have.skeletons, need: piece.needs.skeletons });
  if (piece.needs?.starKinds) lines.push({ text: `${piece.needs.starKinds} kinds in your Star Chart`, have: have.starKinds, need: piece.needs.starKinds });
  lines.push({ text: `${piece.coins} coins`, have: p.coins, need: piece.coins });
  return lines;
}

export function JewellerBench({ player, backend, onPlayer, onBack, tab, onTab, still }: {
  player: Player;
  backend: DiamondBackend;
  onPlayer: (p: Player) => void;
  onBack: () => void;
  tab: BenchTab;
  onTab: (t: BenchTab) => void;
  still: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const [polishing, setPolishing] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const jewels = player.lifetime.jewels ?? {};
  const made = jewelKinds(jewels);
  const bench = paintFile('jewels', 'bench');

  const make = async (id: string) => {
    if (busy) return;
    setBusy(true);
    const r = await backend.craft(id);
    setBusy(false);
    if (!r.ok) { setNote(r.message); return; }
    onPlayer(r.value);
    setNote('');
    // Straight on to its first Polish! (free).
    setPolishing(id);
  };
  const wear = async (id: string | null) => {
    const r = await backend.wearJewel(id);
    if (r.ok) onPlayer(r.value); else setNote(r.message);
  };

  return (
    <section className="dd-page dd-jw" aria-labelledby="dd-jw-title" style={bench ? { backgroundImage: `linear-gradient(rgba(20,12,6,0.82), rgba(20,12,6,0.82)), url(${bench})` } : undefined}>
      <div className="dd-page__top">
        <button type="button" className="button button--light-outline dd-btn" data-key="esc" onClick={onBack}>Back to the map</button>
        <h2 id="dd-jw-title" ref={heading} tabIndex={-1} className="dd-title">Jeweller’s Bench</h2>
        <span className="dd-chip"><span aria-hidden="true">🪙</span> {player.coins} coins</span>
      </div>
      <div className="dd-shoptabs" role="tablist" aria-label="Bench or Jewel Case">
        {(['bench', 'case'] as const).map((t, i) => (
          <button key={t} type="button" role="tab" data-key={String(i + 1)} id={`dd-jwtab-${t}`} aria-selected={tab === t} aria-controls="dd-jwtab-panel" className={`dd-shoptab${tab === t ? ' is-on' : ''}`} onClick={() => onTab(t)}>
            <KeyBadge k={String(i + 1)} />
            <span className="dd-shoptab__name">{t === 'bench' ? 'Make jewellery' : `Jewel Case (${made} / ${PIECES.length})`}</span>
            <span className="dd-shoptab__about">{t === 'bench' ? 'Gems from your pouch' : 'Kept for good'}</span>
          </button>
        ))}
      </div>
      <p className="dd-fm__note" role="status" aria-live="polite">{note}</p>
      <div id="dd-jwtab-panel" role="tabpanel" aria-labelledby={`dd-jwtab-${tab}`}>
        {tab === 'bench' ? (
          <>
            <GemPouch player={player} />
            <ul className="dd-jw__grid">
              {PIECES.map((piece) => {
                const check = canCraft(player, piece.id);
                const done = !!jewels[piece.id];
                return (
                  <li key={piece.id} className={`dd-jw__card${done ? ' is-made' : ''}`}>
                    <Sprite size={84} label="" draw={(c, t) => drawJewel(c, piece.id, 50, 50, 84, jewels[piece.id]?.sparkles ?? 0, t)} animate={!still && done} />
                    <h3 className="dd-fm__name">{piece.name}</h3>
                    <ul className="dd-jw__recipe" aria-label={`${piece.name} needs`}>
                      {recipeLines(piece, player).map((l) => (
                        <li key={l.text} className={l.have >= l.need ? 'is-have' : ''}>
                          {l.gem && <Sprite size={18} draw={(c) => drawGem(c, l.gem!, 50, 50, 40)} />}
                          {l.text} <span className={`dd-jw__have ${l.have >= l.need ? 'is-ok' : 'is-short'}`}>{l.have >= l.need ? '✓ got it' : `you have ${l.have}`}</span>
                        </li>
                      ))}
                    </ul>
                    {done ? <p className="dd-small">✓ In your Jewel Case</p> : (
                      <button type="button" className="button button--play dd-btn dd-btn--small" disabled={!check.ok || busy} onClick={() => void make(piece.id)}>
                        Make it!
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <JewelCaseView player={player} still={still} onWear={wear} onPolish={(id) => setPolishing(id)} />
        )}
      </div>
      {polishing && <PolishPopup key={polishing} piece={polishing} backend={backend} onPlayer={onPlayer} onClose={() => setPolishing(null)} />}
    </section>
  );
}

/** The Gem Pouch: how many of each gem the pupil has to make jewellery with. */
function GemPouch({ player }: { player: Player }) {
  const pouch = player.lifetime.pouch ?? {};
  // The 9 everyday gems always; the Heart Diamond once it's been found; rare gems once there's one in the pouch.
  const kinds = [...GEMS.map((g) => g.id), ...RARE_GEMS.map((g) => g.id)].filter((g) =>
    g === 'heartDiamond' ? pouchCount(pouch, g) > 0 || player.lifetime.found > 0 : RARE_GEMS.some((r) => r.id === g) ? pouchCount(pouch, g) > 0 : true);
  return (
    <section className="dd-card dd-jw__pouch" aria-labelledby="dd-jw-pouch">
      <h3 id="dd-jw-pouch" className="dd-h3">👝 Your Gem Pouch</h3>
      <p className="dd-small dd-jw__muted">Every gem you bring up also drops one in here. Rare gems and the Heart Diamond too.</p>
      <ul className="dd-gems">
        {kinds.map((g) => (
          <li key={g} className={pouchCount(pouch, g) ? '' : 'dd-jw__none'}>
            <Sprite size={30} draw={(c) => drawGem(c, g, 50, 50, 38)} />
            <span>{gemOf(g).name} × {pouchCount(pouch, g)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The Jewel Case: every piece made, with its sparkles, a Polish! button and Wear on Nugget. */
function JewelCaseView({ player, still, onWear, onPolish }: { player: Player; still: boolean; onWear: (id: string | null) => void; onPolish: (id: string) => void }) {
  const jewels = player.lifetime.jewels ?? {};
  const caseArt = paintFile('jewels', 'case');
  return (
    <>
      <div className="dd-jw__nugget">
        <Sprite size={110} label={player.jewelWorn ? `Nugget wearing the ${PIECES.find((p) => p.id === player.jewelWorn)?.name}` : 'Nugget'} animate={!still} draw={(c, t) => { drawNugget(c, 46, 96, 82, player.worn.hat, 'wave', t, still); drawWornJewel(c, player.jewelWorn, 46, 96, 82); }} />
        <p className="dd-small">
          {player.jewelWorn ? `Nugget is wearing your ${PIECES.find((p) => p.id === player.jewelWorn)?.name}.` : 'Put a piece on Nugget: it shows on the map and in the dig.'}
          {' '}A piece with all {MAX_SPARKLES} sparkles gives +{JEWEL_PERK_PERCENT}% coins on gems while Nugget wears it.
        </p>
        {player.jewelWorn && <button type="button" className="button button--light dd-btn dd-btn--small" onClick={() => onWear(null)}>Take it off</button>}
      </div>
      <ul className="dd-jw__grid dd-jw__grid--case" style={caseArt ? { backgroundImage: `url(${caseArt})` } : undefined}>
        {PIECES.map((piece) => {
          const j = jewels[piece.id];
          if (!j) {
            return (
              <li key={piece.id} className="dd-jw__card is-empty">
                <Sprite size={64} label="A piece not made yet" draw={(c) => { c.globalAlpha = 0.2; drawJewel(c, piece.id, 50, 50, 70); }} />
                <h3 className="dd-fm__name">? ? ?</h3>
              </li>
            );
          }
          const cost = polishCost(player, piece.id);
          const worn = player.jewelWorn === piece.id;
          return (
            <li key={piece.id} className={`dd-jw__card is-made${worn ? ' is-worn' : ''}`}>
              <Sprite size={84} label="" animate={!still && j.sparkles > 0} draw={(c, t) => drawJewel(c, piece.id, 50, 50, 84, j.sparkles, t)} />
              <h3 className="dd-fm__name">{piece.name}</h3>
              <p className="dd-jw__sparkles" aria-label={sparkleWords(j.sparkles)}>{'✨'.repeat(j.sparkles)}<span className="dd-jw__muted">{'·'.repeat(MAX_SPARKLES - j.sparkles)}</span></p>
              <p className="dd-small dd-jw__muted">{piece.about} Made {prettyDate(j.date)}.</p>
              <div className="dd-row">
                {cost !== null && (
                  <button type="button" className="button button--primary dd-btn dd-btn--small" disabled={cost > player.coins} onClick={() => onPolish(piece.id)}>
                    {cost === 0 || player.polish?.piece === piece.id ? 'Polish!' : `Polish! (${POLISH_COST} coins)`}
                  </button>
                )}
                <button type="button" className="button button--light dd-btn dd-btn--small" aria-pressed={worn} onClick={() => onWear(worn ? null : piece.id)}>
                  {worn ? 'Worn by Nugget ✓' : 'Wear on Nugget'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Polish!: the round's questions one by one in the shared question box; the server marks each and keeps the sparkles. */
function PolishPopup({ piece, backend, onPlayer, onClose }: { piece: string; backend: DiamondBackend; onPlayer: (p: Player) => void; onClose: () => void }) {
  const [questions, setQuestions] = useState<PublicQuestion[] | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>([]);
  const [sparkles, setSparkles] = useState(0);
  const [trouble, setTrouble] = useState('');
  const name = PIECES.find((p) => p.id === piece)?.name ?? 'piece';
  useEffect(() => {
    let current = true;
    void backend.polishStart(piece).then((r) => {
      if (!current) return;
      if (!r.ok) { setTrouble(r.message); return; }
      setQuestions(r.value.questions);
      setMarks(r.value.marks);
      setSparkles(r.value.player.lifetime.jewels?.[piece]?.sparkles ?? 0);
      onPlayer(r.value.player);
    });
    return () => { current = false; };
  }, [piece]); // eslint-disable-line react-hooks/exhaustive-deps

  const slot = marks.findIndex((m) => m === null);
  const q = !trouble && questions && slot >= 0 ? questions[slot] : undefined;
  const shown: ShownQuestion | null = q ? { id: 9000 + slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure } : null;

  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const r = await backend.polishAnswer(piece, slot, value, ms);
    if (!r.ok) { setTrouble(r.message); return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 }; }
    setSparkles(r.value.sparkles);
    onPlayer(r.value.player);
    return { correct: r.value.correct, fact: factText(q!, r.value.answer), boxBefore: 0, boxAfter: 0, answer: r.value.answer, reward: r.value.correct ? '✨ A sparkle!' : undefined };
  };
  const onDone = (result: MarkedAnswer) => setMarks((m) => m.map((x, i) => (i === slot ? result.correct : x)));

  if (shown) {
    return (
      <QuestionModal
        key={slot}
        question={shown}
        title={`Polish! ${slot + 1} of ${marks.length}`}
        note={`Each right answer adds a sparkle to your ${name}. A wrong one never takes it away.`}
        onSubmit={onSubmit}
        onDone={onDone}
        onClose={onClose}
        closeLabel="Finish later"
        closeIsSkip={false}
        spot="diamond-polish"
      />
    );
  }
  return (
    <div className="dd-overlay" role="dialog" aria-modal="true" aria-labelledby="dd-polish-title">
      <div className="dd-card dd-jw__done">
        <h2 id="dd-polish-title" tabIndex={-1} ref={(h) => h?.focus()}>{trouble ? 'Polish!' : questions ? `Your ${name} sparkles!` : 'Polish!'}</h2>
        {trouble ? <p className="dd-trouble" role="alert">{trouble}</p> : !questions ? <p role="status">Getting the polishing cloth…</p> : (
          <>
            <Sprite size={130} label={`${name}, ${sparkleWords(sparkles)}`} animate draw={(c, t) => drawJewel(c, piece, 50, 50, 80, sparkles, t)} />
            <p>{sparkleWords(sparkles)[0].toUpperCase() + sparkleWords(sparkles).slice(1)}{sparkles >= MAX_SPARKLES ? ': as sparkly as it gets!' : `. Polish it again in the Jewel Case for ${POLISH_COST} coins to add more.`}</p>
            <p className="dd-small dd-jw__muted">It’s in your Jewel Case for good.</p>
          </>
        )}
        <div className="dd-row"><button type="button" className="button button--play dd-btn" data-key="enter" onClick={onClose}>OK</button></div>
      </div>
    </div>
  );
}
