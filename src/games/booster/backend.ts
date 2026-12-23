/** What Booster Draft's screens ask of the server: the shared `duo` calls (questions, save, games at home) and the class tables. */
import type { RoomLine } from '../../../shared/booster/server';
import type { DuoBackend } from '../../duo/backend';

export interface TableBackend {
  duo: DuoBackend;
  /** The class tables I may sit at, and how many are there now. */
  rooms(): Promise<{ rooms: RoomLine[]; teacher?: boolean }>;
  join(room: string, watch: boolean): Promise<{ url: string; name: string }>;
  /** The room's signed result of a game. */
  finish(end: string): Promise<{ counted: boolean }>;
}
