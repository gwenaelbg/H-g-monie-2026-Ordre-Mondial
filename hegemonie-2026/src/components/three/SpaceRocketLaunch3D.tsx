import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  formatDistanceByUnit,
  formatSpeedByUnit,
  formatTemperatureByUnit,
} from '../../game/engine/engineSettings';
import { useEngineSettings } from '../../game/engine/EngineSettingsContext';

export interface SpaceRocketLaunchPayload {
  nationId: string;
  nationName: string;
  missionName: string;
  isPlayer?: boolean;
  isWorldFirst?: boolean;
  accentColor?: string;
  autoStart?: boolean;
  onLaunched?: () => void;
}

export interface SpaceRocketLaunch3DProps {
  externalPayload: SpaceRocketLaunchPayload;
  onRequestClose: () => void;
}

export const SpaceRocketLaunch3D: React.FC<SpaceRocketLaunch3DProps> = React.memo(
  ({ externalPayload, onRequestClose }) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const { settings } = useEngineSettings();
    const { unitSystem, temperatureUnit } = settings.display;

    const [launched, setLaunched] = useState(Boolean(externalPayload.autoStart));
    const [phase, setPhase] = useState(externalPayload.autoStart ? 'Allumage principal' : 'Compte à rebours prêt');
    const [altKm, setAltKm] = useState(0);
    const [velKmh, setVelKmh] = useState(0);
    const [nozzleTempC, setNozzleTempC] = useState(22);
    const [missionDone, setMissionDone] = useState(false);

    const launchedRef = useRef(launched);
    const notifiedRef = useRef(false);
    launchedRef.current = launched;

    useEffect(() => {
      if (launched && !notifiedRef.current) {
        notifiedRef.current = true;
        externalPayload.onLaunched?.();
      }
    }, [launched, externalPayload]);

    useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          onRequestClose();
        }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [onRequestClose]);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      let cancelled = false;
      let rafId = 0;
      const w = Math.max(320, container.clientWidth || 720);
      const h = Math.max(240, container.clientHeight || 420);

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x050b1a);
      scene.fog = new THREE.FogExp2(0x050b1a, 0.018);

      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 240);
      camera.position.set(0, 3.2, 11.5);
      camera.lookAt(0, 2.4, 0);

      const accentHex = externalPayload.accentColor || '#38BDF8';
      const accentColor = new THREE.Color(accentHex);

      // Lighting
      const amb = new THREE.AmbientLight(0x88b4e8, 0.55);
      const sun = new THREE.DirectionalLight(0xfff5e4, 1.5);
      sun.position.set(8, 12, 10);
      const plumeLight = new THREE.PointLight(0xff9442, 0, 22);
      scene.add(amb, sun, plumeLight);

      // Starfield
      const starCount = 700;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPositions[i * 3] = (Math.random() - 0.5) * 120;
        starPositions[i * 3 + 1] = Math.random() * 110 - 5;
        starPositions[i * 3 + 2] = -20 - Math.random() * 80;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({ color: 0xe2f0ff, size: 0.22, transparent: true, opacity: 0.85 });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      // Launchpad
      const padGeo = new THREE.CylinderGeometry(4.2, 4.8, 0.6, 32);
      const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.35 });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.y = -0.3;
      scene.add(pad);

      // Rocket group
      const rocket = new THREE.Group();
      const bodyGeo = new THREE.CylinderGeometry(0.42, 0.52, 4.4, 24);
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32, metalness: 0.45 });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.y = 2.5;
      rocket.add(body);

      const bandGeo = new THREE.CylinderGeometry(0.455, 0.465, 0.65, 24);
      const bandMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.35, metalness: 0.3 });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.y = 3.4;
      rocket.add(band);

      const noseGeo = new THREE.ConeGeometry(0.42, 1.35, 24);
      const noseMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.28, metalness: 0.4 });
      const nose = new THREE.Mesh(noseGeo, noseMat);
      nose.position.y = 5.36;
      rocket.add(nose);

      // Side boosters
      const boosterGeo = new THREE.CylinderGeometry(0.2, 0.23, 2.7, 16);
      const boosterMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.4, metalness: 0.5 });
      for (const side of [-1, 1]) {
        const booster = new THREE.Mesh(boosterGeo, boosterMat);
        booster.position.set(side * 0.68, 1.55, 0);
        rocket.add(booster);
      }

      // Engine plume cone
      const plumeGeo = new THREE.ConeGeometry(0.58, 2.6, 20);
      const plumeMat = new THREE.MeshBasicMaterial({
        color: 0xffb347,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const plume = new THREE.Mesh(plumeGeo, plumeMat);
      plume.rotation.x = Math.PI;
      plume.position.y = -1.0;
      rocket.add(plume);

      scene.add(rocket);

      let flightT = 0;
      let lastTs = performance.now();
      let lastHudUpdate = 0;

      const tick = (ts: number) => {
        if (cancelled) return;
        const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;

        if (launchedRef.current) {
          flightT = Math.min(12, flightT + dt);
          const climb = Math.pow(flightT, 2.15) * 0.72;
          rocket.position.y = climb;
          rocket.rotation.z = Math.min(0.28, Math.max(0, (flightT - 3.2) * 0.04));

          const flicker = 0.85 + Math.sin(ts * 0.045) * 0.18;
          plume.scale.set(0.95 + flicker * 0.15, 0.9 + flicker * 0.55, 0.95 + flicker * 0.15);
          plumeMat.opacity = Math.min(0.92, flightT * 1.4);
          plumeLight.intensity = 4.5 * flicker;
          plumeLight.position.set(rocket.position.x, rocket.position.y - 0.8, 1.5);

          camera.position.y = 3.2 + climb * 0.92;
          camera.position.z = 11.5 + Math.min(6, flightT * 0.45);
          camera.lookAt(0, rocket.position.y + 2.4, 0);

          if (ts - lastHudUpdate > 80) {
            lastHudUpdate = ts;
            const curAlt = Math.min(420, Math.pow(flightT / 11.2, 2.3) * 420);
            const curVel = Math.min(27600, Math.pow(flightT / 11.2, 1.75) * 27600);
            const curTemp = Math.min(2850, 22 + Math.min(1, flightT / 2.2) * 2780 + Math.sin(ts * 0.02) * 35);
            setAltKm(curAlt);
            setVelKmh(curVel);
            setNozzleTempC(curTemp);
            if (flightT < 1.8) setPhase('Allumage & décollage');
            else if (flightT < 4.5) setPhase('Passage Max-Q');
            else if (flightT < 8.5) setPhase('Séparation du 1er étage');
            else if (flightT < 11.2) setPhase('Mise en orbite basse (LEO)');
            else {
              setPhase('Orbite nominale atteinte');
              setMissionDone(true);
            }
          }
        } else {
          rocket.rotation.y += dt * 0.35;
        }

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(tick);
      };

      const onResize = () => {
        if (!container) return;
        const nw = Math.max(320, container.clientWidth || 720);
        const nh = Math.max(240, container.clientHeight || 420);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      };
      window.addEventListener('resize', onResize);
      rafId = window.requestAnimationFrame(tick);

      return () => {
        cancelled = true;
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        starGeo.dispose();
        starMat.dispose();
        padGeo.dispose();
        padMat.dispose();
        bodyGeo.dispose();
        bodyMat.dispose();
        bandGeo.dispose();
        bandMat.dispose();
        noseGeo.dispose();
        noseMat.dispose();
        boosterGeo.dispose();
        boosterMat.dispose();
        plumeGeo.dispose();
        plumeMat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }, [externalPayload.accentColor]);

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Lancement spatial : ${externalPayload.missionName}`}
        className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-950/85 p-3 sm:p-5"
        onClick={(e) => {
          if (e.target === e.currentTarget) onRequestClose();
        }}
      >
        <div className="w-full max-w-4xl rounded-2xl border border-slate-700/80 bg-[#070D1D] text-slate-100 shadow-2xl overflow-hidden flex flex-col">
          <header className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800 bg-[#0B1328]">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-400">
                {externalPayload.isWorldFirst ? '🏆 Première Mondiale · ' : ''}
                Programme Spatial · {externalPayload.nationName}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white truncate">
                🚀 {externalPayload.missionName}
              </h2>
            </div>
            <button
              type="button"
              onClick={onRequestClose}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
            >
              Fermer
            </button>
          </header>

          <div className="relative h-[360px] sm:h-[430px] w-full bg-[#050b1a]">
            <div ref={mountRef} className="w-full h-full" />
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-md bg-slate-950/80 border border-sky-500/40 text-xs font-semibold text-sky-200">
                {phase}
              </span>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
                <span className="px-2.5 py-1 rounded-md bg-slate-950/80 border border-slate-700/80 text-slate-200">
                  Alt. {formatDistanceByUnit(altKm, unitSystem)}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-950/80 border border-slate-700/80 text-slate-200">
                  Vit. {formatSpeedByUnit(velKmh, unitSystem)}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-950/80 border border-amber-500/40 text-amber-200">
                  Tuyère {formatTemperatureByUnit(nozzleTempC, temperatureUnit)}
                </span>
              </div>
            </div>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-800 bg-[#0B1328]">
            <span className="text-xs text-slate-400">
              {missionDone
                ? 'Charge utile stabilisée en orbite.'
                : launched
                  ? 'Télémétrie de vol en direct…'
                  : 'Systèmes nominaux — prêt pour la mise à feu.'}
            </span>
            <div className="flex items-center gap-2">
              {!launched ? (
                <button
                  type="button"
                  onClick={() => setLaunched(true)}
                  className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white"
                >
                  🔥 Lancer la fusée
                </button>
              ) : null}
              <button
                type="button"
                onClick={onRequestClose}
                className="px-3.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100"
              >
                {missionDone ? 'Terminer' : 'Quitter la vue 3D'}
              </button>
            </div>
          </footer>
        </div>
      </div>
    );
  }
);
SpaceRocketLaunch3D.displayName = 'SpaceRocketLaunch3D';
