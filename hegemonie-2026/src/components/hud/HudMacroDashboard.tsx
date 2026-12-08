import React, { useEffect, useMemo, useRef, useState } from 'react';
import { engineBridge } from '../../game/runtime/engineLoader';
import type { MacroDashboardSnapshot, MacroDataPoint } from '../../types/game';

interface HudMacroDashboardProps {
  open: boolean;
  onClose: () => void;
}

type TimeRangeYears = 10 | 5 | 2;

interface SeriesVisibility {
  playerPib: boolean;
  worldPib: boolean;
  worldInflation: boolean;
  playerInflation: boolean;
}

interface Pt2D {
  x: number;
  y: number;
}

const MONTHS_FR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];

const fmtSigned = (v: number, suffix = ''): string => {
  const rounded = Math.round(v * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(1).replace('.', ',')}${suffix}`;
};

const fmtVal = (v: number, suffix = ''): string =>
  `${(Math.round(v * 10) / 10).toFixed(1).replace('.', ',')}${suffix}`;

/**
 * Pure Fritsch-Carlson monotone cubic Hermite spline (equivalent to d3.curveMonotoneX),
 * eliminating the ~70 kB vendor-d3 bundle with identical smooth curve geometry.
 */
function buildMonotoneSpline(pts: Pt2D[]): string {
  const n = pts.length;
  if (n === 0) return '';
  if (n === 1) return `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
  if (n === 2) {
    return `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}L${pts[1].x.toFixed(2)},${pts[1].y.toFixed(2)}`;
  }

  const dx = new Float64Array(n - 1);
  const slopes = new Float64Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    slopes[i] = dx[i] !== 0 ? (pts[i + 1].y - pts[i].y) / dx[i] : 0;
  }

  const m = new Float64Array(n);
  m[0] = slopes[0];
  m[n - 1] = slopes[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const s0 = slopes[i - 1];
    const s1 = slopes[i];
    if (s0 * s1 <= 0) {
      m[i] = 0;
    } else {
      const w1 = dx[i - 1] + 2 * dx[i];
      const w2 = 2 * dx[i - 1] + dx[i];
      m[i] = (w1 + w2) / (w1 / s0 + w2 / s1);
    }
  }

  let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    const cp1x = pts[i].x + h;
    const cp1y = pts[i].y + h * m[i];
    const cp2x = pts[i + 1].x - h;
    const cp2y = pts[i + 1].y - h * m[i + 1];
    d += `C${cp1x.toFixed(2)},${cp1y.toFixed(2)},${cp2x.toFixed(2)},${cp2y.toFixed(2)},${pts[i + 1].x.toFixed(2)},${pts[i + 1].y.toFixed(2)}`;
  }
  return d;
}

function buildMonotoneArea(pts: Pt2D[], baseY: number): string {
  if (pts.length < 2) return '';
  const lineD = buildMonotoneSpline(pts);
  const last = pts[pts.length - 1];
  const first = pts[0];
  return `${lineD}L${last.x.toFixed(2)},${baseY.toFixed(2)}L${first.x.toFixed(2)},${baseY.toFixed(2)}Z`;
}

function linearTicks(minVal: number, maxVal: number, count: number): number[] {
  const span = maxVal - minVal;
  if (span <= 0 || count <= 1) return [minVal];
  const rawStep = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const niceStep = (norm >= 5 ? 5 : norm >= 2 ? 2 : 1) * mag;
  const start = Math.ceil(minVal / niceStep) * niceStep;
  const out: number[] = [];
  for (let v = start; v <= maxVal + niceStep * 1e-6; v += niceStep) {
    out.push(Math.round(v * 1000) / 1000);
  }
  return out;
}

function nearestPointByTs(points: MacroDataPoint[], targetTs: number): MacroDataPoint {
  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (points[mid].ts < targetTs) lo = mid + 1;
    else hi = mid;
  }
  if (lo === 0) return points[0];
  const prev = points[lo - 1];
  const curr = points[lo];
  return Math.abs(targetTs - prev.ts) <= Math.abs(curr.ts - targetTs) ? prev : curr;
}

export const HudMacroDashboard: React.FC<HudMacroDashboardProps> = ({ open, onClose }) => {
  const [snapshot, setSnapshot] = useState<MacroDashboardSnapshot | null>(() =>
    engineBridge.getMacroDashboardData()
  );
  const [rangeYears, setRangeYears] = useState<TimeRangeYears>(10);
  const [visible, setVisible] = useState<SeriesVisibility>({
    playerPib: true,
    worldPib: true,
    worldInflation: true,
    playerInflation: false,
  });
  const [hovered, setHovered] = useState<{
    point: MacroDataPoint;
    x: number;
    xPct: number;
  } | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const chartBoxRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<SVGRectElement | null>(null);
  const pibPathRef = useRef<SVGPathElement | null>(null);
  const infPathRef = useRef<SVGPathElement | null>(null);
  const [chartWidth, setChartWidth] = useState<number>(640);

  // Subscribe to live simulation ticks only while panel is open (zero idle overhead)
  useEffect(() => {
    if (!open) return;
    const sync = () => {
      const next = engineBridge.getMacroDashboardData();
      if (next) setSnapshot(next);
    };
    sync();
    return engineBridge.subscribe(sync);
  }, [open]);

  // Close on Escape or outside click
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (evt: KeyboardEvent) => {
      if (evt.key === 'Escape') {
        evt.stopPropagation();
        onClose();
      }
    };
    const onPointerDown = (evt: PointerEvent) => {
      const target = evt.target as HTMLElement | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (target.closest('#btn-macro-hud') || target.closest('#btn-macro-mobile')) return;
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown, true);
    };
  }, [open, onClose]);

  // Observe container width for crisp responsive SVG rendering
  useEffect(() => {
    if (!open) return;
    const el = chartBoxRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w >= 240) setChartWidth(w);
    };
    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  const filteredPoints = useMemo<MacroDataPoint[]>(() => {
    if (!snapshot || !snapshot.points.length) return [];
    const last = snapshot.points[snapshot.points.length - 1];
    const cutoffTs = Date.UTC(last.year - rangeYears, last.month - 1, 1);
    const sliced = snapshot.points.filter((p) => p.ts >= cutoffTs);
    return sliced.length >= 2 ? sliced : snapshot.points;
  }, [snapshot, rangeYears]);

  // Pure TypeScript chart geometry (zero D3 dependency)
  const chart = useMemo(() => {
    const isNarrow = chartWidth < 460;
    const width = Math.max(280, chartWidth);
    const height = isNarrow ? 215 : 246;
    const margin = {
      top: 16,
      right: isNarrow ? 42 : 52,
      bottom: 30,
      left: isNarrow ? 38 : 46,
    };
    const innerW = Math.max(120, width - margin.left - margin.right);
    const innerH = Math.max(100, height - margin.top - margin.bottom);

    if (filteredPoints.length < 2) {
      return null;
    }

    const minTs = filteredPoints[0].ts;
    const maxTs = filteredPoints[filteredPoints.length - 1].ts;
    const tsSpan = Math.max(1, maxTs - minTs);
    const xOfTs = (ts: number) => ((ts - minTs) / tsSpan) * innerW;

    let minPibRaw = Infinity;
    let maxPibRaw = -Infinity;
    let maxInfRaw = 2.0;
    for (let i = 0; i < filteredPoints.length; i++) {
      const p = filteredPoints[i];
      if (visible.playerPib) {
        if (p.playerPib < minPibRaw) minPibRaw = p.playerPib;
        if (p.playerPib > maxPibRaw) maxPibRaw = p.playerPib;
      }
      if (visible.worldPib) {
        if (p.worldPib < minPibRaw) minPibRaw = p.worldPib;
        if (p.worldPib > maxPibRaw) maxPibRaw = p.worldPib;
      }
      if (visible.worldInflation && p.worldInflation > maxInfRaw) maxInfRaw = p.worldInflation;
      if (visible.playerInflation && p.playerInflation > maxInfRaw) maxInfRaw = p.playerInflation;
    }
    if (!Number.isFinite(minPibRaw)) minPibRaw = 20;
    if (!Number.isFinite(maxPibRaw)) maxPibRaw = 80;

    const yPibMin = Math.max(0, Math.floor((minPibRaw - 8) / 5) * 5);
    const yPibMax = Math.max(yPibMin + 15, Math.min(100, Math.ceil((maxPibRaw + 8) / 5) * 5));
    const yInfMax = Math.max(6, Math.ceil((maxInfRaw + 1.4) / 2) * 2);

    const yPibOf = (v: number) => innerH - ((v - yPibMin) / (yPibMax - yPibMin)) * innerH;
    const yInfOf = (v: number) => innerH - (v / yInfMax) * innerH;

    const playerPibPts: Pt2D[] = [];
    const worldPibPts: Pt2D[] = [];
    const worldInfPts: Pt2D[] = [];
    const playerInfPts: Pt2D[] = [];

    for (let i = 0; i < filteredPoints.length; i++) {
      const p = filteredPoints[i];
      const x = xOfTs(p.ts);
      if (visible.playerPib) playerPibPts.push({ x, y: yPibOf(p.playerPib) });
      if (visible.worldPib) worldPibPts.push({ x, y: yPibOf(p.worldPib) });
      if (visible.worldInflation) worldInfPts.push({ x, y: yInfOf(p.worldInflation) });
      if (visible.playerInflation) playerInfPts.push({ x, y: yInfOf(p.playerInflation) });
    }

    const xTickCount = isNarrow ? 5 : rangeYears === 10 ? 6 : 5;
    const xTicks: { x: number; label: string }[] = [];
    for (let i = 0; i < xTickCount; i++) {
      const frac = xTickCount > 1 ? i / (xTickCount - 1) : 0;
      const ts = minTs + frac * tsSpan;
      const dt = new Date(ts);
      const label =
        rangeYears <= 2
          ? `${MONTHS_FR[dt.getUTCMonth()]} ${String(dt.getUTCFullYear()).slice(-2)}`
          : String(dt.getUTCFullYear());
      xTicks.push({ x: frac * innerW, label });
    }

    const yPibTicks = linearTicks(yPibMin, yPibMax, 4).map((v) => ({
      v,
      y: yPibOf(v),
    }));
    const yInfTicks = linearTicks(0, yInfMax, 4).map((v) => ({
      v,
      y: yInfOf(v),
    }));

    const jan2026Ts = Date.UTC(2026, 0, 1);
    const x2026 = jan2026Ts > minTs && jan2026Ts <= maxTs ? xOfTs(jan2026Ts) : null;
    const targetInfY = yInfOf(2.0);
    const lastPt = filteredPoints[filteredPoints.length - 1];

    return {
      width,
      height,
      margin,
      innerW,
      innerH,
      minTs,
      maxTs,
      tsSpan,
      xOfTs,
      yPibOf,
      yInfOf,
      xTicks,
      yPibTicks,
      yInfTicks,
      x2026,
      targetInfY,
      lastPt,
      lastX: xOfTs(lastPt.ts),
      playerPibLine: visible.playerPib ? buildMonotoneSpline(playerPibPts) : '',
      playerPibArea: visible.playerPib ? buildMonotoneArea(playerPibPts, innerH) : '',
      worldPibLine: visible.worldPib ? buildMonotoneSpline(worldPibPts) : '',
      worldInfLine: visible.worldInflation ? buildMonotoneSpline(worldInfPts) : '',
      worldInfArea: visible.worldInflation ? buildMonotoneArea(worldInfPts, innerH) : '',
      playerInfLine: visible.playerInflation ? buildMonotoneSpline(playerInfPts) : '',
    };
  }, [filteredPoints, chartWidth, rangeYears, visible]);

  // Smooth native rAF stroke-reveal animation on range/open change
  useEffect(() => {
    if (!open || !chart) return;
    const rafIds: number[] = [];
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const animatePath = (node: SVGPathElement | null, duration: number) => {
      if (!node) return;
      const totalLen = node.getTotalLength();
      if (!totalLen || !Number.isFinite(totalLen)) return;
      node.style.strokeDasharray = `${totalLen} ${totalLen}`;
      node.style.strokeDashoffset = `${totalLen}`;
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        node.style.strokeDashoffset = (totalLen * (1 - easeOutCubic(p))).toFixed(2);
        if (p < 1) {
          rafIds.push(requestAnimationFrame(step));
        } else {
          node.style.strokeDasharray = '';
          node.style.strokeDashoffset = '';
        }
      };
      rafIds.push(requestAnimationFrame(step));
    };

    if (visible.playerPib) animatePath(pibPathRef.current, 380);
    if (visible.worldInflation) animatePath(infPathRef.current, 420);

    return () => {
      for (let i = 0; i < rafIds.length; i++) cancelAnimationFrame(rafIds[i]);
    };
  }, [open, rangeYears, chartWidth, visible.playerPib, visible.worldInflation, filteredPoints.length]);

  if (!open) return null;

  const latest = snapshot?.latest;
  const infGap = latest ? Math.round((latest.worldInflation - 2.0) * 10) / 10 : 0;

  const toggleSeries = (key: keyof SeriesVisibility) => {
    setVisible((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.playerPib && !next.worldPib && !next.worldInflation && !next.playerInflation) {
        return prev;
      }
      return next;
    });
  };

  const updateHoverFromClientX = (clientX: number) => {
    if (!chart || !overlayRef.current || filteredPoints.length < 2) return;
    const rect = overlayRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relX = ((clientX - rect.left) / rect.width) * chart.innerW;
    const clampedX = Math.max(0, Math.min(chart.innerW, relX));
    const hoveredTs = chart.minTs + (clampedX / chart.innerW) * chart.tsSpan;
    const pt = nearestPointByTs(filteredPoints, hoveredTs);
    const px = chart.xOfTs(pt.ts);
    setHovered({
      point: pt,
      x: px,
      xPct: Math.max(8, Math.min(92, ((chart.margin.left + px) / chart.width) * 100)),
    });
  };

  const handleMouseMove = (e: React.MouseEvent<SVGRectElement>) => {
    updateHoverFromClientX(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent<SVGRectElement>) => {
    if (e.touches.length !== 1) return;
    updateHoverFromClientX(e.touches[0].clientX);
  };

  return (
    <>
      <div
        className="macro-d3-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <section
        ref={panelRef}
        id="macro-d3-panel"
        className="macro-d3-panel glass"
        role="dialog"
        aria-modal="true"
        aria-label="Tableau de bord économique — PIB et inflation mondiale sur 10 ans"
      >
        <div className="macro-d3-header">
          <div className="macro-d3-title-wrap">
            <div className="macro-d3-title">
              <span>📊 Tableau de Bord Économique</span>
              <span className="macro-d3-badge">Macro · {rangeYears} ans</span>
            </div>
            <div className="macro-d3-sub">
              <span>{snapshot ? snapshot.countryName : 'Hégémonie 2026'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular">{snapshot ? snapshot.currentDateLabel : 'Janvier 2026'}</span>
              <span aria-hidden="true">·</span>
              <span>
                PIB &amp; Inflation Mondiale (
                {snapshot ? `${snapshot.currentYear - rangeYears}–${snapshot.currentYear}` : '2016–2026'})
              </span>
            </div>
          </div>

          <div className="macro-d3-controls">
            <div className="macro-d3-seg" role="group" aria-label="Période affichée">
              {([10, 5, 2] as TimeRangeYears[]).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  className={`macro-d3-seg-btn ${rangeYears === yr ? 'active' : ''}`}
                  onClick={() => setRangeYears(yr)}
                >
                  {yr} ans
                </button>
              ))}
            </div>
            {snapshot?.started && (
              <button
                type="button"
                className="macro-d3-link-btn"
                onClick={() => {
                  onClose();
                  engineBridge.getRuntime()?.openNationModal('economy');
                }}
                title="Ouvrir le panneau Économie, Marchés & Câbles complet"
              >
                Économie ↗
              </button>
            )}
            <button
              type="button"
              className="macro-d3-close-btn"
              onClick={onClose}
              aria-label="Fermer le panneau économique"
            >
              ✕
            </button>
          </div>
        </div>

        {snapshot && latest && (
          <div className="macro-d3-kpis">
            <div className="macro-d3-kpi">
              <span className="macro-d3-kpi-lbl">PIB National</span>
              <div className="macro-d3-kpi-row tabular">
                <strong className="text-sky-300">{fmtVal(latest.playerPib)}</strong>
                <span className={snapshot.delta10yPib >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {fmtSigned(snapshot.delta10yPib)} (10a)
                </span>
              </div>
            </div>

            <div className="macro-d3-kpi">
              <span className="macro-d3-kpi-lbl">PIB Mondial (249 États)</span>
              <div className="macro-d3-kpi-row tabular">
                <strong className="text-emerald-300">{fmtVal(latest.worldPib)}</strong>
                <span className={snapshot.delta10yWorldPib >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {fmtSigned(snapshot.delta10yWorldPib)} (10a)
                </span>
              </div>
            </div>

            <div className="macro-d3-kpi">
              <span className="macro-d3-kpi-lbl">Inflation Mondiale</span>
              <div className="macro-d3-kpi-row tabular">
                <strong className={latest.worldInflation >= 5 ? 'text-rose-400' : 'text-amber-300'}>
                  {fmtVal(latest.worldInflation, ' %')}
                </strong>
                <span className={infGap > 1.5 ? 'text-amber-300' : 'text-slate-300'}>
                  {fmtSigned(infGap, ' pt')} vs 2%
                </span>
              </div>
            </div>

            <div className="macro-d3-kpi">
              <span className="macro-d3-kpi-lbl">Conjoncture Globale</span>
              <div className="macro-d3-kpi-row tabular">
                <strong className="text-slate-100">🛢️ {snapshot.oilIndex}</strong>
                <span className={snapshot.energyCrisis ? 'text-rose-400' : 'text-slate-300'}>
                  {snapshot.energyCrisis
                    ? 'Crise énergie'
                    : `${snapshot.activeWarsCount} conflit${snapshot.activeWarsCount > 1 ? 's' : ''} · D${snapshot.defcon}`}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="macro-d3-legend" role="group" aria-label="Courbes affichées">
          <button
            type="button"
            className={`macro-d3-chip ${visible.playerPib ? 'on' : ''}`}
            onClick={() => toggleSeries('playerPib')}
          >
            <span className="macro-d3-dot" style={{ background: '#38BDF8' }} />
            <span>PIB National</span>
          </button>
          <button
            type="button"
            className={`macro-d3-chip ${visible.worldPib ? 'on' : ''}`}
            onClick={() => toggleSeries('worldPib')}
          >
            <span className="macro-d3-dot dashed" style={{ background: '#34D399' }} />
            <span>PIB Mondial</span>
          </button>
          <button
            type="button"
            className={`macro-d3-chip ${visible.worldInflation ? 'on' : ''}`}
            onClick={() => toggleSeries('worldInflation')}
          >
            <span className="macro-d3-dot" style={{ background: '#FF9F0A' }} />
            <span>Inflation Mondiale (%)</span>
          </button>
          <button
            type="button"
            className={`macro-d3-chip ${visible.playerInflation ? 'on' : ''}`}
            onClick={() => toggleSeries('playerInflation')}
          >
            <span className="macro-d3-dot dashed" style={{ background: '#C084FC' }} />
            <span>Inflation Nationale (%)</span>
          </button>
        </div>

        <div className="macro-d3-chart-wrap" ref={chartBoxRef}>
          {chart && (
            <svg
              className="macro-d3-svg"
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              width={chart.width}
              height={chart.height}
              role="img"
              aria-label="Graphique de l'évolution du PIB et de l'inflation mondiale sur 10 ans"
            >
              <defs>
                <linearGradient id="d3-macro-pib-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.32} />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="d3-macro-inf-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FF9F0A" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#FF9F0A" stopOpacity={0.01} />
                </linearGradient>
                <clipPath id="d3-macro-plot-clip">
                  <rect x={0} y={0} width={chart.innerW} height={chart.innerH} />
                </clipPath>
              </defs>

              <g transform={`translate(${chart.margin.left},${chart.margin.top})`}>
                {/* Horizontal grid */}
                <g className="macro-d3-grid">
                  {chart.yPibTicks.map((t) => (
                    <line key={`g-${t.v}`} x1={0} x2={chart.innerW} y1={t.y} y2={t.y} />
                  ))}
                </g>

                {/* Reference 2.0% inflation target line */}
                {chart.targetInfY >= 0 && chart.targetInfY <= chart.innerH && (
                  <>
                    <line
                      x1={0}
                      x2={chart.innerW}
                      y1={chart.targetInfY}
                      y2={chart.targetInfY}
                      stroke="rgba(255, 159, 10, 0.35)"
                      strokeDasharray="4,4"
                      strokeWidth={1}
                    />
                    <text
                      x={chart.innerW - 4}
                      y={Math.max(10, chart.targetInfY - 4)}
                      textAnchor="end"
                      fill="rgba(255, 200, 110, 0.72)"
                      fontSize="9.5px"
                      fontWeight={600}
                    >
                      Cible 2 %
                    </text>
                  </>
                )}

                {/* Vertical marker at Jan 2026 */}
                {chart.x2026 !== null && (
                  <>
                    <line
                      x1={chart.x2026}
                      x2={chart.x2026}
                      y1={0}
                      y2={chart.innerH}
                      stroke="rgba(148, 163, 184, 0.35)"
                      strokeDasharray="3,3"
                      strokeWidth={1}
                    />
                    <text
                      x={Math.min(chart.innerW - 28, Math.max(26, chart.x2026))}
                      y={10}
                      textAnchor="middle"
                      fill="rgba(191, 219, 254, 0.75)"
                      fontSize="9px"
                      fontWeight={700}
                    >
                      Mandat 2026
                    </text>
                  </>
                )}

                {/* X-axis */}
                <g className="macro-d3-axis macro-d3-axis-x" transform={`translate(0,${chart.innerH})`}>
                  <line x1={0} x2={chart.innerW} y1={0} y2={0} />
                  {chart.xTicks.map((t, idx) => (
                    <g key={`xt-${idx}`} transform={`translate(${t.x},0)`}>
                      <line y2={5} />
                      <text y={17} textAnchor="middle">
                        {t.label}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Left Y-axis (PIB) */}
                <g className="macro-d3-axis macro-d3-axis-left">
                  {chart.yPibTicks.map((t) => (
                    <g key={`yl-${t.v}`} transform={`translate(0,${t.y})`}>
                      <line x2={-4} />
                      <text x={-8} dy="0.32em" textAnchor="end">
                        {t.v}
                      </text>
                    </g>
                  ))}
                </g>
                <text x={2} y={-5} fill="#7DD3FC" fontSize="9.5px" fontWeight={700}>
                  PIB (ind.)
                </text>

                {/* Right Y-axis (Inflation %) */}
                <g className="macro-d3-axis macro-d3-axis-right" transform={`translate(${chart.innerW},0)`}>
                  {chart.yInfTicks.map((t) => (
                    <g key={`yr-${t.v}`} transform={`translate(0,${t.y})`}>
                      <line x2={4} />
                      <text x={8} dy="0.32em" textAnchor="start">
                        {t.v}%
                      </text>
                    </g>
                  ))}
                </g>
                <text
                  x={chart.innerW - 2}
                  y={-5}
                  textAnchor="end"
                  fill="#FDBA74"
                  fontSize="9.5px"
                  fontWeight={700}
                >
                  Inflation (%)
                </text>

                {/* Clipped data curves */}
                <g clipPath="url(#d3-macro-plot-clip)">
                  {visible.playerPib && (
                    <>
                      <path d={chart.playerPibArea} fill="url(#d3-macro-pib-grad)" />
                      <path
                        ref={pibPathRef}
                        d={chart.playerPibLine}
                        fill="none"
                        stroke="#38BDF8"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {visible.worldPib && (
                    <path
                      d={chart.worldPibLine}
                      fill="none"
                      stroke="#34D399"
                      strokeWidth={1.8}
                      strokeDasharray="5,3"
                      opacity={0.92}
                    />
                  )}
                  {visible.worldInflation && (
                    <>
                      <path d={chart.worldInfArea} fill="url(#d3-macro-inf-grad)" />
                      <path
                        ref={infPathRef}
                        d={chart.worldInfLine}
                        fill="none"
                        stroke="#FF9F0A"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {visible.playerInflation && (
                    <path
                      d={chart.playerInfLine}
                      fill="none"
                      stroke="#C084FC"
                      strokeWidth={1.8}
                      strokeDasharray="3,3"
                      opacity={0.92}
                    />
                  )}

                  {/* Latest live beacons */}
                  {visible.playerPib && (
                    <circle
                      cx={chart.lastX}
                      cy={chart.yPibOf(chart.lastPt.playerPib)}
                      r={4}
                      fill="#38BDF8"
                      stroke="#081122"
                      strokeWidth={1.5}
                    />
                  )}
                  {visible.worldInflation && (
                    <circle
                      cx={chart.lastX}
                      cy={chart.yInfOf(chart.lastPt.worldInflation)}
                      r={4}
                      fill="#FF9F0A"
                      stroke="#081122"
                      strokeWidth={1.5}
                    />
                  )}
                </g>

                {/* Interactive Crosshair */}
                {hovered && (
                  <g pointerEvents="none">
                    <line
                      x1={hovered.x}
                      x2={hovered.x}
                      y1={0}
                      y2={chart.innerH}
                      stroke="rgba(226, 232, 240, 0.45)"
                      strokeWidth={1}
                      strokeDasharray="3,3"
                    />
                    {visible.playerPib && (
                      <circle
                        cx={hovered.x}
                        cy={chart.yPibOf(hovered.point.playerPib)}
                        r={4.5}
                        fill="#38BDF8"
                        stroke="#070D19"
                        strokeWidth={1.5}
                      />
                    )}
                    {visible.worldPib && (
                      <circle
                        cx={hovered.x}
                        cy={chart.yPibOf(hovered.point.worldPib)}
                        r={3.8}
                        fill="#34D399"
                        stroke="#070D19"
                        strokeWidth={1.5}
                      />
                    )}
                    {visible.worldInflation && (
                      <circle
                        cx={hovered.x}
                        cy={chart.yInfOf(hovered.point.worldInflation)}
                        r={4.5}
                        fill="#FF9F0A"
                        stroke="#070D19"
                        strokeWidth={1.5}
                      />
                    )}
                    {visible.playerInflation && (
                      <circle
                        cx={hovered.x}
                        cy={chart.yInfOf(hovered.point.playerInflation)}
                        r={3.8}
                        fill="#C084FC"
                        stroke="#070D19"
                        strokeWidth={1.5}
                      />
                    )}
                  </g>
                )}

                {/* Pointer & touch capture surface */}
                <rect
                  ref={overlayRef}
                  width={chart.innerW}
                  height={chart.innerH}
                  fill="transparent"
                  style={{ cursor: 'crosshair', touchAction: 'none' }}
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => setHovered(null)}
                  onTouchStart={handleTouchMove}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={() => setHovered(null)}
                  onTouchCancel={() => setHovered(null)}
                />
              </g>
            </svg>
          )}

          {hovered && (
            <div
              className="macro-d3-tooltip"
              style={{
                left: `${hovered.xPct}%`,
                transform: hovered.xPct > 64 ? 'translateX(-104%)' : 'translateX(8px)',
              }}
            >
              <div className="macro-d3-tt-head">
                <strong>{hovered.point.label}</strong>
                <span className={`macro-d3-tt-tag ${hovered.point.simulated ? 'live' : 'hist'}`}>
                  {hovered.point.simulated ? 'Live' : 'Hist.'}
                </span>
              </div>
              {visible.playerPib && (
                <div className="macro-d3-tt-row">
                  <span className="text-sky-300">PIB National</span>
                  <strong className="tabular">{fmtVal(hovered.point.playerPib)}</strong>
                </div>
              )}
              {visible.worldPib && (
                <div className="macro-d3-tt-row">
                  <span className="text-emerald-300">PIB Mondial</span>
                  <strong className="tabular">{fmtVal(hovered.point.worldPib)}</strong>
                </div>
              )}
              {visible.worldInflation && (
                <div className="macro-d3-tt-row">
                  <span className="text-amber-300">Inflation Mondiale</span>
                  <strong className="tabular">{fmtVal(hovered.point.worldInflation, ' %')}</strong>
                </div>
              )}
              {visible.playerInflation && (
                <div className="macro-d3-tt-row">
                  <span className="text-purple-300">Inflation Nationale</span>
                  <strong className="tabular">{fmtVal(hovered.point.playerInflation, ' %')}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
