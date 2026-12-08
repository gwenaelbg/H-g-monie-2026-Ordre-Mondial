// Module : 01-audio-fx.js
// Domaine : Audio procédural WebAudio, effets tactiles/visuels & utilitaires

const AUDIO_STORAGE_KEY = 'hegemonie2026_audio_v1';
const FX = {
enabled: true,
hapticsEnabled: true,
lastPtrX: Math.round((window.innerWidth || 900) * 0.5),
lastPtrY: Math.round((window.innerHeight || 600) * 0.5),
_shakeTimer: null,
_flashTimer: null,
_lastVibTs: 0,
_lastSparkTs: 0,
_shellEl: null,
_flashEl: null,
_rootEl: null,
_touchCapableCache: null,
_isTouchCapable() {
if (this._touchCapableCache !== null) return this._touchCapableCache;
try {
const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
const touchPts = typeof navigator !== 'undefined' && Number(navigator.maxTouchPoints || 0) > 0;
this._touchCapableCache = Boolean(coarse || touchPts);
} catch (_) {
this._touchCapableCache = false;
}
return this._touchCapableCache;
},
canAnimate() {
return this.enabled && !document.body.classList.contains('gfx-reduced-motion');
},
vibrate(pattern) {
if (!this.hapticsEnabled) return;
if (document.body && (document.body.classList.contains('fx-no-haptics') || document.body.classList.contains('gfx-reduced-motion'))) return;
if (!this._isTouchCapable()) return;
const now = performance.now();
if (now - this._lastVibTs < 35) return;
this._lastVibTs = now;
try {
if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
navigator.vibrate(pattern);
}
} catch (_) {}
},
shake(level = 'sm') {
if (!this.canAnimate()) return;
const shell = this._shellEl || (this._shellEl = document.querySelector('.app-shell'));
if (!shell) return;
const cls = level === 'lg' ? 'fx-shake-lg' : level === 'md' ? 'fx-shake-md' : 'fx-shake-sm';
shell.classList.remove('fx-shake-sm', 'fx-shake-md', 'fx-shake-lg');
void shell.offsetWidth;
shell.classList.add(cls);
if (this._shakeTimer) clearTimeout(this._shakeTimer);
this._shakeTimer = setTimeout(() => {
shell.classList.remove('fx-shake-sm', 'fx-shake-md', 'fx-shake-lg');
}, level === 'lg' ? 540 : level === 'md' ? 360 : 240);
},
flash(colorCss) {
if (!this.canAnimate()) return;
const el = this._flashEl || (this._flashEl = document.getElementById('fx-flash-layer'));
if (!el) return;
el.style.background = `radial-gradient(circle at 50% 50%, transparent 45%, ${colorCss} 100%)`;
el.classList.remove('go');
void el.offsetWidth;
el.classList.add('go');
if (this._flashTimer) clearTimeout(this._flashTimer);
this._flashTimer = setTimeout(() => el.classList.remove('go'), 450);
},
ripple(x, y, color = 'rgba(100,210,255,0.85)') {
if (!this.canAnimate()) return;
const root = this._rootEl || (this._rootEl = document.getElementById('fx-overlay-root'));
if (!root || root.childElementCount > 28) return;
const d = document.createElement('div');
d.className = 'fx-ripple';
d.style.left = `${Math.round(x)}px`;
d.style.top = `${Math.round(y)}px`;
d.style.borderColor = color;
root.appendChild(d);
setTimeout(() => d.remove(), 440);
},
sparks(color = '#64D2FF', count = 7, x = null, y = null) {
if (!this.canAnimate()) return;
const now = performance.now();
if (now - this._lastSparkTs < 70) return;
this._lastSparkTs = now;
const root = this._rootEl || (this._rootEl = document.getElementById('fx-overlay-root'));
if (!root || root.childElementCount > 36) return;
const ox = x !== null ? x : this.lastPtrX;
const oy = y !== null ? y : this.lastPtrY;
const n = Math.min(12, Math.max(4, count));
const frag = document.createDocumentFragment();
const nodes = [];
for (let i = 0; i < n; i++) {
const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.45;
const dist = 26 + Math.random() * 44;
const dx = Math.round(Math.cos(ang) * dist);
const dy = Math.round(Math.sin(ang) * dist + 10);
const p = document.createElement('div');
p.className = 'fx-spark';
p.style.left = `${Math.round(ox)}px`;
p.style.top = `${Math.round(oy)}px`;
p.style.color = color;
p.style.background = color;
p.style.setProperty('--dx', `${dx}px`);
p.style.setProperty('--dy', `${dy}px`);
frag.appendChild(p);
nodes.push(p);
}
root.appendChild(frag);
setTimeout(() => { for (let i = 0; i < nodes.length; i++) nodes[i].remove(); }, 540);
},
trigger(kind) {
if (!this.enabled && !this.hapticsEnabled) return;
if (kind === 'tap') {
this.vibrate(6);
} else if (kind === 'card') {
this.vibrate([12, 20, 14]);
this.sparks('#64D2FF', 5);
} else if (kind === 'good') {
this.vibrate([14, 24, 20]);
this.sparks('#30D158', 8);
} else if (kind === 'trade') {
this.vibrate([12, 18, 18]);
this.sparks('#FACC15', 8);
} else if (kind === 'diplomacy') {
this.vibrate([12, 24, 16]);
this.sparks('#64D2FF', 7);
} else if (kind === 'cyber') {
this.vibrate([12, 16, 12, 16, 26]);
this.shake('sm');
this.flash('rgba(56, 189, 248, 0.34)');
this.sparks('#38BDF8', 10);
} else if (kind === 'bad') {
this.vibrate([32, 22, 40]);
this.shake('sm');
this.flash('rgba(255, 69, 58, 0.28)');
this.sparks('#FF6961', 7);
} else if (kind === 'war') {
this.vibrate([45, 28, 60, 28, 45]);
this.shake('md');
this.flash('rgba(255, 69, 58, 0.42)');
this.sparks('#FF453A', 11);
} else if (kind === 'revolution') {
this.vibrate([40, 26, 55, 26, 40]);
this.shake('md');
this.flash('rgba(255, 159, 10, 0.36)');
this.sparks('#FF9F0A', 10);
} else if (kind === 'nuke') {
this.vibrate([110, 45, 160, 50, 95]);
this.shake('lg');
this.flash('rgba(255, 140, 0, 0.65)');
this.sparks('#FDE047', 12);
} else if (kind === 'victory') {
this.vibrate([20, 26, 20, 26, 55]);
this.flash('rgba(48, 209, 88, 0.32)');
this.sparks('#FDE047', 12);
} else if (kind === 'defeat') {
this.vibrate([65, 35, 90]);
this.shake('md');
this.flash('rgba(255, 69, 58, 0.45)');
} else if (kind === 'election') {
this.vibrate([16, 24, 24]);
this.sparks('#60A5FA', 9);
} else if (kind === 'encircle') {
this.vibrate([22, 18, 38]);
this.shake('sm');
this.flash('rgba(250, 204, 21, 0.34)');
this.sparks('#FACC15', 11);
} else if (kind === 'homeland') {
this.vibrate([48, 28, 65, 28, 55]);
this.shake('md');
this.flash('rgba(244, 63, 94, 0.44)');
this.sparks('#FB7185', 10);
}
}
};
window.addEventListener('pointerdown', evt => {
FX.lastPtrX = evt.clientX;
FX.lastPtrY = evt.clientY;
SFX.ensureAmbientUnlocked();
const btn = evt.target && evt.target.closest ? evt.target.closest('button, .opt-card, .choice-btn, .gauge-item, .fiscal-opt, .chal-card, .modal-tab, .diplo-tab-btn') : null;
if (btn && !btn.disabled) {
const isDanger = btn.classList.contains('war') || btn.classList.contains('danger') || btn.classList.contains('nuke');
const isGood = btn.classList.contains('primary') || btn.classList.contains('btn-launch');
const isTab = btn.classList.contains('modal-tab') || btn.classList.contains('diplo-tab-btn') || btn.getAttribute('role') === 'tab';
const isToggle = btn.hasAttribute('aria-pressed') || btn.classList.contains('gfx-toggle-row');
const variant = isDanger ? 'danger' : isTab ? 'tab' : isToggle ? 'toggle' : isGood ? 'primary' : 'default';
// Déclenche le son UI contextuel (dédupliqué avec SFX.click() éventuel dans le handler onclick)
SFX.uiClick(variant);
}
if (!FX.enabled) return;
if (evt.target && evt.target.id === 'c') {
FX.ripple(evt.clientX, evt.clientY, 'rgba(100,210,255,0.68)');
return;
}
if (!btn || btn.disabled) return;
const isDanger = btn.classList.contains('war') || btn.classList.contains('danger') || btn.classList.contains('nuke');
const isGood = btn.classList.contains('primary') || btn.classList.contains('btn-launch');
FX.ripple(evt.clientX, evt.clientY, isDanger ? 'rgba(255,69,58,0.85)' : isGood ? 'rgba(100,210,255,0.92)' : 'rgba(255,255,255,0.55)');
if (FX.canAnimate()) {
btn.classList.add('fx-spring-hit');
setTimeout(() => btn.classList.remove('fx-spring-hit'), 110);
}
}, { passive: true });
let _lastHoverBtn = null;
window.addEventListener('pointerover', evt => {
if (evt.pointerType === 'touch') return;
const btn = evt.target && evt.target.closest ? evt.target.closest('button:not(:disabled), .choice-btn, .opt-card, .modal-tab, .diplo-tab-btn') : null;
if (!btn || btn === _lastHoverBtn) return;
_lastHoverBtn = btn;
SFX.uiHover();
}, { passive: true });
const SFX = {
ctx: null,
muted: false,
sfxVol: 0.85,
ambientVol: 0.55,
dynamicVolume: true,
_ambMode: 'peace',
_ambNodes: null,
_ambPulseTimer: null,
_ambUnlocked: false,
_masterBus: null,
_reverbBus: null,
_reverbNode: null,
_warmSatCurve: null,
_priorityDuckScale: 1.0,
_priorityDuckTimer: null,
_lastUiClickTs: 0,
_lastHoverTs: 0,
_recentUiHits: [],
loadPrefs() {
try {
const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
if (raw) {
const p = JSON.parse(raw);
if (typeof p.sfxVol === 'number') this.sfxVol = Math.max(0, Math.min(1, p.sfxVol));
if (typeof p.ambientVol === 'number') this.ambientVol = Math.max(0, Math.min(1, p.ambientVol));
if (typeof p.muted === 'boolean') this.muted = p.muted;
if (typeof p.dynamicVolume === 'boolean') this.dynamicVolume = p.dynamicVolume;
}
} catch (_) {}
},
savePrefs() {
try {
localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({
sfxVol: Math.round(this.sfxVol * 100) / 100,
ambientVol: Math.round(this.ambientVol * 100) / 100,
muted: Boolean(this.muted),
dynamicVolume: Boolean(this.dynamicVolume)
}));
} catch (_) {}
},
setDynamicVolume(enabled) {
this.dynamicVolume = Boolean(enabled);
if (!this.dynamicVolume) {
this._priorityDuckScale = 1.0;
if (this._priorityDuckTimer) { clearTimeout(this._priorityDuckTimer); this._priorityDuckTimer = null; }
}
this.savePrefs();
this.applyAmbientParams();
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.applyDynamicDuckToActiveAnthem === 'function') {
IdeologyAudioManager.applyDynamicDuckToActiveAnthem(this.dynamicVolume ? this._priorityDuckScale : 1.0, 0.35);
}
},
getDynamicAmbientMultiplier() {
if (!this.dynamicVolume) return 1.0;
let mult = this._priorityDuckScale;
// Légère atténuation focalisée lorsqu'une modale de décision/paramètres est ouverte
const modalOpen = typeof hasOpenModal !== 'undefined' && Boolean(hasOpenModal);
if (modalOpen) mult *= 0.78;
// Équilibre dynamique selon la tension géopolitique
if (this._ambMode === 'defcon1' || this._ambMode === 'defcon2') mult *= 0.90;
else if (this._ambMode === 'war') mult *= 1.08;
return Math.max(0.14, Math.min(1.15, mult));
},
triggerDynamicDuck(depth = 0.32, holdMs = 1100, releaseSec = 1.0) {
if (!this.dynamicVolume || this.muted) return;
const clampedDepth = Math.max(0.15, Math.min(0.85, Number(depth) || 0.32));
this._priorityDuckScale = Math.min(this._priorityDuckScale, clampedDepth);
this.applyAmbientParams();
if (typeof IdeologyAudioManager !== 'undefined') {
if (typeof IdeologyAudioManager.updateAmbientBedGain === 'function') {
IdeologyAudioManager.updateAmbientBedGain(0.18);
}
if (typeof IdeologyAudioManager.applyDynamicDuckToActiveAnthem === 'function') {
IdeologyAudioManager.applyDynamicDuckToActiveAnthem(this._priorityDuckScale, 0.22);
}
}
if (this._priorityDuckTimer) clearTimeout(this._priorityDuckTimer);
this._priorityDuckTimer = setTimeout(() => {
this._priorityDuckTimer = null;
this._priorityDuckScale = 1.0;
this.applyAmbientParams();
if (typeof IdeologyAudioManager !== 'undefined') {
if (typeof IdeologyAudioManager.updateAmbientBedGain === 'function') {
IdeologyAudioManager.updateAmbientBedGain(Math.max(0.35, releaseSec * 0.55));
}
if (typeof IdeologyAudioManager.applyDynamicDuckToActiveAnthem === 'function') {
IdeologyAudioManager.applyDynamicDuckToActiveAnthem(1.0, Math.max(0.35, releaseSec * 0.55));
}
}
}, Math.max(250, holdMs));
},
_computeDynamicUiScale() {
if (!this.dynamicVolume) return { gain: 1.0, pitch: 1.0 };
const now = performance.now();
this._recentUiHits = this._recentUiHits.filter(t => now - t < 380);
const density = this._recentUiHits.length;
this._recentUiHits.push(now);
const gain = Math.max(0.56, 1.0 - density * 0.11);
const pitch = 1.0 + (((density % 3) - 1) * 0.018);
return { gain, pitch };
},
ensure() {
if (this.muted) return null;
if (!this.ctx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (AC) {
this.ctx = new AC();
try {
const now = this.ctx.currentTime;
const lowWarm = this.ctx.createBiquadFilter();
lowWarm.type = 'lowshelf';
lowWarm.frequency.setValueAtTime(125, now);
lowWarm.gain.setValueAtTime(1.8, now);

const hiSmooth = this.ctx.createBiquadFilter();
hiSmooth.type = 'highshelf';
hiSmooth.frequency.setValueAtTime(5800, now);
hiSmooth.gain.setValueAtTime(-2.6, now);

const comp = this.ctx.createDynamicsCompressor();
comp.threshold.setValueAtTime(-13, now);
comp.knee.setValueAtTime(20, now);
comp.ratio.setValueAtTime(4.2, now);
comp.attack.setValueAtTime(0.006, now);
comp.release.setValueAtTime(0.18, now);

lowWarm.connect(hiSmooth);
hiSmooth.connect(comp);
comp.connect(this.ctx.destination);
this._masterBus = lowWarm;
} catch (_) {
this._masterBus = this.ctx.destination;
}
}
}
if (this.ctx && this.ctx.state === 'suspended' && !document.hidden) {
this.ctx.resume().catch(() => {});
}
return this.ctx;
},
getMasterBus() {
const ctx = this.ensure();
if (!ctx) return null;
return this._masterBus || ctx.destination;
},
getReverbBus() {
const ctx = this.ensure();
if (!ctx) return null;
if (this._reverbBus) return this._reverbBus;
try {
const sr = ctx.sampleRate || 44100;
const dur = 2.35;
const len = Math.floor(sr * dur);
const ir = ctx.createBuffer(2, len, sr);
for (let ch = 0; ch < 2; ch++) {
const data = ir.getChannelData(ch);
let lp = 0;
let lp2 = 0;
const preDelay = Math.floor(sr * (ch === 0 ? 0.014 : 0.019));
for (let i = 0; i < len; i++) {
if (i < preDelay) { data[i] = 0; continue; }
const t = (i - preDelay) / (len - preDelay);
const white = Math.random() * 2 - 1;
// Amortissement progressif des aigus pour une salle orchestrale chaleureuse
const damp = 0.28 + 0.56 * t;
lp = lp + (1 - damp) * (white - lp);
lp2 = lp2 + 0.35 * (lp - lp2);
const env = Math.pow(1 - t, 2.75);
// Premières réflexions discrètes
const early = (i === preDelay + Math.floor(sr * 0.022) || i === preDelay + Math.floor(sr * 0.047)) ? 0.28 : 0;
data[i] = (lp2 * env + early) * 0.62;
}
}
const conv = ctx.createConvolver();
conv.buffer = ir;
const hp = ctx.createBiquadFilter();
hp.type = 'highpass';
hp.frequency.setValueAtTime(140, ctx.currentTime);
const lpOut = ctx.createBiquadFilter();
lpOut.type = 'lowpass';
lpOut.frequency.setValueAtTime(3600, ctx.currentTime);
const wetGain = ctx.createGain();
wetGain.gain.setValueAtTime(0.46, ctx.currentTime);
conv.connect(hp);
hp.connect(lpOut);
lpOut.connect(wetGain);
wetGain.connect(this._masterBus || ctx.destination);
this._reverbNode = conv;
this._reverbBus = conv;
return this._reverbBus;
} catch (_) {
return this._masterBus || ctx.destination;
}
},
getWarmDriveCurve(amount = 2.6) {
if (this._warmSatCurve && this._warmSatCurve._amt === amount) return this._warmSatCurve;
const n = 512;
const curve = new Float32Array(n);
for (let i = 0; i < n; i++) {
const x = (i * 2) / n - 1;
curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
}
curve._amt = amount;
this._warmSatCurve = curve;
return curve;
},
isMenuOrPreGame() {
if (typeof document !== 'undefined' && document.body && document.body.classList && document.body.classList.contains('on-main-menu')) {
return true;
}
if (typeof state !== 'undefined' && state && !state.started) {
return true;
}
return false;
},
ensureAmbientUnlocked() {
this._ambUnlocked = true;
if (this.isMenuOrPreGame()) {
this.applyAmbientParams();
return;
}
if (!this.muted && this.ambientVol > 0.01 && !document.hidden) {
this.startAmbient();
}
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.syncAmbientBed === 'function') {
const cid = (typeof state !== 'undefined' && state && state.playerId) || 'FR';
const ideo = (typeof state !== 'undefined' && state && (state.regime || state.orientation)) || 'centre';
const inWar = Boolean(typeof state !== 'undefined' && state && state.started && Array.isArray(state.wars) && state.wars.some(w => !w.isAIvsAI));
const defcon = (typeof state !== 'undefined' && state && state.defcon) || 5;
IdeologyAudioManager.syncAmbientBed(cid, ideo, inWar, defcon);
}
},
startAmbient() {
if (this.muted || this.ambientVol <= 0.01 || document.hidden || !this._ambUnlocked || this.isMenuOrPreGame()) return;
const ctx = this.ensure();
if (!ctx) return;
if (!this._ambNodes) {
try {
const master = ctx.createGain();
master.gain.setValueAtTime(0.0001, ctx.currentTime);
const filter = ctx.createBiquadFilter();
filter.type = 'lowpass';
filter.frequency.setValueAtTime(220, ctx.currentTime);
filter.Q.setValueAtTime(0.7, ctx.currentTime);
const osc1 = ctx.createOscillator();
const osc2 = ctx.createOscillator();
const lfo = ctx.createOscillator();
const lfoGain = ctx.createGain();
osc1.type = 'sine';
osc2.type = 'triangle';
lfo.type = 'sine';
osc1.frequency.setValueAtTime(65.41, ctx.currentTime);
osc2.frequency.setValueAtTime(98.0, ctx.currentTime);
lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
lfoGain.gain.setValueAtTime(28, ctx.currentTime);
const o2Gain = ctx.createGain();
o2Gain.gain.setValueAtTime(0.24, ctx.currentTime);
lfo.connect(lfoGain);
lfoGain.connect(filter.frequency);
osc1.connect(filter);
osc2.connect(o2Gain);
o2Gain.connect(filter);
filter.connect(master);
master.connect(this._masterBus || ctx.destination);
osc1.start();
osc2.start();
lfo.start();
this._ambNodes = { master, filter, osc1, osc2, lfo, lfoGain };
} catch (_) { return; }
}
this.applyAmbientParams();
if (!this._ambPulseTimer) {
this._ambPulseTimer = setInterval(() => this._tickAmbientPulse(), 2800);
}
},
applyAmbientParams() {
const onMenu = this.isMenuOrPreGame();
if (this._ambNodes && this.ctx) {
const now = this.ctx.currentTime;
const { master, filter, osc1, osc2, lfo } = this._ambNodes;
const hasIdeologyBed = typeof IdeologyAudioManager !== 'undefined'
&& typeof IdeologyAudioManager.isAmbientBedActive === 'function'
&& IdeologyAudioManager.isAmbientBedActive();
// Garde le drone SFX quasi silencieux quand le fond idéologique musical est actif (et totalement coupé au menu)
const tensionBoost = (this._ambMode === 'defcon1' || this._ambMode === 'defcon2') ? 0.014 : 0.0001;
const activeGain = (this.muted || document.hidden || this.ambientVol <= 0.01 || onMenu)
? 0.0001
: (hasIdeologyBed ? tensionBoost * this.ambientVol : 0.036 * this.ambientVol);
master.gain.cancelScheduledValues(now);
master.gain.setTargetAtTime(Math.max(0.0001, activeGain), now, 0.35);
if (this._ambMode === 'defcon1') {
osc1.frequency.setTargetAtTime(49.0, now, 0.35);
osc2.frequency.setTargetAtTime(69.3, now, 0.35);
filter.frequency.setTargetAtTime(310, now, 0.35);
lfo.frequency.setTargetAtTime(0.55, now, 0.35);
} else if (this._ambMode === 'defcon2' || this._ambMode === 'defcon') {
osc1.frequency.setTargetAtTime(55.0, now, 0.4);
osc2.frequency.setTargetAtTime(77.78, now, 0.4);
filter.frequency.setTargetAtTime(280, now, 0.4);
lfo.frequency.setTargetAtTime(0.38, now, 0.4);
} else if (this._ambMode === 'defcon3') {
osc1.frequency.setTargetAtTime(61.74, now, 0.4);
osc2.frequency.setTargetAtTime(92.5, now, 0.4);
filter.frequency.setTargetAtTime(240, now, 0.4);
lfo.frequency.setTargetAtTime(0.22, now, 0.4);
} else if (this._ambMode === 'war') {
osc1.frequency.setTargetAtTime(73.42, now, 0.4);
osc2.frequency.setTargetAtTime(110.0, now, 0.4);
filter.frequency.setTargetAtTime(250, now, 0.4);
lfo.frequency.setTargetAtTime(0.24, now, 0.4);
} else {
osc1.frequency.setTargetAtTime(65.41, now, 0.4);
osc2.frequency.setTargetAtTime(98.0, now, 0.4);
filter.frequency.setTargetAtTime(200, now, 0.4);
lfo.frequency.setTargetAtTime(0.11, now, 0.4);
}
}
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.updateAmbientBedGain === 'function') {
IdeologyAudioManager.updateAmbientBedGain();
}
},
_tickAmbientPulse() {
if (this.muted || document.hidden || this.ambientVol <= 0.01 || !this.ctx || !this._ambNodes || this.isMenuOrPreGame()) return;
if (this._ambMode === 'defcon1') {
this.tone(58, 0.34, 'sine', 0.032 * this.ambientVol, 0, 44, true, { cutoff: 260, reverbSend: 0.25 });
this.tone(740, 0.14, 'sine', 0.014 * this.ambientVol, 0.26, 700, true, { cutoff: 1400, reverbSend: 0.45 });
} else if (this._ambMode === 'defcon2' || this._ambMode === 'defcon') {
this.tone(820, 0.15, 'sine', 0.013 * this.ambientVol, 0, 785, true, { cutoff: 1350, reverbSend: 0.42 });
} else if (this._ambMode === 'defcon3') {
this.tone(590, 0.18, 'sine', 0.009 * this.ambientVol, 0, 565, true, { cutoff: 1150, reverbSend: 0.38 });
} else if (this._ambMode === 'war') {
this.tone(73.42, 0.26, 'sine', 0.022 * this.ambientVol, 0, 56, true, { cutoff: 220, reverbSend: 0.22 });
}
},
updateAmbientState(inWar = false, defcon = 5) {
const nextMode = defcon <= 1 ? 'defcon1' : defcon === 2 ? 'defcon2' : defcon === 3 ? 'defcon3' : inWar ? 'war' : 'peace';
this._ambMode = nextMode;
const cid = (typeof state !== 'undefined' && state && state.playerId) || 'FR';
const ideo = (typeof state !== 'undefined' && state && (state.regime || state.orientation)) || 'centre';
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.syncAmbientBed === 'function') {
IdeologyAudioManager.syncAmbientBed(cid, ideo, inWar, defcon);
}
const lblEl = document.getElementById('settings-ambient-state');
if (lblEl) {
if (this.isMenuOrPreGame()) {
lblEl.textContent = '🔇 En pause au menu';
} else {
const tensionTxt = nextMode === 'defcon1'
? '☢️ DEFCON 1'
: nextMode === 'defcon2'
? '☢️ DEFCON 2'
: nextMode === 'defcon3'
? '📡 DEFCON 3'
: nextMode === 'war'
? '⚔️ État-Major'
: '🕊️ Paix calme';
const bedLabel = (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.getAmbientBedLabel === 'function')
? IdeologyAudioManager.getAmbientBedLabel(ideo)
: '';
lblEl.textContent = bedLabel ? `${bedLabel} · ${tensionTxt}` : tensionTxt;
}
}
if (this._ambNodes) this.applyAmbientParams();
else if (this._ambUnlocked && !this.muted && this.ambientVol > 0.01 && !document.hidden && !this.isMenuOrPreGame()) this.startAmbient();
},
setSfxVolume(v01) {
this.sfxVol = Math.max(0, Math.min(1, v01));
this.savePrefs();
},
setAmbientVolume(v01) {
this.ambientVol = Math.max(0, Math.min(1, v01));
this.savePrefs();
if (this.ambientVol > 0.01 && !this.muted && this._ambUnlocked && !this.isMenuOrPreGame()) this.startAmbient();
this.applyAmbientParams();
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.syncAmbientBed === 'function') {
const cid = (typeof state !== 'undefined' && state && state.playerId) || 'FR';
const ideo = (typeof state !== 'undefined' && state && (state.regime || state.orientation)) || 'centre';
const inWar = Boolean(typeof state !== 'undefined' && state && state.started && Array.isArray(state.wars) && state.wars.some(w => !w.isAIvsAI));
const defcon = (typeof state !== 'undefined' && state && state.defcon) || 5;
IdeologyAudioManager.syncAmbientBed(cid, ideo, inWar, defcon);
}
},
pauseForVisibility(hidden) {
if (!this.ctx) return;
if (hidden) {
if (this._ambNodes) {
try { this._ambNodes.master.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08); } catch (_) {}
}
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.updateAmbientBedGain === 'function') {
IdeologyAudioManager.updateAmbientBedGain();
}
if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {});
} else if (!this.muted) {
if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
this.applyAmbientParams();
}
},
tone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0, slideTo = null, isAmb = false, opts = null) {
const ctx = this.ensure();
if (!ctx) return;
const volMult = isAmb ? 1.0 : this.sfxVol;
if (volMult <= 0.005) return;
const effGain = Math.max(0.0002, gainVal * volMult);
const now = ctx.currentTime + delay;
const osc = ctx.createOscillator();
const filter = ctx.createBiquadFilter();
const g = ctx.createGain();
osc.type = type;
osc.frequency.setValueAtTime(freq, now);
if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(28, slideTo), now + dur);

const defaultCutoff = type === 'sawtooth' ? 1450 : type === 'square' ? 1250 : 3400;
const cutoff = (opts && typeof opts.cutoff === 'number') ? opts.cutoff : defaultCutoff;
filter.type = 'lowpass';
filter.frequency.setValueAtTime(cutoff, now);
filter.Q.setValueAtTime((opts && typeof opts.q === 'number') ? opts.q : 0.75, now);

const atk = (opts && typeof opts.attack === 'number') ? opts.attack : 0.012;
g.gain.setValueAtTime(0.0001, now);
g.gain.linearRampToValueAtTime(effGain, now + Math.min(atk, dur * 0.45));
g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

osc.connect(filter);
filter.connect(g);

const master = this._masterBus || ctx.destination;
if (opts && typeof opts.pan === 'number' && typeof ctx.createStereoPanner === 'function') {
const panner = ctx.createStereoPanner();
panner.pan.setValueAtTime(Math.max(-0.9, Math.min(0.9, opts.pan)), now);
g.connect(panner);
panner.connect(master);
} else {
g.connect(master);
}
const revAmt = (opts && typeof opts.reverbSend === 'number') ? opts.reverbSend : (isAmb ? 0.25 : 0.14);
if (revAmt > 0.01) {
const revBus = this.getReverbBus();
if (revBus) {
const send = ctx.createGain();
send.gain.setValueAtTime(revAmt, now);
g.connect(send);
send.connect(revBus);
}
}
osc.start(now);
osc.stop(now + dur + 0.04);
},
_emitCue(icon, label, tone = 'info') {
if (typeof window !== 'undefined' && typeof window.triggerVisualAudioCue === 'function') {
window.triggerVisualAudioCue(icon, label, tone);
}
},
uiHover() {
if (this.muted || this.sfxVol <= 0.01 || !this._ambUnlocked || document.hidden) return;
const now = performance.now();
if (now - this._lastHoverTs < 75) return;
this._lastHoverTs = now;
const dyn = this._computeDynamicUiScale();
this.tone(1180 * dyn.pitch, 0.024, 'sine', 0.014 * dyn.gain, 0, 960, false, { cutoff: 2600, reverbSend: 0.03, attack: 0.002 });
},
uiClick(variant = 'default') {
const now = performance.now();
if (now - this._lastUiClickTs < 42) return;
this._lastUiClickTs = now;
const dyn = this._computeDynamicUiScale();
if (variant === 'primary') {
FX.vibrate(8);
this.tone(540 * dyn.pitch, 0.055, 'triangle', 0.052 * dyn.gain, 0, 420, false, { cutoff: 2300, reverbSend: 0.14, attack: 0.004 });
this.tone(810 * dyn.pitch, 0.075, 'sine', 0.034 * dyn.gain, 0.028, 720, false, { cutoff: 2600, reverbSend: 0.18, attack: 0.004 });
} else if (variant === 'danger') {
FX.vibrate(12);
this.tone(240 * dyn.pitch, 0.085, 'triangle', 0.058 * dyn.gain, 0, 145, false, { cutoff: 950, reverbSend: 0.16, attack: 0.004 });
this.tone(420 * dyn.pitch, 0.045, 'sawtooth', 0.020 * dyn.gain, 0, 260, false, { cutoff: 1100, reverbSend: 0.10, attack: 0.003 });
} else if (variant === 'tab') {
FX.vibrate(5);
this.tone(740 * dyn.pitch, 0.042, 'sine', 0.038 * dyn.gain, 0, 920, false, { cutoff: 2500, reverbSend: 0.12, attack: 0.003 });
} else if (variant === 'toggle') {
FX.vibrate(6);
this.tone(520 * dyn.pitch, 0.038, 'sine', 0.036 * dyn.gain, 0, 680, false, { cutoff: 2400, reverbSend: 0.08, attack: 0.003 });
this.tone(880 * dyn.pitch, 0.045, 'triangle', 0.024 * dyn.gain, 0.025, null, false, { cutoff: 2600, reverbSend: 0.10, attack: 0.003 });
} else {
FX.vibrate(5);
this.tone(620 * dyn.pitch, 0.048, 'sine', 0.046 * dyn.gain, 0, 390, false, { cutoff: 2400, reverbSend: 0.08, attack: 0.004 });
this.tone(1240 * dyn.pitch, 0.026, 'triangle', 0.017 * dyn.gain, 0, 880, false, { cutoff: 2200, reverbSend: 0.04, attack: 0.003 });
}
},
click() {
this.uiClick('default');
},
modalOpen() {
if (this.muted || this.sfxVol <= 0.01 || !this._ambUnlocked) return;
this.tone(330, 0.11, 'sine', 0.032, 0, 440, false, { cutoff: 1700, reverbSend: 0.28, pan: -0.14, attack: 0.012 });
this.tone(495, 0.14, 'triangle', 0.026, 0.03, 587.33, false, { cutoff: 2000, reverbSend: 0.34, pan: 0.14, attack: 0.014 });
this.applyAmbientParams();
},
modalClose() {
if (this.muted || this.sfxVol <= 0.01 || !this._ambUnlocked) return;
this.tone(466, 0.09, 'sine', 0.026, 0, 330, false, { cutoff: 1550, reverbSend: 0.22, attack: 0.008 });
this.applyAmbientParams();
},
mapSelect(isWarTarget = false) {
FX.vibrate(isWarTarget ? [12, 18, 16] : 8);
if (this.muted || this.sfxVol <= 0.01) return;
if (isWarTarget) {
this.tone(311.13, 0.12, 'triangle', 0.046, 0, 261.63, false, { cutoff: 1350, reverbSend: 0.28, pan: -0.15 });
this.tone(622.25, 0.14, 'sine', 0.032, 0.045, 587.33, false, { cutoff: 1850, reverbSend: 0.34, pan: 0.15 });
} else {
this.tone(587.33, 0.09, 'sine', 0.038, 0, 783.99, false, { cutoff: 2200, reverbSend: 0.28, pan: -0.10 });
this.tone(1174.66, 0.13, 'sine', 0.020, 0.035, null, false, { cutoff: 2600, reverbSend: 0.38, pan: 0.16 });
}
},
missionSuccess(tier = 'normal') {
FX.trigger('victory');
const isMajor = tier === 'major';
this._emitCue('🏆', isMajor ? 'Triomphe Stratégique accompli !' : 'Succès de Mission validé !', 'good');
this.triggerDynamicDuck(isMajor ? 0.32 : 0.42, isMajor ? 1450 : 1100, 1.05);
// Fondation cuivrée / cordes chaudes
this.tone(261.63, isMajor ? 0.95 : 0.72, 'triangle', 0.056, 0, null, false, { cutoff: 1200, reverbSend: 0.46, pan: -0.25, attack: 0.03 });
this.tone(392.00, isMajor ? 0.95 : 0.72, 'triangle', 0.048, 0.04, null, false, { cutoff: 1450, reverbSend: 0.48, pan: 0.25, attack: 0.03 });
// Arpège brillant célesta / cloche orchestrale
const notes = isMajor
? [523.25, 659.25, 783.99, 987.77, 1046.5]
: [523.25, 659.25, 783.99, 1046.5];
notes.forEach((f, i) => {
const isLast = i === notes.length - 1;
this.tone(f, isLast ? (isMajor ? 0.78 : 0.54) : 0.24, isLast ? 'sine' : 'triangle', isLast ? 0.068 : 0.056, i * 0.085, null, false, {
cutoff: isLast ? 3000 : 2500,
reverbSend: isLast ? 0.56 : 0.40,
pan: (i - (notes.length - 1) / 2) * 0.16
});
});
// Sub-timbale solennelle sur l'accord final
const finalDelay = (notes.length - 1) * 0.085;
this.tone(130.81, 0.34, 'sine', isMajor ? 0.082 : 0.064, finalDelay, 65.41, false, { cutoff: 340, reverbSend: 0.34, attack: 0.008 });
},
card() {
FX.trigger('card');
this.tone(392, 0.14, 'triangle', 0.048, 0, null, false, { cutoff: 1850, reverbSend: 0.22, pan: -0.15 });
this.tone(587.33, 0.16, 'sine', 0.042, 0.045, null, false, { cutoff: 2200, reverbSend: 0.28, pan: 0.15 });
},
good() {
FX.trigger('good');
this._emitCue('✨', 'Effet positif / Succès', 'good');
this.tone(523.25, 0.18, 'triangle', 0.06, 0, null, false, { cutoff: 2100, reverbSend: 0.30, pan: -0.2 });
this.tone(659.25, 0.20, 'triangle', 0.06, 0.075, null, false, { cutoff: 2300, reverbSend: 0.34, pan: 0.05 });
this.tone(783.99, 0.32, 'sine', 0.068, 0.15, null, false, { cutoff: 2600, reverbSend: 0.42, pan: 0.22 });
},
bad() {
FX.trigger('bad');
this._emitCue('⚠️', 'Alerte négative / Crise', 'warn');
this.tone(196, 0.24, 'sawtooth', 0.044, 0, 146.8, false, { cutoff: 820, reverbSend: 0.28 });
this.tone(130.81, 0.34, 'triangle', 0.058, 0.08, 98.0, false, { cutoff: 640, reverbSend: 0.32 });
},
trade() {
FX.trigger('trade');
this._emitCue('🚢', 'Accord commercial signé', 'good');
this.tone(659.25, 0.14, 'sine', 0.052, 0, null, false, { cutoff: 2600, reverbSend: 0.28, pan: -0.18 });
this.tone(987.77, 0.24, 'triangle', 0.05, 0.075, null, false, { cutoff: 2400, reverbSend: 0.38, pan: 0.18 });
},
diplomacy() {
FX.trigger('diplomacy');
this._emitCue('🤝', 'Événement diplomatique', 'info');
this.tone(392, 0.22, 'sine', 0.056, 0, null, false, { cutoff: 1800, reverbSend: 0.36, pan: -0.15 });
this.tone(587.33, 0.30, 'triangle', 0.054, 0.085, null, false, { cutoff: 2000, reverbSend: 0.42, pan: 0.15 });
},
cyber() {
FX.trigger('cyber');
this._emitCue('🛡️', 'Opération cyber / renseignement', 'info');
this.tone(880, 0.08, 'triangle', 0.042, 0, 1320, false, { cutoff: 2200, reverbSend: 0.24, pan: -0.25 });
this.tone(1174, 0.11, 'sine', 0.042, 0.06, 587, false, { cutoff: 2000, reverbSend: 0.28, pan: 0.25 });
this.tone(440, 0.18, 'sawtooth', 0.028, 0.12, 293, false, { cutoff: 980, reverbSend: 0.24 });
},
war() {
FX.trigger('war');
this._emitCue('⚔️', 'Alerte sonore : Conflit armé / Offensive', 'danger');
this.triggerDynamicDuck(0.24, 1400, 1.2);
this.tone(110, 0.46, 'sawtooth', 0.072, 0, 73.42, false, { cutoff: 640, reverbSend: 0.40 });
this.tone(164.81, 0.38, 'sawtooth', 0.052, 0.06, 110, false, { cutoff: 860, reverbSend: 0.36, pan: -0.2 });
this.tone(82.41, 0.54, 'triangle', 0.080, 0.12, 65.41, false, { cutoff: 420, reverbSend: 0.42, pan: 0.2 });
},
nuke() {
FX.trigger('nuke');
this._emitCue('☢️', 'SIRÈNE NUCLÉAIRE — Frappe stratégique !', 'danger');
this.triggerDynamicDuck(0.16, 2100, 1.6);
this.tone(65.41, 1.05, 'sawtooth', 0.10, 0, 36, false, { cutoff: 390, reverbSend: 0.54 });
this.tone(440, 0.32, 'triangle', 0.048, 0.05, 840, false, { cutoff: 1400, reverbSend: 0.42 });
this.tone(840, 0.36, 'triangle', 0.048, 0.36, 400, false, { cutoff: 1300, reverbSend: 0.46 });
},
election() {
FX.trigger('election');
this._emitCue('🗳️', 'Fanfare électorale : Scrutin national', 'info');
this.triggerDynamicDuck(0.45, 950, 0.9);
this.tone(440, 0.18, 'triangle', 0.06, 0, null, false, { cutoff: 1900, reverbSend: 0.34, pan: -0.2 });
this.tone(554.37, 0.18, 'triangle', 0.06, 0.11, null, false, { cutoff: 2050, reverbSend: 0.36 });
this.tone(659.25, 0.20, 'triangle', 0.06, 0.22, null, false, { cutoff: 2200, reverbSend: 0.38, pan: 0.2 });
this.tone(880, 0.42, 'sine', 0.072, 0.33, null, false, { cutoff: 2500, reverbSend: 0.48 });
},
revolution() {
FX.trigger('revolution');
this._emitCue('🔥', 'Sirène : Soulèvement / Révolution', 'danger');
this.triggerDynamicDuck(0.28, 1250, 1.1);
this.tone(440, 0.22, 'sawtooth', 0.044, 0, 330, false, { cutoff: 980, reverbSend: 0.36 });
this.tone(330, 0.24, 'sawtooth', 0.044, 0.20, 466, false, { cutoff: 1080, reverbSend: 0.38 });
},
victory() {
this.missionSuccess('major');
},
defeat() {
FX.trigger('defeat');
this._emitCue('💀', 'Signal de Défaite / Fin de mandat', 'danger');
this.triggerDynamicDuck(0.24, 1500, 1.2);
[349.23, 311.13, 277.18, 220].forEach((f, i) => {
this.tone(f, 0.38, 'sawtooth', 0.044, i * 0.15, null, false, { cutoff: 880, reverbSend: 0.42 });
});
},
defconStep(level) {
if (level <= 1) {
FX.trigger('nuke');
this._emitCue('☢️', 'ALARME DEFCON 1 — Crise nucléaire imminente', 'danger');
this.triggerDynamicDuck(0.18, 1900, 1.5);
// Impact sub-grave + double klaxon de bunker + ping sonar métallique
this.tone(92, 0.58, 'sawtooth', 0.082, 0, 48, false, { cutoff: 520, reverbSend: 0.46 });
this.tone(493.88, 0.26, 'sawtooth', 0.052, 0.05, 370.0, false, { cutoff: 1250, reverbSend: 0.38, pan: -0.22 });
this.tone(493.88, 0.30, 'sawtooth', 0.056, 0.36, 349.23, false, { cutoff: 1250, reverbSend: 0.42, pan: 0.22 });
this.tone(1046.5, 0.24, 'sine', 0.036, 0.18, 987.77, false, { cutoff: 2100, reverbSend: 0.52 });
} else if (level === 2) {
FX.trigger('war');
this._emitCue('🚨', 'Alerte DEFCON 2 — Préparation stratégique', 'danger');
this.triggerDynamicDuck(0.28, 1300, 1.15);
this.tone(130.81, 0.40, 'sawtooth', 0.062, 0, 92.5, false, { cutoff: 680, reverbSend: 0.38 });
this.tone(587.33, 0.18, 'triangle', 0.046, 0.07, 523.25, false, { cutoff: 1550, reverbSend: 0.38, pan: -0.18 });
this.tone(587.33, 0.22, 'triangle', 0.046, 0.28, 493.88, false, { cutoff: 1550, reverbSend: 0.42, pan: 0.18 });
} else if (level === 3) {
this._emitCue('📡', 'Sonar DEFCON 3 — Tension internationale', 'warn');
this.triggerDynamicDuck(0.48, 850, 0.9);
this.tone(659.25, 0.26, 'sine', 0.044, 0, 622.25, false, { cutoff: 1650, reverbSend: 0.54, pan: -0.15 });
this.tone(1318.5, 0.18, 'sine', 0.018, 0.02, 1244.5, false, { cutoff: 2200, reverbSend: 0.58, pan: 0.20 });
this.tone(146.83, 0.28, 'triangle', 0.038, 0.10, 110.0, false, { cutoff: 420, reverbSend: 0.32 });
} else {
this._emitCue('🕊️', `Désescalade DEFCON ${level}`, 'good');
this.tone(392.0, 0.20, 'sine', 0.042, 0, null, false, { cutoff: 1850, reverbSend: 0.36, pan: -0.15 });
this.tone(523.25, 0.28, 'triangle', 0.044, 0.09, null, false, { cutoff: 2100, reverbSend: 0.44, pan: 0.15 });
}
},
icbmIntercept() {
FX.trigger('cyber');
this._emitCue('🚀', 'Interception antimissile réussie', 'info');
this.triggerDynamicDuck(0.36, 900, 0.85);
this.tone(1046, 0.10, 'sine', 0.048, 0, 1568, false, { cutoff: 2600, reverbSend: 0.28 });
this.tone(784, 0.14, 'triangle', 0.052, 0.07, 440, false, { cutoff: 1900, reverbSend: 0.30 });
this.tone(1318, 0.18, 'sine', 0.040, 0.14, 987, false, { cutoff: 2400, reverbSend: 0.34 });
},
encircle() {
FX.trigger('encircle');
this._emitCue('↪️', 'Encerclement tactique refermé !', 'good');
this.tone(293.66, 0.18, 'triangle', 0.064, 0, 329.63, false, { cutoff: 1700, reverbSend: 0.32 });
this.tone(440, 0.22, 'triangle', 0.062, 0.09, 587.33, false, { cutoff: 2000, reverbSend: 0.36 });
this.tone(880, 0.34, 'sine', 0.054, 0.19, null, false, { cutoff: 2400, reverbSend: 0.44 });
},
homelandAlert() {
FX.trigger('homeland');
this._emitCue('🚨', 'ALERTE FRONTIÈRE : Contre-invasion sur votre sol !', 'danger');
this.triggerDynamicDuck(0.22, 1500, 1.3);
this.tone(130.81, 0.36, 'sawtooth', 0.068, 0, 98.0, false, { cutoff: 760, reverbSend: 0.38 });
this.tone(185.0, 0.28, 'sawtooth', 0.056, 0.12, 138.59, false, { cutoff: 860, reverbSend: 0.38 });
this.tone(110.0, 0.44, 'triangle', 0.072, 0.26, 82.41, false, { cutoff: 580, reverbSend: 0.44 });
},
treaty() {
FX.trigger('diplomacy');
this._emitCue('🕊️', 'Traité diplomatique ratifié', 'good');
this.tone(392.0, 0.18, 'sine', 0.054, 0, null, false, { cutoff: 1900, reverbSend: 0.34, pan: -0.2 });
this.tone(493.88, 0.22, 'triangle', 0.054, 0.085, null, false, { cutoff: 2050, reverbSend: 0.38 });
this.tone(587.33, 0.34, 'sine', 0.060, 0.17, null, false, { cutoff: 2300, reverbSend: 0.44, pan: 0.2 });
},
proxyAid() {
FX.trigger('trade');
this._emitCue('🎖️', 'Livraison militaire Prêt-Bail expédiée', 'info');
this.tone(329.63, 0.14, 'triangle', 0.052, 0, 392.0, false, { cutoff: 1800, reverbSend: 0.30 });
this.tone(523.25, 0.22, 'sine', 0.054, 0.09, 659.25, false, { cutoff: 2200, reverbSend: 0.36 });
},
turnTick() {
FX.vibrate([7, 14, 9]);
const dyn = this._computeDynamicUiScale();
this.tone(660 * dyn.pitch, 0.042, 'sine', 0.022 * dyn.gain, 0, 520, false, { cutoff: 1900, reverbSend: 0.08, attack: 0.004 });
}
};
SFX.loadPrefs();
document.addEventListener('visibilitychange', () => SFX.pauseForVisibility(document.hidden));
function escapeHTML(str) {
if (str === null || str === undefined) return '';
return String(str)
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;')
.replace(/'/g, '&#39;');
}
const DANGEROUS_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_JSON_IMPORT_BYTES = 8 * 1024 * 1024;
function stripDangerousKeys(val, depth = 0, maxDepth = 32) {
if (depth > maxDepth) throw new RangeError('JSON max nesting depth exceeded');
if (val === null || val === undefined || typeof val !== 'object') return val;
if (Array.isArray(val)) {
const arr = new Array(val.length);
for (let i = 0; i < val.length; i++) arr[i] = stripDangerousKeys(val[i], depth + 1, maxDepth);
return arr;
}
const out = {};
const keys = Object.keys(val);
for (let i = 0; i < keys.length; i++) {
const k = keys[i];
if (DANGEROUS_PROTO_KEYS.has(k)) continue;
out[k] = stripDangerousKeys(val[k], depth + 1, maxDepth);
}
return out;
}
function safeJsonParse(raw, fallback = null, maxBytes = MAX_JSON_IMPORT_BYTES) {
if (typeof raw !== 'string' || !raw) return fallback;
if (maxBytes > 0 && raw.length > maxBytes) return fallback;
try {
const parsed = JSON.parse(raw, (key, value) => (DANGEROUS_PROTO_KEYS.has(key) ? undefined : value));
return stripDangerousKeys(parsed, 0, 32);
} catch (_) {
return fallback;
}
}
function sanitizeSafeText(val, maxLen = 220) {
const s = String(val === null || val === undefined ? '' : val).replace(/[\u0000-\u001F\u007F]/g, '').trim();
return s.length > maxLen ? s.slice(0, maxLen) : s;
}
const _hasStructuredClone = typeof structuredClone === 'function';
function fastClone(val) {
if (val === null || typeof val !== 'object') return val;
if (_hasStructuredClone) {
try { return structuredClone(val); } catch (_) {}
}
return JSON.parse(JSON.stringify(val));
}
function deepFreeze(obj, seen = new WeakSet()) {
if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return obj;
if (seen.has(obj) || Object.isFrozen(obj)) return obj;
seen.add(obj);
const keys = Object.getOwnPropertyNames(obj);
for (let i = 0; i < keys.length; i++) {
const val = obj[keys[i]];
if (val && (typeof val === 'object' || typeof val === 'function')) {
deepFreeze(val, seen);
}
}
return Object.freeze(obj);
}
const OFFLINE_MODE_STORAGE_KEY = 'hegemonie2026_offline_mode_v1';
let _offlineModeEnabled = false;
try {
_offlineModeEnabled = localStorage.getItem(OFFLINE_MODE_STORAGE_KEY) === '1';
} catch (_) {
_offlineModeEnabled = false;
}
window.__HEGEMONIE_OFFLINE_MODE__ = _offlineModeEnabled;
function isOfflineModeEnabled() {
return Boolean(_offlineModeEnabled);
}
function isEffectiveOffline() {
return Boolean(_offlineModeEnabled) || navigator.onLine === false;
}
function getNetworkProfile() {
const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
const effectiveType = conn && conn.effectiveType ? String(conn.effectiveType).toLowerCase() : '';
const saveData = Boolean(conn && conn.saveData);
const downlink = conn && typeof conn.downlink === 'number' ? conn.downlink : 0;
const rtt = conn && typeof conn.rtt === 'number' ? conn.rtt : 0;
const isSlow = saveData
|| effectiveType === 'slow-2g'
|| effectiveType === '2g'
|| effectiveType === '3g'
|| (downlink > 0 && downlink < 2.2)
|| rtt >= 280;
return { effectiveType, saveData, downlink, rtt, isSlow };
}
function isLowBandwidthNetwork() {
return getNetworkProfile().isSlow;
}
function syncAudioFromEngineSettings(es) {
if (!es || typeof es !== 'object') return;
try {
if (es.audio) {
const master = typeof es.audio.master === 'number' ? Math.max(0, Math.min(1, es.audio.master)) : 0.85;
const ambient = typeof es.audio.ambient === 'number' ? Math.max(0, Math.min(1, es.audio.ambient)) : 0.55;
const ui = typeof es.audio.ui === 'number' ? Math.max(0, Math.min(1, es.audio.ui)) : 0.85;
const alerts = typeof es.audio.alerts === 'number' ? Math.max(0, Math.min(1, es.audio.alerts)) : 0.90;
const ideology = typeof es.audio.ideology === 'number' ? Math.max(0, Math.min(1, es.audio.ideology)) : 0.72;
SFX.muted = Boolean(es.audio.muted);
SFX.sfxVol = Math.max(0, Math.min(1, master * Math.max(ui, alerts)));
SFX.ambientVol = Math.max(0, Math.min(1, master * ambient));
if (typeof es.audio.dynamicCompressor === 'boolean') {
SFX.dynamicVolume = es.audio.dynamicCompressor;
}
if (typeof SFX.applyAmbientParams === 'function') SFX.applyAmbientParams();
if (typeof IdeologyAudioManager !== 'undefined') {
if (typeof IdeologyAudioManager.setVolume === 'function') {
IdeologyAudioManager.setVolume(master * ideology);
}
if (typeof IdeologyAudioManager.updateAmbientBedGain === 'function') {
IdeologyAudioManager.updateAmbientBedGain(0.18);
}
}
}
if (es.graphics) {
const particlesOff = es.graphics.particles === 'off';
FX.enabled = !particlesOff && !Boolean(es.graphics.reducedMotion);
}
if (es.system && typeof es.system.haptics === 'boolean') {
FX.hapticsEnabled = es.system.haptics && !(es.graphics && Boolean(es.graphics.reducedMotion));
}
} catch (_) {}
}
if (typeof window !== 'undefined') {
if (window.__HEGEMONIE_ENGINE_SETTINGS__) {
syncAudioFromEngineSettings(window.__HEGEMONIE_ENGINE_SETTINGS__);
}
window.addEventListener('hegemonie:engine-settings-changed', evt => {
if (evt && evt.detail) syncAudioFromEngineSettings(evt.detail);
});
}

