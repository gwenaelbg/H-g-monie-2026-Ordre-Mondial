import React from 'react';
import { PWAInstallButton } from './PWAInstallButton';
import menuEarthBg from '../../assets/images/menu_earth_orbit_bg_1796218946144.jpg';
import { DeveloperExportControls } from '../auth/DeveloperExportControls';

const MenuEarthGlobe3D = React.lazy(() =>
  import('./MenuEarthGlobe3D').then((m) => ({ default: m.MenuEarthGlobe3D }))
);

interface StartAndMenuOverlayProps {
  onOpenLocalVault: () => void;
}

const MOBILE_MENU_MQ = '(max-width: 850px)';

export const StartAndMenuOverlay: React.FC<StartAndMenuOverlayProps> = React.memo(({
  onOpenLocalVault,
}) => {
  const [isMobileViewport, setIsMobileViewport] = React.useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_MENU_MQ).matches
      : false
  );
  const [earthReady, setEarthReady] = React.useState(false);
  const handleEarthReady = React.useCallback(() => setEarthReady(true), []);

  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(MOBILE_MENU_MQ);
    const syncViewport = () => {
      const mobile = mq.matches;
      setIsMobileViewport(mobile);
      if (mobile) setEarthReady(false);
    };
    syncViewport();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncViewport);
      return () => mq.removeEventListener('change', syncViewport);
    }
    mq.addListener(syncViewport);
    return () => mq.removeListener(syncViewport);
  }, []);

  return (
    <>
      <div id="main-menu">
        <div className="main-menu-bg-layer" aria-hidden="true">
          <img
            src={menuEarthBg}
            alt=""
            className={`main-menu-bg-img${!isMobileViewport && earthReady ? ' earth-live' : ''}`}
            decoding="async"
            fetchPriority="high"
          />
          {!isMobileViewport && (
            <React.Suspense fallback={null}>
              <MenuEarthGlobe3D onReady={handleEarthReady} />
            </React.Suspense>
          )}
          <div className="main-menu-bg-grid" />
          <div className="main-menu-bg-vignette" />
        </div>
        <div className="main-menu-card">
          <div>
            <div className="main-menu-kicker">
              Édition Planétaire 249 · Projection Equal Earth · 10 Détroits · 7 Zones
            </div>
            <h1>Hégémonie 2026 : Ordre Mondial</h1>
            <p>
              Dirigez l&apos;une des 249 nations et territoires de la planète face à 248 IA autonomes sur un atlas Equal Earth infini à surfaces exactes à 60 FPS, contrôlez les 10 détroits stratégiques, fondez vos blocs militaires, dominez le marché mondial et la course à l&apos;espace.
            </p>
          </div>

          <div className="main-menu-btns">
            <button
              type="button"
              className="btn-menu-action primary menu-span-full border-emerald-400/50! bg-gradient-to-br! from-emerald-500/25! to-sky-500/20!"
              id="mm-resume"
              style={{ display: 'none' }}
            >
              <span>▶ Reprendre la Campagne</span>
              <small id="mm-resume-sub">Retour immédiat sur l&apos;atlas</small>
            </button>
            <button type="button" className="btn-menu-action primary menu-span-full" id="mm-new">
              <span>Nouvelle Campagne</span>
              <small>Choisir parmi 249 nations sur l&apos;atlas</small>
            </button>
            <button type="button" className="btn-menu-action menu-span-full" id="mm-load">
              <span>Charger une Partie</span>
              <small id="mm-saves-count">3 emplacements locaux</small>
            </button>
            <button type="button" className="btn-menu-action" id="mm-save" disabled>
              <span>Sauvegarder</span>
              <small id="mm-save-sub">Aucune campagne active</small>
            </button>
            <button
              type="button"
              className="btn-menu-action"
              onClick={onOpenLocalVault}
            >
              <span>📦 Coffre JSON &amp; Socle</span>
              <small>Export / Import · Modules</small>
            </button>
            <button
              type="button"
              className="btn-menu-action menu-span-full border-amber-400/45! bg-gradient-to-br! from-amber-400/15! to-sky-500/10!"
              id="mm-challenges"
            >
              <span>🏆 Défis Stratégiques &amp; Panthéon</span>
              <small id="mm-challenges-sub">8 défis scénarisés · Médailles &amp; Records</small>
            </button>
            <button type="button" className="btn-menu-action" id="mm-tutorial">
              <span>🎓 Tutoriel Interactif</span>
              <small>Visite guidée &amp; manuel 8 chapitres</small>
            </button>
            <button type="button" className="btn-menu-action" id="mm-settings">
              <span>⚙️ Paramètres</span>
              <small>Graphismes &amp; audio</small>
            </button>
            <button type="button" className="btn-menu-action" id="mm-offline" aria-pressed="false">
              <span id="mm-offline-lbl">✈️ Mode Hors Ligne</span>
              <small id="mm-offline-sub">Désactivé · 100 % local</small>
            </button>
            <button type="button" className="btn-menu-action" id="mm-share">
              <span>📤 Partager</span>
              <small>Lien ou campagne</small>
            </button>
            <PWAInstallButton variant="menu" />
            <button type="button" className="btn-menu-action menu-span-full" id="mm-quit">
              <span>Quitter / Fermer la Session</span>
              <small>Retour accueil</small>
            </button>
          </div>

          <div className="mm-dev-credit" id="mm-dev-credit">
            <div className="mm-dev-left">
              <div className="mm-dev-avatar" aria-hidden="true">
                GD
              </div>
              <div className="min-w-0">
                <div className="font-bold text-white text-[12.5px]">
                  Développeur · <span className="text-amber-200">Gwenaël David</span>
                </div>
                <div className="text-[11px] text-slate-300/75">
                  v3.7 · Édition Planétaire · 249 Nations · Sauvegardes locales &amp; JSON
                </div>
              </div>
            </div>
            <DeveloperExportControls variant="menu" />
          </div>

          <div id="mm-status-note" className="text-xs text-slate-400 min-h-[16px]" />
        </div>
      </div>

      <div id="start" className="hidden">
        <div className="start-top-bar">
          <div className="start-top-pill">
            <span>Touchez l&apos;une des 249 nations ou territoires sur l&apos;atlas pour le diriger</span>
          </div>
          <button
            type="button"
            className="btn-close bg-slate-900/85! text-white! shrink-0"
            id="btn-start-back"
          >
            ← Menu
          </button>
        </div>

        <aside className="country-drawer" id="country-drawer" aria-label="Fiche du pays sélectionné">
          <div className="drawer-drag-pill" id="country-drawer-drag-pill" aria-hidden="true" />
          <div className="flex justify-between items-start gap-2.5">
            <div className="start-brand">
              <h1 className="text-[20px]!">Hégémonie 2026 : Ordre Mondial</h1>
              <p className="text-[12px]!">
                249 nations &amp; territoires · 248 IA autonomes · Projection Equal Earth HD 50m Infini.
              </p>
            </div>
            <button
              type="button"
              className="btn-close shrink-0"
              id="btn-close-country-drawer"
              title="Fermer le tiroir pour explorer la carte"
            >
              ✕ Carte
            </button>
          </div>

          <div className="selected-nation-box">
            <div className="selected-nation-head">
              <canvas id="start-flag" className="flag-canvas-mini" width={76} height={50} />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <strong id="start-country-name" className="text-[16px]">
                    France
                  </strong>
                  <span id="start-country-tier" className="tier-badge grande">
                    Grande puissance
                  </span>
                </div>
                <div id="start-country-meta" className="text-xs text-slate-300/75">
                  Paris · Palais de l&apos;Élysée
                </div>
              </div>
            </div>
            <div id="start-country-desc" className="text-[12.5px] text-slate-300">
              Puissance nucléaire et diplomatique majeure au cœur de l&apos;Europe occidentale.
            </div>
            <div className="trait-badge-box" id="start-passive-trait" />
            <div className="stat-mini-grid" id="start-stats-grid" />
            <div className="start-filter-bar">
              <input
                type="search"
                className="start-search-input"
                id="start-search-input"
                placeholder="🔍 Rechercher parmi les 249 nations et territoires…"
                autoComplete="off"
              />
              <button
                type="button"
                className="btn-random-nation"
                id="btn-start-random"
                title="Tirer au sort l'une des 249 nations et centrer l'atlas"
              >
                🎲 Aléatoire
              </button>
            </div>
            <div className="start-quick-picks" id="start-quick-picks" style={{ display: 'none' }} />
          </div>

          <div className="setup-group">
            <div className="setup-label">Orientation politique de départ</div>
            <div
              id="start-orient-preset-note"
              className="text-[11.5px] text-sky-300 bg-sky-500/12 border border-sky-400/30 rounded-xl px-2.5 py-2 mb-2 leading-snug"
              style={{ display: 'none' }}
            />
            <div className="seg-grid-2" id="start-orientations">
              <button type="button" className="opt-card" data-orient="extreme_gauche">
                <strong>Extrême gauche</strong>
                <span>Redistribution radicale et services publics</span>
              </button>
              <button type="button" className="opt-card" data-orient="gauche">
                <strong>Gauche</strong>
                <span>Priorité sociale et pouvoir d&apos;achat</span>
              </button>
              <button type="button" className="opt-card active" data-orient="centre">
                <strong>Centre</strong>
                <span>Équilibre diplomatique et croissance</span>
              </button>
              <button type="button" className="opt-card" data-orient="droite">
                <strong>Droite</strong>
                <span>Rigueur budgétaire et défense</span>
              </button>
              <button type="button" className="opt-card col-span-full" data-orient="souverainiste">
                <strong>Souverainiste</strong>
                <span>Armée renforcée et indépendance</span>
              </button>
              <button
                type="button"
                className="opt-card col-span-full border-orange-500/50!"
                data-orient="communiste"
                id="orient-btn-communiste"
                style={{ display: 'none' }}
              >
                <strong>★ Régime Communiste (Prédéfini)</strong>
                <span>Parti-État, planification stratégique et protection du pouvoir d&apos;achat</span>
              </button>
            </div>
            <div className="text-[11px] text-slate-300/70 mt-1.5">
              👑 La Monarchie Souveraine ne peut être choisie au départ : elle se restaure en cours de partie via l&apos;onglet <em>Idéologies</em>.
            </div>
          </div>

          <div className="setup-group">
            <div className="setup-label">Scénario de départ</div>
            <div className="seg-grid-3" id="start-scenarios">
              <button type="button" className="opt-card active" data-scenario="multipolar">
                <strong>🌐 Multipolaire</strong>
                <span>Ordre 2026 standard</span>
              </button>
              <button type="button" className="opt-card" data-scenario="powderkeg">
                <strong>🔥 Poudrière</strong>
                <span>DEFCON 3 &amp; 2 guerres actives</span>
              </button>
              <button type="button" className="opt-card" data-scenario="fragmented">
                <strong>🏛️ Fragmenté</strong>
                <span>Stats équilibrées, sans alliances</span>
              </button>
            </div>
          </div>

          <div className="setup-group">
            <div className="setup-label">Difficulté de l&apos;Intelligence Artificielle</div>
            <div className="seg-grid-3" id="start-difficulties">
              <button type="button" className="opt-card" data-diff="easy">
                <strong>Diplomate</strong>
                <span>IA pacifiques, alliances et commerce</span>
              </button>
              <button type="button" className="opt-card active" data-diff="normal">
                <strong>Stratège</strong>
                <span>Blocs rivaux et opportunisme</span>
              </button>
              <button type="button" className="opt-card" data-diff="hard">
                <strong>Hégémonie</strong>
                <span>Coalitions anti-joueur et guerres</span>
              </button>
            </div>
          </div>

          <details className="adv-rules-details" id="start-adv-rules">
            <summary>
              <span>⚙️ Règles avancées (Optionnel)</span>
              <span id="adv-rules-count" className="text-[11px] text-slate-300/75">
                Standard
              </span>
            </summary>
            <div className="adv-rules-list">
              <label className="adv-rule-row">
                <input type="checkbox" id="rule-ironman" />
                <div>
                  <strong>🛡️ Mode Ironman</strong>
                  <span>
                    1 seule sauvegarde automatique écrasée à chaque tour, rechargement en arrière désactivé et trophée honorifique.
                  </span>
                </div>
              </label>
              <label className="adv-rule-row">
                <input type="checkbox" id="rule-nonukes" />
                <div>
                  <strong>☢️ Monde Dénucléarisé</strong>
                  <span>
                    Désactive les frappes nucléaires tactiques et la crise apocalyptique DEFCON 1 (guerres 100 % conventionnelles).
                  </span>
                </div>
              </label>
              <label className="adv-rule-row">
                <input type="checkbox" id="rule-freediplo" />
                <div>
                  <strong>🕊️ Diplomatie Libre</strong>
                  <span>
                    Assouplit les verrous idéologiques pour ouvrir les alliances directes entre régimes divergents.
                  </span>
                </div>
              </label>
              <label className="adv-rule-row">
                <input type="checkbox" id="rule-bonustreasury" />
                <div>
                  <strong>💰 Trésor de Départ +20 %</strong>
                  <span>
                    Ajoute +20 % de Budget au départ — idéal pour découvrir le jeu ou relever un petit pays.
                  </span>
                </div>
              </label>
            </div>
          </details>

          <div className="drawer-sticky-footer">
            <button type="button" className="btn-launch" id="btn-start-game">
              Prendre le Pouvoir
            </button>
          </div>
        </aside>
      </div>
    </>
  );
});
