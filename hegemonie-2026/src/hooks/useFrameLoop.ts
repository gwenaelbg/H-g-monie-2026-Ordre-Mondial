import { useEffect, useRef } from 'react';
import type { FpsCapOption } from '../game/engine/engineSettings';
import { sharedPerfMonitor } from '../game/engine/PerfMonitor';

export interface FrameLoopTick {
  now: number;
  deltaMs: number;
  deltaSec: number;
}

export interface UseFrameLoopOptions {
  /** Désactive temporairement la boucle sans démonter le composant */
  enabled?: boolean;
  /** Enregistre automatiquement chaque frame dans le PerfMonitor global */
  recordPerf?: boolean;
}

/**
 * Hook d'animation cadencé :
 * - Plafonne réellement les FPS à la cible demandée (30 / 60 / 120 / 0 = natif)
 * - Suspend proprement la boucle sur `visibilitychange` quand `pauseWhenHidden` est actif
 * - Zéro ré-enregistrement inutile grâce aux refs stables
 */
export function useFrameLoop(
  callback: (tick: FrameLoopTick) => void,
  fpsCap: FpsCapOption,
  pauseWhenHidden: boolean,
  options?: UseFrameLoopOptions
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const fpsCapRef = useRef<FpsCapOption>(fpsCap);
  fpsCapRef.current = fpsCap;

  const pauseHiddenRef = useRef(pauseWhenHidden);
  pauseHiddenRef.current = pauseWhenHidden;

  const recordPerfRef = useRef(Boolean(options?.recordPerf));
  recordPerfRef.current = Boolean(options?.recordPerf);

  const enabled = options?.enabled ?? true;

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let rafId = 0;
    let lastRenderTs = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      rafId = 0;

      if (pauseHiddenRef.current && typeof document !== 'undefined' && document.hidden) {
        lastRenderTs = 0;
        return;
      }

      const cap = fpsCapRef.current;
      if (cap > 0 && lastRenderTs > 0) {
        // Marge de 1.2 ms pour s'aligner proprement sur les cadences VSync (60/120 Hz)
        const minIntervalMs = 1000 / cap - 1.2;
        if (now - lastRenderTs < minIntervalMs) {
          rafId = requestAnimationFrame(tick);
          return;
        }
      }

      const rawDeltaMs = lastRenderTs > 0 ? now - lastRenderTs : 16.67;
      const clampedDeltaMs = Math.max(0.5, Math.min(100, rawDeltaMs));
      lastRenderTs = now;

      if (recordPerfRef.current) {
        sharedPerfMonitor.recordFrame(now, rawDeltaMs);
      }

      callbackRef.current({
        now,
        deltaMs: clampedDeltaMs,
        deltaSec: clampedDeltaMs / 1000,
      });

      if (!disposed) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const start = () => {
      if (disposed || rafId !== 0) return;
      if (pauseHiddenRef.current && typeof document !== 'undefined' && document.hidden) return;
      lastRenderTs = 0;
      rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastRenderTs = 0;
    };

    const handleVisibility = () => {
      if (typeof document === 'undefined') return;
      if (document.hidden && pauseHiddenRef.current) {
        stop();
      } else {
        start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    start();

    return () => {
      disposed = true;
      stop();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled]);
}
