import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { engineBridge } from '../../game/runtime/engineLoader';
import {
  NATIONAL_TECH_MAP,
  TECH_BRANCH_MAP,
  TECH_BRANCHES,
  type TechBranchId,
  type TechTier,
} from '../../game/tech/techTreeData';
import {
  computeTechBonuses,
  getAvailableTechs,
  normalizeTechId,
  type TechAvailabilityEntry,
} from '../../game/tech/techEngine';
import type { ResearchTabSnapshot } from '../../types/game';

const TIERS: readonly TechTier[] = [1, 2, 3, 4, 5];
const TIER_ROMAN: Readonly<Record<TechTier, string>> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
  5: 'V',
};

const DEFAULT_SNAPSHOT: ResearchTabSnapshot = {
  started: false,
  turn: 1,
  playerId: null,
  playerName: 'Nation',
  budget: 50,
  eraIndex: 0,
  eraLabel: 'Ère I · Réalignement',
  active: null,
  completed: [],
  rndDiscount: { pct: 0, turnsLeft: 0 },
  rndFreezeTurns: 0,
  stolenPatents: [],
  worldFirstTechs: {},
  worldFirstNames: {},
  efficiencyNotes: [],
  traitAndFocusCostMult: 1,
  externalMonthsSaved: 0,
  branchCostMult: {},
  companies: [],
};

function areResearchSnapshotsEqual(a: ResearchTabSnapshot, b: ResearchTabSnapshot): boolean {
  if (
    a.started !== b.started ||
    a.turn !== b.turn ||
    a.playerId !== b.playerId ||
    a.budget !== b.budget ||
    a.eraIndex !== b.eraIndex ||
    a.rndFreezeTurns !== b.rndFreezeTurns ||
    a.rndDiscount.pct !== b.rndDiscount.pct ||
    a.rndDiscount.turnsLeft !== b.rndDiscount.turnsLeft ||
    a.traitAndFocusCostMult !== b.traitAndFocusCostMult ||
    a.externalMonthsSaved !== b.externalMonthsSaved ||
    a.completed.length !== b.completed.length ||
    a.stolenPatents.length !== b.stolenPatents.length ||
    a.companies.length !== b.companies.length ||
    a.efficiencyNotes.length !== b.efficiencyNotes.length
  ) {
    return false;
  }

  if ((a.active === null) !== (b.active === null)) return false;
  if (
    a.active &&
    b.active &&
    (a.active.id !== b.active.id ||
      a.active.monthsLeft !== b.active.monthsLeft ||
      a.active.totalMonths !== b.active.totalMonths)
  ) {
    return false;
  }

  for (let i = 0; i < a.completed.length; i++) {
    if (a.completed[i] !== b.completed[i]) return false;
  }

  const wfKeysA = Object.keys(a.worldFirstTechs);
  const wfKeysB = Object.keys(b.worldFirstTechs);
  if (wfKeysA.length !== wfKeysB.length) return false;
  for (let i = 0; i < wfKeysA.length; i++) {
    const k = wfKeysA[i];
    if (a.worldFirstTechs[k] !== b.worldFirstTechs[k]) return false;
  }

  for (let i = 0; i < a.companies.length; i++) {
    const ca = a.companies[i];
    const cb = b.companies[i];
    if (
      ca.id !== cb.id ||
      ca.techLevel !== cb.techLevel ||
      ca.techProgress !== cb.techProgress ||
      ca.latestTech !== cb.latestTech
    ) {
      return false;
    }
  }

  return true;
}

function formatSignedMonthly(val: number, suffix: string): string {
  const formatted = val.toFixed(1).replace(/\.0$/, '').replace('.', ',');
  return `+${formatted} % ${suffix}/m`;
}

interface TechCardProps {
  entry: TechAvailabilityEntry;
  compact: boolean;
  activeMonthsLeft: number | null;
  worldFirstHolderName: string | null;
  onStart: (techId: string) => void;
}

const TechCard = React.memo<TechCardProps>(
  ({ entry, compact, activeMonthsLeft, worldFirstHolderName, onStart }) => {
    const {
      tech,
      status,
      canStart,
      blockReason,
      baseCostBud,
      effectiveCostBud,
      baseDurationMonths,
      effectiveDurationMonths,
      hasPatentDiscount,
      patentSource,
      hasRndDiscount,
      worldFirstHolderId,
      isWorldFirstPlayer,
    } = entry;

    const branchDef = TECH_BRANCH_MAP[tech.branch];

    const handleLaunch = useCallback(() => {
      onStart(tech.id);
    }, [onStart, tech.id]);

    const statusInfo = useMemo(() => {
      if (status === 'completed') {
        return isWorldFirstPlayer
          ? { label: 'Premier mondial', tone: 'text-amber-300' }
          : { label: 'Complétée', tone: 'text-emerald-300' };
      }
      if (status === 'active') {
        return {
          label: `En cours · ${activeMonthsLeft ?? effectiveDurationMonths} mois`,
          tone: 'text-sky-300',
        };
      }
      if (status === 'available') {
        return { label: 'Disponible', tone: 'text-slate-200' };
      }
      if (status === 'locked_exclusive') {
        return { label: 'Exclusivité verrouillée', tone: 'text-rose-300' };
      }
      if (status === 'locked_era') {
        return { label: `Ère ${tech.minEra + 1} requise`, tone: 'text-amber-300/90' };
      }
      return { label: 'Verrouillée', tone: 'text-slate-400' };
    }, [status, isWorldFirstPlayer, activeMonthsLeft, effectiveDurationMonths, tech.minEra]);

    const cardSurfaceClass =
      status === 'completed'
        ? isWorldFirstPlayer
          ? 'border-amber-400/50 bg-amber-500/[0.08]'
          : 'border-emerald-400/45 bg-emerald-500/[0.08]'
        : status === 'active'
          ? 'border-sky-400/70 bg-sky-500/[0.12]'
          : status === 'available'
            ? 'border-white/15 bg-slate-900/65 hover:border-white/25'
            : 'border-white/10 bg-slate-950/55 opacity-75';

    const prereqNames = useMemo(
      () =>
        tech.prerequisites
          .map((id) => NATIONAL_TECH_MAP[id]?.name || id)
          .join(', '),
      [tech.prerequisites]
    );

    const exclusiveNames = useMemo(
      () =>
        (tech.exclusiveWith || [])
          .map((id) => NATIONAL_TECH_MAP[id]?.name || id)
          .join(', '),
      [tech.exclusiveWith]
    );

    const hasCostDiscount = effectiveCostBud < baseCostBud;
    const hasDurationDiscount = effectiveDurationMonths < baseDurationMonths;

    return (
      <article
        className={`flex flex-col justify-between gap-2.5 rounded-xl border transition-colors ${
          compact ? 'p-3' : 'p-3.5'
        } ${cardSurfaceClass}`}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
            <span className="text-slate-400">
              {compact ? `${branchDef.shortName} · ` : ''}Palier {TIER_ROMAN[tech.tier]}
              {tech.minEra > 0 ? ` · Ère ${tech.minEra + 1}+` : ''}
            </span>
            <span className={`font-semibold whitespace-nowrap ${statusInfo.tone}`}>
              {statusInfo.label}
            </span>
          </div>

          <h4 className="text-[13px] font-semibold text-slate-50 leading-snug">
            <span className="mr-1.5" aria-hidden="true">
              {tech.icon}
            </span>
            {tech.name}
          </h4>

          {!compact ? (
            <p className="text-[11.5px] text-slate-300/85 leading-relaxed">{tech.desc}</p>
          ) : null}

          <div className="text-[11.5px] font-medium text-emerald-300/95 leading-snug tabular-nums">
            {tech.effects.summary.slice(0, compact ? 2 : 4).join(' · ')}
          </div>

          {(prereqNames || exclusiveNames) && status !== 'completed' ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
              {prereqNames ? <span>Prérequis : {prereqNames}</span> : null}
              {prereqNames && exclusiveNames ? <span aria-hidden="true">·</span> : null}
              {exclusiveNames ? (
                <span className="text-amber-300/85">Exclusif avec : {exclusiveNames}</span>
              ) : null}
            </div>
          ) : null}

          {worldFirstHolderId ? (
            <div className="text-[11px] text-slate-400">
              {isWorldFirstPlayer ? (
                <span className="text-amber-300 font-medium">
                  Première mondiale obtenue (+{tech.worldFirstBonus.softPower} % Rayonnement)
                </span>
              ) : (
                <span>Premier mondial : {worldFirstHolderName || worldFirstHolderId}</span>
              )}
            </div>
          ) : status !== 'completed' ? (
            <div className="text-[11px] text-slate-400 tabular-nums">
              Prime 1re mondiale : +{tech.worldFirstBonus.softPower} % Rayonnement
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
          {status !== 'completed' && status !== 'active' ? (
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300 tabular-nums">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Coût</span>
                {hasCostDiscount ? (
                  <span className="line-through text-slate-500">{baseCostBud} %</span>
                ) : null}
                <strong className={hasCostDiscount ? 'text-emerald-300' : 'text-slate-100'}>
                  {effectiveCostBud} % Bud
                </strong>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Durée</span>
                {hasDurationDiscount ? (
                  <span className="line-through text-slate-500">{baseDurationMonths}m</span>
                ) : null}
                <strong className={hasDurationDiscount ? 'text-sky-300' : 'text-slate-100'}>
                  {effectiveDurationMonths} mois
                </strong>
              </div>
            </div>
          ) : null}

          {hasPatentDiscount && status !== 'completed' ? (
            <div className="text-[11px] text-sky-300 font-medium">
              Brevet exfiltré ({patentSource}) : -25 % coût et durée
            </div>
          ) : hasRndDiscount && status === 'available' ? (
            <div className="text-[11px] text-emerald-300/90">
              Subvention R&amp;D appliquée au budget
            </div>
          ) : null}

          {status === 'completed' ? (
            <div className="text-[11.5px] font-medium text-emerald-300 py-1">
              Technologie opérationnelle
            </div>
          ) : status === 'active' ? (
            <div className="text-[11.5px] font-medium text-sky-300 py-1 tabular-nums">
              Programme en cours ({activeMonthsLeft ?? effectiveDurationMonths} mois restants)
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLaunch}
              disabled={!canStart}
              className={`w-full rounded-lg px-3 py-1.5 text-[11.5px] font-semibold transition-colors whitespace-nowrap truncate ${
                canStart
                  ? 'bg-[#0A84FF] text-white hover:bg-[#1E90FF] cursor-pointer'
                  : 'bg-white/[0.05] text-slate-400 border border-white/10 cursor-not-allowed'
              }`}
              title={canStart ? `Lancer ${tech.name}` : blockReason || 'Non disponible'}
            >
              {canStart
                ? `Lancer (-${effectiveCostBud} % Bud · ${effectiveDurationMonths}m)`
                : blockReason || 'Indisponible'}
            </button>
          )}
        </div>
      </article>
    );
  }
);
TechCard.displayName = 'TechCard';

export const ResearchDevPanel: React.FC = React.memo(() => {
  const [snapshot, setSnapshot] = useState<ResearchTabSnapshot>(
    () => engineBridge.getResearchSnapshot() ?? DEFAULT_SNAPSHOT
  );
  const [selectedBranch, setSelectedBranch] = useState<'all' | TechBranchId>('all');
  const [viewMode, setViewMode] = useState<'matrix' | 'branches'>('matrix');

  useEffect(() => {
    const sync = () => {
      const next = engineBridge.getResearchSnapshot();
      if (!next) return;
      setSnapshot((prev) => (areResearchSnapshotsEqual(prev, next) ? prev : next));
    };
    sync();
    return engineBridge.subscribe(sync);
  }, []);

  const bonuses = useMemo(() => computeTechBonuses(snapshot.completed), [snapshot.completed]);

  const techEntries = useMemo(
    () =>
      getAvailableTechs({
        completed: snapshot.completed,
        active: snapshot.active,
        budget: snapshot.budget,
        eraIndex: snapshot.eraIndex,
        rndDiscount: snapshot.rndDiscount,
        rndFreezeTurns: snapshot.rndFreezeTurns,
        stolenPatents: snapshot.stolenPatents,
        worldFirstTechs: snapshot.worldFirstTechs,
        playerId: snapshot.playerId,
        modifiers: {
          traitAndFocusCostMult: snapshot.traitAndFocusCostMult,
          externalMonthsSaved: snapshot.externalMonthsSaved,
          branchCostMult: snapshot.branchCostMult as Partial<Record<TechBranchId, number>>,
        },
      }),
    [
      snapshot.completed,
      snapshot.active,
      snapshot.budget,
      snapshot.eraIndex,
      snapshot.rndDiscount,
      snapshot.rndFreezeTurns,
      snapshot.stolenPatents,
      snapshot.worldFirstTechs,
      snapshot.playerId,
      snapshot.traitAndFocusCostMult,
      snapshot.externalMonthsSaved,
      snapshot.branchCostMult,
    ]
  );

  const activeTechDef = useMemo(() => {
    if (!snapshot.active) return null;
    const canon = normalizeTechId(snapshot.active.id);
    return canon ? NATIONAL_TECH_MAP[canon] ?? null : null;
  }, [snapshot.active]);

  const activeProgressPct = useMemo(() => {
    if (!snapshot.active) return 0;
    const total = Math.max(1, snapshot.active.totalMonths);
    const done = Math.max(0, total - snapshot.active.monthsLeft);
    return Math.max(6, Math.min(98, Math.round((done / total) * 100)));
  }, [snapshot.active]);

  const cumulativeBonusLines = useMemo(() => {
    const items: string[] = [];
    if (bonuses.monthly.pib > 0) items.push(formatSignedMonthly(bonuses.monthly.pib, 'PIB'));
    if (bonuses.monthly.bud > 0) items.push(formatSignedMonthly(bonuses.monthly.bud, 'Budget'));
    if (bonuses.monthly.arm > 0) items.push(formatSignedMonthly(bonuses.monthly.arm, 'Armée'));
    if (bonuses.monthly.pop > 0) items.push(formatSignedMonthly(bonuses.monthly.pop, 'Popularité'));
    if (bonuses.monthly.pouv > 0) items.push(formatSignedMonthly(bonuses.monthly.pouv, 'Pouv. achat'));
    if (bonuses.monthly.softPower > 0) items.push(formatSignedMonthly(bonuses.monthly.softPower, 'Rayonnement'));
    if (bonuses.cyberDefenseBonus > 0) items.push(`Cyber +${bonuses.cyberDefenseBonus}`);
    if (bonuses.inflationReductionPct > 0) {
      items.push(`Inflation -${Math.round(bonuses.inflationReductionPct * 100)} %`);
    }
    if (bonuses.debtInterestReduction > 0) {
      items.push(`Intérêts dette -${bonuses.debtInterestReduction.toFixed(2).replace('.', ',')} pt`);
    }
    if (bonuses.globalHubsBonus > 0) items.push(`+${bonuses.globalHubsBonus} Hubs globaux`);
    if (bonuses.energyCrisisResistance > 0) {
      items.push(
        bonuses.energyCrisisResistance >= 1
          ? 'Immunité crise énergie'
          : `Crise énergie -${Math.round(bonuses.energyCrisisResistance * 100)} %`
      );
    }
    if (bonuses.warCostMult < 1) {
      items.push(`Coût guerre -${Math.round((1 - bonuses.warCostMult) * 100)} %`);
    }
    if (bonuses.warWearMult < 1) {
      items.push(`Pertes guerre -${Math.round((1 - bonuses.warWearMult) * 100)} %`);
    }
    if (bonuses.corpsCostDiscountPct > 0) {
      items.push(`Corps d’armée -${Math.round(bonuses.corpsCostDiscountPct * 100)} %`);
    }
    if (bonuses.spaceCostMult < 1 || bonuses.spaceMonthsSaved > 0) {
      const parts: string[] = [];
      if (bonuses.spaceCostMult < 1) parts.push(`-${Math.round((1 - bonuses.spaceCostMult) * 100)} % coût`);
      if (bonuses.spaceMonthsSaved > 0) parts.push(`-${bonuses.spaceMonthsSaved}m`);
      items.push(`Espace ${parts.join(' / ')}`);
    }
    if (bonuses.unlocksHypersonicGlide) items.push('Planeur Hypersonique actif');
    return items;
  }, [bonuses]);

  const activeDiscountsSummary = useMemo(() => {
    const notes: string[] = [];
    if (snapshot.rndDiscount.turnsLeft > 0 && snapshot.rndDiscount.pct > 0) {
      notes.push(
        `Subvention R&D : -${snapshot.rndDiscount.pct} % (${snapshot.rndDiscount.turnsLeft} mois)`
      );
    }
    if (bonuses.rndCostMult < 1) {
      notes.push(`Synergie labos : -${Math.round((1 - bonuses.rndCostMult) * 100)} % coût`);
    }
    if (bonuses.rndMonthsSaved > 0) {
      notes.push(`Vitesse R&D : -${bonuses.rndMonthsSaved} mois`);
    }
    const matchingPatentCount = techEntries.filter(
      (e) => e.hasPatentDiscount && e.status !== 'completed'
    ).length;
    if (matchingPatentCount > 0) {
      notes.push(
        `${matchingPatentCount} brevet${matchingPatentCount > 1 ? 's' : ''} volé${matchingPatentCount > 1 ? 's' : ''} (-25 % coût & durée)`
      );
    }
    for (let i = 0; i < snapshot.efficiencyNotes.length; i++) {
      notes.push(snapshot.efficiencyNotes[i]);
    }
    return notes;
  }, [snapshot.rndDiscount, snapshot.efficiencyNotes, bonuses.rndCostMult, bonuses.rndMonthsSaved, techEntries]);

  const entriesByBranch = useMemo(() => {
    const map: Record<TechBranchId, TechAvailabilityEntry[]> = {
      energy: [],
      defense: [],
      cyber: [],
      industry: [],
      society: [],
      space: [],
    };
    for (let i = 0; i < techEntries.length; i++) {
      map[techEntries[i].tech.branch].push(techEntries[i]);
    }
    (Object.keys(map) as TechBranchId[]).forEach((k) => {
      map[k].sort((a, b) => a.tech.tier - b.tech.tier);
    });
    return map;
  }, [techEntries]);

  const entriesByTier = useMemo(() => {
    const map: Record<TechTier, TechAvailabilityEntry[]> = {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
    };
    for (let i = 0; i < techEntries.length; i++) {
      const entry = techEntries[i];
      if (selectedBranch === 'all' || entry.tech.branch === selectedBranch) {
        map[entry.tech.tier].push(entry);
      }
    }
    return map;
  }, [techEntries, selectedBranch]);

  const visibleBranches = useMemo(
    () =>
      selectedBranch === 'all'
        ? TECH_BRANCHES
        : TECH_BRANCHES.filter((b) => b.id === selectedBranch),
    [selectedBranch]
  );

  const handleStartTech = useCallback((techId: string) => {
    engineBridge.startResearchTech(techId);
  }, []);

  const handleAccelerate = useCallback(() => {
    engineBridge.accelerateResearchTech();
  }, []);

  const handleOpenEspionage = useCallback(() => {
    engineBridge.openIndustrialEspionage();
  }, []);

  const handleOpenSpace = useCallback(() => {
    engineBridge.openSpaceTab();
  }, []);

  const canAccelerate = Boolean(
    snapshot.active &&
      snapshot.active.monthsLeft > 1 &&
      snapshot.budget >= 6 &&
      snapshot.rndFreezeTurns <= 0
  );

  return (
    <div className="flex flex-col gap-4 text-slate-100">
      {/* Bandeau récapitulatif supérieur : recherche active, bonus cumulés et réductions */}
      <section className="rounded-xl border border-white/15 bg-slate-900/75 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 flex flex-col gap-1">
            {snapshot.active && activeTechDef ? (
              <>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 tabular-nums">
                  <span className="text-sky-300 font-semibold">Recherche active</span>
                  <span aria-hidden="true">·</span>
                  <span>{TECH_BRANCH_MAP[activeTechDef.branch].name}</span>
                  <span aria-hidden="true">·</span>
                  <span>Palier {TIER_ROMAN[activeTechDef.tier]}</span>
                  {snapshot.rndFreezeTurns > 0 ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-300 font-semibold">
                        Gelée ({snapshot.rndFreezeTurns} mois)
                      </span>
                    </>
                  ) : null}
                </div>
                <h3 className="text-[15px] font-semibold text-white">
                  <span className="mr-1.5" aria-hidden="true">
                    {activeTechDef.icon}
                  </span>
                  {activeTechDef.name}
                </h3>
                <p className="text-xs text-slate-300 tabular-nums">
                  Achèvement dans <strong className="text-white">{snapshot.active.monthsLeft} mois</strong>
                  {' · '}
                  {activeTechDef.effects.summary.join(' · ')}
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 tabular-nums">
                  <span>{snapshot.eraLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Budget disponible : <strong className="text-slate-100">{snapshot.budget} %</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    <strong className="text-slate-100">{bonuses.completedCount} / 30</strong> technologies
                  </span>
                  {snapshot.rndFreezeTurns > 0 ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-rose-300 font-semibold">
                        Laboratoires gelés ({snapshot.rndFreezeTurns} mois)
                      </span>
                    </>
                  ) : null}
                </div>
                <h3 className="text-[15px] font-semibold text-white">
                  Laboratoires Nationaux disponibles
                </h3>
                <p className="text-xs text-slate-300">
                  Sélectionnez une technologie dans l’une des 6 branches ci-dessous pour engager la recherche nationale et doper vos champions industriels (+15 % R&amp;D par technologie de branche).
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {snapshot.active ? (
              <button
                type="button"
                onClick={handleAccelerate}
                disabled={!canAccelerate}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  canAccelerate
                    ? 'bg-[#0A84FF] text-white hover:bg-[#1E90FF] cursor-pointer'
                    : 'bg-white/[0.05] text-slate-400 border border-white/10 cursor-not-allowed'
                }`}
                title={
                  snapshot.rndFreezeTurns > 0
                    ? 'Impossible d’accélérer pendant un gel R&D'
                    : snapshot.active.monthsLeft <= 1
                      ? 'Achèvement imminent le mois prochain'
                      : snapshot.budget < 6
                        ? '6 % de Budget requis'
                        : 'Investir 6 % de Budget pour gagner 2 mois'
                }
              >
                Accélérer (-6 % Bud · -2m)
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleOpenSpace}
              className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Course à l&apos;Espace
            </button>
            <button
              type="button"
              onClick={handleOpenEspionage}
              className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Espionnage ({snapshot.stolenPatents.length} brevets)
            </button>
          </div>
        </div>

        {snapshot.active && activeTechDef ? (
          <div className="flex items-center gap-3">
            <div
              className="h-2 flex-1 rounded-full bg-white/10 overflow-hidden"
              role="progressbar"
              aria-valuenow={activeProgressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progression de ${activeTechDef.name}`}
            >
              <div
                className="h-full rounded-full bg-sky-400 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${activeProgressPct / 100})` }}
              />
            </div>
            <span className="text-xs font-semibold text-sky-300 tabular-nums shrink-0">
              {activeProgressPct} %
            </span>
          </div>
        ) : null}

        {/* Bonus passifs cumulés + réductions actives (métadonnées épurées sans pilules) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 border-t border-white/10 text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-400">
              Bonus passifs cumulés ({bonuses.completedCount}/30)
            </span>
            <p className="text-slate-200 leading-relaxed tabular-nums">
              {cumulativeBonusLines.length > 0
                ? cumulativeBonusLines.join(' · ')
                : 'Aucun bonus permanent actif — complétez une première technologie pour cumuler des effets durables.'}
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-medium text-slate-400">
              Réductions &amp; accélérateurs actifs
            </span>
            <p className="text-slate-300 leading-relaxed tabular-nums">
              {activeDiscountsSummary.length > 0
                ? activeDiscountsSummary.join(' · ')
                : 'Aucune subvention ou réduction temporaire active.'}
            </p>
          </div>
        </div>
      </section>

      {/* Barre de filtres par branche (6 onglets + vue globale) et sélecteur de vue */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-white/10"
          role="tablist"
          aria-label="Filtrer par branche technologique"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedBranch === 'all'}
            onClick={() => setSelectedBranch('all')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
              selectedBranch === 'all'
                ? 'bg-[#0A84FF] text-white'
                : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            Toutes ({bonuses.completedCount}/30)
          </button>
          {TECH_BRANCHES.map((branch) => {
            const count = bonuses.completedByBranch[branch.id] || 0;
            const isSelected = selectedBranch === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedBranch(branch.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                  isSelected
                    ? 'bg-white/15 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                <span className="mr-1" aria-hidden="true">
                  {branch.icon}
                </span>
                {branch.shortName} {count}/5
              </button>
            );
          })}
        </div>

        <div
          className="flex items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-white/10 shrink-0"
          role="group"
          aria-label="Mode d’affichage de l’arbre"
        >
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            aria-pressed={viewMode === 'matrix'}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'matrix'
                ? 'bg-white/15 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Colonnes par palier
          </button>
          <button
            type="button"
            onClick={() => setViewMode('branches')}
            aria-pressed={viewMode === 'branches'}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'branches'
                ? 'bg-white/15 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Vue par branche
          </button>
        </div>
      </div>

      {/* Vue globale compacte en colonnes par palier (I -> V) */}
      {viewMode === 'matrix' ? (
        <div className="overflow-x-auto pb-1">
          <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3 min-w-[780px] xl:min-w-0">
            {TIERS.map((tier) => {
              const tierList = entriesByTier[tier];
              const doneInTier = tierList.filter((e) => e.status === 'completed').length;
              return (
                <div key={tier} className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between pb-1.5 border-b border-white/10 text-xs tabular-nums">
                    <span className="font-semibold text-slate-200">
                      Palier {TIER_ROMAN[tier]}
                    </span>
                    <span className="text-slate-400">
                      {doneInTier}/{tierList.length}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {tierList.map((entry) => (
                      <TechCard
                        key={entry.tech.id}
                        entry={entry}
                        compact={selectedBranch === 'all'}
                        activeMonthsLeft={
                          snapshot.active && normalizeTechId(snapshot.active.id) === entry.tech.id
                            ? snapshot.active.monthsLeft
                            : null
                        }
                        worldFirstHolderName={
                          entry.worldFirstHolderId
                            ? snapshot.worldFirstNames[entry.worldFirstHolderId] ||
                              entry.worldFirstHolderId
                            : null
                        }
                        onStart={handleStartTech}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Vue détaillée par branche */
        <div
          className={`grid gap-4 ${
            visibleBranches.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          {visibleBranches.map((branch) => {
            const list = entriesByBranch[branch.id];
            const doneCount = bonuses.completedByBranch[branch.id] || 0;
            const sectorSynergy = doneCount * 15;
            return (
              <section
                key={branch.id}
                className="flex flex-col gap-3 rounded-xl border border-white/12 bg-slate-900/50 p-4"
              >
                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-white/10">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      <span className="mr-1.5" aria-hidden="true">
                        {branch.icon}
                      </span>
                      {branch.name}
                    </h3>
                    <p className="text-[11.5px] text-slate-400 mt-0.5">{branch.description}</p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-xs font-semibold text-slate-200">{doneCount} / 5</div>
                    <div className="text-[11px] text-emerald-300/90">
                      +{sectorSynergy} % R&amp;D entreprises
                    </div>
                  </div>
                </div>

                <div
                  className={`grid gap-2.5 ${
                    visibleBranches.length === 1
                      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                      : 'grid-cols-1'
                  }`}
                >
                  {list.map((entry) => (
                    <TechCard
                      key={entry.tech.id}
                      entry={entry}
                      compact={false}
                      activeMonthsLeft={
                        snapshot.active && normalizeTechId(snapshot.active.id) === entry.tech.id
                          ? snapshot.active.monthsLeft
                          : null
                      }
                      worldFirstHolderName={
                        entry.worldFirstHolderId
                          ? snapshot.worldFirstNames[entry.worldFirstHolderId] ||
                            entry.worldFirstHolderId
                          : null
                      }
                      onStart={handleStartTech}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Bandeau Synergies Corporate (niveaux 1-5) */}
      {snapshot.companies.length > 0 ? (
        <section className="rounded-xl border border-white/12 bg-slate-900/50 p-4 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-white/10">
            <h3 className="text-xs font-semibold text-slate-200">
              Synergies R&amp;D avec les champions nationaux (Niveaux 1 à 5)
            </h3>
            <span className="text-[11px] text-slate-400">
              Chaque technologie d’État accorde +15 % de vitesse R&amp;D aux entreprises du secteur associé
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {snapshot.companies.map((c) => {
              const synergyPct =
                bonuses.corpSectorProgressBonusPct[
                  c.sectorKey as keyof typeof bonuses.corpSectorProgressBonusPct
                ] || 0;
              return (
                <div
                  key={c.id}
                  className="flex flex-col gap-1 rounded-lg border border-white/10 bg-slate-950/45 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100 truncate">
                      <span className="mr-1" aria-hidden="true">
                        {c.icon}
                      </span>
                      {c.name}
                    </span>
                    <span className="text-[11px] font-semibold text-sky-300 tabular-nums shrink-0">
                      Niv. {c.techLevel}/5
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300 truncate" title={c.latestTech}>
                    {c.latestTech}
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 tabular-nums">
                    <span>Avancement : {c.techLevel >= 5 ? 'Max' : `${c.techProgress} %`}</span>
                    <span className={synergyPct > 0 ? 'text-emerald-300 font-medium' : ''}>
                      Synergie État : +{synergyPct} %
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
});
ResearchDevPanel.displayName = 'ResearchDevPanel';
