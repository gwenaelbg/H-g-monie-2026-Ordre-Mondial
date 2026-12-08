// Module : 03-ideology-audio-manager.js
// Domaine : Lecteur d'hymnes WebAudio, préférences persistantes, bannière de transition et synchro HUD

const IdeologyAudioManager = (() => {
  const PREFS_KEY = 'hegemonie2026_ideology_audio_prefs_v1';
  const DEFAULT_PREFS = {
    musicVol: 0.72,
    stingerVol: 0.78,
    playMode: 'transitions', // 'off' | 'transitions' | 'continuous'
    ambientBedEnabled: true,
    aiAutoPreview: false,
    aiPreviewSec: 6
  };

  let prefs = { ...DEFAULT_PREFS };
  let globalMuted = false;
  let audioCtx = null;
  let masterGain = null;
  let activeTimer = null;
  let activeNodes = [];
  let bannerTimeout = null;
  let currentTrack = null; // { countryId, ideology, title, sub, startedAt }
  let customMeta = Object.create(null);

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          prefs = {
            ...DEFAULT_PREFS,
            musicVol: Number.isFinite(Number(parsed.musicVol)) ? Math.max(0, Math.min(1, Number(parsed.musicVol))) : DEFAULT_PREFS.musicVol,
            stingerVol: Number.isFinite(Number(parsed.stingerVol)) ? Math.max(0, Math.min(1, Number(parsed.stingerVol))) : DEFAULT_PREFS.stingerVol,
            playMode: ['off', 'transitions', 'continuous'].includes(parsed.playMode) ? parsed.playMode : DEFAULT_PREFS.playMode,
            ambientBedEnabled: parsed.ambientBedEnabled !== false,
            aiAutoPreview: Boolean(parsed.aiAutoPreview),
            aiPreviewSec: Math.max(2, Math.min(15, Number(parsed.aiPreviewSec) || DEFAULT_PREFS.aiPreviewSec))
          };
        }
      }
    } catch (_) {}
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_) {}
  }

  loadPrefs();

  function ensureAudioCtx() {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = globalMuted ? 0 : prefs.musicVol * 0.28;
        masterGain.connect(audioCtx.destination);
      } catch (_) {
        audioCtx = null;
        return null;
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (_) {}
    }
    return audioCtx;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function resolveProfile(countryId, ideology) {
    const ideo = ideology || 'centre';
    let regKey = 'europe';
    if (typeof CULTURAL_REGION_SETS !== 'undefined' && countryId) {
      for (const rk of Object.keys(CULTURAL_REGION_SETS)) {
        const set = CULTURAL_REGION_SETS[rk];
        if (set && ((typeof set.has === 'function' && set.has(countryId)) || (Array.isArray(set) && set.includes(countryId)))) {
          regKey = rk;
          break;
        }
      }
    }
    const profile = (typeof CULTURAL_REGION_AUDIO_PROFILES !== 'undefined' && CULTURAL_REGION_AUDIO_PROFILES[regKey])
      || {
        id: 'europe',
        label: 'Europe',
        majorScale: [0, 2, 4, 5, 7, 9, 11, 12],
        minorScale: [0, 2, 3, 5, 7, 8, 11, 12],
        baseMidi: 60,
        leadWave: 'triangle',
        padWave: 'sine',
        brightness: 1650
      };
    const isMinor = ['fasciste', 'communiste', 'anarchiste', 'extreme_gauche', 'souverainiste'].includes(ideo);
    const scale = isMinor ? profile.minorScale : profile.majorScale;
    const tempoMs = ideo === 'fasciste' || ideo === 'communiste' ? 320 : ideo === 'monarchie' ? 420 : 370;
    return { profile, scale, tempoMs, isMinor, ideo };
  }

  function clearActiveAudio(fadeSec = 0.25) {
    if (activeTimer) {
      clearTimeout(activeTimer);
      activeTimer = null;
    }
    const now = audioCtx ? audioCtx.currentTime : 0;
    const nodes = activeNodes.splice(0, activeNodes.length);
    for (let i = 0; i < nodes.length; i++) {
      const item = nodes[i];
      try {
        if (item.gain && audioCtx) {
          item.gain.gain.cancelScheduledValues(now);
          item.gain.gain.setValueAtTime(Math.max(0.0001, item.gain.gain.value), now);
          item.gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeSec));
        }
        if (item.osc && audioCtx) {
          item.osc.stop(now + Math.max(0.06, fadeSec) + 0.02);
        }
      } catch (_) {}
    }
  }

  function playSynthPhrase(countryId, ideology, durationSec = 5.5, volMult = 1) {
    if (globalMuted || prefs.playMode === 'off' || prefs.musicVol <= 0.001) return;
    const ctx = ensureAudioCtx();
    if (!ctx || !masterGain) return;

    clearActiveAudio(0.18);
    const { profile, scale, tempoMs } = resolveProfile(countryId, ideology);
    const pattern = [0, 2, 4, 3, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 0];
    const stepSec = tempoMs / 1000;
    const maxSteps = Math.max(4, Math.min(pattern.length, Math.floor(durationSec / stepSec)));
    const startT = ctx.currentTime + 0.02;
    const targetGain = Math.max(0.001, prefs.musicVol * 0.16 * volMult);

    for (let i = 0; i < maxSteps; i++) {
      const deg = pattern[i % pattern.length];
      const semi = scale[deg % scale.length];
      const freq = midiToFreq((profile.baseMidi || 60) + semi);
      const t0 = startT + i * stepSec;
      const t1 = t0 + stepSec * 0.92;
      try {
        const osc = ctx.createOscillator();
        const filt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = profile.leadWave || 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(profile.brightness || 1600, t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(targetGain, t0 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, t1);
        osc.connect(filt);
        filt.connect(g);
        g.connect(masterGain);
        osc.start(t0);
        osc.stop(t1 + 0.03);
        activeNodes.push({ osc, gain: g });
      } catch (_) {}
    }

    activeTimer = setTimeout(() => {
      activeTimer = null;
      currentTrack = null;
      syncNowPlayingUI();
    }, Math.round((maxSteps * stepSec + 0.25) * 1000));
  }

  function getCountryNameSafe(countryId) {
    try {
      if (typeof getNationDisplayName === 'function' && countryId) return getNationDisplayName(countryId);
      if (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP[countryId]) return COUNTRIES_MAP[countryId].name;
    } catch (_) {}
    return countryId || 'Nation';
  }

  function getIdeologyLabelSafe(ideology) {
    try {
      if (typeof IDEOLOGY_INFO !== 'undefined' && IDEOLOGY_INFO[ideology]) {
        return IDEOLOGY_INFO[ideology].short || IDEOLOGY_INFO[ideology].label;
      }
    } catch (_) {}
    return ideology || 'Régime';
  }

  function syncNowPlayingUI() {
    if (typeof document === 'undefined') return;
    const bar = document.getElementById('anthem-now-playing-bar');
    if (!bar) return;
    if (!currentTrack) {
      bar.classList.remove('visible', 'playing');
      bar.setAttribute('aria-hidden', 'true');
      return;
    }
    bar.classList.add('visible', 'playing');
    bar.setAttribute('aria-hidden', 'false');
    const titleEl = document.getElementById('anp-title');
    const subEl = document.getElementById('anp-sub');
    const flagCv = document.getElementById('anp-flag');
    if (titleEl) titleEl.textContent = currentTrack.title || 'Hymne national';
    if (subEl) subEl.textContent = currentTrack.sub || 'Synthèse WebAudio';
    if (flagCv && typeof paintFlagToCanvas === 'function') {
      paintFlagToCanvas(flagCv, currentTrack.countryId, currentTrack.ideology);
    }
  }

  function hideRegimeChangeBanner() {
    if (bannerTimeout) {
      clearTimeout(bannerTimeout);
      bannerTimeout = null;
    }
    if (typeof document === 'undefined') return;
    const banner = document.getElementById('regime-anthem-banner');
    if (banner) {
      banner.classList.remove('visible');
      banner.setAttribute('aria-hidden', 'true');
    }
  }

  function showRegimeChangeBanner(countryId, newRegime, reason) {
    if (typeof document === 'undefined') return;
    const banner = document.getElementById('regime-anthem-banner');
    if (!banner) return;
    const nameEl = document.getElementById('rab-nation-name');
    const pillEl = document.getElementById('rab-regime-pill');
    const titleEl = document.getElementById('rab-track-title');
    const subEl = document.getElementById('rab-track-sub');
    const flagCv = document.getElementById('rab-flag-canvas');
    const nName = getCountryNameSafe(countryId);
    const regLbl = getIdeologyLabelSafe(newRegime);
    if (nameEl) nameEl.textContent = nName;
    if (pillEl) pillEl.textContent = regLbl;
    if (titleEl) titleEl.textContent = `Hymne · ${nName} (${regLbl})`;
    if (subEl) subEl.textContent = reason || 'Transition de régime';
    if (flagCv && typeof paintFlagToCanvas === 'function') {
      paintFlagToCanvas(flagCv, countryId, newRegime);
    }
    banner.classList.add('visible');
    banner.setAttribute('aria-hidden', 'false');
    if (bannerTimeout) clearTimeout(bannerTimeout);
    bannerTimeout = setTimeout(() => hideRegimeChangeBanner(), 6500);
  }

  function playCountryIdeology(countryId, ideology, opts = {}) {
    const cid = countryId || 'FR';
    const ideo = ideology || 'centre';
    const nName = getCountryNameSafe(cid);
    const regLbl = getIdeologyLabelSafe(ideo);
    const dur = Number(opts.durationSec) || 6;
    currentTrack = {
      countryId: cid,
      ideology: ideo,
      title: `${nName} · ${regLbl}`,
      sub: 'Hymne procédural WebAudio',
      startedAt: Date.now()
    };
    playSynthPhrase(cid, ideo, dur, 1);
    syncNowPlayingUI();
  }

  function stop(fadeSec = 0.25) {
    clearActiveAudio(fadeSec);
    currentTrack = null;
    syncNowPlayingUI();
  }

  function toggleCountryIdeology(countryId, ideology, opts = {}) {
    if (currentTrack && currentTrack.countryId === countryId && currentTrack.ideology === ideology) {
      stop(opts.crossfadeSec || 0.35);
      return false;
    }
    playCountryIdeology(countryId, ideology, opts);
    return true;
  }

  function playTransitionJingle(ideology, countryId) {
    if (globalMuted || prefs.stingerVol <= 0.001) return;
    playSynthPhrase(countryId || 'FR', ideology || 'centre', 2.4, prefs.stingerVol);
  }

  return {
    getState() {
      return {
        current: currentTrack,
        prefs: { ...prefs },
        playing: Boolean(currentTrack),
        muted: globalMuted
      };
    },
    unlockAudioFromGesture() {
      ensureAudioCtx();
    },
    syncGlobalMute(muted) {
      globalMuted = Boolean(muted);
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(globalMuted ? 0 : prefs.musicVol * 0.28, audioCtx.currentTime, 0.05);
      }
      if (globalMuted) stop(0.15);
    },
    setMusicVolume(v) {
      prefs.musicVol = Math.max(0, Math.min(1, Number(v) || 0));
      if (masterGain && audioCtx && !globalMuted) {
        masterGain.gain.setTargetAtTime(prefs.musicVol * 0.28, audioCtx.currentTime, 0.05);
      }
      savePrefs();
    },
    setStingerVolume(v) {
      prefs.stingerVol = Math.max(0, Math.min(1, Number(v) || 0));
      savePrefs();
    },
    setPlayMode(mode) {
      if (['off', 'transitions', 'continuous'].includes(mode)) {
        prefs.playMode = mode;
        if (mode === 'off') stop(0.2);
        savePrefs();
      }
    },
    setAmbientBedEnabled(on) {
      prefs.ambientBedEnabled = Boolean(on);
      savePrefs();
    },
    setAiAutoPreview(on) {
      prefs.aiAutoPreview = Boolean(on);
      savePrefs();
    },
    setAiPreviewSec(sec) {
      prefs.aiPreviewSec = Math.max(2, Math.min(15, Number(sec) || 6));
      savePrefs();
    },
    playCountryIdeology,
    toggleCountryIdeology,
    playTransitionJingle,
    stop,
    syncNowPlayingUI,
    hideRegimeChangeBanner,
    syncWithCurrentRegime(opts = {}) {
      if (opts && opts.withJingle && typeof state !== 'undefined' && state && state.playerId) {
        playTransitionJingle(state.regime || 'centre', state.playerId);
      }
      syncNowPlayingUI();
    },
    onPlayerRegimeChange(countryId, _prevRegime, newRegime, reason) {
      showRegimeChangeBanner(countryId, newRegime, reason);
      if (prefs.playMode !== 'off') {
        playCountryIdeology(countryId, newRegime, { durationSec: 5.5 });
      }
    },
    onAiRegimeChange(countryId, _oldIdeo, newIdeo) {
      if (prefs.aiAutoPreview && prefs.playMode !== 'off') {
        playCountryIdeology(countryId, newIdeo, { durationSec: prefs.aiPreviewSec || 6 });
      }
    },
    onEnterMenu() {
      stop(0.3);
      hideRegimeChangeBanner();
    },
    onLeaveMenu() {
      syncNowPlayingUI();
    },
    openAnthemStudio(countryId, ideology) {
      const cid = countryId || (typeof state !== 'undefined' && state.playerId) || 'FR';
      const ideo = ideology || (typeof state !== 'undefined' && state.regime) || 'centre';
      toggleCountryIdeology(cid, ideo, { durationSec: 7 });
      if (typeof showToast === 'function') {
        showToast(
          'Studio Hymnes',
          `Écoute : ${getCountryNameSafe(cid)} (${getIdeologyLabelSafe(ideo)})`,
          'info',
          '🎼',
          2600
        );
      }
    },
    getCustomMetaSnapshot() {
      return { ...customMeta };
    },
    mergeSaveMetadata(meta) {
      if (meta && typeof meta === 'object') {
        customMeta = { ...customMeta, ...meta };
      }
    }
  };
})();
