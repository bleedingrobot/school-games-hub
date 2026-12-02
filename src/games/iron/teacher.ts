import { CARS } from '../../../shared/iron/config';
import { coinsFor, MAX_QUEUED, PODIUM_POINTS, RACE_POINTS, RACES_A_DAY } from '../../../shared/iron/game';
import { WEAPONS } from '../../../shared/iron/items';
import { fetchIronEnabled } from '../../data/iron';
import { useOtherGameCells } from '../../data/otherGames';
import { useSetting } from '../../teacher/useSetting';

/** Iron Thunder on the teacher's Games table (docs/IRON-PLAN.md): the on/off switch. The server checks it on every request. */
export function useIronClassSwitch(classId: string) {
  return useSetting(() => fetchIronEnabled(classId), [classId]);
}

export const IRON_ABOUT = `A 3D combat kart racer in a scrapyard: students pick one of ${CARS.length} cars and race 7 computer cars over 3 laps, powersliding for flame boosts, drafting and grabbing nitro. Weapon crates on the road ask a maths question from the student's own focus, and the race pauses while they answer: right gives a weapon (a quick right answer gives three), wrong gives one oil slick and shows the right answer. ${WEAPONS.length} weapons, from oil slicks and homing missiles to a falling girder on the leader; the leader never gets the catch-up ones. Other modes: a Grand Prix of cups, Time Trial, Eliminator, Salvage Hunt (find 12 bolts; right answers add time), and three 3-minute arena games (Demolition Derby with 3 lives, Free-for-all scoring hits, and Red v Blue Flag Raid). Live races against classmates (a 4-digit code) ask 5 pit crew questions in the waiting room instead, so nobody waits mid-race. If the internet is slow the student gets a plain weapon and the answer is marked at the finish (at most ${MAX_QUEUED} a race). The server makes and marks every question and replays every race, so places and times can't be faked. ${RACES_A_DAY} races a day (Unlimited today lifts it). Coins: ${coinsFor(4)} a race, more for the podium, spent in the Garage on looks only (never speed). Points: ${RACE_POINTS} a race, ${PODIUM_POINTS} for a podium. Off hides it from students.`;

/** The Progress tab's "cups won" column: cup tiers won (Bronze, Silver, Gold in each of 4 cups, so 12). */
export const useIronCells = (classId: string) => useOtherGameCells(classId, 'iron', 12);
