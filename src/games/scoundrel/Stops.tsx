/** What waits between rooms in Dungeon Scoundrel: doors, the campfire, shops, chests, mysteries, a choice of charms, and a second wind. */
import { useEffect, type ReactNode } from 'react';
import { CHARMS, DOORS, EVENTS, MOMENTS, SHOP, weaponOf, type Activity } from '../../../shared/scoundrel/config';
import { bossOf, choiceOpen, goods, nap, worstInDeck, type State } from '../../../shared/scoundrel/rules';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { lookOf, scene } from './Cards';
import { VOICE_FOLDER } from './words';

function Panel({ title, emoji, pic, children, wide }: { title: string; emoji: string; pic?: string; children: ReactNode; wide?: boolean }) {
  const src = pic && scene('doors', pic);
  return (
    <div className="scn-cover scn-cover--stop">
      <section className={`scn-panel${wide ? ' scn-panel--wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="scn-stop">
        {src ? <span className="scn-panel__scene" style={{ backgroundImage: `url("${src}")` }} aria-hidden="true" /> : <span className="scn-panel__big" aria-hidden="true">{emoji}</span>}
        <h2 id="scn-stop">{title}</h2>
        {children}
      </section>
    </div>
  );
}

/** A big golden offer that needs a right answer, with a small way to say no. */
function Gold({ emoji, title, sub, onYes, no, onNo }: { emoji: string; title: string; sub: string; onYes: () => void; no: string; onNo: () => void }) {
  return (
    <>
      <button type="button" className="scn-gold" onClick={onYes} autoFocus><span aria-hidden="true">{emoji}</span><b>{title}</b><small>{sub}</small></button>
      <button type="button" className="scn-skip" onClick={onNo}>{no}</button>
    </>
  );
}

function Choice({ emoji, title, sub, cost, off, onClick }: { emoji?: string; title: string; sub: string; cost?: number; off?: boolean; onClick: () => void }) {
  return (
    <button type="button" className="scn-choice" disabled={off} onClick={onClick}>
      {emoji && <span aria-hidden="true">{emoji}</span>}
      <span className="scn-choice__words"><b>{title}</b><small>{sub}</small></span>
      {cost !== undefined && <strong>🪙 {cost}</strong>}
    </button>
  );
}
const RARE = ['', 'Special', 'Super rare'] as const;

export function Stop({ s, move, maths, said, nextBoss }: { s: State; move: (m: string) => void; maths: (a: Activity, right: string, wrong: string) => void; said: string; nextBoss: boolean }) {
  const { soundOn } = useSound();
  const event = s.phase === 'mystery' ? EVENTS[s.event] : null;
  useEffect(() => { if (event && soundOn) speak(event.text, VOICE_FOLDER); }, [event, soundOn]);
  switch (s.phase) {
    case 'lucky':
      return (
        <Panel title={MOMENTS.lucky.title} emoji="🍀">
          <Gold emoji="🍀" title="Win a charm!" sub="It helps you the whole way down" onYes={() => maths('lucky', 'm1', 'm0')} no="Start without one" onNo={() => move('x')} />
        </Panel>
      );
    case 'chest':
      return (
        <Panel title="A locked chest!" emoji="🎁" pic="chest">
          <Gold emoji="🗝️" title="Pick the lock!" sub="There’s a charm and some gold inside" onYes={() => maths('chest', 'm1', 'm0')} no="Leave it" onNo={() => move('x')} />
        </Panel>
      );
    case 'down':
      return (
        <Panel title="Oof! Out of hearts!" emoji="💫">
          <Gold emoji="💖" title="Second wind!" sub="Jump back up with half your hearts" onYes={() => maths('revive', 'm1', 'm0')} no="Head home" onNo={() => move('x')} />
        </Panel>
      );
    case 'charm':
      return (
        <Panel title="Pick a charm" emoji="✨" wide>
          <div className="scn-picks">
            {s.offer.map((id, i) => {
              const c = CHARMS[id];
              return <button key={id} type="button" className={`scn-charm scn-charm--${c.rare}`} onClick={() => move(`k${i}`)}><span aria-hidden="true">{c.emoji}</span><b>{c.name}</b><small>{c.about}</small>{c.rare > 0 && <em>{RARE[c.rare]}</em>}</button>;
            })}
          </div>
        </Panel>
      );
    case 'doors':
      return (
        <Panel title="Which door?" emoji="🚪" wide>
          {said && <p className="scn-said">{said}</p>}
          {nextBoss && <p><b>{bossOf(s).boss.emoji} {bossOf(s).boss.name} is just ahead!</b></p>}
          <div className="scn-picks">
            {s.doors.map((d, i) => {
              const src = scene('doors', d);
              return <button key={d} type="button" className={`scn-door scn-door--${d}`} style={src ? { backgroundImage: `linear-gradient(transparent 20%, rgb(20 14 44 / 88%) 62%), url("${src}")` } : undefined} onClick={() => move(`d${i}`)}><span aria-hidden="true">{src ? '' : DOORS[d].emoji}</span><b>{DOORS[d].name}</b><small>{DOORS[d].about}</small></button>;
            })}
          </div>
        </Panel>
      );
    case 'camp': {
      const worst = worstInDeck(s);
      return (
        <Panel title="A cosy campfire" emoji="🔥" pic="camp">
          <div className="scn-choices">
            <Choice emoji="😴" title="Have a nap" sub={`${Math.min(nap(s), s.most - s.hearts)} hearts back`} onClick={() => move('f0')} />
            <Choice emoji="🔧" title="Fix your weapon" sub={s.weapon ? 'Good as new, and 2 stronger' : 'You haven’t got one'} off={!s.weapon} onClick={() => move('f1')} />
            {worst && <Choice emoji="📢" title={`Scare off the ${lookOf(s, worst).name}`} sub={`Strength ${worst.v}. It won’t come back`} onClick={() => move('f2')} />}
          </div>
        </Panel>
      );
    }
    case 'shop': {
      const list = goods(s);
      const worst = worstInDeck(s);
      const charm = s.offer[1] >= 0 ? CHARMS[s.offer[1]] : null;
      const words = {
        pie: { emoji: '🥧', title: 'Hot pie', sub: `${SHOP.pieHeal} hearts back` },
        weapon: { emoji: weaponOf(s.offer[0]).emoji, title: `${weaponOf(s.offer[0]).name} ${s.offer[0]}`, sub: s.weapon ? `Instead of your ${s.weapon.v}` : 'A new weapon' },
        sharpen: { emoji: '🔧', title: 'Fix my weapon', sub: 'Good as new, and 2 stronger' },
        charm: { emoji: charm?.emoji ?? '✨', title: charm?.name ?? 'Sold out', sub: charm?.about ?? '' },
        sweep: { emoji: '📢', title: worst ? `Scare off the ${lookOf(s, worst).name}` : 'Nobody to scare', sub: worst ? `Strength ${worst.v}` : '' },
      };
      return (
        <Panel title="The shop" emoji="🛒" pic="shop">
          <p>You have <b>🪙 {s.gold}</b> and <b>❤️ {s.hearts}/{s.most}</b></p>
          <div className="scn-choices">{list.map((g, i) => <Choice key={g.id} {...words[g.id]} cost={g.cost} off={!g.open} onClick={() => move(`s${i}`)} />)}</div>
          <div className="scn-btns"><button type="button" className="scn-btn scn-btn--main" onClick={() => move('x')}>Leave the shop</button></div>
        </Panel>
      );
    }
    case 'mystery':
      return event && (
        <Panel title={event.title} emoji={event.emoji} pic="mystery">
          <p>{event.text}</p>
          <div className="scn-choices">{event.choices.map((c, i) => <Choice key={c.label} title={c.label} sub={c.weapon && !s.weapon ? 'You need a weapon for this' : c.sub} off={!choiceOpen(s, c)} onClick={() => move(`e${i}`)} />)}</div>
        </Panel>
      );
    default: return null;
  }
}
