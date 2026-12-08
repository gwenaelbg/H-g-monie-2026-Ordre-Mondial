import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { transformSync } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const VIRTUAL_ENGINE_ID = 'virtual:hegemonie-engine';
const RESOLVED_VIRTUAL_ENGINE_ID = '\0' + VIRTUAL_ENGINE_ID;

const ORDERED_ENGINE_MODULES = [
  { id: '01-audio-fx', file: 'audio/01-audio-fx.js', label: 'Audio & FX', domain: 'Synthèse WebAudio & effets tactiles' },
  { id: '02-country-ideology-sounds', file: 'audio/02-country-ideology-sounds.js', label: 'Catalogue Hymnes', domain: '32 puissances, 8 régions culturelles & 9 signatures' },
  { id: '03-ideology-audio-manager', file: 'audio/03-ideology-audio-manager.js', label: 'Moteur Hymnes', domain: 'IdeologyAudioManager, IndexedDB & crossfade 1,5s' },
  { id: '04-geo-world-data', file: 'data/04-geo-world-data.js', label: 'Atlas & 249 Nations', domain: 'Projection Equal Earth, TopoJSON HD & données 2026' },
  { id: '05-ideologies-flags', file: 'data/05-ideologies-flags.js', label: 'Idéologies & Drapeaux', domain: '9 régimes, 25 formables & drapeaux procéduraux' },
  { id: '06-narrative-decks', file: 'data/06-narrative-decks.js', label: 'Cartes, Crises & Anti-Cheat', domain: 'Décisions enrichies, doctrines & checksum FNV-64' },
  { id: '07-blocs-market-space', file: 'simulation/07-blocs-market-space.js', label: 'Blocs, Marché, R&D & Espace', domain: 'Article 5, commodités, arbre R&D & fusée 3D' },
  { id: '08-challenges-focus-saves', file: 'simulation/08-challenges-focus-saves.js', label: 'Entreprises, Cap & Sauvegardes', domain: 'Bourse/Luxe, missions, Panthéon & schéma v8' },
  { id: '09-simulation-turn', file: 'simulation/09-simulation-turn.js', label: 'Simulation, Révolutions & 248 IA', domain: 'Boucle mensuelle, guerre civile réaliste & synchro stricte' },
  { id: '10-war-strategy-engine', file: 'simulation/10-war-strategy-engine.js', label: 'Guerre Stratégique Interarmées', domain: '3 secteurs, armes combinées, encerclement, météo & QG' },
  { id: '11-war-diplomacy-modals', file: 'ui/11-war-diplomacy-modals.js', label: 'Guerre, ONU & Nation', domain: 'Conférences 100-VP, alliés, 5 Conseils & Bilan' },
  { id: '12-maritime-canvas-engine', file: 'map/12-maritime-canvas-engine.js', label: 'Canvas 2D, Rail & Logistique', domain: 'Routage mer/air/rail terrestre, hubs dynamiques & Auto-FPS' },
  { id: '13-defcon-strategic', file: 'simulation/13-defcon-strategic.js', label: 'DEFCON, Nucléaire & Espionnage', domain: 'Course à l’armement, triade, sabotage industriel & MAD' },
  { id: '14-controls-bootstrap', file: 'bootstrap/14-controls-bootstrap.js', label: 'Contrôles, Session & Boot', domain: 'Reprise auto, raccourcis, mobile & passerelle React' },
];

export default defineConfig(({ command }) => {
  const isBuild = command === 'build';
  const modulesDir = path.resolve(import.meta.dirname, 'src/game/runtime/modules');

  return {
    plugins: [
      // Compiles all 12 runtime modules into one native ES module chunk
      // (eliminates new Function() double-parsing, enables V8 bytecode caching
      // and full identifier minification across the entire engine scope).
      {
        name: 'hegemonie-compiled-engine',
        resolveId(id: string) {
          if (id === VIRTUAL_ENGINE_ID) return RESOLVED_VIRTUAL_ENGINE_ID;
          return null;
        },
        load(id: string) {
          if (id !== RESOLVED_VIRTUAL_ENGINE_ID) return null;
          const manifest: Array<{ id: string; label: string; domain: string; bytes: number }> = [];
          const sources: string[] = [];
          for (const mod of ORDERED_ENGINE_MODULES) {
            const fullPath = path.join(modulesDir, mod.file);
            this.addWatchFile(fullPath);
            const raw = fs.readFileSync(fullPath, 'utf8');
            manifest.push({
              id: mod.id,
              label: mod.label,
              domain: mod.domain,
              bytes: Buffer.byteLength(raw, 'utf8'),
            });
            sources.push(raw);
          }

          const combinedSource = [
            `export const ENGINE_MODULES_MANIFEST = ${JSON.stringify(manifest)};`,
            'export function runHegemonieEngine(__BRIDGE__) {',
            '"use strict";',
            ...sources,
            '}',
          ].join('\n');

          if (!isBuild) {
            return { code: combinedSource, map: { mappings: '' } };
          }

          const transformed = transformSync(combinedSource, {
            loader: 'js',
            minify: true,
            legalComments: 'none',
            target: 'es2020',
          });
          return { code: transformed.code, map: { mappings: '' } };
        },
      },
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: '/',
          name: 'Hégémonie 2026 : Ordre Mondial',
          short_name: 'Hégémonie',
          description:
            "Jeu de grande stratégie planétaire autonome : dirigez l'une des 249 nations sur un atlas mondial haute définition face à 248 IA autonomes.",
          theme_color: '#070A14',
          background_color: '#070A14',
          display: 'standalone',
          orientation: 'any',
          start_url: '/',
          scope: '/',
          lang: 'fr',
          categories: ['games', 'strategy'],
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          skipWaiting: true,
          clientsClaim: true,
          maximumFileSizeToCacheInBytes: 32 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2,json,wasm}'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/robots\.txt$/],
          runtimeCaching: [
            {
              urlPattern: /\/atlas\/countries-(?:50m|110m)\.json$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'hegemonie-atlas-topojson-v1',
                expiration: {
                  maxEntries: 8,
                  maxAgeSeconds: 60 * 60 * 24 * 90,
                },
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'google-fonts-stylesheets',
                expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 60 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-webfonts',
                expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 * 365 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 1800,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id === RESOLVED_VIRTUAL_ENGINE_ID) {
              return 'engine-core';
            }
            if (id.includes('node_modules/three')) {
              return 'vendor-three';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules/topojson-client')) {
              return 'vendor-geo';
            }
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
    },
  };
});
