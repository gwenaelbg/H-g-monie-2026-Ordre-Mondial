import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as topojson from 'topojson-client';
import {
  detectPlayerCountryRef,
  formatDistanceByUnit,
  formatTemperatureByUnit,
  getEffectivePixelRatio,
  type PlayerCountryRef,
} from '../../game/engine/engineSettings';
import { useEngineSettings } from '../../game/engine/EngineSettingsContext';
import { createMenuGlobeExtras } from './menuGlobeExtras';

interface LiveEarthClock {
  timeStr: string;
  phaseLabel: string;
  solarElevDeg: number;
  surfaceTempC: number;
  solarDistKm: number;
  orbitalAltKm: number;
  solarLonLabel: string;
}

interface MenuEarthGlobe3DProps {
  onReady?: () => void;
}

// Major real-world metropolitan clusters [lon, lat, intensity 0.4..1.0, radiusPx]
const CITY_LIGHT_CLUSTERS: ReadonlyArray<[number, number, number, number]> = [
  // Europe & UK
  [2.35, 48.86, 1.0, 15], [-0.12, 51.51, 1.0, 15], [4.9, 52.37, 0.95, 13], [6.96, 50.94, 0.92, 12],
  [13.4, 52.52, 0.9, 12], [9.19, 45.46, 0.98, 14], [12.5, 41.9, 0.88, 11], [-3.7, 40.42, 0.92, 11],
  [2.17, 41.39, 0.88, 10], [-9.14, 38.72, 0.78, 9], [16.37, 48.21, 0.86, 10], [21.01, 52.23, 0.88, 11],
  [14.43, 50.08, 0.82, 9], [18.07, 59.33, 0.76, 8], [24.94, 60.17, 0.72, 7], [23.73, 37.98, 0.82, 9],
  [28.97, 41.01, 0.98, 12], [37.62, 55.75, 0.98, 14], [30.31, 59.93, 0.82, 9], [30.52, 50.45, 0.78, 9],
  [26.1, 44.43, 0.78, 8], [19.04, 47.5, 0.82, 9],
  // Middle East & Africa
  [31.24, 30.04, 1.0, 14], [31.5, 27.2, 0.88, 8], [32.6, 25.7, 0.8, 7], [35.2, 31.8, 0.95, 10],
  [46.68, 24.71, 0.92, 11], [55.27, 25.2, 1.0, 12], [51.53, 25.28, 0.88, 9], [44.37, 33.31, 0.82, 9],
  [51.39, 35.69, 0.94, 11], [-7.6, 33.57, 0.84, 9], [3.05, 36.75, 0.82, 9], [10.18, 36.8, 0.78, 8],
  [3.38, 6.52, 0.88, 10], [28.05, -26.2, 0.92, 11], [18.42, -33.92, 0.78, 8], [36.82, -1.29, 0.74, 8],
  // India & South/Central Asia
  [77.21, 28.61, 1.0, 17], [72.88, 19.08, 1.0, 14], [77.59, 12.97, 0.96, 13], [80.27, 13.08, 0.92, 11],
  [88.36, 22.57, 0.98, 13], [74.35, 31.52, 0.94, 12], [67.0, 24.86, 0.88, 10], [90.41, 23.81, 0.88, 10],
  [78.48, 17.38, 0.9, 10], [83.0, 25.32, 0.92, 11],
  // East & Southeast Asia
  [116.4, 39.9, 1.0, 17], [121.47, 31.23, 1.0, 18], [113.26, 23.13, 1.0, 16], [114.17, 22.32, 1.0, 12],
  [104.06, 30.67, 0.92, 12], [114.3, 30.59, 0.94, 12], [126.98, 37.57, 1.0, 13], [139.69, 35.69, 1.0, 16],
  [135.5, 34.69, 0.98, 13], [121.56, 25.03, 0.96, 11], [100.5, 13.75, 0.92, 11], [103.82, 1.35, 0.98, 10],
  [106.85, -6.21, 0.96, 12], [120.98, 14.6, 0.92, 11], [106.66, 10.78, 0.88, 10], [123.43, 41.8, 0.88, 11],
  // Oceania
  [151.21, -33.87, 0.92, 10], [144.96, -37.81, 0.88, 9], [153.02, -27.47, 0.78, 8], [174.76, -36.85, 0.74, 7],
  // North America
  [-74.01, 40.71, 1.0, 17], [-77.04, 38.91, 0.96, 14], [-71.06, 42.36, 0.94, 12], [-87.63, 41.88, 0.98, 14],
  [-79.38, 43.65, 0.92, 12], [-73.57, 45.5, 0.88, 10], [-80.19, 25.76, 0.92, 11], [-84.39, 33.75, 0.92, 12],
  [-95.37, 29.76, 0.96, 13], [-96.8, 32.78, 0.96, 13], [-118.24, 34.05, 1.0, 15], [-122.42, 37.77, 0.96, 12],
  [-122.33, 47.61, 0.88, 10], [-112.07, 33.45, 0.88, 10], [-104.99, 39.74, 0.82, 9], [-99.13, 19.43, 0.98, 13],
  // South America
  [-46.63, -23.55, 1.0, 14], [-43.17, -22.91, 0.92, 11], [-58.38, -34.6, 0.96, 12], [-70.65, -33.45, 0.88, 10],
  [-74.07, 4.71, 0.88, 10], [-77.04, -12.05, 0.82, 9], [-66.9, 10.48, 0.78, 8], [-38.52, -3.73, 0.78, 8],
];

// Illuminated metropolitan corridors on night side [lon1, lat1, lon2, lat2]
const URBAN_CORRIDORS: ReadonlyArray<[number, number, number, number]> = [
  [-71.1, 42.4, -77.0, 38.9],  // US BosWash
  [-87.6, 41.9, -79.4, 43.6],  // Great Lakes
  [-0.1, 51.5, 9.2, 45.5],     // European Blue Banana
  [31.2, 30.0, 32.6, 25.7],    // Nile River Ribbon
  [74.3, 31.5, 88.4, 22.6],    // Indo-Gangetic Plain
  [116.4, 39.9, 121.5, 31.2],  // Beijing - Shanghai
  [121.5, 31.2, 113.3, 23.1],  // East China Coast
  [139.7, 35.7, 135.5, 34.7],  // Tokyo - Osaka
];

// Subtle cyan maritime & strategic connection arcs [lon1, lat1, lon2, lat2]
const STRATEGIC_ARCS: ReadonlyArray<[number, number, number, number]> = [
  [-5.6, 35.9, 32.3, 31.2],   // Gibraltar -> Suez
  [32.3, 31.2, 43.4, 12.6],   // Red Sea
  [43.4, 12.6, 56.3, 26.5],   // Aden -> Hormuz
  [56.3, 26.5, 103.8, 1.3],   // Gulf -> Malacca
  [103.8, 1.3, 121.5, 31.2],  // Malacca -> Shanghai
  [121.5, 31.2, 139.7, 35.7], // Shanghai -> Tokyo
  [-0.1, 51.5, -74.0, 40.7],  // North Atlantic
  [-74.0, 40.7, -79.9, 9.1],  // US East -> Panama
  [-9.1, 38.7, -43.2, -22.9], // Europe -> South Atlantic
  [18.4, -33.9, 55.3, 25.2],  // Cape -> Gulf
];

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

const EARTH_RADIUS_KM = 6371;

function greatCircleDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = Math.PI / 180;
  const dLat = (lat2 - lat1) * toRad;
  const dLon = (lon2 - lon1) * toRad;
  const a =
    Math.sin(dLat * 0.5) * Math.sin(dLat * 0.5) +
    Math.cos(lat1 * toRad) *
      Math.cos(lat2 * toRad) *
      Math.sin(dLon * 0.5) *
      Math.sin(dLon * 0.5);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return EARTH_RADIUS_KM * c;
}

function computeSolarState(date: Date, refCountry: PlayerCountryRef, orbitalAltKm = 7750) {
  const utcHours =
    date.getUTCHours() +
    date.getUTCMinutes() / 60 +
    date.getUTCSeconds() / 3600;
  // Subsolar longitude: at 12:00 UTC sun is over 0°; moves west 15°/hour
  let subsolarLonDeg = (12 - utcHours) * 15;
  while (subsolarLonDeg > 180) subsolarLonDeg -= 360;
  while (subsolarLonDeg < -180) subsolarLonDeg += 360;

  // Seasonal solar declination (-23.44° to +23.44°)
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - startOfYear) / 86400000);
  const declinationDeg = -23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365);

  // True astronomical solar elevation angle at the player's real country coordinates
  const toRad = Math.PI / 180;
  const latR = refCountry.lat * toRad;
  const declR = declinationDeg * toRad;
  const hourAngleR = (refCountry.lon - subsolarLonDeg) * toRad;
  const sinElev = Math.max(
    -1,
    Math.min(1, Math.sin(latR) * Math.sin(declR) + Math.cos(latR) * Math.cos(declR) * Math.cos(hourAngleR))
  );
  const solarElevDeg = Math.round((Math.asin(sinElev) * 180) / Math.PI);

  // Determine exact astronomical sky phase at the player's country
  const localH = date.getHours();
  let phaseLabel: string;
  if (solarElevDeg >= 6) {
    phaseLabel = 'Jour';
  } else if (solarElevDeg >= -8) {
    phaseLabel = localH < 12 ? 'Aube' : 'Crépuscule';
  } else {
    phaseLabel = 'Nuit';
  }

  const solarDistKm = greatCircleDistanceKm(
    refCountry.lat,
    refCountry.lon,
    declinationDeg,
    subsolarLonDeg
  );

  // Realistic climatological surface temperature estimate (°C) at playerCountry coordinates
  const absLatRad = Math.abs(refCountry.lat) * toRad;
  const meanAnnualC = 27.5 - 30.0 * Math.pow(Math.sin(absLatRad), 1.8);
  const hemiSign = refCountry.lat >= 0 ? 1 : -1;
  const seasonAmp = Math.min(1, Math.abs(refCountry.lat) / 50) * 9.5;
  const seasonalC = hemiSign * seasonAmp * Math.cos((2 * Math.PI * (dayOfYear - 202)) / 365);
  const diurnalC = Math.cos((refCountry.lon - subsolarLonDeg - 30) * toRad) * 4.5;
  const surfaceTempC = Math.round(meanAnnualC + seasonalC + diurnalC);

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStr = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const lonAbs = Math.abs(Math.round(subsolarLonDeg));
  const solarLonLabel = `${lonAbs}°${subsolarLonDeg >= 0 ? 'E' : 'O'}`;

  return {
    utcHours,
    subsolarLonDeg,
    declinationDeg,
    solarElevDeg,
    clock: {
      timeStr,
      phaseLabel,
      solarElevDeg,
      surfaceTempC,
      solarDistKm,
      orbitalAltKm,
      solarLonLabel,
    },
  };
}

function lonLatToCanvas(lon: number, lat: number, w: number, h: number): [number, number] {
  const x = ((lon + 180) / 360) * w;
  const y = ((90 - lat) / 180) * h;
  return [x, y];
}

function drawGeoRing(
  ctx: CanvasRenderingContext2D,
  ring: ReadonlyArray<ReadonlyArray<number>>,
  w: number,
  h: number
) {
  if (!ring || ring.length < 2) return;
  let prevLon = ring[0][0];
  const [x0, y0] = lonLatToCanvas(prevLon, ring[0][1], w, h);
  ctx.moveTo(x0, y0);
  for (let i = 1; i < ring.length; i++) {
    const lon = ring[i][0];
    const lat = ring[i][1];
    const [x, y] = lonLatToCanvas(lon, lat, w, h);
    if (Math.abs(lon - prevLon) > 180) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
    prevLon = lon;
  }
}

function createSunCoronaTexture(): THREE.CanvasTexture {
  const sz = 256;
  const cv = document.createElement('canvas');
  cv.width = sz;
  cv.height = sz;
  const ctx = cv.getContext('2d')!;
  const half = sz * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 250, 235, 1.0)');
  grad.addColorStop(0.08, 'rgba(255, 234, 188, 0.92)');
  grad.addColorStop(0.22, 'rgba(255, 188, 108, 0.42)');
  grad.addColorStop(0.52, 'rgba(92, 168, 255, 0.14)');
  grad.addColorStop(1.0, 'rgba(12, 42, 96, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, sz, sz);

  // Subtle horizontal anamorphic orbital flare streak
  ctx.save();
  ctx.translate(half, half);
  ctx.scale(1.0, 0.08);
  const streak = ctx.createRadialGradient(0, 0, 2, 0, 0, half);
  streak.addColorStop(0.0, 'rgba(255, 240, 210, 0.75)');
  streak.addColorStop(0.45, 'rgba(148, 210, 255, 0.25)');
  streak.addColorStop(1.0, 'rgba(148, 210, 255, 0.0)');
  ctx.fillStyle = streak;
  ctx.beginPath();
  ctx.arc(0, 0, half, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createNebulaBackdropTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#02050d';
  ctx.fillRect(0, 0, W, H);

  // Subtle deep-space cosmic dust & midnight-blue Milky Way ribbon
  const ribbons: ReadonlyArray<[number, number, number, number, string]> = [
    [W * 0.22, H * 0.34, 340, 140, 'rgba(26, 68, 132, 0.16)'],
    [W * 0.68, H * 0.56, 390, 150, 'rgba(18, 84, 128, 0.14)'],
    [W * 0.50, H * 0.24, 300, 110, 'rgba(42, 54, 122, 0.13)'],
    [W * 0.84, H * 0.28, 250, 120, 'rgba(56, 112, 168, 0.10)'],
    [W * 0.12, H * 0.70, 280, 110, 'rgba(30, 56, 110, 0.11)'],
  ];
  for (const [cx, cy, rx, ry, col] of ribbons) {
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rx);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(2, 5, 13, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildEarthTextures(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geoFeatureCollection: any,
  highRes: boolean
): {
  dayTex: THREE.CanvasTexture;
  nightTex: THREE.CanvasTexture;
  cloudTex: THREE.CanvasTexture;
  specTex: THREE.CanvasTexture;
} {
  // Cap procedural textures at 2048x1024 (high) / 1024x512 (mobile/low) to cut VRAM & main-thread build cost by >55%
  const W = highRes ? 2048 : 1024;
  const H = highRes ? 1024 : 512;
  const scaleK = W / 2048;

  // 1. Daytime Albedo Canvas
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = W;
  dayCanvas.height = H;
  const dctx = dayCanvas.getContext('2d')!;

  const oceanGrad = dctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0.0, '#071730');
  oceanGrad.addColorStop(0.14, '#092247');
  oceanGrad.addColorStop(0.35, '#0b2c5c');
  oceanGrad.addColorStop(0.5, '#0c3368');
  oceanGrad.addColorStop(0.68, '#0b2b59');
  oceanGrad.addColorStop(0.86, '#092042');
  oceanGrad.addColorStop(1.0, '#07142b');
  dctx.fillStyle = oceanGrad;
  dctx.fillRect(0, 0, W, H);

  // Subtle deep oceanic bathymetry variations
  for (let i = 0; i < 24; i++) {
    const cx = ((i * 521) % W);
    const cy = H * 0.14 + ((i * 277) % (H * 0.72));
    const r = (105 + (i % 5) * 62) * scaleK;
    const g = dctx.createRadialGradient(cx, cy, 8 * scaleK, cx, cy, r);
    g.addColorStop(0, i % 2 === 0 ? 'rgba(34, 134, 212, 0.13)' : 'rgba(5, 16, 36, 0.22)');
    g.addColorStop(1, 'rgba(11, 45, 89, 0)');
    dctx.fillStyle = g;
    dctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // 2. Specular (ocean mask: bright = water, dark = land)
  const specCanvas = document.createElement('canvas');
  specCanvas.width = W;
  specCanvas.height = H;
  const sctx = specCanvas.getContext('2d')!;
  sctx.fillStyle = '#e2edff';
  sctx.fillRect(0, 0, W, H);

  // 3. Nighttime City Lights Canvas
  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = W;
  nightCanvas.height = H;
  const nctx = nightCanvas.getContext('2d')!;
  nctx.fillStyle = '#020612';
  nctx.fillRect(0, 0, W, H);

  const features = Array.isArray(geoFeatureCollection?.features)
    ? geoFeatureCollection.features
    : [];

  const traceAllLand = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    for (let f = 0; f < features.length; f++) {
      const geom = features[f]?.geometry;
      if (!geom) continue;
      if (geom.type === 'Polygon') {
        for (const ring of geom.coordinates) drawGeoRing(ctx, ring, W, H);
      } else if (geom.type === 'MultiPolygon') {
        for (const poly of geom.coordinates) {
          for (const ring of poly) drawGeoRing(ctx, ring, W, H);
        }
      }
    }
  };

  // Turquoise coastal continental shelves around landmasses
  dctx.save();
  traceAllLand(dctx);
  dctx.lineJoin = 'round';
  dctx.lineCap = 'round';
  dctx.lineWidth = 14 * scaleK;
  dctx.strokeStyle = 'rgba(24, 146, 198, 0.14)';
  dctx.stroke();
  dctx.lineWidth = 6 * scaleK;
  dctx.strokeStyle = 'rgba(56, 189, 232, 0.20)';
  dctx.stroke();
  dctx.restore();

  // Latitude-aware continent fill gradient for natural biomes
  const landGrad = dctx.createLinearGradient(0, 0, 0, H);
  landGrad.addColorStop(0.0, '#d2e0ee');   // High Arctic snow/ice
  landGrad.addColorStop(0.10, '#5a786b');  // Boreal taiga
  landGrad.addColorStop(0.22, '#2c5c46');  // Northern temperate forest
  landGrad.addColorStop(0.35, '#76704c');  // Subtropical / arid belt
  landGrad.addColorStop(0.49, '#1f5339');  // Equatorial rainforest
  landGrad.addColorStop(0.64, '#606646');  // Southern savanna / arid
  landGrad.addColorStop(0.81, '#3b5b52');  // Southern temperate
  landGrad.addColorStop(0.90, '#d0deec');  // Antarctic ice
  landGrad.addColorStop(1.0, '#e2ebf5');

  dctx.save();
  traceAllLand(dctx);
  dctx.fillStyle = landGrad;
  dctx.fill();
  dctx.lineWidth = 1.25 * scaleK;
  dctx.strokeStyle = 'rgba(148, 214, 255, 0.36)';
  dctx.stroke();
  dctx.restore();

  // Rich regional biomes: deserts, lush rainforests, alpine snow ranges (clipped strictly to land)
  dctx.save();
  traceAllLand(dctx);
  dctx.clip();
  const biomePatches: ReadonlyArray<[number, number, number, number, string]> = [
    // Deserts (warm ochre & sand)
    [14, 23, 225, 92, 'rgba(182, 146, 94, 0.56)'],     // Sahara
    [45, 23, 108, 66, 'rgba(188, 152, 98, 0.54)'],     // Arabia
    [72, 41, 148, 60, 'rgba(162, 140, 98, 0.42)'],     // Central Asia / Gobi
    [134, -25, 120, 66, 'rgba(176, 118, 76, 0.52)'],   // Australian Outback
    [-110, 34, 96, 60, 'rgba(158, 130, 88, 0.40)'],    // US Southwest
    [18, -23, 56, 48, 'rgba(164, 134, 88, 0.38)'],     // Kalahari
    // Lush rainforest basins
    [-62, -5, 145, 86, 'rgba(22, 96, 54, 0.52)'],      // Amazon
    [22, 0, 96, 66, 'rgba(20, 92, 52, 0.50)'],         // Congo Basin
    [110, 2, 130, 74, 'rgba(24, 98, 58, 0.44)'],       // SE Asia & Maritime Continent
    // Alpine snow & polar highlights
    [86, 32, 106, 42, 'rgba(218, 228, 238, 0.44)'],    // Himalayas & Tibetan Plateau
    [-42, 72, 96, 52, 'rgba(226, 238, 248, 0.62)'],    // Greenland ice sheet
    [-70, -24, 34, 135, 'rgba(196, 206, 218, 0.34)'],  // Andes spine
    [-112, 46, 48, 92, 'rgba(182, 194, 206, 0.28)'],   // Rockies
  ];
  for (const [lon, lat, rxBase, ryBase, col] of biomePatches) {
    const [cx, cy] = lonLatToCanvas(lon, lat, W, H);
    const rx = rxBase * scaleK;
    const ry = ryBase * scaleK;
    const g = dctx.createRadialGradient(cx, cy, 4 * scaleK, cx, cy, rx);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    dctx.save();
    dctx.translate(cx, cy);
    dctx.scale(1, ry / rx);
    dctx.fillStyle = g;
    dctx.beginPath();
    dctx.arc(0, 0, rx, 0, Math.PI * 2);
    dctx.fill();
    dctx.restore();
  }
  dctx.restore();

  // Subtle cartographic graticule lines on day map
  dctx.strokeStyle = 'rgba(125, 211, 252, 0.065)';
  dctx.lineWidth = 0.85 * scaleK;
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * W;
    dctx.beginPath();
    dctx.moveTo(x, 0);
    dctx.lineTo(x, H);
    dctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * H;
    dctx.beginPath();
    dctx.moveTo(0, y);
    dctx.lineTo(W, y);
    dctx.stroke();
  }

  // Paint land matte on Specular mask
  sctx.save();
  traceAllLand(sctx);
  sctx.fillStyle = '#141414';
  sctx.fill();
  sctx.restore();

  // Paint dark landmass silhouettes + coastlines on Night texture
  nctx.save();
  traceAllLand(nctx);
  nctx.fillStyle = '#060f22';
  nctx.fill();
  nctx.lineWidth = 1.15 * scaleK;
  nctx.strokeStyle = 'rgba(72, 168, 245, 0.30)';
  nctx.stroke();
  nctx.restore();

  // Subtle cyan maritime corridors on night side
  nctx.save();
  nctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
  nctx.lineWidth = 1.35 * scaleK;
  for (const [lon1, lat1, lon2, lat2] of STRATEGIC_ARCS) {
    const [x1, y1] = lonLatToCanvas(lon1, lat1, W, H);
    const [x2, y2] = lonLatToCanvas(lon2, lat2, W, H);
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5 - Math.abs(x2 - x1) * 0.08;
    nctx.beginPath();
    nctx.moveTo(x1, y1);
    nctx.quadraticCurveTo(mx, my, x2, y2);
    nctx.stroke();
  }
  nctx.restore();

  // Clip city light glows + metropolitan highway ribbons strictly onto land
  nctx.save();
  traceAllLand(nctx);
  nctx.clip();

  // Golden metropolitan light corridors
  nctx.strokeStyle = 'rgba(255, 198, 108, 0.32)';
  nctx.lineWidth = 3.2 * scaleK;
  nctx.lineCap = 'round';
  for (const [lon1, lat1, lon2, lat2] of URBAN_CORRIDORS) {
    const [x1, y1] = lonLatToCanvas(lon1, lat1, W, H);
    const [x2, y2] = lonLatToCanvas(lon2, lat2, W, H);
    nctx.beginPath();
    nctx.moveTo(x1, y1);
    nctx.lineTo(x2, y2);
    nctx.stroke();
  }

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const [lon, lat, intensity, radiusBase] of CITY_LIGHT_CLUSTERS) {
    const [cx, cy] = lonLatToCanvas(lon, lat, W, H);
    const radius = radiusBase * scaleK;
    const glow = nctx.createRadialGradient(cx, cy, 0.5 * scaleK, cx, cy, radius * 2.25);
    glow.addColorStop(0, `rgba(255, 246, 205, ${Math.min(1, 1.05 * intensity)})`);
    glow.addColorStop(0.24, `rgba(255, 194, 92, ${0.68 * intensity})`);
    glow.addColorStop(0.62, `rgba(245, 130, 42, ${0.24 * intensity})`);
    glow.addColorStop(1, 'rgba(245, 130, 42, 0)');
    nctx.fillStyle = glow;
    nctx.fillRect(cx - radius * 2.35, cy - radius * 2.35, radius * 4.7, radius * 4.7);

    // Crisp individual urban pinpoint speckles around metro area
    const speckCount = Math.round(18 + radiusBase * 2.1);
    for (let s = 0; s < speckCount; s++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 0.72) * radius * 1.95;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist * 0.78;
      const sz = (0.8 + rand() * 1.45) * scaleK;
      nctx.fillStyle =
        rand() > 0.30
          ? `rgba(255, 234, 170, ${(0.5 + rand() * 0.5) * intensity})`
          : `rgba(255, 178, 86, ${(0.38 + rand() * 0.45) * intensity})`;
      nctx.fillRect(sx, sy, sz, sz);
    }
  }
  nctx.restore();

  // 4. High-detail swirling atmospheric cloud layer (trade-wind bands + cyclonic eddies)
  const cw = highRes ? 1024 : 512;
  const ch = highRes ? 512 : 256;
  const cScale = cw / 1024;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cw;
  cloudCanvas.height = ch;
  const cctx = cloudCanvas.getContext('2d')!;
  cctx.clearRect(0, 0, cw, ch);

  let cSeed = 4242;
  const cRand = () => {
    cSeed = (cSeed * 48271) % 2147483647;
    return (cSeed - 1) / 2147483646;
  };

  // Trade-wind cloud streaks (wrapped seamlessly across the left/right edges)
  for (let i = 0; i < 210; i++) {
    const cx = cRand() * cw;
    const bandBias = cRand();
    const cy =
      bandBias < 0.25
        ? ch * (0.45 + (cRand() - 0.5) * 0.14) // ITCZ equatorial belt
        : bandBias < 0.62
          ? ch * (0.20 + cRand() * 0.20)       // Northern mid-latitude storm track
          : ch * (0.62 + cRand() * 0.22);      // Southern roaring forties
    const rx = (28 + cRand() * 88) * cScale;
    const ry = (5 + cRand() * 15) * cScale;
    const tilt = (cRand() - 0.5) * 0.28;
    const alpha = 0.045 + cRand() * 0.095;

    for (const wrapOff of [0, -cw, cw]) {
      const drawX = cx + wrapOff;
      if (drawX + rx < 0 || drawX - rx > cw) continue;
      const g = cctx.createRadialGradient(0, 0, 2 * cScale, 0, 0, rx);
      g.addColorStop(0, `rgba(235, 245, 255, ${alpha})`);
      g.addColorStop(0.55, `rgba(214, 234, 255, ${alpha * 0.45})`);
      g.addColorStop(1, 'rgba(214, 234, 255, 0)');
      cctx.save();
      cctx.translate(drawX, cy);
      cctx.rotate(tilt);
      cctx.scale(1, ry / rx);
      cctx.fillStyle = g;
      cctx.beginPath();
      cctx.arc(0, 0, rx, 0, Math.PI * 2);
      cctx.fill();
      cctx.restore();
    }
  }

  // Subtle swirling mid-latitude cyclone vortices
  const cyclones: ReadonlyArray<[number, number, number]> = [
    [0.24, 0.26, 48],
    [0.64, 0.28, 42],
    [0.82, 0.72, 52],
    [0.42, 0.70, 44],
  ];
  for (const [ux, uy, rBase] of cyclones) {
    const cx = ux * cw;
    const cy = uy * ch;
    for (let arm = 0; arm < 2; arm++) {
      for (let step = 0; step < 26; step++) {
        const t = step / 25;
        const ang = arm * Math.PI + t * Math.PI * 2.4;
        const dist = t * rBase * cScale;
        const px = cx + Math.cos(ang) * dist * 1.45;
        const py = cy + Math.sin(ang) * dist * 0.85;
        const pr = (7 + (1 - t) * 14) * cScale;
        const a = 0.075 * (1 - t * 0.65);
        const g = cctx.createRadialGradient(px, py, 1, px, py, pr);
        g.addColorStop(0, `rgba(240, 248, 255, ${a})`);
        g.addColorStop(1, 'rgba(240, 248, 255, 0)');
        cctx.fillStyle = g;
        cctx.beginPath();
        cctx.arc(px, py, pr, 0, Math.PI * 2);
        cctx.fill();
      }
    }
  }

  const configureTex = (cv: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = highRes ? 12 : 4;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    dayTex: configureTex(dayCanvas, true),
    nightTex: configureTex(nightCanvas, true),
    cloudTex: configureTex(cloudCanvas, true),
    specTex: configureTex(specCanvas, false),
  };
}

const EARTH_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const EARTH_FRAGMENT_SHADER = `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uSpecMap;
  uniform sampler2D uCloudMap;
  uniform float uCloudOffsetU;
  uniform vec3 uSunDir;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  // Lightweight procedural terrain relief hash for micro-shading continents
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vWorldPos);

    float ndotl = dot(N, L);
    float dayFactor = smoothstep(-0.16, 0.24, ndotl);
    float twilight = exp(-pow((ndotl - 0.005) * 6.8, 2.0));

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float oceanMask = texture2D(uSpecMap, vUv).r;
    float landMask = 1.0 - oceanMask;

    // Subtle procedural topographic relief on land so continents feel richly textured
    float relief = vnoise(vUv * vec2(180.0, 90.0)) * 0.65 + vnoise(vUv * vec2(420.0, 210.0)) * 0.35;
    float reliefShade = mix(1.0, 0.86 + relief * 0.28, landMask);

    // Subtle moving cloud shadows cast onto sunlit surface
    vec2 cloudUv = vec2(fract(vUv.x + uCloudOffsetU), vUv.y);
    float cloudDensity = texture2D(uCloudMap, cloudUv).a;
    float cloudShadow = 1.0 - cloudDensity * 0.42 * smoothstep(-0.05, 0.35, ndotl);

    // Diffuse sunlight + subtle atmospheric bounce
    float diffuse = (max(ndotl, 0.0) * 1.24 + 0.09) * reliefShade * cloudShadow;
    vec3 litDay = dayColor * diffuse;

    // Crisp sunlight specular glint over oceans
    vec3 H = normalize(L + V);
    float specWide = pow(max(dot(N, H), 0.0), 22.0) * oceanMask * smoothstep(0.0, 0.28, ndotl);
    float specSharp = pow(max(dot(N, H), 0.0), 72.0) * oceanMask * smoothstep(0.0, 0.25, ndotl);
    litDay += vec3(0.45, 0.74, 1.0) * specWide * 0.22 + vec3(0.95, 0.92, 0.85) * specSharp * 0.42;

    // Warm golden-amber sunset/sunrise band along the real-time terminator
    vec3 twilightTint = vec3(1.0, 0.48, 0.16) * twilight * (0.28 + oceanMask * 0.10);

    // Deep night hemisphere with bright golden city lights & coastlines
    vec3 litNight = nightColor * (1.42 - dayFactor * 0.95);

    // Rayleigh atmospheric blue limb scatter on the horizon
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float limbSun = smoothstep(-0.32, 0.58, ndotl);
    vec3 rimDay = mix(vec3(0.24, 0.66, 1.0), vec3(0.98, 0.66, 0.34), twilight * 0.55);
    vec3 rimColor = mix(vec3(0.07, 0.20, 0.48), rimDay, limbSun) * fresnel * 0.92;

    vec3 finalColor = mix(litNight, litDay, dayFactor) + twilightTint + rimColor;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const ATMO_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_FRAGMENT_SHADER = `
  uniform vec3 uSunDir;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uSunDir);
    float rim = pow(clamp(0.72 - dot(N, V), 0.0, 1.0), 3.1);
    float ndotl = dot(N, L);
    float sunFacing = smoothstep(-0.38, 0.65, ndotl);
    float terminator = exp(-pow((ndotl - 0.02) * 5.2, 2.0));
    vec3 baseCol = mix(vec3(0.08, 0.24, 0.62), vec3(0.32, 0.76, 1.0), sunFacing);
    vec3 col = mix(baseCol, vec3(1.0, 0.58, 0.24), terminator * 0.42);
    gl_FragColor = vec4(col, rim * (0.38 + sunFacing * 0.62));
  }
`;

const STAR_VERTEX_SHADER = `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    float twinkle = 0.72 + 0.28 * sin(uTime * 1.4 + aPhase);
    vAlpha = twinkle;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio * (26.0 / max(1.0, -mvPos.z));
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(vColor, core * core * vAlpha * 0.92);
  }
`;

export const MenuEarthGlobe3D: React.FC<MenuEarthGlobe3DProps> = React.memo(({ onReady }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const orbitalAltKmRef = useRef<number>(7750);
  const playerCountry = useMemo(() => detectPlayerCountryRef(), []);
  const { settings } = useEngineSettings();
  const unitSystem = settings.display.unitSystem;
  const temperatureUnit = settings.display.temperatureUnit;
  const fpsCapRef = useRef(settings.display.fpsCap);
  const resScaleRef = useRef(settings.display.resolutionScale);
  const animEnabledRef = useRef<boolean>(settings.graphics.mapAnimations !== 'off');
  const applyDprRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    fpsCapRef.current = settings.display.fpsCap;
    resScaleRef.current = settings.display.resolutionScale;
    animEnabledRef.current = settings.graphics.mapAnimations !== 'off';
    applyDprRef.current?.();
  }, [settings.display.fpsCap, settings.display.resolutionScale, settings.graphics.mapAnimations]);

  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState<LiveEarthClock>(() =>
    computeSolarState(new Date(), playerCountry, orbitalAltKmRef.current).clock
  );

  useEffect(() => {
    const refresh = () => {
      setClock(computeSolarState(new Date(), playerCountry, orbitalAltKmRef.current).clock);
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => window.clearInterval(timer);
  }, [playerCountry]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container || typeof window === 'undefined') return;

    let cancelled = false;
    let rafId = 0;
    let softTimerId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const disposables: Array<{ dispose: () => void }> = [];
    const isSoftwareGl = detectSoftwareWebGL();

    const isMenuVisible = () => {
      if (document.hidden) return false;
      const menuEl = document.getElementById('main-menu');
      return Boolean(menuEl && !menuEl.classList.contains('hidden'));
    };

    const isReducedMotion = () =>
      Boolean(
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
          document.body.classList.contains('reduced-motion') ||
          document.body.classList.contains('gfx-reduced-motion')
      );

    async function init() {
      let geoData: unknown = null;
      try {
        const res = await fetch('/atlas/countries-110m.json');
        if (res.ok) {
          const topo = await res.json();
          const objKey = topo.objects?.countries ? 'countries' : Object.keys(topo.objects || {})[0];
          if (objKey) {
            geoData = topojson.feature(topo, topo.objects[objKey]);
          }
        }
      } catch {
        geoData = null;
      }
      if (cancelled || !container) return;

      const w = Math.max(320, container.clientWidth || window.innerWidth);
      const h = Math.max(320, container.clientHeight || window.innerHeight);

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return;
      }

      const computeDpr = () =>
        isSoftwareGl ? 1 : Math.min(getEffectivePixelRatio(resScaleRef.current), 2);
      const dpr = computeDpr();
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 120);

      // Procedural studio environment map for metallic orbital station & solar arrays
      try {
        const pmremGen = new THREE.PMREMGenerator(renderer);
        const envTarget = pmremGen.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        disposables.push(envTarget);
        pmremGen.dispose();
      } catch {
        // Fallback cleanly if PMREM is unavailable
      }

      // Subtle deep-space nebula backdrop dome
      const nebulaTex = createNebulaBackdropTexture();
      const nebulaGeo = new THREE.SphereGeometry(42, 32, 20);
      const nebulaMat = new THREE.MeshBasicMaterial({
        map: nebulaTex,
        side: THREE.BackSide,
        depthWrite: false,
      });
      const nebulaDome = new THREE.Mesh(nebulaGeo, nebulaMat);
      scene.add(nebulaDome);
      disposables.push(nebulaTex, nebulaGeo, nebulaMat);

      // Multi-color soft-glow circular starfield
      const starCount = 1400;
      const starPos = new Float32Array(starCount * 3);
      const starSizes = new Float32Array(starCount);
      const starColors = new Float32Array(starCount * 3);
      const starPhases = new Float32Array(starCount);
      let sSeed = 9001;
      const sRand = () => {
        sSeed = (sSeed * 16807) % 2147483647;
        return (sSeed - 1) / 2147483646;
      };
      const palette = [
        new THREE.Color(0xcce4ff), // blue-white
        new THREE.Color(0xf8fafc), // crisp white
        new THREE.Color(0xffe7c2), // warm gold
        new THREE.Color(0x93c5fd), // celestial cyan
      ];
      for (let i = 0; i < starCount; i++) {
        const theta = sRand() * Math.PI * 2;
        const phi = Math.acos(2 * sRand() - 1);
        const rad = 20 + sRand() * 16;
        starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = rad * Math.cos(phi);
        starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
        starSizes[i] = Math.pow(sRand(), 2.2) * 3.8 + 1.1;
        starPhases[i] = sRand() * Math.PI * 2;
        const col = palette[Math.floor(sRand() * palette.length)];
        starColors[i * 3] = col.r;
        starColors[i * 3 + 1] = col.g;
        starColors[i * 3 + 2] = col.b;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
      starGeo.setAttribute('aColor', new THREE.BufferAttribute(starColors, 3));
      starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));
      const starTimeUniform = { value: 0 };
      const starDprUniform = { value: dpr };
      const starMat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: starTimeUniform,
          uPixelRatio: starDprUniform,
        },
        vertexShader: STAR_VERTEX_SHADER,
        fragmentShader: STAR_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);
      disposables.push(starGeo, starMat);

      // Majestic orbital Earth pivot framed as a grand sweeping planetary horizon
      const earthPivot = new THREE.Group();
      scene.add(earthPivot);

      const EARTH_R = 1.66;

      const applyFraming = (vw: number, vh: number) => {
        const aspect = vw / Math.max(1, vh);
        if (aspect >= 1.25) {
          // Wide desktop: dramatic orbital vista framing the right & lower horizon around the command card
          earthPivot.position.set(0.56, -0.52, -0.15);
          camera.position.set(-0.18, 0.34, 3.35);
          camera.lookAt(0.14, -0.18, 0);
        } else {
          // Portrait / narrow mobile: sweeping illuminated planetary horizon across lower half
          earthPivot.position.set(0.0, -0.82, -0.1);
          camera.position.set(0.0, 0.36, 3.65);
          camera.lookAt(0.0, -0.24, 0);
        }
        const camSurfaceRatio = Math.max(0.15, (camera.position.distanceTo(earthPivot.position) - EARTH_R) / EARTH_R);
        const nextAltKm = Math.round(camSurfaceRatio * EARTH_RADIUS_KM);
        if (nextAltKm !== orbitalAltKmRef.current) {
          orbitalAltKmRef.current = nextAltKm;
          setClock(computeSolarState(new Date(), playerCountry, nextAltKm).clock);
        }
      };
      applyFraming(w, h);

      const useHighResTex = !isSoftwareGl && w >= 900 && resScaleRef.current >= 0.85;
      const { dayTex, nightTex, cloudTex, specTex } = buildEarthTextures(geoData, useHighResTex);
      disposables.push(dayTex, nightTex, cloudTex, specTex);

      const sunDirUniform = { value: new THREE.Vector3(1, 0.2, 0.6).normalize() };
      const cloudOffsetUUniform = { value: 0 };

      const earthGeo = new THREE.SphereGeometry(EARTH_R, 64, 48);
      const earthMat = new THREE.ShaderMaterial({
        uniforms: {
          uDayMap: { value: dayTex },
          uNightMap: { value: nightTex },
          uSpecMap: { value: specTex },
          uCloudMap: { value: cloudTex },
          uCloudOffsetU: cloudOffsetUUniform,
          uSunDir: sunDirUniform,
        },
        vertexShader: EARTH_VERTEX_SHADER,
        fragmentShader: EARTH_FRAGMENT_SHADER,
      });
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      earthPivot.add(earthMesh);
      disposables.push(earthGeo, earthMat);

      // Drifting translucent cloud sphere
      const cloudGeo = new THREE.SphereGeometry(EARTH_R + 0.018, 72, 44);
      const cloudMat = new THREE.MeshStandardMaterial({
        map: cloudTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        roughness: 1,
        metalness: 0,
      });
      const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      earthPivot.add(cloudMesh);
      disposables.push(cloudGeo, cloudMat);

      const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.65);
      const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x0b1730, 0.36);
      scene.add(sunLight, hemiLight);

      // Luminous outer Fresnel atmosphere shell
      const atmoGeo = new THREE.SphereGeometry(EARTH_R + 0.092, 72, 44);
      const atmoMat = new THREE.ShaderMaterial({
        uniforms: { uSunDir: sunDirUniform },
        vertexShader: ATMO_VERTEX_SHADER,
        fragmentShader: ATMO_FRAGMENT_SHADER,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      });
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      earthPivot.add(atmoMesh);
      disposables.push(atmoGeo, atmoMat);

      // Orbital sun corona flare positioned dynamically along real-time solar vector
      const sunCoronaTex = createSunCoronaTexture();
      const sunSpriteMat = new THREE.SpriteMaterial({
        map: sunCoronaTex,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sunSprite = new THREE.Sprite(sunSpriteMat);
      sunSprite.scale.set(2.3, 2.3, 1);
      scene.add(sunSprite);
      disposables.push(sunCoronaTex, sunSpriteMat);

      // Two sleek inclined orbital satellite tracks + animated glowing satellites
      const satTracks: Array<{
        group: THREE.Group;
        sat: THREE.Mesh;
        radius: number;
        speed: number;
        phase: number;
      }> = [];
      const trackSpecs: ReadonlyArray<{
        radius: number;
        rotX: number;
        rotY: number;
        color: number;
        opacity: number;
        speed: number;
        phase: number;
      }> = [
        { radius: EARTH_R + 0.20, rotX: Math.PI * 0.41, rotY: 0.28, color: 0x38bdf8, opacity: 0.16, speed: 0.24, phase: 0.8 },
        { radius: EARTH_R + 0.31, rotX: Math.PI * 0.56, rotY: -0.44, color: 0x93c5fd, opacity: 0.11, speed: -0.17, phase: 2.7 },
      ];
      for (const spec of trackSpecs) {
        const trackGroup = new THREE.Group();
        trackGroup.rotation.x = spec.rotX;
        trackGroup.rotation.y = spec.rotY;

        const rGeo = new THREE.RingGeometry(spec.radius - 0.0025, spec.radius + 0.0025, 144);
        const rMat = new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        trackGroup.add(new THREE.Mesh(rGeo, rMat));
        disposables.push(rGeo, rMat);

        const satGeo = new THREE.SphereGeometry(0.022, 12, 12);
        const satMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
        const satMesh = new THREE.Mesh(satGeo, satMat);
        trackGroup.add(satMesh);
        disposables.push(satGeo, satMat);

        earthPivot.add(trackGroup);
        satTracks.push({
          group: trackGroup,
          sat: satMesh,
          radius: spec.radius,
          speed: spec.speed,
          phase: spec.phase,
        });
      }

      // Pulsing orbital reference beacon anchored right over the player's real country coordinates
      const pLatRad = (playerCountry.lat * Math.PI) / 180;
      const pLonRad = (playerCountry.lon * Math.PI) / 180;
      const beaconPos = new THREE.Vector3(
        Math.cos(pLatRad) * Math.cos(pLonRad),
        Math.sin(pLatRad),
        -Math.cos(pLatRad) * Math.sin(pLonRad)
      );
      const beaconGroup = new THREE.Group();
      beaconGroup.position.copy(beaconPos).multiplyScalar(EARTH_R + 0.014);
      beaconGroup.lookAt(beaconPos.clone().multiplyScalar(EARTH_R + 2.0));

      const beaconCoreGeo = new THREE.SphereGeometry(0.022, 14, 14);
      const beaconCoreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      beaconGroup.add(new THREE.Mesh(beaconCoreGeo, beaconCoreMat));

      const beaconRingGeo = new THREE.RingGeometry(0.036, 0.052, 32);
      const beaconRingMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beaconRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
      beaconGroup.add(beaconRing);

      // Secondary counter-phased pulse ring + subtle vertical orbital beam spire
      const beaconRing2Mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beaconRing2 = new THREE.Mesh(beaconRingGeo, beaconRing2Mat);
      beaconGroup.add(beaconRing2);

      const beaconSpireGeo = new THREE.CylinderGeometry(0.0022, 0.006, 0.14, 8);
      beaconSpireGeo.rotateX(Math.PI * 0.5);
      const beaconSpireMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beaconSpire = new THREE.Mesh(beaconSpireGeo, beaconSpireMat);
      beaconSpire.position.set(0, 0, 0.07);
      beaconGroup.add(beaconSpire);

      earthMesh.add(beaconGroup);
      disposables.push(
        beaconCoreGeo,
        beaconCoreMat,
        beaconRingGeo,
        beaconRingMat,
        beaconRing2Mat,
        beaconSpireGeo,
        beaconSpireMat
      );

      // Rich orbital & celestial backdrop extras (3D Moon, 10-part ISS station, auroras, 3D strategic arcs, shooting stars)
      const orbitalExtras = createMenuGlobeExtras({
        scene,
        earthPivot,
        earthMesh,
        earthRadius: EARTH_R,
        sunDirUniform,
        disposables,
      });

      // Latitude tilt referenced directly to the player's country hemisphere & latitude
      const baseTiltX = Math.max(-0.48, Math.min(0.52, pLatRad * 0.48));
      earthPivot.rotation.x = baseTiltX;

      // Reusable scratch math objects (zero per-frame GC)
      const _localSun = new THREE.Vector3();
      const _worldQuat = new THREE.Quaternion();
      const _coronaDir = new THREE.Vector3();

      // Subtle pointer parallax on desktop
      let pointerTargetX = 0;
      let pointerTargetY = 0;
      let pointerCurX = 0;
      let pointerCurY = 0;
      const onPointerMove = (e: PointerEvent) => {
        if (isReducedMotion() || window.innerWidth <= 850) return;
        pointerTargetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        pointerTargetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      let liveDriftRad = 0;
      let elapsedSec = 0;
      let lastTs = performance.now();
      let lastDrawTs = 0;

      // Cache astronomical solar calculation (refresh every 5s instead of 60x/second)
      let cachedSolar = computeSolarState(new Date(), playerCountry, orbitalAltKmRef.current);
      let lastSolarRefreshTs = performance.now();

      const updateRealTimeEarthOrientation = (nowMs: number, dtSec: number) => {
        if (nowMs - lastSolarRefreshTs >= 5000) {
          lastSolarRefreshTs = nowMs;
          cachedSolar = computeSolarState(new Date(), playerCountry, orbitalAltKmRef.current);
        }
        const solar = cachedSolar;
        const reduced = isReducedMotion() || !animEnabledRef.current;
        if (!reduced) {
          liveDriftRad += dtSec * 0.011;
          elapsedSec += dtSec;
        }
        starTimeUniform.value = elapsedSec;

        // Smooth pointer parallax easing
        pointerCurX += (pointerTargetX - pointerCurX) * Math.min(1, dtSec * 3.2);
        pointerCurY += (pointerTargetY - pointerCurY) * Math.min(1, dtSec * 3.2);
        earthPivot.rotation.x = baseTiltX + pointerCurY * 0.06;
        earthPivot.rotation.z = -pointerCurX * 0.04;

        // Frame the 3D globe directly in reference to the player's country longitude so their real local
        // day, dawn/dusk terminator, and night city lights drive the menu horizon!
        const cameraCenterLonRad = (playerCountry.lon * Math.PI) / 180;
        const earthRotY = -Math.PI * 0.5 - cameraCenterLonRad + Math.sin(liveDriftRad) * 0.14 + pointerCurX * 0.08;
        earthMesh.rotation.y = earthRotY;
        const cloudDrift = liveDriftRad * 0.28;
        cloudMesh.rotation.y = earthRotY + cloudDrift;
        cloudOffsetUUniform.value = -(cloudDrift / (Math.PI * 2));
        stars.rotation.y = liveDriftRad * 0.05 + pointerCurX * 0.03;
        nebulaDome.rotation.y = liveDriftRad * 0.025;

        // Dual counter-phased orbital beacon rings over the player's country
        const bPhase = (elapsedSec * 0.65) % 1;
        const bScale = 1 + bPhase * 1.65;
        beaconRing.scale.set(bScale, bScale, 1);
        beaconRingMat.opacity = (1 - bPhase) * 0.78;

        const bPhase2 = (elapsedSec * 0.65 + 0.5) % 1;
        const bScale2 = 1 + bPhase2 * 1.65;
        beaconRing2.scale.set(bScale2, bScale2, 1);
        beaconRing2Mat.opacity = (1 - bPhase2) * 0.58;

        // Advance orbital satellites along their tracks
        for (const tr of satTracks) {
          const ang = tr.phase + elapsedSec * tr.speed;
          tr.sat.position.set(Math.cos(ang) * tr.radius, Math.sin(ang) * tr.radius, 0);
        }

        // Exact world-space Sun vector relative to the rotated Earth so Day/Night over the player's country matches real time
        const subsolarLonRad = (solar.subsolarLonDeg * Math.PI) / 180;
        const declRad = (solar.declinationDeg * Math.PI) / 180;
        _localSun
          .set(
            Math.cos(declRad) * Math.cos(-subsolarLonRad),
            Math.sin(declRad),
            Math.cos(declRad) * Math.sin(-subsolarLonRad)
          )
          .normalize();
        earthPivot.updateMatrixWorld(true);
        earthMesh.getWorldQuaternion(_worldQuat);
        _localSun.applyQuaternion(_worldQuat).normalize();

        sunDirUniform.value.copy(_localSun);
        sunLight.position.copy(_localSun).multiplyScalar(7);

        // Animate Moon, Space Station, Auroras, 3D Geodesic Arcs, and Shooting Stars
        orbitalExtras.update(elapsedSec, dtSec, _localSun);

        // Adapt orbital sun corona intensity subtly to the player's local solar elevation (brighter at day/twilight, deeper cosmos at night)
        const sunVisFactor = Math.max(0.28, Math.min(1.0, (solar.solarElevDeg + 22) / 52));
        sunSpriteMat.opacity = 0.88 * sunVisFactor;

        // Position orbital sun corona sprite subtly behind the sunlit horizon limb
        _coronaDir.copy(_localSun);
        if (_coronaDir.z > 0.25) _coronaDir.z = 0.25;
        _coronaDir.normalize();
        sunSprite.position
          .copy(earthPivot.position)
          .addScaledVector(_coronaDir, EARTH_R + 0.34);
        sunSprite.position.z = Math.min(sunSprite.position.z, earthPivot.position.z - 0.65);
      };

      const renderOnce = (ts: number) => {
        if (cancelled || !renderer) return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        lastDrawTs = ts;
        updateRealTimeEarthOrientation(ts, dt);
        renderer.render(scene, camera);
      };

      const afterSoftwareDraw = (cb: () => void) => {
        if (!renderer) return;
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (cancelled) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (status === gl.UNSIGNALED) {
              softTimerId = window.setTimeout(poll, 8);
            } else {
              if (sync) gl.deleteSync(sync);
              softTimerId = window.setTimeout(cb, 80);
            }
          };
          softTimerId = window.setTimeout(poll, 8);
        } else {
          softTimerId = window.setTimeout(cb, 90);
        }
      };

      const tick = (ts: number) => {
        rafId = 0;
        if (cancelled || !renderer) return;
        if (!isMenuVisible()) return;

        // Honor configured FPS cap to save GPU/battery on the menu backdrop
        const cap = fpsCapRef.current;
        if (!isSoftwareGl && cap > 0 && lastDrawTs > 0) {
          const minIntervalMs = 1000 / cap;
          if (ts - lastDrawTs < minIntervalMs * 0.92) {
            if (!isReducedMotion() && animEnabledRef.current) {
              rafId = window.requestAnimationFrame(tick);
            }
            return;
          }
        }

        renderOnce(ts);
        if (!isReducedMotion() && animEnabledRef.current) {
          if (isSoftwareGl) {
            afterSoftwareDraw(() => tick(performance.now()));
          } else {
            rafId = window.requestAnimationFrame(tick);
          }
        }
      };

      const ensureLoop = () => {
        if (cancelled || !renderer) return;
        if (isMenuVisible()) {
          lastTs = performance.now();
          renderOnce(lastTs);
          if (!rafId && !softTimerId && !isReducedMotion()) {
            if (isSoftwareGl) {
              afterSoftwareDraw(() => tick(performance.now()));
            } else {
              rafId = window.requestAnimationFrame(tick);
            }
          }
        } else {
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
          if (softTimerId) {
            window.clearTimeout(softTimerId);
            softTimerId = 0;
          }
        }
      };

      const onResize = () => {
        if (!container || !renderer) return;
        const nw = Math.max(320, container.clientWidth || window.innerWidth);
        const nh = Math.max(320, container.clientHeight || window.innerHeight);
        const nextDpr = computeDpr();
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        applyFraming(nw, nh);
        renderer.setPixelRatio(nextDpr);
        starDprUniform.value = nextDpr;
        renderer.setSize(nw, nh, false);
        ensureLoop();
      };

      applyDprRef.current = onResize;

      if (!isSoftwareGl) {
        try {
          renderer.compile(scene, camera);
        } catch {
          // ignore pre-compile errors on constrained drivers
        }
      }

      window.addEventListener('resize', onResize);
      document.addEventListener('visibilitychange', ensureLoop);

      const menuEl = document.getElementById('main-menu');
      let observer: MutationObserver | null = null;
      if (menuEl && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(() => ensureLoop());
        observer.observe(menuEl, { attributes: true, attributeFilter: ['class'] });
      }

      setReady(true);
      onReady?.();
      ensureLoop();

      return () => {
        applyDprRef.current = null;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', ensureLoop);
        observer?.disconnect();
      };
    }

    let detachListeners: (() => void) | undefined;
    init().then(cleanup => {
      detachListeners = cleanup;
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (softTimerId) window.clearTimeout(softTimerId);
      detachListeners?.();
      for (const item of disposables) {
        try { item.dispose(); } catch { /* ignore */ }
      }
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
        renderer = null;
      }
    };
  }, [onReady, playerCountry]);

  const elevSign = clock.solarElevDeg >= 0 ? '+' : '';
  const altTxt = formatDistanceByUnit(clock.orbitalAltKm, unitSystem);
  const sunDistTxt = formatDistanceByUnit(clock.solarDistKm, unitSystem);
  const tempTxt = formatTemperatureByUnit(clock.surfaceTempC, temperatureUnit);

  return (
    <>
      <div
        ref={hostRef}
        className={`main-menu-earth-canvas${ready ? ' ready' : ''}`}
        aria-hidden="true"
      />
      <div className="main-menu-earth-clock" aria-hidden="true">
        <span className="tabular">
          Réf. {playerCountry.countryName} · {clock.timeStr} · {clock.phaseLabel} ({elevSign}
          {clock.solarElevDeg}°) · {tempTxt} · Alt. {altTxt} · Zénith {sunDistTxt}
        </span>
      </div>
    </>
  );
});
MenuEarthGlobe3D.displayName = 'MenuEarthGlobe3D';
