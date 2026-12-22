/** A pupil's (or rival's) car for the menus: pictures of the game's own cars, made by scripts/dash-cars.mjs. */
import { CAR_NAMES, TOP_NAMES, type Look } from '../../../shared/dash/config';

const url = (name: string) => `${import.meta.env.BASE_URL}dash/cars/${name}.webp`;

export function CarPicture({ look, size, dark = false }: { look: Look; size: number; dark?: boolean }) {
  return (
    <span className={dark ? 'dd-pic dd-pic--dark' : 'dd-pic'} style={{ width: size, height: size * 0.75 }} role="img" aria-label={dark ? 'A mystery car' : `${CAR_NAMES[look.car]}${look.top === 'none' ? '' : ` with ${TOP_NAMES[look.top].toLowerCase()}`}`}>
      <img src={url(`${look.car}-${look.paint}`)} alt="" draggable={false} />
      {look.top !== 'none' && <img src={url(`${look.car}-top-${look.top}`)} alt="" draggable={false} />}
    </span>
  );
}
