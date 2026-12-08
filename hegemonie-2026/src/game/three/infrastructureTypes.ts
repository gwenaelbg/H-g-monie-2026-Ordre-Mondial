/**
 * Types TypeScript pour le calque 3D procédural des infrastructures
 * ("Hégémonie 2026 : Ordre Mondial" — compatible Save Schema v8).
 *
 * Aucune instance Three.js ne doit être stockée dans ces structures afin de
 * préserver la légèreté et la sérialisation JSON du state du jeu.
 */

export type InfraType = 'port' | 'terminal' | 'airport';

export type InfraTier = 1 | 2 | 3;

export type InfraLodLevel = 'hidden' | 'lod1' | 'lod0';

export type InfraVisualState =
  | 'normal'
  | 'blockaded'
  | 'espionage'
  | 'airlift'
  | 'disrupted'
  | 'secured';

export interface MapPan {
  x: number;
  y: number;
}

export interface MapViewport {
  width: number;
  height: number;
}

/**
 * Descripteur léger et sérialisable d'un hub d'infrastructure positionné
 * dans l'espace logique de la carte Equal Earth (1400 × 720).
 */
export interface InfraNode3D {
  /** Identifiant unique stable (ex. "FR|sea|p0", "fr_port_le_havre") */
  id: string;
  /** Code ISO-2 / identifiant nation (ex. "FR", "US", "RE", "MQ") */
  nationId: string;
  /** Nom complet affiché dans l'inspecteur */
  name: string;
  /** Étiquette courte pour tooltips et badges */
  shortName?: string;
  /** Type d'infrastructure 3D */
  type: InfraType;
  /** Coordonnée X logique sur la carte Equal Earth [0 .. 1400] */
  x: number;
  /** Coordonnée Y logique sur la carte Equal Earth [0 .. 720] */
  y: number;
  /** Orientation en radians (ex. quai portuaire tourné vers la mer ou axe de piste) */
  rotation: number;
  /** Niveau structurel (1 à 3) */
  tier: InfraTier;
  /** Indique si le hub appartient au pays du joueur */
  isPlayer?: boolean;
  /** Indique si le hub appartient au pays actuellement inspecté/sélectionné */
  isFocused?: boolean;
  /** Indique un territoire ultramarin ou micro-territoire insulaire */
  isOverseas?: boolean;
  /** Force la variante militaire/navale (port SNLE ou base aérienne stratégique) */
  isMilitary?: boolean;
  /** Indique un port ou terminal relié à un détroit stratégique spécifique */
  straitIds?: string[];
  /** Identifiant d'opérateur logistique associé (pour corréler operatorEspionage) */
  operatorKey?: string;
  /** Ressource dominante (pour colorimétrie des cuves du terminal) */
  resourceFocus?: 'oil' | 'gas' | 'uranium' | 'chips' | 'grain' | 'rareEarths' | 'general';
}

/**
 * Sous-ensemble défensif du state de sauvegarde v8 (tous les champs sont
 * optionnels pour garantir la rétrocompatibilité avec d'anciennes sauvegardes).
 */
export interface GameStateV8SyncPayload {
  schemaVersion?: number;
  playerId?: string | null;
  turn?: number;
  portStatus?: Record<
    string,
    {
      level?: number;
      disruptedTurns?: number;
      securedTurns?: number;
      blocked?: boolean;
      blockaded?: boolean;
      military?: boolean;
      [key: string]: unknown;
    }
  >;
  straitBlockades?: Record<
    string,
    | boolean
    | number
    | {
        active?: boolean;
        turns?: number;
        turnsLeft?: number;
        by?: string;
        targetId?: string;
        affectedNations?: string[];
        [key: string]: unknown;
      }
  >;
  playerBlockadedTurns?: number;
  infraStatus?: Record<
    string,
    {
      sabotagedTurns?: number;
      securedTurns?: number;
      tappedTurns?: number;
      tappedBy?: string;
      upgraded?: boolean;
      level?: number;
      [key: string]: unknown;
    }
  >;
  customInfra?: Array<{
    id?: string;
    nationId?: string;
    nations?: string[];
    type?: InfraType;
    kind?: string;
    name?: string;
    short?: string;
    x?: number;
    y?: number;
    tier?: number;
    [key: string]: unknown;
  }>;
  operatorEspionage?: Record<
    string,
    | boolean
    | number
    | {
        active?: boolean;
        detected?: boolean;
        exposed?: boolean;
        turns?: number;
        turnsLeft?: number;
        nationId?: string;
        targetId?: string;
        hubId?: string;
        mode?: string;
        [key: string]: unknown;
      }
  >;
  logisticsEvents?: Array<{
    id?: string;
    hubId?: string;
    nationId?: string;
    targetId?: string;
    kind?: string;
    severity?: string;
    turnsLeft?: number;
    active?: boolean;
    [key: string]: unknown;
  }>;
  market?: {
    exportRoutes?: Array<{
      id?: string;
      from?: string;
      to?: string;
      a?: string;
      b?: string;
      nationId?: string;
      mode?: string;
      resource?: string;
      volume?: number;
      active?: boolean;
      [key: string]: unknown;
    }>;
    stockpiles?: {
      oil?: number;
      chips?: number;
      grain?: number;
      rareEarths?: number;
      [key: string]: number | undefined;
    };
  };
  wars?: Array<{
    id?: string;
    attacker?: string;
    defender?: string;
    a?: string;
    b?: string;
    supply?: number;
    supplyBlocked?: boolean;
    airliftCooldown?: number;
    interdictionTurns?: number;
    [key: string]: unknown;
  }>;
  corporate?: {
    globalHubs?: number;
    [key: string]: unknown;
  };
  defconSystem?: {
    triad?: {
      ssbnSubs?: number;
      airBombers?: number;
      landSilos?: number;
      hypersonicGlide?: boolean;
    };
    materials?: {
      uranium?: number;
      deposits?:
        | Array<{
            nationId?: string;
            type?: string;
            kind?: string;
            active?: boolean;
            [key: string]: unknown;
          }>
        | Record<string, unknown>;
    };
  };
}

export interface InfraResolvedVisual {
  nodeId: string;
  visualState: InfraVisualState;
  effectiveTier: InfraTier;
  useMilitaryVariant: boolean;
  hasActiveAirlift: boolean;
  hasEspionagePulse: boolean;
  isBlockaded: boolean;
  hasExtractiveDeposit: boolean;
  exportIntensity: number;
}

export interface InfraRaycastHit {
  node: InfraNode3D;
  visual: InfraResolvedVisual;
  instanceId: number;
  distance: number;
  screenX: number;
  screenY: number;
}

export interface Infra3DMetrics {
  lodLevel: InfraLodLevel;
  visibleCount: number;
  drawCalls: number;
  isSoftwareGl: boolean;
  mapZoom: number;
}

/**
 * Pont léger et en lecture seule exposé par le moteur Canvas 2D afin de
 * synchroniser `<Infrastructure3DOverlay />` sans toucher au JSON de sauvegarde.
 */
export interface LiveEngine3DFrameData {
  mapZoom: number;
  mapPan: MapPan;
  viewport: MapViewport;
  nodes: InfraNode3D[];
  statePayload: GameStateV8SyncPayload;
  hoveredHubId: string | null;
  selectedHubId: string | null;
  stateVersion: number;
  hubsVersion: number;
}

export interface LiveEngine3DBridge {
  getFrameData(): LiveEngine3DFrameData | null;
  inspectHubById(hubId: string): boolean;
  setHoverHubById(hubId: string | null): void;
  setOverlayActive(active: boolean, lodLevel: InfraLodLevel): void;
}
