import React, { useEffect, useRef } from 'react';
import { Infrastructure3DLayer } from '../../game/three/Infrastructure3DLayer';
import { useEngineSettings } from '../../game/engine/EngineSettingsContext';
import {
  FRANCE_TEST_INFRA_NODES,
  FRANCE_TEST_V8_STATE,
} from '../../game/three/franceTestInfraData';
import type {
  GameStateV8SyncPayload,
  Infra3DMetrics,
  InfraNode3D,
  InfraRaycastHit,
  LiveEngine3DBridge,
  MapPan,
} from '../../game/three/infrastructureTypes';

declare global {
  interface Window {
    __HEGEMONIE_3D_BRIDGE__?: LiveEngine3DBridge;
  }
}

export interface Infrastructure3DOverlayProps {
  /** Active ou désactive le calque 3D (true par défaut) */
  enabled?: boolean;
  /** Liste externe de hubs 3D (si absent, synchronisé automatiquement avec le moteur live ou le jeu de test France) */
  nodes?: InfraNode3D[];
  /** Payload d'état v8 externe (si absent, synchronisé avec le moteur live) */
  gameState?: GameStateV8SyncPayload;
  /** Caméra 2D externe (mode autonome / prévisualisation) */
  mapPan?: MapPan;
  /** Zoom 2D externe (mode autonome / prévisualisation) */
  mapZoom?: number;
  /** Utilise le jeu de données France + Outre-mer si aucun nœud live n'est encore prêt */
  useFranceDemoFallback?: boolean;
  /** ID du canvas 2D frère pour déléguer le raycasting sans bloquer le drag/zoom natif */
  mapCanvasId?: string;
  /** Callback déclenché lors du survol d'une infrastructure 3D via Raycaster */
  onHoverHub?: (hit: InfraRaycastHit | null) => void;
  /** Callback déclenché lors du clic sur une infrastructure 3D via Raycaster */
  onSelectHub?: (hit: InfraRaycastHit) => void;
  /** Callback optionnel de métriques (draw calls, LOD actif, instances visibles) */
  onMetrics?: (metrics: Infra3DMetrics) => void;
  className?: string;
}

/**
 * Composant wrapper React transparent (`pointer-events: none`) posé au-dessus
 * de la carte 2D d'Hégémonie 2026 pour rendre les Ports, Terminaux et Aéroports
 * en 3D procédurale low-poly synchronisée.
 */
export const Infrastructure3DOverlay: React.FC<Infrastructure3DOverlayProps> = React.memo(
  ({
    enabled = true,
    nodes,
    gameState,
    mapPan,
    mapZoom,
    useFranceDemoFallback = true,
    mapCanvasId = 'c',
    onHoverHub,
    onSelectHub,
    onMetrics,
    className,
  }) => {
    const { settings } = useEngineSettings();
    const mountRef = useRef<HTMLDivElement | null>(null);
    const layerRef = useRef<Infrastructure3DLayer | null>(null);

    const callbacksRef = useRef({ onHoverHub, onSelectHub, onMetrics });
    callbacksRef.current = { onHoverHub, onSelectHub, onMetrics };

    const externalPropsRef = useRef({
      enabled,
      nodes,
      gameState,
      mapPan,
      mapZoom,
      useFranceDemoFallback,
    });
    externalPropsRef.current = {
      enabled,
      nodes,
      gameState,
      mapPan,
      mapZoom,
      useFranceDemoFallback,
    };

    // 1. Cycle de vie WebGL unique et stable (dispose intégral au démontage)
    useEffect(() => {
      const host = mountRef.current;
      if (!host) return;

      const layer = new Infrastructure3DLayer(host, {
        onMetrics: (m) => {
          callbacksRef.current.onMetrics?.(m);
          window.__HEGEMONIE_3D_BRIDGE__?.setOverlayActive(
            externalPropsRef.current.enabled && m.lodLevel !== 'hidden',
            m.lodLevel
          );
        },
      });
      layerRef.current = layer;

      // Initialisation immédiate (mode autonome ou fallback France + Outre-mer)
      if (externalPropsRef.current.nodes) {
        layer.setNodes(externalPropsRef.current.nodes);
      } else if (externalPropsRef.current.useFranceDemoFallback) {
        layer.setNodes(FRANCE_TEST_INFRA_NODES);
      }
      if (externalPropsRef.current.gameState) {
        layer.syncFromGameState(externalPropsRef.current.gameState);
      } else if (externalPropsRef.current.useFranceDemoFallback) {
        layer.syncFromGameState(FRANCE_TEST_V8_STATE);
      }

      // 2. Boucle légère de synchronisation avec pause totale hors jeu / onglet masqué & économie à faible zoom
      let syncRafId = 0;
      let lastHubsVer = -1;
      let lastStateVer = -1;
      let lastPanX = NaN;
      let lastPanY = NaN;
      let lastZoom = NaN;
      let lastW = 0;
      let lastH = 0;
      let lastHoverId: string | null = null;
      let lastSelId: string | null = null;
      let lastIdlePollTs = 0;
      let wasEnabled = externalPropsRef.current.enabled;

      const isOverlayPaused = () => {
        if (document.hidden) return true;
        return Boolean(document.body && document.body.classList.contains('on-main-menu'));
      };

      const scheduleSync = () => {
        if (!syncRafId && !isOverlayPaused()) {
          syncRafId = requestAnimationFrame(syncTick);
        }
      };

      const syncTick = (ts: number) => {
        syncRafId = 0;
        if (isOverlayPaused()) return;

        const props = externalPropsRef.current;
        const bridge = window.__HEGEMONIE_3D_BRIDGE__;

        if (!props.enabled) {
          if (wasEnabled) {
            wasEnabled = false;
            const rect = host.getBoundingClientRect();
            layer.syncCamera({ x: 0, y: 0 }, 1.0, {
              width: Math.max(1, rect.width),
              height: Math.max(1, rect.height),
            });
            bridge?.setOverlayActive(false, 'hidden');
          }
          // Tant que 3D est désactivé, aucune boucle 60 FPS inutile (réveil via prop enabled)
          return;
        }
        wasEnabled = true;

        // Mode piloté par props externes (ex. prévisualisation / tests unitaires)
        if (props.mapPan !== undefined && props.mapZoom !== undefined) {
          const rect = host.getBoundingClientRect();
          const w = Math.max(1, Math.round(rect.width));
          const h = Math.max(1, Math.round(rect.height));
          if (
            props.mapPan.x !== lastPanX ||
            props.mapPan.y !== lastPanY ||
            props.mapZoom !== lastZoom ||
            w !== lastW ||
            h !== lastH
          ) {
            lastPanX = props.mapPan.x;
            lastPanY = props.mapPan.y;
            lastZoom = props.mapZoom;
            lastW = w;
            lastH = h;
            layer.syncCamera(props.mapPan, props.mapZoom, { width: w, height: h });
          }
          scheduleSync();
          return;
        }

        // À faible zoom (< 2.0×, calque 3D invisible), sonder seulement ~11 Hz au lieu de 60 Hz
        const curLod = layer.getCurrentLod();
        if (curLod === 'hidden' && lastZoom < 2.0 && ts - lastIdlePollTs < 90) {
          scheduleSync();
          return;
        }
        lastIdlePollTs = ts;

        // Mode intégré live avec le moteur 2D d'Hégémonie 2026
        const frame = bridge?.getFrameData();
        if (frame) {
          if (!props.nodes && frame.hubsVersion !== lastHubsVer) {
            lastHubsVer = frame.hubsVersion;
            if (frame.nodes.length > 0) {
              layer.setNodes(frame.nodes);
            } else if (props.useFranceDemoFallback) {
              layer.setNodes(FRANCE_TEST_INFRA_NODES);
            }
          }
          if (!props.gameState && frame.stateVersion !== lastStateVer) {
            lastStateVer = frame.stateVersion;
            layer.syncFromGameState(frame.statePayload);
          }
          if (frame.hoveredHubId !== lastHoverId || frame.selectedHubId !== lastSelId) {
            lastHoverId = frame.hoveredHubId;
            lastSelId = frame.selectedHubId;
            layer.setHighlight(frame.hoveredHubId, frame.selectedHubId);
          }
          if (
            frame.mapPan.x !== lastPanX ||
            frame.mapPan.y !== lastPanY ||
            frame.mapZoom !== lastZoom ||
            frame.viewport.width !== lastW ||
            frame.viewport.height !== lastH
          ) {
            lastPanX = frame.mapPan.x;
            lastPanY = frame.mapPan.y;
            lastZoom = frame.mapZoom;
            lastW = frame.viewport.width;
            lastH = frame.viewport.height;
            layer.syncCamera(frame.mapPan, frame.mapZoom, frame.viewport);
          }
          const nextLod = layer.getCurrentLod();
          bridge?.setOverlayActive(nextLod !== 'hidden', nextLod);
        }

        scheduleSync();
      };

      const wakeSync = () => {
        if (isOverlayPaused()) {
          if (syncRafId) {
            cancelAnimationFrame(syncRafId);
            syncRafId = 0;
          }
          return;
        }
        scheduleSync();
      };

      wakeSync();
      document.addEventListener('visibilitychange', wakeSync);
      window.addEventListener('hegemonie:infra3d-wake', wakeSync);
      const bodyObserver =
        typeof MutationObserver !== 'undefined' && document.body
          ? new MutationObserver(wakeSync)
          : null;
      if (bodyObserver && document.body) {
        bodyObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      }

      // 3. Raycasting délégué sur le canvas 2D frère (conserve pointer-events: none sur WebGL)
      let lastMoveTs = 0;
      let downX = 0;
      let downY = 0;
      let prev3dHitId: string | null = null;

      const getTargetElement = (): HTMLElement | null =>
        document.getElementById(mapCanvasId) || host.parentElement;

      const targetEl = getTargetElement();

      const handlePointerMove = (e: PointerEvent) => {
        if (!externalPropsRef.current.enabled || layer.getCurrentLod() === 'hidden') return;
        const now = performance.now();
        if (now - lastMoveTs < 40) return; // Throttle 25 Hz pour préserver 60 FPS
        lastMoveTs = now;

        const hit = layer.raycast(e.clientX, e.clientY);
        const nextHitId = hit ? hit.node.id : null;
        if (nextHitId !== prev3dHitId) {
          prev3dHitId = nextHitId;
          callbacksRef.current.onHoverHub?.(hit);
          layer.setHighlight(nextHitId, lastSelId);
          window.__HEGEMONIE_3D_BRIDGE__?.setHoverHubById(nextHitId);
        }
      };

      const handlePointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
      };

      const handlePointerUp = (e: PointerEvent) => {
        if (!externalPropsRef.current.enabled || layer.getCurrentLod() === 'hidden') return;
        // Ignorer les glissements de caméra (drag > 5px)
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;

        const hit = layer.raycast(e.clientX, e.clientY);
        if (!hit) return;

        callbacksRef.current.onSelectHub?.(hit);
        window.__HEGEMONIE_3D_BRIDGE__?.inspectHubById(hit.node.id);
      };

      if (targetEl) {
        targetEl.addEventListener('pointermove', handlePointerMove, { passive: true });
        targetEl.addEventListener('pointerdown', handlePointerDown, { passive: true });
        targetEl.addEventListener('pointerup', handlePointerUp, { passive: true });
      }

      return () => {
        cancelAnimationFrame(syncRafId);
        document.removeEventListener('visibilitychange', wakeSync);
        window.removeEventListener('hegemonie:infra3d-wake', wakeSync);
        bodyObserver?.disconnect();
        if (targetEl) {
          targetEl.removeEventListener('pointermove', handlePointerMove);
          targetEl.removeEventListener('pointerdown', handlePointerDown);
          targetEl.removeEventListener('pointerup', handlePointerUp);
        }
        window.__HEGEMONIE_3D_BRIDGE__?.setOverlayActive(false, 'hidden');
        layer.dispose();
        layerRef.current = null;
      };
    }, [mapCanvasId]);

    // Réveille instantanément la boucle de synchronisation quand le bouton 3D est basculé
    useEffect(() => {
      window.dispatchEvent(new CustomEvent('hegemonie:infra3d-wake'));
    }, [enabled]);

    // Mises à jour réactives des props externes (`nodes` et `gameState`)
    useEffect(() => {
      if (!layerRef.current || !nodes) return;
      layerRef.current.setNodes(nodes);
    }, [nodes]);

    useEffect(() => {
      if (!layerRef.current || !gameState) return;
      layerRef.current.syncFromGameState(gameState);
    }, [gameState]);

    useEffect(() => {
      if (!layerRef.current) return;
      layerRef.current.applyEngineTuning({
        resolutionScale: settings.display.resolutionScale,
        lodBias: settings.graphics.lodBias,
        shadows: settings.graphics.shadows,
      });
    }, [
      settings.display.resolutionScale,
      settings.graphics.lodBias,
      settings.graphics.shadows,
    ]);

    return (
      <div
        ref={mountRef}
        className={className}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 4,
          overflow: 'hidden',
        }}
      />
    );
  }
);
