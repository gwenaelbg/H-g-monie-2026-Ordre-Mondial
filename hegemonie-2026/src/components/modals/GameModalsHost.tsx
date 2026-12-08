import React from 'react';
import { ResearchDevPanel } from './ResearchDevPanel';

export interface GameModalsHostProps {
  onOpenLocalVault?: () => void;
}

export const GameModalsHost: React.FC<GameModalsHostProps> = React.memo(({ onOpenLocalVault }) => {
  return (
    <>
      {/* Bannière visuelle d'accessibilité pour indices sonores */}
      <div
        id="a11y-audio-cue-banner"
        className="a11y-audio-cue-banner"
        role="status"
        aria-live="polite"
        aria-hidden="true"
      />

      {/* ==================== MODALE ÉTAT DE LA NATION ==================== */}
      <div className="modal-backdrop" id="modal-nation" role="dialog" aria-modal="true" aria-labelledby="nation-modal-heading">
        <div className="modal-box nation-modal-box">
          <div className="nation-topbar">
            <div className="nation-topbar-main">
              <h2 className="nation-topbar-title" id="nation-modal-heading">
                🏛️ État de la Nation
              </h2>
              <div className="nation-summary-strip" id="nation-summary-strip" />
            </div>
            <button
              type="button"
              className="btn-hud"
              data-close="modal-nation"
              aria-label="Fermer État de la Nation"
            >
              ✕ Fermer
            </button>
          </div>

          <div className="nation-mobile-nav-bar">
            <button
              type="button"
              id="nation-mobile-nav-toggle"
              className="nation-mobile-nav-toggle"
              aria-expanded="false"
            >
              <span id="nation-mobile-current-label">🏆 Classement (249)</span>
              <span aria-hidden="true">▾</span>
            </button>
          </div>

          <div className="nation-workspace">
            <aside className="nation-sidebar" id="nation-subtabs-bar" aria-label="Rubriques de la nation">
              {/* Pôle Monde */}
              <div className="nation-nav-group group-active" data-nav-group="world">
                <button
                  type="button"
                  className="nation-pole-btn active"
                  data-nation-group="world"
                  aria-expanded="true"
                >
                  <span className="nation-pole-label">Monde &amp; Atlas</span>
                  <span className="nation-pole-meta">
                    <span className="nation-pole-chevron" aria-hidden="true">▾</span>
                  </span>
                </button>
                <div className="nation-group-items">
                  <button
                    type="button"
                    className="nation-nav-item active"
                    data-nation-tab="ranking"
                    data-group="world"
                  >
                    <span className="nation-nav-icon">🏆</span>
                    <span className="nation-nav-text">Classement (249)</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="continents"
                    data-group="world"
                  >
                    <span className="nation-nav-icon">🌍</span>
                    <span className="nation-nav-text">Continents &amp; Détroits</span>
                  </button>
                </div>
              </div>

              {/* Pôle Gouvernance */}
              <div className="nation-nav-group" data-nav-group="gov">
                <button
                  type="button"
                  className="nation-pole-btn"
                  data-nation-group="gov"
                  aria-expanded="true"
                >
                  <span className="nation-pole-label">Gouvernance</span>
                  <span className="nation-pole-meta">
                    <span className="pole-dot" id="pole-dot-gov" />
                    <span className="nation-pole-chevron" aria-hidden="true">▾</span>
                  </span>
                </button>
                <div className="nation-group-items">
                  <button
                    type="button"
                    className="nation-nav-item"
                    id="tab-btn-focus"
                    data-nation-tab="focus"
                    data-group="gov"
                  >
                    <span className="nation-nav-icon">🎯</span>
                    <span className="nation-nav-text">Cap &amp; Objectifs</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="ideology"
                    data-group="gov"
                  >
                    <span className="nation-nav-icon">🏛️</span>
                    <span className="nation-nav-text">Régime &amp; Parlement</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    id="tab-btn-formables"
                    data-nation-tab="formables"
                    data-group="gov"
                  >
                    <span className="nation-nav-icon">👑</span>
                    <span className="nation-nav-text">Formables &amp; Union</span>
                  </button>
                </div>
              </div>

              {/* Pôle Économie & Tech */}
              <div className="nation-nav-group" data-nav-group="econ">
                <button
                  type="button"
                  className="nation-pole-btn"
                  data-nation-group="econ"
                  aria-expanded="true"
                >
                  <span className="nation-pole-label">Économie &amp; Tech</span>
                  <span className="nation-pole-meta">
                    <span className="pole-dot" id="pole-dot-econ" />
                    <span className="nation-pole-chevron" aria-hidden="true">▾</span>
                  </span>
                </button>
                <div className="nation-group-items">
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="economy"
                    data-group="econ"
                  >
                    <span className="nation-nav-icon">📈</span>
                    <span className="nation-nav-text">Bourse &amp; Dette</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    id="tab-btn-rnd"
                    data-nation-tab="rnd"
                    data-group="econ"
                  >
                    <span className="nation-nav-icon">🔬</span>
                    <span className="nation-nav-text">Recherche &amp; Dév.</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="projects"
                    data-group="econ"
                  >
                    <span className="nation-nav-icon">🏗️</span>
                    <span className="nation-nav-text">Grands Projets</span>
                  </button>
                </div>
              </div>

              {/* Pôle Défense & Espace */}
              <div className="nation-nav-group" data-nav-group="def">
                <button
                  type="button"
                  className="nation-pole-btn"
                  data-nation-group="def"
                  aria-expanded="true"
                >
                  <span className="nation-pole-label">Défense &amp; Espace</span>
                  <span className="nation-pole-meta">
                    <span className="pole-dot" id="pole-dot-def" />
                    <span className="nation-pole-chevron" aria-hidden="true">▾</span>
                  </span>
                </button>
                <div className="nation-group-items">
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="military"
                    data-group="def"
                  >
                    <span className="nation-nav-icon">🎖️</span>
                    <span className="nation-nav-text">État-Major</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    data-nation-tab="blocs"
                    data-group="def"
                  >
                    <span className="nation-nav-icon">🛡️</span>
                    <span className="nation-nav-text">Blocs &amp; Coalitions</span>
                  </button>
                  <button
                    type="button"
                    className="nation-nav-item"
                    id="tab-btn-space"
                    data-nation-tab="space"
                    data-group="def"
                  >
                    <span className="nation-nav-icon">🚀</span>
                    <span className="nation-nav-text">Course à l&apos;Espace</span>
                  </button>
                </div>
              </div>
            </aside>

            <section className="nation-main-pane" id="nation-main-pane">
              <div className="nation-tab-guide" id="nation-tab-guide" />
              <div id="nation-tab-ranking" style={{ display: 'block' }} />
              <div id="nation-tab-continents" style={{ display: 'none' }} />
              <div id="nation-tab-focus" style={{ display: 'none' }} />
              <div id="nation-tab-ideology" style={{ display: 'none' }} />
              <div id="nation-tab-formables" style={{ display: 'none' }} />
              <div id="nation-tab-economy" style={{ display: 'none' }} />
              <div id="nation-tab-rnd" style={{ display: 'none' }}>
                <ResearchDevPanel />
              </div>
              <div id="nation-tab-projects" style={{ display: 'none' }} />
              <div id="nation-tab-military" style={{ display: 'none' }} />
              <div id="nation-tab-blocs" style={{ display: 'none' }} />
              <div id="nation-tab-space" style={{ display: 'none' }} />
            </section>
          </div>
        </div>
      </div>

      {/* ==================== JOURNAL MONDIAL ==================== */}
      <div className="modal-backdrop" id="modal-journal" role="dialog" aria-modal="true" aria-label="Le Courrier Mondial">
        <div className="modal-box max-w-[960px]!">
          <div className="modal-header">
            <div className="min-w-0">
              <h2>📰 Le Courrier Mondial</h2>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                <span id="journal-edition-num" className="tabular font-semibold text-sky-300">N° 1</span>
                <span aria-hidden="true">·</span>
                <span id="journal-edition-date">Janvier 2026</span>
                <span aria-hidden="true">·</span>
                <span id="journal-edition-meta">Édition internationale</span>
              </div>
            </div>
            <button type="button" className="btn-hud" data-close="modal-journal" aria-label="Fermer le journal">
              ✕ Fermer
            </button>
          </div>
          <div id="journal-market-strip" className="flex flex-wrap gap-2" />
          <div id="journal-content" className="flex flex-col gap-3" />
        </div>
      </div>

      {/* ==================== CHRONIQUE ==================== */}
      <div className="modal-backdrop" id="modal-chronicle" role="dialog" aria-modal="true" aria-label="Chronique historique">
        <div className="modal-box max-w-[780px]!">
          <div className="modal-header">
            <h2>📜 Chronique de la Campagne</h2>
            <button type="button" className="btn-hud" data-close="modal-chronicle" aria-label="Fermer la chronique">
              ✕ Fermer
            </button>
          </div>
          <div id="chronicle-list" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== SALLE D'OPÉRATIONS (WAR ROOM) ==================== */}
      <div className="modal-backdrop" id="modal-war-room" role="dialog" aria-modal="true" aria-labelledby="war-room-title">
        <div className="modal-box war-room-modal max-w-[1060px]!">
          <div className="modal-header">
            <h2 id="war-room-title">⚔️ Salle d&apos;Opérations Interarmées</h2>
            <button type="button" className="btn-hud" data-close="modal-war-room" aria-label="Fermer la salle d'opérations">
              ✕ Fermer
            </button>
          </div>
          <div id="war-room-body" className="flex flex-col gap-3" />
        </div>
      </div>

      {/* ==================== HUB DEFCON & STRATÉGIQUE ==================== */}
      <div className="modal-backdrop" id="modal-defcon-hub" role="dialog" aria-modal="true" aria-label="Centre stratégique DEFCON">
        <div className="modal-box defcon-hub-modal">
          <div className="modal-header">
            <h2>☢️ Centre Stratégique DEFCON &amp; Renseignement</h2>
            <button type="button" className="btn-hud" data-close="modal-defcon-hub" aria-label="Fermer le centre DEFCON">
              ✕ Fermer
            </button>
          </div>
          <div id="defcon-hub-body" className="defcon-hub-body" />
        </div>
      </div>

      {/* ==================== CRISE NUCLÉAIRE ==================== */}
      <div className="modal-backdrop" id="modal-nuclear-crisis" role="dialog" aria-modal="true" aria-label="Crise nucléaire">
        <div className="modal-box max-w-[680px]! border-rose-500/60!">
          <div className="modal-header">
            <h2>☢️ Alerte Nucléaire Critique</h2>
          </div>
          <div id="nuke-crisis-meta" className="text-xs font-semibold text-rose-300" />
          <p id="nuke-crisis-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="nuke-crisis-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== ASSEMBLÉE GÉNÉRALE ONU ==================== */}
      <div className="modal-backdrop" id="modal-un" role="dialog" aria-modal="true" aria-labelledby="un-modal-title">
        <div className="modal-box max-w-[920px]!">
          <div className="modal-header">
            <div>
              <h2 id="un-modal-title">🏛️ Assemblée Générale de l&apos;ONU</h2>
              <p id="un-modal-desc" className="text-xs text-slate-400 mt-1" />
            </div>
            <button type="button" className="btn-hud" data-close="modal-un" aria-label="Fermer l'ONU">
              ✕ Fermer
            </button>
          </div>
          <div id="un-council-switcher" className="flex flex-wrap gap-2" />
          <div id="un-modal-body" className="flex flex-col gap-3" />
        </div>
      </div>

      {/* ==================== CONFÉRENCE DE PAIX ==================== */}
      <div className="modal-backdrop" id="modal-peace-conf" role="dialog" aria-modal="true" aria-labelledby="peace-conf-title">
        <div className="modal-box max-w-[780px]!">
          <div className="modal-header">
            <h2 id="peace-conf-title">🕊️ Conférence de Paix</h2>
            <button type="button" className="btn-hud" data-close="modal-peace-conf" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <div id="peace-conf-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="peace-conf-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== NÉGOCIATION DE PAIX ==================== */}
      <div className="modal-backdrop" id="modal-peace-neg" role="dialog" aria-modal="true" aria-labelledby="peace-neg-title">
        <div className="modal-box max-w-[720px]!">
          <div className="modal-header">
            <h2 id="peace-neg-title">🕊️ Négociations de Paix</h2>
            <button type="button" className="btn-hud" data-close="modal-peace-neg" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <div id="peace-neg-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="peace-neg-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== ÉLECTIONS ==================== */}
      <div className="modal-backdrop" id="modal-election" role="dialog" aria-modal="true" aria-labelledby="el-title">
        <div className="modal-box max-w-[680px]!">
          <div className="modal-header">
            <h2 id="el-title">🗳️ Élections Nationales</h2>
          </div>
          <p id="el-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="el-choices" className="flex flex-col gap-2" />
          <div id="el-result-box" style={{ display: 'none' }} className="rounded-xl border border-slate-700 bg-slate-900/80 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <strong id="el-result-verdict" className="text-sm text-white" />
              <span id="el-result-score" className="text-sm font-mono font-bold text-sky-300 tabular" />
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div id="el-result-bar" className="h-full bg-sky-500 transition-all duration-500" style={{ width: '50%' }} />
            </div>
          </div>
        </div>
      </div>

      {/* ==================== MOTION DE CENSURE ==================== */}
      <div className="modal-backdrop" id="modal-censure" role="dialog" aria-modal="true" aria-label="Motion de censure">
        <div className="modal-box max-w-[640px]!">
          <div className="modal-header">
            <h2>⚖️ Motion de Censure Parlementaire</h2>
          </div>
          <div id="censure-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="censure-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== DÉFAITE GUERRE CIVILE ==================== */}
      <div className="modal-backdrop" id="modal-civil-loss" role="dialog" aria-modal="true" aria-labelledby="cw-loss-title">
        <div className="modal-box max-w-[640px]!">
          <div className="modal-header">
            <h2 id="cw-loss-title">🔥 Crise de Régime</h2>
          </div>
          <div id="cw-loss-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="cw-loss-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== COMPARATEUR DE NATIONS ==================== */}
      <div className="modal-backdrop" id="modal-compare" role="dialog" aria-modal="true" aria-label="Comparateur géopolitique">
        <div className="modal-box max-w-[820px]!">
          <div className="modal-header">
            <h2>⚖️ Comparateur Stratégique</h2>
            <button type="button" className="btn-hud" data-close="modal-compare" aria-label="Fermer le comparateur">
              ✕ Fermer
            </button>
          </div>
          <div id="compare-modal-body" className="flex flex-col gap-3" />
        </div>
      </div>

      {/* ==================== CONFIRMATION GÉNÉRIQUE ==================== */}
      <div className="modal-backdrop" id="modal-confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <div className="modal-box max-w-[540px]!">
          <div className="modal-header">
            <h2 id="confirm-title">Confirmation</h2>
            <button type="button" className="btn-hud" data-close="modal-confirm" aria-label="Fermer">
              ✕
            </button>
          </div>
          <div id="confirm-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="confirm-actions" className="flex flex-wrap justify-end gap-2" />
        </div>
      </div>

      {/* ==================== PARTAGE ==================== */}
      <div className="modal-backdrop" id="modal-share" role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
        <div className="modal-box max-w-[660px]!">
          <div className="modal-header">
            <h2 id="share-modal-title">📤 Partager Hégémonie 2026</h2>
            <button type="button" className="btn-hud" data-close="modal-share" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <div id="share-modal-body" className="flex flex-col gap-3" />
        </div>
      </div>

      {/* ==================== ONDE DE CHOC MONDIALE ==================== */}
      <div className="modal-backdrop" id="modal-shockwave" role="dialog" aria-modal="true" aria-labelledby="shockwave-title">
        <div className="modal-box max-w-[660px]!">
          <div className="modal-header">
            <h2 id="shockwave-title">⚡ Onde de Choc Géopolitique</h2>
            <button type="button" className="btn-hud" data-close="modal-shockwave" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <p id="shockwave-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="shockwave-effects" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== ÉVÉNEMENT MONDIAL ==================== */}
      <div className="modal-backdrop" id="modal-world" role="dialog" aria-modal="true" aria-labelledby="world-modal-title">
        <div className="modal-box max-w-[660px]!">
          <div className="modal-header">
            <h2 id="world-modal-title">🌐 Événement Planétaire</h2>
            <button type="button" className="btn-hud" data-close="modal-world" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <div id="world-modal-desc" className="text-sm text-slate-200 leading-relaxed" />
          <div id="world-modal-actions" className="flex flex-col gap-2" />
        </div>
      </div>

      {/* ==================== SAUVEGARDES LOCALES ==================== */}
      <div className="modal-backdrop" id="modal-saves" role="dialog" aria-modal="true" aria-labelledby="saves-modal-title">
        <div className="modal-box max-w-[780px]!">
          <div className="modal-header">
            <div>
              <h2 id="saves-modal-title">💾 Sauvegardes Locales</h2>
              <p id="saves-modal-desc" className="text-xs text-slate-400 mt-1">
                3 emplacements locaux + sauvegarde automatique
              </p>
            </div>
            <button type="button" className="btn-hud" data-close="modal-saves" aria-label="Fermer les sauvegardes">
              ✕ Fermer
            </button>
          </div>
          <div id="saves-grid" className="saves-grid" />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn-hud" id="btn-saves-export">
                ⬇ Exporter JSON
              </button>
              <button type="button" className="btn-hud" id="btn-saves-import">
                ⬆ Importer JSON
              </button>
              <input
                type="file"
                id="saves-import-input"
                accept="application/json,.json"
                className="hidden"
              />
            </div>
            {onOpenLocalVault ? (
              <button
                type="button"
                className="btn-hud"
                onClick={() => {
                  document.getElementById('modal-saves')?.classList.remove('open');
                  onOpenLocalVault();
                }}
              >
                📦 Ouvrir le Coffre JSON
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* ==================== DÉFIS & PANTHÉON ==================== */}
      <div className="modal-backdrop" id="modal-challenges" role="dialog" aria-modal="true" aria-label="Défis stratégiques et Panthéon">
        <div className="modal-box max-w-[960px]!">
          <div className="modal-header">
            <h2>🏆 Défis Stratégiques &amp; Panthéon</h2>
            <button type="button" className="btn-hud" data-close="modal-challenges" aria-label="Fermer les défis">
              ✕ Fermer
            </button>
          </div>
          <div className="chal-tabs">
            <button type="button" className="chal-tab-btn active" data-chal-tab="list">
              🎯 8 Défis Scénarisés
            </button>
            <button type="button" className="chal-tab-btn" data-chal-tab="pantheon">
              🏛️ Panthéon &amp; Records
            </button>
          </div>
          <div id="chal-panel-list" />
          <div id="chal-panel-pantheon" style={{ display: 'none' }} />
        </div>
      </div>

      {/* ==================== RACCOURCIS CLAVIER ==================== */}
      <div className="modal-backdrop" id="modal-shortcuts" role="dialog" aria-modal="true" aria-label="Raccourcis clavier">
        <div className="modal-box max-w-[680px]!">
          <div className="modal-header">
            <h2>⌨️ Raccourcis Clavier</h2>
            <button type="button" className="btn-hud" data-close="modal-shortcuts" aria-label="Fermer">
              ✕ Fermer
            </button>
          </div>
          <div className="tut-kbd-mini">
            <div className="tut-kbd-item"><span>Tour suivant / Choix</span><kbd>Espace</kbd></div>
            <div className="tut-kbd-item"><span>Déplacer la carte</span><kbd>Z Q S D</kbd></div>
            <div className="tut-kbd-item"><span>État de la Nation</span><kbd>N</kbd></div>
            <div className="tut-kbd-item"><span>Le Courrier Mondial</span><kbd>J</kbd></div>
            <div className="tut-kbd-item"><span>Salle d&apos;Opérations</span><kbd>W</kbd></div>
            <div className="tut-kbd-item"><span>Vue épurée (HUD)</span><kbd>V</kbd></div>
            <div className="tut-kbd-item"><span>Filtres carte</span><kbd>1 / 2 / 3</kbd></div>
            <div className="tut-kbd-item"><span>Fermer une modale</span><kbd>Échap</kbd></div>
          </div>
        </div>
      </div>

      {/* ==================== TUTORIEL & MANUEL ==================== */}
      <div className="modal-backdrop" id="modal-tutorial" role="dialog" aria-modal="true" aria-label="Tutoriel interactif">
        <div className="modal-box tut-modal-box max-w-[940px]!">
          <div className="modal-header tut-modal-header">
            <div>
              <h2>🎓 Tutoriel Interactif &amp; Manuel</h2>
              <div className="tut-header-meta">
                <span>Guide stratégique complet en 8 chapitres</span>
                <span aria-hidden="true">·</span>
                <span id="tut-read-count">0 / 8 chapitres consultés</span>
              </div>
            </div>
            <button type="button" className="btn-hud" data-close="modal-tutorial" aria-label="Fermer le tutoriel">
              ✕ Fermer
            </button>
          </div>

          <div className="tut-toolbar">
            <button type="button" className="tut-tour-launch-btn" id="tut-btn-launch-tour">
              <span>🧭</span>
              <span id="tut-btn-launch-tour-lbl">Lancer la visite guidée en direct</span>
            </button>
            <div className="tut-search-wrap">
              <span className="tut-search-ico" aria-hidden="true">🔍</span>
              <input
                type="search"
                id="tut-search-input"
                className="tut-search-input"
                placeholder="Rechercher un concept (guerre, dette, ONU, R&D…)"
              />
              <button
                type="button"
                id="tut-search-clear"
                className="tut-search-clear"
                aria-label="Effacer la recherche"
                hidden
              >
                ✕
              </button>
            </div>
          </div>

          <div className="tut-progress-wrap" id="tut-progress-wrap">
            <div className="tut-meta-row">
              <span id="tut-step-counter">Chapitre 1 / 8</span>
              <span aria-hidden="true">·</span>
              <span className="tut-meta-tag" id="tut-step-tag">Prise en main</span>
            </div>
            <div className="tut-progress-track">
              <div className="tut-progress-fill" id="tut-progress-fill" style={{ width: '12.5%' }} />
            </div>
            <div className="tut-step-pills" id="tut-step-pills" />
          </div>

          <div className="tut-stage" id="tut-stage" />

          <div className="tut-footer">
            <button type="button" className="btn-hud" id="tut-btn-skip">
              Passer le tutoriel
            </button>
            <div className="flex items-center gap-2">
              <button type="button" className="btn-hud" id="tut-btn-prev">
                ← Précédent
              </button>
              <button type="button" className="btn-hud" id="tut-btn-next">
                Suivant →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== VISITE GUIDÉE EN DIRECT ==================== */}
      <div className="tut-tour-root" id="tut-tour-root" aria-hidden="true">
        <div className="tut-tour-spotlight" id="tut-tour-spotlight" />
        <div className="tut-tour-card" id="tut-tour-card" role="dialog" aria-label="Visite guidée">
          <div className="tut-tour-head">
            <span className="tut-tour-kicker" id="tut-tour-kicker">Étape 1</span>
            <button type="button" className="tut-tour-close" id="tut-tour-close" aria-label="Quitter la visite guidée">
              ✕
            </button>
          </div>
          <div className="tut-tour-track">
            <div className="tut-progress-fill" id="tut-tour-fill" style={{ width: '14%' }} />
          </div>
          <strong id="tut-tour-title" className="text-sm text-white" />
          <p id="tut-tour-body" className="text-xs text-slate-300 leading-relaxed m-0" />
          <div id="tut-tour-mission" className="text-xs rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-2 text-sky-200" />
          <div className="tut-tour-quick-wrap" id="tut-tour-quick-wrap" style={{ display: 'none' }}>
            <button type="button" className="tut-tour-quick-btn" id="tut-tour-quick-btn">
              Tester maintenant
            </button>
          </div>
          <div className="tut-tour-footer">
            <button type="button" className="tut-tour-link-btn" id="tut-tour-open-manual">
              📖 Ouvrir le manuel
            </button>
            <div className="tut-tour-nav">
              <button type="button" className="btn-hud" id="tut-tour-prev">←</button>
              <button type="button" className="btn-hud" id="tut-tour-next">Suivant →</button>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== BILAN DE FIN DE PARTIE ==================== */}
      <div className="modal-backdrop" id="modal-end" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <div className="modal-box max-w-[1040px]!">
          <div className="end-hero-banner" id="end-hero-banner">
            <div className="end-hero-main">
              <canvas id="end-flag-canvas" className="end-flag-canvas" width={168} height={112} aria-hidden="true" />
              <div className="end-hero-copy">
                <div className="end-hero-kicker" id="end-outcome-kicker">Bilan de Campagne</div>
                <h2 className="end-hero-title" id="end-title">Fin de Mandat</h2>
                <div className="end-hero-meta" id="end-hero-meta" />
                <div className="text-xs text-sky-300 font-medium" id="end-epithet" />
              </div>
            </div>
            <div className="end-grade-block" id="end-grade-block" data-tone="good">
              <div className="end-grade-letter" id="end-grade-letter">A</div>
              <div className="end-grade-details">
                <span className="end-grade-label" id="end-grade-label">Note Globale</span>
                <strong id="end-grade-rank">#1 Mondial</strong>
                <span className="end-grade-score tabular" id="end-grade-score">0 pts</span>
              </div>
            </div>
          </div>

          <div id="end-integrity-banner" style={{ display: 'none' }} />
          <p className="end-summary-prose" id="end-summary" />

          <div className="end-tabs-bar" role="tablist">
            <button type="button" className="end-tab-btn active" role="tab" aria-selected="true" data-end-tab="overview">
              🏛️ Synthèse &amp; Carte
            </button>
            <button type="button" className="end-tab-btn" role="tab" aria-selected="false" data-end-tab="charts">
              📈 Graphiques
            </button>
            <button type="button" className="end-tab-btn" role="tab" aria-selected="false" data-end-tab="timelapse">
              🎞️ Timelapse
            </button>
            <button type="button" className="end-tab-btn" role="tab" aria-selected="false" data-end-tab="chronicle">
              📜 Chronique
            </button>
          </div>

          {/* Onglet Synthèse */}
          <div className="end-tab-panel active flex flex-col gap-3" data-end-panel="overview">
            <div id="end-stats-row" className="grid grid-cols-2 sm:grid-cols-4 gap-2" />

            <div className="end-country-map-card">
              <div className="end-country-map-head">
                <div>
                  <strong id="end-country-map-title" className="text-sm text-white block">Carte de l&apos;Empire</strong>
                  <span id="end-country-map-sub" className="text-xs text-slate-400" />
                </div>
                <div className="flex items-center gap-1.5">
                  <button type="button" className="btn-hud active" data-end-map-mode="territory">
                    Territoire
                  </button>
                  <button type="button" className="btn-hud" data-end-map-mode="world">
                    Monde
                  </button>
                </div>
              </div>
              <div className="end-country-map-wrap">
                <canvas id="end-country-map-canvas" width={860} height={320} />
              </div>
              <div className="end-country-map-legend" id="end-country-map-legend" />
            </div>

            <div id="end-narrative-recap" />
            <div id="end-key-moments" />
            <div id="end-domains-grid" />
            <div id="end-world-order" />

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <strong className="text-sm text-white">🏅 Trophées débloqués</strong>
                <span id="end-trophies-count" className="text-xs text-slate-400 tabular" />
              </div>
              <div id="end-trophies" className="grid grid-cols-1 sm:grid-cols-2 gap-2" />
            </div>
          </div>

          {/* Onglet Graphiques */}
          <div className="end-tab-panel flex flex-col gap-3" data-end-panel="charts">
            <div className="end-chart-section">
              <div className="end-chart-head">
                <strong id="end-chart-title" className="text-sm text-white">Évolution des indicateurs</strong>
                <div className="end-chart-modes flex flex-wrap gap-1.5">
                  <button type="button" className="btn-hud active" data-end-chart-mode="gauges">Jauges</button>
                  <button type="button" className="btn-hud" data-end-chart-mode="finance">Finance &amp; Dette</button>
                  <button type="button" className="btn-hud" data-end-chart-mode="inflation">Inflation</button>
                </div>
              </div>
              <div className="end-chart-canvas-wrap relative">
                <canvas id="hc" width={820} height={260} className="w-full h-[260px] rounded-xl block" />
                <div className="end-chart-tooltip" id="end-chart-tooltip" style={{ display: 'none' }} />
              </div>
              <div id="end-chart-legend" className="flex flex-wrap gap-3 text-xs text-slate-300" />
            </div>
          </div>

          {/* Onglet Timelapse */}
          <div className="end-tab-panel flex flex-col gap-3" data-end-panel="timelapse">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span id="timelapse-readout" className="text-xs font-mono text-sky-300 tabular" />
              <button type="button" className="btn-hud" id="btn-timelapse-play">▶ Lire le Timelapse</button>
            </div>
            <canvas id="timelapse-canvas" width={860} height={360} className="w-full rounded-xl border border-slate-800 bg-slate-950" />
            <input type="range" id="timelapse-slider" min={0} max={0} value={0} readOnly className="w-full accent-sky-500" />
            <div id="timelapse-stats" className="text-xs text-slate-300" />
          </div>

          {/* Onglet Chronique */}
          <div className="end-tab-panel flex flex-col gap-3" data-end-panel="chronicle">
            <div className="flex flex-wrap gap-1.5">
              <button type="button" className="btn-hud active" data-chron-filter="all">Tout</button>
              <button type="button" className="btn-hud" data-chron-filter="good">Succès</button>
              <button type="button" className="btn-hud" data-chron-filter="danger">Crises</button>
              <button type="button" className="btn-hud" data-chron-filter="policy">Politique</button>
            </div>
            <div id="end-chronicle" className="flex flex-col gap-1.5 max-h-[380px] overflow-y-auto" />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-800">
            <button type="button" className="btn-hud" id="btn-end-continue" style={{ display: 'none' }}>
              ▶ Poursuivre la partie
            </button>
            <button type="button" className="btn-hud" id="btn-end-share">
              📤 Partager le bilan
            </button>
            <button type="button" className="btn-hud" id="btn-end-restart">
              🌍 Nouvelle Campagne
            </button>
          </div>
        </div>
      </div>
    </>
  );
});
GameModalsHost.displayName = 'GameModalsHost';
