# Architecture du projet — Hégémonie 2026 : Ordre Mondial

Ce guide recense l'organisation complète du code afin de retrouver immédiatement chaque écran, système 3D ou module de simulation.

## 1. Interface React (`src/components/`)

| Dossier | Fichier | Rôle |
| --- | --- | --- |
| `menu/` | `StartAndMenuOverlay.tsx` | Menu principal, sélection des 249 nations (globe 3D désactivé sur mobile `≤ 850px`) |
| `menu/` | `MenuEarthGlobe3D.tsx`, `menuGlobeExtras.ts` | Terre 3D temps réel desktop (solaire 24h, villes, nuages, satellites, pause auto hors menu) |
| `menu/` | `PWAInstallButton.tsx` | Bouton d'installation PWA / hors ligne |
| `auth/` | `DeveloperAuthContext.tsx`, `DeveloperExportControls.tsx` | Auth Google Firebase différée (post-paint) & export `.zip` réservé développeur |
| `hud/` | `TopCommandBar.tsx` | Barre supérieure (nation, jauges, date, raccourcis) |
| `hud/` | `AtlasViewport.tsx` | Conteneur carte 2D Equal Earth + montage lazy du calque 3D dès zoom `≥ 1,9×` |
| `hud/` | `TacticalSidebar.tsx` | Panneau latéral droit (cartes de décision, alertes, mobile dock) |
| `hud/` | `HudMacroDashboard.tsx` | Tableau de bord macroéconomique détaillé (lazy) |
| `hud/` | `PerfOverlay.tsx` | Moniteur FPS / temps de frame discret |
| `modals/` | `GameModalsHost.tsx` | Modale « État de la Nation », diplomatie, guerre, ONU, tutoriel |
| `modals/` | `ResearchDevPanel.tsx` | Arbre R&D (30 technologies) |
| `modals/` | `SettingsModal.tsx` | Paramètres graphiques, audio, accessibilité et stockage (lazy) |
| `modals/` | `LocalVaultModal.tsx` | Coffre de sauvegardes locales, export/import JSON et manifeste moteur (lazy) |
| `three/` | `SpaceRocketLaunch3D.tsx` | Cinématique 3D de lancement spatial orbital (lazy) |
| `three/` | `Infrastructure3DOverlay.tsx` | Superposition 3D des ports/terminaux/aéroports (lazy, pause auto hors jeu/onglet masqué) |

## 2. Services TypeScript & Backend (`src/game/`, `server.ts`)

- `server.ts` : serveur Express 5 (compression Brotli/Gzip avec cache LRU en prod, cache long `/assets` & `/atlas`, API `/api/dev/status` & `/api/dev/export-game` vérifiée via `firebase-admin/auth`)
- `src/firebase.ts` : initialisation Firebase Auth/Firestore (chargée en différé)
- `src/game/engine/` : `engineSettings.ts`, `EngineSettingsContext.tsx`, `AudioEngine.ts`, `PerfMonitor.ts`
- `src/game/persistence/` : `StorageAdapter.ts`, `localSaveRepository.ts`
- `src/game/tech/` : `techTreeData.ts`, `techEngine.ts`
- `src/game/three/` : `Infrastructure3DLayer.ts`, `InfrastructureGeometryFactory.ts`, `infrastructureTypes.ts`, `franceTestInfraData.ts`
- `src/game/extensions/` : `registry.ts`
- `src/game/runtime/engineLoader.ts` : passerelle React ↔ moteur virtuel `virtual:hegemonie-engine`

## 3. Moteur de simulation & carte (`src/game/runtime/modules/`)

Les 14 modules sont compilés par `vite.config.ts` dans l'ordre strict `01` → `14` :

| Ordre | Chemin | Domaine |
| --- | --- | --- |
| `01` | `audio/01-audio-fx.js` | Synthèse WebAudio et effets sonores tactiles |
| `02` | `audio/02-country-ideology-sounds.js` | Catalogue d'hymnes (32 puissances, 8 régions, 9 idéologies) |
| `03` | `audio/03-ideology-audio-manager.js` | Lecteur d'hymnes, cache IndexedDB et crossfade |
| `04` | `data/04-geo-world-data.js` | Projection Equal Earth, TopoJSON HD, continents et 249 nations |
| `05` | `data/05-ideologies-flags.js` | 9 régimes, 25 nations formables et drapeaux procéduraux |
| `06` | `data/06-narrative-decks.js` | Cartes de décision, crises mondiales, préréglages carte & état initial |
| `07` | `simulation/07-blocs-market-space.js` | Blocs militaires, marché mondial, R&D, espace & `restorePristineCountryDefs` |
| `08` | `simulation/08-challenges-focus-saves.js` | Entreprises, missions, Panthéon & sauvegardes locales v8/v9 |
| `09` | `simulation/09-simulation-turn.js` | Boucle mensuelle, 248 IA, révolutions, `resetToStartScreen` & HUD |
| `10` | `simulation/10-war-strategy-engine.js` | Moteur de guerre interarmées (3 secteurs, encerclement, météo, QG) |
| `11` | `ui/11-war-diplomacy-modals.js` | Modales Nation (catégories repliables + mobile), ONU, guerre & diplomatie |
| `12` | `map/12-maritime-canvas-engine.js` | Moteur Canvas 2D HD, LOD continents/Top 5/pays (2×), routes maritimes/rail |
| `13` | `simulation/13-defcon-strategic.js` | DEFCON, dissuasion nucléaire, espionnage et sabotage |
| `14` | `bootstrap/14-controls-bootstrap.js` | Raccourcis clavier/souris/tactile, session & initialisation globale |
