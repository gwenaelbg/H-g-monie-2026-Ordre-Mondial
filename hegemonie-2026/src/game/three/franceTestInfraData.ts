import type { GameStateV8SyncPayload, InfraNode3D } from './infrastructureTypes';

/**
 * Constantes exactes de la projection Equal Earth de la carte "Hégémonie 2026"
 * (LOGICAL_W = 1400, LOGICAL_H = 720) pour un alignement au pixel près.
 */
export const MAP_LOGICAL_W = 1400;
export const MAP_LOGICAL_H = 720;

const MAP_LAT_MIN = -56.5;
const MAP_LAT_MAX = 79.5;
const EE_OUTLINE_LAT_MIN = -60.0;
const EE_OUTLINE_LAT_MAX = 84.0;
const EE_A1 = 1.340264;
const EE_A2 = -0.081106;
const EE_A3 = 0.000893;
const EE_A4 = 0.003796;
const EE_M = Math.sqrt(3) * 0.5;
const EE_TWO_SQRT3_OVER_3 = (2 * Math.sqrt(3)) / 3;

function equalEarthRaw(lonDeg: number, latDeg: number): [number, number] {
  const phi = (latDeg * Math.PI) / 180;
  const lam = (lonDeg * Math.PI) / 180;
  const theta = Math.asin(Math.max(-1, Math.min(1, EE_M * Math.sin(phi))));
  const t2 = theta * theta;
  const t6 = t2 * t2 * t2;
  const d = EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2);
  const x = (EE_TWO_SQRT3_OVER_3 * lam * Math.cos(theta)) / d;
  const y = theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2));
  return [x, y];
}

const EE_MAX_RAW_X = equalEarthRaw(180, 0)[0];
const EE_TOP_RAW_Y = equalEarthRaw(0, EE_OUTLINE_LAT_MAX)[1];
const EE_BOT_RAW_Y = equalEarthRaw(0, EE_OUTLINE_LAT_MIN)[1];
const EE_SCALE = Math.min(
  (MAP_LOGICAL_W - 8) / (2 * EE_MAX_RAW_X),
  (MAP_LOGICAL_H - 12) / (EE_TOP_RAW_Y - EE_BOT_RAW_Y)
);
const EE_CX = MAP_LOGICAL_W * 0.5;
const EE_CY = MAP_LOGICAL_H * 0.5 + ((EE_TOP_RAW_Y + EE_BOT_RAW_Y) * 0.5) * EE_SCALE;

export function projectLonLatEqualEarth(lon: number, lat: number): [number, number] {
  const normLon = Math.max(-180, Math.min(180, lon));
  const clampedLat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, lat));
  const [rx, ry] = equalEarthRaw(normLon, clampedLat);
  const x = EE_CX + rx * EE_SCALE;
  const y = EE_CY - ry * EE_SCALE;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}

function makeNode(
  base: Omit<InfraNode3D, 'x' | 'y'>,
  lon: number,
  lat: number
): InfraNode3D {
  const [x, y] = projectLonLatEqualEarth(lon, lat);
  return { ...base, x, y };
}

/**
 * Jeu de données de test complet couvrant la France métropolitaine
 * (ports, terminaux énergétiques/ferroviaires, aéroports civils & militaires)
 * ainsi que deux territoires d'Outre-mer (La Réunion & Martinique).
 */
export const FRANCE_TEST_INFRA_NODES: InfraNode3D[] = [
  makeNode(
    {
      id: 'FR|sea|p0',
      nationId: 'FR',
      name: 'Grand Port Maritime du Havre (HAROPA)',
      shortName: 'Le Havre',
      type: 'port',
      rotation: -Math.PI * 0.72,
      tier: 3,
      isPlayer: true,
      operatorKey: 'FR|sea',
      straitIds: ['dover'],
    },
    0.11,
    49.49
  ),
  makeNode(
    {
      id: 'FR|sea|p1',
      nationId: 'FR',
      name: 'Grand Port Maritime de Marseille-Fos',
      shortName: 'Marseille-Fos',
      type: 'port',
      rotation: Math.PI * 0.48,
      tier: 3,
      isPlayer: true,
      operatorKey: 'FR|sea',
      straitIds: ['gibraltar', 'suez'],
    },
    5.36,
    43.31
  ),
  makeNode(
    {
      id: 'FR|sea|p2',
      nationId: 'FR',
      name: 'Base Navale & Port Stratégique de Brest',
      shortName: 'Brest Naval',
      type: 'port',
      rotation: -Math.PI * 0.92,
      tier: 2,
      isPlayer: true,
      isMilitary: true,
      operatorKey: 'FR|sea',
    },
    -4.49,
    48.38
  ),
  makeNode(
    {
      id: 'FR|rail|r0',
      nationId: 'FR',
      name: 'Terminal Intermodal Lyon-Vénissieux',
      shortName: 'Lyon Fret',
      type: 'terminal',
      rotation: 0.22,
      tier: 2,
      isPlayer: true,
      operatorKey: 'FR|rail',
      resourceFocus: 'chips',
    },
    4.86,
    45.72
  ),
  makeNode(
    {
      id: 'FR|term|t1',
      nationId: 'FR',
      name: 'Terminal Méthanier & Énergétique de Dunkerque',
      shortName: 'Dunkerque GNL',
      type: 'terminal',
      rotation: -0.45,
      tier: 2,
      isPlayer: true,
      operatorKey: 'FR|rail',
      resourceFocus: 'oil',
    },
    2.37,
    51.03
  ),
  makeNode(
    {
      id: 'FR|air|a0',
      nationId: 'FR',
      name: 'Aéroport Paris-Charles de Gaulle (Hub Fret)',
      shortName: 'Paris-CDG',
      type: 'airport',
      rotation: 0.14,
      tier: 3,
      isPlayer: true,
      operatorKey: 'FR|air',
    },
    2.55,
    49.01
  ),
  makeNode(
    {
      id: 'FR|air|a1',
      nationId: 'FR',
      name: 'Base Aérienne 125 Istres-Le Tubé (FAS)',
      shortName: 'BA 125 Istres',
      type: 'airport',
      rotation: -0.35,
      tier: 2,
      isPlayer: true,
      isMilitary: true,
      operatorKey: 'FR|air',
    },
    4.92,
    43.52
  ),
  // --- Territoires d'Outre-mer ---
  makeNode(
    {
      id: 'RE|sea|p0',
      nationId: 'FR',
      name: 'Grand Port Maritime de La Réunion (Pointe des Galets)',
      shortName: 'Port Réunion',
      type: 'port',
      rotation: -Math.PI * 0.65,
      tier: 2,
      isPlayer: true,
      isOverseas: true,
      operatorKey: 'FR|sea',
      straitIds: ['malacca', 'bab_el_mandeb'],
    },
    55.29,
    -20.93
  ),
  makeNode(
    {
      id: 'RE|air|a0',
      nationId: 'FR',
      name: 'Aéroport de La Réunion Roland-Garros',
      shortName: 'Roland-Garros',
      type: 'airport',
      rotation: 0.52,
      tier: 2,
      isPlayer: true,
      isOverseas: true,
      operatorKey: 'FR|air',
    },
    55.51,
    -20.89
  ),
  makeNode(
    {
      id: 'MQ|sea|p0',
      nationId: 'FR',
      name: 'Grand Port Maritime de la Martinique (Fort-de-France)',
      shortName: 'Fort-de-France',
      type: 'port',
      rotation: -Math.PI * 0.85,
      tier: 2,
      isPlayer: true,
      isOverseas: true,
      operatorKey: 'FR|sea',
      straitIds: ['panama'],
    },
    -61.06,
    14.6
  ),
];

/**
 * Payload d'état v8 de démonstration montrant l'ensemble des états visuels :
 * - Tier 3 via `corporate.globalHubs`
 * - Variante navale SNLE & bombardiers stratégiques via `defconSystem.triad`
 * - Espionnage détecté sur Marseille-Fos (`operatorEspionage`)
 * - Pont aérien actif sur l'aéroport (`wars[].airliftCooldown > 0`)
 * - Incident mineur / sécurité portuaire (`portStatus`)
 */
export const FRANCE_TEST_V8_STATE: GameStateV8SyncPayload = {
  schemaVersion: 8,
  playerId: 'FR',
  turn: 18,
  portStatus: {
    'FR|sea|p0': { level: 3, securedTurns: 4, disruptedTurns: 0 },
    'FR|sea|p1': { level: 3, securedTurns: 0, disruptedTurns: 0 },
    'FR|sea|p2': { level: 2, securedTurns: 6, military: true },
    'RE|sea|p0': { level: 2, securedTurns: 3 },
  },
  straitBlockades: {
    hormuz: { active: false, turns: 0 },
  },
  playerBlockadedTurns: 0,
  infraStatus: {
    'FR|term|t1': { upgraded: true, securedTurns: 3 },
  },
  customInfra: [],
  operatorEspionage: {
    'op_spy_marseille': {
      active: true,
      detected: true,
      hubId: 'FR|sea|p1',
      nationId: 'FR',
      turnsLeft: 3,
    },
  },
  logisticsEvents: [],
  market: {
    exportRoutes: [
      { id: 'exp_fr_1', from: 'FR', to: 'US', mode: 'sea', resource: 'chips', volume: 85, active: true },
      { id: 'exp_fr_2', from: 'FR', to: 'JP', mode: 'air', resource: 'chips', volume: 60, active: true },
    ],
    stockpiles: {
      oil: 74,
      chips: 82,
      grain: 90,
      rareEarths: 58,
    },
  },
  wars: [
    {
      id: 'demo_airlift',
      attacker: 'FR',
      defender: 'XX',
      supply: 86,
      supplyBlocked: false,
      airliftCooldown: 2,
      interdictionTurns: 0,
    },
  ],
  corporate: {
    globalHubs: 4,
  },
  defconSystem: {
    triad: {
      ssbnSubs: 4,
      airBombers: 2,
      landSilos: 0,
      hypersonicGlide: true,
    },
    materials: {
      uranium: 68,
      deposits: [{ nationId: 'FR', type: 'uranium', active: true }],
    },
  },
};
