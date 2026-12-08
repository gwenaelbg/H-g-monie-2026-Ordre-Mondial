import {
  BRANCH_TO_CORP_SECTORS,
  CORP_SECTOR_TO_BRANCHES,
  CORPORATE_TECH_BANK,
  LEGACY_TECH_ID_MAP,
  NATIONAL_TECH_MAP,
  NATIONAL_TECHS,
  type CorpSectorKey,
  type CorporateTechMilestone,
  type NationalTechDefinition,
  type TechBranchId,
} from './techTreeData';

export interface ActiveResearchState {
  id: string;
  monthsLeft: number;
  totalMonths: number;
}

export interface RndDiscountState {
  pct: number;
  turnsLeft: number;
}

export interface StolenPatentRecord {
  id?: string;
  techId?: string;
  name?: string;
  icon?: string;
  sourceNationId?: string;
  sourceName?: string;
  turn?: number;
  effectSummary?: string;
}

export interface TechCostModifiers {
  /** Multiplicateur issu des traits nationaux, focus, port spatial, etc. (défaut 1) */
  traitAndFocusCostMult?: number;
  /** Réduction de mois issue des traits nationaux / station / télescope (défaut 0) */
  externalMonthsSaved?: number;
  /** Bonus spécifique par branche (ex: port spatial -15% sur space) */
  branchCostMult?: Partial<Record<TechBranchId, number>>;
}

export interface StolenPatentDiscountResult {
  costBud: number;
  durationMonths: number;
  patentApplied: boolean;
  patentSource: string | null;
  patentName: string | null;
}

export type TechAvailabilityStatus =
  | 'completed'
  | 'active'
  | 'available'
  | 'locked_prereq'
  | 'locked_era'
  | 'locked_exclusive';

export interface TechAvailabilityEntry {
  tech: NationalTechDefinition;
  status: TechAvailabilityStatus;
  canStart: boolean;
  blockReason: string | null;
  missingPrerequisites: string[];
  exclusiveBlockedBy: string | null;
  baseCostBud: number;
  effectiveCostBud: number;
  baseDurationMonths: number;
  effectiveDurationMonths: number;
  hasPatentDiscount: boolean;
  patentSource: string | null;
  hasRndDiscount: boolean;
  worldFirstHolderId: string | null;
  isWorldFirstPlayer: boolean;
}

export interface CumulativeTechBonuses {
  completedCount: number;
  completedByBranch: Record<TechBranchId, number>;
  monthly: {
    pop: number;
    pib: number;
    pouv: number;
    bud: number;
    arm: number;
    softPower: number;
  };
  cyberDefenseBonus: number;
  inflationReductionPct: number;
  debtInterestReduction: number;
  globalHubsBonus: number;
  spaceCostMult: number;
  spaceMonthsSaved: number;
  energyCrisisResistance: number;
  unlocksHypersonicGlide: boolean;
  warWearMult: number;
  warCostMult: number;
  corpsCostDiscountPct: number;
  rndCostMult: number;
  rndMonthsSaved: number;
  revoltRiskMult: number;
  cableDividendMult: number;
  rndFreezeImmunity: boolean;
  sigintDetectionMult: number;
  resourceYieldBonusPct: number;
  powerScoreTotal: number;
  /** Bonus passif (+15% par tech nationale complétée dans la branche associée) pour le techProgress des entreprises */
  corpSectorProgressBonusPct: Record<CorpSectorKey, number>;
}

export interface AvailableTechsInput {
  completed: readonly string[];
  active: ActiveResearchState | null;
  budget: number;
  eraIndex: number;
  rndDiscount?: RndDiscountState | null;
  rndFreezeTurns?: number;
  stolenPatents?: readonly StolenPatentRecord[];
  worldFirstTechs?: Readonly<Record<string, string>>;
  playerId?: string | null;
  modifiers?: TechCostModifiers;
}

export interface AdvanceResearchInput {
  active: ActiveResearchState | null;
  completed: readonly string[];
  rndDiscount?: RndDiscountState | null;
  rndFreezeTurns?: number;
  researchPartnersCount?: number;
  turn: number;
  playerId: string;
  playerDisplayName: string;
  worldFirstTechs?: Readonly<Record<string, string>>;
}

export interface TechNewsDispatch {
  category: string;
  title: string;
  body: string;
  isMajor: boolean;
}

export interface AdvanceResearchResult {
  active: ActiveResearchState | null;
  completed: string[];
  rndDiscount: RndDiscountState;
  worldFirstTechs: Record<string, string>;
  frozen: boolean;
  completedTech: NationalTechDefinition | null;
  isWorldFirst: boolean;
  worldFirstSoftPowerGain: number;
  newsArticles: TechNewsDispatch[];
}

export interface AiNationTechProfile {
  id: string;
  name: string;
  economy: number;
  tier?: string;
  rank?: number;
  annexedBy?: string | null;
  partition?: unknown;
  rndFreezeTurns?: number;
}

export interface AiTechSimulationResult {
  worldFirstTechs: Record<string, string>;
  newlyClaimed: Array<{
    tech: NationalTechDefinition;
    nationId: string;
    nationName: string;
    news: TechNewsDispatch;
  }>;
}

/**
 * Résout un identifiant technologique v8 ou v9 vers son identifiant canonique v9.
 * Retourne null si l'identifiant est inconnu.
 */
export function normalizeTechId(rawId: unknown): string | null {
  if (typeof rawId !== 'string' || !rawId) return null;
  if (NATIONAL_TECH_MAP[rawId]) return rawId;
  const mapped = LEGACY_TECH_ID_MAP[rawId];
  if (mapped && NATIONAL_TECH_MAP[mapped]) return mapped;
  return null;
}

/**
 * Normalise et déduplique `research.completed` pour une rétrocompatibilité totale (v8 -> v9).
 * Les anciens IDs valides sont mappés ; les IDs inconnus ou invalides sont ignorés proprement.
 */
export function normalizeCompletedTechIds(rawIds: unknown): string[] {
  if (!Array.isArray(rawIds)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < rawIds.length; i++) {
    const canon = normalizeTechId(rawIds[i]);
    if (canon && !seen.has(canon)) {
      seen.add(canon);
      out.push(canon);
    }
  }
  return out;
}

/**
 * Vérifie si un brevet volé (`defconSystem.espionage.stolenPatents`) correspond à la technologie ciblée
 * et applique une réduction de -25 % sur son coût budgétaire et sa durée.
 */
export function applyStolenPatentDiscount(
  tech: NationalTechDefinition,
  baseCostBud: number,
  baseDurationMonths: number,
  stolenPatents?: readonly StolenPatentRecord[] | null
): StolenPatentDiscountResult {
  const safeCost = Math.max(2, Math.round(baseCostBud));
  const safeMonths = Math.max(1, Math.round(baseDurationMonths));

  if (!Array.isArray(stolenPatents) || stolenPatents.length === 0) {
    return {
      costBud: safeCost,
      durationMonths: safeMonths,
      patentApplied: false,
      patentSource: null,
      patentName: null,
    };
  }

  const branchKeywords: Record<TechBranchId, RegExp> = {
    energy: /énergie|energie|smr|fusion|hydrog|smart grid|réacteur|extract|uranium/i,
    defense: /drone|défense|defense|missile|hyperson|railgun|radar|guerre électr|c4isr/i,
    cyber: /cyber|osint|sigint|quantique|zero-trust|espion|crypto|ia/i,
    industry: /port|robot|litho|puce|nanofab|corridor|hvdc|industr|usine/i,
    society: /biotech|santé|agri|mnbc|paiement|longévité|finance|banque/i,
    space: /spatial|espace|lanceur|satellite|orbite|lunaire|propulsion|fusée/i,
  };

  let matched: StolenPatentRecord | null = null;
  for (let i = 0; i < stolenPatents.length; i++) {
    const p = stolenPatents[i];
    if (!p || typeof p !== 'object') continue;
    const canonPatentId = p.techId ? normalizeTechId(p.techId) : null;
    if (canonPatentId && canonPatentId === tech.id) {
      matched = p;
      break;
    }
    if (p.techId === `branch:${tech.branch}`) {
      matched = p;
      break;
    }
    if (
      p.techId === 'corp_patent' &&
      typeof p.name === 'string' &&
      branchKeywords[tech.branch].test(`${p.name} ${p.effectSummary || ''}`)
    ) {
      matched = p;
      break;
    }
  }

  if (!matched) {
    return {
      costBud: safeCost,
      durationMonths: safeMonths,
      patentApplied: false,
      patentSource: null,
      patentName: null,
    };
  }

  return {
    costBud: Math.max(2, Math.round(safeCost * 0.75)),
    durationMonths: Math.max(1, Math.round(safeMonths * 0.75)),
    patentApplied: true,
    patentSource: matched.sourceName || matched.sourceNationId || 'Renseignement',
    patentName: matched.name || tech.name,
  };
}

/**
 * Calcule l'agrégation pure et déterministe de tous les bonus passifs des technologies complétées.
 */
export function computeTechBonuses(completedIds: readonly string[]): CumulativeTechBonuses {
  const normalized = normalizeCompletedTechIds(completedIds);
  const completedByBranch: Record<TechBranchId, number> = {
    energy: 0,
    defense: 0,
    cyber: 0,
    industry: 0,
    society: 0,
    space: 0,
  };

  const monthly = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0, softPower: 0 };
  let cyberDefenseBonus = 0;
  let inflationReductionPct = 0;
  let debtInterestReduction = 0;
  let globalHubsBonus = 0;
  let spaceCostMult = 1;
  let spaceMonthsSaved = 0;
  let energyCrisisResistance = 0;
  let unlocksHypersonicGlide = false;
  let warWearMult = 1;
  let warCostMult = 1;
  let corpsCostDiscountPct = 0;
  let rndCostMult = 1;
  let rndMonthsSaved = 0;
  let revoltRiskMult = 1;
  let cableDividendMult = 1;
  let rndFreezeImmunity = false;
  let sigintDetectionMult = 1;
  let resourceYieldBonusPct = 0;
  let powerScoreTotal = 0;

  for (let i = 0; i < normalized.length; i++) {
    const tech = NATIONAL_TECH_MAP[normalized[i]];
    if (!tech) continue;
    completedByBranch[tech.branch] += 1;
    powerScoreTotal += tech.score;

    const inst = tech.effects.instant;
    if (inst) {
      if (inst.cyberDefense) cyberDefenseBonus += inst.cyberDefense;
      if (inst.unlocksHypersonicGlide) unlocksHypersonicGlide = true;
    }

    const p = tech.effects.passive;
    if (p) {
      if (p.pop) monthly.pop += p.pop;
      if (p.pib) monthly.pib += p.pib;
      if (p.pouv) monthly.pouv += p.pouv;
      if (p.bud) monthly.bud += p.bud;
      if (p.arm) monthly.arm += p.arm;
      if (p.softPower) monthly.softPower += p.softPower;
      if (p.inflationReductionPct) inflationReductionPct += p.inflationReductionPct;
      if (p.debtInterestReduction) debtInterestReduction += p.debtInterestReduction;
      if (p.globalHubsBonus) globalHubsBonus += p.globalHubsBonus;
      if (p.spaceCostMult) spaceCostMult *= p.spaceCostMult;
      if (p.spaceMonthsSaved) spaceMonthsSaved += p.spaceMonthsSaved;
      if (p.energyCrisisResistance) {
        energyCrisisResistance = Math.max(energyCrisisResistance, p.energyCrisisResistance);
      }
      if (p.warWearMult) warWearMult *= p.warWearMult;
      if (p.warCostMult) warCostMult *= p.warCostMult;
      if (p.corpsCostDiscountPct) corpsCostDiscountPct += p.corpsCostDiscountPct;
      if (p.rndCostMult) rndCostMult *= p.rndCostMult;
      if (p.rndMonthsSaved) rndMonthsSaved += p.rndMonthsSaved;
      if (p.revoltRiskMult) revoltRiskMult *= p.revoltRiskMult;
      if (p.cableDividendMult) cableDividendMult = Math.max(cableDividendMult, p.cableDividendMult);
      if (p.rndFreezeImmunity) rndFreezeImmunity = true;
      if (p.sigintDetectionMult) sigintDetectionMult *= p.sigintDetectionMult;
      if (p.resourceYieldBonusPct) resourceYieldBonusPct += p.resourceYieldBonusPct;
    }
  }

  const round1 = (n: number) => Math.round(n * 10) / 10;
  const round2 = (n: number) => Math.round(n * 100) / 100;

  // Synergie État -> Entreprises : +15% de vitesse techProgress par tech nationale complétée dans la branche correspondante
  const corpSectorProgressBonusPct: Record<CorpSectorKey, number> = {
    tech: 0,
    industry: 0,
    defense: 0,
    energy: 0,
    finance: 0,
    luxury: 0,
  };
  (Object.keys(CORP_SECTOR_TO_BRANCHES) as CorpSectorKey[]).forEach((sector) => {
    const branches = CORP_SECTOR_TO_BRANCHES[sector];
    let totalTechs = 0;
    for (let i = 0; i < branches.length; i++) {
      totalTechs += completedByBranch[branches[i]] || 0;
    }
    corpSectorProgressBonusPct[sector] = totalTechs * 15;
  });

  return {
    completedCount: normalized.length,
    completedByBranch,
    monthly: {
      pop: round1(monthly.pop),
      pib: round1(monthly.pib),
      pouv: round1(monthly.pouv),
      bud: round1(monthly.bud),
      arm: round1(monthly.arm),
      softPower: round1(monthly.softPower),
    },
    cyberDefenseBonus: Math.min(4, cyberDefenseBonus),
    inflationReductionPct: Math.min(0.65, round2(inflationReductionPct)),
    debtInterestReduction: Math.min(1.8, round2(debtInterestReduction)),
    globalHubsBonus,
    spaceCostMult: Math.max(0.45, round2(spaceCostMult)),
    spaceMonthsSaved: Math.min(4, spaceMonthsSaved),
    energyCrisisResistance: Math.min(1, round2(energyCrisisResistance)),
    unlocksHypersonicGlide,
    warWearMult: Math.max(0.55, round2(warWearMult)),
    warCostMult: Math.max(0.55, round2(warCostMult)),
    corpsCostDiscountPct: Math.min(0.45, round2(corpsCostDiscountPct)),
    rndCostMult: Math.max(0.6, round2(rndCostMult)),
    rndMonthsSaved: Math.min(3, rndMonthsSaved),
    revoltRiskMult: Math.max(0.35, round2(revoltRiskMult)),
    cableDividendMult,
    rndFreezeImmunity,
    sigintDetectionMult: Math.max(0.3, round2(sigintDetectionMult)),
    resourceYieldBonusPct: Math.min(0.75, round2(resourceYieldBonusPct)),
    powerScoreTotal,
    corpSectorProgressBonusPct,
  };
}

/**
 * Calcule le statut complet, le coût effectif (après réductions R&D et brevets volés)
 * et l'éligibilité des 30 technologies nationales.
 */
export function getAvailableTechs(input: AvailableTechsInput): TechAvailabilityEntry[] {
  const completedList = normalizeCompletedTechIds(input.completed);
  const completedSet = new Set(completedList);
  const activeCanonId = input.active ? normalizeTechId(input.active.id) : null;
  const bonuses = computeTechBonuses(completedList);
  const eraIndex = Math.max(0, Math.floor(Number(input.eraIndex) || 0));
  const budget = Number(input.budget) || 0;
  const freezeTurns = Math.max(0, Math.floor(Number(input.rndFreezeTurns) || 0));
  const discountPct =
    input.rndDiscount && input.rndDiscount.turnsLeft > 0 && input.rndDiscount.pct > 0
      ? Math.min(45, input.rndDiscount.pct)
      : 0;
  const worldFirstMap = input.worldFirstTechs || {};
  const traitMult = input.modifiers?.traitAndFocusCostMult ?? 1;
  const externalMonthsSaved = input.modifiers?.externalMonthsSaved ?? 0;
  const branchMults = input.modifiers?.branchCostMult || {};

  return NATIONAL_TECHS.map((tech) => {
    const isCompleted = completedSet.has(tech.id);
    const isActive = activeCanonId === tech.id;

    // Coût et durée avant brevet volé
    const branchMult = branchMults[tech.branch] ?? 1;
    let rawCost = tech.costBud * traitMult * branchMult * bonuses.rndCostMult;
    if (discountPct > 0) {
      rawCost *= 1 - discountPct / 100;
    }
    const prePatentCost = Math.max(3, Math.round(rawCost));
    const prePatentMonths = Math.max(
      2,
      tech.durationMonths - bonuses.rndMonthsSaved - externalMonthsSaved
    );

    const patentResult = applyStolenPatentDiscount(
      tech,
      prePatentCost,
      prePatentMonths,
      input.stolenPatents
    );

    const missingPrerequisites = tech.prerequisites.filter((reqId) => !completedSet.has(reqId));
    const exclusiveBlockedBy =
      (tech.exclusiveWith || []).find(
        (exId) => completedSet.has(exId) || activeCanonId === exId
      ) || null;

    let status: TechAvailabilityStatus = 'available';
    let blockReason: string | null = null;

    if (isCompleted) {
      status = 'completed';
    } else if (isActive) {
      status = 'active';
    } else if (exclusiveBlockedBy) {
      status = 'locked_exclusive';
      const exDef = NATIONAL_TECH_MAP[exclusiveBlockedBy];
      blockReason = `Exclusif avec ${exDef ? exDef.name : exclusiveBlockedBy}`;
    } else if (missingPrerequisites.length > 0) {
      status = 'locked_prereq';
      const firstMissing = NATIONAL_TECH_MAP[missingPrerequisites[0]];
      blockReason = `Requiert : ${firstMissing ? firstMissing.name : missingPrerequisites[0]}`;
    } else if (eraIndex < tech.minEra) {
      status = 'locked_era';
      blockReason = `Requiert l’Ère ${tech.minEra + 1}`;
    }

    let canStart = status === 'available';
    if (canStart && freezeTurns > 0) {
      canStart = false;
      blockReason = `R&D gelée (${freezeTurns} mois restant${freezeTurns > 1 ? 's' : ''})`;
    } else if (canStart && activeCanonId) {
      canStart = false;
      blockReason = 'Une autre recherche est en cours';
    } else if (canStart && budget < patentResult.costBud) {
      canStart = false;
      blockReason = `Budget insuffisant (${patentResult.costBud} % requis)`;
    }

    const holderId = worldFirstMap[tech.id] || null;
    const isWorldFirstPlayer = Boolean(holderId && input.playerId && holderId === input.playerId);

    return {
      tech,
      status,
      canStart,
      blockReason,
      missingPrerequisites,
      exclusiveBlockedBy,
      baseCostBud: tech.costBud,
      effectiveCostBud: patentResult.costBud,
      baseDurationMonths: tech.durationMonths,
      effectiveDurationMonths: patentResult.durationMonths,
      hasPatentDiscount: patentResult.patentApplied,
      patentSource: patentResult.patentSource,
      hasRndDiscount: discountPct > 0,
      worldFirstHolderId: holderId,
      isWorldFirstPlayer,
    };
  });
}

/**
 * Fait avancer la recherche active d'un tour en respectant `rndDiscount`, `rndFreezeTurns`,
 * les pactes R&D et l'attribution de la "Première mondiale" (`worldFirstTechs`).
 */
export function advanceResearchTurn(input: AdvanceResearchInput): AdvanceResearchResult {
  const completed = normalizeCompletedTechIds(input.completed);
  const worldFirstTechs: Record<string, string> = { ...(input.worldFirstTechs || {}) };
  const newsArticles: TechNewsDispatch[] = [];

  // Décrémenter la subvention R&D
  let rndDiscount: RndDiscountState = input.rndDiscount
    ? { pct: Number(input.rndDiscount.pct) || 0, turnsLeft: Number(input.rndDiscount.turnsLeft) || 0 }
    : { pct: 0, turnsLeft: 0 };
  if (rndDiscount.turnsLeft > 0) {
    rndDiscount = {
      pct: rndDiscount.pct,
      turnsLeft: rndDiscount.turnsLeft - 1,
    };
    if (rndDiscount.turnsLeft <= 0) {
      rndDiscount = { pct: 0, turnsLeft: 0 };
    }
  }

  const frozen = Math.max(0, Number(input.rndFreezeTurns) || 0) > 0;
  if (!input.active || frozen) {
    return {
      active: input.active ? { ...input.active } : null,
      completed,
      rndDiscount,
      worldFirstTechs,
      frozen: Boolean(input.active && frozen),
      completedTech: null,
      isWorldFirst: false,
      worldFirstSoftPowerGain: 0,
      newsArticles,
    };
  }

  const activeCanonId = normalizeTechId(input.active.id);
  const techDef = activeCanonId ? NATIONAL_TECH_MAP[activeCanonId] : null;
  if (!techDef) {
    return {
      active: null,
      completed,
      rndDiscount,
      worldFirstTechs,
      frozen: false,
      completedTech: null,
      isWorldFirst: false,
      worldFirstSoftPowerGain: 0,
      newsArticles,
    };
  }

  let step = 1;
  const partners = Math.max(0, Math.floor(Number(input.researchPartnersCount) || 0));
  if (partners > 0 && input.active.monthsLeft > 1) {
    const cadence = partners >= 3 ? 2 : 3;
    if (input.turn % cadence === 0) step += 1;
  }

  const nextMonthsLeft = input.active.monthsLeft - step;
  if (nextMonthsLeft > 0) {
    return {
      active: {
        id: techDef.id,
        monthsLeft: nextMonthsLeft,
        totalMonths: Math.max(input.active.totalMonths, nextMonthsLeft),
      },
      completed,
      rndDiscount,
      worldFirstTechs,
      frozen: false,
      completedTech: null,
      isWorldFirst: false,
      worldFirstSoftPowerGain: 0,
      newsArticles,
    };
  }

  // Achèvement de la technologie
  if (!completed.includes(techDef.id)) {
    completed.push(techDef.id);
  }

  let isWorldFirst = false;
  let worldFirstSoftPowerGain = 0;
  if (!worldFirstTechs[techDef.id]) {
    worldFirstTechs[techDef.id] = input.playerId;
    isWorldFirst = true;
    worldFirstSoftPowerGain = techDef.worldFirstBonus.softPower;
    newsArticles.push({
      category: 'SCIENCE & PREMIÈRE MONDIALE',
      title: `🏆 ${techDef.worldFirstBonus.headline} (${input.playerDisplayName})`,
      body: `${techDef.worldFirstBonus.summary} Les laboratoires de ${input.playerDisplayName} devancent l’ensemble des puissances mondiales (+${worldFirstSoftPowerGain} % Rayonnement).`,
      isMajor: techDef.tier >= 3,
    });
  } else {
    newsArticles.push({
      category: 'SCIENCE & TECHNOLOGIE',
      title: `Percée R&D : ${input.playerDisplayName} déploie « ${techDef.name} »`,
      body: `${techDef.desc} Effets permanents : ${techDef.fxText}.`,
      isMajor: false,
    });
  }

  return {
    active: null,
    completed,
    rndDiscount,
    worldFirstTechs,
    frozen: false,
    completedTech: techDef,
    isWorldFirst,
    worldFirstSoftPowerGain,
    newsArticles,
  };
}

/**
 * Fait progresser les grandes IA mondiales de façon réaliste selon leur PIB, leur rang et le tour,
 * pour alimenter la course aux "Premières mondiales" (`worldFirstTechs`).
 */
export function simulateAiTechProgress(params: {
  turn: number;
  playerId: string;
  nations: readonly AiNationTechProfile[];
  worldFirstTechs: Readonly<Record<string, string>>;
  rng?: () => number;
}): AiTechSimulationResult {
  const worldFirstTechs: Record<string, string> = { ...(params.worldFirstTechs || {}) };
  const newlyClaimed: AiTechSimulationResult['newlyClaimed'] = [];
  const rand = params.rng || Math.random;

  // Évaluer la course IA tous les 4 tours à partir du tour 6 pour éviter le bruit excessif
  if (params.turn < 6 || params.turn % 4 !== 0) {
    return { worldFirstTechs, newlyClaimed };
  }

  // Filtrer les puissances IA majeures vivantes et non gelées
  const contenders = params.nations
    .filter(
      (n) =>
        n &&
        n.id !== params.playerId &&
        !n.annexedBy &&
        !n.partition &&
        !(n.rndFreezeTurns && n.rndFreezeTurns > 0) &&
        (n.economy >= 64 || n.tier === 'superpuissance' || n.tier === 'grande')
    )
    .sort((a, b) => (b.economy || 0) - (a.economy || 0))
    .slice(0, 14);

  if (contenders.length === 0) {
    return { worldFirstTechs, newlyClaimed };
  }

  // Palier maximal atteignable par les IA selon le tour courant
  const maxTierByTurn =
    params.turn >= 165 ? 5 : params.turn >= 115 ? 4 : params.turn >= 65 ? 3 : params.turn >= 26 ? 2 : 1;

  // Chercher les technologies non encore revendiquées dont les prérequis sont eux-mêmes déjà revendiqués (ou tier 1)
  const candidates = NATIONAL_TECHS.filter((t) => {
    if (worldFirstTechs[t.id]) return false;
    if (t.tier > maxTierByTurn) return false;
    if (t.prerequisites.some((reqId) => !worldFirstTechs[reqId])) return false;
    return true;
  });

  if (candidates.length === 0) {
    return { worldFirstTechs, newlyClaimed };
  }

  // Probabilité mesurée (1 percée IA au plus tous les 4 tours) pour laisser au joueur une vraie course compétitive
  const topAi = contenders[0];
  const baseChance = Math.min(0.48, 0.16 + Math.max(0, (topAi.economy - 65) * 0.008));
  if (rand() > baseChance) {
    return { worldFirstTechs, newlyClaimed };
  }

  // Pondérer les candidats par priorité de palier bas d'abord
  candidates.sort((a, b) => a.tier - b.tier);
  const pool = candidates.slice(0, Math.min(6, candidates.length));
  const pickedTech = pool[Math.floor(rand() * pool.length)];

  // Pondérer la puissance IA qui décroche la percée par PIB et affinité de branche
  const branchAffinity: Record<TechBranchId, ReadonlySet<string>> = {
    energy: new Set(['FR', 'CN', 'US', 'JP', 'DE', 'KR', 'NO', 'SE']),
    defense: new Set(['US', 'CN', 'RU', 'FR', 'UK', 'IL', 'IN', 'KR']),
    cyber: new Set(['US', 'CN', 'IL', 'UK', 'RU', 'EE', 'KR', 'SG']),
    industry: new Set(['CN', 'DE', 'JP', 'KR', 'TW', 'US', 'NL', 'CH']),
    society: new Set(['CH', 'FR', 'DE', 'JP', 'US', 'UK', 'SG', 'SE']),
    space: new Set(['US', 'CN', 'FR', 'IN', 'JP', 'RU', 'EU', 'UK']),
  };

  let weightSum = 0;
  const weighted = contenders.map((n, idx) => {
    const rankBonus = Math.max(0.4, 2.2 - idx * 0.14);
    const aff = branchAffinity[pickedTech.branch].has(n.id) ? 1.55 : 1.0;
    const w = Math.max(0.1, ((n.economy - 50) / 30) * rankBonus * aff);
    weightSum += w;
    return { nation: n, weight: w };
  });

  let roll = rand() * weightSum;
  let winner = contenders[0];
  for (let i = 0; i < weighted.length; i++) {
    roll -= weighted[i].weight;
    if (roll <= 0) {
      winner = weighted[i].nation;
      break;
    }
  }

  worldFirstTechs[pickedTech.id] = winner.id;
  newlyClaimed.push({
    tech: pickedTech,
    nationId: winner.id,
    nationName: winner.name,
    news: {
      category: 'COURSE TECHNOLOGIQUE',
      title: `${winner.name} décroche la première mondiale : ${pickedTech.name}`,
      body: `Les laboratoires de ${winner.name} devancent la concurrence internationale sur « ${pickedTech.name} » (${pickedTech.icon} Palier ${pickedTech.tier}). L’espionnage industriel permet d’en exfiltrer le brevet.`,
      isMajor: pickedTech.tier >= 4,
    },
  });

  return { worldFirstTechs, newlyClaimed };
}

/**
 * Sélectionne une technologie d'entreprise (niveaux 1 à 5) en garantissant l'absence de doublon
 * au sein d'un même pays grâce à la banque multi-variantes.
 */
export function getCorporateTechForCompany(
  sectorKey: string,
  level: number,
  usedTitlesInCountry?: ReadonlySet<string> | readonly string[] | null,
  companySeed = 0
): CorporateTechMilestone {
  const safeSector: CorpSectorKey =
    sectorKey === 'tech' ||
    sectorKey === 'energy' ||
    sectorKey === 'defense' ||
    sectorKey === 'industry' ||
    sectorKey === 'finance' ||
    sectorKey === 'luxury'
      ? sectorKey
      : 'industry';
  const clampedLv = Math.max(1, Math.min(5, Math.round(level) || 1)) as 1 | 2 | 3 | 4 | 5;
  const variants = CORPORATE_TECH_BANK[safeSector][clampedLv];
  const usedSet =
    usedTitlesInCountry instanceof Set
      ? new Set(Array.from(usedTitlesInCountry, (t) => String(t || '').trim().toLowerCase()))
      : Array.isArray(usedTitlesInCountry)
        ? new Set(usedTitlesInCountry.map((t) => String(t || '').trim().toLowerCase()))
        : null;

  const startIdx = Math.abs(Math.floor(companySeed)) % variants.length;
  if (usedSet) {
    for (let offset = 0; offset < variants.length; offset++) {
      const candidate = variants[(startIdx + offset) % variants.length];
      if (!usedSet.has(candidate.title.trim().toLowerCase())) {
        return candidate;
      }
    }
    // Fallback sur les autres paliers du même secteur si toutes les variantes du palier sont déjà prises
    const allLevels: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];
    for (const lv of allLevels) {
      if (lv === clampedLv) continue;
      const lvVariants = CORPORATE_TECH_BANK[safeSector][lv];
      for (let offset = 0; offset < lvVariants.length; offset++) {
        const candidate = lvVariants[(startIdx + offset) % lvVariants.length];
        if (!usedSet.has(candidate.title.trim().toLowerCase())) {
          return candidate;
        }
      }
    }
    // Dernier recours sur les autres secteurs pour garantir l'unicité stricte
    const allSectors: CorpSectorKey[] = ['tech', 'energy', 'defense', 'industry', 'finance', 'luxury'];
    for (const sec of allSectors) {
      if (sec === safeSector) continue;
      const secVariants = CORPORATE_TECH_BANK[sec][clampedLv];
      for (let offset = 0; offset < secVariants.length; offset++) {
        const candidate = secVariants[(startIdx + offset) % secVariants.length];
        if (!usedSet.has(candidate.title.trim().toLowerCase())) {
          return candidate;
        }
      }
    }
  }
  return variants[startIdx];
}

/**
 * Recherche un jalon technologique d'entreprise par son titre exact (insensible à la casse).
 */
export function findCorporateTechByTitle(
  title: string,
  sectorKey?: string
): CorporateTechMilestone | null {
  const norm = String(title || '').trim().toLowerCase();
  if (!norm) return null;
  const allSectors: CorpSectorKey[] = ['tech', 'energy', 'defense', 'industry', 'finance', 'luxury'];
  const orderedSectors: CorpSectorKey[] =
    sectorKey && allSectors.includes(sectorKey as CorpSectorKey)
      ? [sectorKey as CorpSectorKey, ...allSectors.filter((s) => s !== sectorKey)]
      : allSectors;
  const allLevels: Array<1 | 2 | 3 | 4 | 5> = [1, 2, 3, 4, 5];
  for (const sec of orderedSectors) {
    for (const lv of allLevels) {
      const variants = CORPORATE_TECH_BANK[sec][lv];
      for (let i = 0; i < variants.length; i++) {
        if (variants[i].title.trim().toLowerCase() === norm) {
          return variants[i];
        }
      }
    }
  }
  return null;
}

/**
 * Retourne le bonus de vitesse `techProgress` (+15% par tech d'État dans la branche associée)
 * pour un secteur d'entreprise donné.
 */
export function getCorporateSectorTechSynergyPct(
  sectorKey: string,
  completedIds: readonly string[]
): number {
  const bonuses = computeTechBonuses(completedIds);
  const safeSector: CorpSectorKey =
    sectorKey === 'tech' ||
    sectorKey === 'energy' ||
    sectorKey === 'defense' ||
    sectorKey === 'industry' ||
    sectorKey === 'finance' ||
    sectorKey === 'luxury'
      ? sectorKey
      : 'industry';
  return bonuses.corpSectorProgressBonusPct[safeSector] || 0;
}

export { BRANCH_TO_CORP_SECTORS, CORP_SECTOR_TO_BRANCHES };
