Hégémonie 2026 — Arborescence Audio Dynamique (Hymnes & Thèmes Idéologiques)
=============================================================================

Placez vos fichiers audio (.mp3, .ogg ou .wav) dans cette arborescence pour
qu'ils soient détectés automatiquement en chargement paresseux (lazy loading) :

1) Thèmes dédiés par Pays × Idéologie (Priorité 2 — après les sons importés par le joueur)
   /public/assets/audio/anthems/{ISO}_{ideology}.mp3

   Exemples :
   - FR_centre.mp3          (République Française · Centre)
   - FR_monarchie.mp3       (Royaume de France · Monarchie)
   - FR_communiste.mp3      (Commune Populaire de France · Communiste)
   - FR_souverainiste.mp3   (Nation Française · Souverainiste)
   - FR_anarchiste.mp3      (Fédération Libre de France · Anarchiste)
   - DE_droite.mp3          (République Fédérale d'Allemagne · Droite)
   - US_souverainiste.mp3   (États-Unis d'Amérique · Souverainiste)
   - MA_centre.mp3          (Royaume du Maroc · Centre)
   - RU_communiste.mp3      (Union Soviétique · Communiste)
   - CN_monarchie.mp3       (Empire du Milieu · Monarchie)

   Codes d'idéologie reconnus (9 régimes) :
   extreme_gauche | gauche | centre | droite | souverainiste |
   monarchie | fasciste | communiste | anarchiste

2) Thèmes par Région Culturelle × Idéologie (Priorité 3a — fallback régional)
   /public/assets/audio/regions/{region}_{ideology}.mp3

   Régions culturelles (8 zones couvrant les 249 pays) :
   europe | mena | east_asia | latin_america | sub_saharan_africa |
   anglo | post_soviet | oceania

3) Fallback Synthèse Web Audio API (Priorité 3b — actif immédiatement hors ligne)
   Si aucun fichier MP3 n'est présent, IdeologyAudioManager génère en temps réel
   un hymne et un jingle de transition propres au régime et à la région culturelle.

Vous pouvez aussi importer vos propres fichiers .mp3/.wav/.ogg directement en jeu
via « Paramètres → Studio Hymnes » ou « Nation → Idéologie → Atelier Hymnes »
(stockage local IndexedDB sans alourdir vos sauvegardes).
