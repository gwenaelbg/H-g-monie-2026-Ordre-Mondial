import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  applyEngineSettingsToDom,
  applyQualityPreset,
  createDefaultEngineSettings,
  detectHardwareProfile,
  exportEngineSettingsJson,
  importEngineSettingsJson,
  loadEngineSettings,
  saveEngineSettings,
  type AudioChannelKey,
  type AudioSettings,
  type DisplaySettings,
  type EngineSettings,
  type GraphicsSettings,
  type HardwareProfile,
  type KeybindAction,
  type RecommendedQualityPreset,
  type SystemSettings,
} from './engineSettings';
import { audioEngine } from './AudioEngine';

export interface EngineSettingsContextValue {
  settings: EngineSettings;
  hardware: HardwareProfile;
  updateDisplay: (patch: Partial<DisplaySettings>) => void;
  updateGraphics: (patch: Partial<GraphicsSettings>) => void;
  updateAudio: (patch: Partial<Omit<AudioSettings, 'channels'>>) => void;
  setChannelVolume: (channel: AudioChannelKey, volume: number) => void;
  toggleChannelMute: (channel: AudioChannelKey) => void;
  updateSystem: (patch: Partial<Omit<SystemSettings, 'keybinds'>>) => void;
  setKeybind: (action: KeybindAction, code: string) => void;
  applyPreset: (preset: RecommendedQualityPreset) => void;
  autoDetectGraphics: () => RecommendedQualityPreset;
  toggleFullscreen: (target?: boolean) => Promise<void>;
  resetDefaults: () => void;
  exportJson: () => string;
  importJson: (jsonText: string) => { ok: boolean; error?: string };
}

const EngineSettingsContext = createContext<EngineSettingsContextValue | null>(null);

/**
 * Filtres SVG scientifiques (matrices de Machado / Brettel) appliqués uniquement
 * au conteneur cartographique lorsque le mode daltonisme est activé.
 */
const ColorblindSvgFilters: React.FC = React.memo(() => (
  <svg
    aria-hidden="true"
    style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
  >
    <defs>
      <filter id="heg-cb-protanopia" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id="heg-cb-deuteranopia" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.625 0.375 0 0 0  0.700 0.300 0 0 0  0 0.300 0.700 0 0  0 0 0 1 0"
        />
      </filter>
      <filter id="heg-cb-tritanopia" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0.950 0.050 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0"
        />
      </filter>
    </defs>
  </svg>
));
ColorblindSvgFilters.displayName = 'ColorblindSvgFilters';

export const EngineSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [hardware, setHardware] = useState<HardwareProfile>(() => detectHardwareProfile());
  const [settings, setSettings] = useState<EngineSettings>(() => loadEngineSettings());

  // Persistance & synchronisation globale DOM + AudioEngine + Runtime JS
  useEffect(() => {
    saveEngineSettings(settings);
    applyEngineSettingsToDom(settings);
    audioEngine.applySettings(settings.audio, settings.display.pauseWhenHidden);
  }, [settings]);

  // Synchronisation native Fullscreen, visibilité d'onglet et focus fenêtre
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const handleFullscreenChange = () => {
      const isFs = Boolean(document.fullscreenElement);
      setSettings((prev) =>
        prev.display.fullscreen === isFs
          ? prev
          : { ...prev, display: { ...prev.display, fullscreen: isFs } }
      );
    };

    const handleVisibility = () => {
      audioEngine.setDocumentHidden(document.hidden);
    };

    const handleBlur = () => {
      audioEngine.setWindowBlurred(true);
    };

    const handleFocus = () => {
      audioEngine.setWindowBlurred(false);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const toggleFullscreen = useCallback(async (target?: boolean) => {
    if (typeof document === 'undefined') return;
    const isCurrentlyFs = Boolean(document.fullscreenElement);
    const shouldEnter = typeof target === 'boolean' ? target : !isCurrentlyFs;

    try {
      if (shouldEnter && !isCurrentlyFs) {
        await document.documentElement.requestFullscreen?.();
      } else if (!shouldEnter && isCurrentlyFs) {
        await document.exitFullscreen?.();
      }
      const nextFs = Boolean(document.fullscreenElement);
      setSettings((prev) => ({
        ...prev,
        display: { ...prev.display, fullscreen: nextFs },
      }));
    } catch {
      // Peut être refusé hors geste utilisateur ou dans un iframe restreint
      setSettings((prev) => ({
        ...prev,
        display: { ...prev.display, fullscreen: Boolean(document.fullscreenElement) },
      }));
    }
  }, []);

  const updateDisplay = useCallback(
    (patch: Partial<DisplaySettings>) => {
      if (typeof patch.fullscreen === 'boolean') {
        void toggleFullscreen(patch.fullscreen);
      }
      setSettings((prev) => {
        const nextDisplay = { ...prev.display, ...patch };
        const marksCustom =
          patch.resolutionScale !== undefined &&
          patch.resolutionScale !== prev.display.resolutionScale;
        return {
          ...prev,
          display: nextDisplay,
          graphics: marksCustom ? { ...prev.graphics, preset: 'custom' } : prev.graphics,
        };
      });
    },
    [toggleFullscreen]
  );

  const updateGraphics = useCallback((patch: Partial<GraphicsSettings>) => {
    setSettings((prev) => {
      const explicitPreset = patch.preset;
      const nextGraphics: GraphicsSettings = {
        ...prev.graphics,
        ...patch,
        preset: explicitPreset ?? 'custom',
      };
      return {
        ...prev,
        graphics: nextGraphics,
      };
    });
  }, []);

  const updateAudio = useCallback((patch: Partial<Omit<AudioSettings, 'channels'>>) => {
    setSettings((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        ...patch,
      },
    }));
  }, []);

  const setChannelVolume = useCallback((channel: AudioChannelKey, volume: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(volume)));
    setSettings((prev) => ({
      ...prev,
      audio: {
        ...prev.audio,
        channels: {
          ...prev.audio.channels,
          [channel]: {
            ...prev.audio.channels[channel],
            volume: clamped,
            muted: clamped === 0 ? true : prev.audio.channels[channel].muted && clamped === 0,
          },
        },
      },
    }));
  }, []);

  const toggleChannelMute = useCallback((channel: AudioChannelKey) => {
    setSettings((prev) => {
      const current = prev.audio.channels[channel];
      return {
        ...prev,
        audio: {
          ...prev.audio,
          channels: {
            ...prev.audio.channels,
            [channel]: {
              ...current,
              muted: !current.muted,
              volume: current.muted && current.volume === 0 ? 50 : current.volume,
            },
          },
        },
      };
    });
  }, []);

  const updateSystem = useCallback((patch: Partial<Omit<SystemSettings, 'keybinds'>>) => {
    setSettings((prev) => ({
      ...prev,
      system: {
        ...prev.system,
        ...patch,
      },
    }));
  }, []);

  const setKeybind = useCallback((action: KeybindAction, code: string) => {
    const clean = code.trim();
    if (!clean) return;
    setSettings((prev) => ({
      ...prev,
      system: {
        ...prev.system,
        keybinds: {
          ...prev.system.keybinds,
          [action]: clean,
        },
      },
    }));
  }, []);

  const applyPreset = useCallback((preset: RecommendedQualityPreset) => {
    setSettings((prev) => applyQualityPreset(prev, preset));
  }, []);

  const autoDetectGraphics = useCallback(() => {
    const freshHw = detectHardwareProfile(true);
    setHardware(freshHw);
    setSettings((prev) => applyQualityPreset(prev, freshHw.recommendedPreset));
    return freshHw.recommendedPreset;
  }, []);

  const resetDefaults = useCallback(() => {
    const freshHw = detectHardwareProfile(true);
    setHardware(freshHw);
    setSettings(createDefaultEngineSettings(freshHw.recommendedPreset));
  }, []);

  const exportJson = useCallback(() => exportEngineSettingsJson(settings), [settings]);

  const importJson = useCallback((jsonText: string) => {
    const res = importEngineSettingsJson(jsonText);
    if (res.ok && res.settings) {
      setSettings(res.settings);
      return { ok: true };
    }
    return { ok: false, error: res.error || 'Importation impossible.' };
  }, []);

  const value = useMemo<EngineSettingsContextValue>(
    () => ({
      settings,
      hardware,
      updateDisplay,
      updateGraphics,
      updateAudio,
      setChannelVolume,
      toggleChannelMute,
      updateSystem,
      setKeybind,
      applyPreset,
      autoDetectGraphics,
      toggleFullscreen,
      resetDefaults,
      exportJson,
      importJson,
    }),
    [
      settings,
      hardware,
      updateDisplay,
      updateGraphics,
      updateAudio,
      setChannelVolume,
      toggleChannelMute,
      updateSystem,
      setKeybind,
      applyPreset,
      autoDetectGraphics,
      toggleFullscreen,
      resetDefaults,
      exportJson,
      importJson,
    ]
  );

  return (
    <EngineSettingsContext.Provider value={value}>
      <ColorblindSvgFilters />
      {children}
    </EngineSettingsContext.Provider>
  );
};

export function useEngineSettings(): EngineSettingsContextValue {
  const ctx = useContext(EngineSettingsContext);
  if (!ctx) {
    throw new Error('useEngineSettings doit être utilisé dans un EngineSettingsProvider');
  }
  return ctx;
}
