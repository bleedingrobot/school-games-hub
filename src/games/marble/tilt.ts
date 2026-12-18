/**
 * Steering by tilting the device (iPads, tablets). Whatever attitude you hold when you turn it on becomes "level".
 * The push is read from `push.current` each frame, like the thumb stick's.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { tiltToPush } from './controls';

const STORE_KEY = 'marble-steer';
const WAIT_MS = 1500;
const DEAD_ZONE_DEG = 4;

export type TiltState = 'off' | 'starting' | 'on' | 'no-sensor' | 'denied';

export const savedSteer = (): 'tilt' | 'stick' | null => {
  try {
    const v = localStorage.getItem(STORE_KEY);
    return v === 'tilt' || v === 'stick' ? v : null;
  } catch {
    return null;
  }
};
const saveSteer = (v: 'tilt' | 'stick') => {
  try {
    localStorage.setItem(STORE_KEY, v);
  } catch { /* private mode: fine */ }
};

const screenAngle = (): number => {
  const a = typeof screen !== 'undefined' ? screen.orientation?.angle : undefined;
  if (typeof a === 'number') return a;
  const w = (window as unknown as { orientation?: number }).orientation;
  return typeof w === 'number' ? w : 0;
};

type PermissionedEvent = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

export function useTilt() {
  const push = useRef<[number, number] | null>(null);
  const [state, setState] = useState<TiltState>('off');
  const last = useRef<{ beta: number; gamma: number } | null>(null);
  const base = useRef<{ beta: number; gamma: number } | null>(null);
  const listener = useRef<((e: DeviceOrientationEvent) => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orientationHandler = useRef<(() => void) | null>(null);

  const detach = useCallback(() => {
    if (listener.current) window.removeEventListener('deviceorientation', listener.current);
    if (orientationHandler.current) window.removeEventListener('orientationchange', orientationHandler.current);
    if (timer.current) clearTimeout(timer.current);
    listener.current = orientationHandler.current = timer.current = null;
    push.current = null;
  }, []);

  /** Level = how the device is held right now. */
  const recentre = useCallback(() => {
    if (last.current) base.current = { ...last.current };
  }, []);

  const disable = useCallback(() => {
    detach();
    last.current = base.current = null;
    setState('off');
    saveSteer('stick');
  }, [detach]);

  /** Call from a tap: iOS only asks for permission from a tap. */
  const enable = useCallback(async () => {
    detach();
    last.current = base.current = null;
    setState('starting');
    const DOE = typeof DeviceOrientationEvent !== 'undefined' ? (DeviceOrientationEvent as PermissionedEvent) : undefined;
    if (!DOE) {
      setState('no-sensor');
      return;
    }
    if (typeof DOE.requestPermission === 'function') {
      try {
        if ((await DOE.requestPermission()) !== 'granted') {
          setState('denied');
          return;
        }
      } catch {
        setState('denied');
        return;
      }
    }
    const onEvent = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      last.current = { beta: e.beta, gamma: e.gamma };
      if (!base.current) {
        base.current = { beta: e.beta, gamma: e.gamma };
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        setState('on');
        saveSteer('tilt');
      }
      const b = base.current;
      push.current = tiltToPush(e.beta, e.gamma, b.beta, b.gamma, screenAngle(), DEAD_ZONE_DEG);
    };
    listener.current = onEvent;
    window.addEventListener('deviceorientation', onEvent);
    // Turning the device changes what "level" means: take the next reading as the new level.
    orientationHandler.current = () => {
      setTimeout(recentre, 300);
    };
    window.addEventListener('orientationchange', orientationHandler.current);
    timer.current = setTimeout(() => {
      if (!base.current) {
        detach();
        setState('no-sensor');
      }
    }, WAIT_MS);
  }, [detach, recentre]);

  useEffect(() => detach, [detach]);

  return { push, state, enable, disable, recentre };
}
