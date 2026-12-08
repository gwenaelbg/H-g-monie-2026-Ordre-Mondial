import React, { useCallback, useEffect, useRef } from 'react';
import { useEngineSettings } from '../../game/engine/EngineSettingsContext';
import { sharedPerfMonitor } from '../../game/engine/PerfMonitor';
import { useFrameLoop } from '../../hooks/useFrameLoop';

/**
 * Mini HUD de performances discret en coin d'écran.
 * - Calcule FPS et temps d'image moyen sur 30 frames via `sharedPerfMonitor`
 * - Met à jour le DOM directement par `ref` toutes les 500 ms (ZÉRO re-render React à 60/120 Hz)
 */
export const PerfOverlay: React.FC = React.memo(() => {
  const { settings } = useEngineSettings();
  const visible = settings.system.showPerfOverlay;
  const fpsCap = settings.display.fpsCap;
  const pauseWhenHidden = settings.display.pauseWhenHidden;

  const fpsRef = useRef<HTMLSpanElement | null>(null);
  const msRef = useRef<HTMLSpanElement | null>(null);
  const memRef = useRef<HTMLSpanElement | null>(null);
  const resRef = useRef<HTMLSpanElement | null>(null);

  const onTick = useCallback(() => {
    // Le hook useFrameLoop alimente directement sharedPerfMonitor quand recordPerf = true
  }, []);

  useFrameLoop(onTick, fpsCap, pauseWhenHidden, {
    enabled: visible,
    recordPerf: true,
  });

  useEffect(() => {
    if (!visible) return;

    const flushToDom = () => {
      const snap = sharedPerfMonitor.getSnapshot();
      if (fpsRef.current) {
        fpsRef.current.textContent = `${snap.fps} FPS`;
        fpsRef.current.style.color =
          snap.fps >= 52 ? '#4ADE80' : snap.fps >= 32 ? '#FBBF24' : '#F87171';
      }
      if (msRef.current) {
        msRef.current.textContent = `${snap.avgFrameMs.toFixed(1)} ms`;
      }
      if (memRef.current) {
        if (snap.memoryUsedMb !== null) {
          memRef.current.textContent =
            snap.memoryLimitMb !== null
              ? `${snap.memoryUsedMb.toFixed(0)}/${snap.memoryLimitMb} Mo`
              : `${snap.memoryUsedMb.toFixed(0)} Mo`;
          memRef.current.parentElement?.removeAttribute('hidden');
        } else {
          memRef.current.parentElement?.setAttribute('hidden', 'true');
        }
      }
      if (resRef.current) {
        resRef.current.textContent =
          snap.canvasWidth > 0
            ? `${snap.canvasWidth}×${snap.canvasHeight} (${snap.effectiveDpr.toFixed(2)}×)`
            : `${window.innerWidth}×${window.innerHeight}`;
      }
    };

    flushToDom();
    const timer = window.setInterval(flushToDom, 500);
    return () => {
      window.clearInterval(timer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <aside
      aria-label="Moniteur de performances"
      className="fixed bottom-3 left-3 z-[95] pointer-events-none select-none rounded-lg border border-slate-700/70 bg-slate-950/88 px-3 py-1.5 text-[11px] font-mono tabular-nums text-slate-300 shadow-lg"
    >
      <div className="flex items-center gap-3 whitespace-nowrap">
        <span ref={fpsRef} className="font-semibold text-emerald-400">
          60 FPS
        </span>
        <span className="text-slate-600" aria-hidden="true">
          ·
        </span>
        <span ref={msRef} className="text-slate-200">
          16.7 ms
        </span>
        <span className="text-slate-600" aria-hidden="true">
          ·
        </span>
        <span ref={resRef} className="text-slate-400">
          —
        </span>
        <span hidden className="inline-flex items-center gap-3">
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span ref={memRef} className="text-slate-400">
            —
          </span>
        </span>
      </div>
    </aside>
  );
});
PerfOverlay.displayName = 'PerfOverlay';
