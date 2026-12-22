import type { CarPose } from "./driving-state";

/** What the page tells the car, and hears back from it. One of each: there is one car to drive on a device. */
export const race = {
  /** The car may drive (false on the start line). */
  driving: false,
  /** Touch: the car keeps its foot down by itself. */
  auto: false,
  /** Turbo cells left, from the snack break: each fills the tank once more when it runs dry. */
  cells: 0,
  /** Which way the race goes from here: a car put back on the road faces it. */
  way: (): number | null => null,
  /** Points won (and tricks landed), for a Stunt Show. */
  stunt: (_points: number, _tricks: number) => {},
};

/** The other car, for its slipstream. */
export const remotePositions = new Map<string, CarPose>();
