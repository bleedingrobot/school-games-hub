import type { CSSProperties } from 'react';
import { STAGES, type GardenDef, type StageNumber } from '../../shared/subitising/config';
import { growth, type Progress } from '../../shared/subitising/engine';
import { artUrl, type ArtName } from './art';
import { PlantSvg, type Level } from './PlantSvg';
import { visitorsIn, type Visitor } from './visitors';

const WORDS = ['A seed', 'Sprouting', 'Growing', 'Nearly in flower', 'In flower'] as const;

/** One plant, from a seed (0) to a flower (4): the painted picture if there is one, else a drawn stand-in. */
function Plant({ stage, level }: { stage: StageNumber; level: Level }) {
  const url = artUrl((level === 0 ? 'seed' : `plant-${stage}-${level}`) as ArtName);
  if (url) return <img src={url} alt="" aria-hidden="true" className="sb-plant" decoding="async" draggable={false} />;
  return <PlantSvg stage={stage} level={level} />;
}

/** The raised bed under each plant: wood in the cottage garden, river stones by the pond, purple stone in the moonlight. */
function Bed({ garden }: { garden: GardenDef['id'] }) {
  const url = (garden > 1 && artUrl(`bed-${garden}` as ArtName)) || artUrl('bed');
  return url ? <img src={url} alt="" aria-hidden="true" className="sb-bed" decoding="async" draggable={false} /> : <div className="sb-bed sb-bed--drawn" aria-hidden="true" />;
}

export function VisitorPicture({ visitor, className = 'sb-visitor' }: { visitor: Visitor; className?: string }) {
  const url = artUrl(`visitor-${visitor.id}`);
  const cls = `${className}${visitor.flies ? ' sb-visitor--flies' : ''}`;
  if (url) return <img src={url} alt={visitor.name} title={visitor.name} className={cls} decoding="async" draggable={false} />;
  return (
    <span role="img" aria-label={visitor.name} title={visitor.name} className={`${cls} sb-visitor--drawn`}>
      {visitor.emoji}
    </span>
  );
}

interface Props {
  garden: GardenDef;
  progress: Progress;
  /** Garden visitors so far (days with a whole round). */
  visits: number;
  /** Plants that just moved up a step. */
  grew?: readonly number[];
}

/** One garden: its visitors on the lawn, and seven plants in their beds. Plants only ever grow. */
export function Garden({ garden, progress, visits, grew = [] }: Props) {
  const friends = visitorsIn(garden.id, visits);
  return (
    <div className="sb-plot">
      {friends.length > 0 && (
        <div className="sb-visitors">
          {friends.map((v, i) => (
            <span key={v.id} className="sb-visitor-spot" style={{ '--sb-i': i } as CSSProperties}>
              <VisitorPicture visitor={v} />
            </span>
          ))}
        </div>
      )}
      <ul className="sb-garden" aria-label={garden.name}>
        {STAGES.filter((s) => s.id >= garden.first && s.id <= garden.last).map((s) => {
          const stage = progress.stages[s.id - 1];
          const level = growth(stage);
          const now = s.id === progress.current && !stage.finished;
          return (
            <li key={s.id} className={`sb-plant-card${now ? ' sb-plant-card--now' : ''}`}>
              <div className={grew.includes(s.id) ? 'sb-plantbox sb-grow' : 'sb-plantbox'}>
                <Plant stage={s.id} level={level} />
              </div>
              <Bed garden={garden.id} />
              <div className="sb-plaque">
                <strong>{s.name}</strong>
                <span>{stage.waiting ? 'Opens tomorrow!' : WORDS[level]}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
