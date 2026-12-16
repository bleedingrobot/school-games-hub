/**
 * The Pet page (docs/DIAMOND-PET-PLAN.md), from the map's Pet tile: the Pet Egg and the hatch picker, the riding pet with
 * its level, XP and powers, swapping between two pets, and the daily Treat Time (5 questions from the pupil's own
 * ladder, marked on the server; each right answer is a treat). Every number comes from shared/diamond/pets.ts.
 */
import { useEffect, useRef, useState } from 'react';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import {
  DAILY_GO_XP, EGG_LEVEL, MAX_PET_LEVEL, PETS, PET_LEVEL_XP, POWER_LINES, SECOND_EGG_AT, TREAT_QUESTIONS, TREAT_XP,
  activePet, eggsWaiting, petLevel, petMood, petOf, petsOf, treatOpen, xpToNext, type PetKind,
} from '../../../shared/diamond/pets';
import { nzDate, type Player } from '../../../shared/diamond/progress';
import type { DiamondBackend, TreatStarted } from './backend';
import { drawPet, drawPetEgg } from './art/pets';
import { factText } from './factText';
import { Sprite } from './Sprite';
import { paintFile } from './art/paint';

export function PetPage({ player, backend, now, still, onPlayer, onBack }: {
  player: Player;
  backend: DiamondBackend;
  now: Date;
  still: boolean;
  onPlayer: (p: Player) => void;
  onBack: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const today = nzDate(now);
  const pet = activePet(player);
  const eggs = eggsWaiting(player);
  const owned = petsOf(player);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [trouble, setTrouble] = useState('');
  const [hatched, setHatched] = useState<PetKind | null>(null);
  const [treat, setTreat] = useState<TreatStarted | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [fed, setFed] = useState<{ right: number; xp: number } | null>(null);
  const mood = petMood(player, today);

  const hatch = async (kind: PetKind) => {
    if (busy) return;
    setBusy(true);
    const r = await backend.hatch(kind);
    setBusy(false);
    if (!r.ok) { setTrouble(r.message); return; }
    onPlayer(r.value);
    setPicking(false);
    setHatched(kind);
  };
  const ride = async (kind: PetKind) => {
    const r = await backend.pickPet(kind);
    if (r.ok) onPlayer(r.value); else setTrouble(r.message);
  };
  const startTreat = async () => {
    if (busy) return;
    setBusy(true);
    const r = await backend.treat();
    setBusy(false);
    if (!r.ok) { setTrouble(r.message); return; }
    onPlayer(r.value.player);
    setTreat(r.value);
    setFed({ right: 0, xp: 0 });
    const first = r.value.marks.findIndex((m) => m === null);
    setSlot(first >= 0 ? first : null);
  };

  const q = treat && slot !== null ? treat.questions[slot] : undefined;
  const shown: ShownQuestion | null = q && treat ? { id: treat.seed * 10 + q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels, maxLength: q.maxLength, input: q.input, figure: q.figure } : null;
  const onSubmit = async (value: number, ms: number): Promise<MarkedAnswer> => {
    const r = await backend.answer(treat!.seed, slot!, value, ms);
    if (!r.ok) { setTrouble(r.message); return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 }; }
    if (r.value.player) onPlayer(r.value.player);
    setFed((f) => ({ right: (f?.right ?? 0) + (r.value.correct ? 1 : 0), xp: (f?.xp ?? 0) + (r.value.xp ?? 0) }));
    return { correct: r.value.correct, fact: factText(q!, r.value.answer), boxBefore: 0, boxAfter: 0, answer: r.value.answer, reward: r.value.correct ? `A treat! +${TREAT_XP.right} pet XP` : undefined };
  };
  const onDone = () => {
    const marks = treat!.marks.map((m, i) => (i === slot ? true : m));
    setTreat({ ...treat!, marks });
    const next = marks.findIndex((m) => m === null);
    setSlot(next >= 0 ? next : null);
  };
  const treatDone = treat !== null && slot === null;

  return (
    <section className="dd-page dd-pet" aria-labelledby="dd-pet-title" style={paintFile('pets', 'nest') ? { background: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${paintFile('pets', 'nest')}) center / cover` } : undefined}>
      <div className="dd-page__top">
        <button type="button" className="button button--light-outline dd-btn" data-key="esc" onClick={onBack}>Back to the map</button>
        <h2 id="dd-pet-title" ref={heading} tabIndex={-1} className="dd-title">{pet ? `${petOf(pet.kind).name}’s nest` : 'Pet Egg'}</h2>
      </div>
      {trouble && <p className="dd-trouble" role="alert">{trouble}</p>}

      {hatched && (
        <div className="dd-card dd-pet__hatched" role="status">
          <Sprite size={140} animate={!still} draw={(c, t) => drawPet(c, hatched, 50, 55, 80, 1, t, still)} />
          <p className="dd-earned">Your egg hatched: a baby <strong>{petOf(hatched).name}</strong>! It rides on your claw now.</p>
          <button type="button" className="button button--play dd-btn" onClick={() => setHatched(null)}>Yay!</button>
        </div>
      )}

      {eggs > 0 && !hatched && (
        <div className="dd-card dd-pet__egg">
          <Sprite size={120} animate={!still} draw={(c, t) => drawPetEgg(c, 50, 50, 80, t, still)} />
          <div>
            <p><strong>{owned.length ? 'A second Pet Egg!' : 'A Pet Egg!'}</strong> Choose who hatches. Your pet is yours for good and rides on your claw.</p>
            {!picking && <button type="button" className="button button--play dd-btn" data-key="enter" onClick={() => setPicking(true)}>Hatch it!</button>}
          </div>
        </div>
      )}
      {picking && (
        <ul className="dd-pet__picker" aria-label="Choose your pet">
          {PETS.filter((p) => !owned.includes(p.id)).map((p) => (
            <li key={p.id} className="dd-card">
              <Sprite size={96} animate={!still} draw={(c, t) => drawPet(c, p.id, 50, 55, 70, 1, t, still)} />
              <strong>{p.name}</strong>
              <span className="dd-small">{p.about}</span>
              <button type="button" className="button button--play dd-btn dd-btn--small" disabled={busy} onClick={() => void hatch(p.id)}>Hatch a {p.name}</button>
            </li>
          ))}
        </ul>
      )}

      {!pet && eggs === 0 && <div className="dd-card"><p>Pass level {EGG_LEVEL} to find a Pet Egg.</p></div>}

      {pet && (
        <div className="dd-card dd-pet__main">
          <Sprite size={170} animate={!still} label={`${petOf(pet.kind).name}, level ${pet.level}`} draw={(c, t) => drawPet(c, pet.kind, 50, 55, 80, pet.level, t, still, mood)} />
          <div className="dd-pet__info">
            <p className="dd-pet__name">{petOf(pet.kind).name} · level {pet.level}{pet.level >= MAX_PET_LEVEL ? ' (top level!)' : ''}</p>
            <p className="dd-small">{mood === 'napping' ? 'Napping… play a go or Treat Time to wake it up.' : mood === 'sleepy' ? 'A bit sleepy. It misses digging with you!' : 'Happy and ready to dig!'}</p>
            <div className="dd-target" role="img" aria-label={`${pet.page.xp} pet XP`}>
              <div className="dd-target__fill" style={{ width: `${xpBar(pet.page.xp) * 100}%` }} />
              <span className="dd-target__text">{xpToNext(pet.page.xp) === null ? `${pet.page.xp} XP` : `${pet.page.xp} XP · ${xpToNext(pet.page.xp)} to level ${pet.level + 1}`}</span>
            </div>
            <p className="dd-small">From goes today: {player.petXpDay?.date === today ? player.petXpDay.xp : 0} of {DAILY_GO_XP} XP.</p>
            {owned.length > 1 && (
              <div className="dd-row" role="group" aria-label="Which pet rides on your claw">
                {owned.map((k) => (
                  <button key={k} type="button" className={`button dd-btn dd-btn--small ${k === pet.kind ? 'button--play' : 'button--light'}`} aria-pressed={k === pet.kind} onClick={() => void ride(k)}>
                    {petOf(k).name} (level {petLevel(player.lifetime.pets![k]!.xp)})
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {pet && (
        <div className="dd-card">
          <h3 className="dd-h3">Treat Time</h3>
          {treatDone && fed ? (
            <p className="dd-earned" role="status">{fed.right} of {treat!.questions.length} treats! Your {petOf(pet.kind).name} got {fed.xp} XP. Come back tomorrow for more.</p>
          ) : treatOpen(player, today) || (treat && !treatDone) ? (
            <>
              <p>Answer {TREAT_QUESTIONS} questions to feed your pet. Each right answer is a treat (+{TREAT_XP.right} XP). A wrong one still gives +{TREAT_XP.wrong}.</p>
              <button type="button" className="button button--play dd-btn" disabled={busy} onClick={() => void startTreat()}>Treat Time!</button>
            </>
          ) : (
            <>
              <p>Treat Time is done for today. Come back tomorrow!</p>
              {player.treatDate === today && <button type="button" className="button button--light dd-btn dd-btn--small" disabled={busy} onClick={() => void startTreat()}>Finish today’s treats</button>}
            </>
          )}
        </div>
      )}

      {pet && (
        <div className="dd-card">
          <h3 className="dd-h3">Pet powers</h3>
          <ul className="dd-pet__powers">
            {POWER_LINES.map((p) => (
              <li key={p.level} className={pet.level >= p.level ? 'is-on' : ''}>
                <strong>Level {p.level}: {p.name}.</strong> {p.text} {pet.level >= p.level ? '✓' : `(${PET_LEVEL_XP[p.level - 1]} XP)`}
              </li>
            ))}
          </ul>
          <p className="dd-small">Powers never skip a maths question. Pets grow from goes ({DAILY_GO_XP} XP a day at most) and Treat Time. At pet level {SECOND_EGG_AT} a second egg appears.</p>
        </div>
      )}

      {shown && (
        <QuestionModal
          question={shown}
          title="Treat Time!"
          note={`Question ${slot! + 1} of ${treat!.questions.length}. A right answer is a treat for your pet.`}
          onSubmit={onSubmit}
          onDone={onDone}
          spot="diamond-treat-time"
        />
      )}
    </section>
  );
}

/** How far through its current level a pet's XP is (1 at the top level). */
function xpBar(xp: number): number {
  const level = petLevel(xp);
  if (level >= MAX_PET_LEVEL) return 1;
  const from = PET_LEVEL_XP[level - 1], to = PET_LEVEL_XP[level];
  return (xp - from) / (to - from);
}
