import React, { Suspense, lazy, useEffect, useState } from 'react';

const Infrastructure3DOverlay = lazy(() =>
  import('../three/Infrastructure3DOverlay').then((m) => ({ default: m.Infrastructure3DOverlay }))
);

export const AtlasViewport: React.FC = React.memo(() => {
  const [infra3dEnabled, setInfra3dEnabled] = useState(true);
  const [infra3dMounted, setInfra3dMounted] = useState(false);

  // Defer downloading Three.js (552 KB) and allocating WebGL until map zoom actually nears the 3D threshold (2.2x)
  useEffect(() => {
    if (infra3dMounted || !infra3dEnabled) return;
    const curZoom = window.__HEGEMONIE_3D_BRIDGE__?.getFrameData()?.mapZoom ?? 1;
    if (curZoom >= 1.9) {
      setInfra3dMounted(true);
      return;
    }
    const onZoom3dReady = () => setInfra3dMounted(true);
    window.addEventListener('hegemonie:zoom-3d-ready', onZoom3dReady);
    return () => window.removeEventListener('hegemonie:zoom-3d-ready', onZoom3dReady);
  }, [infra3dMounted, infra3dEnabled]);

  return (
    <section className="map-column">
      <div className="global-order-strip">
        <button
          type="button"
          className="go-pill defcon-5"
          id="pill-defcon"
          title="Ouvrir la Salle de Crise DEFCON & Dissuasion Nucléaire (DEFCON 5 à DEFCON 1)"
        >
          <span className="go-pill-left">
            <span className="defcon-dot" />
            <span id="hud-defcon-label">DEFCON 5</span>
          </span>
          <span className="go-pill-val tabular" id="hud-defcon-sub">
            Paix stable
          </span>
        </button>

        <button
          type="button"
          className="go-pill war-hq-pill"
          id="pill-war-hq"
          title="Ouvrir le Quartier Général & Salle d'Opérations (touche W) — ou l'État-Major en temps de paix"
        >
          <span className="go-pill-left">
            <span>🎖️</span>
            <span id="hud-warhq-label">État-Major</span>
          </span>
          <span className="go-pill-val tabular" id="hud-warhq-sub">
            En veille
          </span>
        </button>

        <button
          type="button"
          className="go-pill"
          id="pill-softpower"
          title="Rayonnement Culturel : améliore la contagion idéologique et le poids diplomatique à l'ONU"
        >
          <span className="go-pill-left">
            <span>✨</span>
            <span>Rayonnement</span>
          </span>
          <span className="go-pill-val tabular" id="hud-softpower-val">
            40%
          </span>
        </button>

        <button
          type="button"
          className="go-pill econ-live-pill"
          id="pill-econ-live"
          title="Cliquer pour gérer la Bourse (CAC 40), le Fonds Souverain et la Dette Publique (touche K)"
        >
          <span className="go-pill-left">
            <span>📈</span>
            <span id="hud-econ-idx">CAC 40</span>
          </span>
          <span className="go-pill-val tabular" id="hud-econ-debt">
            Dette —
          </span>
        </button>

        <button
          type="button"
          className="go-pill"
          id="pill-continents"
          title="Cliquer pour voir les bonus des 6 continents et du Moyen-Orient"
        >
          <span className="go-pill-left">
            <span>🌍</span>
            <span>Continents</span>
          </span>
          <span className="go-pill-val tabular" id="hud-continents-val">
            0 / 7 actifs
          </span>
        </button>

        <button type="button" className="btn-un-summit" id="btn-un-summit">
          <span>🏛️ Sommet ONU</span>
        </button>
      </div>

      <div className="map-frame glass" id="map-frame">
        <div className="map-mode-ctrl" id="map-mode-ctrl" role="group" aria-label="Filtres de carte">
          <button
            type="button"
            className="map-mode-toggle-btn"
            id="btn-map-mode-toggle"
            aria-expanded="false"
            title="Changer le filtre cartographique"
          >
            <span id="map-mode-toggle-icon">🌐</span>
            <span id="map-mode-toggle-lbl">Politique</span>
            <span className="mob-caret"> ▾</span>
          </button>
          <div className="map-mode-list" id="map-mode-list">
            <button
              type="button"
              className="map-mode-btn active"
              data-map-mode="political"
              title="Carte politique classique"
            >
              🌐<span className="mm-lbl"> Politique</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="ideology"
              title="Carte des idéologies mondiales"
            >
              🧭<span className="mm-lbl"> Idéologies</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="diplomacy"
              title="Carte diplomatique (Alliés, Rivaux, Vassaux)"
            >
              🤝<span className="mm-lbl"> Diplomatie</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="blocs"
              title="Carte des Blocs & Coalitions Militaires"
            >
              🛡️<span className="mm-lbl"> Blocs</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="power"
              title="Carte thermique des scores de puissance"
            >
              📈<span className="mm-lbl"> Puissance</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="debt"
              title="Carte mondiale de la Dette Publique (% du PIB 2026)"
            >
              🏦<span className="mm-lbl"> Dette</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="logistics"
              title="10 détroits stratégiques, blocus et corridors"
            >
              ⚓<span className="mm-lbl"> Logistique</span>
            </button>
            <button
              type="button"
              className="map-mode-btn"
              data-map-mode="tactical"
              title="Mode Tactique : fronts, lignes de ravitaillement et interdiction (touche T)"
            >
              🎯<span className="mm-lbl"> Tactique</span>
            </button>
          </div>
        </div>

        <div className="map-top-right-tools" aria-label="Outils cartographiques">

          <button
            type="button"
            className="btn-infra-map active"
            id="btn-encircle-layer"
            aria-pressed="true"
            title="Afficher la couche tactique des zones d'encerclement et tenailles en temps réel (touche Z)"
          >
            <span aria-hidden="true">↪️</span>
            <span className="infra-lbl"> Poches</span>
          </button>

          <button
            type="button"
            className="btn-infra-map"
            id="btn-infra-layer"
            aria-pressed="false"
            title="Afficher les 18+ Câbles Sous-Marins, Super-Réseaux HVDC, Pipelines & Dorsales Quantiques (touche I)"
          >
            <span aria-hidden="true">🔌</span>
            <span className="infra-lbl"> Câbles</span>
          </button>

          <button
            type="button"
            className={`btn-infra-map${infra3dEnabled ? ' active' : ''}`}
            id="btn-infra-3d-layer"
            aria-pressed={infra3dEnabled}
            onClick={() => setInfra3dEnabled((v) => !v)}
            title="Afficher les Ports, Terminaux et Aéroports en 3D procédurale (actif dès zoom 2.2×)"
          >
            <span aria-hidden="true">🏗️</span>
            <span className="infra-lbl"> 3D</span>
          </button>

          <button
            type="button"
            className="btn-clean-map"
            id="btn-clean-map"
            aria-pressed="false"
            aria-label="Basculer la Vue Épurée de la carte"
            title="Vue Épurée : masquer les filtres et la légende de la carte (touche V)"
          >
            <span aria-hidden="true">👁️</span>
            <span className="clean-lbl"> Épurée</span>
          </button>

          <div className="map-seg-ctrl" id="map-seg-ctrl" role="tablist" aria-label="Continents de la carte">
            <button
              type="button"
              className="map-seg-toggle-btn"
              id="btn-map-seg-toggle"
              aria-expanded="false"
              title="Centrer la carte sur un continent"
            >
              <span id="map-seg-toggle-ico" aria-hidden="true">
                🗺️
              </span>
              <span className="seg-lbl" id="map-seg-toggle-lbl">
                Continents
              </span>
              <span className="seg-caret" aria-hidden="true">
                ▾
              </span>
            </button>
            <div className="map-seg-list" id="map-seg-list">
              <button type="button" className="map-seg-btn active" data-map-preset="world">
                🌐 Monde
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="europe">
                🇪🇺 Europe
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="africa">
                🌍 Afrique
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="middle_east">
                🕌 Moyen-Orient
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="asia">
                🌏 Asie
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="oceania">
                🌊 Océanie
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="north_america">
                🌎 Amér. Nord
              </button>
              <button type="button" className="map-seg-btn" data-map-preset="south_america">
                🌎 Amér. Sud
              </button>
            </div>
          </div>

          <button
            type="button"
            className="btn-map-expand-pc"
            id="btn-map-expand-pc"
            title="Mettre la carte en grand écran sur PC (touche G · Échap pour réduire)"
            aria-pressed="false"
          >
            <span id="map-expand-ico" aria-hidden="true">
              ⛶
            </span>
            <span id="map-expand-lbl">Agrandir</span>
            <span className="kbd-hint">G</span>
          </button>
        </div>

        <div className="map-expanded-hud-pill tabular" id="map-expanded-hud-pill" aria-hidden="true">
          Hégémonie 2026
        </div>

        <div className="map-finder-wrap" id="map-finder-wrap">
          <button
            type="button"
            className="map-finder-btn"
            id="btn-map-finder"
            title="Rechercher et centrer la carte sur l'une des 249 nations et territoires (touche / ou F)"
          >
            <span aria-hidden="true">🔍</span>
            <span className="map-finder-lbl">249 Pays</span>
            <span className="map-finder-kbd">/</span>
          </button>
          <div className="map-finder-pop" id="map-finder-pop" role="dialog" aria-label="Recherche rapide d'une nation">
            <input
              type="search"
              className="map-finder-input"
              id="map-finder-input"
              placeholder="Pays, capitale ou code (ex. Singapour, Fidji…)"
              autoComplete="off"
            />
            <div className="map-finder-results" id="map-finder-results" />
          </div>
        </div>

        <div
          className="tut-welcome-banner"
          id="tut-welcome-banner"
          role="region"
          aria-label="Invitation au tutoriel interactif"
          hidden
        >
          <span className="tut-welcome-text">
            Premier mandat ? Découvrez l&apos;interface en 7 étapes guidées.
          </span>
          <div className="tut-welcome-actions">
            <button
              type="button"
              className="tut-welcome-btn primary whitespace-nowrap shrink-0"
              id="tut-welcome-start"
            >
              ▶ Visite guidée
            </button>
            <button
              type="button"
              className="tut-welcome-btn whitespace-nowrap shrink-0"
              id="tut-welcome-manual"
            >
              Manuel
            </button>
            <button
              type="button"
              className="tut-welcome-dismiss"
              id="tut-welcome-dismiss"
              aria-label="Masquer l'invitation au tutoriel"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Moteur cartographique Canvas 2D avec véhicules 3D extrudés */}
        <canvas id="c" />
        {/* Calque WebGL Three.js procédural low-poly chargé à la demande dès l'approche du zoom 3D */}
        {infra3dMounted ? (
          <Suspense fallback={null}>
            <Infrastructure3DOverlay enabled={infra3dEnabled} />
          </Suspense>
        ) : null}

        <div
          className="a11y-audio-cue-banner"
          id="a11y-audio-cue-banner"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />

        <div className="atlas-loading-pill" id="atlas-loading-pill" role="status" aria-live="polite">
          <span className="atlas-spinner" aria-hidden="true" />
          <span>Chargement de l&apos;Atlas HD (Natural Earth)…</span>
        </div>

        <div className="map-tooltip" id="map-tooltip" />

        <div className="war-cmd-popover" id="war-cmd-popover" role="dialog" aria-label="Commandement du front" />

        <div className="map-minimap-wrap" id="map-minimap-wrap" aria-label="Radar mondial tactique">
          <div className="map-minimap-head">
            <div className="map-minimap-head-left">
              <span className="map-minimap-title">📡 Radar</span>
              <button
                type="button"
                className="map-minimap-alert tabular"
                id="btn-minimap-alert"
                title="Centrer sur la zone chaude prioritaire (encerclement ou front actif)"
                style={{ display: 'none' }}
              >
                ⚔️ 0
              </button>
            </div>
            <div className="map-minimap-ctrls">
              <div className="map-minimap-modes" role="group" aria-label="Filtre du radar mondial">
                <button
                  type="button"
                  className="map-minimap-mode-btn active"
                  data-radar-mode="geo"
                  title="Vue Géopolitique (Empire, Alliés, Guerres)"
                >
                  🌐
                </button>
                <button
                  type="button"
                  className="map-minimap-mode-btn"
                  data-radar-mode="fronts"
                  title="Vue Fronts & Zones d'Encerclement"
                >
                  ⚔️
                </button>
                <button
                  type="button"
                  className="map-minimap-mode-btn"
                  data-radar-mode="straits"
                  title="Vue Détroits & Blocus"
                >
                  ⚓
                </button>
              </div>
              <button
                type="button"
                className="map-minimap-toggle"
                id="btn-minimap-size"
                title="Agrandir / Réduire la taille du radar"
                aria-pressed="false"
              >
                ⤢
              </button>
              <button
                type="button"
                className="map-minimap-toggle"
                id="btn-minimap-toggle"
                title="Masquer / Afficher le radar (touche M)"
                aria-expanded="true"
              >
                −
              </button>
            </div>
          </div>
          <canvas className="map-minimap-canvas" id="map-minimap" width={216} height={108} />
          <div className="map-minimap-foot tabular" id="map-minimap-foot">
            Clic/glisser : caméra · Double-clic : monde
          </div>
        </div>

        <div className="map-legend-overlay" id="map-legend-overlay">
          <span>🚢 Mer</span>
          <span>✈️ Air</span>
          <span>🚂 Rail</span>
          <span>⚓ Détroit</span>
          <span>⚔️ Front 3 Sect.</span>
          <span>↪️ Encerclement</span>
        </div>

        <button
          type="button"
          className="map-fps-pill tabular"
          id="map-fps-pill"
          title="Cliquer pour ouvrir le Moniteur FPS Live & Qualité Auto"
        >
          <span className="fps-dot" />
          <span id="map-fps-text">60 FPS · AUTO</span>
        </button>

        <div
          className="fps-live-popover"
          id="fps-live-popover"
          role="dialog"
          aria-label="Moniteur FPS en direct et qualité graphique automatique"
        >
          <div className="fps-pop-head">
            <div className="flex items-center gap-1.5 min-w-0">
              <strong className="text-[12.5px]">📊 Moniteur FPS Live</strong>
              <span className="fps-net-pill tabular" id="fps-pop-net-pill">
                🟢 En ligne · 60 Hz
              </span>
            </div>
            <button
              type="button"
              className="btn-close py-0.5! px-2! text-[11px]! min-h-[24px]!"
              id="btn-close-fps-pop"
            >
              ✕
            </button>
          </div>
          <div className="fps-spark-wrap">
            <canvas className="fps-spark-canvas" id="fps-live-sparkline" width={290} height={56} />
          </div>
          <div className="fps-kpi-grid">
            <div className="fps-kpi-box">
              <small>FPS en direct</small>
              <strong className="tabular" id="fps-kpi-now">
                60 FPS
              </strong>
            </div>
            <div className="fps-kpi-box">
              <small>Moyenne / 1% Low</small>
              <strong className="tabular" id="fps-kpi-avg">
                60 / 55
              </strong>
            </div>
            <div className="fps-kpi-box">
              <small>Latence image</small>
              <strong className="tabular" id="fps-kpi-ms">
                4.0 ms
              </strong>
            </div>
            <div className="fps-kpi-box">
              <small>Qualité active</small>
              <strong className="tabular" id="fps-kpi-tier">
                Équilibré · Auto
              </strong>
            </div>
          </div>
          <div id="fps-auto-status-line" className="text-[11px] text-blue-300 leading-snug">
            🤖 Adaptation automatique active : ajuste la qualité en temps réel selon vos FPS.
          </div>
          <div className="fps-auto-log" id="fps-auto-log">
            <span>En attente des premières mesures FPS…</span>
          </div>
          <div className="fps-pop-actions">
            <button type="button" className="btn-hud primary" id="btn-fps-calibrate">
              ⚡ Calibrer (3s)
            </button>
            <button type="button" className="btn-hud" id="btn-fps-toggle-auto">
              🤖 Auto : ON
            </button>
            <button type="button" className="btn-hud" id="btn-fps-open-settings" aria-label="Paramètres graphiques">
              ⚙️
            </button>
          </div>
        </div>

        <div className="map-zoom-ctrl" aria-label="Contrôle du zoom">
          <button type="button" className="map-zoom-btn" id="btn-zoom-in" title="Zoomer">
            +
          </button>
          <span className="map-zoom-level tabular" id="map-zoom-level" title="Niveau de zoom actuel">
            1.0×
          </span>
          <button type="button" className="map-zoom-btn" id="btn-zoom-out" title="Dézoomer">
            −
          </button>
          <button
            type="button"
            className="map-zoom-btn home"
            id="btn-zoom-home"
            aria-label="Centrer sur votre nation"
            title="Centrer sur votre nation (touche H)"
          >
            <span aria-hidden="true">🎯</span>
          </button>
          <button
            type="button"
            className="map-zoom-btn reset"
            id="btn-zoom-reset"
            title="Recentrer le planisphère"
          >
            <span aria-hidden="true">⟲</span>
            <span className="zoom-reset-lbl"> Recentrer</span>
          </button>
        </div>
      </div>

      <div className="inspector-panel glass pc-expand-empty" id="inspector">
        <div className="inspector-drag-pill" id="inspector-drag-pill" aria-hidden="true" />
        <div className="inspector-head-row">
          <div className="inspector-info" id="inspector-info">
            <span className="text-[13px] text-slate-300/80">
              Cliquez sur l&apos;une des 248 nations et territoires étrangers, l&apos;un des 10 détroits stratégiques (⚓) ou un continent sur l&apos;atlas mondial pour ouvrir la diplomatie, la guerre économique, les services secrets ou une offensive.
            </span>
          </div>
          <button
            type="button"
            className="btn-insp-close"
            id="btn-close-inspector"
            title="Fermer le panneau d'inspection"
          >
            ✕
          </button>
        </div>
        <div className="inspector-controls-wrap" id="inspector-controls-wrap" style={{ display: 'none' }}>
          <div className="insp-tabs" id="inspector-tabs">
            <button type="button" className="insp-tab-btn active" data-insp-tab="diplo">
              🤝 Diplomatie &amp; Guerre
            </button>
            <button type="button" className="insp-tab-btn" data-insp-tab="econ">
              💸 Commerce &amp; Douanes
            </button>
            <button type="button" className="insp-tab-btn" data-insp-tab="spy">
              🕵️ Services Secrets
            </button>
            <button type="button" className="insp-tab-btn" data-insp-tab="military">
              🎖️ Pertes &amp; Historique
            </button>
          </div>
          <div className="inspector-actions" id="inspector-actions" />
        </div>
      </div>
    </section>
  );
});
