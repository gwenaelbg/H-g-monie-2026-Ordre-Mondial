export type MapFilterMode =
  | 'political'
  | 'ideology'
  | 'diplomacy'
  | 'blocs'
  | 'power'
  | 'debt'
  | 'logistics'
  | 'tactical';

export type DefconDoctrine = 'no_first_use' | 'deterrence' | 'launch_on_warning';

export interface DefconFalloutZone {
  nationId: string;
  turnsLeft: number;
  severity: number;
}

export interface DefconNuclearMaterials {
  uranium: number;
  enrichedPct: number;
  fissileStock: number;
  fissileFrac?: number;
  sourceMode: 'domestic' | 'trade' | 'black_market';
  centrifugeLevel: number;
  plutoniumPlant: boolean;
}

export interface DefconNuclearTriad {
  landSilos: number;
  ssbnSubs: number;
  airBombers: number;
  hypersonicGlide: boolean;
}

export interface DefconAiArsenalEntry {
  warheads: number;
  stage: number;
  triadTier: number;
  hypersonic: boolean;
  posture: string;
  proliferator: boolean;
  progress: number;
  freezeTurns: number;
  lastBuildTurn: number;
}

export interface DefconEspionageState {
  intelPoints: number;
  heat: number;
  cells: Record<string, { level: number; cover: number; plantedTurn: number }>;
  stolenPatents: Array<{
    id: string;
    techId: string;
    name: string;
    icon?: string;
    sourceNationId: string;
    sourceName: string;
    turn: number;
    effectSummary: string;
  }>;
  opsLog: Array<{
    turn: number;
    date: string;
    targetId: string;
    targetName: string;
    opLabel: string;
    success: boolean;
    exposed: boolean;
    summary: string;
  }>;
  selectedTargetId: string | null;
  opCooldown: number;
}

export interface DefconSystemState {
  doctrine: DefconDoctrine;
  programStage: number;
  programDetected?: boolean;
  warheads: number;
  warheadQueue?: Array<{ turnsLeft: number }>;
  readiness: 'normal' | 'elevated' | 'hair_trigger';
  crisisCountdown: number;
  falloutZones: DefconFalloutZone[];
  nuclearStrikesCount: number;
  nuclearWinterTurns: number;
  treatyActiveTurns?: number;
  deterrenceDrillTurns?: number;
  hotlineCooldown: number;
  treatyCooldown: number;
  drillCooldown: number;
  programCooldown?: number;
  sabotageCooldown?: number;
  intimidateCooldown?: number;
  inspectionCooldown?: number;
  history: number[];
  materials?: DefconNuclearMaterials;
  triad?: DefconNuclearTriad;
  armsRace?: {
    intensity: number;
    iaeaPressure: number;
    aiArsenals: Record<string, DefconAiArsenalEntry>;
    rivalTargetId: string | null;
    lastEventTurn: number;
  };
  umbrella?: { active: boolean };
  contractors?: { activeIds: string[] };
  espionage?: DefconEspionageState;
}

export type MapPresetId =
  | 'world'
  | 'europe'
  | 'africa'
  | 'middle_east'
  | 'asia'
  | 'oceania'
  | 'north_america'
  | 'south_america';

export type GaugeKey = 'pop' | 'pib' | 'pouv' | 'bud' | 'arm';

export type NationModalTab =
  | 'ranking'
  | 'focus'
  | 'ideology'
  | 'formables'
  | 'economy'
  | 'rnd'
  | 'projects'
  | 'military'
  | 'blocs'
  | 'space'
  | 'continents';

export interface SaveSlotMeta {
  slotIndex: number | 'auto';
  label: string;
  countryName: string;
  countryId: string;
  turn: number;
  dateLabel: string;
  savedAt: string;
  ironman: boolean;
  integrityCompromised: boolean;
  difficulty: string;
  regime: string;
  scenario: string;
  schemaVersion: number;
  needsMigration: boolean;
  bytes: number;
  raw: unknown;
}

export interface LocalSavesOverview {
  slots: Array<SaveSlotMeta | null>;
  autoSave: SaveSlotMeta | null;
  usedSlots: number;
  totalBytes: number;
  slotsBytes: number;
  autoSaveBytes: number;
  pantheonBytes: number;
  pantheonRecords: number;
}

export interface SaveStorageProvider {
  readonly kind: 'local-json';
  getOverview(): LocalSavesOverview;
  exportBundleJson(): string;
  importBundleJson(jsonText: string): {
    importedSlots: number;
    importedAuto: boolean;
    importedPantheon: number;
    errors: string[];
  };
  clearSlot(slotIndex: number): void;
  clearAutoSave(): void;
}

export interface RuntimeSnapshot {
  started: boolean;
  ended: boolean;
  turn: number;
  playerId: string | null;
  playerName: string;
  regime: string;
  defcon: number;
  ironman: boolean;
  integrityCompromised: boolean;
  nationsCount: number;
  formablesCount: number;
  decisionCardsCount: number;
  urgentDispatchesCount: number;
  worldCrisesCount: number;
  challengesCount: number;
  researchTechsCount: number;
  spaceMilestonesCount: number;
  saveSchemaVersion: number;
  activeSessionStored: boolean;
  atlasLoaded: boolean;
  offlineMode: boolean;
  muted: boolean;
  slotsUsed: number;
  hasAutoSave: boolean;
}

export interface ExtensionTargets {
  decisionCards: unknown[];
  urgentDispatches: unknown[];
  worldCrises: unknown[];
  challenges: unknown[];
  countriesDef: unknown[];
  formables: unknown[];
}

export interface ExtensionPack {
  id: string;
  version: string;
  label: string;
  description: string;
  decisionCards?: unknown[];
  urgentDispatches?: unknown[];
  worldCrises?: unknown[];
  challenges?: unknown[];
}

export interface MacroDataPoint {
  ts: number;
  year: number;
  month: number;
  label: string;
  shortLabel: string;
  playerPib: number;
  worldPib: number;
  worldInflation: number;
  playerInflation: number;
  simulated: boolean;
}

export interface MacroDashboardSnapshot {
  started: boolean;
  turn: number;
  countryName: string;
  currentDateLabel: string;
  currentYear: number;
  defcon: number;
  energyCrisis: boolean;
  activeWarsCount: number;
  oilIndex: number;
  rateStance: string;
  points: MacroDataPoint[];
  latest: MacroDataPoint;
  delta10yPib: number;
  delta10yWorldPib: number;
  delta10yInflation: number;
}

export type GaugeTrend = 'up' | 'down' | 'flat';

export interface GaugeMetric {
  value: number;
  trend: GaugeTrend;
}

export interface GaugeSnapshot {
  started: boolean;
  activePopoverStat: GaugeKey | null;
  pop: GaugeMetric;
  pib: GaugeMetric;
  pouv: GaugeMetric;
  bud: GaugeMetric;
  arm: GaugeMetric;
}

export type AlliesAgreementFilter = 'all' | 'defense' | 'research' | 'trade';

export interface AlliedNationEntry {
  id: string;
  name: string;
  capital: string;
  continent: string;
  tier: string;
  rel: number;
  isAlly: boolean;
  isVassal: boolean;
  isFederation: boolean;
  blocName: string | null;
  blocColor: string | null;
  agreements: {
    defense: boolean;
    defenseLabel: string;
    research: boolean;
    researchLabel: string;
    trade: boolean;
    tradeLabel: string;
    openSkies: boolean;
    dynasticMarriage: boolean;
  };
}

export interface AlliesSnapshot {
  started: boolean;
  totalCount: number;
  defenseCount: number;
  researchCount: number;
  tradeCount: number;
  allies: AlliedNationEntry[];
}

export interface ResearchCompanySummary {
  id: string;
  name: string;
  sectorKey: string;
  icon: string;
  techLevel: number;
  techProgress: number;
  latestTech: string;
  crashed: boolean;
}

export interface ResearchTabSnapshot {
  started: boolean;
  turn: number;
  playerId: string | null;
  playerName: string;
  budget: number;
  eraIndex: number;
  eraLabel: string;
  active: {
    id: string;
    monthsLeft: number;
    totalMonths: number;
  } | null;
  completed: string[];
  rndDiscount: {
    pct: number;
    turnsLeft: number;
  };
  rndFreezeTurns: number;
  stolenPatents: Array<{
    id: string;
    techId: string;
    name: string;
    icon?: string;
    sourceNationId: string;
    sourceName: string;
    turn: number;
    effectSummary: string;
  }>;
  worldFirstTechs: Record<string, string>;
  worldFirstNames: Record<string, string>;
  efficiencyNotes: string[];
  traitAndFocusCostMult: number;
  externalMonthsSaved: number;
  branchCostMult: Record<string, number>;
  companies: ResearchCompanySummary[];
}

export interface RuntimeControllerApi {
  getStateSnapshot(): RuntimeSnapshot;
  getGaugeSnapshot(): GaugeSnapshot;
  getAlliesSnapshot(): AlliesSnapshot;
  getMacroDashboardData(): MacroDashboardSnapshot;
  getResearchSnapshot?(): ResearchTabSnapshot;
  startResearchTech?(techId: string): boolean;
  accelerateResearchTech?(): boolean;
  openIndustrialEspionage?(): void;
  openSpaceTab?(): void;
  openStatPopover(key: GaugeKey): void;
  focusCountry(nationId: string, openInspect?: boolean): void;
  openSavesModal(mode?: 'load' | 'save'): void;
  openNationModal(tab?: NationModalTab): void;
  openSettingsModal(): void;
  openShortcutsModal(): void;
  openChallengesModal(tab?: 'list' | 'pantheon'): void;
  launchChallenge?(challengeId: string): boolean;
  quickLaunchPreset?(opts: {
    countryId?: string;
    randomCountry?: boolean;
    orient?: string;
    diff?: string;
    scenario?: string;
    ironman?: boolean;
    noNukes?: boolean;
    freeDiplomacy?: boolean;
    bonusTreasury?: boolean;
  }): boolean;
  openDefconHubModal?(): void;
  openMapFinder(): void;
  setMapMode(mode: MapFilterMode): void;
  setMapPreset(preset: MapPresetId): void;
  refreshSavesUI(): void;
  exportAllSavesJson(): void;
  saveToSlot?(slotIndex: number): boolean;
  saveAutoNow?(): boolean;
  loadSaveEntry(entry: unknown): boolean;
  renewLocalSaves?(): number;
  showMainMenu(): void;
  toast(title: string, msg: string, tone?: 'info' | 'good' | 'warn' | 'danger'): void;
}
