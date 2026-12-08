export interface PerfSnapshot {
  fps: number;
  avgFrameMs: number;
  onePercentLowFps: number;
  memoryUsedMb: number | null;
  memoryLimitMb: number | null;
  canvasWidth: number;
  canvasHeight: number;
  effectiveDpr: number;
  sampleCount: number;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

const WINDOW_SIZE = 30;

/**
 * Moniteur de performances zéro-allocation sur fenêtre glissante de 30 frames.
 * N'alloue aucun objet dans `recordFrame()` afin de ne jamais perturber le GC à 60/120 Hz.
 */
export class PerfMonitor {
  private readonly frameTimes = new Float64Array(WINDOW_SIZE);
  private readonly sortedScratch = new Float64Array(WINDOW_SIZE);
  private writeIndex = 0;
  private filledCount = 0;
  private lastTs = 0;
  private latestFrameMs = 16.67;
  private reportedWidth = 0;
  private reportedHeight = 0;
  private reportedDpr = 0;

  public setResolution(width: number, height: number, dpr: number): void {
    if (Number.isFinite(width) && width > 0) this.reportedWidth = Math.round(width);
    if (Number.isFinite(height) && height > 0) this.reportedHeight = Math.round(height);
    if (Number.isFinite(dpr) && dpr > 0) this.reportedDpr = Math.round(dpr * 100) / 100;
  }

  public recordFrame(timestampMs: number, explicitDeltaMs?: number): void {
    let dtMs: number;
    if (typeof explicitDeltaMs === 'number' && Number.isFinite(explicitDeltaMs) && explicitDeltaMs > 0) {
      dtMs = explicitDeltaMs;
    } else if (this.lastTs > 0) {
      dtMs = timestampMs - this.lastTs;
    } else {
      this.lastTs = timestampMs;
      return;
    }
    this.lastTs = timestampMs;

    // Ignorer les pauses d'onglet (> 1000 ms) pour ne pas fausser la moyenne
    if (dtMs <= 0.1 || dtMs > 1000) return;

    this.latestFrameMs = dtMs;
    this.frameTimes[this.writeIndex] = dtMs;
    this.writeIndex = (this.writeIndex + 1) % WINDOW_SIZE;
    if (this.filledCount < WINDOW_SIZE) {
      this.filledCount++;
    }
  }

  public reset(): void {
    this.writeIndex = 0;
    this.filledCount = 0;
    this.lastTs = 0;
  }

  public getSnapshot(canvasEl?: HTMLCanvasElement | null): PerfSnapshot {
    const count = this.filledCount;
    let sum = 0;
    let maxDt = this.latestFrameMs;
    for (let i = 0; i < count; i++) {
      const v = this.frameTimes[i];
      sum += v;
      this.sortedScratch[i] = v;
      if (v > maxDt) maxDt = v;
    }

    const avgMs = count > 0 ? sum / count : 16.67;
    const fps = avgMs > 0 ? Math.min(240, Math.round(1000 / avgMs)) : 60;

    // 1% low approximé via le pire percentile de la fenêtre de 30 frames
    let worstP95Ms = maxDt;
    if (count >= 6) {
      // Insertion sort en place sur <= 30 éléments (zéro allocation)
      for (let i = 1; i < count; i++) {
        const key = this.sortedScratch[i];
        let j = i - 1;
        while (j >= 0 && this.sortedScratch[j] > key) {
          this.sortedScratch[j + 1] = this.sortedScratch[j];
          j--;
        }
        this.sortedScratch[j + 1] = key;
      }
      const p95Idx = Math.min(count - 1, Math.floor(count * 0.95));
      worstP95Ms = this.sortedScratch[p95Idx];
    }
    const onePercentLowFps = worstP95Ms > 0 ? Math.min(fps, Math.round(1000 / worstP95Ms)) : fps;

    const perf = typeof performance !== 'undefined' ? (performance as PerformanceWithMemory) : null;
    const memoryUsedMb =
      perf && perf.memory ? Math.round((perf.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10 : null;
    const memoryLimitMb =
      perf && perf.memory ? Math.round(perf.memory.jsHeapSizeLimit / (1024 * 1024)) : null;

    const targetCanvas =
      canvasEl ?? (typeof document !== 'undefined' ? (document.getElementById('c') as HTMLCanvasElement | null) : null);
    const canvasWidth = targetCanvas && targetCanvas.width > 0 ? targetCanvas.width : this.reportedWidth;
    const canvasHeight = targetCanvas && targetCanvas.height > 0 ? targetCanvas.height : this.reportedHeight;
    const cssWidth = targetCanvas && targetCanvas.clientWidth > 0 ? targetCanvas.clientWidth : 1;
    const effectiveDpr =
      this.reportedDpr > 0
        ? this.reportedDpr
        : canvasWidth > 0
          ? Math.round((canvasWidth / cssWidth) * 100) / 100
          : window.devicePixelRatio || 1;

    return {
      fps,
      avgFrameMs: Math.round(avgMs * 10) / 10,
      onePercentLowFps,
      memoryUsedMb,
      memoryLimitMb,
      canvasWidth,
      canvasHeight,
      effectiveDpr,
      sampleCount: count,
    };
  }
}

export const sharedPerfMonitor = new PerfMonitor();

declare global {
  interface Window {
    __HEGEMONIE_PERF_MONITOR__?: PerfMonitor;
  }
}

if (typeof window !== 'undefined') {
  window.__HEGEMONIE_PERF_MONITOR__ = sharedPerfMonitor;
}
