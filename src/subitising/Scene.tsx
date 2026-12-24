import { artUrl, type ArtName } from './art';
import './scene.css';

/** The painting behind a garden: the cottage, the pond, or the moonlight garden. Sky and lawn colours show until it loads. */
export function GardenScene({ garden = 1, calm = false }: { garden?: 1 | 2 | 3; calm?: boolean }) {
  const url = artUrl(`scene-${garden}` as ArtName);
  return (
    <div className={`sb-scene sb-scene--${garden}${calm ? ' sb-scene--calm' : ''}`} aria-hidden="true">
      {url && <img src={url} alt="" decoding="async" draggable={false} />}
    </div>
  );
}

/** A small picture of the garden to stand in for an icon (Training home). */
export function SceneThumb({ className = '' }: { className?: string }) {
  return (
    <span className={`sb-thumb ${className}`.trim()} aria-hidden="true">
      <GardenScene />
    </span>
  );
}
