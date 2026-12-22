/**
 * What the driver reads while driving: the race and its clock, who is ahead, the turbo tank and its cells, a trick's name and points,
 * and the little map. Drawn straight onto the page each frame, not through React.
 */
import { useEffect, useRef } from 'react';
import { KINDS, LEG, type Kind } from '../../../shared/dash/config';
import { theCity } from '../../../shared/dash/course';
import { BLOCK_SIZE, GRID_SIZE, ROAD_WIDTH, WORLD_HALF, roadCenter } from '../../../shared/dash/city/city';
import { cameraPose, drivingTelemetry, ownPose } from './city3d/driving-state';
import { live, raceMs, rivalNow } from './city3d/live';
import { race } from './city3d/race-state';

const MAP = 150;
const SPAN = 300;

/** The still part of the map (sea, blocks, parks, streets, ramps), drawn once. */
let plan: HTMLCanvasElement | null = null;
const SCALE = (MAP * 2) / SPAN;
function drawPlan(): HTMLCanvasElement {
  if (plan) return plan;
  const city = theCity();
  plan = document.createElement('canvas');
  plan.width = plan.height = WORLD_HALF * 2 * SCALE;
  const c = plan.getContext('2d') as CanvasRenderingContext2D;
  const at = (v: number) => (v + WORLD_HALF) * SCALE;
  c.fillStyle = '#22304a';
  c.fillRect(0, 0, plan.width, plan.height);
  c.fillStyle = '#3a4a66';
  for (const b of city.buildings) c.fillRect(at(b.x - b.w / 2), at(b.z - b.d / 2), b.w * SCALE, b.d * SCALE);
  c.fillStyle = '#347653';
  for (const [x, z] of city.parks) c.fillRect(at(x - BLOCK_SIZE / 2), at(z - BLOCK_SIZE / 2), BLOCK_SIZE * SCALE, BLOCK_SIZE * SCALE);
  c.strokeStyle = '#8496ab';
  c.lineWidth = ROAD_WIDTH * SCALE;
  c.beginPath();
  for (let i = 0; i < GRID_SIZE; i++) {
    c.moveTo(at(roadCenter(i)), 0);
    c.lineTo(at(roadCenter(i)), plan.height);
    c.moveTo(0, at(roadCenter(i)));
    c.lineTo(plan.width, at(roadCenter(i)));
  }
  c.stroke();
  c.fillStyle = '#ffd400';
  for (const r of city.ramps) if (r.kind === 'kicker') c.fillRect(at(r.x) - 5, at(r.z) - 5, 10, 10);
  return plan;
}

function drawMap(c: CanvasRenderingContext2D, colours: [string, string]) {
  const size = MAP * 2;
  const half = size / 2;
  c.save();
  c.clearRect(0, 0, size, size);
  c.beginPath();
  c.arc(half, half, half, 0, 7);
  c.clip();
  c.fillStyle = '#0b759a';
  c.fillRect(0, 0, size, size);
  // Turned so that ahead is up.
  c.translate(half, half * 1.25);
  c.rotate(Math.PI + cameraPose.yaw);
  c.drawImage(drawPlan(), (-WORLD_HALF - ownPose.x) * SCALE, (-WORLD_HALF - ownPose.z) * SCALE);
  const at = (x: number, z: number): [number, number] => [(x - ownPose.x) * SCALE, (z - ownPose.z) * SCALE];
  if (live.path.length > 1) {
    c.strokeStyle = '#fff';
    c.lineWidth = 11;
    c.lineJoin = 'round';
    c.beginPath();
    live.path.forEach(([x, z], i) => (i ? c.lineTo(...at(x, z)) : c.moveTo(0, 0)));
    c.stroke();
    c.strokeStyle = '#00a2ff';
    c.lineWidth = 7;
    c.stroke();
  }
  const spot = (x: number, z: number, r: number, colour: string) => {
    let [px, pz] = at(x, z);
    const far = Math.hypot(px, pz);
    // Off the map: at its edge, the right way.
    if (far > half * 0.9) [px, pz] = [(px / far) * half * 0.86, (pz / far) * half * 0.86];
    c.beginPath();
    c.arc(px, pz, r, 0, 7);
    c.fillStyle = colour;
    c.fill();
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.stroke();
  };
  if (live.target) spot(live.target.x, live.target.z, 13, '#ff4fa0');
  spot(rivalNow.x, rivalNow.z, 11, colours[1]);
  c.rotate(-ownPose.yaw);
  c.beginPath();
  c.moveTo(0, 20);
  c.lineTo(13, -14);
  c.lineTo(-13, -14);
  c.closePath();
  c.fillStyle = colours[0];
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 4;
  c.stroke();
  c.restore();
}

const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;

export function Hud({ kind, colours, rival }: { kind: Kind; colours: [string, string]; rival: string }) {
  const map = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLElement>(null);
  const cells = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLTimeElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const place = useRef<HTMLSpanElement>(null);
  const shout = useRef<HTMLParagraphElement>(null);
  const big = useRef<HTMLParagraphElement>(null);
  const speed = useRef<HTMLElement>(null);
  const colourRef = useRef(colours);
  colourRef.current = colours;
  useEffect(() => {
    let frame = 0;
    let drawn = 0;
    const set = (el: HTMLElement | null, words: string) => {
      if (el && el.textContent !== words) el.textContent = words;
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const { view, me, course } = live;
      if (!view || !course) return;
      const ms = raceMs(now);
      const them = me ? 0 : 1;
      const t = drivingTelemetry;
      if (bar.current) {
        bar.current.style.transform = `scaleX(${t.boost / 100})`;
        bar.current.classList.toggle('dd-tank__on', t.boosting);
      }
      set(cells.current, '⚡'.repeat(race.cells));
      set(speed.current, String(Math.round(ownPose.speed * 3.6)));
      const left = view.k === 'stunts' ? LEG.stuntMs - ms : ms;
      set(time.current, view.p === 'go' ? clock(Math.max(0, left)) : '');
      const goals = course.goals.length;
      const mine = view.s[me] + live.points;
      set(count.current, view.k === 'stunts' ? `${mine.toLocaleString()} points`
        : view.k === 'gates' ? `Gate ${Math.min(goals, live.goal + 1)} of ${goals}`
          : live.goal >= goals ? 'All delivered!' : `${live.goal % 2 ? 'Drop off at' : 'Pick up from'} ${course.goals[live.goal].name}`);
      const goal = course.goals[live.goal];
      const theirGoal = course.goals[view.g[them]];
      const first = view.k === 'stunts' ? mine >= view.s[them]
        : live.goal !== view.g[them] ? live.goal > view.g[them]
          : !goal || !theirGoal || Math.hypot(goal.x - ownPose.x, goal.z - ownPose.z) <= Math.hypot(theirGoal.x - rivalNow.x, theirGoal.z - rivalNow.z);
      set(place.current, view.p !== 'go' || ms < 1500 ? '' : view.k === 'stunts' ? `${rival}: ${view.s[them].toLocaleString()}` : first ? '1st' : '2nd');
      place.current?.classList.toggle('dd-place--first', first);
      if (shout.current) {
        const words = view.p === 'go' && ms > 0 ? t.callout : '';
        shout.current.hidden = !words;
        if (words) set(shout.current, t.calloutScore && view.k === 'stunts' ? `${words} +${Math.round(t.calloutScore / 10) * 10}` : words);
      }
      if (big.current) {
        const words = view.p === 'load' ? 'Get ready…' : view.p !== 'go' ? '' : ms < 0 ? String(Math.ceil(-ms / 1000)) : ms < 900 ? 'GO!' : '';
        big.current.hidden = !words;
        set(big.current, words);
      }
      if (now - drawn > 60 && map.current) {
        drawn = now;
        const c = map.current.getContext('2d');
        if (c) drawMap(c, colourRef.current);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [rival]);

  return (
    <div className="dd-hud">
      <div className="dd-task"><b>{KINDS[kind].emoji} <span ref={count} /></b> <time ref={time} /></div>
      <span ref={place} className="dd-place" />
      <canvas ref={map} className="dd-map" width={MAP * 2} height={MAP * 2} role="img" aria-label="Map of the streets round your car" />
      <div className="dd-tank" role="img" aria-label="Turbo tank">
        <span className="dd-speed"><b ref={speed} /> km/h</span>
        <span className="dd-tank__bar"><i ref={bar} /></span>
        <span ref={cells} className="dd-tank__cells" />
      </div>
      <p ref={shout} className="dd-shout" hidden />
      <p ref={big} className="dd-big" hidden />
    </div>
  );
}
