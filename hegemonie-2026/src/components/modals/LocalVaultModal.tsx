import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  HardDrive,
  Layers,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  MAX_SAVE_IMPORT_BYTES,
  localSaveRepository,
} from '../../game/persistence/localSaveRepository';
import { engineBridge } from '../../game/runtime/engineLoader';
import { extensionRegistry } from '../../game/extensions/registry';
import type { LocalSavesOverview, RuntimeSnapshot } from '../../types/game';

interface LocalVaultModalProps {
  open: boolean;
  onClose: () => void;
}

const TYPICAL_STORAGE_QUOTA_BYTES = 5 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

function pluralFr(count: number, singular: string, plural?: string): string {
  return `${count} ${Math.abs(count) <= 1 ? singular : (plural ?? `${singular}s`)}`;
}

const SCENARIO_LABELS: Record<string, string> = {
  multipolar: 'Multipolaire 2026',
  coldwar: 'Nouvelle Guerre Froide',
  powderkeg: 'Poudrière Mondiale',
  fragmented: 'Monde Fragmenté',
};

export const LocalVaultModal: React.FC<LocalVaultModalProps> = ({ open, onClose }) => {
  const [activeTab, setActiveTab] = useState<'saves' | 'architecture'>('saves');
  const [overview, setOverview] = useState<LocalSavesOverview>(() =>
    localSaveRepository.getOverview()
  );
  const [snapshot, setSnapshot] = useState<RuntimeSnapshot | null>(() =>
    engineBridge.getSnapshot()
  );
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'good' | 'warn' | 'info';
    text: string;
  } | null>(null);
  const [pendingDeleteKey, setPendingDeleteKey] = useState<string | null>(null);
  const [atlasResetPending, setAtlasResetPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshAll = () => {
    setOverview(localSaveRepository.getOverview());
    setSnapshot(engineBridge.getSnapshot());
  };

  useEffect(() => {
    if (!open) return;
    setPendingDeleteKey(null);
    const renewed = engineBridge.getRuntime()?.renewLocalSaves?.() ?? 0;
    refreshAll();
    if (renewed > 0) {
      setStatusMessage({
        tone: 'info',
        text: `${pluralFr(renewed, 'sauvegarde ancienne renouvelée', 'sauvegardes anciennes renouvelées')} automatiquement vers le schéma v${CURRENT_SAVE_SCHEMA_VERSION} (rétrocompatibilité préservée).`,
      });
    }
    const unsub = engineBridge.subscribe(refreshAll);
    const onSavesUpdated = () => refreshAll();
    const onStorage = () => {
      engineBridge.getRuntime()?.renewLocalSaves?.();
      refreshAll();
    };
    const onFocus = () => refreshAll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingDeleteKey) {
          setPendingDeleteKey(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('hegemonie:saves-updated', onSavesUpdated);
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    window.addEventListener('keydown', onKey);
    return () => {
      unsub();
      window.removeEventListener('hegemonie:saves-updated', onSavesUpdated);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, pendingDeleteKey]);

  const modules = engineBridge.getModulesManifest();
  const extensions = extensionRegistry.list();

  const totalEngineBytes = useMemo(
    () => modules.reduce((acc, m) => acc + (m.bytes || 0), 0),
    [modules]
  );

  if (!open) return null;

  const canSaveActive = Boolean(snapshot && snapshot.started && !snapshot.ended);
  const canManualSave = canSaveActive && !snapshot?.ironman;
  const quotaPct = Math.min(100, Math.max(0.4, (overview.totalBytes / TYPICAL_STORAGE_QUOTA_BYTES) * 100));

  const handleExportAll = () => {
    engineBridge.getRuntime()?.renewLocalSaves?.();
    refreshAll();
    localSaveRepository.triggerJsonDownload();
    setStatusMessage({
      tone: 'good',
      text: `Archive complète exportée au format unifié local_bundle_v2 (schéma v${CURRENT_SAVE_SCHEMA_VERSION} · 3 emplacements, autosave et Panthéon).`,
    });
  };

  const handleExportSlot = (slotIdx: number | 'auto', label: string) => {
    const ok = localSaveRepository.triggerSlotJsonDownload(slotIdx);
    setStatusMessage(
      ok
        ? { tone: 'good', text: `${label} exportée au format .json.` }
        : { tone: 'warn', text: `Impossible d’exporter ${label.toLowerCase()}.` }
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_SAVE_IMPORT_BYTES) {
      setStatusMessage({
        tone: 'warn',
        text: 'Import refusé : le fichier dépasse la limite de sécurité de 8 Mo.',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = localSaveRepository.importBundleJson(text);
      if (result.errors.length > 0) {
        setStatusMessage({ tone: 'warn', text: result.errors.join(' ') });
      } else {
        const parts: string[] = [];
        if (result.importedSlots > 0) {
          parts.push(pluralFr(result.importedSlots, 'emplacement', 'emplacements'));
        }
        if (result.importedAuto) {
          parts.push('sauvegarde automatique');
        }
        if (result.importedPantheon > 0) {
          parts.push(`${pluralFr(result.importedPantheon, 'record', 'records')} du Panthéon`);
        }
        const renewed = engineBridge.getRuntime()?.renewLocalSaves?.() ?? 0;
        engineBridge.getRuntime()?.refreshSavesUI();
        refreshAll();
        const renewText =
          renewed > 0
            ? ` ${pluralFr(renewed, 'sauvegarde migrée', 'sauvegardes migrées')} automatiquement vers v${CURRENT_SAVE_SCHEMA_VERSION}.`
            : ` Rétrocompatibilité v5/v1/v2 active (schéma v${CURRENT_SAVE_SCHEMA_VERSION}).`;
        setStatusMessage({
          tone: 'good',
          text: `Importation réussie : ${parts.join(' · ')}.${renewText}`,
        });
      }
    };
    reader.onerror = () => {
      setStatusMessage({ tone: 'warn', text: 'Impossible de lire ce fichier local.' });
    };
    reader.readAsText(file);
  };

  const handleQuickAutoSave = () => {
    const rt = engineBridge.getRuntime();
    if (!rt || !rt.saveAutoNow) return;
    const ok = rt.saveAutoNow();
    if (ok) {
      rt.refreshSavesUI();
      refreshAll();
      setStatusMessage({
        tone: 'good',
        text: `Sauvegarde automatique actualisée (${snapshot?.playerName} · Tour ${snapshot?.turn}).`,
      });
    } else {
      setStatusMessage({
        tone: 'warn',
        text: 'Aucune campagne active à enregistrer.',
      });
    }
  };

  const handleSaveToSlot = (slotIdx: number) => {
    const rt = engineBridge.getRuntime();
    if (!rt || !rt.saveToSlot) return;
    if (snapshot?.ironman) {
      setStatusMessage({
        tone: 'warn',
        text: 'Mode Ironman actif : les emplacements manuels sont verrouillés, seule la sauvegarde automatique est autorisée.',
      });
      return;
    }
    const ok = rt.saveToSlot(slotIdx);
    if (ok) {
      setPendingDeleteKey(null);
      rt.refreshSavesUI();
      refreshAll();
      setStatusMessage({
        tone: 'good',
        text: `Campagne enregistrée dans l’emplacement ${slotIdx + 1} (schéma v${CURRENT_SAVE_SCHEMA_VERSION}).`,
      });
    }
  };

  const handleLoadEntry = (rawEntry: unknown) => {
    const rt = engineBridge.getRuntime();
    if (!rt) return;
    const loaded = rt.loadSaveEntry(rawEntry);
    if (loaded !== false) {
      onClose();
    } else {
      setStatusMessage({
        tone: 'warn',
        text: 'Impossible de restaurer cette sauvegarde (format invalide ou incomplet).',
      });
    }
  };

  const handleDeleteSlot = (slotIdx: number | 'auto', key: string) => {
    if (pendingDeleteKey !== key) {
      setPendingDeleteKey(key);
      return;
    }
    setPendingDeleteKey(null);
    if (slotIdx === 'auto') {
      localSaveRepository.clearAutoSave();
    } else {
      localSaveRepository.clearSlot(slotIdx);
    }
    engineBridge.getRuntime()?.refreshSavesUI();
    refreshAll();
    setStatusMessage({
      tone: 'info',
      text:
        slotIdx === 'auto'
          ? 'Sauvegarde automatique supprimée.'
          : `Emplacement ${slotIdx + 1} vidé.`,
    });
  };

  const handleClearAtlasCache = async () => {
    setAtlasResetPending(true);
    const ok = await localSaveRepository.clearAtlasIndexedDbCache();
    setAtlasResetPending(false);
    setStatusMessage({
      tone: ok ? 'good' : 'warn',
      text: ok
        ? 'Cache IndexedDB de l’Atlas HD vidé. Il sera retéléchargé au prochain chargement en ligne.'
        : 'Impossible de vider le cache IndexedDB actuellement (base en cours d’utilisation).',
    });
  };

  const cardsAndDispatchesTotal =
    snapshot && snapshot.decisionCardsCount > 0
      ? snapshot.decisionCardsCount + (snapshot.urgentDispatchesCount || 0)
      : null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-md p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Coffre local JSON et socle modulaire"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] sm:max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl border border-white/15 border-b-0 sm:border-b bg-[#0F1526]/98 p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:p-6 text-slate-100 shadow-2xl flex flex-col gap-4 sm:gap-5">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5 sm:pb-4">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-white">
              Coffre Local &amp; Socle Modulaire
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
              <span>Stockage navigateur local</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{overview.usedSlots}/3 emplacements</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatBytes(overview.totalBytes)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Schéma v{snapshot?.saveSchemaVersion ?? CURRENT_SAVE_SCHEMA_VERSION}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl sm:rounded-lg border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-white/5 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => {
              setActiveTab('saves');
              setPendingDeleteKey(null);
            }}
            className={`flex-1 min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'saves'
                ? 'bg-[#0A84FF] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <HardDrive className="h-3.5 w-3.5" />
            <span>Sauvegardes &amp; JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('architecture');
              setPendingDeleteKey(null);
            }}
            className={`flex-1 min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'architecture'
                ? 'bg-[#0A84FF] text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Socle &amp; Modules ({modules.length})</span>
          </button>
        </div>

        {statusMessage && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
              statusMessage.tone === 'good'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : statusMessage.tone === 'warn'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-sky-500/35 bg-sky-500/10 text-sky-200'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {activeTab === 'saves' ? (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 sm:px-4">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Archive portable JSON</div>
                <div className="text-xs text-slate-400">
                  Exportez ou restaurez vos 3 emplacements, votre sauvegarde automatique et votre Panthéon.
                </div>
              </div>
              <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleExportAll}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg bg-[#0A84FF] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-opacity hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exporter tout</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Importer JSON</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleImportFile}
                />
              </div>
            </div>

            {canSaveActive && snapshot && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-sky-500/[0.07] px-4 py-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">
                    Session en cours · {snapshot.playerName}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-slate-300">
                    <span className="font-mono tabular-nums">Tour {snapshot.turn}</span>
                    <span aria-hidden="true">·</span>
                    <span>{snapshot.regime}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">DEFCON {snapshot.defcon}</span>
                    {snapshot.ironman && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300">Ironman</span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleQuickAutoSave}
                  className="inline-flex min-h-[40px] sm:min-h-0 items-center justify-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-100 whitespace-nowrap transition-colors hover:bg-sky-500/30"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Actualiser autosave</span>
                </button>
              </div>
            )}

            <div className="flex flex-col divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
              {[overview.autoSave, ...overview.slots].map((slot, idx) => {
                const isAuto = idx === 0;
                const slotKey = isAuto ? 'auto' : `slot-${idx - 1}`;
                const slotLabel = isAuto ? 'Sauvegarde automatique' : `Emplacement ${idx}`;
                const isConfirmingDelete = pendingDeleteKey === slotKey;
                const scenarioName = slot?.scenario ? SCENARIO_LABELS[slot.scenario] : '';

                return (
                  <div
                    key={slotKey}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm font-semibold text-white">
                        <span>{slot ? slot.countryName : slotLabel}</span>
                        {slot && (
                          <span className="text-xs font-normal text-slate-400 font-mono tabular-nums">
                            · {slot.dateLabel} · Tour {slot.turn}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                        <span>{slotLabel}</span>
                        {scenarioName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{scenarioName}</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {slot ? slot.savedAt : 'Vide'}
                        </span>
                        {slot && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{formatBytes(slot.bytes)}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                slot.needsMigration
                                  ? 'text-amber-300 font-mono tabular-nums'
                                  : 'text-slate-300 font-mono tabular-nums'
                              }
                            >
                              {slot.needsMigration
                                ? `v${slot.schemaVersion} (migration auto)`
                                : `v${slot.schemaVersion}`}
                            </span>
                          </>
                        )}
                        {slot?.ironman && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-300">Ironman</span>
                          </>
                        )}
                        {slot && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                slot.integrityCompromised ? 'text-rose-300' : 'text-emerald-300'
                              }
                            >
                              {slot.integrityCompromised ? 'Modifiée' : 'Intégrité vérifiée'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 w-full sm:w-auto justify-end">
                      {slot ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleLoadEntry(slot.raw)}
                            className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-0 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 whitespace-nowrap transition-colors hover:bg-sky-500/25"
                          >
                            Charger
                          </button>
                          {!isAuto && canManualSave && (
                            <button
                              type="button"
                              onClick={() => handleSaveToSlot(idx - 1)}
                              className="inline-flex h-10 sm:h-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10"
                              title={`Écraser ${slotLabel} avec la campagne en cours`}
                            >
                              Écraser
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleExportSlot(isAuto ? 'auto' : idx - 1, slotLabel)}
                            className="inline-flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                            aria-label={`Exporter ${slotLabel} en JSON`}
                            title={`Exporter ${slotLabel} en JSON`}
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlot(isAuto ? 'auto' : idx - 1, slotKey)}
                            className={`inline-flex h-10 sm:h-8 items-center justify-center gap-1 rounded-lg border transition-colors ${
                              isConfirmingDelete
                                ? 'border-rose-400 bg-rose-500/30 px-2.5 text-xs font-semibold text-white'
                                : 'w-10 sm:w-8 border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                            }`}
                            aria-label={
                              isConfirmingDelete
                                ? `Confirmer la suppression de ${slotLabel}`
                                : `Supprimer ${slotLabel}`
                            }
                            title={
                              isConfirmingDelete
                                ? 'Cliquer à nouveau pour confirmer'
                                : `Supprimer ${slotLabel}`
                            }
                          >
                            {isConfirmingDelete ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Confirmer</span>
                              </>
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </>
                      ) : !isAuto && canManualSave ? (
                        <button
                          type="button"
                          onClick={() => handleSaveToSlot(idx - 1)}
                          className="w-full sm:w-auto min-h-[42px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 whitespace-nowrap transition-colors hover:bg-emerald-500/25"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Sauvegarder ici</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            engineBridge.getRuntime()?.openSavesModal('save');
                          }}
                          className="w-full sm:w-auto min-h-[42px] sm:min-h-0 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 whitespace-nowrap hover:bg-white/10"
                        >
                          Ouvrir les emplacements
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-200">Empreinte stockage local</span>
                <span className="font-mono tabular-nums text-slate-400">
                  {formatBytes(overview.totalBytes)} / ~5,00 Mo ({quotaPct.toFixed(1)} %)
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#0A84FF] transition-all"
                  style={{ width: `${Math.min(100, quotaPct)}%` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-slate-400">
                <span className="font-mono tabular-nums">
                  Emplacements : {formatBytes(overview.slotsBytes)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Autosave : {formatBytes(overview.autoSaveBytes)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Panthéon ({pluralFr(overview.pantheonRecords, 'record', 'records')}) :{' '}
                  {formatBytes(overview.pantheonBytes)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Nations &amp; Territoires</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-white">
                  {snapshot?.nationsCount ?? 249}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Nations Formables</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-white">
                  {snapshot?.formablesCount ?? 25}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Cartes &amp; Dépêches</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-white">
                  {cardsAndDispatchesTotal ?? '—'}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                <div className="text-[11px] text-slate-400">Techs R&amp;D · Spatial</div>
                <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-emerald-300">
                  {snapshot && snapshot.researchTechsCount > 0
                    ? `${snapshot.researchTechsCount} · ${snapshot.spaceMilestonesCount}`
                    : `${modules.length} modules`}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-4 py-2 text-[11.5px] text-slate-400">
                <span className="font-semibold text-slate-200">
                  {modules.length} modules compilés en un chunk ES natif
                </span>
                <span className="font-mono tabular-nums">
                  Total : {formatBytes(totalEngineBytes)}
                </span>
              </div>
              <div className="divide-y divide-white/10">
                {modules.map((mod) => {
                  const sharePct =
                    totalEngineBytes > 0 ? Math.max(2, (mod.bytes / totalEngineBytes) * 100) : 0;
                  return (
                    <div
                      key={mod.id}
                      className="flex items-center justify-between gap-3 px-4 py-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate">
                          <span className="font-semibold text-white">{mod.label}</span>
                          <span className="mx-2 text-slate-500">·</span>
                          <span className="text-slate-400">{mod.domain}</span>
                        </div>
                        {totalEngineBytes > 0 && (
                          <div className="mt-1 h-0.5 w-full max-w-[220px] overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-sky-400/50"
                              style={{ width: `${Math.min(100, sharePct)}%` }}
                            />
                          </div>
                        )}
                      </div>
                      <span className="font-mono tabular-nums text-slate-400 shrink-0">
                        {formatBytes(mod.bytes)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
                  <span>
                    Socle de Persistance v{snapshot?.saveSchemaVersion ?? CURRENT_SAVE_SCHEMA_VERSION} &amp; Registre d’extensions ({pluralFr(extensions.length, 'pack', 'packs')})
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Atlas Natural Earth :{' '}
                  <span className="text-slate-200">
                    {snapshot?.atlasLoaded
                      ? 'HD 50m chargé (TopoJSON bundlé)'
                      : 'Vectoriel prêt (hydratation HD)'}
                  </span>
                </div>
                <div className="text-xs text-slate-400">
                  Intégrité &amp; Reprise :{' '}
                  <span className="text-slate-200">
                    Double sceau FNV-64 + intégrité étendue (hors état UI) · Filtrage anti-injection &amp; renouvellement auto v{CURRENT_SAVE_SCHEMA_VERSION} ·{' '}
                    {snapshot?.activeSessionStored
                      ? 'Reprise auto prête'
                      : 'Aucune session en veille'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={atlasResetPending}
                onClick={handleClearAtlasCache}
                className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 whitespace-nowrap transition-colors hover:bg-white/10 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${atlasResetPending ? 'animate-spin' : ''}`} />
                <span>Réinitialiser cache Atlas</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
