import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AUTOSAVE_INTERVAL_OPTIONS,
  FPS_CAP_OPTIONS,
  KEYBIND_LABELS,
  QUALITY_PRESET_SPECS,
  RESOLUTION_SCALE_OPTIONS,
  TOOLTIP_DELAY_OPTIONS,
  UI_SCALE_OPTIONS,
  formatKeybindLabel,
  getEffectivePixelRatio,
  type AudioChannelKey,
  type ColorblindMode,
  type KeybindAction,
  type LodBiasLevel,
  type MapAnimationLevel,
  type ParticleLevel,
  type RecommendedQualityPreset,
  type ShadowQuality,
  type TemperatureUnit,
  type UnitSystem,
} from '../../game/engine/engineSettings';
import { useEngineSettings } from '../../game/engine/EngineSettingsContext';
import { audioEngine } from '../../game/engine/AudioEngine';
import { storageAdapter, type StorageUsageEstimate } from '../../game/persistence/StorageAdapter';
import { DeveloperExportControls } from '../auth/DeveloperExportControls';

type SettingsTabId = 'display' | 'graphics' | 'audio' | 'system';
type GpuImpactLevel = 'Faible' | 'Moyen' | 'Élevé';

export interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onOpenLocalVault?: () => void;
}

const TABS: readonly { id: SettingsTabId; label: string }[] = [
  { id: 'display', label: 'Écran' },
  { id: 'graphics', label: 'Qualité' },
  { id: 'audio', label: 'Audio' },
  { id: 'system', label: 'Contrôles & Système' },
];

const AUDIO_CHANNEL_META: readonly {
  key: AudioChannelKey;
  label: string;
  desc: string;
  testable: boolean;
}[] = [
  {
    key: 'master',
    label: 'Volume principal',
    desc: 'Niveau global de la sortie master',
    testable: true,
  },
  {
    key: 'ambient',
    label: 'Ambiance stratégique',
    desc: 'Nappe de fond et tension géopolitique',
    testable: true,
  },
  {
    key: 'ui',
    label: 'Effets d’interface',
    desc: 'Clics, validations, commerce et recherche',
    testable: true,
  },
  {
    key: 'alerts',
    label: 'Alertes & crises',
    desc: 'Guerres, blocus, DEFCON et urgences',
    testable: true,
  },
  {
    key: 'ideology',
    label: 'Hymnes & idéologies',
    desc: 'Musiques de régime et sons personnalisés',
    testable: true,
  },
];

const GpuImpactLabel: React.FC<{ level: GpuImpactLevel }> = React.memo(({ level }) => {
  const toneClass =
    level === 'Élevé'
      ? 'text-amber-400'
      : level === 'Moyen'
        ? 'text-sky-400'
        : 'text-slate-400';
  return (
    <span className={`text-[11px] font-medium ${toneClass}`}>
      Impact GPU : {level}
    </span>
  );
});
GpuImpactLabel.displayName = 'GpuImpactLabel';

interface SettingRowProps {
  title: string;
  description?: string;
  gpuImpact?: GpuImpactLevel;
  children: React.ReactNode;
}

const SettingRow: React.FC<SettingRowProps> = ({
  title,
  description,
  gpuImpact,
  children,
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 border-b border-slate-800/80 last:border-b-0">
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <span className="text-[13.5px] font-medium text-slate-100">{title}</span>
        {gpuImpact ? (
          <>
            <span className="text-slate-600 text-xs" aria-hidden="true">
              ·
            </span>
            <GpuImpactLabel level={gpuImpact} />
          </>
        ) : null}
      </div>
      {description ? (
        <p className="text-[12px] text-slate-400 mt-0.5 leading-snug">{description}</p>
      ) : null}
    </div>
    <div className="shrink-0 flex items-center gap-2">{children}</div>
  </div>
);

interface SwitchButtonProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}

const SwitchButton: React.FC<SwitchButtonProps> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-7 w-12 items-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
      checked
        ? 'bg-sky-600/90 border-sky-400/70'
        : 'bg-slate-800 border-slate-700 hover:border-slate-600'
    }`}
  >
    <span
      className={`inline-block h-5 w-5 rounded bg-white shadow-sm transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-1'
      }`}
    />
  </button>
);

interface SegmentedProps<T extends string | number> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (next: T) => void;
  ariaLabel: string;
}

function SegmentedControl<T extends string | number>({
  value,
  options,
  onChange,
  ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-900/90 p-1 border border-slate-800"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              active
                ? 'bg-sky-600 text-white'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export const SettingsModal: React.FC<SettingsModalProps> = React.memo(
  ({ open, onClose, onOpenLocalVault }) => {
    const {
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
      resetDefaults,
      exportJson,
      importJson,
    } = useEngineSettings();

    const [activeTab, setActiveTab] = useState<SettingsTabId>('display');
    const [capturingKey, setCapturingKey] = useState<KeybindAction | null>(null);
    const [feedback, setFeedback] = useState<{ tone: 'info' | 'good' | 'error'; text: string } | null>(
      null
    );
    const [storageUsage, setStorageUsage] = useState<StorageUsageEstimate | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const flashFeedback = useCallback(
      (text: string, tone: 'info' | 'good' | 'error' = 'info') => {
        setFeedback({ tone, text });
      },
      []
    );

    useEffect(() => {
      if (!feedback) return;
      const t = window.setTimeout(() => setFeedback(null), 3600);
      return () => window.clearTimeout(t);
    }, [feedback]);

    useEffect(() => {
      if (!open) {
        setCapturingKey(null);
        return;
      }
      void storageAdapter.getUsageEstimate().then(setStorageUsage);
    }, [open]);

    // Échap pour fermer (ou annuler la capture de touche)
    useEffect(() => {
      if (!open) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (capturingKey) {
          e.preventDefault();
          e.stopPropagation();
          if (e.code === 'Escape') {
            setCapturingKey(null);
            return;
          }
          setKeybind(capturingKey, e.code);
          setCapturingKey(null);
          flashFeedback(
            `Raccourci « ${KEYBIND_LABELS[capturingKey]} » assigné à ${formatKeybindLabel(e.code)}.`,
            'good'
          );
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown, true);
      return () => window.removeEventListener('keydown', onKeyDown, true);
    }, [open, capturingKey, onClose, setKeybind, flashFeedback]);

    const handleAutoDetect = useCallback(() => {
      const preset = autoDetectGraphics();
      const label = QUALITY_PRESET_SPECS[preset].label;
      flashFeedback(`Calibration matérielle appliquée : préréglage ${label}.`, 'good');
    }, [autoDetectGraphics, flashFeedback]);

    const handleExportJson = useCallback(() => {
      const json = exportJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hegemonie2026_engine_settings.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flashFeedback('Configuration moteur exportée au format JSON.', 'good');
    }, [exportJson, flashFeedback]);

    const handleImportFile = useCallback(
      (evt: React.ChangeEvent<HTMLInputElement>) => {
        const file = evt.target.files?.[0];
        evt.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const text = typeof reader.result === 'string' ? reader.result : '';
          const res = importJson(text);
          if (res.ok) {
            flashFeedback('Paramètres importés et appliqués avec succès.', 'good');
          } else {
            flashFeedback(res.error || 'Importation invalide.', 'error');
          }
        };
        reader.readAsText(file);
      },
      [importJson, flashFeedback]
    );

    const handleBackupIndexedDb = useCallback(async () => {
      const ok = await storageAdapter.setItem('engine_settings_snapshot', {
        savedAt: new Date().toISOString(),
        settings,
      });
      const usage = await storageAdapter.getUsageEstimate();
      setStorageUsage(usage);
      if (ok) {
        flashFeedback(
          `Instantané archivé dans ${usage.backend === 'indexeddb' ? 'IndexedDB' : 'localStorage'}.`,
          'good'
        );
      } else {
        flashFeedback('Échec de l’écriture dans le stockage local.', 'error');
      }
    }, [settings, flashFeedback]);

    const handleResetDefaults = useCallback(() => {
      resetDefaults();
      flashFeedback('Paramètres moteur réinitialisés selon votre matériel.', 'info');
    }, [resetDefaults, flashFeedback]);

    if (!open) return null;

    const presetOptions: RecommendedQualityPreset[] = ['low', 'medium', 'high', 'ultra'];
    const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const effectiveDpr = getEffectivePixelRatio(settings.display.resolutionScale);

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="engine-settings-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 p-3 sm:p-5"
      >
        <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-xl border border-slate-700/80 bg-[#0B1120] text-slate-100 shadow-2xl overflow-hidden">
          {/* En-tête */}
          <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800 bg-[#0F172A]">
            <div className="min-w-0">
              <h2
                id="engine-settings-title"
                className="text-base sm:text-lg font-semibold tracking-tight text-white truncate"
              >
                Paramètres du moteur
              </h2>
              <p className="text-xs text-slate-400 mt-0.5 truncate">
                Affichage, qualité graphique, mixeur WebAudio 5 canaux, contrôles et stockage
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer les paramètres"
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/80 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white whitespace-nowrap shrink-0 transition-colors"
            >
              Fermer
            </button>
          </header>

          {/* Barre d'onglets */}
          <nav
            role="tablist"
            aria-label="Catégories de paramètres"
            className="flex items-center gap-1 px-5 py-2.5 border-b border-slate-800 bg-[#0D1426] overflow-x-auto"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveTab(tab.id);
                    audioEngine.playSpatialSfx('tab', 0);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Retour d'action discret */}
          {feedback ? (
            <div
              role="status"
              aria-live="polite"
              className={`px-5 py-2 text-xs border-b border-slate-800 ${
                feedback.tone === 'good'
                  ? 'bg-emerald-950/60 text-emerald-300'
                  : feedback.tone === 'error'
                    ? 'bg-rose-950/60 text-rose-300'
                    : 'bg-sky-950/60 text-sky-300'
              }`}
            >
              {feedback.text}
            </div>
          ) : null}

          {/* Corps défilant */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* ==================== ONGLET ÉCRAN ==================== */}
            {activeTab === 'display' ? (
              <div>
                <SettingRow
                  title="Mode plein écran"
                  description="Synchronisé avec le plein écran natif du navigateur."
                >
                  <SwitchButton
                    checked={settings.display.fullscreen}
                    onChange={(v) => updateDisplay({ fullscreen: v })}
                    ariaLabel="Basculer le plein écran"
                  />
                </SettingRow>

                <SettingRow
                  title="Échelle de l’interface"
                  description="Ajuste la taille globale des panneaux et textes (--ui-scale)."
                >
                  <SegmentedControl
                    ariaLabel="Échelle de l'interface"
                    value={settings.display.uiScale}
                    options={UI_SCALE_OPTIONS.map((v) => ({
                      value: v,
                      label: `${Math.round(v * 100)}%`,
                    }))}
                    onChange={(uiScale) => updateDisplay({ uiScale })}
                  />
                </SettingRow>

                <SettingRow
                  title="Échelle de résolution (Canvas & WebGL)"
                  description={`Plafonne le ratio de pixels à ${effectiveDpr.toFixed(2)}× (natif écran : ${nativeDpr.toFixed(2)}×).`}
                  gpuImpact="Élevé"
                >
                  <SegmentedControl
                    ariaLabel="Échelle de résolution"
                    value={settings.display.resolutionScale}
                    options={RESOLUTION_SCALE_OPTIONS.map((v) => ({
                      value: v,
                      label: `${v}×`,
                    }))}
                    onChange={(resolutionScale) => updateDisplay({ resolutionScale })}
                  />
                </SettingRow>

                <SettingRow
                  title="Limite d’images par seconde (FPS)"
                  description="Plafonne la boucle de rendu pour maîtriser température et batterie."
                  gpuImpact="Moyen"
                >
                  <SegmentedControl
                    ariaLabel="Limite FPS"
                    value={settings.display.fpsCap}
                    options={FPS_CAP_OPTIONS.map((v) => ({
                      value: v,
                      label: v === 0 ? 'Illimité' : `${v} FPS`,
                    }))}
                    onChange={(fpsCap) => updateDisplay({ fpsCap })}
                  />
                </SettingRow>

                <SettingRow
                  title="Pause en arrière-plan"
                  description="Suspend la boucle d’animation et coupe l’audio lorsque l’onglet est masqué."
                  gpuImpact="Faible"
                >
                  <SwitchButton
                    checked={settings.display.pauseWhenHidden}
                    onChange={(pauseWhenHidden) => updateDisplay({ pauseWhenHidden })}
                    ariaLabel="Pause lorsque l'onglet est caché"
                  />
                </SettingRow>

                <SettingRow
                  title="Correction daltonisme (carte)"
                  description="Applique une matrice colorimétrique SVG propre sur l’atlas mondial."
                >
                  <SegmentedControl<ColorblindMode>
                    ariaLabel="Mode daltonisme"
                    value={settings.display.colorblindMode}
                    options={[
                      { value: 'none', label: 'Aucun' },
                      { value: 'protanopia', label: 'Protanopie' },
                      { value: 'deuteranopia', label: 'Deutéranopie' },
                      { value: 'tritanopia', label: 'Tritanopie' },
                    ]}
                    onChange={(colorblindMode) => updateDisplay({ colorblindMode })}
                  />
                </SettingRow>

                <SettingRow
                  title="Contraste élevé"
                  description="Renforce la lisibilité des frontières nationales et des bordures de panneaux."
                >
                  <SwitchButton
                    checked={settings.display.highContrast}
                    onChange={(highContrast) => updateDisplay({ highContrast })}
                    ariaLabel="Activer le contraste élevé"
                  />
                </SettingRow>

                <SettingRow
                  title="Unité de mesure"
                  description="Utilisée pour les superficies, vitesses logistiques et les mesures orbitales du fond de menu."
                >
                  <SegmentedControl<UnitSystem>
                    ariaLabel="Système d'unités de mesure"
                    value={settings.display.unitSystem}
                    options={[
                      { value: 'metric', label: 'Métrique (km)' },
                      { value: 'imperial', label: 'Impérial (mi)' },
                      { value: 'nautical', label: 'Nautique (NM)' },
                    ]}
                    onChange={(unitSystem) => updateDisplay({ unitSystem })}
                  />
                </SettingRow>

                <SettingRow
                  title="Unité de température"
                  description="Affichage en degrés Celsius (°C) ou Fahrenheit (°F) pour la météo du menu, les lancements spatiaux et les crises climatiques."
                >
                  <SegmentedControl<TemperatureUnit>
                    ariaLabel="Unité de température"
                    value={settings.display.temperatureUnit}
                    options={[
                      { value: 'celsius', label: 'Celsius (°C)' },
                      { value: 'fahrenheit', label: 'Fahrenheit (°F)' },
                    ]}
                    onChange={(temperatureUnit) => updateDisplay({ temperatureUnit })}
                  />
                </SettingRow>
              </div>
            ) : null}

            {/* ==================== ONGLET QUALITÉ ==================== */}
            {activeTab === 'graphics' ? (
              <div>
                {/* Bandeau préréglages + détection auto */}
                <div className="pb-4 mb-2 border-b border-slate-800/80">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">Préréglage graphique</h3>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                        {hardware.cores} cœurs CPU · DPR {hardware.dpr.toFixed(2)}× · WebGL{' '}
                        {hardware.webglVersion || 'Off'} · Recommandé :{' '}
                        {QUALITY_PRESET_SPECS[hardware.recommendedPreset].label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAutoDetect}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                    >
                      Détection auto
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {presetOptions.map((presetId) => {
                      const spec = QUALITY_PRESET_SPECS[presetId];
                      const active = settings.graphics.preset === presetId;
                      return (
                        <button
                          key={presetId}
                          type="button"
                          onClick={() => applyPreset(presetId)}
                          className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
                            active
                              ? 'border-sky-500 bg-sky-500/15 text-white'
                              : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="text-xs font-semibold">{spec.label}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                            {spec.shortDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {settings.graphics.preset === 'custom' ? (
                    <p className="text-[11px] text-sky-400 mt-2">
                      Profil personnalisé actif — modifiez librement les options ci-dessous ou cliquez sur Détection auto.
                    </p>
                  ) : null}
                </div>

                <SettingRow
                  title="Anticrénelage (Antialiasing)"
                  description="Lisse les arêtes des maillages 3D WebGL et le filtrage de l’atlas."
                  gpuImpact="Moyen"
                >
                  <SwitchButton
                    checked={settings.graphics.antialias}
                    onChange={(antialias) => updateGraphics({ antialias })}
                    ariaLabel="Activer l'anticrénelage"
                  />
                </SettingRow>

                <SettingRow
                  title="Ombres & relief cartographique"
                  description="Ombre portée des continents et éclairage des hubs 3D."
                  gpuImpact="Élevé"
                >
                  <SegmentedControl<ShadowQuality>
                    ariaLabel="Qualité des ombres"
                    value={settings.graphics.shadows}
                    options={[
                      { value: 'off', label: 'Désactivées' },
                      { value: 'simple', label: 'Simples' },
                      { value: 'dynamic', label: 'Dynamiques' },
                    ]}
                    onChange={(shadows) => updateGraphics({ shadows })}
                  />
                </SettingRow>

                <SettingRow
                  title="Effets de flou d’interface (Backdrop Blur)"
                  description="Active la translucidité floutée des panneaux ; désactiver allège fortement le GPU."
                  gpuImpact="Élevé"
                >
                  <SwitchButton
                    checked={settings.graphics.uiBlurEffects}
                    onChange={(uiBlurEffects) => updateGraphics({ uiBlurEffects })}
                    ariaLabel="Activer les effets de flou UI"
                  />
                </SettingRow>

                <SettingRow
                  title="Animations de la carte"
                  description="Routes commerciales maritimes/aériennes, vagues côtières et impulsions."
                  gpuImpact="Moyen"
                >
                  <SegmentedControl<MapAnimationLevel>
                    ariaLabel="Animations de la carte"
                    value={settings.graphics.mapAnimations}
                    options={[
                      { value: 'off', label: 'Aucune' },
                      { value: 'essential', label: 'Essentielles' },
                      { value: 'full', label: 'Complètes' },
                    ]}
                    onChange={(mapAnimations) => updateGraphics({ mapAnimations })}
                  />
                </SettingRow>

                <SettingRow
                  title="Particules & effets tactiques"
                  description="Ondes de choc, conflits armés, blocus et alertes nucléaires."
                  gpuImpact="Élevé"
                >
                  <SegmentedControl<ParticleLevel>
                    ariaLabel="Densité des particules"
                    value={settings.graphics.particles}
                    options={[
                      { value: 'off', label: 'Désactivées' },
                      { value: 'low', label: 'Légères' },
                      { value: 'high', label: 'Élevées' },
                    ]}
                    onChange={(particles) => updateGraphics({ particles })}
                  />
                </SettingRow>

                <SettingRow
                  title="Distance d’affichage 3D (LOD Bias)"
                  description="Seuil de zoom d’apparition des ports, terminaux et aéroports 3D."
                  gpuImpact="Moyen"
                >
                  <SegmentedControl<LodBiasLevel>
                    ariaLabel="Distance LOD 3D"
                    value={settings.graphics.lodBias}
                    options={[
                      { value: 'low', label: 'Proche' },
                      { value: 'normal', label: 'Standard' },
                      { value: 'high', label: 'Étendue' },
                    ]}
                    onChange={(lodBias) => updateGraphics({ lodBias })}
                  />
                </SettingRow>

                <SettingRow
                  title="Réduction des mouvements"
                  description="Supprime les secousses d’écran et transitions rapides (prefers-reduced-motion)."
                  gpuImpact="Faible"
                >
                  <SwitchButton
                    checked={settings.graphics.reducedMotion}
                    onChange={(reducedMotion) => updateGraphics({ reducedMotion })}
                    ariaLabel="Activer la réduction des mouvements"
                  />
                </SettingRow>

                <SettingRow
                  title="Calibration FPS en direct (3 s)"
                  description="Mesure la cadence réelle de votre appareil et ajuste automatiquement le moteur graphique."
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.__HEGEMONIE_UI_ACTIONS__?.startFpsCalibration?.();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-600/20 hover:bg-sky-600/30 text-xs font-semibold text-sky-200 whitespace-nowrap transition-colors"
                  >
                    Calibrer (3 s)
                  </button>
                </SettingRow>
              </div>
            ) : null}

            {/* ==================== ONGLET AUDIO ==================== */}
            {activeTab === 'audio' ? (
              <div>
                <div className="pb-3 border-b border-slate-800/80">
                  <h3 className="text-sm font-semibold text-white mb-2">
                    Mixeur WebAudio 5 canaux
                  </h3>
                  <div className="divide-y divide-slate-800/70">
                    {AUDIO_CHANNEL_META.map((ch) => {
                      const state = settings.audio.channels[ch.key];
                      return (
                        <div
                          key={ch.key}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 sm:w-56 shrink-0">
                            <div className="text-[13px] font-medium text-slate-100">
                              {ch.label}
                            </div>
                            <div className="text-[11px] text-slate-400">{ch.desc}</div>
                          </div>
                          <div className="flex items-center gap-2.5 flex-1">
                            <button
                              type="button"
                              onClick={() => toggleChannelMute(ch.key)}
                              aria-pressed={state.muted}
                              className={`px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                                state.muted
                                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-300'
                                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white'
                              }`}
                            >
                              {state.muted ? 'Muet' : 'Actif'}
                            </button>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              step={1}
                              value={state.volume}
                              aria-label={ch.label}
                              onChange={(e) => setChannelVolume(ch.key, Number(e.target.value))}
                              className="flex-1 accent-sky-500 cursor-pointer"
                            />
                            <span className="w-10 text-right font-mono tabular-nums text-xs text-slate-200">
                              {state.muted ? '0%' : `${state.volume}%`}
                            </span>
                            {ch.testable ? (
                              <button
                                type="button"
                                onClick={() => audioEngine.testChannel(ch.key)}
                                className="px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                              >
                                Tester le son
                              </button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <SettingRow
                  title="Ambiance DEFCON dynamique"
                  description="Fait évoluer la tension sonore selon le niveau DEFCON (5 à 1) et les guerres actives."
                >
                  <SwitchButton
                    checked={settings.audio.dynamicDefconAudio}
                    onChange={(dynamicDefconAudio) => updateAudio({ dynamicDefconAudio })}
                    ariaLabel="Activer l'ambiance DEFCON dynamique"
                  />
                </SettingRow>

                <SettingRow
                  title="Spatialisation stéréo de la carte"
                  description="Place les alertes et événements entre gauche et droite selon leur position horizontale."
                >
                  <SwitchButton
                    checked={settings.audio.spatialStereo}
                    onChange={(spatialStereo) => updateAudio({ spatialStereo })}
                    ariaLabel="Activer la spatialisation stéréo"
                  />
                </SettingRow>

                <SettingRow
                  title="Couper le son hors focus"
                  description="Rend le jeu muet automatiquement lorsque la fenêtre perd le focus."
                >
                  <SwitchButton
                    checked={settings.audio.muteOnBlur}
                    onChange={(muteOnBlur) => updateAudio({ muteOnBlur })}
                    ariaLabel="Couper le son quand la fenêtre perd le focus"
                  />
                </SettingRow>

                <SettingRow
                  title="Compresseur dynamique master"
                  description="Évite toute saturation lors des alertes simultanées (DynamicsCompressorNode)."
                >
                  <SwitchButton
                    checked={settings.audio.compressorEnabled}
                    onChange={(compressorEnabled) => updateAudio({ compressorEnabled })}
                    ariaLabel="Activer le compresseur master"
                  />
                </SettingRow>

                <SettingRow
                  title="Studio Hymnes (249 pays × 9 idéologies)"
                  description="Écoutez et prévisualisez les hymnes orchestraux procéduraux de chaque régime."
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      window.__HEGEMONIE_UI_ACTIONS__?.openAnthemStudio?.();
                    }}
                    className="px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-600/20 hover:bg-sky-600/30 text-xs font-semibold text-sky-200 whitespace-nowrap transition-colors"
                  >
                    Ouvrir le Studio
                  </button>
                </SettingRow>
              </div>
            ) : null}

            {/* ==================== ONGLET CONTRÔLES & SYSTÈME ==================== */}
            {activeTab === 'system' ? (
              <div>
                <SettingRow
                  title="Lissage de caméra (inertie)"
                  description="Glissement fluide lors du déplacement et du zoom sur la carte."
                >
                  <SwitchButton
                    checked={settings.system.cameraSmoothing}
                    onChange={(cameraSmoothing) => updateSystem({ cameraSmoothing })}
                    ariaLabel="Activer le lissage de caméra"
                  />
                </SettingRow>

                <SettingRow
                  title="Sensibilité du zoom molette"
                  description="Vitesse de rapprochement à la molette ou au trackpad."
                >
                  <div className="flex items-center gap-3 w-52">
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.05}
                      value={settings.system.zoomSensitivity}
                      aria-label="Sensibilité du zoom"
                      onChange={(e) =>
                        updateSystem({ zoomSensitivity: Number(e.target.value) })
                      }
                      className="flex-1 accent-sky-500 cursor-pointer"
                    />
                    <span className="w-11 text-right font-mono tabular-nums text-xs text-slate-200">
                      {settings.system.zoomSensitivity.toFixed(2)}×
                    </span>
                  </div>
                </SettingRow>

                <SettingRow
                  title="Délai d’affichage des infobulles"
                  description="Temps de survol avant l’ouverture des infobulles détaillées."
                >
                  <SegmentedControl
                    ariaLabel="Délai des infobulles"
                    value={settings.system.tooltipDelayMs}
                    options={TOOLTIP_DELAY_OPTIONS.map((v) => ({
                      value: v,
                      label: v === 0 ? 'Immédiat' : `${v} ms`,
                    }))}
                    onChange={(tooltipDelayMs) => updateSystem({ tooltipDelayMs })}
                  />
                </SettingRow>

                <SettingRow
                  title="Afficher le moniteur de performances"
                  description="Affiche FPS, temps d’image (ms), mémoire et résolution en bas à gauche."
                >
                  <SwitchButton
                    checked={settings.system.showPerfOverlay}
                    onChange={(showPerfOverlay) => updateSystem({ showPerfOverlay })}
                    ariaLabel="Afficher l'overlay de performances"
                  />
                </SettingRow>

                <SettingRow
                  title="Retours haptiques mobiles"
                  description="Micro-vibrations tactiles discrètes sur mobile lors des sélections de pays, validations et alertes."
                >
                  <SwitchButton
                    checked={settings.system.haptics}
                    onChange={(haptics) => updateSystem({ haptics })}
                    ariaLabel="Activer les retours haptiques mobiles"
                  />
                </SettingRow>

                <SettingRow
                  title="Intervalle de sauvegarde automatique"
                  description="Fréquence d’enregistrement automatique durant une campagne (sans altérer le format de sauvegarde)."
                >
                  <SegmentedControl
                    ariaLabel="Intervalle d'autosave"
                    value={settings.system.autoSaveIntervalTurns}
                    options={AUTOSAVE_INTERVAL_OPTIONS.map((v) => ({
                      value: v,
                      label: v === 0 ? 'Désactivée' : v === 1 ? 'Chaque tour' : `Tous les ${v} tours`,
                    }))}
                    onChange={(autoSaveIntervalTurns) =>
                      updateSystem({ autoSaveIntervalTurns })
                    }
                  />
                </SettingRow>

                {/* Raccourcis remappables */}
                <div className="py-4 border-b border-slate-800/80">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">Raccourcis clavier</h3>
                      <p className="text-xs text-slate-400">
                        Cliquez sur un raccourci puis appuyez sur la nouvelle touche (Échap pour annuler).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        window.__HEGEMONIE_UI_ACTIONS__?.openShortcutsModal?.();
                      }}
                      className="px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      Guide complet
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(Object.keys(KEYBIND_LABELS) as KeybindAction[]).map((action) => {
                      const isCapturing = capturingKey === action;
                      return (
                        <div
                          key={action}
                          className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2"
                        >
                          <span className="text-xs text-slate-200 truncate">
                            {KEYBIND_LABELS[action]}
                          </span>
                          <button
                            type="button"
                            onClick={() => setCapturingKey(isCapturing ? null : action)}
                            className={`px-2.5 py-1 rounded border font-mono text-xs whitespace-nowrap shrink-0 transition-colors ${
                              isCapturing
                                ? 'border-sky-400 bg-sky-600/25 text-sky-200'
                                : 'border-slate-700 bg-slate-800 text-slate-100 hover:border-slate-500'
                            }`}
                          >
                            {isCapturing
                              ? 'Appuyez…'
                              : formatKeybindLabel(settings.system.keybinds[action])}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stockage IndexedDB & Configuration JSON */}
                <div className="pt-4">
                  <h3 className="text-sm font-semibold text-white mb-1">
                    Stockage & portabilité
                  </h3>
                  <p className="text-xs text-slate-400 mb-3 font-mono tabular-nums">
                    Adaptateur actif :{' '}
                    {storageUsage
                      ? storageUsage.backend === 'indexeddb'
                        ? 'IndexedDB (repli localStorage prêt)'
                        : 'localStorage'
                      : 'Vérification…'}
                    {storageUsage && storageUsage.usedBytes !== null
                      ? ` · ${(storageUsage.usedBytes / (1024 * 1024)).toFixed(2)} Mo utilisés`
                      : ''}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors"
                    >
                      Exporter réglages JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors"
                    >
                      Importer réglages JSON
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleBackupIndexedDb()}
                      className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 whitespace-nowrap transition-colors"
                    >
                      Archiver dans IndexedDB
                    </button>
                    {onOpenLocalVault ? (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenLocalVault();
                        }}
                        className="px-3 py-1.5 rounded-lg border border-sky-500/50 bg-sky-600/20 hover:bg-sky-600/30 text-xs font-medium text-sky-200 whitespace-nowrap transition-colors"
                      >
                        Ouvrir le Coffre local
                      </button>
                    ) : null}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </div>
                </div>

                <DeveloperExportControls variant="settings" />
              </div>
            ) : null}
          </div>

          {/* Pied de modale */}
          <footer className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-t border-slate-800 bg-[#0F172A]">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-rose-500/60 hover:text-rose-300 text-xs font-medium text-slate-300 whitespace-nowrap transition-colors"
            >
              Réinitialiser par défaut
            </button>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Enregistrement automatique dans hegemonie2026_engine_settings_v1
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white whitespace-nowrap transition-colors"
              >
                Appliquer & fermer
              </button>
            </div>
          </footer>
        </div>
      </div>
    );
  }
);
SettingsModal.displayName = 'SettingsModal';
