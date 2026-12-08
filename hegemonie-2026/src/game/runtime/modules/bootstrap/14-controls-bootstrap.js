// Module : 10-controls-bootstrap.js
// Domaine : Modales, ergonomie mobile, recherche 249 pays, accessibilité, raccourcis & passerelle React

function openModal(id) {
const el = document.getElementById(id);
const wasOpen = Boolean(el && el.classList.contains('open'));
if (el) el.classList.add('open');
hasOpenModal = true;
if (el && !wasOpen && typeof SFX !== 'undefined' && typeof SFX.modalOpen === 'function') SFX.modalOpen();
}
function closeModal(id) {
const el = document.getElementById(id);
const wasOpen = Boolean(el && el.classList.contains('open'));
if (el) el.classList.remove('open');
refreshOpenModalFlag();
if (wasOpen && typeof SFX !== 'undefined' && typeof SFX.modalClose === 'function') SFX.modalClose();
wakeMapLoop();
if (typeof syncMobileDockActive === 'function') syncMobileDockActive();
}
function closeAllModals() {
document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
hasOpenModal = false;
if (typeof SFX !== 'undefined' && typeof SFX.applyAmbientParams === 'function') SFX.applyAmbientParams();
wakeMapLoop();
if (typeof syncMobileDockActive === 'function') syncMobileDockActive();
}
document.querySelectorAll('[data-close]').forEach(btn => {
btn.addEventListener('click', () => {
closeModal(btn.dataset.close);
});
});
document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
backdrop.addEventListener('click', evt => {
if (evt.target !== backdrop) return;
if (backdrop.querySelector('[data-close]')) {
closeModal(backdrop.id);
}
});
const box = backdrop.querySelector('.modal-box');
if (box) {
let mStartY = 0;
let mDy = 0;
let mDragging = false;
let mAborted = false;
let mStartTs = 0;
box.addEventListener('touchstart', evt => {
if (window.innerWidth > 850 || evt.touches.length !== 1) return;
if (!backdrop.classList.contains('open') || !backdrop.querySelector('[data-close]')) return;
if (evt.target && evt.target.closest('input, textarea, select, [type="range"]')) return;
const onHeader = Boolean(evt.target && evt.target.closest('.modal-header'));
if (!onHeader && box.scrollTop > 2) return;
mStartY = evt.touches[0].clientY;
mDy = 0;
mDragging = false;
mAborted = false;
mStartTs = performance.now();
}, { passive: true });
box.addEventListener('touchmove', evt => {
if (!mStartY || mAborted || window.innerWidth > 850 || evt.touches.length !== 1) return;
mDy = evt.touches[0].clientY - mStartY;
if (!mDragging) {
if (mDy < -8) { mAborted = true; return; }
if (mDy > 12 && (box.scrollTop <= 2 || (evt.target && evt.target.closest('.modal-header')))) {
mDragging = true;
box.style.transition = 'none';
}
}
if (mDragging && mDy > 0) {
if (evt.cancelable) evt.preventDefault();
box.style.transform = `translateY(${Math.min(360, mDy)}px)`;
}
}, { passive: false });
const finishModalSwipe = (cancelled = false) => {
if (!mStartY) return;
const dt = Math.max(1, performance.now() - mStartTs);
const vel = mDy / dt;
box.style.transition = '';
box.style.transform = '';
if (!cancelled && mDragging && (mDy > 95 || (mDy > 48 && vel > 0.55))) {
SFX.click();
if (typeof vibrateLight === 'function') vibrateLight(8);
closeModal(backdrop.id);
}
mStartY = 0; mDy = 0; mDragging = false; mAborted = false;
};
box.addEventListener('touchend', () => finishModalSwipe(false));
box.addEventListener('touchcancel', () => finishModalSwipe(true));
}
});
document.querySelectorAll('[data-nation-group]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
const grp = btn.dataset.nationGroup;
if (typeof toggleNationCategoryGroup === 'function') {
toggleNationCategoryGroup(grp);
} else {
setActiveNationTab(NATION_GROUP_LAST_TAB[grp] || 'ranking');
}
});
});
const nationMobNavToggle = document.getElementById('nation-mobile-nav-toggle');
if (nationMobNavToggle) {
nationMobNavToggle.addEventListener('click', () => {
SFX.click();
if (typeof toggleNationMobileDrawer === 'function') {
toggleNationMobileDrawer();
}
});
}
document.querySelectorAll('[data-nation-tab]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
setActiveNationTab(btn.dataset.nationTab);
});
});
document.querySelectorAll('[data-insp-tab]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
state.inspTab = btn.dataset.inspTab;
renderInspector();
});
});
document.getElementById('btn-close-inspector').addEventListener('click', () => {
SFX.click();
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedInfra = null;
state.inspectedHub = null;
state.inspectedVehicle = null;
renderInspector();
});
const btnCloseCountryDrawer = document.getElementById('btn-close-country-drawer');
if (btnCloseCountryDrawer) {
btnCloseCountryDrawer.addEventListener('click', () => {
SFX.click();
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.remove('open');
});
}
const countryDrawerEl = document.getElementById('country-drawer');
if (countryDrawerEl) {
let drStartY = 0;
let drDy = 0;
let drDragging = false;
let drAborted = false;
countryDrawerEl.addEventListener('touchstart', evt => {
if (window.innerWidth > 850 || evt.touches.length !== 1) return;
const onPill = Boolean(evt.target.closest('#country-drawer-drag-pill'));
if (!onPill && countryDrawerEl.scrollTop > 2) return;
drStartY = evt.touches[0].clientY;
drDy = 0;
drDragging = false;
drAborted = false;
}, { passive: true });
countryDrawerEl.addEventListener('touchmove', evt => {
if (!drStartY || drAborted || window.innerWidth > 850 || evt.touches.length !== 1) return;
drDy = evt.touches[0].clientY - drStartY;
if (!drDragging) {
if (drDy < -8) { drAborted = true; return; }
if (drDy > 12 && countryDrawerEl.scrollTop <= 2) {
drDragging = true;
countryDrawerEl.style.transition = 'none';
}
}
if (drDragging && drDy > 0) {
countryDrawerEl.style.transform = `translateY(${Math.min(300, drDy)}px)`;
}
}, { passive: true });
const finishDrawerDrag = () => {
if (!drStartY) return;
countryDrawerEl.style.transition = '';
countryDrawerEl.style.transform = '';
if (drDragging && drDy > 80) {
countryDrawerEl.classList.remove('open');
}
drStartY = 0; drDy = 0; drDragging = false; drAborted = false;
};
countryDrawerEl.addEventListener('touchend', finishDrawerDrag);
countryDrawerEl.addEventListener('touchcancel', finishDrawerDrag);
}
document.getElementById('start-orientations').addEventListener('click', evt => {
const btn = evt.target.closest('[data-orient]');
if (!btn) return;
const nextOrient = btn.dataset.orient;
if (nextOrient === 'monarchie') return;
if (nextOrient === 'communiste' && !COMMUNIST_START_IDS.has(state.playerId)) return;
SFX.click();
state.orientation = nextOrient;
state.regime = nextOrient;
if (state.nations[state.playerId]) state.nations[state.playerId].ideology = nextOrient;
syncStartOrientationUI();
renderStartPreview();
updateAllHUD();
});
document.getElementById('start-scenarios').addEventListener('click', evt => {
const btn = evt.target.closest('[data-scenario]');
if (!btn) return;
SFX.click();
state.scenario = btn.dataset.scenario;
document.querySelectorAll('#start-scenarios .opt-card').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
renderStartPreview();
});
document.getElementById('start-difficulties').addEventListener('click', evt => {
const btn = evt.target.closest('[data-diff]');
if (!btn) return;
SFX.click();
state.difficulty = btn.dataset.diff;
document.querySelectorAll('#start-difficulties .opt-card').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
});
document.getElementById('btn-saves-export').addEventListener('click', exportSavesJSON);
document.getElementById('btn-saves-import').addEventListener('click', () => {
const inp = document.getElementById('saves-import-input');
if (inp) {
inp.value = '';
inp.click();
}
});
document.getElementById('saves-import-input').addEventListener('change', evt => {
const f = evt.target.files && evt.target.files[0];
if (f) importSavesJSON(f);
});
document.getElementById('btn-start-game').addEventListener('click', startGame);
document.getElementById('btn-start-back').addEventListener('click', showMainMenu);
const btnStartRandom = document.getElementById('btn-start-random');
if (btnStartRandom) {
btnStartRandom.addEventListener('click', () => {
if (!Array.isArray(COUNTRIES_DEF) || COUNTRIES_DEF.length === 0) return;
SFX.click();
const pool = COUNTRIES_DEF.filter(c => c.id !== state.playerId);
const chosen = pool[Math.floor(Math.random() * pool.length)] || COUNTRIES_DEF[0];
if (!chosen) return;
selectStartCountry(chosen.id);
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(chosen.id);
if (typeof spawnShockwave === 'function') spawnShockwave(chosen.id, '#38BDF8', 95);
});
}
document.getElementById('btn-save').addEventListener('click', () => {
if (!state.started || state.ended) return;
openSavesModal('save');
});
document.getElementById('btn-finish-game')?.addEventListener('click', () => {
if (typeof openConfirmEndGameModal === 'function') openConfirmEndGameModal();
});
document.getElementById('btn-menu').addEventListener('click', openConfirmMenuModal);
document.getElementById('btn-end-share')?.addEventListener('click', () => openShareModal('ended'));
document.getElementById('btn-end-restart').addEventListener('click', () => resetToStartScreen(false));
document.getElementById('mm-resume')?.addEventListener('click', () => {
if (typeof resumeActiveCampaign === 'function') resumeActiveCampaign();
});
document.getElementById('mm-new').addEventListener('click', () => resetToStartScreen(false));
document.getElementById('mm-load').addEventListener('click', () => openSavesModal('load'));
document.getElementById('mm-save').addEventListener('click', () => openSavesModal('save'));
document.getElementById('mm-quit').addEventListener('click', () => {
SFX.click();
document.getElementById('mm-status-note').textContent = 'Session mise en pause sur le menu principal. Vous pouvez charger une sauvegarde ou fermer l’onglet en toute sécurité.';
});
const startSearchInput = document.getElementById('start-search-input');
if (startSearchInput) {
startSearchInput.addEventListener('input', evt => {
startSearchQuery = evt.target.value || '';
renderStartQuickPicks();
});
startSearchInput.addEventListener('keydown', evt => {
if (evt.key === 'Enter') {
const matches = getStartSearchMatches(startSearchInput.value);
if (matches.length) {
evt.preventDefault();
SFX.click();
const chosen = matches[0];
startSearchQuery = '';
startSearchInput.value = '';
selectStartCountry(chosen.id);
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(chosen.id);
}
} else if (evt.key === 'Escape') {
startSearchQuery = '';
startSearchInput.value = '';
renderStartQuickPicks();
}
});
}
const hudActionsPanel = document.getElementById('hud-actions-panel');
const mobileMoreBackdrop = document.getElementById('mobile-more-backdrop');
const mobileMoreSheet = document.getElementById('mobile-more-sheet');
const mobileCardFab = document.getElementById('mobile-card-fab');
function vibrateLight(ms = 10) {
try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
}
function clearMapSelection(silent = false) {
const hadSelection = Boolean(state.inspectedId || state.inspectedContinent || state.inspectedStrait || state.inspectedVehicle || state.inspectedInfra || state.inspectedHub);
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedVehicle = null;
state.inspectedInfra = null;
state.inspectedHub = null;
const inspPanel = document.getElementById('inspector');
if (inspPanel) {
inspPanel.classList.remove('mobile-visible');
inspPanel.classList.add('pc-expand-empty');
}
document.body.classList.remove('mob-inspector-open');
if (!silent && hadSelection && typeof renderInspector === 'function') {
renderInspector();
}
}
function closeMobileMoreSheet() {
if (mobileMoreSheet) {
mobileMoreSheet.classList.remove('open');
mobileMoreSheet.style.transition = '';
mobileMoreSheet.style.transform = '';
}
if (mobileMoreBackdrop) mobileMoreBackdrop.classList.remove('open');
syncMobileDockActive();
}
function openMobileMoreSheet() {
SFX.click();
vibrateLight(8);
if (state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
if (window.innerWidth <= 850) {
clearMapSelection(true);
setBottomSheetState('collapsed');
}
const mobDefconSub = document.getElementById('mob-defcon-sub');
if (mobDefconSub) {
mobDefconSub.textContent = `DEFCON ${state.defcon || 5} · Tension ${Math.round(state.defconTension || 0)}%`;
}
renderCloudAuthUI();
refreshMainMenuUI();
if (mobileMoreBackdrop) mobileMoreBackdrop.classList.add('open');
if (mobileMoreSheet) {
mobileMoreSheet.style.transition = '';
mobileMoreSheet.style.transform = '';
mobileMoreSheet.classList.add('open');
}
syncMobileDockActive('more');
}
function closeMobileHudMenu() {
if (hudActionsPanel) hudActionsPanel.classList.remove('mobile-open');
closeMobileMoreSheet();
}
if (mobileMoreBackdrop) mobileMoreBackdrop.addEventListener('click', closeMobileMoreSheet);
const btnCloseMobileMore = document.getElementById('btn-close-mobile-more');
if (btnCloseMobileMore) btnCloseMobileMore.addEventListener('click', closeMobileMoreSheet);
if (mobileMoreSheet) {
let moreStartY = 0;
let moreDy = 0;
let moreDragging = false;
let moreAborted = false;
mobileMoreSheet.addEventListener('touchstart', evt => {
if (window.innerWidth > 850 || evt.touches.length !== 1 || !mobileMoreSheet.classList.contains('open')) return;
const onHandle = Boolean(evt.target.closest('#mobile-more-drag-handle'));
if (!onHandle && mobileMoreSheet.scrollTop > 2) return;
moreStartY = evt.touches[0].clientY;
moreDy = 0;
moreDragging = false;
moreAborted = false;
}, { passive: true });
mobileMoreSheet.addEventListener('touchmove', evt => {
if (!moreStartY || moreAborted || window.innerWidth > 850 || evt.touches.length !== 1) return;
moreDy = evt.touches[0].clientY - moreStartY;
if (!moreDragging) {
if (moreDy < -8) { moreAborted = true; return; }
if (moreDy > 10 && mobileMoreSheet.scrollTop <= 2) {
moreDragging = true;
mobileMoreSheet.style.transition = 'none';
}
}
if (moreDragging && moreDy > 0) {
if (evt.cancelable) evt.preventDefault();
mobileMoreSheet.style.transform = `translateY(${Math.min(340, moreDy)}px)`;
}
}, { passive: false });
const finishMoreDrag = (cancelled = false) => {
if (!moreStartY) return;
mobileMoreSheet.style.transition = '';
mobileMoreSheet.style.transform = '';
if (!cancelled && moreDragging && moreDy > 76) {
closeMobileMoreSheet();
}
moreStartY = 0; moreDy = 0; moreDragging = false; moreAborted = false;
};
mobileMoreSheet.addEventListener('touchend', () => finishMoreDrag(false));
mobileMoreSheet.addEventListener('touchcancel', () => finishMoreDrag(true));
}
function toggleMuteSFX() {
SFX.muted = !SFX.muted;
SFX.savePrefs();
const btnDesk = document.getElementById('btn-mute');
const btnMob = document.getElementById('btn-mute-mobile');
const mobLbl = document.getElementById('mob-act-mute-lbl');
if (btnDesk) btnDesk.textContent = SFX.muted ? '🔇 Son : Coupé' : '🔊 Son : Activé';
if (btnMob) btnMob.textContent = SFX.muted ? '🔇' : '🔊';
if (mobLbl) mobLbl.textContent = SFX.muted ? '🔇 Effets Sonores : Coupés' : '🔊 Effets Sonores : Activés';
if (SFX.muted) SFX.applyAmbientParams();
else { SFX.ensureAmbientUnlocked(); SFX.applyAmbientParams(); SFX.click(); }
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.syncGlobalMute(SFX.muted);
if (typeof renderSettingsModalUI === 'function') renderSettingsModalUI();
}
const btnWarMobile = document.getElementById('btn-war-mobile');
if (btnWarMobile) {
btnWarMobile.addEventListener('click', () => {
vibrateLight(10);
if (state.started) {
openWarHqOrMilitary();
return;
}
SFX.click();
});
}
const btnDefconMobile = document.getElementById('btn-defcon-mobile');
if (btnDefconMobile) {
btnDefconMobile.addEventListener('click', () => {
vibrateLight(8);
if (typeof openDefconHubModal === 'function' && state.started) {
openDefconHubModal();
return;
}
SFX.click();
});
}
const btnMuteMobile = document.getElementById('btn-mute-mobile');
if (btnMuteMobile) btnMuteMobile.addEventListener('click', toggleMuteSFX);
const mobActSaves = document.getElementById('mob-act-saves');
if (mobActSaves) mobActSaves.addEventListener('click', () => {
closeMobileMoreSheet();
openSavesModal(state.started && !state.ended ? 'save' : 'load');
});
const mobActDefcon = document.getElementById('mob-act-defcon');
if (mobActDefcon) mobActDefcon.addEventListener('click', () => {
closeMobileMoreSheet();
if (typeof openDefconHubModal === 'function' && state.started) {
openDefconHubModal();
} else {
SFX.click();
}
});
const mobActUn = document.getElementById('mob-act-un');
if (mobActUn) mobActUn.addEventListener('click', () => {
closeMobileMoreSheet();
openUNModal();
});
const mobActChronicle = document.getElementById('mob-act-chronicle');
if (mobActChronicle) mobActChronicle.addEventListener('click', () => {
closeMobileMoreSheet();
document.getElementById('btn-chronicle')?.click();
});
const mobActMute = document.getElementById('mob-act-mute');
if (mobActMute) mobActMute.addEventListener('click', toggleMuteSFX);
const mobActFinish = document.getElementById('mob-act-finish-game');
if (mobActFinish) mobActFinish.addEventListener('click', () => {
closeMobileMoreSheet();
if (typeof openConfirmEndGameModal === 'function') openConfirmEndGameModal();
});
const mobActMenu = document.getElementById('mob-act-menu');
if (mobActMenu) mobActMenu.addEventListener('click', () => {
closeMobileMoreSheet();
openConfirmMenuModal();
});
document.getElementById('btn-nation').addEventListener('click', () => {
if (!state.started) return;
openNationModal('ranking');
});
document.getElementById('btn-un-summit').addEventListener('click', () => openUNModal(false));
document.getElementById('pill-continents').addEventListener('click', () => {
if (!state.started) return;
openNationModal('continents');
});
const pillEconLive = document.getElementById('pill-econ-live');
if (pillEconLive) {
pillEconLive.addEventListener('click', () => {
if (!state.started) return;
openNationModal('economy');
});
}
const btnCardMissionStrip = document.getElementById('btn-card-mission-strip');
if (btnCardMissionStrip) {
btnCardMissionStrip.addEventListener('click', () => {
if (!state.started) return;
openNationModal('focus');
});
}
const btnCampaignArcStrip = document.getElementById('campaign-arc-strip');
if (btnCampaignArcStrip) {
btnCampaignArcStrip.addEventListener('click', () => {
if (!state.started) return;
SFX.click();
openNationModal('focus');
});
}
document.getElementById('pill-softpower').addEventListener('click', () => {
SFX.click();
const bonus = Math.round((state.softPower - 40) * 0.4);
setTicker(`RAYONNEMENT CULTUREL (${Math.round(state.softPower)}%) : ${bonus >= 0 ? '+' : ''}${bonus}% sur la Contagion Idéologique et poids accru à l’ONU.`);
});
function openWarHqOrMilitary() {
if (!state.started) return;
const hasPlayerWar = Array.isArray(state.wars) && state.wars.some(w => !w.isAIvsAI && state.nations[w.attacker] && state.nations[w.defender]);
if (hasPlayerWar && typeof openWarRoomModal === 'function') {
openWarRoomModal(state.selectedWarId || null, false);
} else {
openNationModal('military');
}
}
const mobActWarroom = document.getElementById('mob-act-warroom');
if (mobActWarroom) mobActWarroom.addEventListener('click', () => {
closeMobileMoreSheet();
openWarHqOrMilitary();
});
const pillWarHq = document.getElementById('pill-war-hq');
if (pillWarHq) pillWarHq.addEventListener('click', openWarHqOrMilitary);
const hudWarEffortBtn = document.getElementById('hud-war-effort');
if (hudWarEffortBtn) hudWarEffortBtn.addEventListener('click', openWarHqOrMilitary);
const btnSbTabAll = document.getElementById('btn-sb-tab-all');
const btnSbTabWar = document.getElementById('btn-sb-tab-war');
const btnSbTabHq = document.getElementById('btn-sb-tab-hq');
if (btnSbTabAll && btnSbTabWar) {
btnSbTabAll.addEventListener('click', () => {
SFX.click();
document.body.classList.remove('sidebar-war-only');
btnSbTabAll.classList.add('active');
btnSbTabWar.classList.remove('active');
});
btnSbTabWar.addEventListener('click', () => {
SFX.click();
document.body.classList.add('sidebar-war-only');
btnSbTabWar.classList.add('active');
btnSbTabAll.classList.remove('active');
});
}
if (btnSbTabHq) {
btnSbTabHq.addEventListener('click', () => {
SFX.click();
openWarHqOrMilitary();
});
}
document.getElementById('pill-defcon').addEventListener('click', () => {
if (typeof openDefconHubModal === 'function' && state.started) {
openDefconHubModal();
return;
}
SFX.click();
setTicker(`HORLOGE STRATÉGIQUE DEFCON ${state.defcon} (Tension ${Math.round(state.defconTension)}%) : À DEFCON 1, une crise nucléaire mondiale éclate.`);
});
document.getElementById('btn-chronicle').addEventListener('click', () => {
SFX.click();
const el = document.getElementById('chronicle-list');
el.innerHTML = state.chronicle.length
? state.chronicle.map(c => `<div class="chronicle-item"><span class="chronicle-date tabular">${escapeHTML(c.date)}</span><span>${escapeHTML(c.text)}</span></div>`).join('')
: '<div style="color:var(--text-muted);font-size:13px">Aucun événement enregistré pour l’instant.</div>';
openModal('modal-chronicle');
});
const btnJournalDesktop = document.getElementById('btn-journal');
if (btnJournalDesktop) btnJournalDesktop.addEventListener('click', openJournalModal);
const deckColumnEl = document.getElementById('deck-column');
const mobileSheetBackdrop = document.getElementById('mobile-sheet-backdrop');
const sheetHandleBar = document.getElementById('sheet-handle-bar');
const sheetPeekTitle = document.getElementById('sheet-peek-title');
const sheetExpandBtn = document.getElementById('sheet-expand-btn');
const sheetPeekBtn = document.getElementById('sheet-peek-btn');
let currentSheetState = 'collapsed';
function syncMobileDockActive(explicitTab = null) {
const dock = document.getElementById('mobile-dock');
if (!dock) return;
let activeTab = explicitTab;
if (!activeTab) {
if (mobileMoreSheet && mobileMoreSheet.classList.contains('open')) activeTab = 'more';
else if (document.getElementById('modal-nation')?.classList.contains('open')) activeTab = 'nation';
else if (document.getElementById('modal-journal')?.classList.contains('open')) activeTab = 'journal';
else if (window.innerWidth <= 850 && currentSheetState !== 'collapsed') activeTab = 'council';
else activeTab = 'map';
}
dock.querySelectorAll('.mobile-dock-btn').forEach(btn => {
btn.classList.toggle('active', btn.dataset.dock === activeTab);
});
}
function setBottomSheetState(nextState) {
if (!deckColumnEl) return;
const isMobile = window.innerWidth <= 850;
const target = isMobile ? (nextState === 'full' ? 'full' : nextState === 'half' ? 'half' : 'collapsed') : 'half';
currentSheetState = target;
deckColumnEl.style.transform = '';
deckColumnEl.style.height = '';
deckColumnEl.classList.remove('sheet-dragging', 'sheet-collapsed', 'sheet-half', 'sheet-full');
if (isMobile) {
deckColumnEl.classList.add(`sheet-${target}`);
}
if (sheetPeekBtn) sheetPeekBtn.textContent = target === 'collapsed' ? '↑ Ouvrir' : '↓ Carte';
if (sheetExpandBtn) sheetExpandBtn.textContent = target === 'full' ? '↙ Réduire' : '↗ Agrandir';
if (mobileSheetBackdrop) {
mobileSheetBackdrop.classList.toggle('open', isMobile && target !== 'collapsed');
}
if (mobileCardFab) {
const showFab = isMobile && state.started && !state.ended && target === 'collapsed' && !document.body.classList.contains('mode-start-map');
mobileCardFab.classList.toggle('hidden-fab', !showFab);
}
if (isMobile && target !== 'collapsed') {
closeMobileMoreSheet();
if (state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
clearMapSelection(true);
}
syncMobileDockActive();
}
function setBottomSheetCollapsed(collapsed) {
setBottomSheetState(collapsed ? 'collapsed' : 'half');
}
if (mobileSheetBackdrop) {
mobileSheetBackdrop.addEventListener('click', () => {
SFX.click();
setBottomSheetState('collapsed');
});
}
if (sheetExpandBtn) {
sheetExpandBtn.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
vibrateLight(8);
setBottomSheetState(currentSheetState === 'full' ? 'half' : 'full');
});
}
if (sheetPeekBtn) {
sheetPeekBtn.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
vibrateLight(8);
setBottomSheetState(currentSheetState === 'collapsed' ? 'half' : 'collapsed');
});
}
if (mobileCardFab) {
mobileCardFab.addEventListener('click', () => {
SFX.click();
vibrateLight(10);
setBottomSheetState('half');
});
}
document.querySelectorAll('#mobile-dock [data-dock]').forEach(btn => {
btn.addEventListener('click', () => {
const tab = btn.dataset.dock;
vibrateLight(8);
if (tab === 'map') {
SFX.click();
closeMobileMoreSheet();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
if (state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
clearMapSelection(false);
setBottomSheetState('collapsed');
syncMobileDockActive('map');
} else if (tab === 'council') {
SFX.click();
closeMobileMoreSheet();
setBottomSheetState(currentSheetState === 'collapsed' ? 'half' : 'collapsed');
} else if (tab === 'nation') {
closeMobileMoreSheet();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
clearMapSelection(false);
setBottomSheetState('collapsed');
if (state.started) openNationModal('ranking');
syncMobileDockActive('nation');
} else if (tab === 'journal') {
closeMobileMoreSheet();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
clearMapSelection(false);
setBottomSheetState('collapsed');
if (state.started) openJournalModal();
syncMobileDockActive('journal');
} else if (tab === 'more') {
if (mobileMoreSheet && mobileMoreSheet.classList.contains('open')) {
closeMobileMoreSheet();
} else {
openMobileMoreSheet();
}
}
});
});
function updateSheetPeekSummary() {
const pWars = state.wars.filter(w => !w.isAIvsAI);
const hasPendingOffer = Boolean(state.pendingDiploOffer);
let summary = '📋 Décisions & Crises';
let kicker = 'Conseil Stratégique';
let cta = 'Décider';
let urgent = false;
if (state.civilWar.active) {
summary = `⚔️ Guerre Civile (${state.civilWar.turnsLeft}t) — Action requise`;
kicker = 'ALERTE CRITIQUE';
cta = 'Agir';
urgent = true;
} else if (state.revolution.active) {
summary = `🔥 Insurrection (${state.revolution.turnsLeft}t) — Action requise`;
kicker = 'CRISE INTERNE';
cta = 'Agir';
urgent = true;
} else if (hasPendingOffer) {
summary = `✉️ Proposition diplomatique reçue`;
kicker = 'CHANCELLERIE';
cta = 'Répondre';
urgent = true;
} else if (pWars.length > 0) {
const w0 = pWars[0];
const enemy = state.nations[w0.attacker === state.playerId ? w0.defender : w0.attacker];
const sup = typeof w0.supply === 'number' ? Math.round(w0.supply) : 88;
summary = `🚀 Front ${enemy ? enemy.name : ''} · 📦 ${sup}%${state.currentCard ? ` · ${personalizeText(state.currentCard.card.title)}` : ''}`;
kicker = `GUERRE ACTIVE (${pWars.length})`;
cta = 'Front';
urgent = true;
} else if (state.currentCard && state.currentCard.card) {
summary = `📋 ${personalizeText(state.currentCard.card.title)}`;
kicker = state.currentCard.isUrgent ? 'DÉPÊCHE URGENTE' : `TOUR ${state.turn} · DÉCISION`;
cta = 'Décider';
urgent = Boolean(state.currentCard.isUrgent);
}
if (sheetPeekTitle) sheetPeekTitle.textContent = summary;
const fabKicker = document.getElementById('mob-fab-kicker');
const fabTitle = document.getElementById('mob-fab-title');
const fabCta = document.getElementById('mob-fab-cta');
if (fabKicker) fabKicker.textContent = kicker;
if (fabTitle) fabTitle.textContent = summary.replace(/^[^\s]+\s/, '');
if (fabCta) fabCta.textContent = cta;
if (mobileCardFab) {
mobileCardFab.classList.toggle('urgent', urgent);
const isMobile = window.innerWidth <= 850;
const showFab = isMobile && state.started && !state.ended && currentSheetState === 'collapsed' && !document.body.classList.contains('mode-start-map');
mobileCardFab.classList.toggle('hidden-fab', !showFab);
}
const dockCouncilBadge = document.getElementById('dock-badge-council');
if (dockCouncilBadge) {
const alertCount = (state.civilWar.active ? 1 : 0) + (state.revolution.active ? 1 : 0) + pWars.length + (hasPendingOffer ? 1 : 0);
dockCouncilBadge.textContent = alertCount > 0 ? String(alertCount) : '!';
dockCouncilBadge.classList.toggle('empty', alertCount === 0 && !urgent);
}
}
if (sheetHandleBar && deckColumnEl) {
let sheetDragStartY = 0;
let sheetDragDy = 0;
let sheetStartState = 'collapsed';
let sheetStartH = 0;
let sheetDragged = false;
sheetHandleBar.addEventListener('click', evt => {
if (evt.target.closest('button')) return;
if (sheetDragged) {
sheetDragged = false;
return;
}
SFX.click();
vibrateLight(8);
setBottomSheetState(currentSheetState === 'collapsed' ? 'half' : (currentSheetState === 'half' ? 'full' : 'collapsed'));
});
sheetHandleBar.addEventListener('touchstart', evt => {
if (evt.touches.length !== 1) return;
sheetDragStartY = evt.touches[0].clientY;
sheetDragDy = 0;
sheetDragged = false;
sheetStartState = currentSheetState;
sheetStartH = deckColumnEl.getBoundingClientRect().height || Math.round(window.innerHeight * 0.54);
deckColumnEl.classList.add('sheet-dragging');
}, { passive: true });
sheetHandleBar.addEventListener('touchmove', evt => {
if (evt.touches.length !== 1) return;
if (evt.cancelable) evt.preventDefault();
sheetDragDy = evt.touches[0].clientY - sheetDragStartY;
if (Math.abs(sheetDragDy) > 8) sheetDragged = true;
const maxH = Math.round(window.innerHeight * 0.84);
if (sheetDragDy < 0 && sheetStartState === 'half') {
deckColumnEl.style.transform = 'translateY(0)';
deckColumnEl.style.height = `${Math.min(maxH, Math.round(sheetStartH - sheetDragDy))}px`;
} else {
deckColumnEl.style.height = '';
const clamped = Math.max(0, Math.min(380, sheetDragDy));
deckColumnEl.style.transform = `translateY(${clamped}px)`;
}
}, { passive: false });
const finishSheetHandleDrag = (cancelled = false) => {
deckColumnEl.classList.remove('sheet-dragging');
deckColumnEl.style.transform = '';
deckColumnEl.style.height = '';
if (cancelled || !sheetDragged) {
sheetDragged = false;
return;
}
if (sheetStartState === 'full') {
if (sheetDragDy > 140) setBottomSheetState('collapsed');
else if (sheetDragDy > 42) setBottomSheetState('half');
else setBottomSheetState('full');
} else if (sheetStartState === 'half') {
if (sheetDragDy < -44) setBottomSheetState('full');
else if (sheetDragDy > 55) setBottomSheetState('collapsed');
else setBottomSheetState('half');
} else {
if (sheetDragDy < -35) setBottomSheetState('half');
else setBottomSheetState('collapsed');
}
};
sheetHandleBar.addEventListener('touchend', () => finishSheetHandleDrag(false));
sheetHandleBar.addEventListener('touchcancel', () => finishSheetHandleDrag(true));

const deckScrollBodyEl = document.getElementById('deck-scroll-body');
if (deckScrollBodyEl) {
let bodyStartY = 0;
let bodyDy = 0;
let bodyDragging = false;
let bodyAborted = false;
let bodyStartState = 'half';
deckScrollBodyEl.addEventListener('touchstart', evt => {
if (window.innerWidth > 850 || evt.touches.length !== 1 || currentSheetState === 'collapsed') return;
if (deckScrollBodyEl.scrollTop > 2) return;
bodyStartY = evt.touches[0].clientY;
bodyDy = 0;
bodyDragging = false;
bodyAborted = false;
bodyStartState = currentSheetState;
}, { passive: true });
deckScrollBodyEl.addEventListener('touchmove', evt => {
if (!bodyStartY || bodyAborted || window.innerWidth > 850 || evt.touches.length !== 1) return;
bodyDy = evt.touches[0].clientY - bodyStartY;
if (!bodyDragging) {
if (bodyDy < -8) { bodyAborted = true; return; }
if (bodyDy > 14 && deckScrollBodyEl.scrollTop <= 2) {
bodyDragging = true;
deckColumnEl.classList.add('sheet-dragging');
}
}
if (bodyDragging && bodyDy > 0) {
if (evt.cancelable) evt.preventDefault();
deckColumnEl.style.transform = `translateY(${Math.min(340, bodyDy)}px)`;
}
}, { passive: false });
const finishBodyPull = (cancelled = false) => {
if (!bodyStartY) return;
deckColumnEl.classList.remove('sheet-dragging');
deckColumnEl.style.transform = '';
if (!cancelled && bodyDragging) {
if (bodyStartState === 'full' && bodyDy > 150) setBottomSheetState('collapsed');
else if (bodyStartState === 'full' && bodyDy > 60) setBottomSheetState('half');
else if (bodyStartState === 'half' && bodyDy > 68) setBottomSheetState('collapsed');
}
bodyStartY = 0; bodyDy = 0; bodyDragging = false; bodyAborted = false;
};
deckScrollBodyEl.addEventListener('touchend', () => finishBodyPull(false));
deckScrollBodyEl.addEventListener('touchcancel', () => finishBodyPull(true));
}
}
const inspPanelEl = document.getElementById('inspector');
if (inspPanelEl) {
let inspStartY = 0;
let inspDy = 0;
let inspDragging = false;
let inspAborted = false;
inspPanelEl.addEventListener('touchstart', evt => {
if (window.innerWidth > 850 || evt.touches.length !== 1) return;
const onPill = Boolean(evt.target.closest('#inspector-drag-pill'));
if (!onPill && inspPanelEl.scrollTop > 2) return;
inspStartY = evt.touches[0].clientY;
inspDy = 0;
inspDragging = false;
inspAborted = false;
}, { passive: true });
inspPanelEl.addEventListener('touchmove', evt => {
if (!inspStartY || inspAborted || window.innerWidth > 850 || evt.touches.length !== 1) return;
inspDy = evt.touches[0].clientY - inspStartY;
if (!inspDragging) {
if (inspDy < -8) { inspAborted = true; return; }
if (inspDy > 12 && inspPanelEl.scrollTop <= 2) {
inspDragging = true;
inspPanelEl.style.transition = 'none';
}
}
if (inspDragging && inspDy > 0) {
if (evt.cancelable) evt.preventDefault();
inspPanelEl.style.transform = `translateY(${Math.min(280, inspDy)}px)`;
}
}, { passive: false });
const finishInspDrag = () => {
if (!inspStartY) return;
inspPanelEl.style.transition = '';
inspPanelEl.style.transform = '';
if (inspDragging && inspDy > 72) {
clearMapSelection(false);
}
inspStartY = 0; inspDy = 0; inspDragging = false; inspAborted = false;
};
inspPanelEl.addEventListener('touchend', finishInspDrag);
inspPanelEl.addEventListener('touchcancel', finishInspDrag);
}
document.getElementById('btn-mute').addEventListener('click', toggleMuteSFX);
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
const box = document.getElementById(`gauge-box-${k}`);
if (box) {
box.addEventListener('click', evt => {
evt.stopPropagation();
closeMobileHudMenu();
SFX.click();
openStatPopover(k);
});
}
});
document.addEventListener('click', evt => {
if (state.activePopoverStat && !evt.target.closest('#stat-popover') && !evt.target.closest('.gauge-item')) {
closeStatPopover();
}
const advPopClick = document.getElementById('advisor-popover');
if (advPopClick && advPopClick.classList.contains('open') && !evt.target.closest('#advisor-popover') && !evt.target.closest('#btn-advisor') && !evt.target.closest('#btn-advisor-mobile')) {
closeAdvisorPopover();
}
const mmCtrl = document.getElementById('map-mode-ctrl');
const mmToggle = document.getElementById('btn-map-mode-toggle');
if (mmCtrl && mmCtrl.classList.contains('mobile-open') && !evt.target.closest('#map-mode-ctrl')) {
mmCtrl.classList.remove('mobile-open');
if (mmToggle) mmToggle.setAttribute('aria-expanded', 'false');
}
const msCtrl = document.getElementById('map-seg-ctrl');
const msToggle = document.getElementById('btn-map-seg-toggle');
if (msCtrl && msCtrl.classList.contains('mobile-open') && !evt.target.closest('#map-seg-ctrl')) {
msCtrl.classList.remove('mobile-open');
if (msToggle) msToggle.setAttribute('aria-expanded', 'false');
}
});
const btnMapModeToggle = document.getElementById('btn-map-mode-toggle');
const mapModeCtrlEl = document.getElementById('map-mode-ctrl');
const btnMapSegToggle = document.getElementById('btn-map-seg-toggle');
const mapSegCtrlEl = document.getElementById('map-seg-ctrl');
function closeMobileMapPopovers(except = null) {
if (except !== 'mode' && mapModeCtrlEl) {
mapModeCtrlEl.classList.remove('mobile-open');
if (btnMapModeToggle) btnMapModeToggle.setAttribute('aria-expanded', 'false');
}
if (except !== 'seg' && mapSegCtrlEl) {
mapSegCtrlEl.classList.remove('mobile-open');
if (btnMapSegToggle) btnMapSegToggle.setAttribute('aria-expanded', 'false');
}
if (except !== 'finder' && typeof closeMapFinder === 'function') {
closeMapFinder();
}
}
if (btnMapModeToggle && mapModeCtrlEl) {
btnMapModeToggle.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
const willOpen = !mapModeCtrlEl.classList.contains('mobile-open');
closeMobileMapPopovers(willOpen ? 'mode' : null);
mapModeCtrlEl.classList.toggle('mobile-open', willOpen);
btnMapModeToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});
}
if (btnMapSegToggle && mapSegCtrlEl) {
btnMapSegToggle.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
const willOpen = !mapSegCtrlEl.classList.contains('mobile-open');
closeMobileMapPopovers(willOpen ? 'seg' : null);
mapSegCtrlEl.classList.toggle('mobile-open', willOpen);
btnMapSegToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
});
}
document.querySelectorAll('#map-mode-ctrl [data-map-mode]').forEach(btn => {
btn.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
setMapMode(btn.dataset.mapMode);
});
});
const mapFinderWrap = document.getElementById('map-finder-wrap');
const btnMapFinder = document.getElementById('btn-map-finder');
const mapFinderPop = document.getElementById('map-finder-pop');
const mapFinderInput = document.getElementById('map-finder-input');
const mapFinderResults = document.getElementById('map-finder-results');
function closeMapFinder() {
if (mapFinderPop) mapFinderPop.classList.remove('open');
if (btnMapFinder) btnMapFinder.setAttribute('aria-expanded', 'false');
}
function renderMapFinderResults(query = '') {
if (!mapFinderResults) return;
const qNorm = query.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const matches = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
const dispName = state.started ? getNationDisplayName(d.id) : d.name;
if (qNorm) {
const hay = `${d.name} ${dispName} ${d.capital} ${d.id}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
if (!hay.includes(qNorm)) continue;
}
matches.push({ d, dispName });
if (matches.length >= 24) break;
}
if (matches.length === 0) {
mapFinderResults.innerHTML = `<div style="padding:10px;text-align:center;font-size:12px;color:var(--text-muted)">Aucun pays trouvé.</div>`;
return;
}
mapFinderResults.innerHTML = matches.map(({ d, dispName }) => {
const n = state.nations[d.id];
const extra = n && n.annexedBy ? ` · Annexé` : d.id === state.playerId ? ' · Vous' : '';
const safeId = escapeHTML(d.id);
return `
<button type="button" class="map-finder-item" data-finder-id="${safeId}">
<canvas class="finder-flag" data-fid="${safeId}" width="32" height="21" style="width:22px;height:14px;border-radius:2px;flex-shrink:0"></canvas>
<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><strong>${escapeHTML(dispName)}</strong> <span style="color:var(--text-muted);font-size:11px">${escapeHTML(d.capital)}${extra}</span></span>
<span style="font-size:10px;color:var(--accent-soft);font-weight:700">${escapeHTML(d.continent)}</span>
</button>
          `;
}).join('');
mapFinderResults.querySelectorAll('.finder-flag').forEach(cv => {
paintFlagToCanvas(cv, cv.dataset.fid);
});
mapFinderResults.querySelectorAll('[data-finder-id]').forEach(btn => {
btn.onclick = evt => {
evt.stopPropagation();
SFX.click();
const tid = btn.dataset.finderId;
closeMapFinder();
if (!state.started) {
selectStartCountry(tid);
focusMapOnCountry(tid, false);
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.add('open');
} else {
focusMapOnCountry(tid, true);
}
};
});
}
function openMapFinder() {
if (!mapFinderPop) return;
closeMobileMapPopovers('finder');
mapFinderPop.classList.add('open');
if (btnMapFinder) btnMapFinder.setAttribute('aria-expanded', 'true');
renderMapFinderResults(mapFinderInput ? mapFinderInput.value : '');
if (mapFinderInput) {
mapFinderInput.focus();
mapFinderInput.select();
}
}
if (btnMapFinder) {
btnMapFinder.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
if (mapFinderPop && mapFinderPop.classList.contains('open')) closeMapFinder();
else openMapFinder();
});
}
if (mapFinderInput) {
mapFinderInput.addEventListener('input', () => renderMapFinderResults(mapFinderInput.value));
mapFinderInput.addEventListener('keydown', evt => {
if (evt.key === 'Escape') {
evt.stopPropagation();
closeMapFinder();
} else if (evt.key === 'Enter') {
const firstBtn = mapFinderResults && mapFinderResults.querySelector('[data-finder-id]');
if (firstBtn) {
evt.preventDefault();
firstBtn.click();
}
}
});
}
document.addEventListener('click', evt => {
if (mapFinderPop && mapFinderPop.classList.contains('open') && mapFinderWrap && !mapFinderWrap.contains(evt.target)) {
closeMapFinder();
}
});
document.addEventListener('keydown', evt => {
const tag = evt.target && evt.target.tagName ? evt.target.tagName.toUpperCase() : '';
if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (evt.target && evt.target.isContentEditable)) return;
if (evt.ctrlKey || evt.metaKey || evt.altKey) return;
if (evt.key === '?') {
evt.preventDefault();
const sm = document.getElementById('modal-shortcuts');
if (sm && sm.classList.contains('open')) closeModal('modal-shortcuts');
else { SFX.click(); openModal('modal-shortcuts'); }
return;
}
if (evt.key === 't' || evt.key === 'T') {
if (state.started && !state.ended) {
evt.preventDefault();
SFX.click();
setMapMode(state.mapMode === 'tactical' ? 'political' : 'tactical');
return;
}
}
if (evt.key === 'w' || evt.key === 'W') {
if (state.started && !state.ended && typeof openWarRoomModal === 'function') {
const wrModal = document.getElementById('modal-war-room');
evt.preventDefault();
SFX.click();
if (wrModal && wrModal.classList.contains('open')) {
if (typeof closeWarRoomModal === 'function') closeWarRoomModal();
else closeModal('modal-war-room');
} else {
openWarRoomModal(state.selectedWarId || null, false);
}
return;
}
}
if ((evt.key === 'h' || evt.key === 'H' || evt.key === 'Home') && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
SFX.click();
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(state.playerId, false);
return;
}
if ((evt.key === 'm' || evt.key === 'M') && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
SFX.click();
if (typeof toggleTacticalMinimap === 'function') toggleTacticalMinimap();
return;
}
if ((evt.key === 'z' || evt.key === 'Z') && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
if (typeof toggleEncirclementLayer === 'function') toggleEncirclementLayer();
return;
}
if (evt.key === 'Tab' && state.started && !state.ended && !hasOpenModal) {
const pWars = state.wars.filter(w => !w.isAIvsAI);
if (pWars.length > 0) {
evt.preventDefault();
SFX.click();
const curIdx = pWars.findIndex(w => w.id === state.selectedWarId);
const nextWar = pWars[(curIdx + 1) % pWars.length];
state.selectedWarId = nextWar.id;
const oppId = nextWar.attacker === state.playerId ? nextWar.defender : nextWar.attacker;
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(oppId, false);
if (typeof renderTheaterCmdDock === 'function') renderTheaterCmdDock();
if (typeof showToast === 'function') showToast('Front ciblé', `Caméra centrée sur le théâtre face à ${getNationDisplayName(oppId)}.`, 'info', '🎯', 2200);
return;
}
}
if (evt.key === 'Escape') {
closeMobileMapPopovers(null);
closeMobileHudMenu();
const warPop = document.getElementById('war-cmd-popover');
if (warPop && warPop.classList.contains('open') && typeof closeWarQuickMenu === 'function') {
closeWarQuickMenu();
return;
}
const openModals = Array.from(document.querySelectorAll('.modal-backdrop.open'));
if (openModals.length > 0) {
openModals.forEach(m => {
if (m.querySelector('[data-close]')) closeModal(m.id);
});
return;
}
const advPop = document.getElementById('advisor-popover');
if (advPop && advPop.classList.contains('open')) {
closeAdvisorPopover();
return;
}
if (_fpsPopEl && _fpsPopEl.classList.contains('open')) {
_fpsPopEl.classList.remove('open');
if (_fpsPillEl) _fpsPillEl.classList.remove('active');
return;
}
if (state.activePopoverStat) {
closeStatPopover();
return;
}
if (state.inspectedId || state.inspectedContinent || state.inspectedStrait) {
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
renderInspector();
return;
}
if (document.body.classList.contains('map-expanded-pc')) {
setPcExpandedMap(false);
return;
}
const drawer = document.getElementById('country-drawer');
if (drawer && drawer.classList.contains('open')) {
drawer.classList.remove('open');
}
return;
}
if ((evt.key === '/' || evt.key === 'f' || evt.key === 'F') && state.started && !hasOpenModal) {
evt.preventDefault();
openMapFinder();
return;
}
if ((evt.key === '1' || evt.key === '2' || evt.key === '3' || evt.key === '4') && state.started && !state.ended && !hasOpenModal && state.currentCard) {
const choiceIdx = Number(evt.key) - 1;
if (state.currentCard.card && state.currentCard.card.choices && state.currentCard.card.choices[choiceIdx]) {
evt.preventDefault();
handleChoice(choiceIdx);
}
return;
}
if (!hasOpenModal) {
const panStep = 85;
let pdx = 0, pdy = 0;
if (evt.key === 'ArrowLeft' || evt.key === 'a' || evt.key === 'A') pdx = panStep;
else if (evt.key === 'ArrowRight' || evt.key === 'd' || evt.key === 'D') pdx = -panStep;
else if (evt.key === 'ArrowUp' || evt.key === 'w' || evt.key === 'W') pdy = panStep;
else if (evt.key === 'ArrowDown') pdy = -panStep;
if (pdx !== 0 || pdy !== 0) {
evt.preventDefault();
cancelCameraAnim();
state.mapPan.x += pdx;
state.mapPan.y += pdy;
const rect = getCachedCanvasRect();
clampMapPan(rect.width || cachedMapW, rect.height || cachedMapH);
lastMotionTs = performance.now();
wakeMapLoop();
return;
}
}
if (!hasOpenModal) {
if (evt.key === '+' || evt.key === '=') {
evt.preventDefault();
panVelX = 0; panVelY = 0;
zoomMapByFactor(1.38);
return;
}
if (evt.key === '-' || evt.key === '_') {
evt.preventDefault();
panVelX = 0; panVelY = 0;
zoomMapByFactor(1 / 1.38);
return;
}
if (evt.key === '0') {
evt.preventDefault();
setMapPreset('world', true);
return;
}
}
const low = evt.key.toLowerCase();
if (low === 'j' && state.started && !state.ended) {
const jModal = document.getElementById('modal-journal');
if (jModal && jModal.classList.contains('open')) {
evt.preventDefault();
closeModal('modal-journal');
} else if (!hasOpenModal) {
evt.preventDefault();
openJournalModal();
}
} else if (low === 'n' && state.started && !state.ended) {
const nModal = document.getElementById('modal-nation');
if (nModal && nModal.classList.contains('open')) {
evt.preventDefault();
closeModal('modal-nation');
} else if (!hasOpenModal) {
evt.preventDefault();
openNationModal('ranking');
}
} else if (low === 'r' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openNationModal('rnd');
} else if (low === 'b' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openNationModal('blocs');
} else if (low === 'e' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openNationModal('space');
} else if (low === 'o' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openNationModal('focus');
} else if (low === 'k' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openNationModal('economy');
} else if (low === 'u' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openUNModal();
} else if (low === 'c' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
const cBtn = document.getElementById('btn-chronicle');
if (cBtn) cBtn.click();
} else if (low === 's' && state.started && !state.ended && !hasOpenModal) {
evt.preventDefault();
openSavesModal('save');
} else if (low === 'i' && state.started && !hasOpenModal) {
evt.preventDefault();
toggleInfraLayer();
} else if (low === 'v' && state.started && !hasOpenModal) {
evt.preventDefault();
toggleCleanMapView();
} else if (low === 'g' && state.started && !hasOpenModal && window.innerWidth > 850) {
evt.preventDefault();
SFX.click();
setPcExpandedMap(!document.body.classList.contains('map-expanded-pc'));
} else if (low === 'm') {
evt.preventDefault();
toggleMuteSFX();
showToast(SFX.muted ? 'Son coupé' : 'Son activé', 'Raccourci clavier [M]', 'info', SFX.muted ? '🔇' : '🔊', 1800);
}
});
function handleViewportResize() {
state.mapZoom = Math.min(getMaxMapZoom(), Math.max(getMinMapZoom(), state.mapZoom));
updateZoomLevelBadge();
const parent = mapCanvas.parentElement;
if (parent && parent.clientWidth && parent.clientHeight) {
clampMapPan(parent.clientWidth, parent.clientHeight);
}
if (state.activePopoverStat) {
const box = document.getElementById(`gauge-box-${state.activePopoverStat}`);
if (box) positionStatPopover(box);
}
const activeTag = document.activeElement ? document.activeElement.tagName : '';
const isVirtualKeyboard = window.innerWidth <= 850 && /^(INPUT|TEXTAREA|SELECT)$/.test(activeTag);
if (isVirtualKeyboard) return;
const isMobLandscape = window.innerWidth >= 520 && window.innerWidth <= 960 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
if (window.innerWidth > 850 || isMobLandscape) {
closeMobileHudMenu();
if (isMobLandscape && typeof setPcExpandedMap === 'function') setPcExpandedMap(false);
document.body.classList.remove('mob-inspector-open', 'mob-war-cmd-open');
setBottomSheetState('half');
} else {
if (typeof setPcExpandedMap === 'function') setPcExpandedMap(false);
setBottomSheetState(currentSheetState);
}
if (state.playerId) updateAllHUD();
}
window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => setTimeout(handleViewportResize, 120));
if (window.visualViewport) {
window.visualViewport.addEventListener('resize', () => {
if (window.innerWidth > 850) return;
const vv = window.visualViewport;
const kbOpen = vv && vv.height < window.innerHeight * 0.78;
document.body.classList.toggle('mob-keyboard-open', Boolean(kbOpen));
}, { passive: true });
}
document.querySelectorAll('#map-seg-ctrl [data-map-preset]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
panVelX = 0;
panVelY = 0;
setMapPreset(btn.dataset.mapPreset, true);
});
});
document.getElementById('btn-zoom-in').addEventListener('click', () => {
SFX.click();
vibrateLight(6);
panVelX = 0;
panVelY = 0;
zoomMapByFactor(1.38);
});
document.getElementById('btn-zoom-out').addEventListener('click', () => {
SFX.click();
vibrateLight(6);
panVelX = 0;
panVelY = 0;
zoomMapByFactor(1 / 1.38);
});
const btnZoomHome = document.getElementById('btn-zoom-home');
if (btnZoomHome) {
btnZoomHome.addEventListener('click', () => {
SFX.click();
vibrateLight(8);
panVelX = 0;
panVelY = 0;
if (state.playerId && typeof focusMapOnCountry === 'function') {
focusMapOnCountry(state.playerId, false);
} else {
setMapPreset('world', true);
}
});
}
document.getElementById('btn-zoom-reset').addEventListener('click', () => {
SFX.click();
vibrateLight(6);
setMapPreset('world', true);
});
function setPcExpandedMap(expanded) {
const allow = Boolean(expanded) && window.innerWidth > 850 && !document.body.classList.contains('mode-start-map');
document.body.classList.toggle('map-expanded-pc', allow);
const btn = document.getElementById('btn-map-expand-pc');
const ico = document.getElementById('map-expand-ico');
const lbl = document.getElementById('map-expand-lbl');
if (btn) btn.setAttribute('aria-pressed', allow ? 'true' : 'false');
if (ico) ico.textContent = allow ? '✕' : '⛶';
if (lbl) lbl.textContent = allow ? 'Réduire' : 'Agrandir';
if (typeof syncMapCanvasMetrics === 'function') {
requestAnimationFrame(() => {
syncMapCanvasMetrics();
requestAnimationFrame(() => syncMapCanvasMetrics());
});
}
}
const btnMapExpandPc = document.getElementById('btn-map-expand-pc');
if (btnMapExpandPc) {
btnMapExpandPc.addEventListener('click', () => {
SFX.click();
setPcExpandedMap(!document.body.classList.contains('map-expanded-pc'));
});
}
function saveGraphicsSettings() {
try {
localStorage.setItem(GFX_STORAGE_KEY, JSON.stringify({
preset: gfxSettings.preset,
autoMode: Boolean(gfxSettings.autoMode),
maxDpr: gfxSettings.maxDpr,
targetFps: gfxSettings.targetFps,
maxBackingPx: gfxSettings.maxBackingPx,
adaptiveFluidity: gfxSettings.adaptiveFluidity,
glassBlur: gfxSettings.glassBlur,
animations: gfxSettings.animations,
coastalHalo: gfxSettings.coastalHalo,
gridLabels: gfxSettings.gridLabels,
terrainRelief: gfxSettings.terrainRelief,
atmosphereFx: gfxSettings.atmosphereFx,
capitalGlow: gfxSettings.capitalGlow,
fpsHud: gfxSettings.fpsHud,
reducedMotion: gfxSettings.reducedMotion,
physicalFx: gfxSettings.physicalFx !== false
}));
} catch (e) {}
}
function applyGraphicsSettingsToDOM(preserveAuto = false) {
document.body.classList.toggle('gfx-no-blur', !gfxSettings.glassBlur);
const effReduced = Boolean(gfxSettings.reducedMotion || (typeof a11ySettings !== 'undefined' && a11ySettings.reducedMotion));
document.body.classList.toggle('gfx-reduced-motion', effReduced);
FX.enabled = gfxSettings.physicalFx !== false && !effReduced;
document.body.classList.toggle('gfx-max', gfxSettings.preset === 'max');
if (_fpsPillEl) _fpsPillEl.classList.toggle('visible', Boolean(gfxSettings.fpsHud));
_fpsAccumFrames = 0;
_fpsLastStamp = 0;
if (!preserveAuto) {
_adaptiveDprScale = 1.0;
_adaptiveLodLevel = 0;
_adaptiveLastAdjTs = performance.now();
_autoQualityPhase = 'cooldown';
_autoStableSinceTs = 0;
_autoTierCeilingIdx = 3;
}
cachedSeaGrad = null;
cachedSeaGradKey = '';
lastBaseMapKey = '';
markMapDirty();
syncMapCanvasMetrics();
renderSettingsModalUI();
if (typeof applyA11ySettingsToDOM === 'function') applyA11ySettingsToDOM();
}
function applyAutoDetectedGraphics(saveNow = true, notify = false) {
const det = detectOptimalGraphicsForDevice();
gfxSettings.autoMode = true;
gfxSettings.detectedPreset = det.preset;
gfxSettings.deviceSummary = det.summary;
gfxSettings.preset = det.preset;
gfxSettings.maxDpr = det.maxDpr;
gfxSettings.targetFps = det.targetFps;
gfxSettings.maxBackingPx = det.maxBackingPx || 4096;
gfxSettings.adaptiveFluidity = true;
gfxSettings.glassBlur = det.glassBlur;
gfxSettings.animations = det.animations;
gfxSettings.coastalHalo = det.coastalHalo;
gfxSettings.gridLabels = det.gridLabels;
gfxSettings.terrainRelief = det.terrainRelief;
gfxSettings.atmosphereFx = det.atmosphereFx;
gfxSettings.capitalGlow = det.capitalGlow;
gfxSettings.fpsHud = det.fpsHud;
gfxSettings.reducedMotion = det.reducedMotion;
if (saveNow) saveGraphicsSettings();
applyGraphicsSettingsToDOM();
if (notify && typeof showToast === 'function') {
const lbl = det.preset === 'max' ? 'MAX 120 FPS' : det.preset === 'ultra' ? 'Ultra HD' : det.preset === 'eco' ? 'Économie' : 'Équilibré';
showToast(
`Qualité graphique auto : ${lbl}`,
`${det.summary} · Modifiable dans ⚙️ Paramètres.`,
det.preset === 'max' ? 'good' : 'info',
det.preset === 'max' ? '🔥' : '🎨',
4000
);
}
}
function loadGraphicsSettings() {
const det = detectOptimalGraphicsForDevice();
gfxSettings.detectedPreset = det.preset;
gfxSettings.deviceSummary = det.summary;
let usedSavedCustom = false;
try {
const raw = localStorage.getItem(GFX_STORAGE_KEY);
if (raw) {
const parsed = JSON.parse(raw);
if (parsed && typeof parsed === 'object') {
if (parsed.autoMode === false) {
usedSavedCustom = true;
gfxSettings.autoMode = false;
if (parsed.preset && GFX_PRESETS[parsed.preset]) gfxSettings.preset = parsed.preset;
else if (parsed.preset === 'custom') gfxSettings.preset = 'custom';
if (typeof parsed.maxDpr === 'number') gfxSettings.maxDpr = Math.max(0.75, Math.min(2.5, parsed.maxDpr));
if (typeof parsed.targetFps === 'number') gfxSettings.targetFps = Math.max(24, Math.min(240, parsed.targetFps));
if (typeof parsed.maxBackingPx === 'number') gfxSettings.maxBackingPx = Math.max(3072, Math.min(6144, parsed.maxBackingPx));
if (typeof parsed.adaptiveFluidity === 'boolean') gfxSettings.adaptiveFluidity = parsed.adaptiveFluidity;
if (typeof parsed.glassBlur === 'boolean') gfxSettings.glassBlur = parsed.glassBlur;
if (typeof parsed.animations === 'boolean') gfxSettings.animations = parsed.animations;
if (typeof parsed.coastalHalo === 'boolean') gfxSettings.coastalHalo = parsed.coastalHalo;
if (typeof parsed.gridLabels === 'boolean') gfxSettings.gridLabels = parsed.gridLabels;
if (typeof parsed.terrainRelief === 'boolean') gfxSettings.terrainRelief = parsed.terrainRelief;
if (typeof parsed.atmosphereFx === 'boolean') gfxSettings.atmosphereFx = parsed.atmosphereFx;
if (typeof parsed.capitalGlow === 'boolean') gfxSettings.capitalGlow = parsed.capitalGlow;
if (typeof parsed.fpsHud === 'boolean') gfxSettings.fpsHud = parsed.fpsHud;
if (typeof parsed.reducedMotion === 'boolean') gfxSettings.reducedMotion = parsed.reducedMotion;
if (typeof parsed.physicalFx === 'boolean') gfxSettings.physicalFx = parsed.physicalFx;
}
}
}
} catch (e) {}
if (!usedSavedCustom) {
applyAutoDetectedGraphics(false, true);
} else {
applyGraphicsSettingsToDOM();
}
}
function applyGraphicsPreset(presetKey) {
const p = GFX_PRESETS[presetKey];
if (!p) return;
gfxSettings.autoMode = false;
gfxSettings.preset = presetKey;
gfxSettings.maxDpr = p.maxDpr;
gfxSettings.targetFps = p.targetFps;
gfxSettings.maxBackingPx = p.maxBackingPx || 4096;
gfxSettings.adaptiveFluidity = p.adaptiveFluidity !== undefined ? p.adaptiveFluidity : true;
gfxSettings.glassBlur = p.glassBlur;
gfxSettings.animations = p.animations;
gfxSettings.coastalHalo = p.coastalHalo;
gfxSettings.gridLabels = p.gridLabels;
gfxSettings.terrainRelief = p.terrainRelief;
gfxSettings.atmosphereFx = p.atmosphereFx;
gfxSettings.capitalGlow = p.capitalGlow;
gfxSettings.fpsHud = p.fpsHud;
gfxSettings.reducedMotion = p.reducedMotion;
saveGraphicsSettings();
applyGraphicsSettingsToDOM();
if (presetKey === 'max' && typeof showToast === 'function') {
showToast(
'Mode MAX (120 FPS) activé !',
'Rendu Super-HD 2.25×, véhicules 3D haute précision, relief, atmosphère & cadence 120Hz+ native.',
'good',
'🔥',
4200
);
}
}
function renderSettingsModalUI() {
const badge = document.getElementById('settings-gfx-badge');
const labelMap = { max: '🔥 MAX 120 FPS', ultra: 'Ultra HD', balanced: 'Équilibré', eco: 'Économie', custom: 'Personnalisé' };
const label = labelMap[gfxSettings.preset] || 'Personnalisé';
if (badge) {
badge.textContent = `${gfxSettings.autoMode ? 'Auto · ' : ''}${label}`;
}
const devLine = document.getElementById('settings-gfx-device-line');
const devSub = document.getElementById('settings-gfx-device-sub');
const autoBtn = document.getElementById('btn-gfx-reset-auto');
if (devLine) {
const detLbl = labelMap[gfxSettings.detectedPreset] || 'Équilibré';
devLine.textContent = gfxSettings.autoMode
? `🤖 Qualité auto active : ${detLbl} (${gfxSettings.deviceSummary || 'Appareil détecté'})`
: `✋ Mode manuel : ${label} (recommandé : ${detLbl})`;
}
if (devSub) {
devSub.textContent = gfxSettings.autoMode
? 'Choisi automatiquement selon votre appareil. Cliquez un préréglage ou un interrupteur pour personnaliser.'
: `Appareil détecté : ${gfxSettings.deviceSummary || 'Standard'} — cliquez « Mode Auto » pour restaurer.`;
}
if (autoBtn) {
autoBtn.disabled = Boolean(gfxSettings.autoMode);
autoBtn.textContent = gfxSettings.autoMode ? '✓ Auto actif' : '🤖 Mode Auto';
}
document.querySelectorAll('#gfx-preset-grid [data-gfx-preset]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.gfxPreset === gfxSettings.preset);
});

document.querySelectorAll('#gfx-fps-target-group [data-fps-target]').forEach(btn => {
const val = Number(btn.dataset.fpsTarget);
const curTarget = gfxSettings.targetFps >= 110 ? 120 : gfxSettings.targetFps <= 40 ? 30 : 60;
btn.classList.toggle('active', val === curTarget);
});
document.querySelectorAll('#gfx-toggle-list [data-gfx-toggle]').forEach(btn => {
const key = btn.dataset.gfxToggle;
const isOn = key === 'physicalFx' ? (gfxSettings.physicalFx !== false) : Boolean(gfxSettings[key]);
btn.classList.toggle('on', isOn);
btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
});
const sfxSl = document.getElementById('slider-sfx-vol');
const ambSl = document.getElementById('slider-amb-vol');
const sfxLbl = document.getElementById('lbl-sfx-vol');
const ambLbl = document.getElementById('lbl-amb-vol');
if (sfxSl) sfxSl.value = String(Math.round(SFX.sfxVol * 100));
if (ambSl) ambSl.value = String(Math.round(SFX.ambientVol * 100));
if (sfxLbl) sfxLbl.textContent = `${Math.round(SFX.sfxVol * 100)} %`;
if (ambLbl) ambLbl.textContent = `${Math.round(SFX.ambientVol * 100)} %`;
if (typeof IdeologyAudioManager !== 'undefined') {
const ast = IdeologyAudioManager.getState();
const antSl = document.getElementById('slider-anthem-vol');
const stgSl = document.getElementById('slider-stinger-vol');
const antLbl = document.getElementById('lbl-anthem-vol');
const stgLbl = document.getElementById('lbl-stinger-vol');
if (antSl) antSl.value = String(Math.round(ast.prefs.musicVol * 100));
if (stgSl) stgSl.value = String(Math.round(ast.prefs.stingerVol * 100));
if (antLbl) antLbl.textContent = `${Math.round(ast.prefs.musicVol * 100)} %`;
if (stgLbl) stgLbl.textContent = `${Math.round(ast.prefs.stingerVol * 100)} %`;
document.querySelectorAll('[data-anthem-mode]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.anthemMode === ast.prefs.playMode);
});
const bedBtn = document.getElementById('btn-anthem-bed-toggle');
if (bedBtn) {
const bedOn = ast.prefs.ambientBedEnabled !== false;
bedBtn.classList.toggle('active', bedOn);
bedBtn.setAttribute('aria-pressed', bedOn ? 'true' : 'false');
bedBtn.textContent = bedOn ? '🎶 Fond idéologique : Activé' : '🔇 Fond idéologique : Coupé';
}
const dynBtn = document.getElementById('btn-dynamic-vol-toggle');
if (dynBtn) {
const dynOn = SFX.dynamicVolume !== false;
dynBtn.classList.toggle('active', dynOn);
dynBtn.setAttribute('aria-pressed', dynOn ? 'true' : 'false');
dynBtn.textContent = dynOn ? '🎚️ Volume dynamique : Activé' : '🎚️ Volume dynamique : Fixe';
}
const aiBtn = document.getElementById('btn-anthem-ai-toggle');
if (aiBtn) {
aiBtn.classList.toggle('active', Boolean(ast.prefs.aiAutoPreview));
aiBtn.setAttribute('aria-pressed', ast.prefs.aiAutoPreview ? 'true' : 'false');
aiBtn.textContent = ast.prefs.aiAutoPreview ? '📰 IA : Activé' : '📰 IA : Manuel';
}
const aiSecSel = document.getElementById('sel-anthem-ai-sec');
if (aiSecSel) aiSecSel.value = String(ast.prefs.aiPreviewSec || 6);
IdeologyAudioManager.syncNowPlayingUI();
}
const sessionBadge = document.getElementById('settings-session-badge');
const resumeBtn = document.getElementById('set-btn-resume');
const resumeSub = document.getElementById('set-resume-sub');
const savesSub = document.getElementById('set-saves-sub');
const quitSub = document.getElementById('set-quit-sub');
const inActiveGame = Boolean(state.started && !state.ended && state.playerId);
const pDef = inActiveGame ? getCountryDef(state.playerId) : null;
if (sessionBadge) {
sessionBadge.textContent = inActiveGame && pDef
? `${pDef.name} · Tour ${state.turn} · ${formatDate(state.turn)}`
: 'Menu Principal (aucune campagne active)';
}
if (resumeBtn) {
const resumeSpan = resumeBtn.querySelector('span');
if (resumeSpan) resumeSpan.textContent = inActiveGame ? '▶ Reprendre la Partie' : '🌍 Choisir une Nation (249 Pays)';
}
if (resumeSub) {
resumeSub.textContent = inActiveGame
? 'Fermer les paramètres et revenir immédiatement sur la carte'
: 'Ouvrir l’atlas mondial plein écran pour lancer une campagne';
}
if (savesSub) {
const slotsUsed = readSaveSlots().filter(Boolean).length;
savesSub.textContent = `${slotsUsed} / 3 emplacements occupés · Cloud Google & JSON`;
}
if (quitSub) {
quitSub.textContent = inActiveGame
? 'Revenir au menu principal (pensez à sauvegarder avant)'
: 'Retourner à l’écran d’accueil';
}
const finishBtn = document.getElementById('set-btn-finish-game');
const finishSub = document.getElementById('set-finish-sub');
if (finishBtn) finishBtn.disabled = !inActiveGame;
if (finishSub) {
finishSub.textContent = inActiveGame && pDef
? `Clôturer votre mandat (${pDef.name} · Tour ${state.turn}) et consulter le bilan complet`
: 'Disponible dès qu’une campagne est en cours';
}
}
function openSettingsModal() {
SFX.click();
if (typeof closeMobileHudMenu === 'function') closeMobileHudMenu();
if (_fpsPopEl) _fpsPopEl.classList.remove('open');
if (_fpsPillEl) _fpsPillEl.classList.remove('active');
if (typeof window !== 'undefined' && typeof window.__openEngineSettingsModal === 'function') {
window.__openEngineSettingsModal();
}
}
if (typeof window !== 'undefined') {
window.__HEGEMONIE_UI_ACTIONS__ = {
openAnthemStudio() {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
const cur = IdeologyAudioManager.getState().current;
IdeologyAudioManager.openAnthemStudio(
cur ? cur.countryId : state.playerId,
cur ? cur.ideology : state.regime
);
}
},
startFpsCalibration() {
SFX.click();
if (typeof startLiveFpsCalibration === 'function') {
startLiveFpsCalibration();
}
},
openShortcutsModal() {
SFX.click();
openModal('modal-shortcuts');
}
};
}
document.getElementById('btn-settings')?.addEventListener('click', openSettingsModal);
let _shareIncludeCampaign = true;
let _shareModalMode = 'auto';
const SHARE_LINK_SLUG_KEY = 'hegemonie2026_share_link_slug_v1';
const DEFAULT_SHARE_SLUG = 'hegemonie-2026-ordre-mondial';
function sanitizeShareSlug(raw) {
const clean = String(raw || '')
.trim()
.toLowerCase()
.normalize('NFD')
.replace(/[\u0300-\u036f]/g, '')
.replace(/[^a-z0-9-]+/g, '-')
.replace(/-+/g, '-')
.replace(/^-|-$/g, '')
.slice(0, 48);
return clean || DEFAULT_SHARE_SLUG;
}
function getShareLinkSlug() {
try {
const saved = localStorage.getItem(SHARE_LINK_SLUG_KEY);
if (saved) return sanitizeShareSlug(saved);
} catch (_) {}
return DEFAULT_SHARE_SLUG;
}
function syncBrowserUrlSlug(slug) {
try {
const clean = sanitizeShareSlug(slug);
if ((location.protocol === 'http:' || location.protocol === 'https:') && window.history && typeof window.history.replaceState === 'function') {
const base = location.href.split('#')[0];
const target = `${base}#${clean}`;
if (location.href !== target) {
window.history.replaceState(null, '', target);
}
}
} catch (_) {}
}
syncBrowserUrlSlug(getShareLinkSlug());
function getFinishedGameShareSnapshot() {
if (state && state.lastEndSummary) return state.lastEndSummary;
if (!state || !state.ended || !state.playerId) return null;
const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const owned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const score = Math.round(getPowerScore(state.playerId));
const victory = pRank === 1 || owned >= 8;
const epithet = typeof computeRegimeEpithet === 'function' ? computeRegimeEpithet(victory, pRank, owned) : 'Dirigeant Historique';
const trophies = typeof computeUnlockedTrophies === 'function' ? computeUnlockedTrophies(victory, pRank, owned) : [];
const activeNationsTotal = Math.max(1, ranking.length || COUNTRIES_DEF.length);
const warHistoryWins = (Array.isArray(state.warHistory) ? state.warHistory : []).filter(
h => h && (h.winnerId === state.playerId || h.winner === state.playerId) && (h.attacker === state.playerId || h.defender === state.playerId)
).length;
return {
victory,
countryId: state.playerId,
countryName: getPlayerDisplayName(),
epithet,
summaryText: '',
rank: pRank,
totalNations: activeNationsTotal,
turn: state.turn,
dateLabel: formatDate(state.turn),
owned,
score,
regime: IDEOLOGY_INFO[state.regime]?.short || state.regime,
warsWon: Math.max(state.trophies?.warsWon || 0, warHistoryWins),
pocketsLiquidated: state.trophies?.pocketsLiquidated || 0,
techs: state.research?.completed?.length || 0,
totalTechs: typeof RESEARCH_TECHS_DEF !== 'undefined' ? RESEARCH_TECHS_DEF.length : 19,
spaceStages: state.spaceProgram?.completedStages?.length || 0,
totalSpaceStages: typeof SPACE_MILESTONES_DEF !== 'undefined' ? SPACE_MILESTONES_DEF.length : 6,
stats: {
pop: Math.round(state.stats?.pop || 0),
pib: Math.round(state.stats?.pib || 0),
pouv: Math.round(state.stats?.pouv || 0),
bud: Math.round(state.stats?.bud || 0),
arm: Math.round(state.stats?.arm || 0)
},
trophies: trophies.map(t => `${t.icon} ${t.name}`),
trophiesCount: trophies.length,
ironman: Boolean(state.campaignRules && state.campaignRules.ironman),
sandbox: Boolean(state.integrityCompromised),
challenge: state.activeChallenge ? { name: state.activeChallenge.name, medal: state.activeChallenge.completedMedal || null } : null
};
}
function isFinishedShareActive(mode = _shareModalMode) {
if (mode === 'ended') return Boolean(getFinishedGameShareSnapshot());
return Boolean(state && state.ended && getFinishedGameShareSnapshot());
}
function buildGameSharePayload(includeCampaign = true, mode = _shareModalMode) {
const isWebHosted = location.protocol === 'http:' || location.protocol === 'https:';
const slug = getShareLinkSlug();
const baseOrigin = isWebHosted ? location.href.split('#')[0] : '';
const shareUrl = isWebHosted ? `${baseOrigin}#${slug}` : '';
const displayLinkName = `https://${slug}`;
const finishedSnap = isFinishedShareActive(mode) ? getFinishedGameShareSnapshot() : null;
let title = 'Hégémonie 2026 : Ordre Mondial';
let text = '🌍 Découvre Hégémonie 2026 : Ordre Mondial — dirige l’une des 249 nations et territoires sur un atlas mondial HD face à 248 IA autonomes !';
if (includeCampaign && finishedSnap) {
const headerTag = finishedSnap.victory ? '🏆 VICTOIRE' : '📜 FIN DE CAMPAGNE';
const modeTags = [];
if (finishedSnap.ironman) modeTags.push('🛡️ Ironman');
if (finishedSnap.sandbox) modeTags.push('⚠️ Sandbox');
if (finishedSnap.challenge) {
const mLbl = finishedSnap.challenge.medal === 'gold' ? '🥇 Or' : finishedSnap.challenge.medal === 'silver' ? '🥈 Argent' : finishedSnap.challenge.medal === 'bronze' ? '🥉 Bronze' : '';
modeTags.push(`🎯 Défi ${finishedSnap.challenge.name}${mLbl ? ` (${mLbl})` : ''}`);
}
const terrLbl = `${finishedSnap.owned} territoire${finishedSnap.owned > 1 ? 's' : ''}`;
const trophyLine = finishedSnap.trophies && finishedSnap.trophies.length > 0
? `\n🏅 Trophées (${finishedSnap.trophiesCount}) : ${finishedSnap.trophies.slice(0, 4).join(' · ')}`
: '';
const gradeStr = finishedSnap.grade && finishedSnap.grade !== '—' ? ` · Note ${finishedSnap.grade}` : '';
title = `${headerTag} — ${finishedSnap.countryName} · Hégémonie 2026`;
text = `${headerTag} sur Hégémonie 2026 : Ordre Mondial !
🌍 ${finishedSnap.countryName} (${finishedSnap.regime}) — « ${finishedSnap.epithet} »${gradeStr}${modeTags.length ? `\n${modeTags.join(' · ')}` : ''}
📊 Rang #${finishedSnap.rank || '—'}/${finishedSnap.totalNations} · Score ${finishedSnap.score.toLocaleString('fr-FR')} pts · ${terrLbl} · Tour ${finishedSnap.turn} (${finishedSnap.dateLabel})
⚔️ ${finishedSnap.warsWon} guerre${finishedSnap.warsWon > 1 ? 's' : ''} gagnée${finishedSnap.warsWon > 1 ? 's' : ''} · 🔬 ${finishedSnap.techs}/${finishedSnap.totalTechs} R&D · 🚀 ${finishedSnap.spaceStages}/${finishedSnap.totalSpaceStages} Espace
📈 Pop ${finishedSnap.stats.pop}% · PIB ${finishedSnap.stats.pib}% · Pouv ${finishedSnap.stats.pouv}% · Bud ${finishedSnap.stats.bud}% · Arm ${finishedSnap.stats.arm}%${trophyLine}`;
} else if (includeCampaign && state && state.started && state.playerId) {
const pName = getPlayerDisplayName();
const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const owned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const ideoLbl = IDEOLOGY_INFO[state.regime]?.short || state.regime;
const activeCountShare = Math.max(1, ranking.length || COUNTRIES_DEF.length);
text = `🌍 Je dirige ${pName} (${ideoLbl} · Rang #${pRank || '—'}/${activeCountShare} · ${owned} territoire${owned > 1 ? 's' : ''} · ${formatDate(state.turn)}) sur Hégémonie 2026 : Ordre Mondial ! Rejoins la partie :`;
}
const fullText = shareUrl ? `${text}\n${shareUrl}` : text;
return { title, text, url: shareUrl, slug, displayLinkName, fullText, isWebHosted, isFinished: Boolean(includeCampaign && finishedSnap), finishedSnap };
}
function renderFinishedGameShareCardCanvas(snap) {
if (!snap) return null;
try {
const W = 1200;
const H = 630;
const cv = document.createElement('canvas');
cv.width = W;
cv.height = H;
const ctx = cv.getContext('2d');
if (!ctx) return null;

const drawRoundRect = (x, y, w, h, r) => {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.lineTo(x + w - r, y);
ctx.quadraticCurveTo(x + w, y, x + w, y + r);
ctx.lineTo(x + w, y + h - r);
ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
ctx.lineTo(x + r, y + h);
ctx.quadraticCurveTo(x, y + h, x, y + h - r);
ctx.lineTo(x, y + r);
ctx.quadraticCurveTo(x, y, x + r, y);
ctx.closePath();
};

// Background
const bg = ctx.createLinearGradient(0, 0, W, H);
bg.addColorStop(0, '#071126');
bg.addColorStop(0.55, '#0D1C3D');
bg.addColorStop(1, '#060B18');
ctx.fillStyle = bg;
ctx.fillRect(0, 0, W, H);

// Subtle radial glow
const glow = ctx.createRadialGradient(220, 120, 10, 220, 120, 480);
glow.addColorStop(0, snap.victory ? 'rgba(48, 209, 88, 0.20)' : 'rgba(56, 189, 248, 0.18)');
glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
ctx.fillStyle = glow;
ctx.fillRect(0, 0, W, H);

// Outer frame
drawRoundRect(24, 24, W - 48, H - 48, 24);
ctx.strokeStyle = snap.victory ? 'rgba(74, 222, 128, 0.45)' : 'rgba(100, 210, 255, 0.36)';
ctx.lineWidth = 2;
ctx.stroke();

// Top header bar
ctx.fillStyle = '#94A3B8';
ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
ctx.fillText('HÉGÉMONIE 2026 : ORDRE MONDIAL  ·  BILAN OFFICIEL', 56, 68);

// Status label (right)
const statusLabel = snap.victory ? 'VICTOIRE STRATÉGIQUE' : 'FIN DE CAMPAGNE';
ctx.font = '800 16px "DM Sans", system-ui, sans-serif';
const pillW = Math.max(185, ctx.measureText(statusLabel).width + 36);
drawRoundRect(W - 56 - pillW, 42, pillW, 36, 10);
ctx.fillStyle = snap.victory ? 'rgba(34, 197, 94, 0.18)' : 'rgba(56, 189, 248, 0.14)';
ctx.fill();
ctx.strokeStyle = snap.victory ? 'rgba(74, 222, 128, 0.6)' : 'rgba(100, 210, 255, 0.55)';
ctx.lineWidth = 1.5;
ctx.stroke();
ctx.fillStyle = snap.victory ? '#86EFAC' : '#BAE6FD';
ctx.fillText(statusLabel, W - 56 - pillW + 18, 66);

// National flag on left of Country & Regime
let textX = 56;
if (typeof drawFlag === 'function' && snap.countryId) {
ctx.save();
drawRoundRect(56, 94, 114, 76, 10);
ctx.clip();
drawFlag(ctx, snap.countryId, 56, 94, 114, 76, state?.regime || null);
ctx.restore();
drawRoundRect(56, 94, 114, 76, 10);
ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
ctx.lineWidth = 1.5;
ctx.stroke();
textX = 190;
}

// Country & Regime
ctx.fillStyle = '#F8FAFC';
ctx.font = '800 42px "DM Sans", system-ui, sans-serif';
ctx.fillText(String(snap.countryName || '').slice(0, 26), textX, 130);

ctx.fillStyle = '#FBBF24';
ctx.font = '700 24px "DM Sans", system-ui, sans-serif';
ctx.fillText(`« ${String(snap.epithet || '').slice(0, 42)} »`, textX, 166);

const subMeta = `${snap.regime}  ·  Tour ${snap.turn} (${snap.dateLabel})${snap.ironman ? '  ·  Ironman' : ''}${snap.sandbox ? '  ·  Sandbox' : ''}`;
ctx.fillStyle = '#93C5FD';
ctx.font = '600 16px "DM Sans", system-ui, sans-serif';
ctx.fillText(subMeta, textX, 198);

// Grade stamp on right
if (snap.grade && snap.grade !== '—') {
const gx = W - 166;
const gy = 94;
drawRoundRect(gx, gy, 110, 96, 14);
ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
ctx.fill();
ctx.strokeStyle = snap.victory ? 'rgba(251, 191, 36, 0.65)' : 'rgba(148, 163, 184, 0.35)';
ctx.lineWidth = 1.5;
ctx.stroke();
ctx.fillStyle = '#94A3B8';
ctx.font = '700 11px "DM Sans", system-ui, sans-serif';
ctx.fillText('NOTE', gx + 37, gy + 24);
ctx.fillStyle = snap.victory ? '#FBBF24' : '#38BDF8';
ctx.font = '800 44px "JetBrains Mono", monospace';
const gw = ctx.measureText(snap.grade).width;
ctx.fillText(snap.grade, gx + (110 - gw) / 2, gy + 74);
}

// 6 KPI tiles across
const kpis = [
['CLASSEMENT', `#${snap.rank || '—'}/${snap.totalNations}`, '#38BDF8'],
['SCORE FINAL', `${Number(snap.score || 0).toLocaleString('fr-FR')}`, '#FBBF24'],
['TERRITOIRES', `${snap.owned}`, '#4ADE80'],
['GUERRES', `${snap.warsWon} gagnée${snap.warsWon > 1 ? 's' : ''}`, '#F87171'],
['TECHNOLOGIES', `${snap.techs}/${snap.totalTechs}`, '#A78BFA'],
['ESPACE', `${snap.spaceStages}/${snap.totalSpaceStages}`, '#2DD4BF']
];
const tileGap = 14;
const tileW = (W - 112 - tileGap * 5) / 6;
kpis.forEach(([lbl, val, col], i) => {
const tx = 56 + i * (tileW + tileGap);
const ty = 224;
drawRoundRect(tx, ty, tileW, 84, 14);
ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
ctx.fill();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
ctx.lineWidth = 1;
ctx.stroke();
ctx.fillStyle = '#94A3B8';
ctx.font = '700 12px "DM Sans", system-ui, sans-serif';
ctx.fillText(lbl, tx + 14, ty + 27);
ctx.fillStyle = col;
ctx.font = '800 24px "JetBrains Mono", monospace';
ctx.fillText(val, tx + 14, ty + 62);
});

// Left block: 5 Gauges
const leftX = 56;
const leftY = 330;
const leftW = 500;
const blockH = 204;
drawRoundRect(leftX, leftY, leftW, blockH, 16);
ctx.fillStyle = 'rgba(8, 14, 28, 0.72)';
ctx.fill();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
ctx.stroke();

ctx.fillStyle = '#CBD5E1';
ctx.font = '700 14px "DM Sans", system-ui, sans-serif';
ctx.fillText('INDICATEURS FINAUX DU RÉGIME', leftX + 20, leftY + 30);

const gaugeDefs = [
['Popularité', snap.stats.pop, (typeof GAUGE_HEX !== 'undefined' && GAUGE_HEX.pop) || '#F43F5E'],
['PIB', snap.stats.pib, (typeof GAUGE_HEX !== 'undefined' && GAUGE_HEX.pib) || '#3B82F6'],
['Pouvoir d’achat', snap.stats.pouv, (typeof GAUGE_HEX !== 'undefined' && GAUGE_HEX.pouv) || '#10B981'],
['Budget', snap.stats.bud, (typeof GAUGE_HEX !== 'undefined' && GAUGE_HEX.bud) || '#14B8A6'],
['Armée', snap.stats.arm, (typeof GAUGE_HEX !== 'undefined' && GAUGE_HEX.arm) || '#F59E0B']
];
gaugeDefs.forEach(([lbl, val, hex], idx) => {
const gy = leftY + 54 + idx * 29;
ctx.fillStyle = '#E2E8F0';
ctx.font = '600 14px "DM Sans", system-ui, sans-serif';
ctx.fillText(lbl, leftX + 20, gy + 12);
const barX = leftX + 158;
const barW = 266;
drawRoundRect(barX, gy, barW, 14, 7);
ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
ctx.fill();
const fillW = Math.max(8, Math.round((Math.max(0, Math.min(100, val)) / 100) * barW));
drawRoundRect(barX, gy, fillW, 14, 7);
ctx.fillStyle = hex;
ctx.fill();
ctx.fillStyle = hex;
ctx.font = '700 14px "JetBrains Mono", monospace';
ctx.fillText(`${val}%`, barX + barW + 14, gy + 12);
});

// Right block: Embedded end-of-game chart or trophies
const rightX = leftX + leftW + 20;
const rightW = W - rightX - 56;
drawRoundRect(rightX, leftY, rightW, blockH, 16);
ctx.fillStyle = 'rgba(8, 14, 28, 0.72)';
ctx.fill();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
ctx.stroke();

const endMapCanvas = document.getElementById('end-country-map-canvas');
const hcCanvas = document.getElementById('hc');
const visualCanvas = (endMapCanvas && endMapCanvas.width > 0 && endMapCanvas.height > 0)
? endMapCanvas
: ((hcCanvas && hcCanvas.width > 0 && hcCanvas.height > 0) ? hcCanvas : null);
if (visualCanvas) {
ctx.save();
const boxX = rightX + 10;
const boxY = leftY + 10;
const boxW = rightW - 20;
const boxH = blockH - 20;
drawRoundRect(boxX, boxY, boxW, boxH, 10);
ctx.clip();
const srcAspect = visualCanvas.width / Math.max(1, visualCanvas.height);
const dstAspect = boxW / Math.max(1, boxH);
let sx = 0, sy = 0, sw = visualCanvas.width, sh = visualCanvas.height;
if (srcAspect > dstAspect) {
sw = visualCanvas.height * dstAspect;
sx = (visualCanvas.width - sw) * 0.5;
} else {
sh = visualCanvas.width / dstAspect;
sy = (visualCanvas.height - sh) * 0.5;
}
ctx.drawImage(visualCanvas, sx, sy, sw, sh, boxX, boxY, boxW, boxH);
ctx.restore();
} else {
ctx.fillStyle = '#CBD5E1';
ctx.font = '700 14px "DM Sans", system-ui, sans-serif';
ctx.fillText('CHRONIQUE HISTORIQUE', rightX + 20, leftY + 30);
ctx.fillStyle = '#94A3B8';
ctx.font = '500 15px "DM Sans", system-ui, sans-serif';
ctx.fillText(String(snap.summaryText || '').slice(0, 72), rightX + 20, leftY + 66);
}

// Footer: Trophies strip + link slug
const trophyStr = (snap.trophies && snap.trophies.length > 0)
? `🏅 Trophées (${snap.trophiesCount}) : ${snap.trophies.slice(0, 5).join('  ·  ')}`
: '📜 Bilan archivé au Panthéon Mondial';
ctx.fillStyle = '#E2E8F0';
ctx.font = '600 15px "DM Sans", system-ui, sans-serif';
ctx.fillText(trophyStr.slice(0, 102), 56, H - 52);

const slugTag = `#${getShareLinkSlug()}`;
ctx.fillStyle = '#7DD3FC';
ctx.font = '700 14px "JetBrains Mono", monospace';
const slugW = ctx.measureText(slugTag).width;
ctx.fillText(slugTag, W - 56 - slugW, H - 52);

return cv;
} catch (_) {
return null;
}
}
function canvasToPngBlob(canvas) {
return new Promise(resolve => {
if (!canvas || typeof canvas.toBlob !== 'function') {
resolve(null);
return;
}
try {
canvas.toBlob(blob => resolve(blob || null), 'image/png');
} catch (_) {
resolve(null);
}
});
}
async function downloadFinishedGameCardPng(snap = getFinishedGameShareSnapshot()) {
const cv = renderFinishedGameShareCardCanvas(snap);
if (!cv) {
SFX.bad();
showToast('Export image impossible', 'Impossible de générer la carte bilan sur ce navigateur.', 'warn', '⚠️');
return false;
}
const blob = await canvasToPngBlob(cv);
const safeName = sanitizeShareSlug(snap.countryName || snap.countryId || 'campagne');
const filename = `hegemonie2026-bilan-${safeName}-T${snap.turn || 1}.png`;
try {
const url = blob ? URL.createObjectURL(blob) : cv.toDataURL('image/png');
const a = document.createElement('a');
a.href = url;
a.download = filename;
document.body.appendChild(a);
a.click();
a.remove();
if (blob) setTimeout(() => URL.revokeObjectURL(url), 1500);
SFX.good();
showToast('Carte bilan téléchargée', `Image prête à partager (${filename})`, 'good', '🖼️', 3200);
return true;
} catch (_) {
SFX.bad();
showToast('Export image impossible', 'Votre navigateur a bloqué le téléchargement de l’image.', 'warn', '⚠️');
return false;
}
}
async function copyTextToClipboard(text) {
if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
try {
await navigator.clipboard.writeText(text);
return true;
} catch (_) {}
}
try {
const ta = document.createElement('textarea');
ta.value = text;
ta.setAttribute('readonly', '');
ta.style.position = 'fixed';
ta.style.opacity = '0';
ta.style.pointerEvents = 'none';
document.body.appendChild(ta);
ta.select();
ta.setSelectionRange(0, text.length);
const ok = document.execCommand('copy');
ta.remove();
return Boolean(ok);
} catch (_) {
return false;
}
}
async function triggerNativeGameShare(includeCampaign = _shareIncludeCampaign, mode = _shareModalMode) {
const payload = buildGameSharePayload(includeCampaign, mode);
if (navigator.share) {
try {
let shareData = payload.url
? { title: payload.title, text: payload.text, url: payload.url }
: { title: payload.title, text: payload.text };
if (payload.isFinished && payload.finishedSnap && typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
const cv = renderFinishedGameShareCardCanvas(payload.finishedSnap);
const blob = await canvasToPngBlob(cv);
if (blob) {
const safeName = sanitizeShareSlug(payload.finishedSnap.countryName || 'campagne');
const file = new File([blob], `hegemonie2026-bilan-${safeName}.png`, { type: 'image/png' });
const withFile = { ...shareData, files: [file] };
if (navigator.canShare(withFile)) {
shareData = withFile;
}
}
}
await navigator.share(shareData);
SFX.good();
showToast('Partage envoyé', payload.isFinished ? 'Votre bilan de campagne a été partagé !' : 'Merci de faire découvrir Hégémonie 2026 !', 'good', '📤', 2800);
return true;
} catch (err) {
if (err && err.name === 'AbortError') return false;
}
}
const copied = await copyTextToClipboard(payload.fullText);
if (copied) {
SFX.good();
showToast(payload.isFinished ? 'Bilan de partie copié' : 'Lien & message copiés', 'Collez-le sur WhatsApp, Discord, SMS ou par e-mail !', 'good', '📋', 3200);
} else {
SFX.bad();
showToast('Copie manuelle requise', 'Sélectionnez le texte dans l’aperçu ci-dessus pour le copier.', 'warn', '⚠️', 3200);
}
return copied;
}
function exportGameHtmlForSharing() {
try {
const docHtml = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'Hegemonie_2026_Ordre_Mondial.html';
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 1500);
SFX.good();
showToast('Fichier du jeu prêt', 'Envoyez Hegemonie_2026_Ordre_Mondial.html directement à vos amis !', 'good', '💾', 3400);
} catch (_) {
SFX.bad();
showToast('Export impossible', 'Impossible de préparer le fichier sur ce navigateur.', 'warn', '⚠️');
}
}
function renderShareModal() {
const body = document.getElementById('share-modal-body');
if (!body) return;
const finishedSnap = isFinishedShareActive(_shareModalMode) ? getFinishedGameShareSnapshot() : null;
const hasCampaign = Boolean(finishedSnap || (state && state.started && state.playerId));
const payload = buildGameSharePayload(hasCampaign && _shareIncludeCampaign, _shareModalMode);
const titleEl = document.getElementById('share-modal-title');
if (titleEl) {
titleEl.textContent = payload.isFinished ? '🏆 Partager votre bilan de partie' : '📤 Partager Hégémonie 2026';
}
let cardDataUrl = '';
if (payload.isFinished && payload.finishedSnap) {
const previewCanvas = renderFinishedGameShareCardCanvas(payload.finishedSnap);
if (previewCanvas) {
try { cardDataUrl = previewCanvas.toDataURL('image/png'); } catch (_) {}
}
}
const encFull = encodeURIComponent(payload.fullText);
const encText = encodeURIComponent(payload.text);
const encUrl = encodeURIComponent(payload.url || '');
const encSubj = encodeURIComponent(payload.title);
const waHref = `https://wa.me/?text=${encFull}`;
const tgHref = payload.url ? `https://t.me/share/url?url=${encUrl}&text=${encText}` : `https://t.me/share/url?text=${encText}`;
const xHref = payload.url ? `https://twitter.com/intent/tweet?text=${encText}&url=${encUrl}` : `https://twitter.com/intent/tweet?text=${encText}`;
const mailHref = `mailto:?subject=${encSubj}&body=${encFull}`;
const hasNative = typeof navigator.share === 'function';
const checkboxTitle = finishedSnap ? '🏆 Inclure mon bilan de partie finie' : '🏆 Inclure ma campagne en cours';
const checkboxDesc = finishedSnap
? `Ajoute votre résultat final (${escapeHTML(finishedSnap.countryName)}, Rang #${finishedSnap.rank || '—'}, Score ${finishedSnap.score.toLocaleString('fr-FR')} pts) et la carte bilan PNG.`
: `Ajoute votre pays (${escapeHTML(getPlayerDisplayName())}), votre rang mondial et la date actuelle au message.`;
body.innerHTML = `
<p style="font-size:13px;color:#CBD5E1;margin:0">${payload.isFinished
? 'Partagez le bilan complet de votre campagne terminée sur <strong style="color:#FFFFFF">Hégémonie 2026 : Ordre Mondial</strong> en texte ou en carte image HD.'
: 'Invitez vos amis à jouer à <strong style="color:#FFFFFF">Hégémonie 2026 : Ordre Mondial</strong> en partageant le lien du jeu ou le résumé de votre campagne.'}</p>
${hasCampaign ? `<label class="adv-rule-row" style="margin:0"><input type="checkbox" id="share-chk-campaign" ${_shareIncludeCampaign ? 'checked' : ''} /><div><strong>${checkboxTitle}</strong><span>${checkboxDesc}</span></div></label>` : ''}
${cardDataUrl ? `
<div class="share-card-preview-wrap">
<img src="${cardDataUrl}" alt="Carte bilan de partie finie" class="share-card-preview-img" />
</div>` : ''}
${payload.isWebHosted ? `
<div class="share-slug-row">
<label for="share-slug-input" class="share-slug-lbl">Nom du lien HTTPS</label>
<div class="share-slug-controls">
<input type="text" id="share-slug-input" class="share-slug-input" value="${escapeHTML(payload.slug)}" maxlength="48" placeholder="hegemonie-2026-ordre-mondial" />
<button type="button" class="btn-hud" id="btn-share-save-slug" style="padding:5px 10px;font-size:11px">Appliquer</button>
</div>
<span class="share-slug-hint">Identifiant public du lien : <strong>#${escapeHTML(payload.slug)}</strong> (le domaine d’hébergement reste attribué par la plateforme).</span>
</div>` : ''}
<div class="share-preview-box" id="share-preview-text">${escapeHTML(payload.fullText)}</div>
${payload.isWebHosted
? `<div class="share-url-row"><span>🔗</span><a class="share-url-txt" href="${escapeHTML(payload.url)}" title="${escapeHTML(payload.url)}">${escapeHTML(payload.displayLinkName)}</a><button type="button" class="btn-hud" id="btn-share-copy-url" style="padding:3px 9px;font-size:11px">Copier URL</button></div>`
: `<div class="share-url-row" style="color:#FDE68A;border-color:rgba(255,159,10,0.35)"><span>📁</span><span style="flex:1">Mode fichier local détecté : copiez le bilan ou téléchargez le fichier <strong>.html</strong> pour l’envoyer directement.</span></div>`}
<div class="share-actions-grid">
<button type="button" class="btn-hud primary" id="btn-share-native" style="min-height:42px;justify-content:center">${hasNative ? '📤 Partager maintenant' : (payload.isFinished ? '📋 Copier le bilan complet' : '📋 Copier le message complet')}</button>
<button type="button" class="btn-hud" id="btn-share-copy-all" style="min-height:42px;justify-content:center">${payload.isFinished ? '📋 Copier le bilan' : '📋 Copier l’invitation'}</button>
</div>
${payload.isFinished ? `<button type="button" class="btn-hud end-share-btn" id="btn-share-download-png" style="min-height:40px;width:100%;justify-content:center">🖼️ Télécharger la carte bilan (.png)</button>` : ''}
<div class="share-social-row">
<a class="share-social-btn" href="${waHref}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>
<a class="share-social-btn" href="${tgHref}" target="_blank" rel="noopener noreferrer">✈️ Telegram</a>
<a class="share-social-btn" href="${xHref}" target="_blank" rel="noopener noreferrer">𝕏 Partager</a>
<a class="share-social-btn" href="${mailHref}">✉️ E-mail</a>
</div>
${!payload.isWebHosted ? `<button type="button" class="btn-hud" id="btn-share-download-html" style="min-height:40px;width:100%;justify-content:center">💾 Télécharger le jeu autonome (.html) à envoyer</button>` : ''}
`;
const chk = document.getElementById('share-chk-campaign');
if (chk) {
chk.onchange = () => {
SFX.click();
_shareIncludeCampaign = Boolean(chk.checked);
renderShareModal();
};
}
const slugInput = document.getElementById('share-slug-input');
const slugBtn = document.getElementById('btn-share-save-slug');
const applySlug = () => {
if (!slugInput) return;
const nextSlug = sanitizeShareSlug(slugInput.value);
try { localStorage.setItem(SHARE_LINK_SLUG_KEY, nextSlug); } catch (_) {}
syncBrowserUrlSlug(nextSlug);
SFX.good();
showToast('Nom du lien mis à jour', `#${nextSlug}`, 'good', '🔗', 2400);
renderShareModal();
};
if (slugBtn) slugBtn.addEventListener('click', applySlug);
if (slugInput) {
slugInput.addEventListener('keydown', e => {
if (e.key === 'Enter') {
e.preventDefault();
applySlug();
}
});
}
document.getElementById('btn-share-native')?.addEventListener('click', () => {
SFX.click();
triggerNativeGameShare(hasCampaign && _shareIncludeCampaign, _shareModalMode);
});
document.getElementById('btn-share-copy-all')?.addEventListener('click', async () => {
const ok = await copyTextToClipboard(payload.fullText);
if (ok) {
SFX.good();
showToast(payload.isFinished ? 'Bilan copié' : 'Invitation copiée', 'Message prêt à coller sur Discord, WhatsApp ou SMS.', 'good', '📋', 2800);
} else {
SFX.bad();
}
});
document.getElementById('btn-share-download-png')?.addEventListener('click', () => {
downloadFinishedGameCardPng(payload.finishedSnap);
});
document.getElementById('btn-share-copy-url')?.addEventListener('click', async () => {
const ok = await copyTextToClipboard(payload.url);
if (ok) {
SFX.good();
showToast('Lien copié', payload.url, 'good', '🔗', 2600);
}
});
document.getElementById('btn-share-download-html')?.addEventListener('click', () => {
exportGameHtmlForSharing();
});
}
function openShareModal(mode = 'auto') {
SFX.click();
_shareModalMode = (typeof mode === 'string') ? mode : 'auto';
if (_shareModalMode === 'ended') _shareIncludeCampaign = true;
renderShareModal();
openModal('modal-share');
}
document.getElementById('mm-settings')?.addEventListener('click', openSettingsModal);
function syncOfflineModeUI() {
const on = isOfflineModeEnabled();
const netDown = navigator.onLine === false;
window.__HEGEMONIE_OFFLINE_MODE__ = on;
document.body.classList.toggle('offline-mode-active', on);
const hudBadge = document.getElementById('hud-offline-badge');
if (hudBadge) hudBadge.style.display = on ? 'inline-flex' : 'none';
const mmBtn = document.getElementById('mm-offline');
const mmLbl = document.getElementById('mm-offline-lbl');
const mmSub = document.getElementById('mm-offline-sub');
if (mmBtn) {
mmBtn.classList.toggle('offline-on', on);
mmBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
}
if (mmLbl) mmLbl.textContent = on ? '✈️ Mode Hors Ligne : ACTIVÉ' : '✈️ Mode Hors Ligne';
if (mmSub) mmSub.textContent = on
? (ATLAS_LOADED ? '100 % local · Atlas HD en cache' : '100 % local · Zéro réseau requis')
: (netDown ? 'Réseau absent · Cliquer pour verrouiller local' : 'Désactivé · Cliquer pour jouer 100 % local');
const setBtn = document.getElementById('set-btn-offline');
const setLbl = document.getElementById('set-offline-lbl');
const setSub = document.getElementById('set-offline-sub');
if (setBtn) {
setBtn.classList.toggle('offline-on', on);
setBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
}
if (setLbl) setLbl.textContent = on ? '✈️ Hors Ligne : ACTIVÉ' : '✈️ Mode Hors Ligne';
if (setSub) setSub.textContent = on
? '100 % local · Sync Cloud en pause'
: 'Désactivé · Cliquer pour activer';
const mobBtn = document.getElementById('mob-act-offline');
const mobLbl = document.getElementById('mob-offline-lbl');
const mobSub = document.getElementById('mob-offline-sub');
if (mobBtn) {
mobBtn.classList.toggle('offline-on', on);
mobBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
}
if (mobLbl) mobLbl.textContent = on ? '✈️ Mode Hors Ligne : Activé' : '✈️ Mode Hors Ligne';
if (mobSub) mobSub.textContent = on ? '100 % local' : 'Désactivé';
try { renderLiveFpsMonitorUI(); } catch (_) {}
}
async function toggleOfflineMode(forceState = null) {
const next = typeof forceState === 'boolean' ? forceState : !_offlineModeEnabled;
if (next && !ATLAS_LOADED && navigator.onLine !== false) {
try { await loadNaturalEarthAtlas(true); } catch (_) {}
}
_offlineModeEnabled = next;
window.__HEGEMONIE_OFFLINE_MODE__ = next;
try {
localStorage.setItem(OFFLINE_MODE_STORAGE_KEY, next ? '1' : '0');
} catch (_) {}
syncOfflineModeUI();
SFX.click();
if (next) {
showToast(
'Mode Hors Ligne activé',
ATLAS_LOADED
? 'Atlas HD en cache local · Aucune requête réseau · Sauvegardes 100 % locales.'
: 'Mode 100 % local actif (carte vectorielle + sauvegardes navigateur & JSON).',
'good',
'✈️',
3600
);
} else {
showToast(
'Mode En Ligne rétabli',
'Téléchargement de l’Atlas HD Natural Earth à nouveau autorisé (sauvegardes 100 % locales).',
'info',
'🌐',
2800
);
if (!ATLAS_LOADED && navigator.onLine !== false) {
loadNaturalEarthAtlas(true);
}
}
if (typeof renderCloudAuthUI === 'function') {
try { renderCloudAuthUI(); } catch (_) {}
}
}
window.addEventListener('offline', () => {
syncOfflineModeUI();
showToast('Connexion perdue', 'Le jeu continue sans interruption en local (sauvegardes conservées).', 'warn', '✈️', 3200);
});
window.addEventListener('online', () => {
syncOfflineModeUI();
if (!_offlineModeEnabled && !ATLAS_LOADED) {
loadNaturalEarthAtlas(true);
}
});
document.getElementById('mm-offline')?.addEventListener('click', () => toggleOfflineMode());
document.getElementById('set-btn-offline')?.addEventListener('click', () => toggleOfflineMode());
document.getElementById('mob-act-offline')?.addEventListener('click', () => { toggleOfflineMode(); closeMobileMoreSheet(); });
document.getElementById('hud-offline-badge')?.addEventListener('click', () => toggleOfflineMode(false));

const PC_CACHE_STORAGE_KEY = 'hegemonie2026_pc_cache_v1';
const PC_CACHE_BUCKET_NAME = 'hegemonie-pc-files-v2';
const PC_CACHE_LEGACY_BUCKET = 'hegemonie-pc-files-v1';
let _pcCacheBusy = false;
let _pcWarmToken = 0;
function readPcCachePref() {
try {
const raw = localStorage.getItem(PC_CACHE_STORAGE_KEY);
if (!raw) return { enabled: false, tier: 'balanced', cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache' };
const parsed = JSON.parse(raw);
return {
enabled: Boolean(parsed.enabled),
tier: parsed.tier || 'balanced',
cachedCount: Number(parsed.cachedCount) || 0,
totalBytes: Number(parsed.totalBytes) || 0,
persisted: Boolean(parsed.persisted),
backend: parsed.backend || 'cache',
updatedAt: Number(parsed.updatedAt) || 0
};
} catch (_) {
return { enabled: false, tier: 'balanced', cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache' };
}
}
function writePcCachePref(pref) {
try { localStorage.setItem(PC_CACHE_STORAGE_KEY, JSON.stringify(pref)); } catch (_) {}
}
function writeAtlasToIndexedDbSafe(key, data) {
return new Promise(resolve => {
if (typeof indexedDB === 'undefined' || !data) { resolve(false); return; }
try {
const req = indexedDB.open('hegemonie2026_atlas_cache_v1', 1);
req.onupgradeneeded = () => {
const db = req.result;
if (!db.objectStoreNames.contains('atlas')) db.createObjectStore('atlas');
};
req.onsuccess = () => {
const db = req.result;
let done = false;
const finish = (ok) => {
if (done) return;
done = true;
try { db.close(); } catch (_) {}
resolve(ok);
};
db.onversionchange = () => { try { db.close(); } catch (_) {} };
try {
const tx = db.transaction('atlas', 'readwrite');
tx.objectStore('atlas').put(data, key);
tx.oncomplete = () => finish(true);
tx.onerror = () => finish(false);
tx.onabort = () => finish(false);
} catch (_) { finish(false); }
};
req.onerror = () => resolve(false);
req.onblocked = () => resolve(false);
} catch (_) { resolve(false); }
});
}
function hasIndexedDbAtlasSafe() {
return new Promise(resolve => {
if (typeof indexedDB === 'undefined') { resolve(false); return; }
try {
const req = indexedDB.open('hegemonie2026_atlas_cache_v1', 1);
req.onupgradeneeded = () => {
const db = req.result;
if (!db.objectStoreNames.contains('atlas')) db.createObjectStore('atlas');
};
req.onsuccess = () => {
const db = req.result;
let done = false;
const finish = (ok) => {
if (done) return;
done = true;
try { db.close(); } catch (_) {}
resolve(ok);
};
db.onversionchange = () => { try { db.close(); } catch (_) {} };
try {
const tx = db.transaction('atlas', 'readonly');
const cntReq = tx.objectStore('atlas').count();
cntReq.onsuccess = () => finish((cntReq.result || 0) > 0);
cntReq.onerror = () => finish(false);
tx.onabort = () => finish(false);
} catch (_) { finish(false); }
};
req.onerror = () => resolve(false);
req.onblocked = () => resolve(false);
} catch (_) { resolve(false); }
});
}
async function detectPcCacheProfile() {
const ramGb = Number(navigator.deviceMemory) || 0;
const cores = Number(navigator.hardwareConcurrency) || 4;
let freeMb = 0;
let quotaMb = 0;
try {
if (navigator.storage && typeof navigator.storage.estimate === 'function') {
const est = await navigator.storage.estimate();
const q = Number(est && est.quota) || 0;
const u = Number(est && est.usage) || 0;
quotaMb = Math.round(q / (1024 * 1024));
freeMb = Math.max(0, Math.round((q - u) / (1024 * 1024)));
}
} catch (_) {}
const isTouchSmall = window.innerWidth <= 768 && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
let tier = 'balanced';
let label = 'PC Standard';
let maxFlagSprites = 1600;
let maxRouteGeomCache = 900;
let maxFileSizeMb = 25;
let maxTotalCacheMb = 128;
let includeAtlas50 = true;
let includeAppAssets = true;
if ((ramGb > 0 && ramGb < 4) || cores <= 2 || (freeMb > 0 && freeMb < 120) || (isTouchSmall && ramGb > 0 && ramGb <= 4)) {
tier = 'eco';
label = 'PC Léger / Éco';
maxFlagSprites = 800;
maxRouteGeomCache = 400;
maxFileSizeMb = 12;
maxTotalCacheMb = 48;
includeAtlas50 = freeMb === 0 || freeMb >= 80;
includeAppAssets = true;
} else if ((ramGb >= 8 && cores >= 6) || (!ramGb && cores >= 8 && !isTouchSmall) || (ramGb >= 8 && freeMb >= 1024)) {
tier = 'ultra';
label = 'PC Puissant · Complet';
maxFlagSprites = 3200;
maxRouteGeomCache = 1800;
maxFileSizeMb = 64;
maxTotalCacheMb = 384;
includeAtlas50 = true;
includeAppAssets = true;
}
if (freeMb > 0) {
maxTotalCacheMb = Math.max(16, Math.min(maxTotalCacheMb, Math.floor(freeMb * 0.35)));
maxFileSizeMb = Math.max(8, Math.min(maxFileSizeMb, Math.floor(maxTotalCacheMb * 0.5)));
}
const hwSummary = `${ramGb > 0 ? `${ramGb} Go RAM · ` : ''}${cores} cœurs${freeMb > 0 ? ` · ${freeMb >= 1024 ? `${(freeMb / 1024).toFixed(1)} Go` : `${freeMb} Mo`} libres` : ''}`;
return { tier, label, ramGb, cores, freeMb, quotaMb, maxFlagSprites, maxRouteGeomCache, maxFileSizeMb, maxTotalCacheMb, includeAtlas50, includeAppAssets, hwSummary };
}
function applyPcCacheMemoryLimits(profile, enabled) {
window.__HEGEMONIE_PC_CACHE_LIMITS__ = {
enabled: Boolean(enabled),
tier: profile ? profile.tier : 'balanced',
maxFlagSprites: enabled && profile ? profile.maxFlagSprites : 1600,
maxRouteGeomCache: enabled && profile ? profile.maxRouteGeomCache : 512,
maxFileSizeBytes: (profile ? profile.maxFileSizeMb : 25) * 1024 * 1024,
maxTotalCacheBytes: (profile ? profile.maxTotalCacheMb : 128) * 1024 * 1024
};
}
function formatCacheBytesFr(bytes) {
if (!bytes || bytes <= 0) return '0 Ko';
if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}
async function verifyActualPcCacheState(pref) {
if (!pref || !pref.enabled) return pref;
try {
if (pref.backend === 'idb') {
const hasIdb = await hasIndexedDbAtlasSafe();
if (!hasIdb) {
const reset = { enabled: false, tier: pref.tier, cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache', updatedAt: Date.now() };
writePcCachePref(reset);
return reset;
}
return pref;
}
if (typeof caches !== 'undefined' && typeof caches.open === 'function') {
const cache = await caches.open(PC_CACHE_BUCKET_NAME);
const keys = await cache.keys();
if (!keys || keys.length === 0) {
const hasIdb = await hasIndexedDbAtlasSafe();
if (!hasIdb) {
const reset = { enabled: false, tier: pref.tier, cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache', updatedAt: Date.now() };
writePcCachePref(reset);
return reset;
}
}
}
} catch (_) {}
return pref;
}
async function syncPcCacheUI() {
const btn = document.getElementById('set-btn-pc-cache');
const lbl = document.getElementById('set-pc-cache-lbl');
const sub = document.getElementById('set-pc-cache-sub');
let pref = readPcCachePref();
if (!_pcCacheBusy && pref.enabled) {
pref = await verifyActualPcCacheState(pref);
}
const profile = await detectPcCacheProfile();
applyPcCacheMemoryLimits(profile, pref.enabled);
if (!btn || !lbl || !sub) return;
btn.classList.toggle('cache-on', pref.enabled);
btn.setAttribute('aria-pressed', pref.enabled ? 'true' : 'false');
btn.disabled = _pcCacheBusy;
if (_pcCacheBusy) {
lbl.textContent = '⏳ Mise en cache adaptée au PC…';
sub.textContent = `${profile.label} (max ${profile.maxFileSizeMb} Mo/fichier · ${profile.hwSummary})`;
return;
}
if (pref.enabled) {
const sizeTxt = pref.totalBytes > 0 ? ` · ${formatCacheBytesFr(pref.totalBytes)}` : '';
const lockTxt = pref.persisted ? ' · Persistant' : '';
const modeTxt = pref.backend === 'idb' ? ' · IndexedDB' : '';
lbl.textContent = `💿 Cache PC : ACTIVÉ (${profile.label})`;
sub.textContent = `${pref.cachedCount} fichier(s)${sizeTxt} / ${profile.maxTotalCacheMb} Mo (max ${profile.maxFileSizeMb} Mo/f)${modeTxt}${lockTxt} · Cliquer pour vider`;
} else {
lbl.textContent = '💿 Garder les fichiers en cache (PC)';
sub.textContent = `${profile.label} · jusqu’à ${profile.maxFileSizeMb} Mo/fichier (${profile.maxTotalCacheMb} Mo max) · ${profile.hwSummary}`;
}
}
function isSafeCacheableAssetUrl(absUrl, origin) {
if (!absUrl || absUrl.origin !== origin) return false;
const p = absUrl.pathname || '';
const q = absUrl.search || '';
if (p.includes('/@vite') || p.includes('/@fs') || p.includes('/@id') || p.includes('/@react-refresh')) return false;
if (p.startsWith('/src/') || p.includes('/node_modules/') || p.includes('hot-update')) return false;
if (q.includes('t=') || q.includes('import') || q.includes('direct')) return false;
return true;
}
function collectAdaptiveCacheUrls(profile) {
const urls = new Set();
const origin = window.location.origin;
const addRel = (p) => {
try {
const abs = new URL(p, window.location.href);
if (isSafeCacheableAssetUrl(abs, origin)) urls.add(abs.href);
} catch (_) {}
};
addRel('/atlas/countries-110m.json');
if (profile.includeAtlas50) {
addRel('/atlas/countries-50m.json');
}
if (profile.includeAppAssets) {
addRel('/icon.svg');
addRel('/apple-touch-icon.png');
addRel('/pwa-192x192.png');
addRel('/pwa-512x512.png');
if (profile.tier === 'ultra') {
addRel('/pwa-maskable-512x512.png');
}
try {
document.querySelectorAll('script[src], link[rel="stylesheet"][href], link[rel="modulepreload"][href], link[rel="preload"][href], link[rel="manifest"][href]').forEach(node => {
const raw = node.getAttribute('src') || node.getAttribute('href');
if (raw) addRel(raw);
});
if (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function') {
const entries = performance.getEntriesByType('resource') || [];
for (let i = 0; i < entries.length; i++) {
const name = entries[i] && entries[i].name;
if (!name) continue;
if (/\/(?:assets|atlas)\/[^\s]+\.(?:js|css|json|svg|png|webp|woff2|wasm)(?:\?.*)?$/i.test(name)) {
addRel(name);
}
}
}
} catch (_) {}
}
return Array.from(urls);
}
function isResponseValidForCacheUrl(urlStr, resp) {
if (!resp || resp.status !== 200 || resp.type === 'opaque') return false;
const ctype = ((resp.headers && resp.headers.get('content-type')) || '').toLowerCase();
const cleanPath = (urlStr || '').split('?')[0].toLowerCase();
if (cleanPath.endsWith('.json') || cleanPath.endsWith('.webmanifest')) {
return !ctype.includes('text/html');
}
if (cleanPath.endsWith('.js') || cleanPath.endsWith('.mjs')) {
return !ctype.includes('text/html');
}
if (cleanPath.endsWith('.css')) {
return ctype.includes('text/css') || !ctype.includes('text/html');
}
if (cleanPath.endsWith('.png') || cleanPath.endsWith('.svg') || cleanPath.endsWith('.webp') || cleanPath.endsWith('.ico')) {
return ctype.includes('image/') || !ctype.includes('text/html');
}
return true;
}
async function fetchWithCacheTimeout(url, timeoutMs = 8000) {
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
try {
return await fetch(url, ctrl ? { cache: 'default', signal: ctrl.signal } : { cache: 'default' });
} catch (_) {
return null;
} finally {
if (timer) clearTimeout(timer);
}
}
function warmFlagSpritesIncremental(limitCount) {
if (typeof getFlagSprite !== 'function' || typeof COUNTRIES_DEF === 'undefined') return;
const token = ++_pcWarmToken;
const total = Math.min(limitCount, COUNTRIES_DEF.length);
let idx = 0;
const step = () => {
if (token !== _pcWarmToken) return;
const end = Math.min(total, idx + 8);
for (; idx < end; idx++) {
try { getFlagSprite(COUNTRIES_DEF[idx].id); } catch (_) {}
}
if (idx < total) setTimeout(step, 24);
};
setTimeout(step, 40);
}
async function togglePcAdaptiveCache(forceState) {
if (_pcCacheBusy) return;
const cur = readPcCachePref();
const nextEnabled = typeof forceState === 'boolean' ? forceState : !cur.enabled;
_pcCacheBusy = true;
await syncPcCacheUI();
try {
const profile = await detectPcCacheProfile();
if (!nextEnabled) {
_pcWarmToken++;
if (typeof caches !== 'undefined' && typeof caches.delete === 'function') {
try { await caches.delete(PC_CACHE_BUCKET_NAME); } catch (_) {}
try { await caches.delete(PC_CACHE_LEGACY_BUCKET); } catch (_) {}
}
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
applyPcCacheMemoryLimits(profile, false);
writePcCachePref({ enabled: false, tier: profile.tier, cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache', updatedAt: Date.now() });
SFX.click();
showToast('Cache fichiers PC désactivé', 'Les fichiers en cache dédiés ont été purgés pour libérer l’espace disque.', 'info', '🧹', 3600);
} else {
const urls = collectAdaptiveCacheUrls(profile);
const maxFileBytes = (profile.maxFileSizeMb || 25) * 1024 * 1024;
const maxTotalBytes = (profile.maxTotalCacheMb || 128) * 1024 * 1024;
let cachedCount = 0;
let totalBytes = 0;
let persisted = false;
let cacheApiAvailable = false;
let cache = null;
if (typeof caches !== 'undefined' && typeof caches.open === 'function') {
try {
try { await caches.delete(PC_CACHE_LEGACY_BUCKET); } catch (_) {}
cache = await caches.open(PC_CACHE_BUCKET_NAME);
cacheApiAvailable = Boolean(cache);
} catch (_) {
cache = null;
cacheApiAvailable = false;
}
}
for (let i = 0; i < urls.length; i++) {
const url = urls[i];
try {
const resp = await fetchWithCacheTimeout(url, 8000);
if (!isResponseValidForCacheUrl(url, resp)) continue;
const buf = await resp.clone().arrayBuffer();
const fileSize = buf.byteLength || 0;
if (fileSize <= 0 || fileSize > maxFileBytes) continue;
if (totalBytes + fileSize > maxTotalBytes) continue;
let storedThisFile = false;
// Mirror atlas JSON into IndexedDB after verifying valid TopoJSON structure
const isAtlas110 = url.includes('/atlas/countries-110m.json');
const isAtlas50 = url.includes('/atlas/countries-50m.json');
if (isAtlas110 || isAtlas50) {
try {
const text = new TextDecoder('utf-8').decode(buf);
const parsed = JSON.parse(text);
if (!parsed || !parsed.objects || !parsed.objects.countries) continue;
const okIdb = await writeAtlasToIndexedDbSafe(isAtlas50 ? 'countries-50m-v2' : 'countries-110m-v2', parsed);
if (okIdb) storedThisFile = true;
} catch (_) {
continue;
}
}
if (cacheApiAvailable && cache) {
try {
await cache.put(url, resp);
storedThisFile = true;
} catch (_) {}
}
if (storedThisFile) {
totalBytes += fileSize;
cachedCount++;
}
} catch (_) {}
}
try {
if (navigator.storage && typeof navigator.storage.persist === 'function') {
persisted = Boolean(await navigator.storage.persist());
}
} catch (_) {}
if (cachedCount === 0) {
applyPcCacheMemoryLimits(profile, false);
writePcCachePref({ enabled: false, tier: profile.tier, cachedCount: 0, totalBytes: 0, persisted: false, backend: 'cache', updatedAt: Date.now() });
showToast('Mise en cache impossible', 'Le navigateur bloque le stockage local dans ce contexte (navigation privée ou iframe restreinte).', 'warn', '⚠️', 4400);
} else {
const backend = cacheApiAvailable ? 'cache' : 'idb';
applyPcCacheMemoryLimits(profile, true);
const warmLimit = profile.tier === 'ultra' ? 140 : profile.tier === 'balanced' ? 60 : 24;
warmFlagSpritesIncremental(warmLimit);
writePcCachePref({ enabled: true, tier: profile.tier, cachedCount, totalBytes, persisted, backend, updatedAt: Date.now() });
SFX.good();
showToast(
`Cache PC activé (${profile.label})`,
`${cachedCount} fichier(s) validés et mis en cache (${formatCacheBytesFr(totalBytes)} · max ${profile.maxFileSizeMb} Mo/f)${persisted ? ' · stockage persistant' : ''}.`,
'good',
'💿',
4800
);
}
}
} finally {
_pcCacheBusy = false;
await syncPcCacheUI();
}
}
document.getElementById('set-btn-pc-cache')?.addEventListener('click', () => {
togglePcAdaptiveCache();
});
syncPcCacheUI();

function toggleInfraLayer() {
state.showInfraLayer = !state.showInfraLayer;
SFX.click();
const btn = document.getElementById('btn-infra-layer');
if (btn) {
btn.classList.toggle('active', state.showInfraLayer);
btn.setAttribute('aria-pressed', state.showInfraLayer ? 'true' : 'false');
}
markMapDirty();
showToast(
state.showInfraLayer ? 'Calque Câbles & Infrastructures activé' : 'Calque Infrastructures masqué',
state.showInfraLayer ? `Cliquez n’importe où sur les ${getAllInfraCorridors().length} câbles fibre, HVDC, pipelines et dorsales quantiques pour moderniser, écouter (SIGINT), blinder ou saboter.` : 'Toujours accessible en mode Logistique ou dans État de la Nation → Économie.',
'info', '🔌', 3200
);
}
document.getElementById('btn-infra-layer')?.addEventListener('click', toggleInfraLayer);
function toggleEncirclementLayer() {
state.showEncirclementLayer = state.showEncirclementLayer === false ? true : false;
SFX.click();
const btn = document.getElementById('btn-encircle-layer');
if (btn) {
btn.classList.toggle('active', state.showEncirclementLayer !== false);
btn.setAttribute('aria-pressed', state.showEncirclementLayer !== false ? 'true' : 'false');
}
markMapDirty();
if (typeof invalidateMinimapCache === 'function') invalidateMinimapCache();
showToast(
state.showEncirclementLayer !== false ? 'Couche Encerclement Tactique activée' : 'Couche Encerclement masquée',
state.showEncirclementLayer !== false
? 'Affiche en temps réel les poches encerclées, tenailles en formation et comptes à rebours de liquidation.'
: 'Appuyez sur Z ou ↪️ Poches pour réafficher les zones d’encerclement.',
'info', '↪️', 3000
);
}
document.getElementById('btn-encircle-layer')?.addEventListener('click', toggleEncirclementLayer);
document.getElementById('mm-challenges')?.addEventListener('click', () => openChallengesModal('list'));
document.getElementById('mob-act-challenges')?.addEventListener('click', () => { closeMobileMoreSheet(); openChallengesModal('list'); });
document.querySelectorAll('[data-chal-tab]').forEach(btn => {
btn.addEventListener('click', () => { SFX.click(); renderChallengesModal(btn.dataset.chalTab); });
});
const sliderSfxEl = document.getElementById('slider-sfx-vol');
if (sliderSfxEl) {
sliderSfxEl.addEventListener('input', () => {
const pct = Number(sliderSfxEl.value) || 0;
SFX.setSfxVolume(pct / 100);
const lb = document.getElementById('lbl-sfx-vol');
if (lb) lb.textContent = `${pct} %`;
});
sliderSfxEl.addEventListener('change', () => { if (!SFX.muted && SFX.sfxVol > 0) SFX.click(); });
}
const sliderAmbEl = document.getElementById('slider-amb-vol');
if (sliderAmbEl) {
sliderAmbEl.addEventListener('input', () => {
const pct = Number(sliderAmbEl.value) || 0;
SFX.ensureAmbientUnlocked();
SFX.setAmbientVolume(pct / 100);
const lb = document.getElementById('lbl-amb-vol');
if (lb) lb.textContent = `${pct} %`;
});
}
const sliderAnthemEl = document.getElementById('slider-anthem-vol');
if (sliderAnthemEl) {
sliderAnthemEl.addEventListener('input', () => {
const pct = Number(sliderAnthemEl.value) || 0;
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.setMusicVolume(pct / 100);
const lb = document.getElementById('lbl-anthem-vol');
if (lb) lb.textContent = `${pct} %`;
});
}
const sliderStingerEl = document.getElementById('slider-stinger-vol');
if (sliderStingerEl) {
sliderStingerEl.addEventListener('input', () => {
const pct = Number(sliderStingerEl.value) || 0;
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.setStingerVolume(pct / 100);
const lb = document.getElementById('lbl-stinger-vol');
if (lb) lb.textContent = `${pct} %`;
});
sliderStingerEl.addEventListener('change', () => {
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.unlockAudioFromGesture();
IdeologyAudioManager.playTransitionJingle(state.regime || 'centre', state.playerId || 'FR');
}
});
}
document.querySelectorAll('[data-anthem-mode]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.setPlayMode(btn.dataset.anthemMode);
}
renderSettingsModalUI();
});
});
document.getElementById('btn-anthem-bed-toggle')?.addEventListener('click', () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.setAmbientBedEnabled === 'function') {
const cur = IdeologyAudioManager.getState().prefs.ambientBedEnabled !== false;
IdeologyAudioManager.setAmbientBedEnabled(!cur);
SFX.ensureAmbientUnlocked();
SFX.applyAmbientParams();
}
renderSettingsModalUI();
});
document.getElementById('btn-dynamic-vol-toggle')?.addEventListener('click', () => {
if (typeof SFX !== 'undefined' && typeof SFX.setDynamicVolume === 'function') {
SFX.setDynamicVolume(!(SFX.dynamicVolume !== false));
}
if (typeof SFX !== 'undefined' && typeof SFX.uiClick === 'function') SFX.uiClick('toggle');
renderSettingsModalUI();
});
document.getElementById('btn-anthem-ai-toggle')?.addEventListener('click', () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
const cur = IdeologyAudioManager.getState().prefs.aiAutoPreview;
IdeologyAudioManager.setAiAutoPreview(!cur);
}
renderSettingsModalUI();
});
document.getElementById('sel-anthem-ai-sec')?.addEventListener('change', evt => {
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.setAiPreviewSec(Number(evt.target.value) || 6);
}
});
document.getElementById('btn-anthem-stop-settings')?.addEventListener('click', () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.stop(0.3);
});
document.getElementById('btn-open-anthem-studio')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-settings');
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.openAnthemStudio(state.playerId, state.regime);
});
document.getElementById('btn-anp-stop')?.addEventListener('click', () => {
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.stop(0.3);
});
document.getElementById('btn-anp-studio')?.addEventListener('click', () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
const cur = IdeologyAudioManager.getState().current;
IdeologyAudioManager.openAnthemStudio(cur ? cur.countryId : state.playerId, cur ? cur.ideology : state.regime);
}
});
document.getElementById('rab-btn-close')?.addEventListener('click', () => {
if (typeof IdeologyAudioManager !== 'undefined') IdeologyAudioManager.hideRegimeChangeBanner();
});
(function updateChallengesMenuSub() {
const sub = document.getElementById('mm-challenges-sub');
if (!sub) return;
const pan = readPantheonData();
const cnt = Object.keys(pan.medals || {}).length;
sub.textContent = cnt > 0 ? `${cnt} / ${CHALLENGES_DEF.length} défis réussis · Record ${pan.bestScore} pts` : '8 défis scénarisés · Médailles & Records';
})();

document.getElementById('mm-share')?.addEventListener('click', openShareModal);
document.getElementById('set-btn-share')?.addEventListener('click', () => { closeModal('modal-settings'); openShareModal(); });
document.getElementById('mob-act-share')?.addEventListener('click', () => { closeMobileMoreSheet(); openShareModal(); });
document.getElementById('mob-act-settings')?.addEventListener('click', () => {
closeMobileMoreSheet();
openSettingsModal();
});
document.getElementById('set-btn-resume')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-settings');
if (!state.started || state.ended) {
resetToStartScreen(false);
}
});
document.getElementById('set-btn-saves')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-settings');
openSavesModal(state.started && !state.ended ? 'save' : 'load');
});
document.getElementById('set-btn-tutorial')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-settings');
openTutorialModal(0);
});
document.getElementById('set-btn-finish-game')?.addEventListener('click', () => {
closeModal('modal-settings');
if (typeof openConfirmEndGameModal === 'function') openConfirmEndGameModal();
});
document.getElementById('set-btn-quit')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-settings');
if (state.started && !state.ended) {
openConfirmMenuModal();
} else {
showMainMenu();
}
});
document.getElementById('btn-gfx-reset-auto')?.addEventListener('click', () => {
SFX.click();
applyAutoDetectedGraphics(true, true);
});
document.querySelectorAll('#gfx-preset-grid [data-gfx-preset]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
applyGraphicsPreset(btn.dataset.gfxPreset);
});
});
document.querySelectorAll('#gfx-fps-target-group [data-fps-target]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
const val = Number(btn.dataset.fpsTarget) || 60;
gfxSettings.autoMode = false;
gfxSettings.targetFps = val;
if (gfxSettings.preset !== 'max' || val < 120) gfxSettings.preset = 'custom';
saveGraphicsSettings();
applyGraphicsSettingsToDOM();
if (typeof showToast === 'function') {
showToast(`Cadence cible : ${val} FPS`, gfxSettings.adaptiveFluidity ? 'Fluidité Adaptative (Auto-FPS) active.' : 'Cadence fixe appliquée.', 'info', '⚡', 2400);
}
});
});
document.querySelectorAll('#gfx-toggle-list [data-gfx-toggle]').forEach(btn => {
btn.addEventListener('click', () => {
const key = btn.dataset.gfxToggle;
if (key === 'physicalFx') {
gfxSettings.physicalFx = gfxSettings.physicalFx === false;
FX.enabled = gfxSettings.physicalFx;
SFX.click();
saveGraphicsSettings();
applyGraphicsSettingsToDOM(true);
return;
}
SFX.click();
gfxSettings[key] = !gfxSettings[key];
if (key === 'reducedMotion' && typeof a11ySettings !== 'undefined') {
a11ySettings.reducedMotion = Boolean(gfxSettings.reducedMotion);
saveA11ySettings();
}
if (key !== 'fpsHud' && key !== 'adaptiveFluidity') {
gfxSettings.autoMode = false;
gfxSettings.preset = 'custom';
}
saveGraphicsSettings();
applyGraphicsSettingsToDOM();
renderLiveFpsMonitorUI();
});
});
if (_fpsPillEl) {
_fpsPillEl.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
if (!_fpsPopEl) return;
const willOpen = !_fpsPopEl.classList.contains('open');
_fpsPopEl.classList.toggle('open', willOpen);
_fpsPillEl.classList.toggle('active', willOpen);
if (willOpen) renderLiveFpsMonitorUI();
});
}
document.getElementById('btn-close-fps-pop')?.addEventListener('click', () => {
SFX.click();
if (_fpsPopEl) _fpsPopEl.classList.remove('open');
if (_fpsPillEl) _fpsPillEl.classList.remove('active');
});
document.getElementById('btn-fps-calibrate')?.addEventListener('click', () => {
SFX.click();
startLiveFpsCalibration();
});
document.getElementById('btn-settings-fps-calibrate')?.addEventListener('click', () => {
SFX.click();
startLiveFpsCalibration();
});
document.getElementById('btn-fps-toggle-auto')?.addEventListener('click', () => {
SFX.click();
gfxSettings.adaptiveFluidity = !gfxSettings.adaptiveFluidity;
if (gfxSettings.adaptiveFluidity) {
gfxSettings.autoMode = true;
}
logFpsAutoEvent(gfxSettings.adaptiveFluidity ? '🤖 Qualité automatique par FPS réactivée.' : '✋ Qualité automatique par FPS mise en pause.');
saveGraphicsSettings();
applyGraphicsSettingsToDOM();
renderLiveFpsMonitorUI();
});
document.getElementById('btn-fps-open-settings')?.addEventListener('click', () => {
openSettingsModal();
});
window.addEventListener('online', () => { renderLiveFpsMonitorUI(); saveOnlineFpsProfile(true); });
window.addEventListener('offline', () => { renderLiveFpsMonitorUI(); saveOnlineFpsProfile(true); });
const TUT_PROGRESS_KEY = 'hegemonie_tut_progress_v2';
function loadTutProgress() {
try {
const raw = localStorage.getItem(TUT_PROGRESS_KEY);
if (!raw) return { visited: [], tourDone: false, bannerDismissed: false };
const parsed = JSON.parse(raw);
return {
visited: Array.isArray(parsed.visited) ? parsed.visited : [],
tourDone: Boolean(parsed.tourDone),
bannerDismissed: Boolean(parsed.bannerDismissed)
};
} catch (_) {
return { visited: [], tourDone: false, bannerDismissed: false };
}
}
function saveTutProgress(prog) {
try { localStorage.setItem(TUT_PROGRESS_KEY, JSON.stringify(prog)); } catch (_) {}
}
let tutProgress = loadTutProgress();

const TUTORIAL_STEPS = [
{
id: 'basics',
tag: '01. Objectifs & Jauges',
pill: '1. Bases',
title: 'Prenez la tête de l’une des 249 nations et maintenez l’équilibre',
intro: 'Chaque tour correspond à 1 mois de mandat face à 248 intelligences artificielles autonomes. Le jeu a été rééquilibré avec une exigence accrue : surveillez vos 5 jauges vitales et votre déficit avant qu’une spirale de crise ne s’enclenche.',
diagramType: 'gauges',
cards: [
{ title: '⚖️ Les 5 Jauges Vitales', text: 'Popularité, PIB, Pouvoir d’achat, Budget et Armée s’affichent en permanence. Si une jauge critique tombe à 0 %, votre régime vacille (révolution, défaut de paiement ou effondrement).' },
{ title: '🏆 3 Voies de Victoire', text: 'Devenez la puissance #1 mondiale, contrôlez 18 nations (conquêtes ou vassaux) ou dominez 4 continents grâce à vos alliances, blocs militaires et programme spatial.' },
{ title: '🧬 Trait National Unique', text: 'Chacune des 249 nations possède un avantage passif réel (détroits, puces IA, hydrocarbures, finance, Kourou, terres rares) visible sur sa fiche.' },
{ title: '⚖️ Difficulté & Rigueur', text: 'Les dépenses militaires, la dette publique et l’inflation pèsent chaque mois. Un PIB élevé en temps de paix génère un excédent budgétaire précieux pour vos réformes.' }
],
tip: 'Conseil premier mandat : commencez avec une puissance équilibrée (France, Canada, Japon ou Brésil) en difficulté Normale, et maintenez votre PIB au-dessus de 50 % pour dégager un excédent mensuel.'
},
{
id: 'decisions',
tag: '02. Décisions & Mandat',
pill: '2. Décisions',
title: 'Gouvernez mois par mois via le Conseil Stratégique',
intro: 'Dans le panneau Conseil (à droite sur ordinateur, tiroir inférieur sur mobile), votre cabinet vous soumet chaque mois une crise, une réforme ou une dépêche géopolitique urgente.',
cards: [
{ title: '📜 Choix sans spoiler', text: 'Chaque décision influe sur vos 5 jauges, votre orientation idéologique, votre majorité parlementaire et vos relations étrangères. Lisez bien le contexte avant de trancher.' },
{ title: '🗳️ Élections & Régime', text: 'En démocratie, un scrutin a lieu tous les 4 ans (48 tours). Vous pouvez aussi modifier votre régime politique et votre cap dans État de la Nation (touche E).' },
{ title: '💰 Politique Fiscale & Marchés', text: 'Ajustez votre cap fiscal (Austérité, Équilibre, Relance) et suivez le tableau Macro 10 ans (PIB & inflation) ainsi que les 4 indices mondiaux (Pétrole, Puces, Céréales, Terres Rares).' },
{ title: '🔬 R&D & Course à l’Espace', text: 'Investissez dans 9 technologies, des Grands Projets nationaux et les 4 jalons spatiaux jusqu’à la Mission Habitée vers Mars.' }
],
tip: 'Certaines idéologies verrouillent automatiquement des leviers fiscaux ou entrepreneuriaux — consultez le chapitre 4 pour voir chaque régime en détail.'
},
{
id: 'logistics',
tag: '03. Ports, Hubs & Logistique',
pill: '3. Ports & Flux',
title: 'Exploitez vos Ports, Aéroports, Terminaux et 10 Détroits',
intro: 'L’atlas mondial simule les flux réels par mer, rail et air. Cliquez directement sur les icônes de Ports, Aéroports, Terminaux ou Détroits sur la carte pour ouvrir leurs statistiques logistiques et agir.',
diagramType: 'logistics',
cards: [
{ title: '🏗️ Gestion des Ports Maritimes', text: 'Cliquez sur une icône de port (🏗️) pour consulter le trafic de conteneurs, la fluidité maritime, les corridors actifs, améliorer le port en Eau Profonde ou réparer un sabotage.' },
{ title: '✈️ Aéroports & 🚂 Terminaux Rail', text: 'Les corridors aériens (Ciel Ouvert) et ferroviaires complètent vos routes maritimes et réduisent votre vulnérabilité si un détroit est bloqué.' },
{ title: '⚓ 10 Détroits & Blocus', text: 'Suez, Ormuz, Malacca, Panama, Gibraltar… Contrôler un détroit rapporte +1,5 % Budget/mois. Un blocus (🚫) détourne ou étrangle les échanges mondiaux.' },
{ title: '🔌 Câbles Sous-Marins (I)', text: 'Activez la couche Câbles pour surveiller les dorsales internet, pipelines et réseaux HVDC, et bâtir vos propres infrastructures souveraines.' }
],
tip: 'Passez la carte en mode Logistique (⚓) pour voir immédiatement tous les détroits, blocus actifs et artères maritimes critiques.'
},
{
id: 'corporations',
tag: '04. Entreprises & Idéologie',
pill: '4. Entreprises',
title: 'Champions Nationaux, concurrence tech et transformation idéologique',
intro: 'Dans État de la Nation → Économie & Entreprises, vos Champions Nationaux innovent, affrontent des rivaux étrangers et traversent parfois des phases de difficulté. Votre idéologie transforme directement leur statut et verrouille certains leviers.',
diagramType: 'ideology',
cards: [
{ title: '⚡ Concurrence & Tech au Journal', text: 'Vos champions livrent une bataille R&D contre des groupes rivaux internationaux. Leurs percées technologiques et lancements majeurs sont publiés dans le Journal Mondial (J).' },
{ title: '📉 Phases de Difficulté & Sauvetage', text: 'Une entreprise fragilisée ou en crise perd des parts de marché et pèse sur votre Bourse. Lancez une restructuration, une offensive R&D ou un plan de redressement.' },
{ title: '🧭 Transformation par Idéologie', text: 'Votre régime modifie automatiquement la fiscalité, la productivité et la forme juridique des entreprises (ex. Combinats d’État en Communisme, allègement fiscal en Libéralisme).' },
{ title: '🔒 Leviers Verrouillés par le Régime', text: 'Lorsque l’idéologie dirige les entreprises (ex. Communisme, Libéralisme, Anarchisme), les parties régies par le dogme (privatisation, nationalisation ou fiscalité) sont verrouillées : il faut changer d’idéologie pour les modifier.' }
],
tip: 'Testez le simulateur ci-dessous pour comparer les bonus de productivité, la fiscalité et les verrous exacts de chaque idéologie.'
},
{
id: 'atlas',
tag: '05. Atlas 249 Pays & Filtres',
pill: '5. Atlas & Radar',
title: 'Lisez l’échiquier mondial grâce aux 8 filtres et au Radar',
intro: 'Déplacez la carte à l’infini vers l’est ou l’ouest, zoomez jusqu’à 20×, centrez sur un continent ou recherchez instantanément l’une des 249 nations avec / ou F.',
cards: [
{ title: '🎨 8 Filtres Cartographiques', text: 'Alternez entre Politique, Idéologies, Diplomatie, Blocs, Puissance, Dette Publique, Logistique et Tactique (T) pour diagnostiquer le monde en un coup d’œil.' },
{ title: '📡 Radar Mondial (M)', text: 'Cliquez ou glissez sur la minicarte en bas à droite pour déplacer la caméra ; basculez le radar entre Géopolitique, Fronts actifs et Détroits.' },
{ title: '🔍 Recherche 249 Pays (F ou /)', text: 'Tapez le nom d’un pays, d’une capitale ou d’un code ISO (ex. Singapour, JP, Fidji) pour centrer la caméra et ouvrir sa fiche diplomatique.' },
{ title: '👁️ Vue Épurée (V) & Grand Écran (G)', text: 'Masquez les filtres de carte avec V ou passez le planisphère en plein écran sur PC avec G pour observer vos corridors et fronts sans encombrement.' }
],
tip: 'Appuyez sur H à tout moment pour recentrer la caméra sur votre capitale, ou sur Tab pour sauter directement d’un front de guerre au suivant.'
},
{
id: 'diplomacy',
tag: '06. Diplomatie, Blocs & ONU',
pill: '6. Diplomatie',
title: 'Alliances, Prêt-Bail, guerre économique et Conseils Continentaux',
intro: 'Cliquez sur n’importe laquelle des 248 nations étrangères pour ouvrir son panneau d’inspection à 4 onglets : Diplomatie & Guerre, Commerce & Douanes, Services Secrets et Pertes.',
cards: [
{ title: '🤝 Accords, Alliances & Article 5', text: 'Les accords commerciaux stimulent PIB et corridors maritimes. Les blocs militaires (OTAN, BRICS+ ou votre propre bloc) accordent +15 % de défense mutuelle et l’Article 5.' },
{ title: '🎖️ Prêt-Bail & Médiation de Paix', text: 'Cliquez sur un belligérant étranger pour livrer des armes par Prêt-Bail ou négocier un cessez-le-feu international (+8 Rayonnement et baisse de tension DEFCON).' },
{ title: '🏛️ ONU & 5 Conseils Continentaux', text: 'Votez des résolutions à l’Assemblée Générale et accédez aux Conseils Continentaux dès que vous contrôlez un territoire sur le continent concerné.' },
{ title: '🕵️ Espionnage & Piège de la Dette', text: 'Financez des cyberattaques, sabotez une infrastructure ou rachetez la dette d’un État fragile pour le vassaliser pacifiquement.' }
],
tip: 'Surveillez votre niveau de Menace (expansion agressive) dans le bandeau supérieur : au-delà de 65, une Coalition d’Endiguement peut se former contre vous.'
},
{
id: 'warfare',
tag: '07. Guerre 3 Secteurs & DEFCON',
pill: '7. Guerre',
title: 'Manœuvrez sur 3 ailes, créez des encerclements et gardez vos flancs',
intro: 'Ouvrez la Salle d’Opérations (touche W ou bouton État-Major). Chaque conflit se joue sur 3 secteurs réels (Aile Nord A, Centre B, Aile Sud C) ancrés sur vos frontières.',
diagramType: 'warfare',
cards: [
{ title: '⚔️ 3 Secteurs & Contre-Invasion', text: 'Répartissez 100 % de vos forces et ordres entre A, B et C. Laisser une aile dégarnie permet à l’ennemi de percer et d’envahir votre propre territoire !' },
{ title: '↪️ Encerclement Automatique', text: 'Lorsque vos deux ailes dépassent nettement le centre ennemi (tenaille) ou que le centre perce entre deux ailes, la poche se referme automatiquement avec lourdes pertes adverses.' },
{ title: '🎖️ Points PC & Interarmées', text: 'Dépensez vos Points de Commandement (PC) dans des frappes aériennes, ponts logistiques, débarquements amphibies ou barrages d’artillerie.' },
{ title: '☢️ Horloge DEFCON & Paix', text: 'À la victoire, choisissez Annexion, Vassalisation, Réparations ou Démilitarisation. Évitez de faire tomber le DEFCON à 1 sous peine d’escalade nucléaire.' }
],
tip: 'En temps de guerre, utilisez l’onglet Tactique (T) sur la carte pour voir les flèches de poussée, les poches d’encerclement (Z) et rééquilibrer vos secteurs en 1 clic.'
},
{
id: 'comfort',
tag: '08. Mobile, Sauvegardes & Raccourcis',
pill: '8. Pratique',
title: 'Jouez fluidement sur PC comme sur mobile et archivez vos campagnes',
intro: 'L’interface s’adapte intégralement au tactile (dock inférieur, tiroirs glissables, pincer pour zoomer) comme au clavier sur ordinateur, avec sauvegardes locales et export JSON portable.',
diagramType: 'shortcuts',
cards: [
{ title: '📱 Commandes Mobile & Tactile', text: 'Glissez avec 1 doigt pour déplacer la carte, pincez avec 2 doigts pour zoomer, utilisez le dock en bas (Carte · Conseil · Nation · Journal · Plus) et tirez les tiroirs vers le bas pour fermer.' },
{ title: '💾 3 Emplacements & Coffre JSON', text: 'Sauvegardez jusqu’à 3 campagnes + sauvegarde automatique, ou exportez/importez un fichier .json complet depuis le Coffre Local.' },
{ title: '♿ Accessibilité & Graphismes Auto', text: 'Palettes daltonisme Okabe-Ito, hachures cartographiques, police dyslexie, taille du texte jusqu’à 132 % et adaptation automatique des FPS.' },
{ title: '🧭 Conseiller Stratégique', text: 'En cas de doute en pleine partie, cliquez sur Conseiller (🧭) en haut de l’écran : il détecte vos urgences prioritaires et propose des actions en 1 clic.' }
],
tip: 'Vous pouvez relancer la Visite Guidée en Direct (7 étapes sur l’interface réelle) à tout moment grâce au bouton bleu en haut de cette fenêtre.'
}
];

const TUT_LOGISTICS_NODES = {
port: {
icon: '🏗️',
label: 'Port Maritime',
summary: 'Cliquez sur une icône 🏗️ sur la carte pour ouvrir les statistiques maritimes détaillées : volume de fret, corridors actifs, fluidité, agrandissement en Eau Profonde (Niv. 2) ou réparation rapide en cas de sabotage.'
},
air: {
icon: '✈️',
label: 'Aéroport International',
summary: 'Les hubs aériens ✈️ assurent les liaisons Ciel Ouvert et le fret haute valeur (puces, pharmacie). Ils contournent les blocus maritimes mais restent sensibles aux fermetures d’espace aérien et aux conflits.'
},
rail: {
icon: '🚂',
label: 'Terminal Ferroviaire',
summary: 'Les terminaux ferroviaires 🚂 relient les puissances continentales voisines. Fiables et rapides sur terre, leurs lignes traversent les pays de transit amis et souffrent si un voisin ferme sa frontière.'
},
strait: {
icon: '⚓',
label: 'Détroit Stratégique',
summary: 'Les 10 détroits mondiaux (⚓ Suez, Ormuz, Malacca, Panama, Gibraltar…) rapportent +1,5 % Budget/mois à leur contrôleur. Cliquez dessus pour imposer ou lever un blocus naval (🚫).'
}
};

const TUT_IDEOLOGY_OPTIONS = [
{ id: 'communiste', label: '🚩 Communisme' },
{ id: 'droite', label: '💼 Libéralisme' },
{ id: 'gauche', label: '🤝 Gauche' },
{ id: 'souverainiste', label: '🛡️ Souverainisme' },
{ id: 'fasciste', label: '⚙️ Corporatisme' },
{ id: 'monarchie', label: '👑 Monarchie' },
{ id: 'anarchiste', label: '✊ Anarchisme' }
];

let tutStepIdx = 0;
let tutSelectedHubKey = 'port';
let tutSelectedIdeoKey = 'communiste';
let tutSearchQuery = '';

function markTutStepVisited(idx) {
const st = TUTORIAL_STEPS[idx];
if (!st) return;
if (!tutProgress.visited.includes(st.id)) {
tutProgress.visited.push(st.id);
saveTutProgress(tutProgress);
}
const readEl = document.getElementById('tut-read-count');
if (readEl) readEl.textContent = `${tutProgress.visited.length} / ${TUTORIAL_STEPS.length} lus`;
}

function renderTutInteractiveDiagram(step) {
if (!step || !step.diagramType) return '';
if (step.diagramType === 'gauges') {
return `
<div class="tut-diagram">
  <div class="tut-diagram-head">
    <span class="tut-diagram-title">Repères des seuils critiques (5 Jauges)</span>
    <span class="tut-diagram-sub tabular">0 % → 100 %</span>
  </div>
  <div class="tut-gauge-demo-grid">
    <div class="tut-gauge-zone danger">
      <strong>0 % – 20 % · Danger vital</strong>
      <span>Risque de révolution, défaut budgétaire, effondrement militaire ou perte du pouvoir.</span>
    </div>
    <div class="tut-gauge-zone warn">
      <strong>21 % – 49 % · Fragilité</strong>
      <span>Marge de manœuvre réduite : surveillez l’inflation, les grèves et la pression rivale.</span>
    </div>
    <div class="tut-gauge-zone safe">
      <strong>50 % – 100 % · Puissance</strong>
      <span>PIB ≥ 50 % en paix = excédent budgétaire mensuel automatique et forte crédibilité.</span>
    </div>
  </div>
</div>`;
}
if (step.diagramType === 'logistics') {
const cur = TUT_LOGISTICS_NODES[tutSelectedHubKey] || TUT_LOGISTICS_NODES.port;
return `
<div class="tut-diagram">
  <div class="tut-diagram-head">
    <span class="tut-diagram-title">Légende interactive de la carte logistique</span>
    <span class="tut-diagram-sub">Cliquez sur un symbole pour voir son rôle</span>
  </div>
  <div class="tut-hub-btn-row" role="tablist" aria-label="Symboles logistiques">
    ${Object.keys(TUT_LOGISTICS_NODES).map(key => {
      const n = TUT_LOGISTICS_NODES[key];
      return `<button type="button" class="tut-hub-demo-btn ${key === tutSelectedHubKey ? 'active' : ''}" data-tut-hub="${key}">${n.icon} ${n.label}</button>`;
    }).join('')}
  </div>
  <div class="tut-hub-detail">
    <strong>${cur.icon} ${cur.label} :</strong> ${cur.summary}
  </div>
</div>`;
}
if (step.diagramType === 'ideology') {
const mode = (typeof getCorporateIdeologyMode === 'function')
  ? getCorporateIdeologyMode(tutSelectedIdeoKey)
  : { label: 'Régime mixte', taxRatePct: 26, stateProdPct: 8, privateProdPct: 8, ownershipIcon: '🏢', ownershipLabel: 'Mixte', desc: '' };
const locks = (typeof getCorporateIdeologyLocks === 'function')
  ? getCorporateIdeologyLocks(tutSelectedIdeoKey)
  : { governsCompanies: false, lockedParts: [] };
const prodTxt = mode.stateProdPct >= mode.privateProdPct
  ? `${mode.stateProdPct >= 0 ? '+' : ''}${mode.stateProdPct} % État`
  : `${mode.privateProdPct >= 0 ? '+' : ''}${mode.privateProdPct} % Privé`;
const locksHtml = (locks.governsCompanies && Array.isArray(locks.lockedParts) && locks.lockedParts.length > 0)
  ? `<div class="tut-ideo-locks"><strong>Dirigé par l’idéologie :</strong> ${locks.lockedParts.join(' · ')} (changez d’idéologie pour déverrouiller).</div>`
  : `<div class="tut-ideo-locks free"><strong>Gestion souple :</strong> privatisation, nationalisation et fiscalité restent ajustables librement.</div>`;
return `
<div class="tut-diagram">
  <div class="tut-diagram-head">
    <span class="tut-diagram-title">Aperçu réel : impact de l’idéologie sur vos entreprises</span>
    <span class="tut-diagram-sub">Données exactes du moteur</span>
  </div>
  <div class="tut-ideo-tabs" role="tablist" aria-label="Idéologies d'entreprise">
    ${TUT_IDEOLOGY_OPTIONS.map(opt => `
      <button type="button" class="tut-ideo-tab ${opt.id === tutSelectedIdeoKey ? 'active' : ''}" data-tut-ideo="${opt.id}">${opt.label}</button>
    `).join('')}
  </div>
  <div class="tut-ideo-card">
    <div style="font-size:12.5px;font-weight:700;color:#FFFFFF">${mode.ownershipIcon} ${mode.label}</div>
    <div class="tut-ideo-metrics">
      <div class="tut-ideo-metric"><small>Statut imposé</small><strong>${mode.ownershipLabel}</strong></div>
      <div class="tut-ideo-metric"><small>Fiscalité sociétés</small><strong class="tabular">${mode.taxRatePct} %</strong></div>
      <div class="tut-ideo-metric"><small>Bonus productivité</small><strong class="tabular">${prodTxt}</strong></div>
    </div>
    <div style="font-size:12px;color:#CBD5E1;line-height:1.42">${mode.desc}</div>
    ${locksHtml}
  </div>
</div>`;
}
if (step.diagramType === 'warfare') {
return `
<div class="tut-diagram">
  <div class="tut-diagram-head">
    <span class="tut-diagram-title">Schéma tactique : manœuvre en tenaille &amp; encerclement</span>
    <span class="tut-diagram-sub">3 secteurs synchronisés (A · B · C)</span>
  </div>
  <div class="tut-war-svg-wrap">
    <svg viewBox="0 0 640 162" role="img" aria-label="Schéma des 3 secteurs Nord, Centre et Sud formant un encerclement">
      <rect x="0" y="0" width="640" height="162" fill="#071020" />
      <line x1="320" y1="14" x2="320" y2="148" stroke="rgba(148,163,184,0.28)" stroke-dasharray="5 5" stroke-width="1.5" />
      <rect x="20" y="18" width="136" height="36" rx="8" fill="rgba(10,132,255,0.22)" stroke="#38BDF8" stroke-width="1.4" />
      <text x="88" y="34" fill="#E0F2FE" font-size="11.5" font-weight="700" text-anchor="middle">A · Aile Nord (40 %)</text>
      <text x="88" y="47" fill="#7DD3FC" font-size="10" text-anchor="middle">Offensive rapide</text>
      <rect x="20" y="63" width="136" height="36" rx="8" fill="rgba(10,132,255,0.12)" stroke="rgba(148,163,184,0.45)" stroke-width="1.2" />
      <text x="88" y="79" fill="#E2E8F0" font-size="11.5" font-weight="700" text-anchor="middle">B · Centre (20 %)</text>
      <text x="88" y="92" fill="#94A3B8" font-size="10" text-anchor="middle">Fixation défensive</text>
      <rect x="20" y="108" width="136" height="36" rx="8" fill="rgba(10,132,255,0.22)" stroke="#38BDF8" stroke-width="1.4" />
      <text x="88" y="124" fill="#E0F2FE" font-size="11.5" font-weight="700" text-anchor="middle">C · Aile Sud (40 %)</text>
      <text x="88" y="137" fill="#7DD3FC" font-size="10" text-anchor="middle">Offensive rapide</text>
      <path d="M164 36 C 275 30, 355 28, 430 62" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" />
      <polygon points="436,65 422,64 428,53" fill="#38BDF8" />
      <path d="M164 126 C 275 132, 355 134, 430 100" fill="none" stroke="#38BDF8" stroke-width="3" stroke-linecap="round" />
      <polygon points="436,97 428,109 422,98" fill="#38BDF8" />
      <ellipse cx="445" cy="81" rx="78" ry="30" fill="rgba(251,113,133,0.18)" stroke="#FB7185" stroke-width="1.8" stroke-dasharray="6 4" />
      <text x="445" y="78" fill="#FECDD3" font-size="12" font-weight="700" text-anchor="middle">Poche encerclée</text>
      <text x="445" y="94" fill="#FDA4AF" font-size="10.2" text-anchor="middle">Ravitaillement coupé · Pertes ×2</text>
      <text x="582" y="34" fill="#94A3B8" font-size="10" text-anchor="middle">Attention :</text>
      <text x="582" y="49" fill="#FDE68A" font-size="10.2" font-weight="700" text-anchor="middle">0 % sur une aile</text>
      <text x="582" y="63" fill="#FDE68A" font-size="10.2" text-anchor="middle">= contre-invasion</text>
    </svg>
  </div>
</div>`;
}
if (step.diagramType === 'shortcuts') {
return `
<div class="tut-diagram">
  <div class="tut-diagram-head">
    <span class="tut-diagram-title">Raccourcis clavier essentiels (PC)</span>
    <span class="tut-diagram-sub">Appuyez sur ? pour la liste complète</span>
  </div>
  <div class="tut-kbd-mini">
    <div class="tut-kbd-item"><span>État de la Nation &amp; Entreprises</span><kbd>E</kbd></div>
    <div class="tut-kbd-item"><span>Salle d’Opérations (QG Guerre)</span><kbd>W</kbd></div>
    <div class="tut-kbd-item"><span>Rechercher parmi 249 pays</span><kbd>F /</kbd></div>
    <div class="tut-kbd-item"><span>Mode Tactique / Fronts</span><kbd>T</kbd></div>
    <div class="tut-kbd-item"><span>Recentrer sur votre capitale</span><kbd>H</kbd></div>
    <div class="tut-kbd-item"><span>Afficher / masquer le Radar</span><kbd>M</kbd></div>
    <div class="tut-kbd-item"><span>Bourse, Dette &amp; Fonds</span><kbd>K</kbd></div>
    <div class="tut-kbd-item"><span>Journal / Chronique</span><kbd>J / C</kbd></div>
  </div>
</div>`;
}
return '';
}

function renderTutorialSearchResults(query) {
const stageEl = document.getElementById('tut-stage');
const progressWrap = document.getElementById('tut-progress-wrap');
if (progressWrap) progressWrap.style.display = 'none';
if (!stageEl) return;
const q = query.trim().toLowerCase();
const hits = [];
TUTORIAL_STEPS.forEach((st, idx) => {
const inHeader = (`${st.tag} ${st.title} ${st.intro} ${st.tip}`).toLowerCase().includes(q);
if (inHeader) {
hits.push({ idx, chapter: st.tag, title: st.title, text: st.intro });
}
st.cards.forEach(c => {
if ((`${c.title} ${c.text}`).toLowerCase().includes(q)) {
hits.push({ idx, chapter: st.tag, title: c.title, text: c.text });
}
});
});
if (hits.length === 0) {
stageEl.innerHTML = `
<div class="tut-stage-title">Aucun résultat pour « ${escapeHTML(query)} »</div>
<p class="tut-stage-intro">Essayez un autre mot-clé comme <strong>port</strong>, <strong>idéologie</strong>, <strong>entreprise</strong>, <strong>encerclement</strong>, <strong>DEFCON</strong>, <strong>détroit</strong> ou <strong>mobile</strong>.</p>
`;
return;
}
stageEl.innerHTML = `
<div class="tut-stage-title">${hits.length} résultat${hits.length > 1 ? 's' : ''} trouvé${hits.length > 1 ? 's' : ''}</div>
<div class="tut-search-list">
  ${hits.slice(0, 12).map(h => `
    <button type="button" class="tut-search-hit" data-tut-jump="${h.idx}">
      <span class="tut-search-hit-meta">${escapeHTML(h.chapter)} · Ouvrir le chapitre →</span>
      <strong>${escapeHTML(h.title)}</strong>
      <p>${escapeHTML(h.text)}</p>
    </button>
  `).join('')}
</div>
`;
stageEl.querySelectorAll('[data-tut-jump]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
tutStepIdx = Number(btn.dataset.tutJump) || 0;
tutSearchQuery = '';
const inp = document.getElementById('tut-search-input');
const clr = document.getElementById('tut-search-clear');
if (inp) inp.value = '';
if (clr) clr.hidden = true;
renderTutorialStep();
});
});
}

function renderTutorialStep() {
const launchLbl = document.getElementById('tut-btn-launch-tour-lbl');
if (launchLbl) {
launchLbl.textContent = (state.started && !state.ended)
  ? 'Lancer la visite guidée en direct (7 étapes)'
  : 'Lancer la visite guidée (partie d’essai France)';
}
if (tutSearchQuery.trim().length >= 2) {
renderTutorialSearchResults(tutSearchQuery);
return;
}
const progressWrap = document.getElementById('tut-progress-wrap');
if (progressWrap) progressWrap.style.display = '';
const step = TUTORIAL_STEPS[tutStepIdx] || TUTORIAL_STEPS[0];
const total = TUTORIAL_STEPS.length;
markTutStepVisited(tutStepIdx);
const counterEl = document.getElementById('tut-step-counter');
const tagEl = document.getElementById('tut-step-tag');
const fillEl = document.getElementById('tut-progress-fill');
const pillsEl = document.getElementById('tut-step-pills');
const stageEl = document.getElementById('tut-stage');
const prevBtn = document.getElementById('tut-btn-prev');
const nextBtn = document.getElementById('tut-btn-next');
if (counterEl) counterEl.textContent = `Chapitre ${tutStepIdx + 1} / ${total}`;
if (tagEl) tagEl.textContent = step.tag;
if (fillEl) fillEl.style.width = `${Math.round(((tutStepIdx + 1) / total) * 100)}%`;
if (pillsEl) {
pillsEl.innerHTML = TUTORIAL_STEPS.map((st, idx) => {
const isVisited = tutProgress.visited.includes(st.id);
return `
<button type="button" role="tab" aria-selected="${idx === tutStepIdx ? 'true' : 'false'}" class="tut-step-pill ${idx === tutStepIdx ? 'active' : ''} ${isVisited ? 'visited' : ''}" data-tut-idx="${idx}">
  <span>${st.pill}</span>
  <span class="tut-pill-check" aria-hidden="true">${isVisited ? '✓' : '·'}</span>
</button>`;
}).join('');
pillsEl.querySelectorAll('[data-tut-idx]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
tutStepIdx = Number(btn.dataset.tutIdx) || 0;
renderTutorialStep();
});
});
const activePill = pillsEl.querySelector('.tut-step-pill.active');
if (activePill && typeof activePill.scrollIntoView === 'function' && window.innerWidth <= 850) {
activePill.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
}
if (stageEl) {
stageEl.innerHTML = `
<div class="tut-stage-title">${step.title}</div>
<p class="tut-stage-intro">${step.intro}</p>
${renderTutInteractiveDiagram(step)}
<div class="tut-cards-grid">
  ${step.cards.map(c => `
    <div class="tut-card">
      <strong>${c.title}</strong>
      <p>${c.text}</p>
    </div>
  `).join('')}
</div>
<div class="tut-tip-box"><span aria-hidden="true">💡</span><span>${step.tip}</span></div>
`;
stageEl.scrollTop = 0;
stageEl.querySelectorAll('[data-tut-hub]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
tutSelectedHubKey = btn.dataset.tutHub || 'port';
renderTutorialStep();
});
});
stageEl.querySelectorAll('[data-tut-ideo]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
tutSelectedIdeoKey = btn.dataset.tutIdeo || 'communiste';
renderTutorialStep();
});
});
}
if (prevBtn) {
prevBtn.disabled = tutStepIdx <= 0;
prevBtn.style.opacity = tutStepIdx <= 0 ? '0.45' : '1';
}
if (nextBtn) {
if (tutStepIdx >= total - 1) {
nextBtn.textContent = state.started && !state.ended ? '✓ Reprendre la Partie' : 'Choisir une Nation (249 Pays)';
} else {
nextBtn.textContent = 'Suivant →';
}
}
}

function openTutorialModal(startIdx = 0) {
SFX.click();
stopInteractiveTour(true);
closeMobileHudMenu();
tutSearchQuery = '';
const inp = document.getElementById('tut-search-input');
const clr = document.getElementById('tut-search-clear');
if (inp) inp.value = '';
if (clr) clr.hidden = true;
tutStepIdx = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, startIdx));
renderTutorialStep();
openModal('modal-tutorial');
}

/* ============================================================================
   LIVE INTERACTIVE SPOTLIGHT TOUR (7 étapes directement sur l'interface réelle)
   ============================================================================ */
const LIVE_TOUR_STEPS = [
{
id: 'gauges',
kicker: 'Jauges Vitales',
title: 'Surveillez vos 5 Jauges Vitales',
body: 'Popularité, PIB, Pouvoir d’achat, Budget et Armée dictent la survie de votre État. Si une jauge atteint 0 %, une crise majeure éclate. En paix, un PIB ≥ 50 % génère automatiquement un excédent budgétaire.',
mission: 'Astuce interactive : cliquez sur n’importe quelle jauge pour ouvrir son diagnostic détaillé.',
missionDoneText: '✓ Diagnostic de jauge consulté !',
desktopSelectors: ['.hud-gauges', '#gauge-box-pib'],
mobileSelectors: ['.hud-top-row', '.sidebar-gauges-strip'],
manualChapterIdx: 0,
onEnter: () => {
if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') setBottomSheetState('collapsed');
}
},
{
id: 'atlas-ports',
kicker: 'Atlas & Ports',
title: 'Explorez 249 pays et cliquez sur vos Ports (🏗️)',
body: 'Cliquez sur un pays pour ouvrir la diplomatie ou la guerre, et cliquez directement sur les icônes de Ports (🏗️), Aéroports (✈️), Terminaux (🚂) ou Détroits (⚓) pour voir leurs statistiques logistiques et flux commerciaux.',
mission: 'Vous pouvez tester le filtre Logistique ci-dessous pour mettre en valeur les détroits et routes maritimes.',
missionDoneText: '✓ Filtre Logistique activé sur la carte !',
quickActionLabel: '⚓ Tester le filtre Logistique sur la carte',
desktopSelectors: ['#map-mode-ctrl', '#map-frame'],
mobileSelectors: ['#btn-map-mode-toggle', '#map-frame'],
manualChapterIdx: 2,
onEnter: () => {
if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') setBottomSheetState('collapsed');
},
onQuickAction: () => {
if (typeof setMapMode === 'function') setMapMode(state.mapMode === 'logistics' ? 'political' : 'logistics');
markLiveTourMissionDone('atlas-ports');
}
},
{
id: 'decisions',
kicker: 'Tour par Tour',
title: 'Tranchez votre décision mensuelle',
body: 'Chaque carte du Conseil Stratégique fait avancer votre mandat d’un mois. Vos décisions influencent vos 5 jauges, vos relations étrangères et votre idéologie sans spoiler chiffré.',
mission: 'Essayez maintenant : choisissez une option dans la carte Conseil (ou passez à l’étape suivante).',
missionDoneText: '✓ Première décision mensuelle validée !',
desktopSelectors: ['#decision-card', '#deck-column'],
mobileSelectors: ['#mobile-card-fab', '#dock-btn-council'],
manualChapterIdx: 1,
onEnter: () => {
if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') setBottomSheetState('collapsed');
}
},
{
id: 'nation-corps',
kicker: 'Nation & Entreprises',
title: 'Gérez votre Idéologie et vos Champions Nationaux',
body: 'Dans État de la Nation (touche E), gérez votre régime, votre fiscalité, vos technologies et vos Champions Nationaux. Votre idéologie transforme vos entreprises (ex. Combinats d’État, baisse de taxes) et verrouille les leviers qu’elle régit.',
mission: 'Cliquez sur État de la Nation (ou le bouton ci-dessous) pour découvrir vos entreprises.',
missionDoneText: '✓ État de la Nation repéré !',
quickActionLabel: '🏛️ Aperçu : ouvrir État de la Nation',
desktopSelectors: ['#btn-nation'],
mobileSelectors: ['#dock-btn-nation'],
manualChapterIdx: 3,
onEnter: () => {
if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') setBottomSheetState('collapsed');
},
onQuickAction: () => {
markLiveTourMissionDone('nation-corps');
stopInteractiveTour(false);
if (typeof openNationModal === 'function') openNationModal('economy');
}
},
{
id: 'global-order',
kicker: 'Ordre Mondial & ONU',
title: 'DEFCON, Bourse, Continents & Sommet ONU',
body: 'Cette barre suit l’horloge DEFCON, votre Rayonnement culturel, votre indice boursier & dette publique, vos bonus continentaux et le Sommet de l’ONU (plus les 5 Conseils Continentaux).',
desktopSelectors: ['.global-order-strip', '#btn-un-summit'],
mobileSelectors: ['#btn-defcon-mobile', '.hud-mobile-quick'],
manualChapterIdx: 5
},
{
id: 'warfare',
kicker: 'Stratégie Militaire',
title: 'Quartier Général & Guerre 3 Secteurs (W)',
body: 'En conflit, commandez vos 3 ailes (Nord, Centre, Sud) : avancez vos deux flancs pour déclencher un encerclement automatique (↪️), dépensez vos Points PC et ne laissez jamais un secteur dégarni face aux contre-invasions.',
desktopSelectors: ['#pill-war-hq', '#hud-war-effort'],
mobileSelectors: ['#btn-war-mobile'],
manualChapterIdx: 6
},
{
id: 'advisor-finder',
kicker: 'Aide & Navigation',
title: 'Conseiller Stratégique, Recherche 249 pays & Radar',
body: 'Bloqué face à une crise ? Le Conseiller (🧭) identifie vos urgences en 1 clic. Utilisez la recherche (/ ou F) pour trouver n’importe quel pays, M pour le Radar et S pour vos sauvegardes locales ou JSON.',
desktopSelectors: ['#btn-advisor', '#map-finder-wrap'],
mobileSelectors: ['#btn-advisor-mobile', '#btn-map-finder'],
manualChapterIdx: 7
}
];

let liveTourActive = false;
let liveTourIdx = 0;
let liveTourCompletedSteps = new Set();
let liveTourRafId = 0;

function hideFirstCampaignTutBanner(persist = false) {
const banner = document.getElementById('tut-welcome-banner');
if (banner) banner.hidden = true;
if (persist) {
tutProgress.bannerDismissed = true;
saveTutProgress(tutProgress);
}
}

function maybeShowFirstCampaignTutBanner() {
if (liveTourActive || !state.started || state.ended) return;
if (tutProgress.tourDone || tutProgress.bannerDismissed) return;
const banner = document.getElementById('tut-welcome-banner');
if (banner) banner.hidden = false;
}

function resolveTourTargetEl(step) {
const isMobile = window.innerWidth <= 850;
const list = isMobile
  ? [...(step.mobileSelectors || []), ...(step.desktopSelectors || [])]
  : [...(step.desktopSelectors || []), ...(step.mobileSelectors || [])];
for (const sel of list) {
const el = document.querySelector(sel);
if (!el) continue;
const rect = el.getBoundingClientRect();
if (rect.width >= 16 && rect.height >= 16 && rect.bottom > 0 && rect.top < window.innerHeight) {
return el;
}
}
return null;
}

function positionTourSpotlight() {
if (!liveTourActive) return;
const step = LIVE_TOUR_STEPS[liveTourIdx];
const spotEl = document.getElementById('tut-tour-spotlight');
const cardEl = document.getElementById('tut-tour-card');
if (!step || !spotEl || !cardEl) return;
const vw = window.innerWidth;
const vh = window.innerHeight;
const target = resolveTourTargetEl(step);
const pad = 6;
let tx = vw / 2 - 90;
let ty = vh / 2 - 40;
let tw = 180;
let th = 80;
if (target) {
const r = target.getBoundingClientRect();
tx = Math.max(4, r.left - pad);
ty = Math.max(4, r.top - pad);
tw = Math.min(vw - 8 - tx, r.width + pad * 2);
th = Math.min(vh - 8 - ty, r.height + pad * 2);
spotEl.style.opacity = '1';
} else {
spotEl.style.opacity = '0';
}
spotEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
spotEl.style.width = `${Math.max(24, Math.round(tw))}px`;
spotEl.style.height = `${Math.max(24, Math.round(th))}px`;

const cw = cardEl.offsetWidth || Math.min(368, vw - 24);
const ch = cardEl.offsetHeight || 250;
const margin = 12;
let cx = (vw - cw) / 2;
let cy = (vh - ch) / 2;
if (vw <= 850) {
cx = Math.max(10, (vw - cw) / 2);
const targetMidY = ty + th / 2;
const safeBottom = vh - 76;
if (targetMidY > vh * 0.48) {
cy = Math.max(12, Math.min(ty - ch - 12, vh - ch - 80));
if (cy < 12) cy = 12;
} else {
cy = Math.min(safeBottom - ch, ty + th + 12);
if (cy + ch > safeBottom) cy = Math.max(12, safeBottom - ch);
}
} else if (target) {
const spaceBelow = vh - (ty + th) - margin;
const spaceAbove = ty - margin;
const spaceLeft = tx - margin;
const spaceRight = vw - (tx + tw) - margin;
if (spaceBelow >= ch + 10) {
cy = ty + th + 12;
cx = Math.min(vw - cw - margin, Math.max(margin, tx + tw / 2 - cw / 2));
} else if (spaceLeft >= cw + 14) {
cx = tx - cw - 14;
cy = Math.min(vh - ch - margin, Math.max(margin, ty + th / 2 - ch / 2));
} else if (spaceRight >= cw + 14) {
cx = tx + tw + 14;
cy = Math.min(vh - ch - margin, Math.max(margin, ty + th / 2 - ch / 2));
} else if (spaceAbove >= ch + 10) {
cy = ty - ch - 12;
cx = Math.min(vw - cw - margin, Math.max(margin, tx + tw / 2 - cw / 2));
} else {
cx = Math.min(vw - cw - margin, Math.max(margin, vw - cw - 20));
cy = Math.min(vh - ch - margin, Math.max(margin, vh - ch - 20));
}
}
cardEl.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
}

function scheduleTourReposition() {
if (!liveTourActive) return;
if (liveTourRafId) cancelAnimationFrame(liveTourRafId);
liveTourRafId = requestAnimationFrame(() => {
liveTourRafId = 0;
positionTourSpotlight();
});
}

function renderLiveTourStep() {
if (!liveTourActive) return;
const step = LIVE_TOUR_STEPS[liveTourIdx] || LIVE_TOUR_STEPS[0];
const total = LIVE_TOUR_STEPS.length;
if (typeof step.onEnter === 'function') step.onEnter();
const kickerEl = document.getElementById('tut-tour-kicker');
const fillEl = document.getElementById('tut-tour-fill');
const titleEl = document.getElementById('tut-tour-title');
const bodyEl = document.getElementById('tut-tour-body');
const missionEl = document.getElementById('tut-tour-mission');
const quickWrap = document.getElementById('tut-tour-quick-wrap');
const quickBtn = document.getElementById('tut-tour-quick-btn');
const prevBtn = document.getElementById('tut-tour-prev');
const nextBtn = document.getElementById('tut-tour-next');

if (kickerEl) kickerEl.textContent = `Visite guidée · Étape ${liveTourIdx + 1} / ${total} · ${step.kicker}`;
if (fillEl) fillEl.style.width = `${Math.round(((liveTourIdx + 1) / total) * 100)}%`;
if (titleEl) titleEl.textContent = step.title;
if (bodyEl) bodyEl.textContent = step.body;

const isDone = liveTourCompletedSteps.has(step.id);
if (missionEl) {
if (step.mission) {
missionEl.hidden = false;
missionEl.classList.toggle('done', isDone);
missionEl.textContent = isDone && step.missionDoneText ? step.missionDoneText : step.mission;
} else {
missionEl.hidden = true;
}
}
if (quickWrap && quickBtn) {
if (step.quickActionLabel) {
quickWrap.hidden = false;
quickBtn.textContent = step.quickActionLabel;
} else {
quickWrap.hidden = true;
}
}
if (prevBtn) {
prevBtn.disabled = liveTourIdx <= 0;
prevBtn.style.opacity = liveTourIdx <= 0 ? '0.45' : '1';
}
if (nextBtn) {
nextBtn.textContent = liveTourIdx >= total - 1 ? '✓ Terminer' : 'Suivant →';
}
scheduleTourReposition();
setTimeout(scheduleTourReposition, 180);
}

function markLiveTourMissionDone(stepId) {
if (!liveTourActive) return;
const cur = LIVE_TOUR_STEPS[liveTourIdx];
if (!cur || cur.id !== stepId) return;
if (!liveTourCompletedSteps.has(stepId)) {
liveTourCompletedSteps.add(stepId);
renderLiveTourStep();
}
}

function startInteractiveTour(stepIdx = 0) {
hideFirstCampaignTutBanner(true);
closeAllModals();
closeMobileHudMenu();
closeMobileMoreSheet();
if (!state.started || state.ended) {
state.playerId = 'FR';
state.orientation = 'centre';
state.difficulty = 'normal';
state.scenario = 'standard';
if (typeof startGame === 'function') startGame();
hideFirstCampaignTutBanner(true);
}
liveTourActive = true;
liveTourIdx = Math.max(0, Math.min(LIVE_TOUR_STEPS.length - 1, stepIdx));
const root = document.getElementById('tut-tour-root');
if (root) {
root.classList.add('active');
root.setAttribute('aria-hidden', 'false');
}
renderLiveTourStep();
}

function stopInteractiveTour(silent = false) {
if (!liveTourActive) return;
liveTourActive = false;
if (liveTourRafId) {
cancelAnimationFrame(liveTourRafId);
liveTourRafId = 0;
}
const root = document.getElementById('tut-tour-root');
if (root) {
root.classList.remove('active');
root.setAttribute('aria-hidden', 'true');
}
if (!silent) {
tutProgress.tourDone = true;
tutProgress.bannerDismissed = true;
saveTutProgress(tutProgress);
if (typeof showToast === 'function') {
showToast(
'Visite guidée terminée',
'Rouvrez le tutoriel ou relancez la visite guidée à tout moment depuis les Paramètres.',
'good',
'🎓',
4200,
true
);
}
}
}

document.getElementById('mm-tutorial')?.addEventListener('click', () => openTutorialModal(0));
document.getElementById('mob-act-tutorial')?.addEventListener('click', () => {
closeMobileMoreSheet();
openTutorialModal(0);
});
document.getElementById('tut-btn-launch-tour')?.addEventListener('click', () => {
SFX.click();
startInteractiveTour(0);
});
document.getElementById('tut-welcome-start')?.addEventListener('click', () => {
SFX.click();
startInteractiveTour(0);
});
document.getElementById('tut-welcome-manual')?.addEventListener('click', () => {
hideFirstCampaignTutBanner(true);
openTutorialModal(0);
});
document.getElementById('tut-welcome-dismiss')?.addEventListener('click', () => {
SFX.click();
hideFirstCampaignTutBanner(true);
});
document.getElementById('tut-search-input')?.addEventListener('input', evt => {
tutSearchQuery = evt.target.value || '';
const clr = document.getElementById('tut-search-clear');
if (clr) clr.hidden = tutSearchQuery.length === 0;
renderTutorialStep();
});
document.getElementById('tut-search-clear')?.addEventListener('click', () => {
SFX.click();
tutSearchQuery = '';
const inp = document.getElementById('tut-search-input');
const clr = document.getElementById('tut-search-clear');
if (inp) { inp.value = ''; inp.focus(); }
if (clr) clr.hidden = true;
renderTutorialStep();
});
document.getElementById('tut-btn-prev')?.addEventListener('click', () => {
if (tutStepIdx > 0) {
SFX.click();
tutStepIdx--;
renderTutorialStep();
}
});
document.getElementById('tut-btn-skip')?.addEventListener('click', () => {
SFX.click();
closeModal('modal-tutorial');
});
document.getElementById('tut-btn-next')?.addEventListener('click', () => {
SFX.click();
if (tutStepIdx < TUTORIAL_STEPS.length - 1) {
tutStepIdx++;
renderTutorialStep();
} else {
closeModal('modal-tutorial');
if (!state.started || state.ended) {
resetToStartScreen(false);
}
}
});
document.getElementById('tut-tour-prev')?.addEventListener('click', () => {
if (liveTourIdx > 0) {
SFX.click();
liveTourIdx--;
renderLiveTourStep();
}
});
document.getElementById('tut-tour-next')?.addEventListener('click', () => {
SFX.click();
if (liveTourIdx < LIVE_TOUR_STEPS.length - 1) {
liveTourIdx++;
renderLiveTourStep();
} else {
stopInteractiveTour(false);
}
});
document.getElementById('tut-tour-close')?.addEventListener('click', () => {
SFX.click();
stopInteractiveTour(false);
});
document.getElementById('tut-tour-open-manual')?.addEventListener('click', () => {
const cur = LIVE_TOUR_STEPS[liveTourIdx];
const chIdx = (cur && typeof cur.manualChapterIdx === 'number') ? cur.manualChapterIdx : 0;
stopInteractiveTour(true);
openTutorialModal(chIdx);
});
document.getElementById('tut-tour-quick-btn')?.addEventListener('click', () => {
SFX.click();
const cur = LIVE_TOUR_STEPS[liveTourIdx];
if (cur && typeof cur.onQuickAction === 'function') cur.onQuickAction();
});
document.addEventListener('click', evt => {
if (!liveTourActive) return;
const t = evt.target;
if (!t || typeof t.closest !== 'function') return;
if (t.closest('.gauge-item, .sidebar-gauge-btn')) markLiveTourMissionDone('gauges');
if (t.closest('#choices-list .choice-btn')) markLiveTourMissionDone('decisions');
if (t.closest('#btn-nation, #dock-btn-nation')) markLiveTourMissionDone('nation-corps');
}, true);
window.addEventListener('resize', scheduleTourReposition, { passive: true });
window.addEventListener('scroll', scheduleTourReposition, { passive: true, capture: true });
window.addEventListener('keydown', evt => {
if (liveTourActive) {
if (evt.key === 'Escape') {
evt.preventDefault();
stopInteractiveTour(false);
return;
}
if (evt.key === 'ArrowRight' && liveTourIdx < LIVE_TOUR_STEPS.length - 1) {
evt.preventDefault();
liveTourIdx++;
renderLiveTourStep();
return;
}
if (evt.key === 'ArrowLeft' && liveTourIdx > 0) {
evt.preventDefault();
liveTourIdx--;
renderLiveTourStep();
return;
}
}
const tutModal = document.getElementById('modal-tutorial');
if (!tutModal || !tutModal.classList.contains('open')) return;
if (document.activeElement && document.activeElement.id === 'tut-search-input') return;
if (evt.key === 'ArrowRight' && tutStepIdx < TUTORIAL_STEPS.length - 1) {
evt.preventDefault();
tutStepIdx++;
renderTutorialStep();
} else if (evt.key === 'ArrowLeft' && tutStepIdx > 0) {
evt.preventDefault();
tutStepIdx--;
renderTutorialStep();
}
});
document.body.classList.remove('mode-start-map');
document.body.classList.add('on-main-menu');
loadGraphicsSettings();
loadA11ySettings();
document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeMapLoop(); });
document.getElementById('btn-advisor')?.addEventListener('click', toggleAdvisorPopover);
document.getElementById('btn-advisor-mobile')?.addEventListener('click', toggleAdvisorPopover);
document.getElementById('btn-clean-map')?.addEventListener('click', toggleCleanMapView);
document.getElementById('mob-act-clean-view')?.addEventListener('click', () => { closeMobileMoreSheet(); toggleCleanMapView(); });
document.getElementById('mob-act-infra')?.addEventListener('click', () => {
closeMobileMoreSheet();
const infraBtn = document.getElementById('btn-infra-layer');
if (infraBtn) infraBtn.click();
const sub = document.getElementById('mob-infra-sub');
if (sub) sub.textContent = state.showInfraLayer ? 'Activés' : 'Désactivés';
});
document.getElementById('mob-act-shortcuts')?.addEventListener('click', () => { closeMobileMoreSheet(); SFX.click(); openModal('modal-shortcuts'); });
document.getElementById('btn-open-shortcuts')?.addEventListener('click', () => { SFX.click(); closeModal('modal-settings'); openModal('modal-shortcuts'); });
document.querySelectorAll('#a11y-cb-group [data-cb-mode]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
a11ySettings.colorblind = btn.dataset.cbMode || 'standard';
saveA11ySettings();
applyA11ySettingsToDOM();
});
});
document.querySelectorAll('#a11y-scale-group [data-ui-scale]').forEach(btn => {
btn.addEventListener('click', () => {
SFX.click();
a11ySettings.uiScale = Number(btn.dataset.uiScale) || 100;
saveA11ySettings();
applyA11ySettingsToDOM();
});
});
document.querySelectorAll('#a11y-toggle-list [data-a11y-toggle]').forEach(btn => {
btn.addEventListener('click', () => {
const key = btn.dataset.a11yToggle;
if (!key) return;
SFX.click();
a11ySettings[key] = !a11ySettings[key];
if (key === 'reducedMotion') {
gfxSettings.reducedMotion = Boolean(a11ySettings.reducedMotion);
FX.enabled = gfxSettings.physicalFx !== false && !gfxSettings.reducedMotion;
saveGraphicsSettings();
renderSettingsModalUI();
}
saveA11ySettings();
applyA11ySettingsToDOM();
if (key === 'visualAudioCues' && a11ySettings.visualAudioCues && typeof window.triggerVisualAudioCue === 'function') {
window.triggerVisualAudioCue('💬', 'Sous-titres & alertes visuelles audio activés', 'good');
}
});
});
document.getElementById('btn-a11y-reset')?.addEventListener('click', () => {
SFX.click();
if (typeof resetA11ySettings === 'function') resetA11ySettings();
});
const updateAdvRulesBadge = () => {
const cnt = ['rule-ironman', 'rule-nonukes', 'rule-freediplo', 'rule-bonustreasury'].filter(id => document.getElementById(id)?.checked).length;
setTextIfChanged('adv-rules-count', cnt > 0 ? `${cnt} actif${cnt > 1 ? 's' : ''}` : 'Standard');
};
['rule-ironman', 'rule-nonukes', 'rule-freediplo', 'rule-bonustreasury'].forEach(id => {
document.getElementById(id)?.addEventListener('change', () => { SFX.click(); updateAdvRulesBadge(); });
});
if (window.innerWidth <= 850) setBottomSheetState('collapsed');
setMapPreset('world');
syncMapModeUI();
updateMapLegend();
initNationsForStart();
renderStartPreview();
updateJournalBadge();
updateAllHUD();
updateSheetPeekSummary();
refreshMainMenuUI();
syncOfflineModeUI();
if (SFX.muted) { const bd = document.getElementById('btn-mute'); const bm = document.getElementById('btn-mute-mobile'); const ml = document.getElementById('mob-act-mute-lbl'); if (bd) bd.textContent = '🔇 Son : Coupé'; if (bm) bm.textContent = '🔇'; if (ml) ml.textContent = '🔇 Effets Sonores : Coupés'; }
if (typeof tryAutoResumeActiveSession === 'function') {
tryAutoResumeActiveSession();
}

// === PASSERELLE MODULAIRE REACT & REGISTRE EXTENSIONS v3.7+ ===
if (typeof __BRIDGE__ !== "undefined") {
  if (typeof __BRIDGE__.applyExtensions === "function") {
    __BRIDGE__.applyExtensions({
      decisionCards: DECISION_CARDS,
      urgentDispatches: URGENT_DISPATCHES,
      worldCrises: WORLD_CRISES_DEF,
      challenges: CHALLENGES_DEF,
      countriesDef: COUNTRIES_DEF,
      formables: FORMABLE_NATIONS_DEF,
    });
  }
  if (typeof __BRIDGE__.registerRuntime === "function") {
    __BRIDGE__.registerRuntime({
      getStateSnapshot() {
        const playerDef = state && state.playerId ? getCountryDef(state.playerId) : null;
        const playerNation = state && state.playerId && state.nations ? state.nations[state.playerId] : null;
        const slots = readSaveSlots();
        const autoSave = readAutoSaveSlot();
        return {
          started: Boolean(state && state.started),
          ended: Boolean(state && state.ended),
          turn: Number(state && state.turn) || 1,
          playerId: (state && state.playerId) || null,
          playerName: playerDef ? (typeof getPlayerDisplayName === "function" ? getPlayerDisplayName() : playerDef.name) : "Hégémonie 2026",
          regime: playerNation ? (IDEOLOGY_INFO[playerNation.ideology]?.label || playerNation.ideology) : "Sélection en cours",
          defcon: Number(state && state.defcon) || 5,
          ironman: Boolean(state && state.campaignRules && state.campaignRules.ironman),
          integrityCompromised: Boolean(state && state.integrityCompromised),
          nationsCount: COUNTRIES_DEF.length,
          formablesCount: FORMABLE_NATIONS_DEF.length,
          decisionCardsCount: DECISION_CARDS.length,
          urgentDispatchesCount: URGENT_DISPATCHES.length,
          worldCrisesCount: WORLD_CRISES_DEF.length,
          challengesCount: CHALLENGES_DEF.length,
          researchTechsCount: typeof RESEARCH_TECHS_DEF !== "undefined" && Array.isArray(RESEARCH_TECHS_DEF) ? RESEARCH_TECHS_DEF.length : 0,
          spaceMilestonesCount: typeof SPACE_MILESTONES_DEF !== "undefined" && Array.isArray(SPACE_MILESTONES_DEF) ? SPACE_MILESTONES_DEF.length : 0,
          saveSchemaVersion: 8,
          activeSessionStored: Boolean(typeof hasActiveSessionToResume === "function" && hasActiveSessionToResume()),
          atlasLoaded: Boolean(ATLAS_LOADED),
          offlineMode: isOfflineModeEnabled(),
          muted: Boolean(SFX && SFX.muted),
          slotsUsed: slots.filter(Boolean).length,
          hasAutoSave: Boolean(autoSave),
        };
      },
      getGaugeSnapshot() {
        const s = (state && state.stats) || { pop: 60, pib: 58, pouv: 55, bud: 52, arm: 50 };
        const tr = (state && state._lastGaugeTrends) || {};
        const mk = (k, fallback) => {
          const v = Math.max(0, Math.min(100, Math.round(Number(s[k] ?? fallback))));
          const tv = Number(tr[k]) || 0;
          return {
            value: v,
            trend: tv >= 0.25 ? "up" : tv <= -0.25 ? "down" : "flat",
          };
        };
        return {
          started: Boolean(state && state.started),
          activePopoverStat: (state && state.activePopoverStat) || null,
          pop: mk("pop", 60),
          pib: mk("pib", 58),
          pouv: mk("pouv", 55),
          bud: mk("bud", 52),
          arm: mk("arm", 50),
        };
      },
      getAlliesSnapshot() {
        const started = Boolean(state && state.started && state.playerId && state.nations);
        if (!started) {
          return { started: false, totalCount: 0, defenseCount: 0, researchCount: 0, tradeCount: 0, allies: [] };
        }
        const pid = state.playerId;
        const playerBloc = typeof getNationBloc === "function" ? getNationBloc(pid) : null;
        const fedMembers = Array.isArray(state.federation?.members) ? state.federation.members : [];
        const allies = [];
        let defenseCount = 0;
        let researchCount = 0;
        let tradeCount = 0;
        for (const id in state.nations) {
          if (id === pid) continue;
          const n = state.nations[id];
          if (!n || isNationConquered(n)) continue;
          if (typeof isAtWarWithPlayer === "function" && isAtWarWithPlayer(id)) continue;
          const nBloc = typeof getNationBloc === "function" ? getNationBloc(id) : null;
          const sameBloc = Boolean(playerBloc && nBloc && playerBloc.id === nBloc.id);
          const isVassal = n.vassalOf === pid;
          const isFederation = fedMembers.includes(id);
          const isAlly = Boolean(n.allyWithPlayer);
          const hasDefense = Boolean(n.defensePactWithPlayer || sameBloc || isFederation || isVassal);
          const hasResearch = Boolean(n.researchPactWithPlayer);
          const hasTrade = Boolean(n.tradeWithPlayer && !n.tradeEmbargo);
          if (!isAlly && !hasDefense && !hasResearch && !hasTrade && !n.openSkies && !n.dynasticMarriage) continue;
          if (hasDefense) defenseCount++;
          if (hasResearch) researchCount++;
          if (hasTrade) tradeCount++;
          const defenseLabel = n.defensePactWithPlayer
            ? "Pacte de défense bilatéral"
            : isFederation
              ? "Défense fédérale commune"
              : isVassal
                ? "Protection de vassal"
                : sameBloc
                  ? `Bloc défensif (${playerBloc.name})`
                  : "Aucun pacte défensif";
          const researchLabel = hasResearch
            ? "Accord de recherche scientifique (R&D accélérée)"
            : "Aucun accord de recherche";
          const tradeLabel = hasTrade
            ? (n.openSkies ? "Accord commercial + Ciel ouvert" : "Accord commercial actif")
            : "Aucun accord commercial";
          allies.push({
            id,
            name: typeof getNationDisplayName === "function" ? getNationDisplayName(id) : n.name,
            capital: n.capital || "",
            continent: n.continent || "",
            tier: n.tier || "minor",
            rel: Math.round(clamp(Number(n.relWithPlayer ?? 50), 0, 100)),
            isAlly,
            isVassal,
            isFederation,
            blocName: sameBloc && playerBloc ? playerBloc.name : null,
            blocColor: sameBloc && playerBloc ? playerBloc.color : null,
            agreements: {
              defense: hasDefense,
              defenseLabel,
              research: hasResearch,
              researchLabel,
              trade: hasTrade,
              tradeLabel,
              openSkies: Boolean(n.openSkies),
              dynasticMarriage: Boolean(n.dynasticMarriage),
            },
          });
        }
        allies.sort((a, b) => {
          const scoreA = (a.agreements.defense ? 3 : 0) + (a.agreements.research ? 3 : 0) + (a.agreements.trade ? 2 : 0) + (a.isAlly ? 2 : 0) + (a.isVassal ? 1 : 0);
          const scoreB = (b.agreements.defense ? 3 : 0) + (b.agreements.research ? 3 : 0) + (b.agreements.trade ? 2 : 0) + (b.isAlly ? 2 : 0) + (b.isVassal ? 1 : 0);
          if (scoreB !== scoreA) return scoreB - scoreA;
          if (b.rel !== a.rel) return b.rel - a.rel;
          return a.name.localeCompare(b.name, "fr");
        });
        return {
          started: true,
          totalCount: allies.length,
          defenseCount,
          researchCount,
          tradeCount,
          allies,
        };
      },
      getMacroDashboardData() {
        const MONTHS_SHORT = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
        const turn = Math.max(1, Number(state && state.turn) || 1);
        const curYear = 2026 + Math.floor((turn - 1) / 12);
        const curMonth = ((turn - 1) % 12) + 1;
        const curTs = Date.UTC(curYear, curMonth - 1, 1);
        const liveNow = typeof computeMacroSnapshotPoint === "function"
          ? computeMacroSnapshotPoint()
          : { turn, year: curYear, month: curMonth, playerPib: 58, worldPib: 50, worldInflation: 2.8, playerInflation: 2.4 };
        const simRaw = Array.isArray(state && state.macroHistory) && state.macroHistory.length > 0
          ? state.macroHistory.slice()
          : [liveNow];
        const lastSim = simRaw[simRaw.length - 1];
        if (!lastSim || lastSim.turn !== liveNow.turn) {
          simRaw.push(liveNow);
        } else {
          simRaw[simRaw.length - 1] = liveNow;
        }
        const anchor = simRaw[0] || liveNow;
        // Deterministic 2016–2025 historical baseline (quarterly = 40 points) anchored smoothly to Turn 1
        // Includes realistic 2020 shock and 2022–2023 global inflation surge before 2024–2025 disinflation
        const pidSeed = (state && state.playerId ? state.playerId.charCodeAt(0) * 7 + (state.playerId.charCodeAt(1) || 1) * 13 : 42) % 19;
        const HIST_WORLD_INF = [
          1.7, 1.8, 1.9, 2.0, // 2016
          2.1, 2.2, 2.1, 2.2, // 2017
          2.4, 2.6, 2.5, 2.3, // 2018
          2.1, 2.2, 2.0, 2.1, // 2019
          1.9, 1.2, 1.4, 1.5, // 2020 (choc pandémique)
          2.2, 3.3, 4.1, 5.1, // 2021 (reprise & goulets)
          6.4, 7.8, 8.3, 7.6, // 2022 (pic inflation mondiale)
          6.7, 5.8, 5.1, 4.4, // 2023 (resserrement monétaire)
          3.9, 3.5, 3.2, 3.0, // 2024
          2.9, 2.8, 2.7, Math.max(1.2, Math.min(8.5, anchor.worldInflation - 0.1)) // 2025
        ];
        const HIST_PIB_OFFSETS = [
          -7.4, -7.0, -6.5, -6.1, // 2016
          -5.6, -5.1, -4.6, -4.2, // 2017
          -3.8, -3.4, -3.1, -2.9, // 2018
          -2.6, -2.3, -2.1, -1.9, // 2019
          -2.8, -7.2, -5.6, -4.4, // 2020 (choc COVID)
          -3.1, -2.2, -1.7, -1.3, // 2021
          -1.4, -1.8, -2.0, -1.7, // 2022 (choc énergie)
          -1.4, -1.1, -0.9, -0.7, // 2023
          -0.6, -0.4, -0.3, -0.2, // 2024
          -0.2, -0.1, -0.1, 0.0   // 2025
        ];
        const allPoints = [];
        for (let qi = 0; qi < 40; qi++) {
          const y = 2016 + Math.floor(qi / 4);
          const m = (qi % 4) * 3 + 1;
          const wave = Math.sin((qi + pidSeed) * 0.55) * 0.6;
          const off = HIST_PIB_OFFSETS[qi];
          const pPib = Number(clampFloat(anchor.playerPib + off * 1.05 + wave * (1 - qi / 40), 5, 100).toFixed(1));
          const wPib = Number(clampFloat(anchor.worldPib + off * 0.85 + Math.cos(qi * 0.4) * 0.35, 8, 100).toFixed(1));
          const wInf = Number(clampFloat(HIST_WORLD_INF[qi], 0.4, 16.5).toFixed(1));
          const pInfDiff = (anchor.playerInflation - anchor.worldInflation) * (0.4 + 0.6 * (qi / 40));
          const pInf = Number(clampFloat(wInf + pInfDiff + Math.sin(qi * 0.7 + pidSeed) * 0.2, 0.2, 18.0).toFixed(1));
          allPoints.push({
            ts: Date.UTC(y, m - 1, 1),
            year: y,
            month: m,
            label: `${MONTHS_FR[m - 1]} ${y}`,
            shortLabel: `${MONTHS_SHORT[m - 1]} ${String(y).slice(-2)}`,
            playerPib: pPib,
            worldPib: wPib,
            worldInflation: wInf,
            playerInflation: pInf,
            simulated: false,
          });
        }
        for (let si = 0; si < simRaw.length; si++) {
          const s = simRaw[si];
          const y = s.year || (2026 + Math.floor(((s.turn || 1) - 1) / 12));
          const m = s.month || ((((s.turn || 1) - 1) % 12) + 1);
          allPoints.push({
            ts: Date.UTC(y, m - 1, 1),
            year: y,
            month: m,
            label: `${MONTHS_FR[m - 1]} ${y}`,
            shortLabel: `${MONTHS_SHORT[m - 1]} ${String(y).slice(-2)}`,
            playerPib: Number(s.playerPib) || 0,
            worldPib: Number(s.worldPib) || 0,
            worldInflation: Number(s.worldInflation) || 0,
            playerInflation: Number(s.playerInflation) || 0,
            simulated: true,
          });
        }
        const minWindowTs = Date.UTC(curYear - 10, curMonth - 1, 1);
        const points = allPoints.filter(p => p.ts >= minWindowTs && p.ts <= curTs);
        const first = points[0] || allPoints[0];
        const latest = points[points.length - 1] || allPoints[allPoints.length - 1];
        const stance = state && state.monetary ? (state.monetary.rateStance || "neutral") : "neutral";
        const stanceLabel = stance === "tight" ? "Resserrement (+taux)" : stance === "loose" ? "Relance (-taux)" : "Neutre";
        return {
          started: Boolean(state && state.started),
          turn,
          countryName: state && state.playerId ? getPlayerDisplayName() : "Hégémonie 2026",
          currentDateLabel: formatDate(turn),
          currentYear: curYear,
          defcon: Number(state && state.defcon) || 5,
          energyCrisis: Boolean(state && state.energyCrisis && state.energyCrisis.active),
          activeWarsCount: Array.isArray(state && state.wars) ? state.wars.length : 0,
          oilIndex: Math.round(Number(state && state.market && state.market.oil) || 100),
          rateStance: stanceLabel,
          points,
          latest,
          delta10yPib: Math.round((latest.playerPib - first.playerPib) * 10) / 10,
          delta10yWorldPib: Math.round((latest.worldPib - first.worldPib) * 10) / 10,
          delta10yInflation: Math.round((latest.worldInflation - first.worldInflation) * 10) / 10,
        };
      },
      getResearchSnapshot() {
        const started = Boolean(state && state.started);
        const eraIndex = state && state.campaignArc && typeof state.campaignArc.eraIndex === "number"
          ? state.campaignArc.eraIndex
          : 0;
        const eraDef = typeof CAMPAIGN_ERAS_DEF !== "undefined" && Array.isArray(CAMPAIGN_ERAS_DEF)
          ? (CAMPAIGN_ERAS_DEF[eraIndex] || CAMPAIGN_ERAS_DEF[0])
          : null;
        const eraLabel = eraDef ? `Ère ${eraDef.roman} · ${eraDef.name}` : `Ère ${eraIndex + 1}`;
        const rawCompleted = state && state.research && Array.isArray(state.research.completed)
          ? state.research.completed
          : [];
        const completed = typeof normalizeCompletedResearchList === "function"
          ? normalizeCompletedResearchList(rawCompleted)
          : rawCompleted.slice();
        const rawActive = state && state.research && state.research.active ? state.research.active : null;
        const active = rawActive && rawActive.id
          ? {
              id: typeof normalizeResearchTechId === "function" ? normalizeResearchTechId(rawActive.id) : String(rawActive.id),
              monthsLeft: Math.max(0, Number(rawActive.monthsLeft) || 0),
              totalMonths: Math.max(1, Number(rawActive.totalMonths) || 1),
            }
          : null;
        const stolenPatents = typeof getPlayerStolenPatents === "function"
          ? getPlayerStolenPatents().map(p => ({
              id: String(p.id || ""),
              techId: String(p.techId || ""),
              name: String(p.name || ""),
              icon: p.icon ? String(p.icon) : undefined,
              sourceNationId: String(p.sourceNationId || ""),
              sourceName: String(p.sourceName || ""),
              turn: Number(p.turn) || 1,
              effectSummary: String(p.effectSummary || ""),
            }))
          : [];
        const wfRaw = state && state.worldFirstTechs && typeof state.worldFirstTechs === "object"
          ? state.worldFirstTechs
          : {};
        const worldFirstTechs = {};
        const worldFirstNames = {};
        for (const techId in wfRaw) {
          const holderId = wfRaw[techId];
          if (typeof holderId !== "string" || !holderId) continue;
          const canon = typeof normalizeResearchTechId === "function" ? normalizeResearchTechId(techId) : techId;
          worldFirstTechs[canon] = holderId;
          if (!worldFirstNames[holderId]) {
            if (holderId === state.playerId) {
              worldFirstNames[holderId] = getPlayerDisplayName();
            } else {
              const def = typeof getCountryDef === "function" ? getCountryDef(holderId) : null;
              worldFirstNames[holderId] = def ? def.name : holderId;
            }
          }
        }
        const mods = typeof getResearchEngineModifiers === "function"
          ? getResearchEngineModifiers()
          : { traitAndFocusCostMult: 1, externalMonthsSaved: 0, branchCostMult: {} };
        const efficiencyNotes = typeof getResearchEfficiencyBreakdown === "function"
          ? getResearchEfficiencyBreakdown()
          : [];
        const companies = (state && state.corporate && Array.isArray(state.corporate.companies) ? state.corporate.companies : [])
          .filter(Boolean)
          .map(c => ({
            id: String(c.id || c.name || ""),
            name: String(c.name || "Champion"),
            sectorKey: String(c.sectorKey || "industry"),
            icon: String(c.icon || "🏢"),
            techLevel: Math.max(1, Math.min(5, Number(c.techLevel) || 1)),
            techProgress: Math.max(0, Math.min(100, Math.round(Number(c.techProgress) || 0))),
            latestTech: String(c.latestTech || ""),
            crashed: Boolean(c.crashed),
          }));
        return {
          started,
          turn: Number(state && state.turn) || 1,
          playerId: state && state.playerId ? String(state.playerId) : null,
          playerName: state && state.playerId ? getPlayerDisplayName() : "",
          budget: Math.round(Number(state && state.stats && state.stats.bud) || 0),
          eraIndex,
          eraLabel,
          active,
          completed,
          rndDiscount: {
            pct: Number(state && state.rndDiscount && state.rndDiscount.pct) || 0,
            turnsLeft: Number(state && state.rndDiscount && state.rndDiscount.turnsLeft) || 0,
          },
          rndFreezeTurns: Math.max(0, Number(state && state.rndFreezeTurns) || 0),
          stolenPatents,
          worldFirstTechs,
          worldFirstNames,
          efficiencyNotes,
          traitAndFocusCostMult: Number(mods.traitAndFocusCostMult) || 1,
          externalMonthsSaved: Number(mods.externalMonthsSaved) || 0,
          branchCostMult: mods.branchCostMult && typeof mods.branchCostMult === "object" ? { ...mods.branchCostMult } : {},
          companies,
        };
      },
      startResearchTech(techId) {
        if (typeof startResearchTech !== "function") return false;
        return Boolean(startResearchTech(techId));
      },
      accelerateResearchTech() {
        if (typeof accelerateResearchTech !== "function") return false;
        return Boolean(accelerateResearchTech());
      },
      openIndustrialEspionage() {
        if (typeof openIndustrialEspionageDashboard === "function") {
          openIndustrialEspionageDashboard();
        }
      },
      openSpaceTab() {
        const spTab = document.getElementById("tab-btn-space");
        if (spTab) {
          spTab.click();
        } else if (typeof openNationModal === "function") {
          openNationModal("space");
        }
      },
      openStatPopover(key) {
        if (typeof openStatPopover === "function") openStatPopover(key);
      },
      focusCountry(nationId, openInspect = true) {
        if (window.innerWidth <= 850 && typeof setBottomSheetState === "function") {
          setBottomSheetState("collapsed");
        }
        if (typeof focusMapOnCountry === "function") {
          focusMapOnCountry(nationId, Boolean(openInspect));
        }
      },
      openSavesModal(mode) { openSavesModal(mode || "load"); },
      openNationModal(tab) { openNationModal(tab || "ranking"); },
      openSettingsModal() { openSettingsModal(); },
      openShortcutsModal() { openModal("modal-shortcuts"); },
      openChallengesModal(tab) { openChallengesModal(tab || "list"); },
      launchChallenge(challengeId) {
        if (typeof launchChallenge !== "function" || !challengeId) return false;
        launchChallenge(String(challengeId));
        return true;
      },
      quickLaunchPreset(opts) {
        if (typeof startGame !== "function") return false;
        const cfg = opts && typeof opts === "object" ? opts : {};
        let targetId = cfg.countryId || "FR";
        if (cfg.randomCountry && Array.isArray(COUNTRIES_DEF) && COUNTRIES_DEF.length > 0) {
          const picked = COUNTRIES_DEF[Math.floor(Math.random() * COUNTRIES_DEF.length)];
          if (picked && picked.id) targetId = picked.id;
        }
        if (typeof selectStartCountry === "function") {
          selectStartCountry(targetId);
        } else {
          state.playerId = targetId;
        }
        if (cfg.orient) {
          state.orientation = cfg.orient;
          state.regime = cfg.orient;
        }
        state.difficulty = cfg.diff || "normal";
        state.scenario = cfg.scenario || "multipolar";
        const rIron = document.getElementById("rule-ironman");
        if (rIron) rIron.checked = Boolean(cfg.ironman);
        const rNuke = document.getElementById("rule-nonukes");
        if (rNuke) rNuke.checked = Boolean(cfg.noNukes);
        const rFree = document.getElementById("rule-freediplo");
        if (rFree) rFree.checked = Boolean(cfg.freeDiplomacy);
        const rBud = document.getElementById("rule-bonustreasury");
        if (rBud) rBud.checked = Boolean(cfg.bonusTreasury);
        state.activeChallenge = null;
        startGame();
        return true;
      },
      openDefconHubModal() { if (typeof openDefconHubModal === "function") openDefconHubModal(); },
      openMapFinder() { openMapFinder(); },
      setMapMode(mode) {
        const btn = document.querySelector(`#map-mode-list [data-map-mode="${mode}"]`);
        if (btn) btn.click();
      },
      setMapPreset(preset) { setMapPreset(preset); },
      refreshSavesUI() {
        refreshMainMenuUI();
        if (document.getElementById("modal-saves")?.classList.contains("open")) {
          renderSavesModalContent(savesModalMode);
        }
      },
      exportAllSavesJson() {
        const btn = document.getElementById("btn-saves-export");
        if (btn) btn.click();
      },
      saveToSlot(slotIndex) {
        if (!state || !state.started || state.ended) return false;
        if (state.campaignRules && state.campaignRules.ironman) return false;
        if (typeof saveGameToSlot !== "function") return false;
        saveGameToSlot(slotIndex);
        return true;
      },
      saveAutoNow() {
        if (!state || !state.started || state.ended) return false;
        if (typeof performAutoSave !== "function") return false;
        performAutoSave("Sauvegarde manuelle (Coffre)", false, true);
        return true;
      },
      loadSaveEntry(entry) {
        return loadSaveEntryDirect(entry);
      },
      renewLocalSaves() {
        return typeof autoRenewAllLocalSaves === "function" ? autoRenewAllLocalSaves() : 0;
      },
      showMainMenu() { showMainMenu(); },
      toast(title, msg, tone) {
        if (typeof showToast === "function") showToast(title, msg, tone || "info");
      },
    });
  }
}
attachCloudSavesBridge();
freezeStaticGameData(false);
loadNaturalEarthAtlas();
wakeMapLoop();
