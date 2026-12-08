import type {
  LocalSavesOverview,
  SaveSlotMeta,
  SaveStorageProvider,
} from '../../types/game';

export const SAVE_STORAGE_KEY = 'hegemonie2026_ordremondial_saves_v1';
export const AUTOSAVE_STORAGE_KEY = 'hegemonie2026_ordremondial_autosave_v1';
export const PANTHEON_STORAGE_KEY = 'hegemonie2026_pantheon_v1';
export const CURRENT_SAVE_SCHEMA_VERSION = 8;

const ATLAS_IDB_NAME = 'hegemonie2026_atlas_cache_v1';

export const MAX_SAVE_IMPORT_BYTES = 8 * 1024 * 1024;
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripDangerousKeys<T>(val: T, depth = 0, maxDepth = 32): T {
  if (depth > maxDepth) {
    throw new RangeError('JSON max nesting depth exceeded');
  }
  if (val === null || val === undefined || typeof val !== 'object') {
    return val;
  }
  if (Array.isArray(val)) {
    return val.map((item) => stripDangerousKeys(item, depth + 1, maxDepth)) as unknown as T;
  }
  const clean: Record<string, unknown> = {};
  for (const key of Object.keys(val as Record<string, unknown>)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    clean[key] = stripDangerousKeys((val as Record<string, unknown>)[key], depth + 1, maxDepth);
  }
  return clean as T;
}

function safeParseJson<T>(raw: string | null, fallback: T, maxBytes = MAX_SAVE_IMPORT_BYTES): T {
  if (!raw || (maxBytes > 0 && raw.length > maxBytes)) return fallback;
  try {
    const parsed = JSON.parse(raw, (key, value) => (DANGEROUS_KEYS.has(key) ? undefined : value));
    return stripDangerousKeys(parsed as T, 0, 32);
  } catch {
    return fallback;
  }
}

function isStructurallyValidSaveEntry(entry: unknown): boolean {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
  const obj = entry as Record<string, unknown>;
  const payload = obj.payload;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  const p = payload as Record<string, unknown>;
  if (typeof p.playerId !== 'string' || p.playerId.length < 2 || p.playerId.length > 8) return false;
  if (typeof p.turn !== 'number' || !Number.isFinite(p.turn) || p.turn < 1 || p.turn > 12000) {
    return false;
  }
  const st = p.stats as Record<string, unknown> | undefined;
  if (!st || typeof st !== 'object' || Array.isArray(st)) return false;
  for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
    const v = st[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 100) return false;
  }
  return true;
}

function estimateJsonBytes(value: unknown): number {
  if (value === null || value === undefined) return 0;
  try {
    return new TextEncoder().encode(JSON.stringify(value)).length;
  } catch {
    try {
      return JSON.stringify(value).length;
    } catch {
      return 0;
    }
  }
}

function formatSavedDate(ts: unknown): string {
  if (typeof ts !== 'number' && typeof ts !== 'string') return 'Date inconnue';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'Date inconnue';
  return d.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function normalizeUnsignedDefconSaveEntry(entry: unknown): unknown {
  if (!entry || typeof entry !== 'object') return entry;
  const obj = entry as Record<string, unknown>;
  // Never mutate signed payloads before integrity verification; loadSaveEntryDirect performs soft migration on load.
  if (typeof obj.checksum === 'string' && obj.checksum.length > 0) {
    return entry;
  }
  const payload = (obj.payload && typeof obj.payload === 'object'
    ? obj.payload
    : null) as Record<string, unknown> | null;
  if (!payload) return entry;
  const tension =
    typeof payload.defconTension === 'number' && Number.isFinite(payload.defconTension)
      ? Math.max(0, Math.min(100, Math.round(payload.defconTension)))
      : 14;
  if (!payload.defconSystem || typeof payload.defconSystem !== 'object') {
    payload.defconSystem = {
      doctrine: 'deterrence',
      programStage: 0,
      programDetected: false,
      warheads: 0,
      readiness: tension >= 85 ? 'hair_trigger' : tension >= 45 ? 'elevated' : 'normal',
      crisisCountdown: 0,
      falloutZones: [],
      nuclearStrikesCount: payload.nukeUsed ? 1 : 0,
      nuclearWinterTurns: 0,
      treatyActiveTurns: 0,
      deterrenceDrillTurns: 0,
      hotlineCooldown: 0,
      treatyCooldown: 0,
      drillCooldown: 0,
      programCooldown: 0,
      tensionFrac: 0,
      history: [tension],
    };
  }
  return entry;
}

function toSlotMeta(entry: unknown, slotIndex: number | 'auto'): SaveSlotMeta | null {
  if (!entry || typeof entry !== 'object') return null;
  const obj = entry as Record<string, unknown>;
  const payload = (obj.payload && typeof obj.payload === 'object'
    ? obj.payload
    : obj) as Record<string, unknown>;
  const meta = (obj.meta && typeof obj.meta === 'object'
    ? obj.meta
    : {}) as Record<string, unknown>;
  const campaignRules = (payload.campaignRules && typeof payload.campaignRules === 'object'
    ? payload.campaignRules
    : null) as Record<string, unknown> | null;

  const countryName = String(
    meta.countryName ?? obj.countryName ?? payload.playerName ?? payload.playerId ?? 'Nation'
  );
  const countryId = String(meta.playerId ?? payload.playerId ?? '');
  const turn = Number(meta.turn ?? obj.turn ?? payload.turn ?? 1);
  const dateLabel = String(meta.dateLabel ?? obj.dateLabel ?? `Tour ${turn}`);
  const savedAt = formatSavedDate(obj.updatedAtMs ?? obj.savedAt ?? meta.savedAt ?? Date.now());
  const ironman = Boolean(meta.ironman ?? campaignRules?.ironman ?? payload.ironman ?? false);
  const integrityCompromised = Boolean(
    payload.integrityCompromised ?? meta.integrityCompromised ?? false
  );
  const difficulty = String(meta.difficulty ?? payload.difficulty ?? 'normal');
  const regime = String(meta.regimeLabel ?? meta.regime ?? payload.regime ?? '');
  const scenario = String(meta.scenario ?? payload.scenario ?? '');
  const rawVer = Number(obj.version ?? meta.version ?? 1);
  const schemaVersion = Number.isFinite(rawVer) && rawVer > 0 ? Math.round(rawVer) : 1;

  return {
    slotIndex,
    label: slotIndex === 'auto' ? 'Sauvegarde automatique' : `Emplacement ${slotIndex + 1}`,
    countryName,
    countryId,
    turn,
    dateLabel,
    savedAt,
    ironman,
    integrityCompromised,
    difficulty,
    regime,
    scenario,
    schemaVersion,
    needsMigration: schemaVersion < CURRENT_SAVE_SCHEMA_VERSION,
    bytes: estimateJsonBytes(entry),
    raw: entry,
  };
}

function countPantheonRecords(raw: unknown): number {
  if (!raw) return 0;
  if (Array.isArray(raw)) return raw.length;
  if (typeof raw === 'object') {
    const obj = raw as { records?: unknown[]; entries?: unknown[] };
    if (Array.isArray(obj.records)) return obj.records.length;
    if (Array.isArray(obj.entries)) return obj.entries.length;
  }
  return 0;
}

export class LocalSaveRepository implements SaveStorageProvider {
  public readonly kind = 'local-json' as const;

  public readRawSlots(): Array<unknown | null> {
    const parsed = safeParseJson<unknown>(localStorage.getItem(SAVE_STORAGE_KEY), [null, null, null]);
    if (!Array.isArray(parsed)) return [null, null, null];
    return [
      normalizeUnsignedDefconSaveEntry(parsed[0] ?? null),
      normalizeUnsignedDefconSaveEntry(parsed[1] ?? null),
      normalizeUnsignedDefconSaveEntry(parsed[2] ?? null),
    ];
  }

  public readRawAutoSave(): unknown | null {
    return normalizeUnsignedDefconSaveEntry(
      safeParseJson<unknown | null>(localStorage.getItem(AUTOSAVE_STORAGE_KEY), null)
    );
  }

  public readRawPantheon(): unknown | null {
    return safeParseJson<unknown | null>(localStorage.getItem(PANTHEON_STORAGE_KEY), null);
  }

  public getOverview(): LocalSavesOverview {
    const rawSlots = this.readRawSlots();
    const rawAuto = this.readRawAutoSave();
    const slots = rawSlots.map((entry, idx) => toSlotMeta(entry, idx));
    const autoSave = toSlotMeta(rawAuto, 'auto');

    const rawSlotsStr = localStorage.getItem(SAVE_STORAGE_KEY) ?? '';
    const rawAutoStr = localStorage.getItem(AUTOSAVE_STORAGE_KEY) ?? '';
    const rawPantheonStr = localStorage.getItem(PANTHEON_STORAGE_KEY) ?? '';
    const pantheonData = safeParseJson<unknown>(rawPantheonStr, null);

    const slotsBytes = rawSlotsStr.length;
    const autoSaveBytes = rawAutoStr.length;
    const pantheonBytes = rawPantheonStr.length;

    return {
      slots,
      autoSave,
      usedSlots: slots.filter(Boolean).length,
      totalBytes: slotsBytes + autoSaveBytes + pantheonBytes,
      slotsBytes,
      autoSaveBytes,
      pantheonBytes,
      pantheonRecords: countPantheonRecords(pantheonData),
    };
  }

  public exportBundleJson(): string {
    const bundle = {
      format: 'hegemonie2026_local_bundle_v2',
      schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      slots: this.readRawSlots(),
      autosave: this.readRawAutoSave(),
      pantheon: this.readRawPantheon(),
    };
    return JSON.stringify(bundle, null, 2);
  }

  public triggerJsonDownload(filenamePrefix = 'hegemonie2026_coffre'): void {
    const json = this.exportBundleJson();
    this.downloadJsonText(json, filenamePrefix);
  }

  public triggerSlotJsonDownload(slotIndex: number | 'auto'): boolean {
    const entry =
      slotIndex === 'auto' ? this.readRawAutoSave() : (this.readRawSlots()[slotIndex] ?? null);
    if (!entry) return false;
    const meta = toSlotMeta(entry, slotIndex);
    const code = (meta?.countryId || 'campagne').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const turnTag = meta ? `t${meta.turn}` : 'save';
    const prefix =
      slotIndex === 'auto'
        ? `hegemonie2026_auto_${code}_${turnTag}`
        : `hegemonie2026_slot${slotIndex + 1}_${code}_${turnTag}`;
    this.downloadJsonText(JSON.stringify(entry, null, 2), prefix);
    return true;
  }

  private downloadJsonText(json: string, filenamePrefix: string): void {
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filenamePrefix}_${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private emitSavesUpdated(): void {
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
      try {
        window.dispatchEvent(new CustomEvent('hegemonie:saves-updated'));
      } catch {
        // ignore
      }
    }
  }

  public importBundleJson(jsonText: string): {
    importedSlots: number;
    importedAuto: boolean;
    importedPantheon: number;
    errors: string[];
  } {
    const errors: string[] = [];
    if (typeof jsonText !== 'string' || jsonText.length === 0) {
      return {
        importedSlots: 0,
        importedAuto: false,
        importedPantheon: 0,
        errors: ['Fichier JSON vide.'],
      };
    }
    if (jsonText.length > MAX_SAVE_IMPORT_BYTES) {
      return {
        importedSlots: 0,
        importedAuto: false,
        importedPantheon: 0,
        errors: ['Fichier trop volumineux (limite de sécurité : 8 Mo).'],
      };
    }

    const parsed = safeParseJson<unknown>(jsonText, null, MAX_SAVE_IMPORT_BYTES);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        importedSlots: 0,
        importedAuto: false,
        importedPantheon: 0,
        errors: ['Fichier JSON invalide, corrompu ou structure non reconnue.'],
      };
    }

    const obj = parsed as Record<string, unknown>;
    const currentSlots = this.readRawSlots();
    let importedSlots = 0;
    let importedAuto = false;
    let importedPantheon = 0;
    let rejectedEntries = 0;

    // Rétrocompatibilité complète :
    // - hegemonie2026_local_bundle_v2 (schemaVersion: 8, slots + autosave + pantheon)
    // - hegemonie2026_local_bundle_v1 (slots + autosave)
    // - hegemonie2026-saves v5 (slots)
    // - capture unitaire { meta, payload }
    if (Array.isArray(obj.slots)) {
      const nextSlots = [0, 1, 2].map((idx) => {
        const candidate = (obj.slots as unknown[])[idx];
        if (candidate && typeof candidate === 'object') {
          if (isStructurallyValidSaveEntry(candidate)) {
            importedSlots += 1;
            return normalizeUnsignedDefconSaveEntry(candidate);
          }
          rejectedEntries += 1;
        }
        return currentSlots[idx];
      });
      if (importedSlots > 0) {
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(nextSlots));
      }
    } else if (obj.payload && typeof obj.payload === 'object') {
      if (isStructurallyValidSaveEntry(obj)) {
        const targetIdx = currentSlots.findIndex((s) => !s);
        const idx = targetIdx >= 0 ? targetIdx : 0;
        currentSlots[idx] = normalizeUnsignedDefconSaveEntry(obj);
        localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(currentSlots));
        importedSlots = 1;
      } else {
        rejectedEntries += 1;
      }
    }

    if (obj.autosave && typeof obj.autosave === 'object') {
      if (isStructurallyValidSaveEntry(obj.autosave)) {
        localStorage.setItem(
          AUTOSAVE_STORAGE_KEY,
          JSON.stringify(normalizeUnsignedDefconSaveEntry(obj.autosave))
        );
        importedAuto = true;
      } else {
        rejectedEntries += 1;
      }
    }

    if (obj.pantheon && typeof obj.pantheon === 'object') {
      const pObj = obj.pantheon as Record<string, unknown>;
      const hasValidPantheonStats =
        typeof pObj.bestScore === 'number' ||
        typeof pObj.gamesPlayed === 'number' ||
        typeof pObj.totalVictories === 'number';
      const incomingCount = countPantheonRecords(obj.pantheon);
      if (incomingCount > 0 || hasValidPantheonStats) {
        localStorage.setItem(PANTHEON_STORAGE_KEY, JSON.stringify(obj.pantheon));
        importedPantheon = Math.max(incomingCount, hasValidPantheonStats ? 1 : 0);
      }
    }

    if (importedSlots === 0 && !importedAuto && importedPantheon === 0) {
      errors.push(
        rejectedEntries > 0
          ? 'Import bloqué : la structure ou les bornes de cette sauvegarde sont invalides.'
          : 'Aucune campagne compatible trouvée dans ce fichier JSON.'
      );
    } else {
      this.emitSavesUpdated();
    }

    return { importedSlots, importedAuto, importedPantheon, errors };
  }

  public clearSlot(slotIndex: number): void {
    if (slotIndex < 0 || slotIndex > 2) return;
    const slots = this.readRawSlots();
    slots[slotIndex] = null;
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(slots));
    this.emitSavesUpdated();
  }

  public clearAutoSave(): void {
    localStorage.removeItem(AUTOSAVE_STORAGE_KEY);
    this.emitSavesUpdated();
  }

  public async clearAtlasIndexedDbCache(): Promise<boolean> {
    if (typeof indexedDB === 'undefined') return false;
    return await new Promise<boolean>((resolve) => {
      try {
        const req = indexedDB.deleteDatabase(ATLAS_IDB_NAME);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
        req.onblocked = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }
}

export const localSaveRepository = new LocalSaveRepository();
