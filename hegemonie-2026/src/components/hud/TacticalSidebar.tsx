import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { engineBridge } from '../../game/runtime/engineLoader';
import type {
  AlliedNationEntry,
  AlliesAgreementFilter,
  AlliesSnapshot,
  GaugeKey,
  GaugeSnapshot,
  GaugeTrend,
} from '../../types/game';

interface TacticalSidebarProps {
  macroOpen: boolean;
  onToggleMacro: () => void;
}

interface MobileControlsOverlayProps {
  onOpenLocalVault: () => void;
  onOpenMacro: () => void;
}

interface GaugeDescriptor {
  readonly key: GaugeKey;
  readonly icon: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly gradient: string;
}

const TACTICAL_GAUGES: readonly GaugeDescriptor[] = [
  {
    key: 'pop',
    icon: '❤️',
    label: 'Popularité',
    shortLabel: 'Pop.',
    gradient: 'linear-gradient(90deg,#FF453A,#FF6961)',
  },
  {
    key: 'pib',
    icon: '📈',
    label: 'PIB',
    shortLabel: 'PIB',
    gradient: 'linear-gradient(90deg,#0A84FF,#5AC8FA)',
  },
  {
    key: 'pouv',
    icon: '🛒',
    label: "Pouvoir d'achat",
    shortLabel: 'Pouv.',
    gradient: 'linear-gradient(90deg,#30D158,#6EE78F)',
  },
  {
    key: 'bud',
    icon: '💶',
    label: 'Budget',
    shortLabel: 'Bud.',
    gradient: 'linear-gradient(90deg,#32ADE6,#64D2FF)',
  },
  {
    key: 'arm',
    icon: '⚔️',
    label: 'Armée',
    shortLabel: 'Arm.',
    gradient: 'linear-gradient(90deg,#FF9F0A,#FFD60A)',
  },
];

const DEFAULT_GAUGE_SNAPSHOT: GaugeSnapshot = {
  started: false,
  activePopoverStat: null,
  pop: { value: 60, trend: 'flat' },
  pib: { value: 58, trend: 'flat' },
  pouv: { value: 55, trend: 'flat' },
  bud: { value: 52, trend: 'flat' },
  arm: { value: 50, trend: 'flat' },
};

function areGaugeSnapshotsEqual(a: GaugeSnapshot, b: GaugeSnapshot): boolean {
  return (
    a.started === b.started &&
    a.activePopoverStat === b.activePopoverStat &&
    a.pop.value === b.pop.value &&
    a.pop.trend === b.pop.trend &&
    a.pib.value === b.pib.value &&
    a.pib.trend === b.pib.trend &&
    a.pouv.value === b.pouv.value &&
    a.pouv.trend === b.pouv.trend &&
    a.bud.value === b.bud.value &&
    a.bud.trend === b.bud.trend &&
    a.arm.value === b.arm.value &&
    a.arm.trend === b.arm.trend
  );
}

interface TacticalGaugeItemProps {
  statKey: GaugeKey;
  icon: string;
  label: string;
  shortLabel: string;
  gradient: string;
  value: number;
  trend: GaugeTrend;
  isActive: boolean;
  onSelect: (key: GaugeKey) => void;
}

const TacticalGaugeItem = React.memo<TacticalGaugeItemProps>(
  ({ statKey, icon, label, shortLabel, gradient, value, trend, isActive, onSelect }) => {
    const handleClick = useCallback(
      (evt: React.MouseEvent<HTMLButtonElement>) => {
        evt.stopPropagation();
        onSelect(statKey);
      },
      [onSelect, statKey]
    );

    // Compositor-only transform avoids mobile layout reflows on frequent engine ticks
    const fillStyle = useMemo<React.CSSProperties>(
      () => ({
        transform: `scaleX(${Math.max(0, Math.min(100, value)) / 100})`,
        background: gradient,
      }),
      [value, gradient]
    );

    const trendSymbol = trend === 'up' ? '▲' : trend === 'down' ? '▼' : '•';
    const isCritical = value <= 25;

    return (
      <button
        type="button"
        className={`sidebar-gauge-btn${isActive ? ' active' : ''}${isCritical ? ' critical' : ''}`}
        onClick={handleClick}
        aria-pressed={isActive}
        aria-label={`${label} : ${value}%`}
        title={`${label} : ${value}% — Cliquer pour le diagnostic détaillé`}
      >
        <div className="sidebar-gauge-top">
          <span className="sidebar-gauge-ico" aria-hidden="true">
            {icon}
          </span>
          <span className="sidebar-gauge-lbl">{shortLabel}</span>
          <span className={`sidebar-gauge-tr ${trend}`} aria-hidden="true">
            {trendSymbol}
          </span>
        </div>
        <div className="sidebar-gauge-val tabular">{value}%</div>
        <div className="sidebar-gauge-track" aria-hidden="true">
          <div className="sidebar-gauge-fill" style={fillStyle} />
        </div>
      </button>
    );
  }
);
TacticalGaugeItem.displayName = 'TacticalGaugeItem';

const TacticalGaugeStrip = React.memo(() => {
  const [snapshot, setSnapshot] = useState<GaugeSnapshot>(
    () => engineBridge.getGaugeSnapshot() ?? DEFAULT_GAUGE_SNAPSHOT
  );

  useEffect(() => {
    const sync = () => {
      const next = engineBridge.getGaugeSnapshot();
      if (!next) return;
      setSnapshot((prev) => (areGaugeSnapshotsEqual(prev, next) ? prev : next));
    };
    sync();
    return engineBridge.subscribe(sync);
  }, []);

  const handleSelectGauge = useCallback((key: GaugeKey) => {
    engineBridge.openStatPopover(key);
  }, []);

  return (
    <div
      className="sidebar-gauges-strip"
      role="group"
      aria-label="Jauges rapides de la nation"
    >
      {TACTICAL_GAUGES.map((g) => {
        const metric = snapshot[g.key];
        return (
          <TacticalGaugeItem
            key={g.key}
            statKey={g.key}
            icon={g.icon}
            label={g.label}
            shortLabel={g.shortLabel}
            gradient={g.gradient}
            value={metric.value}
            trend={metric.trend}
            isActive={snapshot.activePopoverStat === g.key}
            onSelect={handleSelectGauge}
          />
        );
      })}
    </div>
  );
});
TacticalGaugeStrip.displayName = 'TacticalGaugeStrip';

const DEFAULT_ALLIES_SNAPSHOT: AlliesSnapshot = {
  started: false,
  totalCount: 0,
  defenseCount: 0,
  researchCount: 0,
  tradeCount: 0,
  allies: [],
};

function areAlliesSnapshotsEqual(a: AlliesSnapshot, b: AlliesSnapshot): boolean {
  if (
    a.started !== b.started ||
    a.totalCount !== b.totalCount ||
    a.defenseCount !== b.defenseCount ||
    a.researchCount !== b.researchCount ||
    a.tradeCount !== b.tradeCount ||
    a.allies.length !== b.allies.length
  ) {
    return false;
  }
  for (let i = 0; i < a.allies.length; i++) {
    const x = a.allies[i];
    const y = b.allies[i];
    if (
      x.id !== y.id ||
      x.name !== y.name ||
      x.rel !== y.rel ||
      x.isAlly !== y.isAlly ||
      x.isVassal !== y.isVassal ||
      x.isFederation !== y.isFederation ||
      x.blocName !== y.blocName ||
      x.agreements.defense !== y.agreements.defense ||
      x.agreements.research !== y.agreements.research ||
      x.agreements.trade !== y.agreements.trade ||
      x.agreements.openSkies !== y.agreements.openSkies ||
      x.agreements.dynasticMarriage !== y.agreements.dynasticMarriage
    ) {
      return false;
    }
  }
  return true;
}

const ALLIES_FILTERS: ReadonlyArray<{
  readonly id: AlliesAgreementFilter;
  readonly icon: string;
  readonly label: string;
}> = [
  { id: 'all', icon: '🤝', label: 'Tous' },
  { id: 'defense', icon: '🛡️', label: 'Défense' },
  { id: 'research', icon: '🔬', label: 'Recherche' },
  { id: 'trade', icon: '💶', label: 'Commerce' },
];

interface AllyCardRowProps {
  ally: AlliedNationEntry;
  onFocus: (id: string) => void;
}

const AllyCardRow = React.memo<AllyCardRowProps>(({ ally, onFocus }) => {
  const handleClick = useCallback(() => {
    onFocus(ally.id);
  }, [ally.id, onFocus]);

  const statusTag = ally.isFederation
    ? 'Fédération'
    : ally.isVassal
      ? 'Vassal'
      : ally.blocName
        ? ally.blocName
        : ally.isAlly
          ? 'Allié'
          : 'Partenaire';

  const relClass = ally.rel >= 72 ? 'high' : ally.rel >= 48 ? 'mid' : 'low';

  return (
    <button
      type="button"
      className="ally-card"
      onClick={handleClick}
      aria-label={`Inspecter ${ally.name} (${statusTag}, relations ${ally.rel}%)`}
      title={`Centrer la carte sur ${ally.name} et ouvrir la diplomatie`}
    >
      <div className="ally-card-head">
        <div className="ally-card-id">
          <span className="ally-card-name">{ally.name}</span>
          <span
            className="ally-status-tag"
            style={
              ally.blocColor
                ? {
                    borderColor: `${ally.blocColor}88`,
                    backgroundColor: `${ally.blocColor}24`,
                    color: '#f8fafc',
                  }
                : undefined
            }
          >
            {statusTag}
          </span>
        </div>
        <span className={`ally-rel-val tabular ${relClass}`}>{ally.rel}%</span>
      </div>

      <div className="ally-pacts-row" aria-label="Accords signés">
        <span
          className={`ally-pact-chip defense${ally.agreements.defense ? ' is-active' : ''}`}
          title={ally.agreements.defenseLabel}
        >
          <span aria-hidden="true">🛡️</span>
          <span>Défense</span>
        </span>
        <span
          className={`ally-pact-chip research${ally.agreements.research ? ' is-active' : ''}`}
          title={ally.agreements.researchLabel}
        >
          <span aria-hidden="true">🔬</span>
          <span>Recherche</span>
        </span>
        <span
          className={`ally-pact-chip trade${ally.agreements.trade ? ' is-active' : ''}`}
          title={ally.agreements.tradeLabel}
        >
          <span aria-hidden="true">💶</span>
          <span>Commerce</span>
        </span>
      </div>
    </button>
  );
});
AllyCardRow.displayName = 'AllyCardRow';

interface TacticalAlliesPanelProps {
  snapshot: AlliesSnapshot;
}

const TacticalAlliesPanel = React.memo<TacticalAlliesPanelProps>(({ snapshot }) => {
  const [filter, setFilter] = useState<AlliesAgreementFilter>('all');

  const filteredAllies = useMemo(() => {
    if (filter === 'all') return snapshot.allies;
    return snapshot.allies.filter((a) => a.agreements[filter]);
  }, [snapshot.allies, filter]);

  const handleFocusAlly = useCallback((nationId: string) => {
    engineBridge.focusCountry(nationId, true);
  }, []);

  const handleOpenFinder = useCallback(() => {
    engineBridge.getRuntime()?.openMapFinder();
  }, []);

  const countForFilter = useCallback(
    (id: AlliesAgreementFilter): number => {
      if (id === 'defense') return snapshot.defenseCount;
      if (id === 'research') return snapshot.researchCount;
      if (id === 'trade') return snapshot.tradeCount;
      return snapshot.totalCount;
    },
    [snapshot.defenseCount, snapshot.researchCount, snapshot.tradeCount, snapshot.totalCount]
  );

  return (
    <div className="sidebar-allies-panel" role="tabpanel" aria-label="Nations alliées et accords">
      <div className="allies-filter-bar" role="group" aria-label="Filtrer par type d'accord">
        {ALLIES_FILTERS.map((f) => {
          const cnt = countForFilter(f.id);
          const isActive = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              className={`allies-filter-btn${isActive ? ' active' : ''}`}
              onClick={() => setFilter(f.id)}
              aria-pressed={isActive}
            >
              <span aria-hidden="true">{f.icon}</span>
              <span>{f.label}</span>
              <span className="allies-filter-cnt tabular">{cnt}</span>
            </button>
          );
        })}
      </div>

      {filteredAllies.length === 0 ? (
        <div className="allies-empty-state">
          <div className="allies-empty-ico" aria-hidden="true">
            {filter === 'research' ? '🔬' : filter === 'defense' ? '🛡️' : filter === 'trade' ? '💶' : '🤝'}
          </div>
          <p className="allies-empty-title">
            {snapshot.totalCount === 0
              ? 'Aucune nation alliée pour le moment'
              : `Aucun accord de ${
                  filter === 'defense' ? 'défense' : filter === 'research' ? 'recherche' : 'commerce'
                } actif`}
          </p>
          <p className="allies-empty-desc">
            {snapshot.totalCount === 0
              ? 'Sélectionnez une nation sur la carte pour signer un pacte commercial, de défense ou de recherche.'
              : 'Cliquez sur une nation alliée ou ouvrez sa fiche diplomatique pour signer cet accord.'}
          </p>
          {filter !== 'all' ? (
            <button
              type="button"
              className="allies-empty-cta"
              onClick={() => setFilter('all')}
            >
              Voir tous les alliés ({snapshot.totalCount})
            </button>
          ) : (
            <button
              type="button"
              className="allies-empty-cta"
              onClick={handleOpenFinder}
            >
              🔍 Explorer les nations
            </button>
          )}
        </div>
      ) : (
        <div className="allies-list">
          {filteredAllies.map((ally) => (
            <AllyCardRow key={ally.id} ally={ally} onFocus={handleFocusAlly} />
          ))}
        </div>
      )}
    </div>
  );
});
TacticalAlliesPanel.displayName = 'TacticalAlliesPanel';

export const TacticalSidebar = React.memo<TacticalSidebarProps>(
  ({ macroOpen, onToggleMacro }) => {
    const [activeTab, setActiveTab] = useState<'council' | 'allies'>('council');
    const [alliesSnapshot, setAlliesSnapshot] = useState<AlliesSnapshot>(
      () => engineBridge.getAlliesSnapshot() ?? DEFAULT_ALLIES_SNAPSHOT
    );

    useEffect(() => {
      const sync = () => {
        const next = engineBridge.getAlliesSnapshot();
        if (!next) return;
        setAlliesSnapshot((prev) => (areAlliesSnapshotsEqual(prev, next) ? prev : next));
      };
      sync();
      return engineBridge.subscribe(sync);
    }, []);

    const isCouncilTab = activeTab === 'council';

    return (
      <>
        <div className="mobile-sheet-backdrop" id="mobile-sheet-backdrop" aria-hidden="true" />

        <section className="deck-column sheet-collapsed" id="deck-column" aria-label="Conseil Stratégique">
          <div className="sidebar-hud-header glass">
            <div className="sidebar-hud-title">
              <span aria-hidden="true">{isCouncilTab ? '📋' : '🤝'}</span>
              <span>{isCouncilTab ? 'Conseil & Décisions' : 'Alliés & Accords'}</span>
            </div>
            <button
              type="button"
              className={`sidebar-macro-btn ${macroOpen ? 'active' : ''}`}
              onClick={onToggleMacro}
              aria-expanded={macroOpen}
              title="Ouvrir le tableau de bord économique D3.js (PIB & Inflation 10 ans)"
            >
              <span>📊</span>
              <span>Macro 10a</span>
            </button>
          </div>

          <div
            className="sheet-handle-bar"
            id="sheet-handle-bar"
            role="button"
            tabIndex={0}
            aria-label="Ajuster ou fermer le Conseil Stratégique"
          >
            <div className="sheet-pill" />
            <div className="sheet-peek-row">
              <span className="sheet-peek-title" id="sheet-peek-title">
                📋 Conseil Stratégique
              </span>
              <div className="sheet-snap-controls">
                <button type="button" className="sheet-peek-btn" id="sheet-expand-btn">
                  ⤢ Plein
                </button>
                <button type="button" className="sheet-peek-btn" id="sheet-peek-btn">
                  ↓ Carte
                </button>
              </div>
            </div>
          </div>

          <TacticalGaugeStrip />

          <div className="sidebar-main-tabs" role="tablist" aria-label="Onglets du panneau tactique">
            <button
              type="button"
              role="tab"
              aria-selected={isCouncilTab}
              className={`sidebar-main-tab${isCouncilTab ? ' active' : ''}`}
              onClick={() => setActiveTab('council')}
            >
              <span aria-hidden="true">📋</span>
              <span>Conseil</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isCouncilTab}
              className={`sidebar-main-tab${!isCouncilTab ? ' active' : ''}`}
              onClick={() => setActiveTab('allies')}
            >
              <span aria-hidden="true">🤝</span>
              <span>Alliés</span>
              <span className="sidebar-tab-count tabular">{alliesSnapshot.totalCount}</span>
            </button>
          </div>

          <div
            className={`sidebar-war-tabs${!isCouncilTab ? ' sidebar-tab-hidden' : ''}`}
            id="sidebar-war-tabs"
            role="tablist"
            aria-label="Affichage du panneau latéral"
            style={{ display: 'none' }}
          >
            <button
              type="button"
              className="sidebar-war-tab active"
              id="btn-sb-tab-all"
              data-sb-view="all"
            >
              <span>⚔️ Fronts &amp; Conseil</span>
              <span className="sb-war-count tabular" id="sb-war-count">0</span>
            </button>
            <button
              type="button"
              className="sidebar-war-tab"
              id="btn-sb-tab-war"
              data-sb-view="war"
            >
              <span>🎖️ Opérations seules</span>
            </button>
            <button
              type="button"
              className="sidebar-war-tab"
              id="btn-sb-tab-hq"
              title="Ouvrir la Salle d'Opérations complète (touche W)"
            >
              <span>🗺️ QG Complet</span>
            </button>
          </div>

          {!isCouncilTab ? <TacticalAlliesPanel snapshot={alliesSnapshot} /> : null}

          <div
            className={`deck-scroll-body${!isCouncilTab ? ' sidebar-tab-hidden' : ''}`}
            id="deck-scroll-body"
          >
            <div id="crisis-slot" />
            <button
              type="button"
              className="campaign-arc-strip"
              id="campaign-arc-strip"
              title="Ouvrir l'Arc de Campagne, les Ères et l'Élan Stratégique"
            >
              <div className="campaign-arc-top">
                <span className="campaign-arc-era" id="arc-era-label">
                  Ère I · Réalignement
                </span>
                <span className="campaign-arc-streak tabular" id="arc-streak-label">
                  🔥 Élan 0/5
                </span>
              </div>
              <div className="campaign-arc-bar" aria-hidden="true">
                <div className="campaign-arc-fill" id="arc-progress-fill" />
              </div>
              <div className="campaign-arc-foot tabular" id="arc-next-teaser">
                Ère II dans 48m · 0%
              </div>
            </button>
            <article className="decision-card" id="decision-card">
              <div>
                <div className="card-kicker">
                  <span id="card-category">Conseil Stratégique</span>
                  <span id="card-turn" className="tabular">
                    Tour 1
                  </span>
                </div>
                <h2 className="card-title" id="card-title">
                  En attente d&apos;investiture
                </h2>
                <p className="card-body" id="card-body">
                  Choisissez l&apos;une des 249 nations et territoires directement sur l&apos;atlas mondial haute définition, votre orientation politique initiale et la difficulté des 248 intelligences artificielles.
                </p>
              </div>

              <div className="choices-list" id="choices-list" />

              <button
                type="button"
                className="card-mission-strip"
                id="btn-card-mission-strip"
                title="Ouvrir Cap Stratégique & Objectifs de Mandat (touche O)"
              >
                <span className="card-mission-text" id="card-mission-text">
                  🎯 Cap Stratégique &amp; Objectifs de Mandat
                </span>
                <span className="card-mission-tag tabular" id="card-mission-tag">
                  Ouvrir
                </span>
              </button>

              <div className="card-footer-note">
                <span id="card-palace">Hégémonie 2026 · Palais National</span>
                <span id="card-election-info" className="tabular">
                  Prochaine échéance : 48 mois
                </span>
              </div>
            </article>
          </div>
        </section>
      </>
    );
  }
);
TacticalSidebar.displayName = 'TacticalSidebar';

export const MobileControlsOverlay = React.memo<MobileControlsOverlayProps>(
  ({ onOpenLocalVault, onOpenMacro }) => {
    const handleOpenMacroFromMore = useCallback(() => {
      document.getElementById('btn-close-mobile-more')?.click();
      onOpenMacro();
    }, [onOpenMacro]);

    const handleOpenVaultFromMore = useCallback(() => {
      document.getElementById('btn-close-mobile-more')?.click();
      onOpenLocalVault();
    }, [onOpenLocalVault]);

    return (
      <>
        <button type="button" className="mobile-card-fab" id="mobile-card-fab" aria-label="Ouvrir la décision en cours">
          <span className="mobile-card-fab-text">
            <span className="mobile-card-fab-kicker" id="mob-fab-kicker">
              Conseil Stratégique
            </span>
            <span className="mobile-card-fab-title" id="mob-fab-title">
              Ouvrir la décision en cours
            </span>
          </span>
          <span className="mobile-card-fab-cta" id="mob-fab-cta">
            Décider
          </span>
        </button>

        <nav className="mobile-dock" id="mobile-dock" aria-label="Navigation principale mobile">
          <button type="button" className="mobile-dock-btn active" id="dock-btn-map" data-dock="map">
            <span className="mobile-dock-ico" aria-hidden="true">
              🗺️
            </span>
            <span>Carte</span>
          </button>
          <button type="button" className="mobile-dock-btn" id="dock-btn-council" data-dock="council">
            <span className="mobile-dock-ico" aria-hidden="true">
              📋
            </span>
            <span>Conseil</span>
            <span className="dock-badge empty" id="dock-badge-council">
              !
            </span>
          </button>
          <button type="button" className="mobile-dock-btn" id="dock-btn-nation" data-dock="nation">
            <span className="mobile-dock-ico" aria-hidden="true">
              🏛️
            </span>
            <span>Nation</span>
          </button>
          <button type="button" className="mobile-dock-btn" id="dock-btn-journal" data-dock="journal">
            <span className="mobile-dock-ico" aria-hidden="true">
              📰
            </span>
            <span>Journal</span>
            <span className="dock-badge empty" id="dock-badge-journal">
              0
            </span>
          </button>
          <button type="button" className="mobile-dock-btn" id="dock-btn-more" data-dock="more">
            <span className="mobile-dock-ico" aria-hidden="true">
              ⚙️
            </span>
            <span>Plus</span>
          </button>
        </nav>

        <div className="mobile-more-backdrop" id="mobile-more-backdrop" aria-hidden="true" />
        <div className="mobile-more-sheet" id="mobile-more-sheet" role="dialog" aria-modal="true" aria-label="Centre de commande rapide">
          <div className="mobile-more-drag-zone" id="mobile-more-drag-handle">
            <div className="sheet-pill mx-auto" />
          </div>
          <div className="flex items-center justify-between gap-2 pb-1">
            <strong className="text-[15px] text-white">Centre de Commande</strong>
            <button type="button" className="btn-close" id="btn-close-mobile-more">
              Fermer
            </button>
          </div>

          <div className="mobile-more-section-lbl">Stratégie &amp; Carte</div>
          <div className="mobile-more-grid">
            <button type="button" className="mobile-more-item" id="mob-act-warroom">
              <span>🎖️ QG Opérations</span>
              <small id="mob-warroom-sub">3 secteurs &amp; interarmées</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-defcon">
              <span>☢️ Salle DEFCON</span>
              <small id="mob-defcon-sub">Dissuasion &amp; crise</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-un">
              <span>🏛️ ONU &amp; Conseils</span>
              <small>ONU + 5 Continents</small>
            </button>
            <button type="button" className="mobile-more-item" onClick={handleOpenMacroFromMore}>
              <span>📊 Macro 10 ans</span>
              <small>PIB &amp; Inflation</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-chronicle">
              <span>📜 Chronique</span>
              <small>Archives du mandat</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-infra">
              <span>🔌 Câbles &amp; Réseaux</span>
              <small id="mob-infra-sub">Désactivés</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-clean-view">
              <span>👁️ Vue Épurée</span>
              <small id="mob-clean-view-sub">Désactivée</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-challenges">
              <span>🏆 Défis &amp; Panthéon</span>
              <small>8 défis &amp; records</small>
            </button>
          </div>

          <div className="mobile-more-section-lbl">Système &amp; Partie</div>
          <div className="mobile-more-grid">
            <button type="button" className="mobile-more-item" id="mob-act-saves">
              <span>💾 Sauvegardes</span>
              <small id="mob-act-saves-sub">3 emplacements</small>
            </button>
            <button type="button" className="mobile-more-item" onClick={handleOpenVaultFromMore}>
              <span>📦 Coffre JSON</span>
              <small>Export complet</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-settings">
              <span>⚙️ Graphismes</span>
              <small>Qualité &amp; audio</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-mute">
              <span id="mob-act-mute-lbl">🔊 Audio : Activé</span>
              <small>Effets sonores</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-offline" aria-pressed="false">
              <span id="mob-offline-lbl">✈️ Hors Ligne</span>
              <small id="mob-offline-sub">Désactivé</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-share">
              <span>📤 Partager</span>
              <small>Lien &amp; campagne</small>
            </button>
            <button type="button" className="mobile-more-item" id="mob-act-tutorial">
              <span>🎓 Tutoriel Interactif</span>
              <small>Visite guidée &amp; manuel</small>
            </button>
            <button
              type="button"
              className="mobile-more-item border-amber-400/35! text-amber-200!"
              id="mob-act-finish-game"
            >
              <span>🏁 Terminer la partie</span>
              <small>Clôturer &amp; voir le bilan</small>
            </button>
            <button
              type="button"
              className="mobile-more-item border-rose-500/35! text-rose-300!"
              id="mob-act-menu"
            >
              <span>🏠 Menu Principal</span>
              <small>Quitter / Changer</small>
            </button>
            <button type="button" className="mobile-more-item mob-hide-touch" id="mob-act-shortcuts">
              <span>⌨️ Raccourcis</span>
              <small>Touche ?</small>
            </button>
          </div>
        </div>
      </>
    );
  }
);
MobileControlsOverlay.displayName = 'MobileControlsOverlay';
