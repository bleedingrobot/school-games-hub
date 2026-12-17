/**
 * Alien encounters on screen (B.2, docs/plans/trader-frontier/PLAN.md): a Zorblet drone swarm or a Hive mothership's
 * swarm, an Abductor saucer's tractor beam, and a Mimic hiding among two traders.
 */
import type { AlienPending } from '../../../shared/trader/aliens';
import { ABDUCT_KEEP, ABDUCT_PULL, DRONE_BOUNTY, DRONE_TRIES, MIMIC_REWARD, MOTHERSHIP_BOUNTY, mimicCards } from '../../../shared/trader/aliens';
import { GOODS } from '../../../shared/trader/config';
import { HIVE_PANELS } from '../../../shared/trader/invasion';
import { CRYSTAL_BOUNTY, CRYSTAL_CRACKS, RAID_BOUNTY } from '../../../shared/trader/alientech';
import { DEFENDER_TITLE, QUEEN_PHASES, QUEEN_REWARD } from '../../../shared/trader/queen';
import { invasionArt } from './art/paint';
import { goodIcon } from './text';

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;

export function AlienPanel({ alien, busy, hive, sonic, onAnswer, onFlee, onPick }: { alien: AlienPending; busy: boolean; /** B.5: the pupil has the Sonic cannon (needed for crystal walkers). */ sonic?: boolean; /** B.3: the occupied planet's name and panels broken so far. */ hive?: { name: string; panels: number }; onAnswer: () => void; onFlee: () => void; onPick: (n: 0 | 1) => void }) {
  if (alien.alien === 'mimic') {
    const cards = mimicCards(alien, `${alien.mimicAt}:${alien.tell}`);
    return (
      <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">Two traders hail you 👽❓</h2>
        <p className="st-sub">One of them is a <strong>Mimic</strong>: an alien copying a trader. Read both cards and spot the odd thing. Catch it for {cr(MIMIC_REWARD)}; pick wrong and the Mimic sneaks off with some credits.</p>
        <div className="st-mimic">
          {cards.map((lines, i) => (
            <button key={i} type="button" className="st-mimic__card" disabled={busy} onClick={() => onPick(i as 0 | 1)}>
              <strong>Trader {i + 1}</strong>
              <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
              <span className="st-btn st-btn--small">This one is the Mimic!</span>
            </button>
          ))}
        </div>
      </section>
    );
  }
  if (alien.alien === 'abductor') {
    const art = invasionArt('abductor');
    return (
      <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">An Abductor saucer! 🛸</h2>
        {art ? <img className="st-alien__pic" src={art} alt="" width={240} height={160} decoding="async" /> : null}
        <p className="st-sub">Its tractor beam has locked on to your {goodIcon(alien.good)} {GOODS[alien.good]} pod! Get {ABDUCT_KEEP} right answers before it pulls {ABDUCT_PULL} times to keep it.</p>
        <p className="st-alien__meter" aria-label={`Kept ${alien.hold} of ${ABDUCT_KEEP}, pulled ${alien.pull} of ${ABDUCT_PULL}`}>
          <span>Keep: {'🟩'.repeat(alien.hold)}{'⬜'.repeat(ABDUCT_KEEP - alien.hold)}</span>
          <span>Pull: {'🟪'.repeat(alien.pull)}{'⬜'.repeat(ABDUCT_PULL - alien.pull)}</span>
        </p>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Fire the thrusters!</button>
          <button type="button" className="st-btn" disabled={busy} onClick={onFlee} data-key="no">Let the pod go</button>
        </div>
      </section>
    );
  }
  if (alien.alien === 'convoy') {
    return (
      <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">Drones attack the convoy! 🚢👾</h2>
        <p className="st-sub">Zap every drone to bring the refugees home. Each right answer zaps one; each wrong one, a refugee ship is lost.</p>
        <p className="st-alien__meter">Ships: {'🚢'.repeat(alien.ships)}</p>
        <p className="st-alien__drones" aria-label={`${alien.left} of ${alien.total} drones left`}>{'👾'.repeat(alien.left)}{'💥'.repeat(alien.total - alien.left)}</p>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Zap a drone!</button>
          <button type="button" className="st-btn" disabled={busy} onClick={onFlee} data-key="no">Scatter (the convoy is lost)</button>
        </div>
      </section>
    );
  }
  if (alien.alien === 'queen') {
    const rule = QUEEN_PHASES[alien.phase];
    const art = invasionArt(`queen-${alien.phase}`) ?? invasionArt('queen');
    return (
      <section className="st-panel st-panel--small st-alien st-alien--queen" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">The Hive Queen! 👑👾</h2>
        {art ? <img className="st-alien__pic" src={art} alt="" width={320} height={200} decoding="async" /> : null}
        <p className="st-alien__meter" aria-label={`Phase ${alien.phase + 1} of ${QUEEN_PHASES.length}`}>
          {QUEEN_PHASES.map((p, i) => <span key={p.name} className={i < alien.phase ? 'st-queen__done' : i === alien.phase ? 'st-queen__now' : 'st-queen__next'}>{p.emoji} {p.name}</span>)}
        </p>
        <p className="st-sub"><strong>Phase {alien.phase + 1}: {rule.name}.</strong> {rule.say} {alien.left} more right {alien.left === 1 ? 'answer' : 'answers'} to go.</p>
        <p className="st-sub">Beat all four phases for {cr(QUEEN_REWARD)} and the title {DEFENDER_TITLE}. If it goes badly she pulls back to rest: nothing is lost, and you can try again.</p>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Attack!</button>
          <button type="button" className="st-btn" disabled={busy} onClick={onFlee} data-key="no">Retreat for now</button>
        </div>
      </section>
    );
  }
  if (alien.alien === 'crystal') {
    const art = invasionArt('crystal');
    return (
      <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">A crystal walker! 💎</h2>
        {art ? <img className="st-alien__pic" src={art} alt="" width={240} height={160} decoding="async" /> : null}
        {sonic ? (
          <p className="st-sub">A giant singing crystal stomps towards you. Lasers bounce off, but your Sonic cannon can crack it: {CRYSTAL_CRACKS} right answers shatter it for {cr(CRYSTAL_BOUNTY)} and two alien parts.</p>
        ) : (
          <p className="st-sub">A giant singing crystal stomps towards you. Your lasers bounce right off! Only a <strong>Sonic cannon</strong> (sold at the Resistance base in the Rift) can crack one. Fly around it for now.</p>
        )}
        {sonic && <p className="st-alien__drones" aria-label={`${alien.left} of ${CRYSTAL_CRACKS} cracks to go`}>{'💎'.repeat(alien.left)}{'✨'.repeat(CRYSTAL_CRACKS - alien.left)}</p>}
        <div className="st-actions">
          {sonic && <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Fire the Sonic cannon!</button>}
          <button type="button" className={`st-btn ${sonic ? '' : 'st-btn--primary'}`} disabled={busy} onClick={onFlee} data-key="no">Fly around it (hull damage)</button>
        </div>
      </section>
    );
  }
  if (alien.alien === 'hive') {
    const art = invasionArt('hive');
    const broken = hive?.panels ?? 0;
    return (
      <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
        <h2 id="st-alien-h" className="st-h">The Hive holds {hive?.name ?? 'this planet'}! 👾</h2>
        {art ? <img className="st-alien__pic" src={art} alt="" width={240} height={160} decoding="async" /> : null}
        <p className="st-sub">A purple shield covers the planet and its market is shut. Zap the {alien.total} drones guarding the next shield panel to break it. Break all {HIVE_PANELS} panels, one a visit, to free the planet.</p>
        <p className="st-alien__meter" aria-label={`${broken} of ${HIVE_PANELS} panels broken`}>Panels: {'💔'.repeat(broken)}{'🟪'.repeat(HIVE_PANELS - broken)}</p>
        <p className="st-alien__drones" aria-label={`${alien.left} of ${alien.total} drones left`}>{'👾'.repeat(alien.left)}{'💥'.repeat(alien.total - alien.left)}</p>
        <div className="st-actions">
          <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Zap a drone!</button>
          <button type="button" className="st-btn" disabled={busy} onClick={onFlee} data-key="no">Fly away (hull damage)</button>
        </div>
      </section>
    );
  }
  const big = alien.alien === 'mothership';
  const raid = alien.alien === 'raid';
  const art = invasionArt(big ? 'mothership' : raid ? 'raid' : 'drones');
  return (
    <section className="st-panel st-panel--small st-alien" aria-labelledby="st-alien-h">
      <h2 id="st-alien-h" className="st-h">{big ? 'A Hive mothership! 👾' : raid ? 'Raiders over your Forge system! 👾' : 'A Zorblet drone swarm! 👾'}</h2>
      {art ? <img className="st-alien__pic" src={art} alt="" width={240} height={160} decoding="async" /> : null}
      <p className="st-sub">
        {big ? 'The Watcher probe called its mothership, and it is pouring out drones. ' : raid ? 'Drones are buzzing round your own solar system! Your tech zapped some; now it is up to you. ' : 'Little buzzing drones surround your ship. '}
        Each right answer zaps a drone; a wrong one and they sting the hull. Zap them all for {cr(big ? MOTHERSHIP_BOUNTY : raid ? RAID_BOUNTY : DRONE_BOUNTY * alien.total)}.
      </p>
      <p className="st-alien__drones" aria-label={`${alien.left} of ${alien.total} drones left`}>{'👾'.repeat(alien.left)}{'💥'.repeat(alien.total - alien.left)}</p>
      <p className="st-sub">They fly off after {DRONE_TRIES + (big ? 6 : 0)} tries ({DRONE_TRIES + (big ? 6 : 0) - alien.tries} left).</p>
      <div className="st-actions">
        <button type="button" className="st-btn st-btn--primary" disabled={busy} onClick={onAnswer} data-key="yes">Zap a drone!</button>
        <button type="button" className="st-btn" disabled={busy} onClick={onFlee} data-key="no">Run for it (hull damage)</button>
      </div>
    </section>
  );
}
