export type TechBranchId =
  | 'energy'
  | 'defense'
  | 'cyber'
  | 'industry'
  | 'society'
  | 'space';

export type TechTier = 1 | 2 | 3 | 4 | 5;

export type CorpSectorKey =
  | 'tech'
  | 'industry'
  | 'defense'
  | 'energy'
  | 'finance'
  | 'luxury';

export interface TechBranchDefinition {
  readonly id: TechBranchId;
  readonly name: string;
  readonly shortName: string;
  readonly icon: string;
  readonly color: string;
  readonly legacyPillar: 'military' | 'economic' | 'social' | 'aerospace';
  readonly synergySectors: readonly CorpSectorKey[];
  readonly description: string;
}

export interface TechInstantEffects {
  readonly pop?: number;
  readonly pib?: number;
  readonly pouv?: number;
  readonly bud?: number;
  readonly arm?: number;
  readonly softPower?: number;
  readonly cyberDefense?: number;
  readonly unlocksHypersonicGlide?: boolean;
}

export interface TechPassiveEffects {
  readonly pop?: number;
  readonly pib?: number;
  readonly pouv?: number;
  readonly bud?: number;
  readonly arm?: number;
  readonly softPower?: number;
  /** Pourcentage de réduction de l'inflation subie (0 à 0.45) */
  readonly inflationReductionPct?: number;
  /** Réduction directe du taux d'intérêt souverain (points de %) */
  readonly debtInterestReduction?: number;
  /** Hubs globaux additionnels pour la projection corporate */
  readonly globalHubsBonus?: number;
  /** Multiplicateur de coût des étapes spatiales (< 1 = moins cher) */
  readonly spaceCostMult?: number;
  /** Mois économisés sur chaque étape du programme spatial */
  readonly spaceMonthsSaved?: number;
  /** Résistance aux crises énergétiques (0.5 = -50%, 1 = immunité) */
  readonly energyCrisisResistance?: number;
  /** Multiplicateur d'usure militaire en guerre (< 1 = moins de pertes) */
  readonly warWearMult?: number;
  /** Multiplicateur du coût budgétaire de guerre (< 1 = moins cher) */
  readonly warCostMult?: number;
  /** Réduction du coût de recrutement des corps d'armée (0 à 0.35) */
  readonly corpsCostDiscountPct?: number;
  /** Multiplicateur de coût des futures technologies R&D (< 1 = moins cher) */
  readonly rndCostMult?: number;
  /** Mois économisés sur les futures technologies R&D */
  readonly rndMonthsSaved?: number;
  /** Réduction du risque de révolte (< 1 = moins de révoltes) */
  readonly revoltRiskMult?: number;
  /** Multiplicateur de dividendes câbles & réseaux */
  readonly cableDividendMult?: number;
  /** Immunité au gel R&D par cyberattaque */
  readonly rndFreezeImmunity?: boolean;
  /** Réduction du risque de détection SIGINT/espionnage */
  readonly sigintDetectionMult?: number;
  /** Bonus de stockage / revenus matières stratégiques (0.10 = +10%) */
  readonly resourceYieldBonusPct?: number;
}

export interface TechWorldFirstBonus {
  readonly softPower: number;
  readonly headline: string;
  readonly summary: string;
}

export interface NationalTechDefinition {
  readonly id: string;
  readonly branch: TechBranchId;
  /** Compatibilité rétroactive avec l'ancien champ pillar du moteur */
  readonly pillar: 'military' | 'economic' | 'social' | 'aerospace';
  readonly tier: TechTier;
  readonly name: string;
  readonly icon: string;
  readonly desc: string;
  readonly costBud: number;
  /** Alias rétrocompatible avec l'ancien moteur JS */
  readonly cost: number;
  readonly durationMonths: number;
  /** Alias rétrocompatible avec l'ancien moteur JS */
  readonly months: number;
  readonly minEra: number;
  readonly prerequisites: readonly string[];
  /** Alias rétrocompatible premier prérequis */
  readonly req: string | null;
  readonly exclusiveWith?: readonly string[];
  readonly effects: {
    readonly instant?: TechInstantEffects;
    readonly passive?: TechPassiveEffects;
    readonly summary: readonly string[];
  };
  /** Alias rétrocompatibles pour le moteur JS existant */
  readonly instant?: TechInstantEffects;
  readonly monthly?: Partial<Record<'pop' | 'pib' | 'pouv' | 'bud' | 'arm' | 'softPower', number>>;
  readonly fxText: string;
  readonly synergy?: string;
  readonly score: number;
  readonly worldFirstBonus: TechWorldFirstBonus;
}

export interface CorporateTechMilestone {
  readonly level: 1 | 2 | 3 | 4 | 5;
  readonly variant: number;
  readonly icon: string;
  readonly title: string;
  readonly desc: string;
}

export const TECH_BRANCHES: readonly TechBranchDefinition[] = [
  {
    id: 'energy',
    name: 'Énergie & Ressources',
    shortName: 'Énergie',
    icon: '⚡',
    color: '#10B981',
    legacyPillar: 'economic',
    synergySectors: ['energy'],
    description: 'Autonomie électrique, nucléaire modulaire, hydrogène, terres rares et fusion.',
  },
  {
    id: 'defense',
    name: 'Défense & Tactique',
    shortName: 'Défense',
    icon: '⚔️',
    color: '#EF4444',
    legacyPillar: 'military',
    synergySectors: ['defense'],
    description: 'Drones autonomes, guerre électronique, bouclier ABM, IA tactique et hypersonique.',
  },
  {
    id: 'cyber',
    name: 'Cyber & Renseignement',
    shortName: 'Cyber',
    icon: '🛰️',
    color: '#8B5CF6',
    legacyPillar: 'military',
    synergySectors: ['tech'],
    description: 'Défense Zero-Trust, OSINT orbital, cyber-armes, contre-espionnage IA et post-quantique.',
  },
  {
    id: 'industry',
    name: 'Industrie & Logistique',
    shortName: 'Industrie',
    icon: '🏭',
    color: '#F59E0B',
    legacyPillar: 'economic',
    synergySectors: ['industry'],
    description: 'Ports automatisés, robotique 4.0, lithographie sub-2 nm, corridors HVDC et nanofabrication.',
  },
  {
    id: 'society',
    name: 'Société, Bio & Finance',
    shortName: 'Société',
    icon: '🧬',
    color: '#EC4899',
    legacyPillar: 'social',
    synergySectors: ['finance', 'luxury'],
    description: 'Paiements souverains, biotech IA, agri-précision, MNBC quantique et longévité.',
  },
  {
    id: 'space',
    name: 'Spatial & Frontières',
    shortName: 'Spatial',
    icon: '🚀',
    color: '#38BDF8',
    legacyPillar: 'aerospace',
    synergySectors: ['tech', 'defense'],
    description: 'Lanceurs réutilisables, méga-constellations, station orbitale, minage lunaire et propulsion nucléaire.',
  },
] as const;

export const TECH_BRANCH_MAP: Readonly<Record<TechBranchId, TechBranchDefinition>> = {
  energy: TECH_BRANCHES[0],
  defense: TECH_BRANCHES[1],
  cyber: TECH_BRANCHES[2],
  industry: TECH_BRANCHES[3],
  society: TECH_BRANCHES[4],
  space: TECH_BRANCHES[5],
};

export const BRANCH_TO_CORP_SECTORS: Readonly<Record<TechBranchId, readonly CorpSectorKey[]>> = {
  energy: ['energy'],
  defense: ['defense'],
  cyber: ['tech'],
  industry: ['industry'],
  society: ['finance', 'luxury'],
  space: ['tech', 'defense'],
};

export const CORP_SECTOR_TO_BRANCHES: Readonly<Record<CorpSectorKey, readonly TechBranchId[]>> = {
  energy: ['energy'],
  defense: ['defense', 'space'],
  tech: ['cyber', 'space'],
  industry: ['industry'],
  finance: ['society'],
  luxury: ['society'],
};

/**
 * Table de correspondance rétrocompatible v8 -> v9 (19 anciens IDs -> 30 nouveaux IDs).
 * Permet de charger sans perte toute sauvegarde existante (schemaVersion <= 8).
 */
export const LEGACY_TECH_ID_MAP: Readonly<Record<string, string>> = {
  mil_drones: 'defense_drone_swarms',
  mil_cyber: 'defense_ew',
  mil_hyper: 'defense_hypersonic',
  mil_abyss: 'defense_battlefield_ai',
  mil_orbital_aegis: 'defense_abm_shield',
  eco_auto: 'industry_robotics_4',
  eco_fusion: 'energy_smr',
  eco_fintech: 'society_cbdc_quantum',
  eco_terabit: 'industry_hs_corridors',
  eco_agi_grid: 'industry_nanofab',
  soc_health: 'society_biotech_ai',
  soc_edu: 'cyber_zero_trust',
  soc_civic: 'society_precision_agri',
  soc_metropolis: 'energy_smart_grid',
  soc_longevity: 'society_longevity',
  space_reusable: 'space_reusable',
  space_ion: 'space_constellation',
  space_orbital_mfg: 'space_orbital_station',
  space_fusion_drive: 'space_nuclear_prop',
};

interface RawTechInput {
  id: string;
  branch: TechBranchId;
  tier: TechTier;
  name: string;
  icon: string;
  desc: string;
  costBud: number;
  durationMonths: number;
  minEra?: number;
  prerequisites: readonly string[];
  exclusiveWith?: readonly string[];
  instant?: TechInstantEffects;
  passive?: TechPassiveEffects;
  summary: readonly string[];
  synergy?: string;
  score: number;
  worldFirstBonus: TechWorldFirstBonus;
}

function buildTech(raw: RawTechInput): NationalTechDefinition {
  const branchDef = TECH_BRANCH_MAP[raw.branch];
  const monthly: Partial<Record<'pop' | 'pib' | 'pouv' | 'bud' | 'arm' | 'softPower', number>> = {};
  if (raw.passive) {
    if (raw.passive.pop) monthly.pop = raw.passive.pop;
    if (raw.passive.pib) monthly.pib = raw.passive.pib;
    if (raw.passive.pouv) monthly.pouv = raw.passive.pouv;
    if (raw.passive.bud) monthly.bud = raw.passive.bud;
    if (raw.passive.arm) monthly.arm = raw.passive.arm;
    if (raw.passive.softPower) monthly.softPower = raw.passive.softPower;
  }
  return {
    id: raw.id,
    branch: raw.branch,
    pillar: branchDef.legacyPillar,
    tier: raw.tier,
    name: raw.name,
    icon: raw.icon,
    desc: raw.desc,
    costBud: raw.costBud,
    cost: raw.costBud,
    durationMonths: raw.durationMonths,
    months: raw.durationMonths,
    minEra: raw.minEra ?? 0,
    prerequisites: raw.prerequisites,
    req: raw.prerequisites.length > 0 ? raw.prerequisites[0] : null,
    exclusiveWith: raw.exclusiveWith,
    effects: {
      instant: raw.instant,
      passive: raw.passive,
      summary: raw.summary,
    },
    instant: raw.instant,
    monthly,
    fxText: raw.summary.join(' · '),
    synergy: raw.synergy,
    score: raw.score,
    worldFirstBonus: raw.worldFirstBonus,
  };
}

export const NATIONAL_TECHS: readonly NationalTechDefinition[] = [
  // ===================== 1. ÉNERGIE & RESSOURCES =====================
  buildTech({
    id: 'energy_smart_grid',
    branch: 'energy',
    tier: 1,
    name: 'Smart Grid National',
    icon: '⚡',
    desc: 'Pilotage prédictif des réseaux électriques haute tension et stockage distribué pour absorber les pics de demande.',
    costBud: 8,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { pib: 3, bud: 2 },
    passive: { pib: 0.4, inflationReductionPct: 0.12, energyCrisisResistance: 0.25 },
    summary: ['+0,4 % PIB/mois', '-12 % inflation', '-25 % impact crise énergie', '+3 PIB / +2 Bud immédiat'],
    synergy: 'Synergie Énergie (+15 % R&D)',
    score: 35,
    worldFirstBonus: {
      softPower: 2,
      headline: 'Première mondiale : réseau électrique intelligent intégral',
      summary: 'Le déploiement du premier Smart Grid souverain de nouvelle génération réduit les pertes réseau et fixe un standard mondial.',
    },
  }),
  buildTech({
    id: 'energy_smr',
    branch: 'energy',
    tier: 2,
    name: 'Réacteurs Modulaires SMR',
    icon: '⚛️',
    desc: 'Déploie une flotte de petits réacteurs modulaires pilotables près des bassins industriels et ports stratégiques.',
    costBud: 12,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['energy_smart_grid'],
    instant: { pib: 4, bud: 3 },
    passive: { pib: 0.6, bud: 0.4, energyCrisisResistance: 0.55 },
    summary: ['+0,6 % PIB/mois', '+0,4 % Bud/mois', '-55 % impact crise énergie', '+4 PIB / +3 Bud immédiat'],
    synergy: 'Synergie Énergie (+15 % R&D)',
    score: 60,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : mise en service industrielle des SMR',
      summary: 'La filière nucléaire modulaire nationale ouvre une nouvelle ère d’autonomie électrique exportable.',
    },
  }),
  buildTech({
    id: 'energy_green_h2',
    branch: 'energy',
    tier: 3,
    name: 'Hydrogène Vert Industriel',
    icon: '🧪',
    desc: 'Électrolyseurs massifs alimentant sidérurgie, chimie lourde et corridors maritimes décarbonés.',
    costBud: 16,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['energy_smr'],
    instant: { pib: 4, pouv: 3, softPower: 2 },
    passive: { pib: 0.7, bud: 0.4, softPower: 0.4, inflationReductionPct: 0.1, resourceYieldBonusPct: 0.12 },
    summary: ['+0,7 % PIB/mois', '+0,4 % Bud/mois', '+12 % rendement ressources', '-10 % inflation'],
    synergy: 'Synergie Énergie (+15 % R&D)',
    score: 110,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : filière hydrogène vert à grande échelle',
      summary: 'La percée sur les électrolyseurs haute pression redéfinit la compétitivité énergétique mondiale.',
    },
  }),
  buildTech({
    id: 'energy_deep_extract',
    branch: 'energy',
    tier: 4,
    name: 'Extraction Profonde & Terres Rares',
    icon: '⛏️',
    desc: 'Forage géothermique profond et raffinage autonome des métaux critiques, du lithium et des terres rares.',
    costBud: 21,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['energy_green_h2'],
    instant: { bud: 6, pib: 4 },
    passive: { pib: 0.8, bud: 0.7, resourceYieldBonusPct: 0.25, globalHubsBonus: 2 },
    summary: ['+0,8 % PIB/mois', '+0,7 % Bud/mois', '+25 % gisements & stocks', '+2 Hubs globaux'],
    synergy: 'Synergie Énergie (+15 % R&D)',
    score: 165,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : autonomie totale sur les métaux critiques',
      summary: 'L’extraction profonde sécurise les chaînes de terres rares et brise la dépendance aux cartels miniers.',
    },
  }),
  buildTech({
    id: 'energy_fusion',
    branch: 'energy',
    tier: 5,
    name: 'Fusion Nucléaire Commerciale',
    icon: '☀️',
    desc: 'Tokamaks compacts à confinement magnétique supraconducteur fournissant une énergie abondante et souveraine.',
    costBud: 27,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['energy_deep_extract'],
    instant: { pib: 8, bud: 6, softPower: 5 },
    passive: {
      pib: 1.2,
      bud: 0.9,
      softPower: 0.8,
      energyCrisisResistance: 1.0,
      inflationReductionPct: 0.15,
    },
    summary: ['+1,2 % PIB/mois', '+0,9 % Bud/mois', 'Immunité crise énergie', '-15 % inflation', '+240 pts'],
    synergy: 'Cap Énergétique Ultime',
    score: 240,
    worldFirstBonus: {
      softPower: 6,
      headline: 'ÉVÉNEMENT HISTORIQUE : premier réacteur à fusion commercial raccordé au réseau',
      summary: 'L’humanité franchit le seuil de l’énergie quasi illimitée sous l’impulsion des laboratoires nationaux.',
    },
  }),

  // ===================== 2. DÉFENSE & TACTIQUE =====================
  buildTech({
    id: 'defense_drone_swarms',
    branch: 'defense',
    tier: 1,
    name: 'Essaims de Drones Autonomes',
    icon: '🛸',
    desc: 'Escadrons de reconnaissance et munitions rôdeuses coordonnés en essaim pour saturer les défenses adverses.',
    costBud: 8,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { arm: 4 },
    passive: { arm: 0.5, warWearMult: 0.92 },
    summary: ['+0,5 % Armée/mois', '-8 % pertes en guerre', '+4 % Armée immédiat'],
    synergy: 'Synergie Défense (+15 % R&D)',
    score: 35,
    worldFirstBonus: {
      softPower: 2,
      headline: 'Première mondiale : doctrine opérationnelle d’essaims autonomes',
      summary: 'Les états-majors étrangers révisent en urgence leurs doctrines face au premier déploiement d’essaims coordonnés.',
    },
  }),
  buildTech({
    id: 'defense_ew',
    branch: 'defense',
    tier: 2,
    name: 'Guerre Électronique Intégrée',
    icon: '📡',
    desc: 'Brouillage spectral à large bande, leurres radar actifs et communications militaires durcies.',
    costBud: 12,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['defense_drone_swarms'],
    instant: { arm: 5 },
    passive: { arm: 0.6, warWearMult: 0.86, corpsCostDiscountPct: 0.12 },
    summary: ['+0,6 % Armée/mois', '-14 % pertes militaires', '-12 % coût corps d’armée', '+5 % Armée'],
    synergy: 'Synergie Défense (+15 % R&D)',
    score: 60,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : supériorité spectrale de guerre électronique',
      summary: 'Le nouveau bouclier électromagnétique neutralise drones et guidages adverses sur l’ensemble du théâtre.',
    },
  }),
  buildTech({
    id: 'defense_abm_shield',
    branch: 'defense',
    tier: 3,
    name: 'Bouclier Antimissile Multicouche',
    icon: '🛡️',
    desc: 'Intercepteurs exoatmosphériques et lasers tactiques protégeant bases, ports et capitales stratégiques.',
    costBud: 17,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['defense_ew'],
    instant: { arm: 5, pop: 3 },
    passive: { arm: 0.8, warCostMult: 0.86, warWearMult: 0.88, sigintDetectionMult: 0.75 },
    summary: ['+0,8 % Armée/mois', '-14 % coût guerre', '-12 % pertes guerre', '+5 Arm / +3 Pop'],
    synergy: 'Synergie Défense (+15 % R&D)',
    score: 115,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : interception multicouche validée en conditions réelles',
      summary: 'Le déploiement du bouclier antimissile modifie durablement l’équation de dissuasion régionale.',
    },
  }),
  buildTech({
    id: 'defense_battlefield_ai',
    branch: 'defense',
    tier: 4,
    name: 'IA de Champ de Bataille C4ISR',
    icon: '🎯',
    desc: 'Fusion capteurs terre-air-mer-espace et conduite automatisée des opérations interarmées en temps réel.',
    costBud: 22,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['defense_abm_shield'],
    instant: { arm: 6, bud: 2 },
    passive: { arm: 1.0, warCostMult: 0.85, corpsCostDiscountPct: 0.18, sigintDetectionMult: 0.65 },
    summary: ['+1,0 % Armée/mois', '-15 % coût guerre', '-18 % coût corps d’armée', 'Protection dorsales & SIGINT'],
    synergy: 'Synergie Défense (+15 % R&D)',
    score: 170,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : commandement interarmées piloté par IA C4ISR',
      summary: 'La boucle décisionnelle tactique passe sous la seconde, consacrant une avance doctrinale majeure.',
    },
  }),
  buildTech({
    id: 'defense_hypersonic',
    branch: 'defense',
    tier: 5,
    name: 'Hypersonique & Railguns',
    icon: '☄️',
    desc: 'Planeurs hypersoniques Mach 12 et canons électromagnétiques navals offrant une frappe stratégique imparable.',
    costBud: 28,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['defense_battlefield_ai'],
    instant: { arm: 8, pop: 3, unlocksHypersonicGlide: true },
    passive: { arm: 1.2, softPower: 0.6, warCostMult: 0.8, warWearMult: 0.82 },
    summary: ['Débloque Planeur Hypersonique (Triade)', '+1,2 % Armée/mois', '-20 % coût guerre', '-18 % pertes'],
    synergy: 'Dissuasion & Triade',
    score: 245,
    worldFirstBonus: {
      softPower: 6,
      headline: 'ÉVÉNEMENT STRATÉGIQUE : entrée en service des vecteurs hypersoniques & railguns',
      summary: 'L’équilibre militaire mondial bascule avec la mise en service opérationnelle des armes cinétiques hypervéloces.',
    },
  }),

  // ===================== 3. CYBER & RENSEIGNEMENT =====================
  buildTech({
    id: 'cyber_zero_trust',
    branch: 'cyber',
    tier: 1,
    name: 'Architecture Zero-Trust',
    icon: '🔐',
    desc: 'Micro-segmentation des ministères, réseaux bancaires et laboratoires nationaux contre toute intrusion.',
    costBud: 8,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { cyberDefense: 1, bud: 2 },
    passive: { pib: 0.3, bud: 0.3, rndMonthsSaved: 1 },
    summary: ['+1 Niv. Cyber-Défense', '-1 mois sur toutes les R&D', '+0,3 % PIB & Bud/mois'],
    synergy: 'Synergie Tech (+15 % R&D)',
    score: 40,
    worldFirstBonus: {
      softPower: 2,
      headline: 'Première mondiale : État souverain intégralement Zero-Trust',
      summary: 'Les infrastructures critiques nationales deviennent la référence internationale en cybersécurité publique.',
    },
  }),
  buildTech({
    id: 'cyber_osint_sat',
    branch: 'cyber',
    tier: 2,
    name: 'Satellites OSINT & Écoute Globale',
    icon: '🛰️',
    desc: 'Fusion d’imagerie hyperspectrale et d’interceptions électromagnétiques pour anticiper crises et mobilisations.',
    costBud: 12,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['cyber_zero_trust'],
    instant: { softPower: 3, arm: 2 },
    passive: { arm: 0.4, softPower: 0.5, sigintDetectionMult: 0.65 },
    summary: ['+0,4 % Armée/mois', '+0,5 % Rayonnement/mois', '-35 % détection SIGINT', '+3 Rayonnement'],
    synergy: 'Synergie Tech (+15 % R&D)',
    score: 65,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : réseau orbital OSINT temps réel',
      summary: 'Le renseignement géospatial souverain offre une transparence inédite sur les mouvements militaires et commerciaux.',
    },
  }),
  buildTech({
    id: 'cyber_offensive',
    branch: 'cyber',
    tier: 3,
    name: 'Cyber-Armes Offensives',
    icon: '💻',
    desc: 'Capacités de sabotage SCADA, neutralisation des réseaux ennemis et exfiltration accélérée de brevets.',
    costBud: 16,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['cyber_osint_sat'],
    instant: { cyberDefense: 1, arm: 4 },
    passive: { arm: 0.6, warCostMult: 0.9, sigintDetectionMult: 0.6 },
    summary: ['+1 Niv. Cyber-Défense', '+0,6 % Armée/mois', '-10 % coût guerre', '-40 % détection espionnage'],
    synergy: 'Synergie Tech (+15 % R&D)',
    score: 115,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : doctrine de cyber-dissuasion offensive',
      summary: 'La maîtrise des cyber-opérations de cinquième génération impose une nouvelle forme de dissuasion.',
    },
  }),
  buildTech({
    id: 'cyber_ai_counterintel',
    branch: 'cyber',
    tier: 4,
    name: 'Contre-Espionnage IA',
    icon: '🧠',
    desc: 'Chasse autonome aux taupes numériques, protection des laboratoires R&D et défense active des câbles sous-marins.',
    costBud: 21,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['cyber_offensive'],
    instant: { cyberDefense: 1, pib: 4 },
    passive: { pib: 0.6, bud: 0.5, rndFreezeImmunity: true, rndCostMult: 0.92 },
    summary: ['+1 Niv. Cyber-Défense', 'Immunité au gel R&D', '-8 % coût R&D', '+0,6 % PIB / +0,5 % Bud/mois'],
    synergy: 'Synergie Tech (+15 % R&D)',
    score: 170,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : bouclier de contre-espionnage cognitif',
      summary: 'Les tentatives de sabotage industriel sont déjouées automatiquement avant tout impact sur la production.',
    },
  }),
  buildTech({
    id: 'cyber_post_quantum',
    branch: 'cyber',
    tier: 5,
    name: 'Cryptographie Post-Quantique',
    icon: '🔮',
    desc: 'Chiffrement inviolable par calcul quantique protégeant banques centrales, commandement nucléaire et diplomatie.',
    costBud: 26,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['cyber_ai_counterintel'],
    instant: { cyberDefense: 1, bud: 5, softPower: 4 },
    passive: {
      pib: 0.9,
      bud: 0.8,
      softPower: 0.8,
      debtInterestReduction: 0.4,
      rndCostMult: 0.9,
      rndFreezeImmunity: true,
    },
    summary: ['Cyber-Défense maximale', '-0,4 pt intérêts dette', '-10 % coût R&D', '+0,9 % PIB / +0,8 % Bud/mois'],
    synergy: 'Souveraineté Numérique',
    score: 235,
    worldFirstBonus: {
      softPower: 6,
      headline: 'ÉVÉNEMENT NUMÉRIQUE : premier bouclier cryptographique post-quantique national',
      summary: 'Les places financières et chancelleries adoptent le standard cryptographique inviolable développé par le pays.',
    },
  }),

  // ===================== 4. INDUSTRIE & LOGISTIQUE =====================
  buildTech({
    id: 'industry_auto_ports',
    branch: 'industry',
    tier: 1,
    name: 'Ports Automatisés & Hubs IA',
    icon: '⚓',
    desc: 'Portiques autonomes, dédouanement algorithmique et gestion prédictive des terminaux maritimes et ferroviaires.',
    costBud: 8,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { pib: 4, bud: 2 },
    passive: { pib: 0.5, globalHubsBonus: 3 },
    summary: ['+0,5 % PIB/mois', '+3 Hubs logistiques globaux', '+4 % PIB / +2 % Bud immédiat'],
    synergy: 'Synergie Industrie (+15 % R&D)',
    score: 35,
    worldFirstBonus: {
      softPower: 2,
      headline: 'Première mondiale : réseau portuaire 100 % automatisé',
      summary: 'La cadence de transbordement double dans les terminaux nationaux, captant les routes maritimes mondiales.',
    },
  }),
  buildTech({
    id: 'industry_robotics_4',
    branch: 'industry',
    tier: 2,
    name: 'Robotique 4.0 & Usines Flexibles',
    icon: '🤖',
    desc: 'Chaînes d’assemblage robotisées reconfigurables dopant exportations civiles et cadence de production militaire.',
    costBud: 12,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['industry_auto_ports'],
    instant: { pib: 5, arm: 2 },
    passive: { pib: 0.6, bud: 0.4, corpsCostDiscountPct: 0.1 },
    summary: ['+0,6 % PIB/mois', '+0,4 % Bud/mois', '-10 % coût corps d’armée', '+5 % PIB immédiat'],
    synergy: 'Synergie Industrie (+15 % R&D)',
    score: 60,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : reconquête industrielle par la robotique 4.0',
      summary: 'Les méga-usines flexibles hissent la productivité manufacturière au premier rang planétaire.',
    },
  }),
  buildTech({
    id: 'industry_litho_2nm',
    branch: 'industry',
    tier: 3,
    name: 'Lithographie < 2 nm Souveraine',
    icon: '🔬',
    desc: 'Fonderies EUV haute ouverture gravant les puces de pointe pour l’IA, le spatial et l’armement moderne.',
    costBud: 18,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['industry_robotics_4'],
    instant: { pib: 6, bud: 4 },
    passive: { pib: 0.8, bud: 0.6, rndCostMult: 0.9, resourceYieldBonusPct: 0.15 },
    summary: ['+0,8 % PIB/mois', '+0,6 % Bud/mois', '-10 % coût R&D', '+15 % production puces & ressources'],
    synergy: 'Synergie Industrie (+15 % R&D)',
    score: 125,
    worldFirstBonus: {
      softPower: 5,
      headline: 'Première mondiale : gravure souveraine sous la barre des 2 nanomètres',
      summary: 'La percée lithographique assure une indépendance décisive sur les semi-conducteurs stratégiques.',
    },
  }),
  buildTech({
    id: 'industry_hs_corridors',
    branch: 'industry',
    tier: 4,
    name: 'Corridors Grande Vitesse & HVDC',
    icon: '🚄',
    desc: 'Fret ferroviaire magnétique, câbles photoniques térabit et interconnexions continentales ultra-rapides.',
    costBud: 22,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['industry_litho_2nm'],
    instant: { pib: 6, bud: 5 },
    passive: { pib: 0.9, bud: 0.7, globalHubsBonus: 5, cableDividendMult: 2.0 },
    summary: ['+0,9 % PIB/mois', '+0,7 % Bud/mois', '+5 Hubs globaux', '×2 dividendes câbles'],
    synergy: 'Synergie Industrie (+15 % R&D)',
    score: 175,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : dorsale logistique grande vitesse et photonique',
      summary: 'L’intégration rail-port-données propulse les champions nationaux au cœur du commerce intercontinental.',
    },
  }),
  buildTech({
    id: 'industry_nanofab',
    branch: 'industry',
    tier: 5,
    name: 'Nanofabrication Industrielle',
    icon: '⚙️',
    desc: 'Assembleurs moléculaires de précision forgeant métamatériaux, blindages légers et composants zéro-déchet.',
    costBud: 28,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['industry_hs_corridors'],
    exclusiveWith: ['society_longevity'],
    instant: { pib: 9, bud: 6, arm: 4 },
    passive: {
      pib: 1.3,
      bud: 1.0,
      globalHubsBonus: 6,
      rndCostMult: 0.85,
      corpsCostDiscountPct: 0.15,
    },
    summary: ['+1,3 % PIB/mois', '+1,0 % Bud/mois', '-15 % coût R&D', '+6 Hubs globaux', 'Exclusif : Longévité'],
    synergy: 'Choix Stratégique T5',
    score: 250,
    worldFirstBonus: {
      softPower: 6,
      headline: 'ÉVÉNEMENT INDUSTRIEL : entrée dans l’ère de la nanofabrication',
      summary: 'Les premières chaînes de fabrication à l’échelle atomique bouleversent la hiérarchie industrielle mondiale.',
    },
  }),

  // ===================== 5. SOCIÉTÉ, BIO & FINANCE =====================
  buildTech({
    id: 'society_sovereign_pay',
    branch: 'society',
    tier: 1,
    name: 'Paiements Souverains Instantanés',
    icon: '💳',
    desc: 'Infrastructure interbancaire indépendante des réseaux étrangers, abaissant le coût de la dette et les frictions commerciales.',
    costBud: 8,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { bud: 4, pouv: 2 },
    passive: { bud: 0.4, pouv: 0.3, debtInterestReduction: 0.35 },
    summary: ['+0,4 % Bud/mois', '+0,3 % Pouv/mois', '-0,35 pt taux dette', '+4 Bud / +2 Pouv'],
    synergy: 'Synergie Finance/Luxe (+15 %)',
    score: 35,
    worldFirstBonus: {
      softPower: 2,
      headline: 'Première mondiale : chambre de compensation souveraine instantanée',
      summary: 'L’autonomie des paiements renforce la résilience budgétaire face aux chocs financiers internationaux.',
    },
  }),
  buildTech({
    id: 'society_biotech_ai',
    branch: 'society',
    tier: 2,
    name: 'Biotech & Santé IA Prédictive',
    icon: '🧬',
    desc: 'Découverte de molécules par IA, prévention hospitalière prédictive et souveraineté pharmaceutique.',
    costBud: 12,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['society_sovereign_pay'],
    instant: { pop: 5, pouv: 3 },
    passive: { pop: 0.6, pouv: 0.5, softPower: 0.4 },
    summary: ['+0,6 % Pop/mois', '+0,5 % Pouv/mois', '+0,4 % Rayonnement/mois', '+5 Pop / +3 Pouv'],
    synergy: 'Synergie Finance/Luxe (+15 %)',
    score: 60,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : médecine prédictive assistée par IA généralisée',
      summary: 'La révolution biomédicale fait chuter la mortalité évitable et accroît fortement le rayonnement scientifique.',
    },
  }),
  buildTech({
    id: 'society_precision_agri',
    branch: 'society',
    tier: 3,
    name: 'Agriculture de Précision & Résilience',
    icon: '🌾',
    desc: 'Fermes verticales, semences résilientes au climat et gestion hydrique intelligente stabilisant les prix alimentaires.',
    costBud: 16,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['society_biotech_ai'],
    instant: { pop: 5, pouv: 5 },
    passive: { pop: 0.7, pouv: 0.7, inflationReductionPct: 0.2, revoltRiskMult: 0.55 },
    summary: ['+0,7 % Pop & Pouv/mois', '-20 % inflation', '-45 % risque de révolte', '+5 Pop / +5 Pouv'],
    synergy: 'Synergie Finance/Luxe (+15 %)',
    score: 115,
    worldFirstBonus: {
      softPower: 4,
      headline: 'Première mondiale : souveraineté alimentaire climato-résiliente',
      summary: 'L’agriculture de précision immunise la population contre les chocs agricoles et apaise durablement le corps social.',
    },
  }),
  buildTech({
    id: 'society_cbdc_quantum',
    branch: 'society',
    tier: 4,
    name: 'MNBC & Finance Quantique',
    icon: '💎',
    desc: 'Monnaie numérique de banque centrale programmable et algorithmes quantiques d’allocation du capital.',
    costBud: 21,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['society_precision_agri'],
    instant: { bud: 6, pib: 5 },
    passive: {
      pib: 0.8,
      bud: 0.8,
      debtInterestReduction: 0.75,
      inflationReductionPct: 0.18,
      globalHubsBonus: 3,
    },
    summary: ['+0,8 % PIB & Bud/mois', '-0,75 pt taux dette', '-18 % inflation', '+3 Hubs globaux'],
    synergy: 'Synergie Finance/Luxe (+15 %)',
    score: 170,
    worldFirstBonus: {
      softPower: 5,
      headline: 'Première mondiale : déploiement d’une MNBC à règlement quantique',
      summary: 'La place financière nationale devient un pôle de liquidité mondial au coût de financement minimal.',
    },
  }),
  buildTech({
    id: 'society_longevity',
    branch: 'society',
    tier: 5,
    name: 'Thérapies de Longévité',
    icon: '🌿',
    desc: 'Médecine régénérative cellulaire et modèle social post-pénurie portant cohésion et prestige au sommet.',
    costBud: 27,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['society_cbdc_quantum'],
    exclusiveWith: ['industry_nanofab'],
    instant: { pop: 9, pouv: 8, softPower: 6 },
    passive: {
      pop: 1.2,
      pouv: 1.1,
      softPower: 1.2,
      revoltRiskMult: 0.45,
      inflationReductionPct: 0.15,
    },
    summary: ['+1,2 % Pop/mois', '+1,1 % Pouv/mois', '+1,2 % Rayonnement/mois', '-55 % révoltes', 'Exclusif : Nanofab'],
    synergy: 'Choix Stratégique T5',
    score: 250,
    worldFirstBonus: {
      softPower: 7,
      headline: 'ÉVÉNEMENT CIVILISATIONNEL : percée mondiale en médecine de longévité',
      summary: 'Les thérapies de régénération cellulaire propulsent l’espérance de vie et le prestige culturel à un niveau inédit.',
    },
  }),

  // ===================== 6. SPATIAL & FRONTIÈRES =====================
  buildTech({
    id: 'space_reusable',
    branch: 'space',
    tier: 1,
    name: 'Lanceurs Réutilisables',
    icon: '♻️',
    desc: 'Retour propulsif vertical des premiers étages et remise en vol rapide divisant le coût d’accès à l’orbite.',
    costBud: 9,
    durationMonths: 3,
    minEra: 0,
    prerequisites: [],
    instant: { bud: 3, pib: 2 },
    passive: { pib: 0.4, spaceCostMult: 0.88 },
    summary: ['-12 % coût missions spatiales', '+0,4 % PIB/mois', '+3 Bud / +2 PIB immédiat'],
    synergy: 'Synergie Spatial (+15 % Tech/Déf)',
    score: 45,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : flotte souveraine de lanceurs lourds réutilisables',
      summary: 'La baisse drastique du coût au kilogramme en orbite ouvre la conquête spatiale commerciale.',
    },
  }),
  buildTech({
    id: 'space_constellation',
    branch: 'space',
    tier: 2,
    name: 'Constellation Satellitaire Globale',
    icon: '📡',
    desc: 'Connectivité laser en orbite basse couvrant océans, armées déployées et corridors commerciaux mondiaux.',
    costBud: 13,
    durationMonths: 4,
    minEra: 0,
    prerequisites: ['space_reusable'],
    instant: { pib: 3, arm: 3, softPower: 2 },
    passive: { pib: 0.5, softPower: 0.5, spaceMonthsSaved: 1, globalHubsBonus: 2 },
    summary: ['-1 mois étapes spatiales', '+0,5 % PIB & Rayonnement/mois', '+2 Hubs globaux'],
    synergy: 'Synergie Spatial (+15 % Tech/Déf)',
    score: 75,
    worldFirstBonus: {
      softPower: 3,
      headline: 'Première mondiale : constellation laser souveraine opérationnelle',
      summary: 'Les communications orbitales haute capacité relient l’ensemble des alliés et routes commerciales.',
    },
  }),
  buildTech({
    id: 'space_orbital_station',
    branch: 'space',
    tier: 3,
    name: 'Station Orbitale & Microgravité',
    icon: '🛰️',
    desc: 'Laboratoire orbital permanent produisant alliages spatiaux, fibres optiques pures et accélérant la R&D terrestre.',
    costBud: 18,
    durationMonths: 5,
    minEra: 1,
    prerequisites: ['space_constellation'],
    instant: { pib: 5, arm: 3, softPower: 3 },
    passive: { pib: 0.7, arm: 0.5, spaceCostMult: 0.85, rndMonthsSaved: 1 },
    summary: ['-15 % coût spatial', '-1 mois sur toutes les R&D', '+0,7 % PIB / +0,5 % Arm/mois'],
    synergy: 'Synergie Spatial (+15 % Tech/Déf)',
    score: 135,
    worldFirstBonus: {
      softPower: 5,
      headline: 'Première mondiale : usine orbitale en microgravité inaugurée',
      summary: 'La production industrielle en orbite basse marque l’entrée dans l’économie spatiale permanente.',
    },
  }),
  buildTech({
    id: 'space_lunar_mining',
    branch: 'space',
    tier: 4,
    name: 'Minage Lunaire & Hélium-3',
    icon: '🌕',
    desc: 'Bases extractives robotisées aux pôles lunaires exploitant glace d’eau, régolithe et réserves d’Hélium-3.',
    costBud: 23,
    durationMonths: 6,
    minEra: 2,
    prerequisites: ['space_orbital_station'],
    instant: { bud: 6, pib: 5, softPower: 4 },
    passive: { pib: 0.9, bud: 0.8, spaceCostMult: 0.86, resourceYieldBonusPct: 0.2 },
    summary: ['+0,9 % PIB / +0,8 % Bud/mois', '-14 % coût spatial', '+20 % ressources stratégiques'],
    synergy: 'Synergie Spatial (+15 % Tech/Déf)',
    score: 190,
    worldFirstBonus: {
      softPower: 6,
      headline: 'Première mondiale : premières cargaisons lunaires d’Hélium-3 acheminées',
      summary: 'L’exploitation des ressources sélènes consacre un avantage économique et énergétique hors-norme.',
    },
  }),
  buildTech({
    id: 'space_nuclear_prop',
    branch: 'space',
    tier: 5,
    name: 'Propulsion Nucléaire Spatiale',
    icon: '🌌',
    desc: 'Moteurs thermonucléaires et magnétoplasma divisant les temps de transit vers Mars et la ceinture extérieure.',
    costBud: 29,
    durationMonths: 7,
    minEra: 3,
    prerequisites: ['space_lunar_mining'],
    instant: { pib: 7, bud: 5, arm: 6, softPower: 6 },
    passive: {
      pib: 1.0,
      bud: 0.8,
      arm: 0.9,
      softPower: 1.0,
      spaceMonthsSaved: 2,
      spaceCostMult: 0.82,
    },
    summary: ['-2 mois & -18 % coût spatial', '+1,0 % PIB & Rayonnement/mois', '+0,9 % Arm / +0,8 % Bud/mois', '+260 pts'],
    synergy: 'Horizon Interstellaire',
    score: 260,
    worldFirstBonus: {
      softPower: 8,
      headline: 'ÉVÉNEMENT COSMIQUE : premier vol réussi à propulsion nucléaire spatiale',
      summary: 'L’humanité franchit la frontière interplanétaire grâce au propulseur nucléaire souverain.',
    },
  }),
] as const;

export const NATIONAL_TECH_MAP: Readonly<Record<string, NationalTechDefinition>> = Object.freeze(
  NATIONAL_TECHS.reduce<Record<string, NationalTechDefinition>>((acc, tech) => {
    acc[tech.id] = tech;
    return acc;
  }, {})
);

/**
 * Banque enrichie des technologies d'entreprises (niveaux 1 à 5 × 6 sous-secteurs × 3 variantes distinctes).
 * Garantit qu'aucune paire d'entreprises d'un même pays ne partage de doublon `latestTech` du niveau 1 au niveau 5.
 */
export const CORPORATE_TECH_BANK: Readonly<
  Record<CorpSectorKey, Readonly<Record<1 | 2 | 3 | 4 | 5, readonly CorporateTechMilestone[]>>>
> = {
  tech: {
    1: [
      { level: 1, variant: 0, icon: '💻', title: 'Cloud Souverain & Data Centers IA', desc: 'Infrastructure cloud nationale à faible latence et souveraineté des données.' },
      { level: 1, variant: 1, icon: '📶', title: 'Réseaux 6G Privés & Edge Computing', desc: 'Connectivité industrielle ultra-basse latence pour usines et ports.' },
      { level: 1, variant: 2, icon: '🔐', title: 'Suite Cybersécurité Zero-Trust Entreprise', desc: 'Protection logicielle active contre rançongiciels et fuites industrielles.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '🧠', title: 'Modèles IA Multimodaux Industriels', desc: 'Automatisation cognitive des chaînes logistiques et de l’ingénierie.' },
      { level: 2, variant: 1, icon: '🛰️', title: 'Plateforme Analytique Spatiale & IoT', desc: 'Télémétrie temps réel sur les flottes, récoltes et flux d’énergie.' },
      { level: 2, variant: 2, icon: '🧩', title: 'Système d’Exploitation Souverain Temps Réel', desc: 'Noyau logiciel sécurisé déployé sur les infrastructures critiques.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🔬', title: 'Gravure Lithographique Sub-2 nm', desc: 'Puces haute densité réduisant de 40 % la consommation énergétique.' },
      { level: 3, variant: 1, icon: '⚡', title: 'Accélérateurs Neuromorphiques Basse Conso', desc: 'Silicium inspiré du cortex pour l’IA embarquée sans dépendance cloud.' },
      { level: 3, variant: 2, icon: '🌐', title: 'Commutation Optique Térabit Directe', desc: 'Dorsales fibre tout-optique multipliant la bande passante intercontinentale.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '💡', title: 'Processeurs Photoniques Hybrides', desc: 'Calcul optique ultra-rapide ouvrant une avance décisive sur les rivaux.' },
      { level: 4, variant: 1, icon: '🤖', title: 'Agents Autonomes d’Ingénierie R&D', desc: 'Conception automatisée de matériaux, circuits et protocoles logiciels.' },
      { level: 4, variant: 2, icon: '🛡️', title: 'Cryptographie Matérielle Post-Quantique', desc: 'Enclaves silicium inviolables adoptées par les banques et États.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '🌌', title: 'Calculateur Quantique Tolérant aux Fautes', desc: 'Percée historique en cryptographie, pharmacie et simulation moléculaire.' },
      { level: 5, variant: 1, icon: '🧬', title: 'Supercalculateur Bio-Photonique Exascale', desc: 'Puissance de calcul mondiale redéfinissant science et industrie.' },
      { level: 5, variant: 2, icon: '✨', title: 'Architecture IA Générale Certifiée', desc: 'Orchestration industrielle planétaire à très haute valeur ajoutée.' },
    ],
  },
  energy: {
    1: [
      { level: 1, variant: 0, icon: '⚡', title: 'Réseaux Électriques Intelligents (Smart Grid)', desc: 'Pilotage prédictif des pics de demande et réduction des pertes en ligne.' },
      { level: 1, variant: 1, icon: '🌬️', title: 'Parcs Éoliens Offshore Flottants 20 MW', desc: 'Turbines grand fond exploitant les couloirs de vents océaniques.' },
      { level: 1, variant: 2, icon: '☀️', title: 'Cellules Photovoltaïques Tandem Pérovskite', desc: 'Rendement solaire supérieur à 32 % pour fermes industrielles.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '🔋', title: 'Stockage Stationnaire Haute Densité', desc: 'Méga-batteries industrielles stabilisant l’approvisionnement national.' },
      { level: 2, variant: 1, icon: '🌋', title: 'Géothermie Profonde en Boucle Fermée', desc: 'Production électrique pilotable 24h/24 indépendante des combustibles fossiles.' },
      { level: 2, variant: 2, icon: '⛽', title: 'Captage Carbone & Raffinage Propre Gen-2', desc: 'Réduction drastique des coûts réglementaires sur les raffineries.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🧪', title: 'Électrolyseurs Hydrogène Vert Gen-3', desc: 'Décarbonation compétitive de la sidérurgie, du fret maritime et de la chimie.' },
      { level: 3, variant: 1, icon: '🔌', title: 'Interconnexions HVDC Supraconductrices', desc: 'Transport d’électricité longue distance quasi sans perte.' },
      { level: 3, variant: 2, icon: '⛏️', title: 'Hydrométallurgie Propre des Terres Rares', desc: 'Raffinage souverain du lithium, cobalt et néodyme en circuit fermé.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '⚛️', title: 'Petits Réacteurs Modulaires (SMR Gen-4)', desc: 'Énergie pilotable compacte exportable vers les hubs industriels partenaires.' },
      { level: 4, variant: 1, icon: '☢️', title: 'Réacteurs à Sels Fondus & Recyclage Combustible', desc: 'Valorisation complète des stocks nucléaires avec sûreté passive.' },
      { level: 4, variant: 2, icon: '🛰️', title: 'Collecteurs Solaires Micro-Ondes Stratosphériques', desc: 'Alimentation continue des zones isolées et corridors logistiques.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '☀️', title: 'Démonstrateur de Fusion Magnétique Compacte', desc: 'Énergie abondante quasi illimitée bouleversant l’équilibre mondial.' },
      { level: 5, variant: 1, icon: '🌟', title: 'Fusion Inertielle Laser à Haut Rendement', desc: 'Centrales propres industrielles assurant une rente énergétique durable.' },
      { level: 5, variant: 2, icon: '⚡', title: 'Réseau Énergétique Supraconducteur Continental', desc: 'Standard mondial de distribution électrique zéro perte.' },
    ],
  },
  defense: {
    1: [
      { level: 1, variant: 0, icon: '📡', title: 'Radar AESA Multi-Bandes Numérique', desc: 'Détection longue portée améliorée contre cibles furtives et drones.' },
      { level: 1, variant: 1, icon: '🛡️', title: 'Blindage Réactif Composite & Protection Active', desc: 'Survivabilité accrue des brigades mécanisées face aux missiles antichars.' },
      { level: 1, variant: 2, icon: '⚓', title: 'Sonar Remorqué Basse Fréquence Anti-Sous-Marin', desc: 'Sécurisation des approches maritimes et câbles sous-marins.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '🛸', title: 'Essaims de Drones Autonomes Collaboratifs', desc: 'Systèmes tactiques coordonnés par IA embarquée résistants au brouillage.' },
      { level: 2, variant: 1, icon: '✈️', title: 'Ailier Fidèle Furtif (Loyal Wingman)', desc: 'Drone de combat supersonique opérant en binôme avec les chasseurs.' },
      { level: 2, variant: 2, icon: '🤿', title: 'Drones Sous-Marins UUV Longue Endurance', desc: 'Surveillance discrète des détroits et grands fonds stratégiques.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🛡️', title: 'Bouclier Laser Anti-Missiles Tactique', desc: 'Interception dirigée à faible coût unitaire pour infrastructures et navires.' },
      { level: 3, variant: 1, icon: '⚡', title: 'Suite Guerre Électronique Cognitive', desc: 'Adaptation instantanée aux fréquences adverses en combat haute intensité.' },
      { level: 3, variant: 2, icon: '🎯', title: 'Munitions de Précision Longue Portée Guidage IA', desc: 'Frappes en profondeur sans dépendance GPS.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '🚀', title: 'Propulsion Hypersonique Manœuvrante Mach 7', desc: 'Nouvelle génération de vecteurs aéronavals à haute survivabilité.' },
      { level: 4, variant: 1, icon: '⚔️', title: 'Système de Combat Collaboratif Cloud C4ISR', desc: 'Partage de tir instantané entre satellites, chasseurs, frégates et blindés.' },
      { level: 4, variant: 2, icon: '💥', title: 'Canon Électromagnétique Naval Railgun', desc: 'Artillerie hypervéloce à portée transhorizon pour croiseurs modernes.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '🛰️', title: 'Constellation C4ISR Orbitale Souveraine', desc: 'Supériorité informationnelle globale terre-mer-air-espace en temps réel.' },
      { level: 5, variant: 1, icon: '☄️', title: 'Planeur Stratégique Hypersonique Mach 12', desc: 'Dissuasion conventionnelle et stratégique de cinquième génération.' },
      { level: 5, variant: 2, icon: '⚡', title: 'Système Égide Laser Exoatmosphérique', desc: 'Interception stratégique en haute altitude des menaces balistiques.' },
    ],
  },
  industry: {
    1: [
      { level: 1, variant: 0, icon: '🏭', title: 'Usines Connectées & Jumeaux Numériques', desc: 'Maintenance prédictive et baisse de 18 % des coûts de production.' },
      { level: 1, variant: 1, icon: '🚢', title: 'Terminaux Portuaires & Fret Automatisés', desc: 'Rotation accélérée des conteneurs et réduction des engorgements.' },
      { level: 1, variant: 2, icon: '🚆', title: 'Logistique Ferroviaire Prédictive', desc: 'Optimisation algorithmique des corridors industriels continentaux.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '🤖', title: 'Robotique Humanoïde & Lignes Flexibles', desc: 'Relocalisation compétitive sur les chaînes d’assemblage complexes.' },
      { level: 2, variant: 1, icon: '🖨️', title: 'Fabrication Additive Métallique Grande Série', desc: 'Impression 3D titane/acier pour turbines, navires et aérostructures.' },
      { level: 2, variant: 2, icon: '🚗', title: 'Plateforme Véhicules Autonomes & Électriques', desc: 'Standard modulaire exporté sur trois continents.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🔋', title: 'Batteries Solide-État 1 200 km', desc: 'Révolution industrielle dans la mobilité électrique, l’aviation et le fret.' },
      { level: 3, variant: 1, icon: '🏗️', title: 'Acier Vert & Ciment Bas-Carbone', desc: 'Matériaux de construction compétitifs libérés des surtaxes carbone.' },
      { level: 3, variant: 2, icon: '✈️', title: 'Turbopropulseurs Hydrogène Aviation Régionale', desc: 'Rupture technologique dans le transport aérien moyen-courrier.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '🧬', title: 'Matériaux Composites Biosourcés Ultra-Légers', desc: 'Alliages et polymères nouvelle génération pour l’aérospatial et le naval.' },
      { level: 4, variant: 1, icon: '🚄', title: 'Corridors Fret Grande Vitesse Maglev', desc: 'Interconnexion industrielle éclair réduisant les délais logistiques de 60 %.' },
      { level: 4, variant: 2, icon: '🔧', title: 'Micro-Usines Modulaires Déployables', desc: 'Exportation de capacités industrielles clé en main chez les partenaires.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '⚙️', title: 'Giga-Fonderies Autonomes Zéro Carbone', desc: 'Standard mondial de production industrielle circulaire à très haute marge.' },
      { level: 5, variant: 1, icon: '⚛️', title: 'Nanomatériaux Métalliques Auto-Réparants', desc: 'Alliages programmables révolutionnant infrastructures et aérospatial.' },
      { level: 5, variant: 2, icon: '🌌', title: 'Chaînes Industrielles Terre-Orbite Intégrées', desc: 'Alliages ultra-purs forgés en microgravité pour l’industrie terrestre.' },
    ],
  },
  finance: {
    1: [
      { level: 1, variant: 0, icon: '💳', title: 'Paiements Instantanés Transfrontaliers', desc: 'Compensation commerciale en temps réel sur les corridors internationaux.' },
      { level: 1, variant: 1, icon: '🏦', title: 'Banque Ouverte & Trésorerie Algorithmique', desc: 'Réduction des coûts d’intermédiation pour les exportateurs nationaux.' },
      { level: 1, variant: 2, icon: '📑', title: 'Assurance-Crédit Maritime & Risque Pays IA', desc: 'Couverture dynamique des routes commerciales sous tension.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '📊', title: 'Moteurs IA d’Analyse Risque & Crédit', desc: 'Réduction des défauts bancaires et financement accéléré des PME.' },
      { level: 2, variant: 1, icon: '💱', title: 'Plateforme Change Multi-Devises Souveraine', desc: 'Règlements bilatéraux directs à frais réduits.' },
      { level: 2, variant: 2, icon: '🌱', title: 'Obligations Vertes & Financement Transition', desc: 'Attraction massive de capitaux institutionnels internationaux.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🔐', title: 'Actifs Tokenisés & Obligations Souveraines', desc: 'Liquidité continue sur les marchés de capitaux et coûts d’émission réduits.' },
      { level: 3, variant: 1, icon: '⚖️', title: 'Conformité Automatisée & Audit Temps Réel', desc: 'Réduction du risque systémique et confiance renforcée des agences.' },
      { level: 3, variant: 2, icon: '🏛️', title: 'Fonds d’Investissement Stratégique Co-Piloté', desc: 'Mobilisation rapide de capitaux vers la deep-tech et les infrastructures.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '🌐', title: 'Chambre de Compensation Souveraine Multi-Devises', desc: 'Autonomie financière accrue face aux sanctions et volatilités externes.' },
      { level: 4, variant: 1, icon: '💎', title: 'Règlement Interbancaire MNBC Programmable', desc: 'Circulation monétaire instantanée sans friction sur tout le bloc.' },
      { level: 4, variant: 2, icon: '📈', title: 'Gestion d’Actifs Prédictive Haute Fréquence', desc: 'Surperformance durable des fonds souverains et banques nationales.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '🛡️', title: 'Sécurité Post-Quantique Bancaire Globale', desc: 'Architecture cryptographique inviolable adoptée par les grandes places.' },
      { level: 5, variant: 1, icon: '🌌', title: 'Place Financière Quantique de Référence', desc: 'Optimisation de portefeuille à l’échelle planétaire et primauté monétaire.' },
      { level: 5, variant: 2, icon: '👑', title: 'Standard Monétaire & Règlement International', desc: 'Rayonnement financier mondial abaissant durablement le coût du capital.' },
    ],
  },
  luxury: {
    1: [
      { level: 1, variant: 0, icon: '👜', title: 'Traçabilité Blockchain & Maisons Haute Couture', desc: 'Authentification cryptographique et marges accrues à l’export.' },
      { level: 1, variant: 1, icon: '⌚', title: 'Micro-Horlogerie de Précision & Alliages Nobles', desc: 'Savoir-faire certifié prisé des capitales mondiales.' },
      { level: 1, variant: 2, icon: '🍷', title: 'Appellations Contrôlées & Logistique Climatique', desc: 'Distribution premium mondiale garantissant qualité et rareté.' },
    ],
    2: [
      { level: 2, variant: 0, icon: '💎', title: 'Ateliers Savoir-Faire & Design Assisté par IA', desc: 'Personnalisation sur mesure à grande échelle et cycle accéléré.' },
      { level: 2, variant: 1, icon: '🧴', title: 'Cosmétique Biomimétique & Formulation Propre', desc: 'Innovation dermatologique haut de gamme à forte marge export.' },
      { level: 2, variant: 2, icon: '🎨', title: 'Studios Créatifs & Expériences Spatiales 3D', desc: 'Défilés et vitrines immersives captant la clientèle internationale.' },
    ],
    3: [
      { level: 3, variant: 0, icon: '🧵', title: 'Textiles Durables & Cuirs Biosourcés d’Exception', desc: 'Standard environnemental mondial dans la mode et la maroquinerie.' },
      { level: 3, variant: 1, icon: '💍', title: 'Haute Joaillerie Éthique & Cristaux de Synthèse', desc: 'Chaîne d’approvisionnement irréprochable et prestige international.' },
      { level: 3, variant: 2, icon: '🏨', title: 'Hôtellerie Signature & Tourisme Culturel d’Élite', desc: 'Rayonnement doux et rentrée de devises sur les cinq continents.' },
    ],
    4: [
      { level: 4, variant: 0, icon: '🏛️', title: 'Réseaux Flagship Immersifs Mondiaux', desc: 'Maisons phares dans les grandes métropoles d’Europe, d’Amérique et d’Asie.' },
      { level: 4, variant: 1, icon: '🧬', title: 'Biocosmétique Régénérative & Longévité Premium', desc: 'Convergence du luxe et des biotechnologies de pointe.' },
      { level: 4, variant: 2, icon: '🎭', title: 'Mécénat Culturel & Académies d’Artisanat', desc: 'Influence culturelle mondiale durable et recrutement des meilleurs créateurs.' },
    ],
    5: [
      { level: 5, variant: 0, icon: '👑', title: 'Hégémonie Culturelle & Luxe Souverain', desc: 'Domination incontestée du prestige mondial, dopant Soft Power et exports.' },
      { level: 5, variant: 1, icon: '✨', title: 'Standard Mondial d’Art de Vivre & Design', desc: 'Référence universelle des industries créatives et patrimoniales.' },
      { level: 5, variant: 2, icon: '🌟', title: 'Écosystème Culturel & Luxe Planétaire', desc: 'Rayonnement symbolique majeur soutenant la diplomatie nationale.' },
    ],
  },
};
