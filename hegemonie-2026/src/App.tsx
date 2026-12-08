import React, { Component, Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { TopCommandBar } from './components/hud/TopCommandBar';
import { AtlasViewport } from './components/hud/AtlasViewport';
import { TacticalSidebar, MobileControlsOverlay } from './components/hud/TacticalSidebar';
import { StartAndMenuOverlay } from './components/menu/StartAndMenuOverlay';
import { GameModalsHost } from './components/modals/GameModalsHost';
import { PerfOverlay } from './components/hud/PerfOverlay';
import type { SpaceRocketLaunchPayload } from './components/three/SpaceRocketLaunch3D';
import { engineBridge } from './game/runtime/engineLoader';
import {
  EngineSettingsProvider,
  useEngineSettings,
} from './game/engine/EngineSettingsContext';
import { audioEngine } from './game/engine/AudioEngine';
import { DeveloperAuthProvider } from './components/auth/DeveloperAuthContext';

declare global {
  interface Window {
    __openEngineSettingsModal?: () => void;
    __openSpaceRocketLaunch3D?: (payload: SpaceRocketLaunchPayload) => void;
  }
}

const HudMacroDashboard = lazy(() =>
  import('./components/hud/HudMacroDashboard').then((m) => ({ default: m.HudMacroDashboard }))
);
const LocalVaultModal = lazy(() =>
  import('./components/modals/LocalVaultModal').then((m) => ({ default: m.LocalVaultModal }))
);
const SpaceRocketLaunch3D = lazy(() =>
  import('./components/three/SpaceRocketLaunch3D').then((m) => ({ default: m.SpaceRocketLaunch3D }))
);
const SettingsModal = lazy(() =>
  import('./components/modals/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class GameErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erreur inattendue lors du chargement du moteur.',
    };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#070A14] p-6 text-slate-100">
          <div className="max-w-md w-full rounded-2xl border border-rose-500/40 bg-slate-900/95 p-6 flex flex-col gap-4">
            <h1 className="text-lg font-bold text-white">
              Interruption du moteur Hégémonie 2026
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              {this.state.message}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-lg bg-[#0A84FF] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                Recharger l&apos;application
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('hegemonie2026_engine_settings_v1');
                  } catch {
                    // Ignore storage restrictions
                  }
                  window.location.reload();
                }}
                className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Réinitialiser les réglages
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              Vos campagnes et sauvegardes locales restent préservées.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function HegemonieWorkspace() {
  const { settings, toggleFullscreen } = useEngineSettings();
  const [localVaultOpen, setLocalVaultOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsMounted, setSettingsMounted] = useState(false);
  const [macroOpen, setMacroOpen] = useState(false);
  const [macroMounted, setMacroMounted] = useState(false);
  const [vaultMounted, setVaultMounted] = useState(false);
  const [rocketPayload, setRocketPayload] = useState<SpaceRocketLaunchPayload | null>(null);

  const [bootError, setBootError] = useState<Error | null>(null);

  useEffect(() => {
    engineBridge.bootOnce((err) => {
      setBootError(err);
    });
  }, []);

  // Synchronise dynamiquement l'URL canonique et OpenGraph avec le domaine déployé
  useEffect(() => {
    try {
      const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = canonicalUrl;

      let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
      if (!ogUrl) {
        ogUrl = document.createElement('meta');
        ogUrl.setAttribute('property', 'og:url');
        document.head.appendChild(ogUrl);
      }
      ogUrl.content = canonicalUrl;
    } catch {
      // Ignore DOM restrictions
    }
  }, []);

  useEffect(() => {
    window.__openEngineSettingsModal = () => {
      setSettingsMounted(true);
      setSettingsOpen(true);
    };
    return () => {
      delete window.__openEngineSettingsModal;
    };
  }, []);

  // Synchronise le niveau DEFCON et l'état de guerre vers AudioEngine
  useEffect(() => {
    const syncDefconAudio = () => {
      const snap = engineBridge.getSnapshot();
      if (!snap) return;
      const macro = engineBridge.getMacroDashboardData();
      audioEngine.updateDefconMood(snap.defcon || 5, Boolean(macro && macro.activeWarsCount > 0));
    };
    const unsub = engineBridge.subscribe(syncDefconAudio);
    syncDefconAudio();
    return unsub;
  }, []);

  // Raccourcis remappables pilotés par EngineSettings
  useEffect(() => {
    const kb = settings.system.keybinds;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen || localVaultOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('.modal-backdrop.open')) return;

      const code = e.code;
      if (code === kb.fullscreen) {
        e.preventDefault();
        void toggleFullscreen();
      } else if (code === kb.toggleHud) {
        e.preventDefault();
        document.getElementById('btn-clean-map')?.click();
      } else if (code === kb.mapPolitical) {
        e.preventDefault();
        engineBridge.getRuntime()?.setMapMode('political');
      } else if (code === kb.mapEconomic) {
        e.preventDefault();
        engineBridge.getRuntime()?.setMapMode('debt');
      } else if (code === kb.mapMilitary) {
        e.preventDefault();
        engineBridge.getRuntime()?.setMapMode('tactical');
      } else if (code === kb.nextTurn) {
        const nextBtn =
          document.getElementById('btn-next-turn') ||
          document.querySelector<HTMLButtonElement>('.choice-btn:not(:disabled)');
        if (nextBtn && !nextBtn.hasAttribute('disabled')) {
          e.preventDefault();
          nextBtn.click();
        }
      } else if (
        code === kb.panUp ||
        code === kb.panDown ||
        code === kb.panLeft ||
        code === kb.panRight
      ) {
        const dx = code === kb.panLeft ? 90 : code === kb.panRight ? -90 : 0;
        const dy = code === kb.panUp ? 70 : code === kb.panDown ? -70 : 0;
        window.dispatchEvent(new CustomEvent('hegemonie:pan-delta', { detail: { dx, dy } }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.system.keybinds, settingsOpen, localVaultOpen, toggleFullscreen]);

  useEffect(() => {
    window.__openSpaceRocketLaunch3D = (nextPayload: SpaceRocketLaunchPayload) => {
      if (!nextPayload || typeof nextPayload !== 'object') return;
      setRocketPayload({
        ...nextPayload,
        nationId: String(nextPayload.nationId || 'SP').slice(0, 6),
        nationName: String(nextPayload.nationName || 'Nation').slice(0, 80),
        missionName: String(nextPayload.missionName || 'Mission Spatiale').slice(0, 120),
      });
    };
    return () => {
      delete window.__openSpaceRocketLaunch3D;
    };
  }, []);

  if (bootError) {
    throw bootError;
  }

  const toggleMacro = useCallback(() => {
    setMacroMounted(true);
    setMacroOpen((prev) => !prev);
  }, []);
  const openMacro = useCallback(() => {
    setMacroMounted(true);
    setMacroOpen(true);
  }, []);
  const closeMacro = useCallback(() => {
    setMacroOpen(false);
  }, []);
  const openLocalVault = useCallback(() => {
    setVaultMounted(true);
    setLocalVaultOpen(true);
  }, []);
  const closeLocalVault = useCallback(() => {
    setLocalVaultOpen(false);
  }, []);
  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);
  const closeRocketLaunch = useCallback(() => {
    setRocketPayload(null);
  }, []);

  return (
    <>
      <div className="toast-stack" id="toast-stack" aria-live="polite" aria-atomic="false" />
      <div className="fx-flash-layer" id="fx-flash-layer" aria-hidden="true" />
      <div className="fx-overlay-root" id="fx-overlay-root" aria-hidden="true" />

      <div className="app-shell">
        <div className="hud-region">
          <TopCommandBar
            macroOpen={macroOpen}
            onToggleMacro={toggleMacro}
            onOpenLocalVault={openLocalVault}
          />
        </div>

        <main className="main-grid">
          <AtlasViewport />
          <TacticalSidebar macroOpen={macroOpen} onToggleMacro={toggleMacro} />
        </main>
      </div>

      <div className="hud-overlays-layer">
        <div
          className="regime-anthem-banner"
          id="regime-anthem-banner"
          role="status"
          aria-live="polite"
          aria-hidden="true"
        >
          <canvas
            id="rab-flag-canvas"
            className="rab-flag-canvas"
            width={84}
            height={56}
            aria-label="Nouveau drapeau national"
          />
          <div className="rab-body">
            <div className="rab-head-row">
              <strong id="rab-nation-name">Nation</strong>
              <span className="rab-regime-tag" id="rab-regime-pill">
                Régime
              </span>
            </div>
            <div className="rab-track-row">
              <span className="anp-eq" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="rab-track-title" id="rab-track-title">
                Hymne national
              </span>
            </div>
            <div className="rab-track-sub" id="rab-track-sub">
              Transition de régime en cours
            </div>
          </div>
          <div className="rab-actions">
            <button type="button" className="btn-hud py-1! px-2.5! text-[11px]!" id="rab-btn-toggle">
              ⏹ Arrêter
            </button>
            <button
              type="button"
              className="btn-hud py-1! px-2! text-[11px]!"
              id="rab-btn-close"
              aria-label="Fermer la bannière"
            >
              ✕
            </button>
          </div>
        </div>

        <div
          className="anthem-now-playing-bar"
          id="anthem-now-playing-bar"
          role="region"
          aria-label="Hymne en cours de lecture"
          aria-hidden="true"
        >
          <canvas id="anp-flag" className="anp-flag" width={36} height={24} aria-hidden="true" />
          <div className="anp-meta">
            <strong id="anp-title">Hymne actif</strong>
            <span id="anp-sub">Synthèse WebAudio</span>
          </div>
          <canvas
            id="anp-spectrum"
            className="anp-spectrum"
            width={92}
            height={26}
            aria-hidden="true"
            title="Spectre audio temps réel (AnalyserNode)"
          />
          <button
            type="button"
            className="anp-btn"
            id="btn-anp-studio"
            title="Ouvrir le Studio Hymnes (249 pays × 9 idéologies)"
          >
            🎼
          </button>
          <button
            type="button"
            className="anp-btn danger"
            id="btn-anp-stop"
            title="Arrêter l'hymne en cours"
            aria-label="Arrêter l'hymne"
          >
            ⏹
          </button>
        </div>

        <div className="stat-popover" id="stat-popover" role="dialog" aria-hidden="true" />
        <div
          className="advisor-popover"
          id="advisor-popover"
          role="dialog"
          aria-label="Conseiller Stratégique"
          aria-hidden="true"
        />
        {macroMounted ? (
          <Suspense fallback={null}>
            <HudMacroDashboard open={macroOpen} onClose={closeMacro} />
          </Suspense>
        ) : null}
      </div>

      <PerfOverlay />

      <MobileControlsOverlay
        onOpenLocalVault={openLocalVault}
        onOpenMacro={openMacro}
      />
      <StartAndMenuOverlay onOpenLocalVault={openLocalVault} />
      <GameModalsHost onOpenLocalVault={openLocalVault} />
      {settingsMounted ? (
        <Suspense fallback={null}>
          <SettingsModal
            open={settingsOpen}
            onClose={closeSettings}
            onOpenLocalVault={openLocalVault}
          />
        </Suspense>
      ) : null}
      {rocketPayload ? (
        <Suspense fallback={null}>
          <SpaceRocketLaunch3D
            externalPayload={rocketPayload}
            onRequestClose={closeRocketLaunch}
          />
        </Suspense>
      ) : null}
      {vaultMounted ? (
        <Suspense fallback={null}>
          <LocalVaultModal open={localVaultOpen} onClose={closeLocalVault} />
        </Suspense>
      ) : null}
    </>
  );
}

export default function App() {
  return (
    <GameErrorBoundary>
      <DeveloperAuthProvider>
        <EngineSettingsProvider>
          <HegemonieWorkspace />
        </EngineSettingsProvider>
      </DeveloperAuthProvider>
    </GameErrorBoundary>
  );
}
