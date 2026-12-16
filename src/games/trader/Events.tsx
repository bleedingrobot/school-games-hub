/** This week's galaxy event, a star going nova and a planet under siege (docs/plans/trader-frontier/PLAN.md, A.7). */
import { GOODS } from '../../../shared/trader/config';
import { NOVA_COUNT, NOVA_GOODS, SIEGE_CRATE_CREDITS, SIEGE_WINS, galaxyEvent, novaOf, novaPayPct, siegeOf } from '../../../shared/trader/events';
import type { Galaxy } from '../../../shared/trader/galaxy';
import type { Game } from '../../../shared/trader/server';
import { eventArt } from './art/paint';

export function EventsStrip({ galaxy, game, onShowMap }: { galaxy: Galaxy; game: Game; onShowMap: (planet: number) => void }) {
  const day = game.t.day;
  const ev = galaxyEvent(galaxy, day);
  const nova = novaOf(galaxy, day);
  const siege = siegeOf(galaxy, day);
  const mine = game.siege?.week === siege.week ? game.siege : null;
  const goods = NOVA_GOODS.map((g) => GOODS[g]).join(', ');
  return (
    <div className="st-events" role="note">
      <p className="st-event">
        {eventArt(ev.id) ? <img src={eventArt(ev.id)} alt="" width={40} height={40} /> : <span aria-hidden="true">{ev.icon}</span>}
        <span><strong>This week: {ev.name}.</strong> {ev.what}</span>
      </p>
      {(nova.counting || nova.closed) && <p className="st-event st-event--nova">
        <span aria-hidden="true">☄️</span>
        {nova.closed ? (
          <span><strong>{galaxy.planets[nova.planet].name}</strong>'s star went nova. Everyone was evacuated, so nobody there buys or sells until the next fortnight.</span>
        ) : (
          <span>
            <strong>{galaxy.planets[nova.planet].name}</strong>'s star goes nova in {NOVA_COUNT + 1 - nova.dayOf} day{NOVA_COUNT + 1 - nova.dayOf === 1 ? '' : 's'}! It pays {(novaPayPct(nova.dayOf) / 100).toLocaleString('en-NZ')} times as much for {goods} to help everyone get away.{' '}
            <button type="button" className="st-linkbtn" onClick={() => onShowMap(nova.planet)}>Show on the chart</button>
          </span>
        )}
      </p>}
      {siege.on && (
        <p className="st-event st-event--siege">
          <span aria-hidden="true">🏰</span>
          {mine?.broken ? (
            <span>You broke the siege of <strong>{galaxy.planets[siege.planet].name}</strong>! 🎉</span>
          ) : (
            <span>
              <strong>{galaxy.planets[siege.planet].name}</strong> is under siege! Pirates attack every ship that lands. Win {SIEGE_WINS} fights there to break it and get a {SIEGE_CRATE_CREDITS.toLocaleString('en-NZ')} cr reward crate. Your wins: {mine?.wins ?? 0} of {SIEGE_WINS}.{' '}
              <button type="button" className="st-linkbtn" onClick={() => onShowMap(siege.planet)}>Show on the chart</button>
            </span>
          )}
        </p>
      )}
    </div>
  );
}
