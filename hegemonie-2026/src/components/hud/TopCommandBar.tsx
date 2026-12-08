import React from 'react';
import type { GaugeKey } from '../../types/game';
import { PWAInstallButton } from '../menu/PWAInstallButton';

interface TopCommandBarProps {
  macroOpen: boolean;
  onToggleMacro: () => void;
  onOpenLocalVault: () => void;
}

interface HudGaugeConfig {
  readonly stat: GaugeKey;
  readonly icon: string;
  readonly label: string;
  readonly initialValue: number;
  readonly initialGradient: string;
}

const HUD_GAUGES: readonly HudGaugeConfig[] = [
  {
    stat: 'pop',
    icon: '❤️',
    label: 'Popularité',
    initialValue: 60,
    initialGradient: 'linear-gradient(90deg,#FF453A,#FF6961)',
  },
  {
    stat: 'pib',
    icon: '📈',
    label: 'PIB',
    initialValue: 58,
    initialGradient: 'linear-gradient(90deg,#0A84FF,#5AC8FA)',
  },
  {
    stat: 'pouv',
    icon: '🛒',
    label: "Pouvoir d'achat",
    initialValue: 55,
    initialGradient: 'linear-gradient(90deg,#30D158,#6EE78F)',
  },
  {
    stat: 'bud',
    icon: '💶',
    label: 'Budget',
    initialValue: 52,
    initialGradient: 'linear-gradient(90deg,#32ADE6,#64D2FF)',
  },
  {
    stat: 'arm',
    icon: '⚔️',
    label: 'Armée',
    initialValue: 50,
    initialGradient: 'linear-gradient(90deg,#FF9F0A,#FFD60A)',
  },
];

const HudGaugeButton = React.memo<HudGaugeConfig>(
  ({ stat, icon, label, initialValue, initialGradient }) => {
    return (
      <button
        type="button"
        className="gauge-item"
        id={`gauge-box-${stat}`}
        data-stat={stat}
        title="Cliquer pour ouvrir le diagnostic détaillé"
      >
        <div className="gauge-top">
          <span className="gauge-lbl">
            <span className="gauge-ico" aria-hidden="true">
              {icon}
            </span>
            <span>{label}</span>
          </span>
          <span className="gauge-val-wrap">
            <span className="gauge-val tabular" id={`g-${stat}`}>
              {initialValue}%
            </span>
            <span className="gauge-trend flat" id={`gt-${stat}`} aria-hidden="true">
              •
            </span>
          </span>
        </div>
        <div className="gauge-track">
          <div
            className="gauge-fill"
            id={`b-${stat}`}
            style={{
              width: `${initialValue}%`,
              background: initialGradient,
            }}
          />
        </div>
      </button>
    );
  }
);
HudGaugeButton.displayName = 'HudGaugeButton';

const HudGaugesGroup = React.memo(() => (
  <div className="hud-gauges" role="group" aria-label="Indicateurs nationaux">
    {HUD_GAUGES.map((g) => (
      <HudGaugeButton
        key={g.stat}
        stat={g.stat}
        icon={g.icon}
        label={g.label}
        initialValue={g.initialValue}
        initialGradient={g.initialGradient}
      />
    ))}
  </div>
));
HudGaugesGroup.displayName = 'HudGaugesGroup';

export const TopCommandBar = React.memo<TopCommandBarProps>(
  ({ macroOpen, onToggleMacro, onOpenLocalVault }) => {
    return (
      <>
        <header className="hud-bar glass">
          <div className="hud-top-row">
            <div className="hud-identity">
              <canvas
                id="hud-flag"
                className="flag-canvas-mini"
                width={76}
                height={50}
                aria-label="Drapeau de votre nation"
              />
              <div className="identity-text">
                <div className="identity-title" id="hud-country">
                  Hégémonie 2026
                </div>
                <div className="identity-sub">
                  <span id="hud-regime">Sélection en cours</span>
                  <span aria-hidden="true">·</span>
                  <span id="hud-date" className="tabular">
                    Janvier 2026
                  </span>
                  <span
                    id="hud-ironman-badge"
                    className="ironman-badge"
                    style={{ display: 'none' }}
                    title="Mode Ironman actif : sauvegarde automatique unique à chaque tour"
                  >
                    🛡️ Ironman
                  </span>
                  <button
                    type="button"
                    id="hud-offline-badge"
                    className="offline-hud-badge"
                    style={{ display: 'none' }}
                    title="Mode Hors Ligne actif (100 % local, zéro requête réseau) — cliquer pour désactiver"
                  >
                    ✈️ Hors ligne
                  </button>
                  <span
                    id="hud-integrity-badge"
                    className="integrity-badge"
                    style={{ display: 'none' }}
                    title="Partie Modifiée (Non Classée) : trophées officiels désactivés"
                  >
                    ⚠️ Modifiée
                  </span>
                </div>
              </div>
            </div>

            <div className="hud-mobile-quick">
              <button
                type="button"
                className={`btn-hud mob-quick-secondary ${macroOpen ? 'macro-hud-active' : ''}`}
                id="btn-macro-mobile"
                onClick={onToggleMacro}
                aria-label="Tableau de bord économique 10 ans (PIB et inflation)"
                aria-expanded={macroOpen}
                title="Tableau de bord économique D3.js (10 ans)"
              >
                📊
              </button>
              <button
                type="button"
                className="btn-hud"
                id="btn-advisor-mobile"
                aria-label="Conseiller Stratégique"
                title="Conseiller Stratégique"
              >
                🧭
                <span className="advisor-dot" id="advisor-dot-mobile" />
              </button>
              <button
                type="button"
                className="btn-hud mob-war-chip tabular"
                id="btn-war-mobile"
                aria-label="Ouvrir le Quartier Général des Opérations"
                title="Quartier Général des Opérations"
              >
                ⚔️ 0
              </button>
              <button
                type="button"
                className="btn-hud mob-defcon-chip tabular"
                id="btn-defcon-mobile"
                aria-label="Ouvrir la Salle de Crise DEFCON"
                title="Ouvrir la Salle de Crise DEFCON & Dissuasion"
              >
                D5
              </button>
              <button
                type="button"
                className="btn-hud mob-quick-secondary"
                onClick={onOpenLocalVault}
                aria-label="Coffre local et export JSON"
                title="Coffre local & Export JSON"
              >
                💾
              </button>
              <PWAInstallButton variant="mobile" />
              <button
                type="button"
                className="btn-hud mob-quick-secondary"
                id="btn-mute-mobile"
                aria-label="Couper ou activer le son"
              >
                🔊
              </button>
            </div>
          </div>

          <HudGaugesGroup />

          <div className="hud-actions" id="hud-actions-panel">
            <button
              type="button"
              className="btn-hud primary"
              id="btn-nation"
              title="État de la Nation (touche E)"
            >
              <span aria-hidden="true">🏛️</span>
              <span>État de la Nation</span>
            </button>
            <button
              type="button"
              className={`btn-hud ${macroOpen ? 'macro-hud-active' : ''}`}
              id="btn-macro-hud"
              onClick={onToggleMacro}
              aria-label="Tableau de bord économique D3.js — PIB et inflation mondiale sur 10 ans"
              aria-expanded={macroOpen}
              title="Tableau de bord économique D3.js : PIB & Inflation mondiale (10 ans)"
            >
              <span aria-hidden="true">📊</span>
              <span className="hud-sec-lbl">Macro</span>
            </button>
            <button
              type="button"
              className="btn-advisor"
              id="btn-advisor"
              aria-label="Ouvrir le Conseiller Stratégique"
              aria-expanded="false"
              title="Conseiller Stratégique : recommandations prioritaires en 1 clic"
            >
              <span aria-hidden="true">🧭</span>
              <span className="hud-sec-lbl">Conseiller</span>
              <span className="advisor-dot" id="advisor-dot" />
            </button>
            <button
              type="button"
              className="btn-hud btn-journal-wrap"
              id="btn-journal"
              aria-label="Journal mondial"
              title="Journal mondial (touche J)"
            >
              <span aria-hidden="true">📰</span>
              <span className="hud-sec-lbl">Journal</span>
              <span className="journal-badge empty" id="journal-badge">
                0
              </span>
            </button>
            <button
              type="button"
              className="btn-hud"
              id="btn-chronicle"
              aria-label="Chronique historique"
              title="Chronique historique (touche C)"
            >
              <span aria-hidden="true">📜</span>
              <span className="hud-sec-lbl">Chronique</span>
            </button>
            <span className="hud-actions-divider" aria-hidden="true" />
            <button
              type="button"
              className="btn-hud"
              id="btn-save"
              aria-label="Sauvegarder"
              title="Sauvegardes locales & JSON (touche S)"
            >
              <span aria-hidden="true">💾</span>
              <span className="hud-util-lbl">Sauvegarder</span>
            </button>
            <button
              type="button"
              className="btn-hud"
              id="btn-mute"
              title="Couper ou activer les effets sonores (touche M)"
            >
              🔊 Son : Activé
            </button>
            <button
              type="button"
              className="btn-hud"
              id="btn-settings"
              aria-label="Paramètres"
              title="Paramètres : Graphismes, Sauvegardes locales, Accessibilité & Session"
            >
              <span aria-hidden="true">⚙️</span>
              <span className="hud-util-lbl">Paramètres</span>
            </button>
            <PWAInstallButton variant="hud" />
            <button
              type="button"
              className="btn-hud btn-hud-finish"
              id="btn-finish-game"
              aria-label="Terminer la partie"
              title="Clôturer votre mandat à tout moment et ouvrir le Bilan Historique"
            >
              <span aria-hidden="true">🏁</span>
              <span className="hud-util-lbl">Terminer</span>
            </button>
            <button
              type="button"
              className="btn-hud"
              id="btn-menu"
              aria-label="Menu principal"
              title="Retourner au menu principal"
            >
              <span aria-hidden="true">🏠</span>
              <span className="hud-util-lbl">Menu</span>
            </button>
          </div>
        </header>

        <div className="ticker-bar glass">
          <span className="ticker-label" id="ticker-label">ORDRE MONDIAL</span>
          <span className="ticker-msg" id="ticker-msg">
            Sélectionnez l&apos;une des 249 nations et territoires sur l&apos;atlas mondial pour inaugurer votre mandat.
          </span>
          <span
            className="threat-pill tabular"
            id="hud-threat-pill"
            style={{ display: 'none' }}
            title="Niveau d'expansion agressive perçu par les 248 IA (au-delà de 65, une Coalition d'Endiguement peut se former)"
          >
            🔥 Menace : 0
          </span>
          <button
            type="button"
            className="hud-war-pill tabular"
            id="hud-war-effort"
            title="Cliquer pour ouvrir le Quartier Général des Opérations (touche W)"
          >
            🕊️ Paix : 0% coût/mois
          </button>
          <span className="ticker-meta tabular" id="ticker-rank">
            Rang : — / 249
          </span>
        </div>
      </>
    );
  }
);
TopCommandBar.displayName = 'TopCommandBar';
