import * as topojson from 'topojson-client';
import type {
  AlliesSnapshot,
  ExtensionTargets,
  GaugeKey,
  GaugeSnapshot,
  MacroDashboardSnapshot,
  ResearchTabSnapshot,
  RuntimeControllerApi,
  RuntimeSnapshot,
} from '../../types/game';
import { extensionRegistry } from '../extensions/registry';
import {
  BRANCH_TO_CORP_SECTORS,
  CORP_SECTOR_TO_BRANCHES,
  CORPORATE_TECH_BANK,
  LEGACY_TECH_ID_MAP,
  NATIONAL_TECH_MAP,
  NATIONAL_TECHS,
  TECH_BRANCHES,
} from '../tech/techTreeData';
import {
  advanceResearchTurn,
  applyStolenPatentDiscount,
  computeTechBonuses,
  findCorporateTechByTitle,
  getAvailableTechs,
  getCorporateSectorTechSynergyPct,
  getCorporateTechForCompany,
  normalizeCompletedTechIds,
  normalizeTechId,
  simulateAiTechProgress,
} from '../tech/techEngine';

export interface DomainModuleDescriptor {
  id: string;
  label: string;
  domain: string;
  bytes: number;
}

const DEFAULT_MODULES_MANIFEST: DomainModuleDescriptor[] = [
  { id: '01-audio-fx', label: 'Audio & FX', domain: 'Synthèse WebAudio & effets tactiles', bytes: 0 },
  { id: '02-country-ideology-sounds', label: 'Catalogue Hymnes', domain: '32 puissances, 8 régions culturelles & 9 signatures', bytes: 0 },
  { id: '03-ideology-audio-manager', label: 'Moteur Hymnes', domain: 'IdeologyAudioManager, IndexedDB & crossfade 1,5s', bytes: 0 },
  { id: '04-geo-world-data', label: 'Atlas & 249 Nations', domain: 'Projection Equal Earth, TopoJSON HD & données 2026', bytes: 0 },
  { id: '05-ideologies-flags', label: 'Idéologies & Drapeaux', domain: '9 régimes, 25 formables & drapeaux procéduraux', bytes: 0 },
  { id: '06-narrative-decks', label: 'Cartes, Crises & Anti-Cheat', domain: 'Décisions enrichies, doctrines & checksum FNV-64', bytes: 0 },
  { id: '07-blocs-market-space', label: 'Blocs, Marché, R&D & Espace', domain: 'Article 5, commodités, arbre R&D 30 techs & fusée 3D', bytes: 0 },
  { id: '08-challenges-focus-saves', label: 'Entreprises, Cap & Sauvegardes', domain: 'Bourse/Luxe, missions, Panthéon & schéma v8/v9', bytes: 0 },
  { id: '09-simulation-turn', label: 'Simulation, Révolutions & 248 IA', domain: 'Boucle mensuelle, guerre civile réaliste & synchro stricte', bytes: 0 },
  { id: '10-war-strategy-engine', label: 'Guerre Stratégique Interarmées', domain: '3 secteurs, armes combinées, encerclement, météo & QG', bytes: 0 },
  { id: '11-war-diplomacy-modals', label: 'Guerre, ONU & Nation', domain: 'Conférences 100-VP, alliés, 5 Conseils & Bilan', bytes: 0 },
  { id: '12-maritime-canvas-engine', label: 'Canvas 2D, Rail & Logistique', domain: 'Routage mer/air/rail terrestre, hubs dynamiques & Auto-FPS', bytes: 0 },
  { id: '13-defcon-strategic', label: 'DEFCON, Nucléaire & Espionnage', domain: 'Course à l’armement, triade, sabotage industriel & MAD', bytes: 0 },
  { id: '14-controls-bootstrap', label: 'Contrôles, Session & Boot', domain: 'Reprise auto, raccourcis, mobile & passerelle React', bytes: 0 },
];

// Kick off chunk preload immediately when engineLoader is imported
const engineChunkPromise = import('virtual:hegemonie-engine');

type BridgeListener = () => void;

class HegemonieEngineBridge {
  private initialized = false;
  private bootError: Error | null = null;
  private runtime: RuntimeControllerApi | null = null;
  private manifest: DomainModuleDescriptor[] = DEFAULT_MODULES_MANIFEST;
  private listeners = new Set<BridgeListener>();
  private rafNotifyId: number | null = null;

  public getModulesManifest(): DomainModuleDescriptor[] {
    return this.manifest;
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  public getBootError(): Error | null {
    return this.bootError;
  }

  public getRuntime(): RuntimeControllerApi | null {
    return this.runtime;
  }

  public getSnapshot(): RuntimeSnapshot | null {
    return this.runtime ? this.runtime.getStateSnapshot() : null;
  }

  public getMacroDashboardData(): MacroDashboardSnapshot | null {
    return this.runtime && typeof this.runtime.getMacroDashboardData === 'function'
      ? this.runtime.getMacroDashboardData()
      : null;
  }

  public getGaugeSnapshot(): GaugeSnapshot | null {
    return this.runtime && typeof this.runtime.getGaugeSnapshot === 'function'
      ? this.runtime.getGaugeSnapshot()
      : null;
  }

  public getAlliesSnapshot(): AlliesSnapshot | null {
    return this.runtime && typeof this.runtime.getAlliesSnapshot === 'function'
      ? this.runtime.getAlliesSnapshot()
      : null;
  }

  public getResearchSnapshot(): ResearchTabSnapshot | null {
    return this.runtime && typeof this.runtime.getResearchSnapshot === 'function'
      ? this.runtime.getResearchSnapshot()
      : null;
  }

  public startResearchTech(techId: string): boolean {
    if (this.runtime && typeof this.runtime.startResearchTech === 'function') {
      return this.runtime.startResearchTech(techId);
    }
    return false;
  }

  public accelerateResearchTech(): boolean {
    if (this.runtime && typeof this.runtime.accelerateResearchTech === 'function') {
      return this.runtime.accelerateResearchTech();
    }
    return false;
  }

  public openIndustrialEspionage(): void {
    if (this.runtime && typeof this.runtime.openIndustrialEspionage === 'function') {
      this.runtime.openIndustrialEspionage();
    }
  }

  public openSpaceTab(): void {
    if (this.runtime && typeof this.runtime.openSpaceTab === 'function') {
      this.runtime.openSpaceTab();
    }
  }

  public openStatPopover(key: GaugeKey): void {
    if (this.runtime && typeof this.runtime.openStatPopover === 'function') {
      this.runtime.openStatPopover(key);
    }
  }

  public focusCountry(nationId: string, openInspect = true): void {
    if (this.runtime && typeof this.runtime.focusCountry === 'function') {
      this.runtime.focusCountry(nationId, openInspect);
    }
  }

  public subscribe(listener: BridgeListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  public notifyCoalesced(): void {
    if (this.listeners.size === 0) return;
    if (typeof requestAnimationFrame !== 'function') {
      this.notify();
      return;
    }
    if (this.rafNotifyId !== null) return;
    this.rafNotifyId = requestAnimationFrame(() => {
      this.rafNotifyId = null;
      this.notify();
    });
  }

  public bootOnce(onError?: (err: Error) => void): void {
    if (this.initialized) return;
    this.initialized = true;

    const win = window as unknown as {
      topojson?: typeof topojson;
      __HEGEMONIE_BRIDGE__?: HegemonieEngineBridge;
    };
    win.topojson = topojson;
    if (!Object.prototype.hasOwnProperty.call(window, '__HEGEMONIE_BRIDGE__')) {
      Object.defineProperty(window, '__HEGEMONIE_BRIDGE__', {
        value: this,
        writable: false,
        configurable: false,
        enumerable: false,
      });
    }

    const bridgeHost = {
      techSystem: {
        TECH_BRANCHES,
        NATIONAL_TECHS,
        NATIONAL_TECH_MAP,
        LEGACY_TECH_ID_MAP,
        CORPORATE_TECH_BANK,
        BRANCH_TO_CORP_SECTORS,
        CORP_SECTOR_TO_BRANCHES,
        normalizeTechId,
        normalizeCompletedTechIds,
        applyStolenPatentDiscount,
        computeTechBonuses,
        getAvailableTechs,
        advanceResearchTurn,
        simulateAiTechProgress,
        getCorporateTechForCompany,
        findCorporateTechByTitle,
        getCorporateSectorTechSynergyPct,
      },
      applyExtensions: (targets: ExtensionTargets) => {
        extensionRegistry.applyToTargets(targets);
      },
      registerRuntime: (api: RuntimeControllerApi) => {
        this.runtime = api;
        this.notify();
      },
      notifyLocalSavesChanged: () => {
        this.notifyCoalesced();
      },
      notifyStateUpdated: () => {
        this.notifyCoalesced();
      },
    };

    engineChunkPromise
      .then((mod) => {
        if (Array.isArray(mod.ENGINE_MODULES_MANIFEST) && mod.ENGINE_MODULES_MANIFEST.length > 0) {
          this.manifest = mod.ENGINE_MODULES_MANIFEST;
        }
        mod.runHegemonieEngine(bridgeHost);
      })
      .catch((err: unknown) => {
        const error = err instanceof Error ? err : new Error(String(err));
        this.bootError = error;
        this.initialized = false;
        this.notify();
        if (onError) onError(error);
      });
  }
}

export const engineBridge = new HegemonieEngineBridge();
