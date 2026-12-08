// Module : 06-challenges-focus-saves.js
// Domaine : Défis scriptés, Panthéon, champions nationaux, Cap Stratégique & sauvegardes locales/JSON

const PANTHEON_STORAGE_KEY = 'hegemonie2026_pantheon_v1';
const CHALLENGES_DEF = [
{
id: 'silicon_fortress', icon: '🔬', name: 'Forteresse de Silicium', countryId: 'TW', orient: 'centre', diff: 'normal', scenario: 'powderkeg',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Maintenir Taïwan souverain jusqu’au Tour 60 avec PIB ≥ 75 %.',
maxTurn: 60,
checkWin() { return state.turn >= 60 && !isNationConquered(state.nations[state.playerId]) && state.stats.pib >= 75; },
progressText() { return `Tour ${state.turn}/60 · PIB ${state.stats.pib}%/75%`; }
},
{
id: 'african_renaissance', icon: '🌍', name: 'Renaissance Africaine', countryId: 'NG', orient: 'souverainiste', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Activer le bonus continental Afrique et contrôler ≥ 6 territoires avant 2036 (Tour 120).',
maxTurn: 120,
checkWin() { return getContinentStatus('AF').active && getOwnedCount(state.playerId) >= 6; },
progressText() { const st = getContinentStatus('AF'); return `Afrique : ${st.active ? 'Actif ✓' : st.progressText} · Terr. ${getOwnedCount(state.playerId)}/6`; }
},
{
id: 'micro_imperial', icon: '💎', name: 'Micro-État Impérial', countryId: 'LU', orient: 'centre', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Hisser le Luxembourg dans le Top 20 mondial avant le Tour 96.',
maxTurn: 96,
checkWin() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return rk > 0 && rk <= 20; },
progressText() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return `Rang #${rk || '—'} (Objectif ≤ #20) · T${state.turn}/96`; }
},
{
id: 'nobel_peace', icon: '🕊️', name: 'Prix Nobel de la Paix', countryId: 'SE', orient: 'gauche', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: true, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Atteindre le Top 5 mondial (ou #1) sans déclarer aucune guerre offensive.',
maxTurn: 120,
checkFail() { return (state.warsDeclared || 0) > 0; },
failReason: 'Vous avez déclaré une guerre offensive — le défi Prix Nobel de la Paix exige une paix stricte.',
checkWin() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return (state.warsDeclared || 0) === 0 && rk > 0 && rk <= 5; },
progressText() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return `Rang #${rk || '—'}/5 · Guerres décl. : ${state.warsDeclared || 0}`; }
},
{
id: 'strait_master', icon: '⚓', name: 'Maître des Détroits', countryId: 'EG', orient: 'souverainiste', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Contrôler ou allier 6 des 10 détroits stratégiques mondiaux avant le Tour 72.',
maxTurn: 72,
checkWin() { return getControlledStraits().length >= 6; },
progressText() { return `Détroits : ${getControlledStraits().length}/6 · T${state.turn}/72`; }
},
{
id: 'mars_express', icon: '🚀', name: 'Course Spatiale Express', countryId: 'FR', orient: 'centre', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Achever la Base Marsienne dans la Course à l’Espace avant le Tour 84.',
maxTurn: 84,
checkWin() { return Boolean(state.spaceProgram && Array.isArray(state.spaceProgram.completedStages) && state.spaceProgram.completedStages.length >= 4); },
progressText() { const s = state.spaceProgram?.completedStages?.length || 0; return `Étapes spatiales : ${s}/4 · T${state.turn}/84`; }
},
{
id: 'econ_miracle', icon: '📈', name: 'Miracle Économique', countryId: 'AR', orient: 'droite', diff: 'normal', scenario: 'multipolar',
rules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Redresser l’Argentine : atteindre PIB ≥ 82 % et Dette < 55 % avant le Tour 72.',
maxTurn: 72,
checkWin() { return state.stats.pib >= 82 && (state.debt ? state.debt.ratioPct < 55 : false); },
progressText() { return `PIB ${state.stats.pib}%/82% · Dette ${state.debt ? Math.round(state.debt.ratioPct) : 0}%/<55%`; }
},
{
id: 'ironman_hegemon', icon: '🛡️', name: 'Hégémonie Ironman', countryId: 'JP', orient: 'droite', diff: 'hard', scenario: 'multipolar',
rules: { ironman: true, noNukes: false, freeDiplomacy: false, bonusTreasury: false },
goalText: 'Atteindre le Rang #1 mondial avec le Japon en Hégémonie + Ironman avant le Tour 120.',
maxTurn: 120,
checkWin() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return rk === 1; },
progressText() { const rk = getSortedRanking().findIndex(r => r.id === state.playerId) + 1; return `Rang #${rk || '—'}/#1 · Ironman · T${state.turn}/120`; }
}
];
function readPantheonData() {
const def = { bestScore: 0, bestCountry: '—', largestEmpire: 1, totalVictories: 0, ironmanVictories: 0, gamesPlayed: 0, medals: {} };
try {
const raw = localStorage.getItem(PANTHEON_STORAGE_KEY);
if (!raw) return def;
const p = typeof safeJsonParse === 'function' ? safeJsonParse(raw) : JSON.parse(raw);
return { ...def, ...(p && typeof p === 'object' ? p : {}), medals: { ...(p && p.medals ? p.medals : {}) } };
} catch (_) { return def; }
}
function savePantheonData(data) {
try { localStorage.setItem(PANTHEON_STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
if (typeof notifyLocalSavesBridge === 'function') notifyLocalSavesBridge();
}
function recordPantheonRun(victory, score, owned, challengeMedal = null) {
if (state.integrityCompromised) return;
const p = readPantheonData();
if (!state.pantheonRecorded) {
p.gamesPlayed = (p.gamesPlayed || 0) + 1;
state.pantheonRecorded = true;
}
if (score > (p.bestScore || 0)) {
p.bestScore = score;
p.bestCountry = getPlayerDisplayName();
}
if (owned > (p.largestEmpire || 1)) p.largestEmpire = Math.round(owned * 10) / 10;
if (victory && !state.pantheonVictoryRecorded) {
p.totalVictories = (p.totalVictories || 0) + 1;
if (state.campaignRules && state.campaignRules.ironman) p.ironmanVictories = (p.ironmanVictories || 0) + 1;
state.pantheonVictoryRecorded = true;
}
if (challengeMedal && state.activeChallenge) {
const rankOrder = { bronze: 1, silver: 2, gold: 3 };
const prev = p.medals[state.activeChallenge.id];
if (!prev || (rankOrder[challengeMedal] || 0) > (rankOrder[prev.medal] || 0)) {
p.medals[state.activeChallenge.id] = { medal: challengeMedal, turn: state.turn, date: new Date().toLocaleDateString('fr-FR') };
}
}
savePantheonData(p);
}
function computeChallengeMedal(chDef) {
const maxT = chDef.maxTurn || 96;
const speedRatio = state.turn / maxT;
if (state.difficulty === 'hard' || speedRatio <= 0.65) return 'gold';
if (speedRatio <= 0.85) return 'silver';
return 'bronze';
}
function evaluateActiveChallengeTurn() {
if (!state.activeChallenge || !state.started || state.ended) return false;
const chDef = CHALLENGES_DEF.find(c => c.id === state.activeChallenge.id);
if (!chDef) return false;
if (typeof chDef.checkFail === 'function' && chDef.checkFail()) {
endGame(false, `Défi « ${chDef.name} » échoué : ${chDef.failReason || 'Condition rompue.'}`);
return true;
}
if (typeof chDef.checkWin === 'function' && chDef.checkWin()) {
const medal = computeChallengeMedal(chDef);
const mLbl = medal === 'gold' ? '🥇 Médaille d’Or' : medal === 'silver' ? '🥈 Médaille d’Argent' : '🥉 Médaille de Bronze';
state.activeChallenge.completedMedal = medal;
endGame(true, `Défi « ${chDef.name} » accompli en ${state.turn} tours — ${mLbl} gravée au Panthéon !`);
return true;
}
if (chDef.maxTurn && state.turn > chDef.maxTurn) {
endGame(false, `Défi « ${chDef.name} » expiré : limite de ${chDef.maxTurn} tours dépassée.`);
return true;
}
return false;
}
function launchChallenge(chId) {
const chDef = CHALLENGES_DEF.find(c => c.id === chId);
if (!chDef) return;
closeModal('modal-challenges');
state.playerId = chDef.countryId;
state.orientation = chDef.orient;
state.difficulty = chDef.diff;
state.scenario = chDef.scenario;
const rIron = document.getElementById('rule-ironman'); if (rIron) rIron.checked = Boolean(chDef.rules.ironman);
const rNuke = document.getElementById('rule-nonukes'); if (rNuke) rNuke.checked = Boolean(chDef.rules.noNukes);
const rFree = document.getElementById('rule-freediplo'); if (rFree) rFree.checked = Boolean(chDef.rules.freeDiplomacy);
const rBud = document.getElementById('rule-bonustreasury'); if (rBud) rBud.checked = Boolean(chDef.rules.bonusTreasury);
startGame();
state.activeChallenge = { id: chDef.id, name: chDef.name, icon: chDef.icon, completedMedal: null };
showToast(`Défi lancé : ${chDef.name}`, chDef.goalText, 'info', chDef.icon, 4800);
updateAllHUD();
}
function renderChallengesModal(tab = 'list') {
const listEl = document.getElementById('chal-panel-list');
const panEl = document.getElementById('chal-panel-pantheon');
document.querySelectorAll('[data-chal-tab]').forEach(b => b.classList.toggle('active', b.dataset.chalTab === tab));
if (listEl) listEl.style.display = tab === 'list' ? 'block' : 'none';
if (panEl) panEl.style.display = tab === 'pantheon' ? 'block' : 'none';
const pan = readPantheonData();
if (tab === 'list' && listEl) {
listEl.innerHTML = `<div class="chal-grid">${CHALLENGES_DEF.map(ch => {
const rec = pan.medals && pan.medals[ch.id];
const cDef = COUNTRIES_MAP[ch.countryId];
const medalBadge = rec
? `<span class="medal-pill ${rec.medal}">${rec.medal === 'gold' ? '🥇 Or' : rec.medal === 'silver' ? '🥈 Argent' : '🥉 Bronze'} (T${rec.turn})</span>`
: `<span class="medal-pill" style="opacity:0.65">Non remporté</span>`;
const doneCls = rec ? `done-${rec.medal}` : '';
return `<div class="chal-card ${doneCls}">
<div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px">
<strong style="font-size:14px;color:#fff">${ch.icon} ${escapeHTML(ch.name)}</strong>
${medalBadge}
</div>
<div style="font-size:11.5px;color:#93C5FD;margin-bottom:5px">${escapeHTML(cDef ? cDef.name : ch.countryId)} · ${ch.diff === 'hard' ? 'Hégémonie' : 'Stratège'}${ch.rules.ironman ? ' · 🛡️ Ironman' : ''}${ch.rules.noNukes ? ' · 🕊️ Sans Nucléaire' : ''}</div>
<div style="font-size:12px;color:#cbd5e1;line-height:1.42">${escapeHTML(ch.goalText)}</div>
</div>
<button type="button" class="btn-hud primary" data-launch-chal="${ch.id}" style="width:100%">▶ Lancer ce Défi</button>
</div>`;
}).join('')}</div>`;
listEl.querySelectorAll('[data-launch-chal]').forEach(btn => {
btn.onclick = () => launchChallenge(btn.dataset.launchChal);
});
}
if (tab === 'pantheon' && panEl) {
const medalKeys = Object.keys(pan.medals || {});
const golds = medalKeys.filter(k => pan.medals[k].medal === 'gold').length;
const silvers = medalKeys.filter(k => pan.medals[k].medal === 'silver').length;
const bronzes = medalKeys.filter(k => pan.medals[k].medal === 'bronze').length;
panEl.innerHTML = `
<div class="pantheon-kpi-grid" style="margin-bottom:14px">
<div class="pantheon-kpi"><small>Meilleur Score</small><strong class="tabular">${(pan.bestScore || 0).toLocaleString('fr-FR')} pts</strong><span style="font-size:11px;color:var(--text-muted)">${escapeHTML(pan.bestCountry || '—')}</span></div>
<div class="pantheon-kpi"><small>Plus Grand Empire</small><strong class="tabular">${pan.largestEmpire || 1} terr.</strong><span style="font-size:11px;color:var(--text-muted)">Record territorial</span></div>
<div class="pantheon-kpi"><small>Victoires Totales</small><strong class="tabular" style="color:#4ADE80">${pan.totalVictories || 0}</strong><span style="font-size:11px;color:var(--text-muted)">Sur ${pan.gamesPlayed || 0} partie(s)</span></div>
<div class="pantheon-kpi"><small>Victoires Ironman</small><strong class="tabular" style="color:#E9D5FF">${pan.ironmanVictories || 0}</strong><span style="font-size:11px;color:var(--text-muted)">Mode 🛡️ Ironman</span></div>
</div>
<div class="settings-section">
<div class="settings-section-head"><span>🏅 Tableau des Médailles (${medalKeys.length} / ${CHALLENGES_DEF.length})</span><span style="font-size:11.5px;color:#FDE047">🥇 ${golds} · 🥈 ${silvers} · 🥉 ${bronzes}</span></div>
<div style="display:flex;flex-wrap:wrap;gap:7px">
${CHALLENGES_DEF.map(ch => {
const rec = pan.medals && pan.medals[ch.id];
return `<span class="medal-pill ${rec ? rec.medal : ''}" style="${rec ? '' : 'opacity:0.45'}">${ch.icon} ${escapeHTML(ch.name)} : ${rec ? (rec.medal === 'gold' ? '🥇 Or' : rec.medal === 'silver' ? '🥈 Argent' : '🥉 Bronze') : '—'}</span>`;
}).join('')}
</div>
</div>`;
}
}
function openChallengesModal(tab = 'list') {
SFX.click();
renderChallengesModal(tab);
openModal('modal-challenges');
}

function createDefaultDebtState(nationId) {
const pct = getInitialDebtForNation(nationId);
const r = computeCreditRating(pct, state.stats?.pib || 58, false, 58);
return {
ratioPct: pct,
rating: r.grade,
interestRate: r.rate,
lastDelta: 0,
fmiCooldown: 0,
bondCooldown: 0,
crisisActive: pct >= 175
};
}
function getLowDebtBonus(debtPct, crisisActive = false) {
const pct = Number(debtPct);
if (crisisActive || !Number.isFinite(pct) || pct > 60) {
return {
tier: 0,
label: '',
icon: '',
badge: '',
bud: 0,
pib: 0,
pouv: 0,
confDelta: 0,
corpIndexMult: 1.0,
softPower: 0,
scoreBonus: 0,
nextThreshold: 60,
nextLabel: 'Finances saines'
};
}
if (pct <= 20) {
return {
tier: 3,
label: 'Souveraineté financière',
icon: '👑',
badge: '👑 Souveraineté financière (≤ 20 %)',
bud: 1.15,
pib: 0.8,
pouv: 0.4,
confDelta: 1.2,
corpIndexMult: 1.14,
softPower: 0.4,
scoreBonus: 60,
nextThreshold: null,
nextLabel: ''
};
}
if (pct <= 40) {
return {
tier: 2,
label: 'Trésor solide',
icon: '💎',
badge: '💎 Trésor solide (≤ 40 %)',
bud: 0.7,
pib: 0.5,
pouv: 0.2,
confDelta: 0.8,
corpIndexMult: 1.09,
softPower: 0.2,
scoreBonus: 35,
nextThreshold: 20,
nextLabel: 'Souveraineté financière'
};
}
return {
tier: 1,
label: 'Finances saines',
icon: '🌿',
badge: '🌿 Finances saines (≤ 60 %)',
bud: 0.35,
pib: 0.25,
pouv: 0,
confDelta: 0.4,
corpIndexMult: 1.05,
softPower: 0,
scoreBonus: 15,
nextThreshold: 40,
nextLabel: 'Trésor solide'
};
}
const NATIONAL_CORP_PRESETS = {
FR: {
indexName: 'CAC 40',
basePoints: 7950,
companies: [
{ id: 'c1', name: 'LVMH',          sector: 'Luxe & Export',    sectorKey: 'luxury',   icon: '👜', size: 78, stateOwned: false },
{ id: 'c2', name: 'TotalEnergies', sector: 'Énergie',          sectorKey: 'energy',   icon: '⛽', size: 74, stateOwned: false },
{ id: 'c3', name: 'Airbus / Safran', sector: 'Aéronautique',   sectorKey: 'defense',  icon: '✈️', size: 76, stateOwned: false },
{ id: 'c4', name: 'Thales',        sector: 'Défense & Cyber',  sectorKey: 'defense',  icon: '🛡️', size: 68, stateOwned: false },
{ id: 'c5', name: 'BNP Paribas',   sector: 'Banque & Finance', sectorKey: 'finance',  icon: '🏦', size: 72, stateOwned: false },
{ id: 'c6', name: 'Mistral / Orange', sector: 'IA & Télécoms', sectorKey: 'tech',     icon: '🤖', size: 64, stateOwned: false }
]
},
US: {
indexName: 'S&P 500',
basePoints: 5850,
companies: [
{ id: 'c1', name: 'Nvidia / Apple', sector: 'Semi-cond. & IA', sectorKey: 'tech',     icon: '💻', size: 90, stateOwned: false },
{ id: 'c2', name: 'Microsoft',      sector: 'Cloud & IA',      sectorKey: 'tech',     icon: '☁️', size: 88, stateOwned: false },
{ id: 'c3', name: 'ExxonMobil',     sector: 'Énergie',         sectorKey: 'energy',   icon: '🛢️', size: 80, stateOwned: false },
{ id: 'c4', name: 'Lockheed Martin',sector: 'Défense & Espace',sectorKey: 'defense',  icon: '🚀', size: 84, stateOwned: false },
{ id: 'c5', name: 'JPMorgan Chase', sector: 'Finance Mondiale',sectorKey: 'finance',  icon: '🏦', size: 86, stateOwned: false },
{ id: 'c6', name: 'SpaceX / Boeing',sector: 'Aérospatial',     sectorKey: 'industry', icon: '🛰️', size: 82, stateOwned: false }
]
},
DE: {
indexName: 'DAX 40',
basePoints: 19400,
companies: [
{ id: 'c1', name: 'SAP',           sector: 'Logiciels & IA',  sectorKey: 'tech',     icon: '💻', size: 78, stateOwned: false },
{ id: 'c2', name: 'Siemens',       sector: 'Industrie',       sectorKey: 'industry', icon: '⚙️', size: 80, stateOwned: false },
{ id: 'c3', name: 'Rheinmetall',   sector: 'Armement',        sectorKey: 'defense',  icon: '🛡️', size: 72, stateOwned: false },
{ id: 'c4', name: 'Allianz',       sector: 'Assurance & Fin.',sectorKey: 'finance',  icon: '🏦', size: 76, stateOwned: false },
{ id: 'c5', name: 'Volkswagen',    sector: 'Automobile',      sectorKey: 'industry', icon: '🚗', size: 74, stateOwned: false },
{ id: 'c6', name: 'RWE / BASF',    sector: 'Chimie & Énergie',sectorKey: 'energy',   icon: '⚡', size: 70, stateOwned: false }
]
},
UK: {
indexName: 'FTSE 100',
basePoints: 8420,
companies: [
{ id: 'c1', name: 'Shell / BP',    sector: 'Énergie',         sectorKey: 'energy',   icon: '🛢️', size: 78, stateOwned: false },
{ id: 'c2', name: 'HSBC / Barclays', sector: 'City Finance',  sectorKey: 'finance',  icon: '🏦', size: 82, stateOwned: false },
{ id: 'c3', name: 'BAE Systems',   sector: 'Défense',         sectorKey: 'defense',  icon: '🛡️', size: 74, stateOwned: false },
{ id: 'c4', name: 'ARM Holdings',  sector: 'Semi-conducteurs',sectorKey: 'tech',     icon: '🔬', size: 76, stateOwned: false },
{ id: 'c5', name: 'AstraZeneca',   sector: 'Pharma & R&D',    sectorKey: 'industry', icon: '🧬', size: 78, stateOwned: false }
]
},
CN: {
indexName: 'CSI 300',
basePoints: 3980,
companies: [
{ id: 'c1', name: 'Huawei / SMIC', sector: 'Tech & Puces',    sectorKey: 'tech',     icon: '🔬', size: 84, stateOwned: true },
{ id: 'c2', name: 'BYD / CATL',    sector: 'Industrie & EV',  sectorKey: 'industry', icon: '🔋', size: 86, stateOwned: false },
{ id: 'c3', name: 'PetroChina',    sector: 'Énergie d’État',  sectorKey: 'energy',   icon: '⛽', size: 82, stateOwned: true },
{ id: 'c4', name: 'NORINCO / AVIC',sector: 'Défense',         sectorKey: 'defense',  icon: '🚀', size: 82, stateOwned: true },
{ id: 'c5', name: 'ICBC',          sector: 'Banque d’État',   sectorKey: 'finance',  icon: '🏦', size: 85, stateOwned: true }
]
},
JP: {
indexName: 'Nikkei 225',
basePoints: 39600,
companies: [
{ id: 'c1', name: 'Toyota',        sector: 'Automobile',      sectorKey: 'industry', icon: '🚗', size: 84, stateOwned: false },
{ id: 'c2', name: 'Sony / SoftBank', sector: 'Tech & IA',     sectorKey: 'tech',     icon: '🤖', size: 80, stateOwned: false },
{ id: 'c3', name: 'Mitsubishi Heavy', sector: 'Défense & Nav.', sectorKey: 'defense', icon: '⚓', size: 74, stateOwned: false },
{ id: 'c4', name: 'MUFG',          sector: 'Finance',         sectorKey: 'finance',  icon: '🏦', size: 78, stateOwned: false },
{ id: 'c5', name: 'ENEOS / JERA',  sector: 'Énergie',         sectorKey: 'energy',   icon: '⚡', size: 70, stateOwned: false }
]
},
IT: {
indexName: 'FTSE MIB',
basePoints: 34800,
companies: [
{ id: 'c1', name: 'Eni',           sector: 'Énergie',         sectorKey: 'energy',   icon: '⛽', size: 74, stateOwned: false },
{ id: 'c2', name: 'Leonardo',      sector: 'Défense & Aéro',  sectorKey: 'defense',  icon: '🛡️', size: 72, stateOwned: false },
{ id: 'c3', name: 'Ferrari / Stellantis', sector: 'Industrie',sectorKey: 'industry', icon: '🏎️', size: 75, stateOwned: false },
{ id: 'c4', name: 'UniCredit',     sector: 'Finance',         sectorKey: 'finance',  icon: '🏦', size: 72, stateOwned: false },
{ id: 'c5', name: 'STMicroelectronics', sector: 'Semi-cond.', sectorKey: 'tech',     icon: '🔬', size: 68, stateOwned: false }
]
},
ES: {
indexName: 'IBEX 35',
basePoints: 11850,
companies: [
{ id: 'c1', name: 'Inditex',       sector: 'Mode & Export',   sectorKey: 'luxury',   icon: '👗', size: 76, stateOwned: false },
{ id: 'c2', name: 'Iberdrola',     sector: 'Énergie Verte',   sectorKey: 'energy',   icon: '☀️', size: 74, stateOwned: false },
{ id: 'c3', name: 'Santander',     sector: 'Banque Globale',  sectorKey: 'finance',  icon: '🏦', size: 76, stateOwned: false },
{ id: 'c4', name: 'Indra / Navantia', sector: 'Défense & Nav.',sectorKey: 'defense', icon: '⚓', size: 64, stateOwned: false },
{ id: 'c5', name: 'Telefónica',    sector: 'Tech & Réseaux',  sectorKey: 'tech',     icon: '📡', size: 66, stateOwned: false }
]
},
KR: {
indexName: 'KOSPI',
basePoints: 2680,
companies: [
{ id: 'c1', name: 'Samsung Electronics', sector: 'Semi-cond.', sectorKey: 'tech',    icon: '🔬', size: 86, stateOwned: false },
{ id: 'c2', name: 'Hyundai Heavy', sector: 'Industrie & Nav.', sectorKey: 'industry',icon: '🚢', size: 78, stateOwned: false },
{ id: 'c3', name: 'Hanwha Aerospace', sector: 'Défense',       sectorKey: 'defense', icon: '🚀', size: 74, stateOwned: false },
{ id: 'c4', name: 'KB Financial',  sector: 'Finance',          sectorKey: 'finance', icon: '🏦', size: 70, stateOwned: false },
{ id: 'c5', name: 'KEPCO',         sector: 'Énergie',          sectorKey: 'energy',  icon: '⚡', size: 68, stateOwned: true }
]
},
IN: {
indexName: 'Nifty 50',
basePoints: 24800,
companies: [
{ id: 'c1', name: 'Tata Group',    sector: 'Industrie & Auto', sectorKey: 'industry',icon: '🏭', size: 80, stateOwned: false },
{ id: 'c2', name: 'Reliance Industries', sector: 'Énergie',    sectorKey: 'energy',  icon: '⛽', size: 82, stateOwned: false },
{ id: 'c3', name: 'Infosys / TCS', sector: 'Tech & IA',        sectorKey: 'tech',    icon: '💻', size: 78, stateOwned: false },
{ id: 'c4', name: 'HAL / DRDO',    sector: 'Défense & Espace', sectorKey: 'defense', icon: '🚀', size: 70, stateOwned: true },
{ id: 'c5', name: 'HDFC / SBI',    sector: 'Finance',          sectorKey: 'finance', icon: '🏦', size: 76, stateOwned: false }
]
},
RU: {
indexName: 'MOEX',
basePoints: 3150,
companies: [
{ id: 'c1', name: 'Gazprom / Rosneft', sector: 'Hydrocarbures', sectorKey: 'energy', icon: '🛢️', size: 80, stateOwned: true },
{ id: 'c2', name: 'Rostec',        sector: 'Défense',          sectorKey: 'defense', icon: '🛡️', size: 78, stateOwned: true },
{ id: 'c3', name: 'Sberbank',      sector: 'Finance',          sectorKey: 'finance', icon: '🏦', size: 74, stateOwned: true },
{ id: 'c4', name: 'Rosatom',       sector: 'Nucléaire & Ind.', sectorKey: 'industry',icon: '⚛️', size: 76, stateOwned: true },
{ id: 'c5', name: 'Yandex / VK',   sector: 'Tech & Cyber',     sectorKey: 'tech',    icon: '💻', size: 64, stateOwned: false }
]
},
CA: {
indexName: 'TSX 60',
basePoints: 24800,
companies: [
{ id: 'c1', name: 'Royal Bank (RBC)', sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 78, stateOwned: false },
{ id: 'c2', name: 'Shopify',          sector: 'Tech & E-Comm.',   sectorKey: 'tech',     icon: '💻', size: 72, stateOwned: false },
{ id: 'c3', name: 'Enbridge / Suncor',sector: 'Énergie Boréale',  sectorKey: 'energy',   icon: '🛢️', size: 76, stateOwned: false },
{ id: 'c4', name: 'Bombardier / CAE', sector: 'Aéronautique',     sectorKey: 'defense',  icon: '✈️', size: 68, stateOwned: false },
{ id: 'c5', name: 'Barrick / Nutrien',sector: 'Mines & Agro',     sectorKey: 'industry', icon: '⛏️', size: 74, stateOwned: false }
]
},
BR: {
indexName: 'Ibovespa',
basePoints: 132000,
companies: [
{ id: 'c1', name: 'Petrobras',        sector: 'Énergie Offshore', sectorKey: 'energy',   icon: '🛢️', size: 80, stateOwned: true },
{ id: 'c2', name: 'Vale / JBS',       sector: 'Mines & Agro',     sectorKey: 'industry', icon: '🌾', size: 78, stateOwned: false },
{ id: 'c3', name: 'Embraer',          sector: 'Aéro & Défense',   sectorKey: 'defense',  icon: '✈️', size: 72, stateOwned: false },
{ id: 'c4', name: 'Itaú / Nubank',    sector: 'Finance & Fintech',sectorKey: 'finance',  icon: '🏦', size: 76, stateOwned: false },
{ id: 'c5', name: 'WEG / Totvs',      sector: 'Tech Industrielle',sectorKey: 'tech',     icon: '💻', size: 66, stateOwned: false }
]
},
SA: {
indexName: 'Tadawul',
basePoints: 12300,
companies: [
{ id: 'c1', name: 'Saudi Aramco',     sector: 'Hydrocarbures',    sectorKey: 'energy',   icon: '👑', size: 92, stateOwned: true },
{ id: 'c2', name: 'SABIC / Ma’aden',  sector: 'Chimie & Mines',   sectorKey: 'industry', icon: '🏭', size: 78, stateOwned: true },
{ id: 'c3', name: 'Al Rajhi / SNB',   sector: 'Finance du Golfe', sectorKey: 'finance',  icon: '🏦', size: 80, stateOwned: false },
{ id: 'c4', name: 'SAMI',             sector: 'Défense Royale',   sectorKey: 'defense',  icon: '🛡️', size: 70, stateOwned: true },
{ id: 'c5', name: 'STC / NEOM Tech',  sector: 'IA & Télécoms',    sectorKey: 'tech',     icon: '🤖', size: 74, stateOwned: true }
]
},
TR: {
indexName: 'BIST 100',
basePoints: 10250,
companies: [
{ id: 'c1', name: 'Baykar / ASELSAN', sector: 'Drones & Défense', sectorKey: 'defense',  icon: '🚀', size: 78, stateOwned: false },
{ id: 'c2', name: 'Koç / Turkish Air',sector: 'Industrie & Hub',  sectorKey: 'industry', icon: '✈️', size: 74, stateOwned: false },
{ id: 'c3', name: 'Tüpraş / BOTAŞ',   sector: 'Énergie & Transit',sectorKey: 'energy',   icon: '⛽', size: 70, stateOwned: true },
{ id: 'c4', name: 'İşbank / Garanti', sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 68, stateOwned: false },
{ id: 'c5', name: 'Turkcell',         sector: 'Tech & Réseaux',   sectorKey: 'tech',     icon: '📡', size: 64, stateOwned: false }
]
},
PL: {
indexName: 'WIG20',
basePoints: 2460,
companies: [
{ id: 'c1', name: 'Orlen',            sector: 'Énergie & Raff.',  sectorKey: 'energy',   icon: '⛽', size: 74, stateOwned: true },
{ id: 'c2', name: 'PGZ',              sector: 'Armement Terrestre',sectorKey: 'defense', icon: '🛡️', size: 72, stateOwned: true },
{ id: 'c3', name: 'PKO BP / PZU',     sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 70, stateOwned: true },
{ id: 'c4', name: 'KGHM Polska',      sector: 'Cuivre & Ind.',    sectorKey: 'industry', icon: '⛏️', size: 68, stateOwned: false },
{ id: 'c5', name: 'CD Projekt / Asseco', sector: 'Tech & Logiciel', sectorKey: 'tech',   icon: '💻', size: 64, stateOwned: false }
]
},
AU: {
indexName: 'ASX 200',
basePoints: 8350,
companies: [
{ id: 'c1', name: 'BHP / Rio Tinto',  sector: 'Minerais & Fer',   sectorKey: 'industry', icon: '⛏️', size: 84, stateOwned: false },
{ id: 'c2', name: 'Commonwealth Bank',sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 78, stateOwned: false },
{ id: 'c3', name: 'Woodside Energy',  sector: 'GNL & Énergie',    sectorKey: 'energy',   icon: '🔥', size: 74, stateOwned: false },
{ id: 'c4', name: 'Austal Defence',   sector: 'Chantiers Navals', sectorKey: 'defense',  icon: '⚓', size: 66, stateOwned: false },
{ id: 'c5', name: 'Atlassian / CSL',  sector: 'Tech & Biotech',   sectorKey: 'tech',     icon: '💻', size: 74, stateOwned: false }
]
},
CH: {
indexName: 'SMI',
basePoints: 12150,
companies: [
{ id: 'c1', name: 'UBS Group',        sector: 'Banque Privée',    sectorKey: 'finance',  icon: '🏦', size: 84, stateOwned: false },
{ id: 'c2', name: 'Novartis / Roche', sector: 'Pharma Mondiale',  sectorKey: 'tech',     icon: '🧬', size: 86, stateOwned: false },
{ id: 'c3', name: 'Nestlé / ABB',     sector: 'Industrie & Agro', sectorKey: 'industry', icon: '⚙️', size: 82, stateOwned: false },
{ id: 'c4', name: 'Axpo / Alpiq',     sector: 'Hydro & Énergie',  sectorKey: 'energy',   icon: '⚡', size: 68, stateOwned: true },
{ id: 'c5', name: 'RUAG / Pilatus',   sector: 'Défense Alpine',   sectorKey: 'defense',  icon: '🛡️', size: 62, stateOwned: true }
]
},
NL: {
indexName: 'AEX',
basePoints: 915,
companies: [
{ id: 'c1', name: 'ASML',             sector: 'Lithographie EUV', sectorKey: 'tech',     icon: '🔬', size: 90, stateOwned: false },
{ id: 'c2', name: 'ING / Adyen',      sector: 'Finance & Fintech',sectorKey: 'finance',  icon: '🏦', size: 76, stateOwned: false },
{ id: 'c3', name: 'Port Rotterdam / Philips', sector: 'Industrie',sectorKey: 'industry', icon: '🚢', size: 76, stateOwned: false },
{ id: 'c4', name: 'Damen Naval',      sector: 'Défense Navale',   sectorKey: 'defense',  icon: '⚓', size: 68, stateOwned: false },
{ id: 'c5', name: 'Gasunie / TenneT', sector: 'Énergie Mer Nord', sectorKey: 'energy',   icon: '⚡', size: 70, stateOwned: true }
]
},
SE: {
indexName: 'OMX 30',
basePoints: 2640,
companies: [
{ id: 'c1', name: 'Saab AB',          sector: 'Aviation & Déf.',  sectorKey: 'defense',  icon: '✈️', size: 76, stateOwned: false },
{ id: 'c2', name: 'Ericsson / Spotify', sector: 'Tech & 6G',      sectorKey: 'tech',     icon: '📡', size: 76, stateOwned: false },
{ id: 'c3', name: 'Volvo / Atlas',    sector: 'Industrie',        sectorKey: 'industry', icon: '🏭', size: 78, stateOwned: false },
{ id: 'c4', name: 'Vattenfall',       sector: 'Énergie Propre',   sectorKey: 'energy',   icon: '⚡', size: 72, stateOwned: true },
{ id: 'c5', name: 'SEB / Investor',   sector: 'Finance Nordique', sectorKey: 'finance',  icon: '🏦', size: 74, stateOwned: false }
]
},
TW: {
indexName: 'TAIEX',
basePoints: 23400,
companies: [
{ id: 'c1', name: 'TSMC',             sector: 'Fonderie Puces IA',sectorKey: 'tech',     icon: '🔬', size: 94, stateOwned: false },
{ id: 'c2', name: 'Foxconn / MediaTek', sector: 'Électronique',   sectorKey: 'industry', icon: '⚙️', size: 82, stateOwned: false },
{ id: 'c3', name: 'NCSIST / AIDC',    sector: 'Défense & Missiles',sectorKey: 'defense', icon: '🚀', size: 72, stateOwned: true },
{ id: 'c4', name: 'Cathay / Fubon',   sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 74, stateOwned: false },
{ id: 'c5', name: 'Taipower',         sector: 'Énergie',          sectorKey: 'energy',   icon: '⚡', size: 68, stateOwned: true }
]
},
SG: {
indexName: 'STI',
basePoints: 3760,
companies: [
{ id: 'c1', name: 'DBS / Temasek',    sector: 'Finance & Fonds',  sectorKey: 'finance',  icon: '🏦', size: 84, stateOwned: true },
{ id: 'c2', name: 'PSA / Sing. Air',  sector: 'Hub Malacca',      sectorKey: 'industry', icon: '🚢', size: 82, stateOwned: true },
{ id: 'c3', name: 'ST Engineering',   sector: 'Défense & Cyber',  sectorKey: 'defense',  icon: '🛡️', size: 72, stateOwned: true },
{ id: 'c4', name: 'Singtel / Sea',    sector: 'Tech Asie',        sectorKey: 'tech',     icon: '💻', size: 74, stateOwned: false },
{ id: 'c5', name: 'Keppel / Sembcorp',sector: 'Énergie & Naval',  sectorKey: 'energy',   icon: '⚡', size: 72, stateOwned: false }
]
},
AE: {
indexName: 'ADX',
basePoints: 9450,
companies: [
{ id: 'c1', name: 'ADNOC',            sector: 'Hydrocarbures',    sectorKey: 'energy',   icon: '🛢️', size: 86, stateOwned: true },
{ id: 'c2', name: 'Emirates / DP World', sector: 'Hub Mondial',   sectorKey: 'industry', icon: '✈️', size: 84, stateOwned: true },
{ id: 'c3', name: 'FAB / Mubadala',   sector: 'Finance & Fonds',  sectorKey: 'finance',  icon: '🏦', size: 84, stateOwned: true },
{ id: 'c4', name: 'EDGE Group',       sector: 'Défense & Drones', sectorKey: 'defense',  icon: '🚀', size: 74, stateOwned: true },
{ id: 'c5', name: 'G42 / e&',         sector: 'IA Souveraine',    sectorKey: 'tech',     icon: '🤖', size: 78, stateOwned: true }
]
},
IL: {
indexName: 'TA-35',
basePoints: 2280,
companies: [
{ id: 'c1', name: 'Elbit / Rafael',   sector: 'Défense & Dôme',   sectorKey: 'defense',  icon: '🛡️', size: 82, stateOwned: false },
{ id: 'c2', name: 'Check Point / Wiz',sector: 'Cyber & IA',       sectorKey: 'tech',     icon: '💻', size: 80, stateOwned: false },
{ id: 'c3', name: 'Teva / ICL',       sector: 'Pharma & Chimie',  sectorKey: 'industry', icon: '🧬', size: 72, stateOwned: false },
{ id: 'c4', name: 'Bank Leumi',       sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 70, stateOwned: false },
{ id: 'c5', name: 'NewMed Energy',    sector: 'Gaz Levant',       sectorKey: 'energy',   icon: '🔥', size: 68, stateOwned: false }
]
},
MX: {
indexName: 'IPC México',
basePoints: 53200,
companies: [
{ id: 'c1', name: 'Pemex / CFE',      sector: 'Énergie d’État',   sectorKey: 'energy',   icon: '⛽', size: 72, stateOwned: true },
{ id: 'c2', name: 'América Móvil',    sector: 'Télécoms & Tech',  sectorKey: 'tech',     icon: '📡', size: 76, stateOwned: false },
{ id: 'c3', name: 'Cemex / Bimbo',    sector: 'Industrie Export', sectorKey: 'industry', icon: '🏭', size: 74, stateOwned: false },
{ id: 'c4', name: 'Banorte',          sector: 'Finance',          sectorKey: 'finance',  icon: '🏦', size: 70, stateOwned: false },
{ id: 'c5', name: 'SEDENA Ind.',      sector: 'Défense',          sectorKey: 'defense',  icon: '🛡️', size: 58, stateOwned: true }
]
},
ZA: {
indexName: 'JSE Top 40',
basePoints: 78400,
companies: [
{ id: 'c1', name: 'Anglo / Sibanye',  sector: 'Or & Platine',     sectorKey: 'industry', icon: '💎', size: 76, stateOwned: false },
{ id: 'c2', name: 'Naspers',          sector: 'Tech & Invest.',   sectorKey: 'tech',     icon: '💻', size: 78, stateOwned: false },
{ id: 'c3', name: 'Standard Bank',    sector: 'Finance Afrique',  sectorKey: 'finance',  icon: '🏦', size: 74, stateOwned: false },
{ id: 'c4', name: 'Sasol / Eskom',    sector: 'Énergie',          sectorKey: 'energy',   icon: '⚡', size: 68, stateOwned: true },
{ id: 'c5', name: 'Denel / Paramount',sector: 'Défense',          sectorKey: 'defense',  icon: '🛡️', size: 64, stateOwned: true }
]
},
BE: {
indexName: 'BEL 20',
basePoints: 4280,
companies: [
{ id: 'c1', name: 'AB InBev / Solvay',sector: 'Industrie & Exp.', sectorKey: 'industry', icon: '🏭', size: 76, stateOwned: false },
{ id: 'c2', name: 'imec / UCB',       sector: 'Puces & Biotech',  sectorKey: 'tech',     icon: '🔬', size: 76, stateOwned: false },
{ id: 'c3', name: 'KBC / Euroclear',  sector: 'Finance Europe',   sectorKey: 'finance',  icon: '🏦', size: 78, stateOwned: false },
{ id: 'c4', name: 'FN Herstal / John Cockerill', sector: 'Défense', sectorKey: 'defense', icon: '🛡️', size: 68, stateOwned: true },
{ id: 'c5', name: 'Elia / Fluxys',    sector: 'Énergie Réseaux',  sectorKey: 'energy',   icon: '⚡', size: 68, stateOwned: false }
]
}
};
function getCorporateIdeologyMode(regime) {
const map = {
droite: {
label: 'Capitalisme Libéral & Allègement Fiscal', drift: +1.1, confDelta: +2, budTax: 0,
techMult: 1.28, rivalPressureMult: 1.08, domesticRivalry: true,
taxRatePct: 16, taxDeltaPct: -35, stateProdPct: 0, privateProdPct: +16, strategicProdPct: 0,
fundCostDelta: 0, rndCostDelta: -1, expandCostDelta: -1, namePrefix: '',
modifiers: ['✂️ -35 % Taxes entreprises', '⚡ +16 % Prod. privée', '🔬 R&D & Export -1 % Bud', '🚀 Vitesse R&D +28 %'],
ownershipForm: 'prive', ownershipIcon: '💼', ownershipLabel: 'Privé Libéral',
allowPrivatize: true, allowNationalize: false, natCost: 8, privGain: 8,
decreeId: 'privatize_wave', decreeIcon: '📈', decreeTitle: 'Vague de Privatisations & Dérégulation',
decreeCost: 0, decreeDesc: 'Privatise le secteur public (+Budget, +Confiance, +18 % R&D entreprises).',
desc: 'Allègement fiscal (-35 % taxes), productivité privée dopée (+16 %) et R&D/export moins coûteux.'
},
centre: {
label: 'Économie Sociale de Marché', drift: +0.6, confDelta: +1, budTax: 0.2,
techMult: 1.12, rivalPressureMult: 0.96, domesticRivalry: true,
taxRatePct: 24, taxDeltaPct: -10, stateProdPct: +6, privateProdPct: +8, strategicProdPct: 0,
fundCostDelta: 0, rndCostDelta: 0, expandCostDelta: 0, namePrefix: '',
modifiers: ['⚖️ -10 % Taxes compétitivité', '⚡ +8 % Prod. mixte', '🔬 R&D +12 %'],
ownershipForm: 'prive', ownershipIcon: '🏢', ownershipLabel: 'Marché Mixte',
allowPrivatize: true, allowNationalize: true, natCost: 6, privGain: 6,
decreeId: 'innovation_pact', decreeIcon: '🤝', decreeTitle: 'Pacte Compétitivité & Innovation',
decreeCost: 5, decreeDesc: 'Stimule la R&D (+25 % progrès tech) et la part de marché de tous les champions (-5 % Bud).',
desc: 'Fiscalité équilibrée (-10 % taxes), innovation soutenue et compétitivité internationale stable.'
},
gauche: {
label: 'Cogestion & Transition Sociale', drift: -0.15, confDelta: -0.5, budTax: 0.5,
techMult: 1.05, rivalPressureMult: 0.95, domesticRivalry: false,
taxRatePct: 32, taxDeltaPct: +15, stateProdPct: +10, privateProdPct: +6, strategicProdPct: +8,
fundCostDelta: 0, rndCostDelta: 0, expandCostDelta: 0, namePrefix: '',
modifiers: ['🤝 +10 % Prod. cogérée', '⚡ +18 % R&D Énergie verte', '🛡️ Risque grève -50 %', '💶 +Pouvoir d’achat'],
ownershipForm: 'mixte_social', ownershipIcon: '🤝', ownershipLabel: 'Cogestion Sociale',
allowPrivatize: true, allowNationalize: true, natCost: 5, privGain: 5,
decreeId: 'social_codetermination', decreeIcon: '⚖️', decreeTitle: 'Loi de Cogestion & Transition Verte',
decreeCost: 4, decreeDesc: 'Apaise les tensions sociales, résorbe les difficultés et dope le Pouvoir d’achat (-4 % Bud).',
desc: 'Productivité cogérée (+10 %), risques de grèves réduits de moitié et R&D énergétique accélérée.'
},
extreme_gauche: {
label: 'Nationalisation Stratégique & Contrôle Social', drift: -0.8, confDelta: -2.5, budTax: 0.9,
techMult: 0.92, rivalPressureMult: 0.88, domesticRivalry: false,
taxRatePct: 44, taxDeltaPct: +55, stateProdPct: +15, privateProdPct: -6, strategicProdPct: +10,
fundCostDelta: -1, rndCostDelta: 0, expandCostDelta: 0, namePrefix: 'Régie ',
modifiers: ['⚙️ +15 % Prod. publique', '🏛️ Nationalisation -3 % Bud', '⚖️ Surtaxe capital (+Budget/+Pouv)', '💶 Financement public -1 %'],
ownershipForm: 'public', ownershipIcon: '🏛️', ownershipLabel: 'Public Stratégique',
allowPrivatize: false, allowNationalize: true, natCost: 3, privGain: 4,
decreeId: 'strategic_nationalization', decreeIcon: '🚩', decreeTitle: 'Nationalisation des Secteurs Clés',
decreeCost: 4, decreeDesc: 'Nationalise Énergie, Finance et Industrie à coût réduit (+Pouvoir d’achat, -4 % Bud).',
desc: 'Bonus de productivité publique (+15 %), nationalisation à bas coût (-3 % Bud) et forte redistribution.'
},
souverainiste: {
label: 'Patriotisme Économique & Protectionnisme', drift: +0.35, confDelta: 0, budTax: 0.3,
techMult: 1.04, rivalPressureMult: 0.64, domesticRivalry: false,
taxRatePct: 22, taxDeltaPct: -18, stateProdPct: +10, privateProdPct: +6, strategicProdPct: +14,
fundCostDelta: -1, rndCostDelta: 0, expandCostDelta: 0, namePrefix: '',
modifiers: ['🛡️ -36 % Pression rivaux', '🏭 +14 % Prod. stratégique', '✂️ -18 % Taxes Défense/Énergie', '💶 Soutien stratégique -1 %'],
ownershipForm: 'patriotique', ownershipIcon: '🛡️', ownershipLabel: 'Champion Protégé',
allowPrivatize: true, allowNationalize: true, natCost: 5, privGain: 5,
decreeId: 'protectionist_shield', decreeIcon: '🛡️', decreeTitle: 'Bouclier Protectionniste & Préférence Nationale',
decreeCost: 4, decreeDesc: 'Protège tous les champions contre les rivaux étrangers pendant 5 mois (+Part de marché, -4 % Bud).',
desc: 'Allègement fiscal stratégique (-18 %), +14 % productivité Défense/Énergie/Industrie et bouclier anti-rivaux.'
},
communiste: {
label: 'Planification & Combinats d’État', drift: -0.35, confDelta: -1.8, budTax: 0.85,
techMult: 0.84, rivalPressureMult: 0.72, domesticRivalry: false,
taxRatePct: 40, taxDeltaPct: +45, stateProdPct: +22, privateProdPct: -10, strategicProdPct: +8,
fundCostDelta: -1, rndCostDelta: 0, expandCostDelta: 0, namePrefix: 'Combinat ',
modifiers: ['⚙️ +22 % Productivité étatique', '🚩 100 % Combinats d’État', '💶 Financement -1 % Bud', '🛡️ Amortisseur anti-krach'],
ownershipForm: 'combinat', ownershipIcon: '🚩', ownershipLabel: 'Combinat d’État',
allowPrivatize: false, allowNationalize: false, natCost: 0, privGain: 0,
decreeId: 'five_year_plan', decreeIcon: '🚩', decreeTitle: 'Plan Quinquennal Industriel',
decreeCost: 5, decreeDesc: 'Nationalise tout le tissu économique, résorbe les crises et dope la production d’État (-5 % Bud).',
desc: 'Bonus de productivité étatique (+22 %) sur tous les Combinats, financement réduit (-1 % Bud) et zéro lobbying.'
},
fasciste: {
label: 'Corporatisme de Guerre & Réquisition', drift: +0.45, confDelta: -1, budTax: 0.45,
techMult: 0.90, rivalPressureMult: 0.75, domesticRivalry: false,
taxRatePct: 34, taxDeltaPct: +20, stateProdPct: +12, privateProdPct: -4, strategicProdPct: +25,
fundCostDelta: -1, rndCostDelta: 0, expandCostDelta: +1, namePrefix: 'Cartel ',
modifiers: ['⚙️ +25 % Prod. Défense/Ind.', '🪖 +Armée mensuelle', '💶 Financement guerre -1 %', '🚫 Zéro grève'],
ownershipForm: 'cartel_guerre', ownershipIcon: '⚙️', ownershipLabel: 'Cartel de Guerre',
allowPrivatize: false, allowNationalize: true, natCost: 3, privGain: 0,
decreeId: 'war_requisition', decreeIcon: '⚙️', decreeTitle: 'Réquisition Militaro-Industrielle',
decreeCost: 4, decreeDesc: 'Réquisitionne Défense & Industrie : +Armée, +Tech militaire, grèves supprimées (-4 % Bud).',
desc: 'Productivité militaire et industrielle (+25 %), réquisition d’État et interdiction totale des grèves.'
},
monarchie: {
label: 'Compagnies à Charte Royale', drift: +0.8, confDelta: +1.2, budTax: 0.4,
techMult: 1.08, rivalPressureMult: 0.86, domesticRivalry: false,
taxRatePct: 20, taxDeltaPct: -25, stateProdPct: +12, privateProdPct: +12, strategicProdPct: +6,
fundCostDelta: 0, rndCostDelta: 0, expandCostDelta: -1, namePrefix: 'Cie Royale ',
modifiers: ['👑 -25 % Taxes de la Couronne', '⚡ +12 % Prod. à charte', '🌍 Export -1 % Bud', '✨ +Soft Power mensuel'],
ownershipForm: 'charte_royale', ownershipIcon: '👑', ownershipLabel: 'Charte Royale',
allowPrivatize: true, allowNationalize: false, natCost: 5, privGain: 6,
decreeId: 'royal_charter', decreeIcon: '👑', decreeTitle: 'Octroi de Chartes Royales',
decreeCost: 5, decreeDesc: 'Confère le sceau royal aux champions : +Rayonnement, +Soft Power et dividendes de la Couronne (-5 % Bud).',
desc: 'Privilèges fiscaux royaux (-25 % taxes), exportations à coût réduit (-1 % Bud) et prestige diplomatique.'
},
anarchiste: {
label: 'Coopératives Autogérées (SCOP)', drift: -0.55, confDelta: -1.5, budTax: 0.15,
techMult: 0.98, rivalPressureMult: 0.90, domesticRivalry: false,
taxRatePct: 12, taxDeltaPct: -55, stateProdPct: -5, privateProdPct: +15, strategicProdPct: 0,
fundCostDelta: 0, rndCostDelta: 0, expandCostDelta: 0, namePrefix: 'SCOP ',
modifiers: ['✊ +15 % Prod. coopérative', '✂️ -55 % Taxes (Redistribution)', '🛡️ Zéro grève & zéro lobbying'],
ownershipForm: 'cooperative', ownershipIcon: '✊', ownershipLabel: 'Coopérative Autogérée',
allowPrivatize: false, allowNationalize: false, natCost: 0, privGain: 0,
decreeId: 'coop_assembly', decreeIcon: '✊', decreeTitle: 'Congrès d’Autogestion Coopérative',
decreeCost: 3, decreeDesc: 'Mutualise les bénéfices entre travailleurs : +Pouvoir d’achat, +Popularité, zéro grève (-3 % Bud).',
desc: 'Quasi-exonération fiscale (-55 % taxes) reversée au Pouvoir d’achat et +15 % productivité autogérée.'
}
};
return map[regime] || map.centre;
}

function getCorporateIdeologyLocks(regime = state.regime) {
const mode = getCorporateIdeologyMode(regime);
const defs = {
communiste: {
governsCompanies: true,
lockedFiscalIds: ['stimulus', 'austerity'],
fallbackFiscalId: 'balanced',
fiscalReason: 'La planification centrale impose un budget planifié fixe : ni baisse d’impôts libérale ni austérité. Changez d’idéologie pour modifier la fiscalité.',
lockedParts: ['🔒 Propriété (100 % Combinats d’État)', '🔒 Fiscalité (Budget planifié imposé)', '🔒 Privatisation interdite']
},
droite: {
governsCompanies: true,
lockedFiscalIds: ['austerity'],
fallbackFiscalId: 'stimulus',
fiscalReason: 'Le Capitalisme Libéral verrouille l’allègement fiscal (austérité fiscale interdite). Changez d’idéologie pour durcir la fiscalité.',
lockedParts: ['🔒 Nationalisation interdite', '🔒 Subventions directes au privé interdites', '🔒 Austérité fiscale verrouillée']
},
anarchiste: {
governsCompanies: true,
lockedFiscalIds: ['austerity'],
fallbackFiscalId: 'stimulus',
fiscalReason: 'L’Autogestion SCOP interdit l’austérité étatique et maintient l’exonération coopérative. Changez d’idéologie pour modifier ce cadre.',
lockedParts: ['🔒 Propriété (100 % Coopératives SCOP)', '🔒 Financement centralisé d’État interdit', '🔒 Austérité étatique verrouillée']
},
extreme_gauche: {
governsCompanies: true,
lockedFiscalIds: ['stimulus'],
fallbackFiscalId: 'balanced',
fiscalReason: 'La Surtaxe du Capital interdit les baisses d’impôts libérales. Changez d’idéologie pour activer la relance fiscale.',
lockedParts: ['🔒 Privatisation des groupes publics interdite', '🔒 Impôts bas verrouillés (Surtaxe capital)']
},
fasciste: {
governsCompanies: true,
lockedFiscalIds: ['stimulus'],
fallbackFiscalId: 'balanced',
fiscalReason: 'L’économie de guerre interdit la relance fiscale libérale. Changez d’idéologie pour libéraliser la fiscalité.',
lockedParts: ['🔒 Privatisation interdite', '🔒 Export Défense/Industrie réquisitionné', '🔒 Relance libérale verrouillée']
},
souverainiste: {
governsCompanies: true,
lockedFiscalIds: [],
fallbackFiscalId: 'balanced',
fiscalReason: '',
lockedParts: ['🔒 Privatisation Défense/Énergie/Industrie interdite']
},
monarchie: {
governsCompanies: true,
lockedFiscalIds: ['austerity'],
fallbackFiscalId: 'balanced',
fiscalReason: 'Les privilèges fiscaux de la Couronne verrouillent l’austérité. Changez d’idéologie pour modifier ce statut fiscal.',
lockedParts: ['🔒 Nationalisation interdite (Charte Royale)', '🔒 Austérité fiscale verrouillée']
},
gauche: {
governsCompanies: true,
lockedFiscalIds: ['austerity'],
fallbackFiscalId: 'balanced',
fiscalReason: 'La Cogestion Sociale interdit la politique d’austérité budgétaire. Changez d’idéologie pour activer l’austérité.',
lockedParts: ['🔒 Privatisation du service public Énergie interdite', '🔒 Austérité budgétaire verrouillée']
},
centre: {
governsCompanies: false,
lockedFiscalIds: [],
fallbackFiscalId: 'balanced',
fiscalReason: '',
lockedParts: []
}
};
const d = defs[regime] || defs.centre;
return {
regime,
regimeLabel: mode.label,
governsCompanies: Boolean(d.governsCompanies),
lockedFiscalIds: d.lockedFiscalIds.slice(),
fallbackFiscalId: d.fallbackFiscalId || 'balanced',
fiscalReason: d.fiscalReason || '',
lockedParts: d.lockedParts.slice(),
changeHint: 'Ces paramètres sont directement pilotés par votre idéologie et ne peuvent être modifiés qu’en changeant d’idéologie.'
};
}

function getCompanyIdeologyLocks(c, regime = state.regime) {
const isState = Boolean(c && c.stateOwned);
const isStrategic = Boolean(c && (c.sectorKey === 'defense' || c.sectorKey === 'energy' || c.sectorKey === 'industry'));
const isWarSector = Boolean(c && (c.sectorKey === 'defense' || c.sectorKey === 'industry'));
const locks = {
toggle: null,
fund: null,
expand: null,
rnd_compete: null,
lockedTags: [],
lockedCount: 0
};
if (regime === 'communiste') {
locks.toggle = {
locked: true,
shortLabel: '🔒 Propriété : Combinat',
reason: 'Propriété 100 % étatique imposée par le Communisme : impossible de privatiser sans changer d’idéologie.'
};
locks.lockedTags.push('🔒 Propriété État');
} else if (regime === 'anarchiste') {
locks.toggle = {
locked: true,
shortLabel: '🔒 Propriété : SCOP',
reason: 'Statut Coopérative Autogérée imposé par l’Anarchisme : impossible de nationaliser ou privatiser sans changer d’idéologie.'
};
locks.fund = {
locked: true,
shortLabel: '🔒 Financer (SCOP)',
reason: 'Financement centralisé par l’État interdit sous Anarchisme (autogestion coopérative). Changez d’idéologie pour réactiver.'
};
locks.lockedTags.push('🔒 Propriété SCOP', '🔒 Financement État');
} else if (regime === 'droite') {
if (!isState) {
locks.toggle = {
locked: true,
shortLabel: '🔒 Privé (Idéologie)',
reason: 'Nationalisation interdite sous Capitalisme Libéral. Changez d’idéologie pour nationaliser cette entreprise.'
};
locks.fund = {
locked: true,
shortLabel: '🔒 Financer (Libéral)',
reason: 'Subvention publique directe interdite au secteur privé sous Capitalisme Libéral (laissez-faire). Utilisez R&D/Export ou changez d’idéologie.'
};
locks.lockedTags.push('🔒 Nationalisation', '🔒 Subvention directe');
}
} else if (regime === 'extreme_gauche') {
if (isState) {
locks.toggle = {
locked: true,
shortLabel: '🔒 Public (Idéologie)',
reason: 'Privatisation interdite sous Nationalisation Stratégique. Changez d’idéologie pour privatiser cette entreprise.'
};
locks.lockedTags.push('🔒 Privatisation');
}
} else if (regime === 'fasciste') {
if (isState) {
locks.toggle = {
locked: true,
shortLabel: '🔒 Cartel (Idéologie)',
reason: 'Privatisation interdite sous Corporatisme de Guerre. Changez d’idéologie pour déverrouiller la propriété.'
};
locks.lockedTags.push('🔒 Privatisation');
}
if (isWarSector) {
locks.expand = {
locked: true,
shortLabel: '🔒 Export (Réquis.)',
reason: 'Production Défense/Industrie réquisitionnée pour l’effort national sous Corporatisme de Guerre. Changez d’idéologie pour exporter.'
};
locks.lockedTags.push('🔒 Export réquisitionné');
}
} else if (regime === 'souverainiste') {
if (isState && isStrategic) {
locks.toggle = {
locked: true,
shortLabel: '🔒 Strat. (Idéologie)',
reason: 'Privatisation des secteurs stratégiques (Défense, Énergie, Industrie) interdite par le Souverainisme. Changez d’idéologie pour privatiser.'
};
locks.lockedTags.push('🔒 Privatisation stratégique');
}
} else if (regime === 'monarchie') {
if (!isState) {
locks.toggle = {
locked: true,
shortLabel: '🔒 Charte (Idéologie)',
reason: 'Nationalisation interdite sur une Compagnie à Charte Royale. Changez d’idéologie pour nationaliser.'
};
locks.lockedTags.push('🔒 Charte Royale');
}
} else if (regime === 'gauche') {
if (isState && c && c.sectorKey === 'energy') {
locks.toggle = {
locked: true,
shortLabel: '🔒 Énergie (Idéologie)',
reason: 'Privatisation du service public de l’Énergie interdite par la Cogestion Sociale. Changez d’idéologie pour privatiser.'
};
locks.lockedTags.push('🔒 Service public Énergie');
}
}
locks.lockedCount = locks.lockedTags.length;
return locks;
}

function computeCompanyIdeologyTransform(c, regime = state.regime) {
const mode = getCorporateIdeologyMode(regime);
const locks = getCompanyIdeologyLocks(c, regime);
const isState = Boolean(c && c.stateOwned);
const isStrategic = Boolean(c && (c.sectorKey === 'defense' || c.sectorKey === 'energy' || c.sectorKey === 'industry'));
const isWarSector = Boolean(c && (c.sectorKey === 'defense' || c.sectorKey === 'industry'));
let prodPct = isState ? (mode.stateProdPct || 0) : (mode.privateProdPct || 0);
if (regime === 'fasciste' && isWarSector) prodPct = mode.strategicProdPct || 25;
else if (regime === 'souverainiste' && isStrategic) prodPct = mode.strategicProdPct || 14;
else if (regime === 'gauche' && (c?.loyalty || 60) >= 55) prodPct = Math.max(prodPct, 10);
else if (regime === 'anarchiste' && (state.stats?.pouv || 50) >= 48) prodPct = 15;
else if (regime === 'communiste' && isState) prodPct = mode.stateProdPct || 22;

let taxRatePct = typeof mode.taxRatePct === 'number' ? mode.taxRatePct : 26;
let taxDeltaPct = typeof mode.taxDeltaPct === 'number' ? mode.taxDeltaPct : 0;
if (regime === 'souverainiste' && !isStrategic) { taxRatePct = 27; taxDeltaPct = 0; }
if (regime === 'extreme_gauche' && isState) { taxRatePct = 36; taxDeltaPct = +28; }
if (regime === 'droite' && isState) { taxRatePct = 24; taxDeltaPct = -10; }

const fundCost = Math.max(2, 4 + ((regime === 'communiste' || (regime === 'extreme_gauche' && isState) || (regime === 'souverainiste' && isStrategic) || (regime === 'fasciste' && isWarSector)) ? (mode.fundCostDelta || 0) : 0));
const rndCost = Math.max(2, 4 + ((regime === 'droite' && !isState) ? (mode.rndCostDelta || 0) : 0));
const expandCost = Math.max(2, 3 + ((regime === 'droite' || regime === 'monarchie') ? (mode.expandCostDelta || 0) : (regime === 'fasciste' ? 1 : 0)));

let displayName = (c && c.name) ? c.name : 'Entreprise';
if (mode.namePrefix) {
const applyPrefix =
(regime === 'communiste' && isState) ||
(regime === 'anarchiste') ||
(regime === 'monarchie') ||
(regime === 'fasciste' && isWarSector) ||
(regime === 'extreme_gauche' && isState);
if (applyPrefix && !displayName.startsWith(mode.namePrefix)) {
displayName = `${mode.namePrefix}${displayName}`;
}
}

const perfBonus = Math.round(((prodPct * 0.014) + Math.max(0, -taxDeltaPct * 0.005)) * 100) / 100;
const taxBudContrib = Math.round(((taxRatePct / 100) * 0.22 + (isState && prodPct > 0 ? prodPct * 0.0025 : 0)) * 100) / 100;
const pibBonus = Math.round(Math.max(0, prodPct * 0.0017 + Math.max(0, -taxDeltaPct * 0.0008)) * 100) / 100;
const confBonus = taxDeltaPct < 0 ? Math.round((-taxDeltaPct) * 0.008 * 100) / 100 : (taxDeltaPct > 30 && !isState ? -0.22 : 0);

let badgeText = '';
let badgeTone = 'neutral';
if (regime === 'communiste') { badgeText = `⚙️ +${prodPct}% Prod. État`; badgeTone = 'state'; }
else if (regime === 'droite') { badgeText = !isState ? `✂️ ${taxDeltaPct}% Taxes · +${prodPct}% Prod.` : '🔓 Privatisation conseillée'; badgeTone = !isState ? 'good' : 'warn'; }
else if (regime === 'anarchiste') { badgeText = `✊ +${prodPct}% SCOP · ${taxDeltaPct}% Taxes`; badgeTone = 'good'; }
else if (regime === 'fasciste') { badgeText = isWarSector ? `⚙️ +${prodPct}% Prod. Guerre` : '📦 Secteur civil'; badgeTone = isWarSector ? 'warn' : 'neutral'; }
else if (regime === 'monarchie') { badgeText = `👑 ${taxDeltaPct}% Taxes · Export -1%`; badgeTone = 'royal'; }
else if (regime === 'souverainiste') { badgeText = isStrategic ? `🛡️ +${prodPct}% Strat. · ${taxDeltaPct}% Taxes` : '🛡️ Marché protégé'; badgeTone = isStrategic ? 'good' : 'neutral'; }
else if (regime === 'extreme_gauche') { badgeText = isState ? `⚙️ +${prodPct}% Prod. Publique` : `⚖️ Surtaxe +${taxDeltaPct}%`; badgeTone = isState ? 'state' : 'warn'; }
else if (regime === 'gauche') { badgeText = `🤝 +${prodPct}% Cogestion`; badgeTone = 'good'; }
else { badgeText = `⚖️ ${taxDeltaPct}% Taxes · +${prodPct}% Prod.`; badgeTone = 'good'; }

const taxDeltaLabel = taxDeltaPct < 0 ? `${taxDeltaPct}%` : taxDeltaPct > 0 ? `+${taxDeltaPct}%` : 'std';
return {
regime,
displayName,
productivityPct: prodPct,
taxRatePct,
taxDeltaPct,
taxDeltaLabel,
fundCost,
rndCost,
expandCost,
perfBonus,
taxBudContrib,
pibBonus,
confBonus,
badgeText,
badgeTone,
locks,
isSynergized: prodPct >= 12 || taxDeltaPct <= -20
};
}

function syncDynamicCorporateIdeologyState(silent = true) {
if (!state.corporate || !Array.isArray(state.corporate.companies)) return;
const corp = state.corporate;
if (corp.lastAppliedRegime && corp.lastAppliedRegime !== state.regime) {
corp.lastAppliedRegime = state.regime;
applyIdeologyToCorporations(state.regime, silent);
} else {
corp.lastAppliedRegime = state.regime;
}
const regimeLocks = getCorporateIdeologyLocks(state.regime);
if (regimeLocks.lockedFiscalIds.includes(state.fiscalPolicy)) {
state.fiscalPolicy = regimeLocks.fallbackFiscalId || 'balanced';
}
let totalProd = 0;
let totalTax = 0;
corp.companies.forEach(c => {
const tf = computeCompanyIdeologyTransform(c, state.regime);
c.ideologyTransform = tf;
totalProd += tf.productivityPct;
totalTax += tf.taxRatePct;
});
const n = Math.max(1, corp.companies.length);
corp.avgProductivityPct = Math.round(totalProd / n);
corp.avgTaxRatePct = Math.round(totalTax / n);
}

const CORP_TECH_MILESTONES = {
tech: [
{ level: 1, icon: '💻', title: 'Cloud Souverain & Data Centers IA', desc: 'Déploiement d’une infrastructure cloud nationale à faible latence.' },
{ level: 2, icon: '🧠', title: 'Modèles IA Multimodaux Industriels', desc: 'Automatisation cognitive des chaînes logistiques et de la conception.' },
{ level: 3, icon: '🔬', title: 'Gravure Lithographique 2 nm', desc: 'Production de puces haute densité réduisant de 40 % la consommation énergétique.' },
{ level: 4, icon: '💡', title: 'Processeurs Photoniques Hybrides', desc: 'Calcul optique ultra-rapide ouvrant une avance décisive sur les rivaux mondiaux.' },
{ level: 5, icon: '🌌', title: 'Calculateur Quantique Tolérant aux Fautes', desc: 'Percée technologique historique en cryptographie, pharmacie et simulation.' }
],
energy: [
{ level: 1, icon: '⚡', title: 'Réseaux Électriques Intelligents (Smart Grid)', desc: 'Pilotage prédictif des pics de demande et réduction des pertes en ligne.' },
{ level: 2, icon: '🔋', title: 'Stockage Stationnaire Haute Densité', desc: 'Méga-batteries industrielles stabilisant l’approvisionnement électrique national.' },
{ level: 3, icon: '🧪', title: 'Électrolyseurs Hydrogène Vert Gen-3', desc: 'Décarbonation compétitive de la sidérurgie, du fret maritime et de la chimie.' },
{ level: 4, icon: '⚛️', title: 'Petits Réacteurs Modulaires (SMR Gen-4)', desc: 'Énergie pilotable compacte exportable vers les hubs industriels partenaires.' },
{ level: 5, icon: '☀️', title: 'Démonstrateur de Fusion Magnétique Compacte', desc: 'Énergie abondante quasi illimitée bouleversant l’équilibre énergétique mondial.' }
],
defense: [
{ level: 1, icon: '📡', title: 'Radar AESA Multi-Bandes Numérique', desc: 'Détection longue portée améliorée contre cibles furtives et drones.' },
{ level: 2, icon: '🛸', title: 'Essaims de Drones Autonomes Collaboratifs', desc: 'Systèmes tactiques coordonnés par IA embarquée résistants au brouillage.' },
{ level: 3, icon: '🛡️', title: 'Bouclier Laser Anti-Missiles Tactique', desc: 'Interception dirigée à faible coût unitaire pour infrastructures et navires.' },
{ level: 4, icon: '🚀', title: 'Propulsion Hypersonique Manœuvrante Mach 7', desc: 'Nouvelle génération de vecteurs aéronavals à haute survivabilité.' },
{ level: 5, icon: '🛰️', title: 'Constellation C4ISR Orbitale Souveraine', desc: 'Supériorité informationnelle globale terre-mer-air-espace en temps réel.' }
],
industry: [
{ level: 1, icon: '🏭', title: 'Usines Connectées & Jumeaux Numériques', desc: 'Maintenance prédictive et baisse de 18 % des coûts de production.' },
{ level: 2, icon: '🤖', title: 'Robotique Humanoïde & Lignes Flexibles', desc: 'Relocalisation compétitive sur les chaînes d’assemblage complexes.' },
{ level: 3, icon: '🔋', title: 'Batteries Solide-État 1 200 km', desc: 'Révolution industrielle dans la mobilité électrique, l’aéronautique et le fret.' },
{ level: 4, icon: '🧬', title: 'Matériaux Composites Biosourcés Ultra-Légers', desc: 'Alliages et polymères nouvelle génération pour l’aérospatial et le naval.' },
{ level: 5, icon: '⚙️', title: 'Giga-Fonderies Autonomes Zéro Carbone', desc: 'Standard mondial de production industrielle circulaire à très haute marge.' }
],
finance: [
{ level: 1, icon: '💳', title: 'Paiements Instantanés Transfrontaliers', desc: 'Compensation commerciale en temps réel sur les corridors internationaux.' },
{ level: 2, icon: '📊', title: 'Moteurs IA d’Analyse Risque & Crédit', desc: 'Réduction des défauts bancaires et financement accéléré des PME exportatrices.' },
{ level: 3, icon: '🔐', title: 'Actifs Tokenisés & Obligations Souveraines', desc: 'Liquidité continue sur les marchés de capitaux et coûts d’émission réduits.' },
{ level: 4, icon: '🌐', title: 'Chambre de Compensation Souveraine Multi-Devises', desc: 'Autonomie financière accrue face aux sanctions et volatilités externes.' },
{ level: 5, icon: '🛡️', title: 'Sécurité Post-Quantique Bancaire Globale', desc: 'Architecture cryptographique inviolable adoptée par les grandes places financières.' }
],
luxury: [
{ level: 1, icon: '👜', title: 'Traçabilité Blockchain & Maisons Haute Couture', desc: 'Authentification cryptographique et renforcement des marges sur l’export de prestige.' },
{ level: 2, icon: '💎', title: 'Ateliers Savoir-Faire & Design Assisté par IA', desc: 'Personnalisation sur mesure à grande échelle et cycle de collection accéléré.' },
{ level: 3, icon: '🧵', title: 'Textiles Durables & Cuirs Biosourcés d’Exception', desc: 'Standard environnemental mondial dans la mode, la joaillerie et la cosmétique.' },
{ level: 4, icon: '🏛️', title: 'Réseaux Flagship Immersifs Mondiaux', desc: 'Expériences clients phares dans les grandes métropoles d’Europe, d’Amérique et d’Asie.' },
{ level: 5, icon: '👑', title: 'Hégémonie Culturelle & Luxe Souverain', desc: 'Domination incontestée du prestige mondial, dopant Soft Power et exportations.' }
]
};

const CORP_DISTRESS_CAUSES = {
tech: ['retard sur la génération de puces', 'guerre des prix sur le cloud', 'fuite de talents R&D', 'cyber-incident sur la chaîne logicielle'],
energy: ['volatilité brutale des cours énergétiques', 'surcoût d’infrastructure réseau', 'goulot d’approvisionnement critique', 'contentieux réglementaire carbone'],
defense: ['retard de livraison sur programme majeur', 'pénurie de composants électroniques', 'annulation d’un contrat export', 'dérive budgétaire sur prototype'],
industry: ['rappel industriel coûteux', 'tension logistique et coût des intrants', 'offensive tarifaire d’un rival étranger', 'grève dans les usines d’assemblage'],
finance: ['exposition à des créances douteuses', 'resserrement brutal de liquidité', 'fuite de capitaux spéculatifs', 'amende de conformité internationale'],
luxury: ['contraction de la demande mondiale de prestige', 'hausse des droits de douane sur le luxe', 'contrefaçon industrielle à grande échelle', 'ralentissement du tourisme international']
};

function computeCorporateCompanySeed(c, nationId = state.playerId) {
const raw = `${String(nationId || '')}:${String(c?.id || '')}:${String(c?.name || '')}`;
let acc = 0;
for (let i = 0; i < raw.length; i++) {
acc = (acc * 31 + raw.charCodeAt(i)) % 1000003;
}
return acc;
}

function getCorporateTechMilestone(sectorKey, level, usedTitles = null, seed = 0) {
if (typeof __BRIDGE__ !== 'undefined' && __BRIDGE__.techSystem && typeof __BRIDGE__.techSystem.getCorporateTechForCompany === 'function') {
return __BRIDGE__.techSystem.getCorporateTechForCompany(sectorKey, level, usedTitles, seed);
}
const list = CORP_TECH_MILESTONES[sectorKey] || CORP_TECH_MILESTONES.industry;
const usedSet = Array.isArray(usedTitles)
? new Set(usedTitles.map(t => String(t || '').trim().toLowerCase()))
: (usedTitles instanceof Set ? new Set(Array.from(usedTitles, t => String(t || '').trim().toLowerCase())) : null);
const baseIdx = clamp((Math.round(level) || 1) - 1, 0, list.length - 1);
if (!usedSet || !usedSet.has(String(list[baseIdx].title || '').trim().toLowerCase())) {
return list[baseIdx];
}
for (let i = 0; i < list.length; i++) {
const cand = list[(baseIdx + i) % list.length];
if (!usedSet.has(String(cand.title || '').trim().toLowerCase())) return cand;
}
for (const sec of Object.keys(CORP_TECH_MILESTONES)) {
const secList = CORP_TECH_MILESTONES[sec] || [];
for (let i = 0; i < secList.length; i++) {
if (!usedSet.has(String(secList[i].title || '').trim().toLowerCase())) return secList[i];
}
}
return list[baseIdx];
}

function findCorporateTechMilestoneByTitle(title, sectorKey = 'industry', level = 1) {
const norm = String(title || '').trim().toLowerCase();
if (!norm) return null;
if (typeof __BRIDGE__ !== 'undefined' && __BRIDGE__.techSystem) {
if (typeof __BRIDGE__.techSystem.findCorporateTechByTitle === 'function') {
const found = __BRIDGE__.techSystem.findCorporateTechByTitle(title, sectorKey);
if (found) return found;
}
const bank = __BRIDGE__.techSystem.CORPORATE_TECH_BANK;
if (bank && typeof bank === 'object') {
const secs = Object.keys(bank);
const orderedSecs = sectorKey && bank[sectorKey] ? [sectorKey, ...secs.filter(s => s !== sectorKey)] : secs;
for (let si = 0; si < orderedSecs.length; si++) {
const secBank = bank[orderedSecs[si]];
if (!secBank) continue;
for (let lv = 1; lv <= 5; lv++) {
const variants = secBank[lv];
if (!Array.isArray(variants)) continue;
for (let vi = 0; vi < variants.length; vi++) {
if (String(variants[vi].title || '').trim().toLowerCase() === norm) {
return variants[vi];
}
}
}
}
}
}
const allSecs = Object.keys(CORP_TECH_MILESTONES);
const orderedFallback = sectorKey && CORP_TECH_MILESTONES[sectorKey]
? [sectorKey, ...allSecs.filter(s => s !== sectorKey)]
: allSecs;
for (let si = 0; si < orderedFallback.length; si++) {
const secList = CORP_TECH_MILESTONES[orderedFallback[si]] || [];
for (let i = 0; i < secList.length; i++) {
if (String(secList[i].title || '').trim().toLowerCase() === norm) {
return secList[i];
}
}
}
return null;
}

function getCorporateOwnershipBadge(c, regime = state.regime) {
const form = c && c.ownershipForm ? c.ownershipForm : (c && c.stateOwned ? 'public' : 'prive');
if (regime === 'communiste' || form === 'combinat') return { icon: '🚩', label: 'Combinat d’État', color: '#FDBA74' };
if (regime === 'anarchiste' || form === 'cooperative') return { icon: '✊', label: 'Coopérative SCOP', color: '#FDE047' };
if (form === 'cartel_guerre') return { icon: '⚙️', label: 'Cartel de Guerre', color: '#FCA5A5' };
if (form === 'charte_royale') return { icon: '👑', label: 'Charte Royale', color: '#FDE68A' };
if (form === 'patriotique') return { icon: '🛡️', label: c.stateOwned ? 'Public Protégé' : 'Champion Protégé', color: '#A5B4FC' };
if (form === 'mixte_social') return { icon: '🤝', label: c.stateOwned ? 'Public Cogéré' : 'Cogestion', color: '#F9A8D4' };
if (c && c.stateOwned) return { icon: '🏛️', label: 'Public / État', color: '#7DD3FC' };
return { icon: '💼', label: 'Privé', color: '#CBD5E1' };
}

const CURATED_LUXURY_RIVALS = [
{ name: 'Richemont / Swatch', nationId: 'CH', size: 78, icon: '⌚' },
{ name: 'Prada / Armani Group', nationId: 'IT', size: 76, icon: '👠' },
{ name: 'Burberry / Diageo', nationId: 'UK', size: 74, icon: '🧥' },
{ name: 'Estée Lauder / Tapestry', nationId: 'US', size: 77, icon: '💎' },
{ name: 'Shiseido / Fast Retailing', nationId: 'JP', size: 75, icon: '👘' },
{ name: 'Inditex', nationId: 'ES', size: 76, icon: '👗' }
];
const CURATED_TECH_AI_TELECOM_RIVALS = [
{ name: 'OpenAI / Microsoft', nationId: 'US', size: 84, icon: '🤖', subsector: 'ai_cloud_telecom' },
{ name: 'Google / Alphabet', nationId: 'US', size: 85, icon: '🌐', subsector: 'ai_cloud_telecom' },
{ name: 'Anthropic / AWS', nationId: 'US', size: 80, icon: '🧠', subsector: 'ai_cloud_telecom' },
{ name: 'SAP / Deutsche Telekom', nationId: 'DE', size: 75, icon: '📡', subsector: 'ai_cloud_telecom' },
{ name: 'Nokia / Ericsson', nationId: 'SE', size: 73, icon: '📶', subsector: 'ai_cloud_telecom' },
{ name: 'Huawei / Baidu', nationId: 'CN', size: 81, icon: '🛰️', subsector: 'ai_cloud_telecom' }
];
const GLOBAL_TECH_PEER_NATIONS = new Set(['US', 'DE', 'UK', 'IT', 'ES', 'NL', 'JP', 'KR', 'TW', 'CN', 'IN', 'SE', 'CH', 'CA']);
const AI_CLOUD_TELECOM_REGEX = /mistral|orange|openai|microsoft|google|alphabet|anthropic|aws|cloud|\bia\b|télécom|telecom|sap|huawei|baidu|nokia|ericsson|softbank|ntt|tencent|deepmind|telefonica|vodafone|deutsche telekom|oracle|meta/i;
const ECOMMERCE_TECH_REGEX = /shopify|mercado|rakuten|zalando|jumia|grab|sea limited/i;
function pickForeignRivalForCompany(c, nationId) {
const candidates = [];
const isAiCloudTelecom = c.sectorKey === 'tech' && AI_CLOUD_TELECOM_REGEX.test(`${c.name || ''} ${c.sector || ''}`);
if (c.sectorKey === 'luxury') {
for (let i = 0; i < CURATED_LUXURY_RIVALS.length; i++) {
const lr = CURATED_LUXURY_RIVALS[i];
if (lr.nationId === nationId) continue;
candidates.push({
name: lr.name,
nationId: lr.nationId,
nationName: COUNTRIES_MAP[lr.nationId]?.name || lr.nationId,
size: lr.size,
techLevel: lr.size >= 82 ? 2 : 1,
icon: lr.icon || '👜',
domestic: false,
intensity: 'duel'
});
}
}
if (c.sectorKey === 'tech') {
for (let i = 0; i < CURATED_TECH_AI_TELECOM_RIVALS.length; i++) {
const tr = CURATED_TECH_AI_TELECOM_RIVALS[i];
if (tr.nationId === nationId) continue;
candidates.push({
name: tr.name,
nationId: tr.nationId,
nationName: COUNTRIES_MAP[tr.nationId]?.name || tr.nationId,
size: tr.size,
techLevel: tr.size >= 80 ? 2 : 1,
icon: tr.icon || '🤖',
subsector: tr.subsector,
domestic: false,
intensity: 'duel'
});
}
}
for (const nid in NATIONAL_CORP_PRESETS) {
if (nid === nationId) continue;
const preset = NATIONAL_CORP_PRESETS[nid];
if (!preset || !Array.isArray(preset.companies)) continue;
for (let i = 0; i < preset.companies.length; i++) {
const fc = preset.companies[i];
if (fc.sectorKey === c.sectorKey) {
if (candidates.some(x => x.name === fc.name && x.nationId === nid)) continue;
candidates.push({
name: fc.name,
nationId: nid,
nationName: COUNTRIES_MAP[nid]?.name || nid,
size: fc.size,
techLevel: fc.size >= 84 ? 2 : 1,
icon: fc.icon || c.icon || '🏢',
domestic: false,
intensity: 'duel'
});
}
}
}
if (!candidates.length) {
return {
name: c.sectorKey === 'luxury' ? 'Richemont / Swatch' : (c.sectorKey === 'tech' ? 'OpenAI / Microsoft' : 'Consortium Global'),
nationId: c.sectorKey === 'luxury' ? 'CH' : 'US',
nationName: c.sectorKey === 'luxury' ? 'Suisse' : 'États-Unis',
size: Math.max(55, (c.size || 55) + 4),
techLevel: 1,
icon: c.sectorKey === 'luxury' ? '⌚' : (c.sectorKey === 'tech' ? '🤖' : '🌐'),
domestic: false,
intensity: 'duel'
};
}
const pDef = COUNTRIES_MAP[nationId];
const pCont = pDef ? pDef.continent : 'EU';
const pIsWestern = Boolean((typeof EU_CORE_DIPLO_IDS !== 'undefined' && EU_CORE_DIPLO_IDS.has(nationId)) || (typeof WESTERN_ALIGNED_IDS !== 'undefined' && WESTERN_ALIGNED_IDS.has(nationId)));
const scoreCandidate = (cand) => {
let dist = Math.abs(cand.size - (c.size || 60));
const cDef = COUNTRIES_MAP[cand.nationId];
if (c.sectorKey === 'tech') {
if (pIsWestern && cand.nationId === 'RU') dist += 36;
if (GLOBAL_TECH_PEER_NATIONS.has(cand.nationId)) dist -= 8;
if (cDef && (cDef.continent === pCont || cDef.continent === 'NA' || cDef.continent === 'AS')) dist -= 4;
if (isAiCloudTelecom) {
const candIsAiTelecom = cand.subsector === 'ai_cloud_telecom' || AI_CLOUD_TELECOM_REGEX.test(cand.name || '');
const candIsEcom = ECOMMERCE_TECH_REGEX.test(cand.name || '');
if (candIsAiTelecom) dist -= (cand.subsector === 'ai_cloud_telecom' ? 30 : 22);
else dist += 14;
if (candIsEcom) dist += 36;
}
} else if (c.sectorKey === 'luxury') {
if (cDef && (cDef.continent === 'EU' || cDef.continent === 'NA' || cDef.continent === 'AS')) dist -= 6;
} else if (c.sectorKey === 'defense' || c.sectorKey === 'finance') {
if (cDef && (cDef.continent === pCont || cand.nationId === 'US' || cand.nationId === 'UK' || cand.nationId === 'DE' || cand.nationId === 'JP')) dist -= 3;
}
return dist;
};
const seed = (String(nationId || 'FR').charCodeAt(0) * 13 + String(c.id || 'c1').charCodeAt(1) * 7 + (c.name || '').length) % candidates.length;
candidates.sort((a, b) => scoreCandidate(a) - scoreCandidate(b));
const topPool = candidates.slice(0, Math.min(3, candidates.length));
const picked = { ...topPool[seed % topPool.length] };
delete picked.subsector;
return picked;
}

function ensureChampionExtendedFields(c, nationId = state.playerId, allCompanies = null) {
if (!c) return c;
const usedTitles = Array.isArray(allCompanies)
? allCompanies.filter(other => other && other !== c && other.id !== c.id && other.latestTech).map(other => other.latestTech)
: [];
const usedNormSet = new Set(usedTitles.map(t => String(t || '').trim().toLowerCase()));
const compSeed = computeCorporateCompanySeed(c, nationId);
// Soft migration for legacy saves where LVMH/Inditex were tagged 'industry' or Mistral matched Yandex/Shopify
if ((c.name === 'LVMH' || c.name === 'Inditex') && c.sectorKey === 'industry') {
c.sectorKey = 'luxury';
if (c.latestTech === 'Usines Connectées & Jumeaux Numériques') {
const migratedMs = getCorporateTechMilestone('luxury', c.techLevel || 1, usedTitles, compSeed);
c.latestTech = migratedMs.title;
c.latestTechDesc = migratedMs.desc || '';
c.latestTechIcon = migratedMs.icon || c.icon || '🔬';
}
if (c.rival && (c.rival.nationId === 'SA' || /SABIC/i.test(c.rival.name || ''))) {
c.rival = pickForeignRivalForCompany(c, nationId);
}
}
if (c.sectorKey === 'tech' && /mistral|orange/i.test(c.name || '') && c.rival && (c.rival.nationId === 'RU' || /yandex|shopify/i.test(c.rival.name || ''))) {
c.rival = pickForeignRivalForCompany(c, nationId);
}
ensureChampionGlobalReach(c, nationId);
if (typeof c.techLevel !== 'number' || !Number.isFinite(c.techLevel)) {
c.techLevel = (c.size || 50) >= 82 ? 2 : 1;
}
c.techLevel = clamp(Math.round(c.techLevel), 1, 5);
if (typeof c.techProgress !== 'number' || !Number.isFinite(c.techProgress)) {
c.techProgress = 18 + ((String(c.name || '').length * 11) % 45);
}
c.techProgress = clamp(Math.round(c.techProgress), 0, 100);
const currentNorm = String(c.latestTech || '').trim().toLowerCase();
if (!currentNorm || usedNormSet.has(currentNorm)) {
const ms = getCorporateTechMilestone(c.sectorKey, c.techLevel, usedTitles, compSeed);
c.latestTech = ms.title;
c.latestTechDesc = ms.desc || '';
c.latestTechIcon = ms.icon || c.icon || '🔬';
} else if (!c.latestTechDesc || !c.latestTechIcon) {
const existingMs = findCorporateTechMilestoneByTitle(c.latestTech, c.sectorKey, c.techLevel);
if (!c.latestTechDesc) {
c.latestTechDesc = (existingMs && existingMs.desc) || `Feuille de route technologique prioritaire de ${c.name || 'ce champion'}.`;
}
if (!c.latestTechIcon) {
c.latestTechIcon = (existingMs && existingMs.icon) || c.icon || '🔬';
}
}
if (typeof c.marketShare !== 'number' || !Number.isFinite(c.marketShare)) {
c.marketShare = clamp(Math.round(14 + (c.size || 50) * 0.34), 10, 56);
}
if (!c.rival || typeof c.rival !== 'object' || !c.rival.name) {
c.rival = pickForeignRivalForCompany(c, nationId);
}
if (Array.isArray(allCompanies)) {
const domPeer = allCompanies.find(other => other && other.id !== c.id && other.sectorKey === c.sectorKey);
c.domesticRivalName = domPeer ? domPeer.name : '';
}
if (!c.distress || typeof c.distress !== 'object') {
c.distress = {
active: Boolean(c.crashed),
level: c.crashed ? 'crisis' : 'none',
turns: c.crashed ? (c.crashTurns || 3) : 0,
reason: c.crashed ? (c.crashReason || 'turbulence de marché') : ''
};
} else if (c.crashed) {
c.distress.active = true;
c.distress.level = 'crisis';
c.distress.turns = Math.max(1, c.crashTurns || c.distress.turns || 1);
c.distress.reason = c.crashReason || c.distress.reason || 'turbulence de marché';
}
if (!c.ownershipForm) {
const mode = getCorporateIdeologyMode(state.regime);
if (state.regime === 'communiste') c.ownershipForm = 'combinat';
else if (state.regime === 'anarchiste') c.ownershipForm = 'cooperative';
else if (state.regime === 'monarchie') c.ownershipForm = 'charte_royale';
else if (state.regime === 'souverainiste') c.ownershipForm = 'patriotique';
else if (state.regime === 'gauche') c.ownershipForm = 'mixte_social';
else if (state.regime === 'fasciste' && (c.sectorKey === 'defense' || c.sectorKey === 'industry')) c.ownershipForm = 'cartel_guerre';
else c.ownershipForm = c.stateOwned ? 'public' : (mode.ownershipForm || 'prive');
}
if (typeof c.protectionTurns !== 'number' || !Number.isFinite(c.protectionTurns)) c.protectionTurns = 0;
if (!c.lastTurnYield || typeof c.lastTurnYield !== 'object') {
  c.lastTurnYield = {
    turn: 0,
    moodIcon: '📊',
    moodLabel: 'En attente du bilan mensuel',
    moodTone: 'neutral',
    mult: 1.0,
    bud: 0,
    pib: 0,
    arm: 0,
    pouv: 0,
    softPower: 0,
    surplusMat: null,
    surplusAmt: 0,
    influencedByCountry: Boolean(c.stateOwned),
    healthScore: null,
    healthImpact: 0
  };
}
return c;
}

function finalizeCorporateLatestTechs(companies, nationId = state.playerId) {
if (!Array.isArray(companies)) return;
for (let i = 0; i < companies.length; i++) {
ensureChampionExtendedFields(companies[i], nationId, companies);
}
// Passe de dédoublonnage stricte et définitive de latestTech + latestTechDesc + latestTechIcon
const seenNorm = new Set();
const usedRaw = [];
for (let i = 0; i < companies.length; i++) {
const c = companies[i];
if (!c || typeof c !== 'object') continue;
const curTitle = String(c.latestTech || '').trim();
const curNorm = curTitle.toLowerCase();
if (!curNorm || seenNorm.has(curNorm)) {
const compSeed = computeCorporateCompanySeed(c, nationId) + i * 17;
const ms = getCorporateTechMilestone(c.sectorKey, c.techLevel || 1, usedRaw, compSeed);
c.latestTech = ms.title;
c.latestTechDesc = ms.desc || `Feuille de route technologique prioritaire de ${c.name || 'ce champion'}.`;
c.latestTechIcon = ms.icon || c.icon || '🔬';
} else if (!c.latestTechDesc || !c.latestTechIcon) {
const resolved = findCorporateTechMilestoneByTitle(curTitle, c.sectorKey, c.techLevel || 1);
if (!c.latestTechDesc) {
c.latestTechDesc = (resolved && resolved.desc) || `Feuille de route technologique prioritaire de ${c.name || 'ce champion'}.`;
}
if (!c.latestTechIcon) {
c.latestTechIcon = (resolved && resolved.icon) || c.icon || '🔬';
}
}
const finalTitle = String(c.latestTech || '').trim();
if (finalTitle) {
seenNorm.add(finalTitle.toLowerCase());
usedRaw.push(finalTitle);
}
}
}

function recordCorporateTechFeed(entry) {
if (!state.corporate || !entry || !entry.title) return false;
if (!Array.isArray(state.corporate.techFeed)) state.corporate.techFeed = [];
const curTurn = state.turn || 1;
const normTitle = String(entry.title).trim().toLowerCase();
const duplicateSameTurn = state.corporate.techFeed.some(
item => item && Number(item.turn || 1) === curTurn && String(item.title || '').trim().toLowerCase() === normTitle
);
if (duplicateSameTurn) return false;
state.corporate.techFeed.unshift({
turn: curTurn,
date: formatDate(curTurn),
company: entry.company,
nationId: entry.nationId,
nationName: entry.nationName,
sectorKey: entry.sectorKey,
icon: entry.icon || '🔬',
title: entry.title,
desc: entry.desc || '',
isPlayer: Boolean(entry.isPlayer),
level: entry.level || 1
});
if (state.corporate.techFeed.length > 16) state.corporate.techFeed.pop();
return true;
}

function applyIdeologyToCorporations(newRegime, silent = false) {
if (!state.corporate || !Array.isArray(state.corporate.companies)) return;
const corp = state.corporate;
corp.lastAppliedRegime = newRegime;
const mode = getCorporateIdeologyMode(newRegime);
const prevPts = corp.points;
let changedCount = 0;
let summary = '';
corp.companies.forEach(c => {
ensureChampionExtendedFields(c, state.playerId, corp.companies);
if (newRegime === 'communiste') {
if (!c.stateOwned || c.ownershipForm !== 'combinat') changedCount++;
c.stateOwned = true;
c.ownershipForm = 'combinat';
c.loyalty = clamp(c.loyalty + 10, 20, 100);
} else if (newRegime === 'extreme_gauche') {
if (c.sectorKey === 'energy' || c.sectorKey === 'finance') {
if (!c.stateOwned) changedCount++;
c.stateOwned = true;
}
c.ownershipForm = c.stateOwned ? 'public' : 'mixte_social';
} else if (newRegime === 'gauche') {
c.ownershipForm = 'mixte_social';
c.loyalty = clamp(c.loyalty + 4, 20, 100);
changedCount++;
} else if (newRegime === 'droite') {
if (c.stateOwned && c.sectorKey !== 'defense') {
c.stateOwned = false;
changedCount++;
}
c.ownershipForm = c.stateOwned ? 'public' : 'prive';
} else if (newRegime === 'souverainiste') {
c.ownershipForm = 'patriotique';
c.protectionTurns = Math.max(c.protectionTurns || 0, 4);
changedCount++;
} else if (newRegime === 'fasciste') {
if (c.sectorKey === 'defense' || c.sectorKey === 'industry') {
c.stateOwned = true;
c.ownershipForm = 'cartel_guerre';
c.size = clamp(c.size + 4, 12, 100);
changedCount++;
} else {
c.ownershipForm = c.stateOwned ? 'public' : 'prive';
}
} else if (newRegime === 'monarchie') {
c.ownershipForm = 'charte_royale';
c.globalReach = clamp(Math.round((c.globalReach + 4) * 10) / 10, 5, 100);
changedCount++;
} else if (newRegime === 'anarchiste') {
c.stateOwned = false;
c.ownershipForm = 'cooperative';
c.loyalty = clamp(c.loyalty + 8, 20, 100);
changedCount++;
} else {
c.ownershipForm = c.stateOwned ? 'public' : 'prive';
}
});
if (!silent) {
if (newRegime === 'communiste') {
summary = `Nationalisation intégrale : ${corp.companies.length} champions convertis en Combinats d’État (zéro lobbying privé).`;
} else if (newRegime === 'droite') {
const windfall = Math.min(9, changedCount * 3);
if (windfall > 0) state.stats.bud = clamp(state.stats.bud + windfall);
summary = changedCount > 0
? `Privatisations libérales : ${formatPluralFr(changedCount, 'entreprise ouverte', 'entreprises ouvertes')} aux marchés (+${windfall} % Budget, R&D accélérée).`
: `Dérégulation libérale : confiance boursière et R&D des champions accélérées (+28 %).`;
} else if (newRegime === 'extreme_gauche') {
state.stats.pouv = clamp(state.stats.pouv + 3);
summary = `Nationalisation stratégique de l’Énergie et de la Finance : contrôle social renforcé (+3 % Pouvoir d’achat).`;
} else if (newRegime === 'fasciste') {
state.stats.arm = clamp(state.stats.arm + 4);
summary = `Réquisition militaro-industrielle : Défense et Industrie converties en Cartels de Guerre (+4 % Armée).`;
} else if (newRegime === 'monarchie') {
state.softPower = clamp((state.softPower || 40) + 4, 0, 100);
summary = `Chartes Royales octroyées aux champions nationaux (+4 Rayonnement & Soft Power).`;
} else if (newRegime === 'anarchiste') {
state.stats.pouv = clamp(state.stats.pouv + 5);
summary = `Autogestion généralisée : tous les champions transformés en Coopératives SCOP (+5 % Pouvoir d’achat).`;
} else if (newRegime === 'souverainiste') {
summary = `Patriotisme économique : bouclier protectionniste activé sur les champions pendant 4 mois.`;
} else if (newRegime === 'gauche') {
summary = `Cogestion sociale instaurée dans les grands groupes (risques de grève divisés par 2).`;
} else {
summary = `Modèle ${mode.label} appliqué au tissu économique national.`;
}
addChronicle(`🏢 MUTATION ÉCONOMIQUE (${mode.label}) : ${summary}`, 'ideology');
publishNewsArticle(
'ÉCONOMIE & IDÉOLOGIE',
`${getPlayerDisplayName()} : ${mode.label}`,
`${summary} Les entreprises nationales de l’indice ${corp.indexName} adaptent immédiatement leur gouvernance et leur stratégie industrielle.`,
false
);
}
recomputeCorporateIndex(prevPts);
}

function executeIdeologyCorporateDecree() {
if (!state.corporate || !Array.isArray(state.corporate.companies)) return;
const corp = state.corporate;
if ((corp.decreeCooldown || 0) > 0) return;
const mode = getCorporateIdeologyMode(state.regime);
if ((mode.decreeCost || 0) > 0 && state.stats.bud < mode.decreeCost) {
showToast('Budget insuffisant', `Il faut ${mode.decreeCost} % de Budget pour promulguer ce décret.`, 'warn', '💶', 3200);
return;
}
const prevPts = corp.points;
if (mode.decreeCost > 0) state.stats.bud = clamp(state.stats.bud - mode.decreeCost);
corp.decreeCooldown = 6;
let details = '';
if (mode.decreeId === 'five_year_plan') {
SFX.election();
corp.companies.forEach(c => {
c.stateOwned = true;
c.ownershipForm = 'combinat';
c.size = clamp(c.size + 5, 12, 100);
c.techProgress = clamp((c.techProgress || 0) + 18, 0, 100);
if (c.distress && c.distress.level === 'strain') {
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
}
});
state.stats.pib = clamp(state.stats.pib + 2);
details = 'Tous les Combinats d’État augmentent leur production (+5 Perf., difficultés résorbées, +2 % PIB).';
} else if (mode.decreeId === 'privatize_wave') {
SFX.trade();
let sold = 0;
corp.companies.forEach(c => {
if (c.stateOwned) { c.stateOwned = false; c.ownershipForm = 'prive'; sold++; }
c.techProgress = clamp((c.techProgress || 0) + 22, 0, 100);
c.size = clamp(c.size + 3, 12, 100);
});
const gain = 5 + sold * 3;
state.stats.bud = clamp(state.stats.bud + gain);
corp.confidence = clamp(corp.confidence + 9, 12, 100);
details = `${sold > 0 ? formatPluralFr(sold, 'entreprise privatisée', 'entreprises privatisées') : 'Dérégulation massive'} (+${gain} % Bud, +9 Confiance, +22 % progrès R&D).`;
} else if (mode.decreeId === 'protectionist_shield') {
SFX.diplomacy();
corp.companies.forEach(c => {
c.ownershipForm = 'patriotique';
c.protectionTurns = 5;
c.marketShare = clamp((c.marketShare || 25) + 4, 8, 68);
c.size = clamp(c.size + 3, 12, 100);
});
details = 'Préférence nationale activée 5 mois : +4 % part de marché et pression rivale fortement réduite.';
} else if (mode.decreeId === 'war_requisition') {
SFX.war();
corp.companies.forEach(c => {
if (c.sectorKey === 'defense' || c.sectorKey === 'industry') {
c.stateOwned = true;
c.ownershipForm = 'cartel_guerre';
c.size = clamp(c.size + 7, 12, 100);
c.techProgress = clamp((c.techProgress || 0) + 26, 0, 100);
}
});
state.stats.arm = clamp(state.stats.arm + 5);
details = 'Défense & Industrie mobilisées en Cartels de Guerre (+7 Perf., +26 % R&D défense, +5 % Armée).';
} else if (mode.decreeId === 'royal_charter') {
SFX.good();
corp.companies.forEach(c => {
c.ownershipForm = 'charte_royale';
c.globalReach = clamp(Math.round((c.globalReach + 8) * 10) / 10, 5, 100);
c.loyalty = clamp(c.loyalty + 8, 15, 100);
});
state.softPower = clamp((state.softPower || 40) + 4, 0, 100);
details = 'Chartes Royales étendues (+8 Rayonnement, +4 Soft Power, loyauté consolidée).';
} else if (mode.decreeId === 'coop_assembly') {
SFX.good();
corp.companies.forEach(c => {
c.stateOwned = false;
c.ownershipForm = 'cooperative';
if (c.distress && c.distress.level === 'strain') {
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
}
c.loyalty = clamp(c.loyalty + 10, 15, 100);
});
state.stats.pouv = clamp(state.stats.pouv + 5);
state.stats.pop = clamp(state.stats.pop + 3);
details = 'Coopératives autogérées renforcées (+5 % Pouvoir d’achat, +3 % Popularité, conflits sociaux apaisés).';
} else if (mode.decreeId === 'strategic_nationalization') {
SFX.election();
let nats = 0;
corp.companies.forEach(c => {
if (['energy', 'finance', 'industry'].includes(c.sectorKey) && !c.stateOwned) {
c.stateOwned = true;
c.ownershipForm = 'public';
nats++;
}
c.loyalty = clamp(c.loyalty + 6, 15, 100);
});
state.stats.pouv = clamp(state.stats.pouv + 4);
state.stats.pop = clamp(state.stats.pop + 2);
details = `${nats > 0 ? formatPluralFr(nats, 'groupe clé nationalisé', 'groupes clés nationalisés') : 'Contrôle public consolidé'} (+4 % Pouvoir d’achat, +2 % Popularité).`;
} else if (mode.decreeId === 'social_codetermination') {
SFX.good();
corp.companies.forEach(c => {
c.ownershipForm = 'mixte_social';
if (c.distress && c.distress.level === 'strain') {
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
}
c.techProgress = clamp((c.techProgress || 0) + 16, 0, 100);
c.loyalty = clamp(c.loyalty + 7, 15, 100);
});
state.stats.pouv = clamp(state.stats.pouv + 3);
details = 'Accords de cogestion et transition verte : difficultés résorbées, +16 % R&D et +3 % Pouvoir d’achat.';
} else {
SFX.good();
corp.companies.forEach(c => {
c.techProgress = clamp((c.techProgress || 0) + 25, 0, 100);
c.marketShare = clamp((c.marketShare || 25) + 2, 8, 68);
c.size = clamp(c.size + 3, 12, 100);
});
corp.confidence = clamp(corp.confidence + 6, 12, 100);
details = 'Pacte compétitivité : +25 % progrès R&D, +2 % parts de marché et +6 Confiance.';
}
recomputeCorporateIndex(prevPts);
addChronicle(`${mode.decreeIcon} DÉCRET ÉCONOMIQUE : ${mode.decreeTitle} — ${details}`, 'ideology');
setTicker(`${mode.decreeIcon} ${mode.decreeTitle.toUpperCase()} : ${details}`);
publishNewsArticle('ÉCONOMIE & IDÉOLOGIE', `${getPlayerDisplayName()} : ${mode.decreeTitle}`, details, false);
showToast(mode.decreeTitle, details, 'good', mode.decreeIcon, 4200);
if (typeof renderNationEconomy === 'function') renderNationEconomy();
if (typeof updateAllHUD === 'function') updateAllHUD();
}

function seedInitialCorporateTechFeed() {
if (!state.corporate || !Array.isArray(state.corporate.companies)) return;
if (!Array.isArray(state.corporate.techFeed)) state.corporate.techFeed = [];
// Garantit que latestTech et latestTechDesc de chaque champion sont générés et dédoublonnés avant publication
finalizeCorporateLatestTechs(state.corporate.companies, state.playerId);
const featuredCompany = state.corporate.companies.slice().sort((a, b) => (b.size || 0) - (a.size || 0))[0];
const usedFeedTitles = state.corporate.companies
.filter(c => c && c.latestTech)
.map(c => c.latestTech);
let featuredTitle = '';
let featuredDesc = '';
let featuredIcon = '🔬';
if (featuredCompany && featuredCompany.latestTech) {
featuredTitle = featuredCompany.latestTech;
const resolvedMs = (!featuredCompany.latestTechDesc || !featuredCompany.latestTechIcon)
? findCorporateTechMilestoneByTitle(featuredTitle, featuredCompany.sectorKey, featuredCompany.techLevel || 1)
: null;
featuredDesc = featuredCompany.latestTechDesc || (resolvedMs && resolvedMs.desc) || `Feuille de route technologique prioritaire de ${featuredCompany.name}.`;
featuredIcon = featuredCompany.latestTechIcon || (resolvedMs && resolvedMs.icon) || featuredCompany.icon || '🔬';
featuredCompany.latestTechDesc = featuredDesc;
featuredCompany.latestTechIcon = featuredIcon;
recordCorporateTechFeed({
company: featuredCompany.name,
nationId: state.playerId,
nationName: getPlayerDisplayName(),
sectorKey: featuredCompany.sectorKey,
icon: featuredIcon,
title: featuredTitle,
desc: featuredDesc,
isPlayer: true,
level: featuredCompany.techLevel || 1
});
}
const globalSpotlights = [
{ nationId: 'NL', company: 'ASML', sectorKey: 'tech', level: 3 },
{ nationId: 'US', company: 'Nvidia / Apple', sectorKey: 'tech', level: 4 },
{ nationId: 'CN', company: 'BYD / CATL', sectorKey: 'industry', level: 3 },
{ nationId: 'JP', company: 'Toyota', sectorKey: 'industry', level: 2 }
].filter(x => x.nationId !== state.playerId);
let addedSpotlights = 0;
for (let i = 0; i < globalSpotlights.length && addedSpotlights < 2; i++) {
const sp = globalSpotlights[i];
const spSeed = computeCorporateCompanySeed({ id: sp.nationId, name: sp.company }, sp.nationId);
const ms = getCorporateTechMilestone(sp.sectorKey, sp.level, usedFeedTitles, spSeed);
const nName = COUNTRIES_MAP[sp.nationId]?.name || sp.nationId;
const inserted = recordCorporateTechFeed({
company: sp.company,
nationId: sp.nationId,
nationName: nName,
sectorKey: sp.sectorKey,
icon: ms.icon,
title: ms.title,
desc: ms.desc,
isPlayer: false,
level: sp.level
});
if (inserted) {
usedFeedTitles.push(ms.title);
addedSpotlights++;
}
}
if (featuredCompany && featuredTitle) {
const rival = featuredCompany.rival;
const playerOf = typeof formatCountryWithArticle === 'function'
? formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' })
: `de ${getPlayerDisplayName()}`;
publishNewsArticle(
'TECH & ENTREPRISES',
`${featuredCompany.name} dévoile sa feuille de route : ${featuredTitle}`,
`${featuredDesc} Sur le marché mondial, le champion ${playerOf} engage un duel technologique direct face à ${rival ? `${rival.name} (${rival.nationName})` : 'ses concurrents internationaux'}.`,
false
);
}
}

function getChampionReachTier(reach) {
const r = clamp(Math.round(reach || 0), 0, 100);
const hubs = Math.max(1, Math.round((r / 100) * 20));
if (r >= 85) return { id: 'hegemon', label: 'Hégémonie', icon: '👑', cls: 'hegemon', hubs, color: '#FACC15' };
if (r >= 65) return { id: 'global', label: 'Mondial', icon: '🌐', cls: 'global', hubs, color: '#38BDF8' };
if (r >= 45) return { id: 'continental', label: 'Continental', icon: '🧭', cls: 'continental', hubs, color: '#818CF8' };
if (r >= 25) return { id: 'regional', label: 'Régional', icon: '🗺️', cls: 'regional', hubs, color: '#34D399' };
return { id: 'local', label: 'Local', icon: '🏠', cls: 'local', hubs, color: '#94A3B8' };
}
function ensureChampionGlobalReach(c, nationId = state.playerId) {
if (!c) return 0;
if (typeof c.globalReach !== 'number' || !Number.isFinite(c.globalReach)) {
const tierRank = POWER_TIER_META[computeDynamicNationTier(nationId).id]?.rank ?? 2;
const sectorBias = c.sectorKey === 'luxury' ? 7 : c.sectorKey === 'tech' || c.sectorKey === 'industry' ? 5 : c.sectorKey === 'finance' ? 4 : c.sectorKey === 'energy' ? 2 : 0;
c.globalReach = clamp(Math.round((c.size || 45) * 0.56 + tierRank * 4.5 + sectorBias), 12, 84);
}
if (typeof c.lastReachDelta !== 'number' || !Number.isFinite(c.lastReachDelta)) c.lastReachDelta = 0;
if (typeof c.exportBoostTurns !== 'number' || !Number.isFinite(c.exportBoostTurns)) c.exportBoostTurns = 0;
return c.globalReach;
}
function getCorporateGlobalReachSummary(corp, nationId = state.playerId) {
const list = (corp && Array.isArray(corp.companies)) ? corp.companies : [];
if (!list.length) {
return { avgReach: 0, totalHubs: 0, softPowerPerMonth: 0, pibBonus: 0, globalGiants: [], flagship: null, tier: getChampionReachTier(0) };
}
let weightedSum = 0;
let totalHubs = 0;
let flagship = list[0];
const globalGiants = [];
for (let i = 0; i < list.length; i++) {
const c = list[i];
const r = ensureChampionGlobalReach(c, nationId);
const eff = c.crashed ? r * 0.5 : (c.distress && c.distress.level === 'strain' ? r * 0.82 : r);
weightedSum += eff;
const tier = getChampionReachTier(r);
totalHubs += c.crashed ? Math.max(1, Math.floor(tier.hubs * 0.5)) : tier.hubs;
if (r >= 65 && !c.crashed) globalGiants.push(c);
if ((c.globalReach || 0) > (flagship.globalReach || 0)) flagship = c;
}
const techHubBonus = typeof getPlayerTechBonuses === 'function' ? (getPlayerTechBonuses().globalHubsBonus || 0) : 0;
totalHubs += techHubBonus;
const avgReach = Math.round(weightedSum / list.length);
const softPowerPerMonth = avgReach >= 26
? Math.round(Math.min(0.85, ((avgReach - 22) / 90) + globalGiants.length * 0.07) * 10) / 10
: 0;
const pibBonus = Math.round(Math.min(0.20, globalGiants.length * 0.04 + (avgReach >= 72 ? 0.06 : 0)) * 100) / 100;
return {
avgReach,
totalHubs,
softPowerPerMonth,
pibBonus,
globalGiants,
flagship,
tier: getChampionReachTier(avgReach)
};
}
function createDefaultCorporateState(nationId) {
const def = COUNTRIES_MAP[nationId];
const tierRank = POWER_TIER_META[computeDynamicNationTier(nationId).id]?.rank ?? 2;
const preset = NATIONAL_CORP_PRESETS[nationId];
const isComm = state.regime === 'communiste';
const isAnarch = state.regime === 'anarchiste';
if (preset) {
const companies = preset.companies.map(c => ({
...c,
stateOwned: isComm ? true : isAnarch ? false : Boolean(c.stateOwned),
loyalty: isComm ? 72 : 64,
fundingLevel: 0,
cooldown: 0,
crashed: false,
crashTurns: 0,
crashReason: '',
lastDelta: 0,
lastReachDelta: 0,
exportBoostTurns: 0
}));
finalizeCorporateLatestTechs(companies, nationId);
return {
indexName: preset.indexName,
basePoints: preset.basePoints,
points: preset.basePoints,
lastDeltaPct: 0,
confidence: isComm ? 52 : 66,
lobbyingPower: 0,
decreeCooldown: 0,
techFeed: [],
globalReachAvg: Math.round(companies.reduce((a, x) => a + x.globalReach, 0) / Math.max(1, companies.length)),
companies
};
}
const nName = def ? def.name : 'Nation';
const baseSz = Math.max(24, Math.min(74, 24 + tierRank * 10 + Math.round(((def?.baseStats?.pib || 50) - 50) * 0.35)));
const idxName = def?.continent === 'EU' ? `Indice ${def.id}-40` : `Bourse de ${def?.capital || nName}`;
const basePts = 1200 + tierRank * 1400 + Math.round((def?.baseStats?.pib || 50) * 28);
const companies = [
{ id: 'c1', name: `${nName} Énergie`,    sector: 'Énergie & Mines', sectorKey: 'energy',   icon: '⚡', size: clamp(baseSz + 4, 20, 92), stateOwned: isComm, loyalty: 64, fundingLevel: 0, cooldown: 0, crashed: false, crashTurns: 0, crashReason: '', lastDelta: 0, lastReachDelta: 0, exportBoostTurns: 0 },
{ id: 'c2', name: `Banque de ${def?.capital || nName}`, sector: 'Finance', sectorKey: 'finance', icon: '🏦', size: clamp(baseSz + 2, 20, 92), stateOwned: isComm, loyalty: 64, fundingLevel: 0, cooldown: 0, crashed: false, crashTurns: 0, crashReason: '', lastDelta: 0, lastReachDelta: 0, exportBoostTurns: 0 },
{ id: 'c3', name: `${nName} Industries`, sector: 'Industrie & Exp.', sectorKey: 'industry', icon: '🏭', size: clamp(baseSz, 20, 92), stateOwned: isComm, loyalty: 64, fundingLevel: 0, cooldown: 0, crashed: false, crashTurns: 0, crashReason: '', lastDelta: 0, lastReachDelta: 0, exportBoostTurns: 0 },
{ id: 'c4', name: `${def?.id || 'NAT'} Défense`, sector: 'Armement', sectorKey: 'defense',  icon: '🛡️', size: clamp(baseSz - 4, 18, 92), stateOwned: isComm, loyalty: 66, fundingLevel: 0, cooldown: 0, crashed: false, crashTurns: 0, crashReason: '', lastDelta: 0, lastReachDelta: 0, exportBoostTurns: 0 },
{ id: 'c5', name: `${nName} Tech`,       sector: 'Numérique & R&D', sectorKey: 'tech',     icon: '💻', size: clamp(baseSz - 2, 18, 92), stateOwned: isComm, loyalty: 64, fundingLevel: 0, cooldown: 0, crashed: false, crashTurns: 0, crashReason: '', lastDelta: 0, lastReachDelta: 0, exportBoostTurns: 0 }
];
finalizeCorporateLatestTechs(companies, nationId);
return {
indexName: idxName,
basePoints: basePts,
points: basePts,
lastDeltaPct: 0,
confidence: isComm ? 50 : 62,
lobbyingPower: 0,
decreeCooldown: 0,
techFeed: [],
globalReachAvg: Math.round(companies.reduce((a, x) => a + x.globalReach, 0) / Math.max(1, companies.length)),
companies
};
}
function recomputeCorporateIndex(prevPointsOverride = null, opts = {}) {
if (!state.corporate || !Array.isArray(state.corporate.companies)) {
state.corporate = createDefaultCorporateState(state.playerId);
}
const corp = state.corporate;
corp.companies.forEach(c => ensureChampionExtendedFields(c, state.playerId, corp.companies));
syncDynamicCorporateIdeologyState(true);
const prevPts = prevPointsOverride !== null ? prevPointsOverride : (corp.points || corp.basePoints || 4000);
const reachSummary = getCorporateGlobalReachSummary(corp, state.playerId);
corp.globalReachAvg = reachSummary.avgReach;
corp.globalHubs = reachSummary.totalHubs;
const avgSize = corp.companies.reduce((a, c) => a + (c.size || 40), 0) / Math.max(1, corp.companies.length);
const crashedCorps = corp.companies.filter(c => c.crashed || (c.size || 0) <= 22);
const strainedCorps = corp.companies.filter(c => !c.crashed && c.distress && c.distress.level === 'strain');
const crashDrag = Math.max(0.54, 1 - crashedCorps.length * 0.11 - strainedCorps.length * 0.035);
const confMult = 0.64 + ((corp.confidence || 60) / 100) * 0.68;
const pibMult = 0.68 + ((state.stats?.pib || 55) / 100) * 0.62;
const pouvMult = 0.88 + ((state.stats?.pouv || 55) / 100) * 0.24;
const reachMult = 0.94 + (reachSummary.avgReach / 100) * 0.16;
const lowDebtCorpBonus = state.debt ? getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive) : null;
const debtDrag = (state.debt && state.debt.ratioPct > 120)
? Math.max(0.70, 1 - (state.debt.ratioPct - 120) * 0.0028)
: (lowDebtCorpBonus && lowDebtCorpBonus.tier > 0 ? lowDebtCorpBonus.corpIndexMult : 1.0);
const rawMult = (avgSize / 68) * confMult * pibMult * pouvMult * reachMult * debtDrag * crashDrag;
if (opts && opts.calibrateBaseline) {
corp.calibrationFactor = rawMult > 0 ? Number((1 / rawMult).toFixed(6)) : 1;
corp.points = Math.max(300, Math.round(corp.basePoints));
corp.lastDeltaPct = 0;
} else {
if (typeof corp.calibrationFactor !== 'number' || !Number.isFinite(corp.calibrationFactor) || corp.calibrationFactor <= 0) {
if ((state.turn || 1) <= 1) {
corp.calibrationFactor = rawMult > 0 ? Number((1 / rawMult).toFixed(6)) : 1;
} else if (corp.points > 0 && corp.basePoints > 0 && rawMult > 0) {
corp.calibrationFactor = Number((corp.points / (corp.basePoints * rawMult)).toFixed(6));
} else {
corp.calibrationFactor = 1;
}
}
const nextPts = Math.max(300, Math.round(corp.basePoints * rawMult * corp.calibrationFactor));
corp.points = nextPts;
corp.lastDeltaPct = prevPts > 0 ? Math.round(((nextPts - prevPts) / prevPts) * 1000) / 10 : 0;
}
corp.crashedCount = crashedCorps.length;
corp.strainedCount = strainedCorps.length;
corp.marketCrash = crashedCorps.length >= 2 || corp.confidence <= 26;
const giantCorps = corp.companies.filter(c => c.size >= 62 && !c.crashed);
const privateGiants = giantCorps.filter(c => !c.stateOwned && c.ownershipForm !== 'cooperative' && c.ownershipForm !== 'combinat');
const rawLobby = privateGiants.reduce((acc, c) => acc + Math.round((c.size - 52) * 0.65), 0);
corp.lobbyingPower = clamp(
state.regime === 'communiste' || state.regime === 'anarchiste' ? 0 : (state.regime === 'fasciste' ? Math.round(rawLobby * 0.35) : rawLobby),
0, 100
);
return { avgSize, giantCorps, privateGiants, crashedCorps, strainedCorps, reachSummary };
}
function computeEconCorridorProfile(nationId) {
const isPlayer = Boolean(state.started && nationId === state.playerId);
const n = state.nations && state.nations[nationId];
const pib = isPlayer ? (state.stats?.pib ?? 55) : (n ? (n.economy ?? 50) : 50);
const bud = isPlayer ? (state.stats?.bud ?? 50) : (n ? (n.budget ?? 50) : 50);
const stab = isPlayer ? (state.stats?.pop ?? 55) : (n ? (n.stability ?? 50) : 50);
let airScore = (pib - 52) * 0.0065 + (bud - 50) * 0.002;
let seaScore = (pib - 52) * 0.0060 + (bud - 50) * 0.002;
let railScore = (pib - 52) * 0.0062 + (stab - 50) * 0.0018;
let airHubBoost = pib >= 68;
let airContracted = pib < 40;
let railMaxDist = Math.round(clamp(220 + (pib - 54) * 2.1, 130, 300));
let detourResilience = 1.0;
const championsHit = [];
const crashedNames = [];
if (isPlayer && state.corporate && Array.isArray(state.corporate.companies)) {
const comps = state.corporate.companies;
const conf = state.corporate.confidence ?? 60;
const confAdj = (conf - 58) * 0.0025;
airScore += confAdj;
seaScore += confAdj;
railScore += confAdj;
for (let i = 0; i < comps.length; i++) {
const c = comps[i];
const nm = (c.name || '').toLowerCase();
const sec = (c.sector || '').toLowerCase();
const isAero = c.sectorKey === 'tech' || c.sectorKey === 'luxury' || /airbus|boeing|safran|spacex|aéro|aviat|spatial/.test(nm + ' ' + sec);
const isMaritimeChamp = c.sectorKey === 'energy' || c.sectorKey === 'industry' || c.sectorKey === 'luxury' || /maritime|port|total|exxon|shell|lvmh|siemens|maersk|logisti/.test(nm + ' ' + sec);
const isRailChamp = c.sectorKey === 'industry' || c.sectorKey === 'energy' || /industrie|auto|volkswagen|siemens|énergie|mines|train|rail/.test(nm + ' ' + sec);
if (c.crashed || (c.size || 0) <= 22) {
crashedNames.push(c.name);
if (isAero) { airScore -= 0.16; airContracted = true; }
if (isMaritimeChamp) { seaScore -= 0.14; detourResilience += 0.14; }
if (isRailChamp) { railScore -= 0.15; railMaxDist -= 26; }
if (c.sectorKey === 'finance') { airScore -= 0.07; seaScore -= 0.08; railScore -= 0.06; }
} else if (c.size >= 68) {
if (isAero) { airScore += 0.10; airHubBoost = true; championsHit.push(c.name); }
if (isMaritimeChamp) { seaScore += 0.09; detourResilience -= 0.12; if (!championsHit.includes(c.name)) championsHit.push(c.name); }
if (isRailChamp) { railScore += 0.09; railMaxDist += 22; if (!championsHit.includes(c.name)) championsHit.push(c.name); }
} else if (c.size < 38) {
if (isAero) airScore -= 0.06;
if (isMaritimeChamp) seaScore -= 0.06;
if (isRailChamp) { railScore -= 0.06; railMaxDist -= 12; }
}
}
if (state.corporate.marketCrash) {
airScore -= 0.14;
seaScore -= 0.12;
railScore -= 0.12;
airContracted = true;
railMaxDist -= 24;
}
}
const toMult = sc => Math.max(0.58, Math.min(1.36, 1 + sc));
const airMult = toMult(airScore);
const seaMult = toMult(seaScore);
const railMult = toMult(railScore);
railMaxDist = Math.round(clamp(railMaxDist, 125, 315));
detourResilience = Math.max(0.65, Math.min(1.30, detourResilience));
let summaryTag = '';
let summaryTone = 'normal';
if (crashedNames.length > 0) {
summaryTag = `💥 Krach ${crashedNames.slice(0, 2).join(', ')}`;
summaryTone = 'bad';
} else if (pib < 42) {
summaryTag = `📉 Contraction PIB (${Math.round(pib)} %)`;
summaryTone = 'bad';
} else if (pib >= 70 || championsHit.length >= 2) {
summaryTag = championsHit.length > 0 ? `🚀 PIB & ${championsHit[0]}` : `🚀 Boom PIB (${Math.round(pib)} %)`;
summaryTone = 'good';
}
return {
pib, airMult, seaMult, railMult,
airHubBoost: airHubBoost && !airContracted,
airContracted,
railMaxDist,
detourResilience,
championsHit,
crashedNames,
summaryTag,
summaryTone
};
}
function adjustCorporateSectors(sectorDeltas, confDelta = 0) {
if (!state.corporate || !Array.isArray(state.corporate.companies)) return;
const prevPts = state.corporate.points;
let activeCrashed = state.corporate.companies.filter(x => x.crashed).length;
state.corporate.companies.forEach(c => {
const d = (sectorDeltas && typeof sectorDeltas[c.sectorKey] === 'number' ? sectorDeltas[c.sectorKey] : 0) +
(sectorDeltas && typeof sectorDeltas.all === 'number' ? sectorDeltas.all : 0);
if (d !== 0) {
c.size = clamp(Math.round((c.size + d) * 10) / 10, 10, 100);
c.lastDelta = Math.round(d * 10) / 10;
if (c.size <= 12 && !c.crashed && activeCrashed < 1 && (c.crashImmunityTurns || 0) <= 0 && (state.corporate.crashCooldown || 0) <= 0) {
c.crashed = true;
c.crashTurns = 3;
c.crashReason = 'Choc politique / effondrement boursier';
state.corporate.crashCooldown = 5;
activeCrashed++;
}
}
});
if (confDelta !== 0) {
state.corporate.confidence = clamp(Math.round((state.corporate.confidence + confDelta) * 10) / 10, 12, 100);
}
recomputeCorporateIndex(prevPts);
if (typeof markMapDirty === 'function') markMapDirty();
}
function computeNationalHealthScore(inWar, debtRatio) {
  const pib = state.stats?.pib ?? 55;
  const pouv = state.stats?.pouv ?? 55;
  const pop = state.stats?.pop ?? 55;
  const bud = state.stats?.bud ?? 50;
  let score = pib * 0.34 + pouv * 0.24 + pop * 0.22 + bud * 0.20;
  if (debtRatio > 130) score -= Math.min(18, (debtRatio - 130) * 0.22);
  else if (debtRatio < 60) score += 6;
  if (state.energyCrisis && state.energyCrisis.active) score -= 11;
  if (state.civilWar && state.civilWar.active) score -= 22;
  if (inWar) score -= 6;
  score = Math.round(clamp(score, 5, 100));
  if (score >= 70) return { score, label: 'Excellente', color: '#4ADE80', tone: 'good' };
  if (score >= 52) return { score, label: 'Stable', color: '#38BDF8', tone: 'neutral' };
  if (score >= 36) return { score, label: 'Fragile', color: '#FACC15', tone: 'warn' };
  return { score, label: 'Critique', color: '#F87171', tone: 'bad' };
}

const CORPORATE_TURN_CYCLES = [
  { id: 'record', icon: '🚀', label: 'Contrats records', tone: 'good', mult: 1.48, perfBonus: +0.65 },
  { id: 'boom', icon: '📈', label: 'Trimestre porteur', tone: 'good', mult: 1.24, perfBonus: +0.35 },
  { id: 'launch', icon: '✨', label: 'Lancement réussi', tone: 'good', mult: 1.18, perfBonus: +0.25 },
  { id: 'steady', icon: '⚖️', label: 'Activité régulière', tone: 'neutral', mult: 1.00, perfBonus: 0 },
  { id: 'tight', icon: '🔧', label: 'Marges serrées', tone: 'warn', mult: 0.78, perfBonus: -0.25 },
  { id: 'delay', icon: '⏳', label: 'Retards chaîne', tone: 'warn', mult: 0.62, perfBonus: -0.45 }
];

function computeCompanyMacroDrivers(c, inWar, debtRatio) {
  const isNationalized = Boolean(c && c.stateOwned);
  let d = 0;
  if ((c.size || 50) > 64) d -= (c.size - 64) * 0.10;
  else if ((c.size || 50) < 32) d += (32 - (c.size || 32)) * 0.032;
  const reasons = [];

  // Facteurs sectoriels de marché mondial (applicables aux entreprises privées comme publiques)
  if (c.sectorKey === 'energy') {
    if (state.market && state.market.oil > 115) d += 0.90;
    else if (state.market && state.market.oil < 76) { d -= 0.55; reasons.push('chute des cours énergétiques'); }
  }
  if (c.sectorKey === 'tech') {
    if (state.market && state.market.chips > 110 && state.market.chips <= 150) d += 0.60;
    else if (state.market && state.market.chips > 150) { d -= 0.55; reasons.push('pénurie de semi-conducteurs'); }
  }
  if (c.sectorKey === 'industry') {
    if (state.market && state.market.rareEarths > 148) { d -= 0.50; reasons.push('tension sur les terres rares'); }
    else if (state.market && state.market.rareEarths < 92) d += 0.40;
  }
  if (c.sectorKey === 'defense' && inWar) {
    d += 0.85;
  }

  // RÈGLE STRICTE : la santé du pays influence une entreprise UNIQUEMENT si elle est nationalisée !
  if (!isNationalized) {
    // Entreprise privée : évolue selon sa propre dynamique commerciale et sectorielle, isolée de la santé nationale
    const autonomousCycle = (Math.random() - 0.48) * 1.15;
    d += autonomousCycle + ((c.marketShare || 25) - 25) * 0.025 + ((c.techLevel || 1) - 1) * 0.14;
    return {
      delta: d,
      topReason: reasons[0] || 'cycle de marché sectoriel',
      influencedByCountry: false,
      healthScore: null,
      healthImpact: 0
    };
  }

  // Entreprise nationalisée : fortement couplée à la santé économique, budgétaire et sociale du pays
  const pib = state.stats?.pib ?? 55;
  const pouv = state.stats?.pouv ?? 55;
  const pop = state.stats?.pop ?? 55;
  const bud = state.stats?.bud ?? 50;
  const arm = state.stats?.arm ?? 50;
  const energyOn = Boolean(state.energyCrisis && state.energyCrisis.active);
  const civilOn = Boolean(state.civilWar && state.civilWar.active);
  const defconLow = (state.defcon || 5) <= 2;
  const health = computeNationalHealthScore(inWar, debtRatio);

  let healthDelta = ((pib - 56) * 0.032);
  if (pib < 34) reasons.push('récession sévère du PIB');
  if (pouv < 34) {
    const hit = (c.sectorKey === 'industry' || c.sectorKey === 'finance' || c.sectorKey === 'luxury') ? -1.05 : -0.55;
    healthDelta += hit;
    reasons.push('chute du pouvoir d’achat');
  } else if (pouv >= 64) {
    healthDelta += (c.sectorKey === 'industry' || c.sectorKey === 'tech' || c.sectorKey === 'luxury') ? 0.85 : 0.40;
  }
  if (pop < 30) {
    healthDelta -= (c.sectorKey === 'industry' || c.sectorKey === 'energy') ? 1.05 : 0.65;
    reasons.push('grèves et crise sociale');
  } else if (pop >= 66) {
    healthDelta += 0.50;
  }
  if (bud < 22) {
    healthDelta -= (c.sectorKey === 'finance' || c.sectorKey === 'defense') ? 1.00 : 0.60;
    reasons.push('assèchement budgétaire de l’État');
  } else if (bud >= 68) {
    healthDelta += 0.40;
  }
  if (c.sectorKey === 'defense') {
    if (arm >= 65) healthDelta += 0.70;
    else if (arm < 30) { healthDelta -= 0.85; reasons.push('sous-financement militaire'); }
    if (state.regime === 'fasciste' || state.regime === 'souverainiste') healthDelta += 0.55;
  } else {
    if (inWar) { healthDelta -= 0.65; reasons.push('économie de guerre'); }
    if (defconLow) { healthDelta -= 0.50; reasons.push(`alerte DEFCON ${state.defcon}`); }
  }
  if (energyOn && c.sectorKey !== 'energy') {
    healthDelta -= (c.sectorKey === 'industry' ? 1.10 : 0.65);
    reasons.push('pénurie énergétique nationale');
  }
  if (c.sectorKey === 'tech' && (state.research?.completed?.length || 0) >= 2) {
    healthDelta += 0.45;
  }
  if (c.sectorKey === 'luxury' && (state.softPower || 40) >= 55) {
    healthDelta += 0.50;
  }
  if (c.sectorKey === 'finance') {
    if (debtRatio > 145) {
      healthDelta -= 0.85 + Math.min(1.0, (debtRatio - 145) * 0.02);
      reasons.push(`dette souveraine (${Math.round(debtRatio)} %)`);
    } else if (debtRatio < 80 && bud >= 50) {
      healthDelta += 0.60;
    }
  }
  if (civilOn) {
    healthDelta -= 1.45;
    reasons.push('guerre civile');
  }

  d += healthDelta;
  return {
    delta: d,
    topReason: reasons[0] || 'santé économique nationale',
    influencedByCountry: true,
    healthScore: health.score,
    healthImpact: Math.round(healthDelta * 100) / 100
  };
}

function getCompanyHubDependence(c) {
  const sec = (c && c.sectorKey) || 'industry';
  const sum = typeof getHubQualitySummaryForNation === 'function'
    ? getHubQualitySummaryForNation(state.playerId)
    : { sea: 60, air: 60, rail: 60, overall: 60 };
  let score = sum.overall;
  let icon = '🏗️';
  let modesLabel = 'Ports & Terminaux';
  if (sec === 'tech') {
    score = Math.round(sum.air * 0.72 + sum.sea * 0.28);
    icon = '✈️';
    modesLabel = 'Aéroports cargo & Ports';
  } else if (sec === 'energy') {
    score = Math.round(sum.sea * 0.65 + sum.rail * 0.35);
    icon = '🏗️';
    modesLabel = 'Ports pétroliers & Rail';
  } else if (sec === 'industry') {
    score = Math.round(sum.rail * 0.55 + sum.sea * 0.45);
    icon = '🚂';
    modesLabel = 'Terminaux rail & Ports';
  } else if (sec === 'luxury') {
    score = Math.round(sum.air * 0.60 + sum.sea * 0.40);
    icon = '✈️';
    modesLabel = 'Aéroports & Ports';
  } else if (sec === 'defense') {
    score = Math.round(sum.rail * 0.55 + sum.air * 0.45);
    icon = '🚂';
    modesLabel = 'Terminaux rail & Aéroports';
  } else if (sec === 'finance') {
    score = Math.round(sum.air * 0.80 + sum.overall * 0.20);
    icon = '✈️';
    modesLabel = 'Aéroports internationaux';
  }
  const yieldMult = clamp(0.76 + (score / 100) * 0.42, 0.76, 1.18);
  const perfDelta = Math.round(((score - 58) / 100) * 1.15 * 100) / 100;
  const reachDelta = Math.round(((score - 58) / 100) * 0.55 * 100) / 100;
  const impactPct = Math.round((yieldMult - 1) * 100);
  const tone = score >= 74 ? 'good' : score < 46 ? 'bad' : 'neutral';
  const tierLabel = score >= 84 ? 'Classe Mondiale' : score >= 68 ? 'Moderne' : score >= 50 ? 'Standard' : score >= 35 ? 'Vieillissant' : 'Vétuste';
  return { score, icon, modesLabel, yieldMult, perfDelta, reachDelta, impactPct, tone, tierLabel };
}

function computeCompanyTurnYield(c, inWar, debtRatio, macro, hubDep) {
  const isNat = Boolean(c.stateOwned);
  const turn = state.turn || 1;
  const hDep = hubDep || getCompanyHubDependence(c);
  if (c.crashed) {
    return {
      turn,
      moodIcon: '💥',
      moodLabel: 'Pertes de restructuration',
      moodTone: 'bad',
      mult: 0,
      bud: isNat ? -0.25 : -0.10,
      pib: -0.18,
      arm: 0,
      pouv: 0,
      softPower: 0,
      surplusMat: null,
      surplusAmt: 0,
      influencedByCountry: isNat,
      healthScore: macro ? macro.healthScore : null,
      healthImpact: macro ? macro.healthImpact : 0,
      hubQuality: hDep
    };
  }

  // Chaque entreprise tire un cycle opérationnel distinct à chaque tour
  const rand = Math.random();
  let cycleIdx = 3;
  if (rand < 0.14) cycleIdx = 0;
  else if (rand < 0.34) cycleIdx = 1;
  else if (rand < 0.50) cycleIdx = 2;
  else if (rand < 0.74) cycleIdx = 3;
  else if (rand < 0.90) cycleIdx = 4;
  else cycleIdx = 5;
  // Les entreprises performantes ou protégées ont de meilleures chances d'exécuter un bon tour
  if (c.size >= 74 && cycleIdx >= 4 && Math.random() < 0.45) cycleIdx = 2;
  if (c.distress && c.distress.level === 'strain') cycleIdx = Math.max(4, cycleIdx);

  const cycle = CORPORATE_TURN_CYCLES[cycleIdx];
  const jitter = 0.88 + Math.random() * 0.26;
  const strainMult = (c.distress && c.distress.level === 'strain') ? 0.42 : 1.0;
  // Santé du pays modifie le rendement UNIQUEMENT si l'entreprise est nationalisée !
  const natHealthMult = isNat && macro && typeof macro.healthScore === 'number'
    ? clamp(0.55 + (macro.healthScore / 100) * 0.90, 0.48, 1.48)
    : 1.0;
  const sizeScale = (0.45 + (clamp(c.size || 50, 12, 100) / 100) * 0.90) * (1 + ((c.techLevel || 1) - 1) * 0.07);
  const exportBoostMult = (c.exportBoostTurns || 0) > 0 ? 1.12 : 1.0;
  const hubMult = hDep ? hDep.yieldMult : 1.0;
  const totalMult = cycle.mult * jitter * strainMult * natHealthMult * sizeScale * exportBoostMult * hubMult;

  let bud = 0;
  let pib = 0;
  let arm = 0;
  let pouv = 0;
  let softPower = 0;
  let surplusMat = null;
  let surplusAmt = 0;

  if (c.sectorKey === 'energy') {
    bud = (isNat ? 0.26 : 0.14) * totalMult;
    pib = 0.16 * totalMult;
    pouv = 0.10 * totalMult;
    surplusMat = 'oil';
    surplusAmt = Math.round(1.4 * totalMult * 10) / 10;
  } else if (c.sectorKey === 'tech') {
    bud = (isNat ? 0.20 : 0.12) * totalMult;
    pib = 0.24 * totalMult;
    softPower = 0.13 * totalMult;
    surplusMat = 'chips';
    surplusAmt = Math.round(1.3 * totalMult * 10) / 10;
  } else if (c.sectorKey === 'industry') {
    bud = (isNat ? 0.21 : 0.12) * totalMult;
    pib = 0.22 * totalMult;
    pouv = 0.09 * totalMult;
    surplusMat = (turn + (String(c.id || '').charCodeAt(1) || 0)) % 2 === 0 ? 'rareEarths' : 'grain';
    surplusAmt = Math.round(1.25 * totalMult * 10) / 10;
  } else if (c.sectorKey === 'defense') {
    bud = (isNat ? 0.16 : 0.10) * totalMult;
    pib = 0.11 * totalMult;
    arm = (inWar ? 0.30 : 0.18) * totalMult;
  } else if (c.sectorKey === 'finance') {
    bud = (isNat ? 0.30 : 0.17) * totalMult;
    pib = 0.19 * totalMult;
  } else if (c.sectorKey === 'luxury') {
    bud = (isNat ? 0.23 : 0.13) * totalMult;
    pib = 0.18 * totalMult;
    softPower = 0.22 * totalMult;
  } else {
    bud = (isNat ? 0.20 : 0.12) * totalMult;
    pib = 0.18 * totalMult;
  }

  return {
    turn,
    moodIcon: cycle.icon,
    moodLabel: cycle.label,
    moodTone: cycle.tone,
    perfBonus: cycle.perfBonus,
    mult: Math.round(totalMult * 100) / 100,
    bud: Math.round(bud * 100) / 100,
    pib: Math.round(pib * 100) / 100,
    arm: Math.round(arm * 100) / 100,
    pouv: Math.round(pouv * 100) / 100,
    softPower: Math.round(softPower * 100) / 100,
    surplusMat,
    surplusAmt,
    influencedByCountry: isNat,
    healthScore: macro ? macro.healthScore : null,
    healthImpact: macro ? macro.healthImpact : 0,
    hubQuality: hDep
  };
}
function stepCorporateAndDebtTurn() {
if (!state.debt) state.debt = createDefaultDebtState(state.playerId);
if (!state.corporate) state.corporate = createDefaultCorporateState(state.playerId);
const debt = state.debt;
const corp = state.corporate;
const inWar = state.wars.some(w => !w.isAIvsAI);
const ideoMode = getCorporateIdeologyMode(state.regime);
const prevPts = corp.points;
if ((corp.rallyCooldown || 0) > 0) corp.rallyCooldown--;
if ((corp.crashCooldown || 0) > 0) corp.crashCooldown--;
if ((corp.decreeCooldown || 0) > 0) corp.decreeCooldown--;
if ((corp.strainCooldown || 0) > 0) corp.strainCooldown--;
if (!Array.isArray(corp.techFeed)) corp.techFeed = [];
const fiscalBoost = state.fiscalPolicy === 'stimulus' ? 0.85 : state.fiscalPolicy === 'austerity' ? -0.55 : 0.12;
let activeCrashedCount = corp.companies.filter(x => x.crashed).length;
let activeStrainedCount = corp.companies.filter(x => !x.crashed && x.distress && x.distress.level === 'strain').length;
let crashesTriggeredThisTurn = 0;
let strainsTriggeredThisTurn = 0;
let rivalNewsEmitted = false;
let tradePartnersCount = 0;
let alliesCount = 0;
let embargoesCount = 0;
for (const nid in state.nations) {
const nn = state.nations[nid];
if (!nn || nn.annexedBy) continue;
if (nn.tradeWithPlayer) tradePartnersCount++;
if (nn.allyWithPlayer) alliesCount++;
if (nn.tradeEmbargo) embargoesCount++;
}
const completedRndCount = (state.research && Array.isArray(state.research.completed)) ? state.research.completed.length : 0;
let corpTurnBudSum = 0;
let corpTurnPibSum = 0;
corp.companies.forEach(c => {
ensureChampionExtendedFields(c, state.playerId, corp.companies);
if (c.cooldown > 0) c.cooldown--;
if ((c.crashImmunityTurns || 0) > 0) c.crashImmunityTurns--;
if ((c.protectionTurns || 0) > 0) c.protectionTurns--;
if (state.regime === 'communiste') {
c.stateOwned = true;
c.ownershipForm = 'combinat';
} else if (state.regime === 'anarchiste') {
c.stateOwned = false;
c.ownershipForm = 'cooperative';
} else if (state.regime === 'fasciste' && (c.sectorKey === 'defense' || c.sectorKey === 'industry')) {
c.stateOwned = true;
c.ownershipForm = 'cartel_guerre';
}
const prevReach = c.globalReach;
let rDelta = ((c.size - 48) * 0.042) + Math.min(0.75, tradePartnersCount * 0.12) + Math.min(0.45, alliesCount * 0.09);
if (!inWar) rDelta += 0.22;
else rDelta += (c.sectorKey === 'defense' ? 0.45 : -0.65);
if (c.exportBoostTurns > 0) {
rDelta += 1.6;
c.exportBoostTurns--;
}
if (c.crashed) rDelta -= 1.5;
else if (c.distress && c.distress.level === 'strain') rDelta -= 0.55;
if (embargoesCount > 0) rDelta -= Math.min(0.9, embargoesCount * 0.18);
if ((state.threatLevel || 0) > 65) rDelta -= 0.35;
if (state.regime === 'communiste' || state.regime === 'anarchiste') rDelta -= 0.28;
if (state.regime === 'monarchie') rDelta += 0.25;
if (state.regime === 'souverainiste') rDelta -= 0.10;
if ((state.softPower || 40) >= 65) rDelta += 0.25;
const hubDep = getCompanyHubDependence(c);
c.lastHubQuality = hubDep;
if (hubDep && hubDep.reachDelta) rDelta += hubDep.reachDelta;
c.globalReach = clamp(Math.round((c.globalReach + rDelta) * 10) / 10, 5, 100);
c.lastReachDelta = Math.round((c.globalReach - prevReach) * 10) / 10;

// 1. Concurrence internationale & domestique
const rival = c.rival;
let rivalDrag = 0;
let rivalIntensity = 'duel';
if (rival) {
const rNation = state.nations && state.nations[rival.nationId];
const rNationEcon = rNation && !rNation.annexedBy ? (rNation.economy ?? 60) : 55;
const rDrift = ((rNationEcon - 52) * 0.032) + (Math.random() - 0.44) * 1.0;
rival.size = clamp(Math.round((rival.size + rDrift) * 10) / 10, 38, 99);
const myScore = c.size + (c.techLevel * 8) + (c.protectionTurns > 0 ? 10 : 0) + (c.exportBoostTurns > 0 ? 5 : 0);
const rivalScore = rival.size + ((rival.techLevel || 1) * 8);
const edge = myScore - rivalScore;
const pMult = ideoMode.rivalPressureMult ?? 1.0;
if (edge <= -10) {
rivalIntensity = 'guerre_prix';
rivalDrag = -1.45 * pMult;
c.marketShare = clamp(Math.round((c.marketShare - 2.2 * pMult) * 10) / 10, 8, 68);
} else if (edge <= -3) {
rivalIntensity = 'pression';
rivalDrag = -0.72 * pMult;
c.marketShare = clamp(Math.round((c.marketShare - 1.1 * pMult) * 10) / 10, 8, 68);
} else if (edge >= 12) {
rivalIntensity = 'avantage';
rivalDrag = +0.42;
c.marketShare = clamp(Math.round((c.marketShare + 0.9) * 10) / 10, 8, 68);
} else {
rivalIntensity = 'duel';
rivalDrag = (Math.random() - 0.5) * 0.35;
c.marketShare = clamp(Math.round((c.marketShare + (edge >= 0 ? 0.3 : -0.3)) * 10) / 10, 8, 68);
}
rival.intensity = rivalIntensity;
if (!rivalNewsEmitted && !c.crashed && state.turn >= 4 && state.turn % 5 === 0 && (rivalIntensity === 'guerre_prix' || (rivalIntensity === 'avantage' && c.marketShare >= 42)) && Math.random() < 0.45) {
rivalNewsEmitted = true;
if (rivalIntensity === 'guerre_prix') {
addChronicle(`⚔️ CONCURRENCE ${corp.indexName} : ${rival.name} (${rival.nationName}) lance une guerre des prix contre ${c.name} (part de marché ${Math.round(c.marketShare)} %).`, 'danger');
publishNewsArticle(
'CONCURRENCE & MARCHÉS',
`Duel industriel : ${rival.name} attaque les parts de marché de ${c.name}`,
`Porté par l’économie ${formatCountryWithArticle(rival.nationName, { prep: 'de' })}, ${rival.name} (Tech Niv. ${rival.techLevel || 1}) exerce une forte pression commerciale sur ${c.name}. Investissez en R&D ou activez une protection pour reprendre l’avantage.`,
false
);
} else {
addChronicle(`🏆 SUPRÉMATIE SECTORIELLE : ${c.name} dépasse ${rival.name} (${rival.nationName}) avec ${Math.round(c.marketShare)} % de part de marché !`, 'good');
publishNewsArticle(
'CONCURRENCE & MARCHÉS',
`${c.name} prend l’ascendant mondial face à ${rival.name}`,
`Grâce à sa technologie (${c.latestTech}) et son dynamisme export, le champion ${formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' })} creuse l’écart face à ${rival.name} (${rival.nationName}) et atteint ${Math.round(c.marketShare)} % de part de marché.`,
false
);
}
}
}
const hasDomesticRival = Boolean(c.domesticRivalName && ideoMode.domesticRivalry);

// 2. Innovation & R&D des entreprises -> articles Tech dans le Journal
const ideoTf = computeCompanyIdeologyTransform(c, state.regime);
c.ideologyTransform = ideoTf;
if (!c.crashed && c.techLevel < 5) {
const tbCorp = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const sectorSynergyPct = (tbCorp && tbCorp.corpSectorProgressBonusPct && tbCorp.corpSectorProgressBonusPct[c.sectorKey]) || 0;
let tGain = (1.7 + (c.size / 44) + Math.min(1.8, completedRndCount * 0.45)) * (1 + sectorSynergyPct / 100) * (ideoMode.techMult || 1.0) * (1 + Math.max(-0.15, ideoTf.productivityPct * 0.006));
if (state.regime === 'fasciste' && c.sectorKey === 'defense') tGain *= 1.30;
if (state.regime === 'gauche' && c.sectorKey === 'energy') tGain *= 1.15;
if (hasDomesticRival) tGain += 1.1;
if (c.distress && c.distress.level === 'strain') tGain *= 0.55;
c.techProgress = Math.min(100, Math.round(c.techProgress + tGain));
if (c.techProgress >= 100) {
c.techLevel = clamp(c.techLevel + 1, 1, 5);
c.techProgress = 8;
const usedTechTitles = corp.companies.filter(other => other && other.id !== c.id && other.latestTech).map(other => other.latestTech);
const compSeed = computeCorporateCompanySeed(c, state.playerId);
const ms = getCorporateTechMilestone(c.sectorKey, c.techLevel, usedTechTitles, compSeed);
c.latestTech = ms.title;
c.latestTechDesc = ms.desc || '';
c.latestTechIcon = ms.icon || c.icon || '🔬';
c.size = clamp(Math.round((c.size + 3.5) * 10) / 10, 12, 100);
c.globalReach = clamp(Math.round((c.globalReach + 3.5) * 10) / 10, 5, 100);
c.marketShare = clamp(Math.round((c.marketShare + 3.5) * 10) / 10, 8, 68);
addStatFloat('pib', 0.25);
state.softPower = clamp((state.softPower || 40) + 0.8, 0, 100);
recordCorporateTechFeed({
company: c.name,
nationId: state.playerId,
nationName: getPlayerDisplayName(),
sectorKey: c.sectorKey,
icon: c.latestTechIcon,
title: c.latestTech,
desc: c.latestTechDesc,
isPlayer: true,
level: c.techLevel
});
addChronicle(`🔬 INNOVATION ${c.name} (Niv. ${c.techLevel}) : ${c.latestTech} (+3,5 Perf., +3,5 % part de marché).`, 'good');
showToast(`${c.latestTechIcon} Percée Tech : ${c.name}`, `${c.latestTech} (Niv. ${c.techLevel}/5 · +3,5 % part de marché).`, 'good', c.latestTechIcon, 4200);
publishNewsArticle(
'TECH & ENTREPRISES',
`${c.name} révolutionne son secteur : ${c.latestTech}`,
`${c.latestTechDesc} Cette percée technologique (Niv. ${c.techLevel}/5) renforce l’avance de ${getPlayerDisplayName()} face à ${rival ? `${rival.name} (${rival.nationName})` : 'la concurrence internationale'}.`,
c.techLevel >= 4
);
}
}

// 3. Macro (couplée à la santé du pays uniquement si nationalisée) + Qualité Ports/Aéroports/Terminaux + Rendu unique par tour
const macro = computeCompanyMacroDrivers(c, inWar, debt.ratioPct);
const turnYield = computeCompanyTurnYield(c, inWar, debt.ratioPct, macro, hubDep);
c.lastTurnYield = turnYield;
const marketNoise = (Math.random() - 0.49) * 1.4;
const appliedFiscal = c.stateOwned ? fiscalBoost * 0.38 : 0;
const hubPerfDelta = hubDep ? hubDep.perfDelta : 0;
let delta = ideoMode.drift * 0.28 + appliedFiscal + macro.delta + hubPerfDelta + rivalDrag + ideoTf.perfBonus + (turnYield.perfBonus || 0) + marketNoise;
if (hasDomesticRival) delta -= 0.20;
if (!c.crashed) {
if (ideoTf.taxBudContrib > 0) addStatFloat('bud', ideoTf.taxBudContrib * 0.12);
if (ideoTf.pibBonus > 0) addStatFloat('pib', ideoTf.pibBonus * 0.85);
if (ideoTf.confBonus !== 0) corp.confidence = clamp(Math.round((corp.confidence + ideoTf.confBonus * 0.22) * 10) / 10, 12, 100);
}
// Application du rendu dynamique propre à cette entreprise (plafonné globalement pour l'équilibre)
if (turnYield.bud !== 0) {
  const budPart = clamp(turnYield.bud, -0.35, 0.55);
  const nextBud = clamp(corpTurnBudSum + budPart, -0.85, 1.35);
  const effBud = nextBud - corpTurnBudSum;
  corpTurnBudSum = nextBud;
  if (Math.abs(effBud) >= 0.005) addStatFloat('bud', effBud);
}
if (turnYield.pib !== 0) {
  const pibPart = clamp(turnYield.pib, -0.30, 0.50);
  const nextPib = clamp(corpTurnPibSum + pibPart, -0.85, 1.25);
  const effPib = nextPib - corpTurnPibSum;
  corpTurnPibSum = nextPib;
  if (Math.abs(effPib) >= 0.005) addStatFloat('pib', effPib);
}
if (turnYield.arm > 0) addStatFloat('arm', Math.min(0.40, turnYield.arm));
if (turnYield.pouv > 0) addStatFloat('pouv', Math.min(0.30, turnYield.pouv));
if (turnYield.softPower > 0) state.softPower = clamp((state.softPower || 40) + Math.min(0.40, turnYield.softPower), 0, 100);
if (turnYield.surplusMat && turnYield.surplusAmt > 0 && typeof ensureMarketSurplusState === 'function') {
  const mk = ensureMarketSurplusState();
  if (mk && mk.stockpiles && typeof mk.stockpiles[turnYield.surplusMat] === 'number') {
    mk.stockpiles[turnYield.surplusMat] = clamp(Math.round((mk.stockpiles[turnYield.surplusMat] + turnYield.surplusAmt) * 10) / 10, 0, 120);
  }
}

if (c.crashed) {
c.crashTurns = Math.max(0, (c.crashTurns || 1) - 1);
c.distress = { active: true, level: 'crisis', turns: c.crashTurns, reason: c.crashReason || 'crise de marché' };
delta = Math.max(-0.3, delta * 0.4 + 0.8);
if (c.crashTurns <= 0) {
c.crashed = false;
c.crashTurns = 0;
c.crashReason = '';
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
c.crashImmunityTurns = 7;
activeCrashedCount = Math.max(0, activeCrashedCount - 1);
c.size = clamp(Math.max(c.size + 8, 28), 22, 100);
corp.confidence = clamp(corp.confidence + 5, 12, 100);
addChronicle(`📈 REDRESSEMENT AUTOMATIQUE ${corp.indexName} : ${c.name} achève sa restructuration et reprend ses activités (protégé 7 mois).`, 'good');
showToast(`${c.name} redressé`, `Restructuration achevée naturellement (+8 Perf., protégé 7 tours).`, 'good', '📈', 3600);
}
} else if (c.distress && c.distress.level === 'strain') {
c.distress.turns = Math.max(0, (c.distress.turns || 1) - 1);
delta -= 1.05;
c.marketShare = clamp(Math.round((c.marketShare - 1.1) * 10) / 10, 8, 68);
const natPibStrain = Boolean(c.stateOwned && state.stats.pib < 38);
const worsenRisk = (macro.delta < -1.0 || rivalIntensity === 'guerre_prix' || natPibStrain) ? 0.22 : 0.05;
if (c.distress.turns <= 0) {
if (activeCrashedCount < 1 && crashesTriggeredThisTurn < 1 && (c.crashImmunityTurns || 0) <= 0 && Math.random() < worsenRisk) {
crashesTriggeredThisTurn++;
activeCrashedCount++;
activeStrainedCount = Math.max(0, activeStrainedCount - 1);
c.crashed = true;
c.crashTurns = 3;
c.crashReason = c.distress.reason || macro.topReason;
c.distress = { active: true, level: 'crisis', turns: 3, reason: c.crashReason };
const drop = 9;
c.size = clamp(Math.round((c.size - drop) * 10) / 10, 12, 100);
corp.confidence = clamp(corp.confidence - 5, 12, 100);
addChronicle(`💥 AGGRAVATION ${corp.indexName} : ${c.name} bascule en crise majeure (${c.crashReason}, -${drop} pts).`, 'danger');
publishNewsArticle('MARCHÉS & ENTREPRISES', `${c.name} bascule en crise majeure sur le ${corp.indexName}`, `Faute de redressement rapide face à (${c.crashReason}), le champion national entre en restructuration d’urgence pour 3 mois.`, false);
} else {
activeStrainedCount = Math.max(0, activeStrainedCount - 1);
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
c.crashImmunityTurns = 4;
c.size = clamp(Math.round((c.size + 3) * 10) / 10, 14, 100);
addChronicle(`✅ SORTIE DE DIFFICULTÉ : ${c.name} stabilise ses comptes et retrouve une trajectoire normale.`, 'good');
}
}
}

const prevSz = c.size;
c.size = clamp(Math.round((c.size + delta) * 10) / 10, 12, 100);
c.lastDelta = Math.round((c.size - prevSz) * 10) / 10;
const natLoyPenalty = c.stateOwned ? ((state.stats.pop < 30 ? -0.8 : 0) + (state.stats.pib < 34 ? -0.6 : 0)) : 0;
const loyShift = ideoMode.confDelta * 0.50 + natLoyPenalty;
c.loyalty = clamp(Math.round((c.loyalty + loyShift) * 10) / 10, 15, 100);

// Déclenchement d'une phase de difficulté modérée (santé pays uniquement si nationalisée)
const canStrain = !c.crashed && (!c.distress || c.distress.level === 'none') && activeStrainedCount < 2 &&
strainsTriggeredThisTurn < 1 && state.turn >= 3 && (corp.strainCooldown || 0) <= 0 && (c.crashImmunityTurns || 0) <= 0;
if (canStrain) {
let strainRisk = 0.042;
if (rivalIntensity === 'guerre_prix') strainRisk += 0.12;
else if (rivalIntensity === 'pression') strainRisk += 0.06;
if (delta < -0.9) strainRisk += 0.065;
if (c.loyalty < 46) strainRisk += 0.045;
if (hubDep && hubDep.score < 42) strainRisk += 0.055;
if (c.stateOwned) {
  if (state.monetary && state.monetary.inflation >= 4.4) strainRisk += 0.05;
  if (state.stats.pop < 42 && state.regime !== 'gauche' && state.regime !== 'anarchiste' && state.regime !== 'fasciste') strainRisk += 0.05;
}
if (state.regime === 'communiste') strainRisk *= 0.65;
if (state.regime === 'anarchiste') strainRisk *= 0.72;
if (c.protectionTurns > 0) strainRisk *= 0.6;
if (Math.random() < Math.min(0.28, strainRisk)) {
strainsTriggeredThisTurn++;
activeStrainedCount++;
corp.strainCooldown = 2;
const sectorReasons = CORP_DISTRESS_CAUSES[c.sectorKey] || CORP_DISTRESS_CAUSES.industry;
const reason = (hubDep && hubDep.score < 42)
? `congestion & vétusté des ${hubDep.modesLabel.toLowerCase()} (${hubDep.score} %)`
: rivalIntensity === 'guerre_prix' && rival
? `guerre des prix lancée par ${rival.name}`
: (macro.delta < -0.9 ? macro.topReason : sectorReasons[Math.floor(Math.random() * sectorReasons.length)]);
const turns = 2 + Math.floor(Math.random() * 2);
c.distress = { active: true, level: 'strain', turns, reason };
c.size = clamp(Math.round((c.size - 5) * 10) / 10, 14, 100);
c.lastDelta = Math.round((c.lastDelta - 5) * 10) / 10;
corp.confidence = clamp(corp.confidence - 3.5, 12, 100);
const strainMsg = `⚠️ PHASE DE DIFFICULTÉ ${corp.indexName} : ${c.name} traverse une zone de turbulence (${reason}, ${turns} mois).`;
addChronicle(strainMsg, 'policy');
showToast(`⚠️ ${c.name} en difficulté`, `${reason} (${turns} mois). Redressez-le dans Entreprises & Dette.`, 'warn', '⚠️', 4200);
publishNewsArticle(
'MARCHÉS & ENTREPRISES',
`Alerte résultats : ${c.name} entre en phase de difficulté`,
`Confronté à ${reason}, le champion ${c.name} voit ses marges se contracter pour ${turns} mois. Un plan de redressement ou une relance R&D peut éviter un basculement en crise majeure.`,
false
);
}
}

let crashRisk = 0;
const canCrash = !c.crashed && activeCrashedCount < 1 && crashesTriggeredThisTurn < 1 &&
state.turn >= 6 && (corp.crashCooldown || 0) <= 0 && (c.crashImmunityTurns || 0) <= 0;
if (canCrash) {
if (c.size <= 16) {
crashRisk = 0.40;
} else if (c.stateOwned) {
// Nationalisée : vulnérable aux crises nationales (PIB, pouvoir d'achat, dette, guerre civile)
if (state.stats.pib < 38) crashRisk += 0.04;
if (state.stats.pouv < 34) crashRisk += 0.032;
if (state.stats.pop < 30 && state.regime !== 'anarchiste' && state.regime !== 'fasciste') crashRisk += 0.032;
if (state.stats.bud < 24) crashRisk += 0.032;
if (debt.ratioPct > 145) crashRisk += 0.038;
if (debt.crisisActive) crashRisk += 0.055;
if (corp.confidence < 32) crashRisk += 0.045;
if (c.loyalty < 30) crashRisk += 0.028;
if (state.civilWar && state.civilWar.active) crashRisk += 0.065;
if (state.energyCrisis && state.energyCrisis.active && c.sectorKey !== 'energy') crashRisk += 0.026;
if (delta <= -3.0) crashRisk += 0.032;
if (state.regime === 'communiste') crashRisk *= 0.55;
} else {
// Privée : isolée de la santé du pays, risque lié uniquement à ses propres résultats de marché
if (rivalIntensity === 'guerre_prix') crashRisk += 0.045;
if ((c.marketShare || 25) < 14) crashRisk += 0.040;
if (delta <= -3.0) crashRisk += 0.042;
if (c.size < 28) crashRisk += 0.035;
}
if (state.difficulty === 'easy') crashRisk *= 0.45;
else if (state.difficulty !== 'hard') crashRisk *= 0.65;
if (crashRisk >= 0.035 && Math.random() < Math.min(0.18, crashRisk)) {
crashesTriggeredThisTurn++;
activeCrashedCount++;
corp.crashCooldown = 6;
const drop = Math.min(13, Math.max(7, Math.round(7 + Math.random() * 6)));
c.size = clamp(Math.round((c.size - drop) * 10) / 10, 12, 100);
c.lastDelta = -drop;
c.crashed = true;
c.crashTurns = 3;
c.crashReason = (c.size >= 54 && macro.delta > -0.5) ? 'correction spéculative' : macro.topReason;
c.distress = { active: true, level: 'crisis', turns: 3, reason: c.crashReason };
corp.confidence = clamp(corp.confidence - 5, 12, 100);
addStatFloat('pib', -0.8);
addStatFloat('bud', -0.5);
addStatFloat('pop', -0.5);
SFX.bad();
const crashMsg = `💥 CRISE MAJEURE ${corp.indexName} : ${c.name} en grande difficulté (-${drop} pts · ${c.crashReason}). Redressement auto dans 3 mois ou restructuration gratuite.`;
addChronicle(crashMsg, 'danger');
setTicker(crashMsg);
showToast(`${c.name} en crise majeure`, `-${drop} pts (${c.crashReason}). Restructuration gratuite ou auto-redressement en 3 tours.`, 'warn', '📉', 4600);
publishNewsArticle(
'MARCHÉS & ENTREPRISES',
`${corp.indexName} sous pression : crise majeure sur ${c.name}`,
`Affecté par ${c.crashReason}, le champion national ${c.name} subit un repli (-${drop} pts). Un plan de restructuration sur 3 mois est engagé par ${getPlayerDisplayName()}.`,
false
);
if (typeof markMapDirty === 'function') markMapDirty();
}
}
});

// 4. Veille mondiale : innovations technologiques des entreprises étrangères dans le Journal (tous les 3 tours)
if (state.turn >= 2 && state.turn % 3 === 0) {
const foreignPool = [];
for (const nid in NATIONAL_CORP_PRESETS) {
if (nid === state.playerId) continue;
const nn = state.nations && state.nations[nid];
if (nn && nn.annexedBy) continue;
const preset = NATIONAL_CORP_PRESETS[nid];
if (!preset || !Array.isArray(preset.companies)) continue;
preset.companies.forEach(fc => {
foreignPool.push({ nationId: nid, nationName: COUNTRIES_MAP[nid]?.name || nid, company: fc });
});
}
if (foreignPool.length > 0) {
const pick = foreignPool[Math.floor(Math.random() * foreignPool.length)];
const matchedRivalComp = corp.companies.find(x => x.rival && x.rival.name === pick.company.name && x.rival.nationId === pick.nationId);
const nextLv = matchedRivalComp
? clamp((matchedRivalComp.rival.techLevel || 1) + 1, 2, 5)
: clamp(2 + Math.floor(state.turn / 12) + (Math.random() < 0.35 ? 1 : 0), 2, 5);
if (matchedRivalComp && matchedRivalComp.rival) {
matchedRivalComp.rival.techLevel = nextLv;
matchedRivalComp.rival.size = clamp(Math.round((matchedRivalComp.rival.size + 3) * 10) / 10, 35, 98);
}
const ms = getCorporateTechMilestone(pick.company.sectorKey, nextLv);
recordCorporateTechFeed({
company: pick.company.name,
nationId: pick.nationId,
nationName: pick.nationName,
sectorKey: pick.company.sectorKey,
icon: ms.icon,
title: ms.title,
desc: ms.desc,
isPlayer: false,
level: nextLv
});
publishNewsArticle(
'TECH & ENTREPRISES',
`${pick.company.name} (${pick.nationName}) dévoile : ${ms.title}`,
`${ms.desc}${matchedRivalComp ? ` Cette avancée directe accentue la concurrence face à votre champion ${matchedRivalComp.name} !` : ` Les analystes mondiaux saluent ce saut technologique de niveau ${nextLv}/5.`}`,
false
);
}
}

const lowDebtConfBonus = getLowDebtBonus(debt.ratioPct, debt.crisisActive).confDelta;
const statConfShift = ((state.stats.pib - 58) * 0.032) + ((state.stats.pop - 52) * 0.025) + ((state.stats.pouv - 52) * 0.025) - (corp.confidence > 70 ? (corp.confidence - 70) * 0.12 : 0);
corp.confidence = clamp(Math.round((corp.confidence + ideoMode.confDelta * 0.30 + fiscalBoost * 0.45 + statConfShift + lowDebtConfBonus - (inWar ? 0.65 : 0) - (debt.ratioPct > 150 ? 0.9 : 0) - (corp.companies.filter(x => x.crashed).length * 0.5)) * 10) / 10, 12, 100);
const { avgSize, giantCorps, privateGiants, crashedCorps, strainedCorps, reachSummary } = recomputeCorporateIndex(prevPts);
if (reachSummary && reachSummary.softPowerPerMonth > 0) {
state.softPower = clamp((state.softPower || 40) + reachSummary.softPowerPerMonth, 0, 100);
if (reachSummary.pibBonus > 0) addStatFloat('pib', reachSummary.pibBonus);
if (reachSummary.globalGiants.length >= 2 && corp.confidence < 76) {
corp.confidence = clamp(Math.round((corp.confidence + 0.25) * 10) / 10, 12, 100);
}
}
if (crashedCorps.length > 0) {
addStatFloat('pib', -Math.min(0.4, crashedCorps.length * 0.18));
addStatFloat('bud', -Math.min(0.25, crashedCorps.length * 0.10));
}
if (strainedCorps && strainedCorps.length > 0) {
addStatFloat('pib', -Math.min(0.25, strainedCorps.length * 0.10));
}
// Dividendes idéologiques mensuels issus du modèle d'entreprise
if (state.regime === 'anarchiste') addStatFloat('pouv', 0.30);
else if (state.regime === 'gauche' || state.regime === 'extreme_gauche') addStatFloat('pouv', 0.20);
else if (state.regime === 'fasciste') addStatFloat('arm', 0.25);
else if (state.regime === 'monarchie') state.softPower = clamp((state.softPower || 40) + 0.25, 0, 100);
if (giantCorps.length > 0) {
const avgLoyalty = giantCorps.reduce((a, c) => a + (c.loyalty ?? 60), 0) / giantCorps.length;
if (avgLoyalty >= 55 && corp.confidence >= 54) {
addStatFloat('pib', Math.min(0.30, giantCorps.length * 0.08));
if (giantCorps.some(c => c.sectorKey === 'defense' && c.size >= 70)) addStatFloat('arm', 0.16);
if (giantCorps.some(c => c.sectorKey === 'tech' && c.size >= 70) && state.turn % 3 === 0) {
if (state.research && state.research.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - 1);
}
}
if (state.turn % 2 === 0 && giantCorps.length >= 2) {
state.softPower = clamp((state.softPower || 40) + 0.30);
}
} else if (privateGiants.length > 0 && (avgLoyalty < 40 || corp.confidence < 36)) {
addStatFloat('pib', -0.45);
addStatFloat('bud', -0.25);
if (!IDEOLOGY_INFO[state.regime]?.radical && state.turn % 2 === 0) {
state.parliamentMajority = clamp(state.parliamentMajority - Math.min(4, Math.ceil(corp.lobbyingPower / 24)), 8, 92);
}
if (state.turn % 5 === 0) {
const boss = privateGiants[0];
addChronicle(`📉 LOBBYING ${corp.indexName} : ${boss.name} menace de délocaliser face à la pression fiscale/politique.`, 'danger');
showToast(`Pression du ${corp.indexName}`, `${boss.name} et les grands groupes font pression sur votre gouvernement.`, 'warn', '🏢', 3600);
}
}
const stateCorps = corp.companies.filter(c => c.stateOwned && c.size >= 45 && !c.crashed).length;
if (stateCorps > 0 || ideoMode.budTax > 0) {
addStatFloat('bud', Math.min(0.85, stateCorps * 0.16 + ideoMode.budTax * 0.32));
}
}
if (typeof markMapDirty === 'function') markMapDirty();
if (debt.fmiCooldown > 0) debt.fmiCooldown--;
if (debt.bondCooldown > 0) debt.bondCooldown--;
let debtDelta = 0;
if (state.fiscalPolicy === 'stimulus') debtDelta += 0.9;
else if (state.fiscalPolicy === 'austerity') debtDelta -= 1.6;
else if (!inWar) debtDelta -= 0.2;
if (inWar) debtDelta += 1.0 * Math.min(3, state.wars.filter(w => !w.isAIvsAI).length);
if (state.stats.bud < 22) debtDelta += 0.7;
else if (state.stats.bud < 38) debtDelta += 0.2;
else if (state.stats.bud > 62 && !inWar) debtDelta -= 0.55;
if (state.stats.pib > 65) debtDelta -= 0.35;
else if (state.stats.pib < 36) debtDelta += 0.5;
if (state.activeProject) debtDelta += 0.25;
const ratingInfo = computeCreditRating(debt.ratioPct, state.stats.pib, inWar, avgSize);
const monRateAdj = state.monetary ? (state.monetary.rateStance === 'low' ? -0.6 : state.monetary.rateStance === 'high' ? 0.7 : 0) : 0;
const commonAdj = (state.monetary && state.monetary.commonCurrency) ? -1.2 : 0;
const techDebtRelief = typeof getPlayerTechBonuses === 'function' ? (getPlayerTechBonuses().debtInterestReduction || 0) : 0;
const effRate = Math.max(0.8, Math.round((ratingInfo.rate + monRateAdj + commonAdj - techDebtRelief) * 10) / 10);
debt.rating = ratingInfo.grade;
debt.interestRate = effRate;
ratingInfo.rate = effRate;
const lowDebtBonus = getLowDebtBonus(debt.ratioPct, debt.crisisActive);
if (lowDebtBonus.tier > 0) {
if (lowDebtBonus.bud > 0) addStatFloat('bud', lowDebtBonus.bud);
if (lowDebtBonus.pib > 0) addStatFloat('pib', lowDebtBonus.pib);
if (lowDebtBonus.pouv > 0) addStatFloat('pouv', lowDebtBonus.pouv);
if (lowDebtBonus.softPower > 0) state.softPower = clamp((state.softPower || 40) + lowDebtBonus.softPower, 0, 100);
}
if (debt.ratioPct > 110) {
const interestDragBud = Math.min(1.2, ((debt.ratioPct - 108) / 85) * (ratingInfo.rate / 5.0));
addStatFloat('bud', -interestDragBud);
debtDelta += Math.max(0, (ratingInfo.rate - 4.5) * 0.15);
}
debt.ratioPct = Number(clampFloat(debt.ratioPct + debtDelta, 0, 295).toFixed(1));
debt.lastDelta = Math.round(debtDelta * 10) / 10;
if (debt.ratioPct >= 185 && state.stats.bud <= 16) {
if (!debt.crisisActive) {
debt.crisisActive = true;
addChronicle(`🚨 CRISE DE LA DETTE SOUVERAINE (${debt.ratioPct} % PIB · Note ${debt.rating}) : Les marchés exigent un redressement !`, 'danger');
showToast('Crise de la Dette Souveraine', `Dette à ${debt.ratioPct} % du PIB (${debt.rating}). Ouvrez « Entreprises & Dette » pour restructurer.`, 'danger', '🏦', 5200);
}
addStatFloat('pib', -0.5);
addStatFloat('pop', -0.4);
} else if (debt.ratioPct < 165) {
debt.crisisActive = false;
}
}
function applySystemicDecisionRipple(card, ch, fx) {
if (!card || !ch) return;
const cat = `${card.cat || ''} ${card.source || ''} ${card.title || ''} ${ch.text || ''}`.toLowerCase();
const ripples = [];
const sectorDeltas = {};
let confDelta = 0;
if (/banque|finance|bourse|fiscal|impôt|taxe|marché|monnaie|budget/.test(cat)) {
const proBiz = (fx.pib || 0) > 0 || (fx.bud || 0) < 0;
sectorDeltas.finance = proBiz ? 2.2 : -1.8;
confDelta += proBiz ? 3 : -3;
}
if (/industrie|usine|emploi|commerce|travail|auto|pacte industriel|immobilier|infrastructure/.test(cat)) {
sectorDeltas.industry = (fx.pib || 0) >= 0 ? 2.4 : -1.8;
confDelta += (fx.pib || 0) >= 0 ? 2 : -2;
}
if (/énergie|nucléaire|climat|pétrole|gaz|corridor|eau|écologie/.test(cat)) {
sectorDeltas.energy = (fx.pib || 0) >= 0 || (fx.bud || 0) <= -3 ? 2.2 : -1.4;
}
if (/défense|armée|armement|drone|aérien|maritime|cyber|sécurité|logistique/.test(cat)) {
sectorDeltas.defense = (fx.arm || 0) > 0 ? 2.6 : -1.2;
}
if (/ia|numérique|recherche|science|tech|spatial|espace|réseau|formation|éducation/.test(cat)) {
sectorDeltas.tech = ((fx.pib || 0) >= 0 || (fx.bud || 0) <= -2) ? 2.5 : -1.5;
}
if (Object.keys(sectorDeltas).length > 0 || confDelta !== 0) {
adjustCorporateSectors(sectorDeltas, confDelta);
if (state.corporate) {
const sign = state.corporate.lastDeltaPct >= 0 ? '+' : '';
ripples.push(`${state.corporate.indexName} ${sign}${state.corporate.lastDeltaPct}%`);
}
}
if (state.debt) {
let dDelta = 0;
if ((fx.bud || 0) <= -6) dDelta += 2.6;
else if ((fx.bud || 0) <= -3) dDelta += 1.2;
else if ((fx.bud || 0) >= 6) dDelta -= 2.2;
else if ((fx.bud || 0) >= 3) dDelta -= 1.0;
if (/dette|emprunt|déficit|relance|subvention/.test(cat) && (fx.bud || 0) < 0) dDelta += 1.2;
if (/austérité|rigueur|rembours|excédent/.test(cat) && (fx.bud || 0) > 0) dDelta -= 1.2;
if (dDelta !== 0) {
state.debt.ratioPct = Number(clampFloat(state.debt.ratioPct + dDelta, 0, 295).toFixed(1));
ripples.push(`Dette ${dDelta > 0 ? '+' : ''}${dDelta.toFixed(1)}%`);
}
}
if (/recherche|science|numérique|ia|quantique|cyber|spatial|espace|nucléaire|formation|éducation|technolog/.test(cat)) {
const invested = (fx.bud || 0) < 0 || (fx.pib || 0) >= 3 || (fx.arm || 0) >= 3;
if (invested && typeof ch.rndMonths !== 'number') {
if (state.research && state.research.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - 1);
ripples.push('R&D -1 mois');
} else {
state.rndDiscount = {
pct: Math.min(35, Math.max(state.rndDiscount?.pct || 0, 12)),
turnsLeft: Math.max(state.rndDiscount?.turnsLeft || 0, 4)
};
ripples.push(`Crédit R&D -${state.rndDiscount.pct}%`);
}
}
}
if (/espace|spatial|orbite|satellite|fusée|lune|mars/.test(cat) && (fx.bud || 0) < 0) {
if (state.spaceProgram && state.spaceProgram.activeStage && state.spaceProgram.activeStage.monthsLeft > 1) {
state.spaceProgram.activeStage.monthsLeft--;
ripples.push('Programme Spatial -1 mois');
}
}
if (/infrastructure|corridor|énergie|défense aérienne|satellite/.test(cat) && (fx.bud || 0) <= -3) {
if (state.activeProject && state.activeProject.monthsLeft > 1) {
state.activeProject.monthsLeft--;
ripples.push('Grand Projet -1 mois');
}
}
if (/diplomat|alliance|traité|européen|sanction|commerce international|frontière|douane|paix|sommet|solidarité/.test(cat)) {
const friendly = (fx.pop || 0) + (fx.pib || 0) >= 0 && !/sanction|douane|rompre|expuls|unilatéral/.test(cat);
const bloc = getNationBloc(state.playerId);
let affected = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n || id === state.playerId || isNationConquered(n)) continue;
const inSameBloc = Boolean(bloc && bloc.members.includes(id));
if (n.allyWithPlayer || inSameBloc) {
n.relWithPlayer = clamp((n.relWithPlayer ?? 55) + (friendly ? 3 : -3));
affected++;
}
}
if (affected > 0) {
ripples.push(`Alliances ${friendly ? '+3' : '-3'} rel.`);
}
}
if (!ch.logisticsFx) {
if (/port|maritime|marine marchande|détroit|canal|armateur|blocus/.test(cat)) {
const goodSea = (fx.pib || 0) >= 0 && !/sanction|fermer|blocus|grève/.test(cat);
registerLogisticsEvent({
id: 'dec_sea_ripple',
title: goodSea ? 'Fluidité Maritime Renforcée' : 'Friction sur les Ports',
icon: '🚢',
kind: 'sea',
nations: [state.playerId],
speedMult: goodSea ? 1.12 : 0.86,
valueMult: goodSea ? 1.10 : 0.88,
turns: 3,
tone: goodSea ? 'good' : 'warn',
source: 'decision'
});
ripples.push(goodSea ? 'Voies maritimes +12%' : 'Ports ralentis');
} else if (/ferroviaire|train|rail|route|autoroute|frontière|transport|grève/.test(cat)) {
const goodRail = (fx.pib || 0) >= 0 && !/fermer|grève|blocage|sanction/.test(cat);
registerLogisticsEvent({
id: 'dec_rail_ripple',
title: goodRail ? 'Corridors Terrestres Modernisés' : 'Contrôles Frontaliers Renforcés',
icon: '🚂',
kind: 'rail',
nations: [state.playerId],
speedMult: goodRail ? 1.14 : 0.82,
valueMult: goodRail ? 1.10 : 0.86,
turns: 3,
tone: goodRail ? 'good' : 'warn',
source: 'decision'
});
ripples.push(goodRail ? 'Rail +14%' : 'Frontières ralenties');
} else if (/aérien|aviation|aéroport|ciel|spatial/.test(cat)) {
const goodAir = (fx.pib || 0) >= 0 && !/fermer|restrein|sanction/.test(cat);
registerLogisticsEvent({
id: 'dec_air_ripple',
title: goodAir ? 'Trafic Aérien Fluidifié' : 'Restrictions Aériennes',
icon: '✈️',
kind: 'air',
nations: [state.playerId],
speedMult: goodAir ? 1.12 : 0.85,
valueMult: goodAir ? 1.08 : 0.88,
turns: 3,
tone: goodAir ? 'good' : 'warn',
source: 'decision'
});
ripples.push(goodAir ? 'Corridors aériens +12%' : 'Ciel freiné');
}
}
if (ripples.length > 0 && state.started) {
showToast('Répercussions nationales', ripples.slice(0, 3).join(' · '), 'info', '🌐', 2800);
}
}
const NATIONAL_FOCUS_DEF = [
{
id: 'reindustrialize',
icon: '🏭',
name: 'Plan Réindustrialisation',
tag: 'Croissance & Usines',
desc: '+0,8 % PIB/mois, +1,4 Taille Industrie/mois et -10 % coût R&D économique pendant 12 mois.'
},
{
id: 'fortress',
icon: '🛡️',
name: 'Forteresse Souveraine',
tag: 'Défense & Dissuasion',
desc: '+0,8 % Armée/mois, +1,4 Taille Défense/mois et +15 % résistance défensive sur votre sol.'
},
{
id: 'ai_space',
icon: '🔬',
name: 'Sprint IA & Spatial',
tag: 'Tech & Espace',
desc: '-20 % coût sur toutes les technologies R&D, +1,4 Taille Tech/mois et -1 mois spatial tous les 4 tours.'
},
{
id: 'debt_clean',
icon: '🏦',
name: 'Assainissement Souverain',
tag: 'Dette & Notation AAA',
desc: '-1,4 % Dette/PIB par mois, +0,8 % Budget/mois et +2 Confiance boursière par mois.'
},
{
id: 'diplomacy',
icon: '🕊️',
name: 'Rayonnement & Diplomatie',
tag: 'Soft Power & Alliances',
desc: '+1,2 % Rayonnement/mois, +2 relations alliés tous les 2 mois et +10 % de poids à l’ONU.'
},
{
id: 'imperial',
icon: '⚔️',
name: 'Ambition Impériale',
tag: 'Projection & Conquête',
desc: '+0,8 % Armée/mois, -15 % coût d’entretien de guerre et +12 % rythme d’offensive (+2 Menace/3m).'
}
];
function getActiveNationalFocusDef() {
if (!state.nationalFocus || !state.nationalFocus.id || (state.nationalFocus.monthsLeft || 0) <= 0) return null;
return NATIONAL_FOCUS_DEF.find(f => f.id === state.nationalFocus.id) || null;
}
function selectNationalFocus(focusId) {
const def = NATIONAL_FOCUS_DEF.find(f => f.id === focusId);
if (!def) return;
const alreadyActive = state.nationalFocus && state.nationalFocus.id === focusId && state.nationalFocus.monthsLeft > 0;
if (alreadyActive) return;
const switchingEarly = Boolean(state.nationalFocus && state.nationalFocus.id && state.nationalFocus.monthsLeft > 0);
const switchCost = switchingEarly ? 3 : 0;
if (switchCost > 0 && state.stats.bud < switchCost) {
SFX.bad();
setTicker(`CAP STRATÉGIQUE : ${switchCost} % de Budget requis pour changer de cap avant son terme.`);
return;
}
if (switchCost > 0) state.stats.bud = clamp(state.stats.bud - switchCost);
state.nationalFocus = { id: def.id, monthsLeft: 12, totalMonths: 12 };
SFX.election();
spawnShockwave(state.playerId, '#64D2FF', 105);
addChronicle(`🎯 CAP STRATÉGIQUE (12 MOIS) : ${getPlayerDisplayName()} engage « ${def.icon} ${def.name} ».`, 'policy');
setTicker(`🎯 CAP ACTIVÉ : ${def.icon} ${def.name} (12 mois).`);
showToast('Cap Stratégique activé', `${def.icon} ${def.name} · 12 mois`, 'good', '🎯', 3200);
renderNationFocus();
if (typeof renderNationSummaryStrip === 'function') renderNationSummaryStrip();
updateAllHUD();
}
function createStrategicMissionCandidate(excludeIds) {
const tier = getPlayerTierMeta();
const debtPct = state.debt ? state.debt.ratioPct : 80;
const corpPts = state.corporate ? state.corporate.points : 5000;
const ownedNow = getOwnedCount(state.playerId);
const techDone = (state.research?.completed || []).length;
const alliesNow = Object.values(state.nations || {}).filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
const straitsNow = getControlledStraits().length;
const spaceDone = (state.spaceProgram?.completedStages || []).length;
const giantNow = (state.corporate?.companies || []).filter(c => c.size >= 75).length;
const pool = [];
if (tier.rank < 5) {
const nextTier = Object.values(POWER_TIER_META).find(t => t.rank === tier.rank + 1);
if (nextTier) {
pool.push({
id: `tier_${nextTier.id}`,
icon: '🌟',
title: `Atteindre le rang « ${nextTier.label} »`,
desc: `Développez votre territoire ou votre puissance économique/militaire pour grimper dans la hiérarchie mondiale.`,
kind: 'tier',
target: nextTier.rank,
reward: { bud: 8, pop: 5, soft: 6 },
rewardText: '+8 % Bud · +5 % Pop · +6 % Ray.'
});
}
}
if (debtPct >= 75) {
const targetDebt = Math.max(40, Math.round((debtPct - 12) / 5) * 5);
pool.push({
id: `debt_${targetDebt}`,
icon: '🏦',
title: `Ramener la dette publique sous ${targetDebt} % du PIB`,
desc: `Assainissez les finances publiques via vos excédents, l’austérité ou le remboursement anticipé.`,
kind: 'debt_below',
target: targetDebt,
startVal: debtPct,
reward: { bud: 6, pib: 4, soft: 4 },
rewardText: '+6 % Bud · +4 % PIB · +4 % Ray.'
});
}
const targetPts = Math.round(corpPts * 1.12);
pool.push({
id: `corp_${targetPts}`,
icon: '📈',
title: `Porter ${state.corporate ? state.corporate.indexName : 'la Bourse'} à ${targetPts.toLocaleString('fr-FR')} pts`,
desc: `Stimulez la croissance, soutenez vos fleurons nationaux et renforcez la confiance des investisseurs.`,
kind: 'corp_pts',
target: targetPts,
startVal: corpPts,
reward: { pib: 4, bud: 6, pop: 3 },
rewardText: '+6 % Bud · +4 % PIB · +3 % Pop'
});
if (techDone < RESEARCH_TECHS_DEF.length) {
const tGoal = Math.min(RESEARCH_TECHS_DEF.length, techDone + 1);
pool.push({
id: `rnd_${tGoal}`,
icon: '🔬',
title: `Déployer ${formatPluralFr(tGoal, 'technologie', 'technologies')} R&D`,
desc: `Investissez dans la recherche scientifique, énergétique ou militaire dans l’onglet Recherche & Dév.`,
kind: 'rnd_count',
target: tGoal,
reward: { bud: 6, pib: 3, soft: 5 },
rewardText: '+6 % Bud · +3 % PIB · +5 % Ray.'
});
}
if (alliesNow < 6) {
const aGoal = Math.min(6, alliesNow + 2);
pool.push({
id: `ally_${aGoal}`,
icon: '🤝',
title: `Forger ${formatPluralFr(aGoal, 'alliance diplomatique', 'alliances diplomatiques')}`,
desc: `Sécurisez des pactes bilatéraux sur la carte mondiale pour étendre votre réseau d’alliés.`,
kind: 'allies_count',
target: aGoal,
reward: { pop: 4, bud: 5, soft: 6 },
rewardText: '+5 % Bud · +4 % Pop · +6 % Ray.'
});
}
if (straitsNow < 4) {
const sGoal = straitsNow + 1;
pool.push({
id: `strait_${sGoal}`,
icon: '⚓',
title: `Contrôler ou allier ${formatPluralFr(sGoal, 'détroit stratégique', 'détroits stratégiques')}`,
desc: `Alliez ou contrôlez un pays riverain d’un des 10 détroits (Gibraltar, Suez, Ormuz, Malacca, Panama…).`,
kind: 'straits_count',
target: sGoal,
reward: { bud: 8, pib: 3, soft: 4 },
rewardText: '+8 % Bud · +3 % PIB · +4 % Ray.'
});
}
if (giantNow < 3) {
const gGoal = giantNow + 1;
pool.push({
id: `giant_${gGoal}`,
icon: '🏢',
title: `Hisser ${formatPluralFr(gGoal, 'entreprise', 'entreprises')} au rang Méga-Champion (≥ 75)`,
desc: `Financez un champion national dans « Entreprises & Dette » pour décupler son rayonnement.`,
kind: 'corp_giant',
target: gGoal,
reward: { pib: 5, bud: 5, soft: 4 },
rewardText: '+5 % PIB · +5 % Bud · +4 % Ray.'
});
}
if (ownedNow < 10) {
const oGoal = ownedNow + 1;
pool.push({
id: `terr_${oGoal}`,
icon: '🗺️',
title: `Étendre votre domaine à ${formatPluralFr(oGoal, 'territoire', 'territoires')}`,
desc: `Annexez, vassalisez ou unifiez un nouveau territoire pour accroître votre superficie et votre poids continental.`,
kind: 'owned_count',
target: oGoal,
reward: { arm: 5, bud: 7, soft: 5 },
rewardText: '+7 % Bud · +5 % Arm · +5 % Ray.'
});
}
if (spaceDone < SPACE_MILESTONES_DEF.length && tier.rank >= 2) {
const spGoal = spaceDone + 1;
pool.push({
id: `space_${spGoal}`,
icon: '🚀',
title: `Valider l’étape spatiale #${spGoal}`,
desc: `Progressez dans la Course à l’Espace depuis l’onglet dédié.`,
kind: 'space_count',
target: spGoal,
reward: { pib: 4, bud: 6, soft: 8 },
rewardText: '+6 % Bud · +4 % PIB · +8 % Ray.'
});
}
const fresh = pool.filter(m => !excludeIds.has(m.id));
if (fresh.length === 0) return null;
return fresh[Math.floor(Math.random() * fresh.length)];
}
function evaluateMissionProgress(m) {
if (!m) return { cur: 0, pct: 0, done: false, label: '' };
if (m.kind === 'tier') {
const r = getPlayerTierMeta().rank;
const pct = clamp(Math.round((r / Math.max(1, m.target)) * 100), 0, 100);
return { cur: r, pct, done: r >= m.target, label: `${getPlayerTierMeta().label}` };
}
if (m.kind === 'debt_below') {
const d = state.debt ? state.debt.ratioPct : 100;
const start = Math.max(m.target + 5, m.startVal || (m.target + 15));
const pct = d <= m.target ? 100 : clamp(Math.round(((start - d) / (start - m.target)) * 100), 0, 99);
return { cur: d, pct, done: d <= m.target, label: `${d.toFixed(1)}% → ≤ ${m.target}%` };
}
if (m.kind === 'corp_pts') {
const pts = state.corporate ? state.corporate.points : 0;
const start = Math.min(m.target - 100, m.startVal || Math.round(m.target * 0.88));
const pct = pts >= m.target ? 100 : clamp(Math.round(((pts - start) / Math.max(1, m.target - start)) * 100), 0, 99);
return { cur: pts, pct, done: pts >= m.target, label: `${pts.toLocaleString('fr-FR')} / ${m.target.toLocaleString('fr-FR')}` };
}
if (m.kind === 'rnd_count') {
const c = (state.research?.completed || []).length;
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${formatPluralFr(m.target, 'tech', 'techs')}` };
}
if (m.kind === 'allies_count') {
const c = Object.values(state.nations || {}).filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${formatPluralFr(m.target, 'allié', 'alliés')}` };
}
if (m.kind === 'straits_count') {
const c = getControlledStraits().length;
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${formatPluralFr(m.target, 'détroit', 'détroits')}` };
}
if (m.kind === 'corp_giant') {
const c = (state.corporate?.companies || []).filter(x => x.size >= 75).length;
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${formatPluralFr(m.target, 'géant', 'géants')}` };
}
if (m.kind === 'owned_count') {
const c = getOwnedCount(state.playerId);
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${m.target} terr.` };
}
if (m.kind === 'space_count') {
const c = (state.spaceProgram?.completedStages || []).length;
return { cur: c, pct: clamp(Math.round((c / Math.max(1, m.target)) * 100), 0, 100), done: c >= m.target, label: `${c} / ${formatPluralFr(m.target, 'étape', 'étapes')}` };
}
return { cur: 0, pct: 0, done: false, label: '' };
}
function ensureStrategicMissions() {
if (!Array.isArray(state.missions)) state.missions = [];
const existing = new Set(state.missions.map(m => m.id));
let guard = 0;
while (state.missions.length < 3 && guard < 12) {
guard++;
const cand = createStrategicMissionCandidate(existing);
if (!cand) break;
existing.add(cand.id);
state.missions.push(cand);
}
}
const CAMPAIGN_ERAS_DEF = [
{ id: 'era1', num: 1, roman: 'I', name: 'Réalignement', minTurn: 1, nextTurn: 49, nextOwned: 5, nextTech: 3, nextSpace: 0, perkLabel: 'Socle diplomatique & industriel', desc: 'Stabilisez vos finances, tissez vos premières alliances et lancez votre R&D.', rewardText: 'Départ de campagne' },
{ id: 'era2', num: 2, roman: 'II', name: 'Puissance Régionale', minTurn: 49, nextTurn: 109, nextOwned: 14, nextTech: 7, nextSpace: 0, perkLabel: '+0.3 PIB / tour', desc: 'Projetez votre influence régionale, sécurisez les détroits et bâtissez des champions.', rewardText: '+4 PIB · +4 Bud · +5 Soft Power', reward: { pib: 4, bud: 4, soft: 5 } },
{ id: 'era3', num: 3, roman: 'III', name: 'Choc des Blocs', minTurn: 109, nextTurn: 181, nextOwned: 28, nextTech: 11, nextSpace: 2, perkLabel: '+0.3 Armée & +0.3 Soft / tour', desc: 'Affrontez les coalitions rivales et façonnez l’équilibre militaire intercontinental.', rewardText: '+5 Arm · +5 Bud · +6 Soft Power', reward: { arm: 5, bud: 5, soft: 6 } },
{ id: 'era4', num: 4, roman: 'IV', name: 'Hégémonie Globale', minTurn: 181, nextTurn: 265, nextOwned: 40, nextTech: 15, nextSpace: 4, perkLabel: '+0.4 PIB & +0.4 Bud / tour', desc: 'Dominez les marchés mondiaux, l’ONU et les grandes routes géostratégiques.', rewardText: '+6 PIB · +6 Bud · +8 Soft Power', reward: { pib: 6, bud: 6, soft: 8 } },
{ id: 'era5', num: 5, roman: 'V', name: 'Horizon Interstellaire', minTurn: 265, nextTurn: 360, nextOwned: 48, nextTech: 18, nextSpace: 6, perkLabel: '+0.5 PIB · +0.4 Arm · Accélération spatiale', desc: 'L’apogée civilisationnelle : suprématie technologique, orbitale et planétaire.', rewardText: '+8 PIB · +8 Pop · +10 Soft Power', reward: { pib: 8, pop: 8, soft: 10 } }
];
function createDefaultCampaignArc() {
return { eraIndex: 0, unlockedEras: [0], lastEraTurn: 1 };
}
function createDefaultMomentumState() {
return { streak: 0, bestStreak: 0, goldenAgeTurns: 0, goldenAgesTriggered: 0, lastGainReason: '' };
}
function ensureCampaignArcAndMomentum() {
if (!state.campaignArc || typeof state.campaignArc !== 'object') {
state.campaignArc = createDefaultCampaignArc();
}
if (!Number.isInteger(state.campaignArc.eraIndex) || state.campaignArc.eraIndex < 0 || state.campaignArc.eraIndex >= CAMPAIGN_ERAS_DEF.length) {
state.campaignArc.eraIndex = 0;
}
if (!Array.isArray(state.campaignArc.unlockedEras) || state.campaignArc.unlockedEras.length === 0) {
state.campaignArc.unlockedEras = [0];
}
if (!state.momentum || typeof state.momentum !== 'object') {
state.momentum = createDefaultMomentumState();
}
state.momentum.streak = clamp(Math.round(Number(state.momentum.streak) || 0), 0, 10);
state.momentum.bestStreak = Math.max(state.momentum.streak, Math.round(Number(state.momentum.bestStreak) || 0));
state.momentum.goldenAgeTurns = Math.max(0, Math.round(Number(state.momentum.goldenAgeTurns) || 0));
state.momentum.goldenAgesTriggered = Math.max(0, Math.round(Number(state.momentum.goldenAgesTriggered) || 0));
return { arc: state.campaignArc, mom: state.momentum };
}
function getCampaignEraProgress() {
const { arc } = ensureCampaignArcAndMomentum();
const idx = clamp(arc.eraIndex || 0, 0, CAMPAIGN_ERAS_DEF.length - 1);
const currentEra = CAMPAIGN_ERAS_DEF[idx];
const nextEra = CAMPAIGN_ERAS_DEF[idx + 1] || null;
if (!nextEra) {
const horizonPct = clamp(Math.round(((state.turn || 1) / 360) * 100), 0, 100);
return { idx, currentEra, nextEra: null, pct: horizonPct, nextHint: `Horizon T360 (${Math.max(0, 360 - (state.turn || 1))}m)`, isMaxEra: true };
}
const turnSpan = Math.max(1, nextEra.minTurn - currentEra.minTurn);
const turnPct = clamp(Math.round((((state.turn || 1) - currentEra.minTurn) / turnSpan) * 100), 0, 100);
const owned = typeof getOwnedCount === 'function' ? getOwnedCount(state.playerId) : 1;
const techs = (state.research?.completed || []).length;
const space = (state.spaceProgram?.completedStages || []).length;
const ownedPct = currentEra.nextOwned > 0 ? clamp(Math.round((owned / currentEra.nextOwned) * 100), 0, 100) : 0;
const techPct = currentEra.nextTech > 0 ? clamp(Math.round((techs / currentEra.nextTech) * 100), 0, 100) : 0;
const spacePct = currentEra.nextSpace > 0 ? clamp(Math.round((space / currentEra.nextSpace) * 100), 0, 100) : 0;
const pct = Math.max(turnPct, ownedPct, techPct, spacePct);
const turnsLeft = Math.max(1, nextEra.minTurn - (state.turn || 1));
let nextHint = `Ère ${nextEra.roman} dans ${turnsLeft}m`;
if (ownedPct >= turnPct && ownedPct >= techPct && currentEra.nextOwned > 0) {
nextHint = `Ère ${nextEra.roman} · ${owned}/${currentEra.nextOwned} terr.`;
} else if (techPct >= turnPct && currentEra.nextTech > 0) {
nextHint = `Ère ${nextEra.roman} · ${techs}/${currentEra.nextTech} R&D`;
}
return { idx, currentEra, nextEra, pct, nextHint, isMaxEra: false };
}
function triggerGoldenAgeIfReady(sourceLabel = '') {
const { mom } = ensureCampaignArcAndMomentum();
if (mom.goldenAgeTurns > 0 || mom.streak < 5) return false;
mom.goldenAgeTurns = 6;
mom.goldenAgesTriggered = (mom.goldenAgesTriggered || 0) + 1;
mom.streak = 0;
mom.lastGainReason = sourceLabel || 'Élan soutenu';
state.stats.pib = clamp(state.stats.pib + 3);
state.stats.pop = clamp(state.stats.pop + 3);
state.softPower = clamp((state.softPower || 40) + 4);
if (typeof SFX !== 'undefined' && typeof SFX.victory === 'function') SFX.victory();
if (typeof spawnShockwave === 'function') spawnShockwave(state.playerId, '#F59E0B', 135);
const gMsg = `✨ ÂGE D’OR NATIONAL #${mom.goldenAgesTriggered} : Votre élan stratégique déclenche 6 tours de prospérité exceptionnelle (+3 PIB, +3 Pop, +4 Soft Power, R&D accélérée) !`;
addChronicle(gMsg, 'good');
setTicker(gMsg);
showToast(`✨ Âge d’Or National (#${mom.goldenAgesTriggered}) !`, `6 tours de bonus : +0.7 PIB, +0.6 Bud, +0.8 Soft Power & R&D accélérée.`, 'good', '✨', 5200);
return true;
}
function stepCampaignArcAndMomentum() {
const { arc, mom } = ensureCampaignArcAndMomentum();
// 1. Passive Era perks from unlocked eras
const curIdx = arc.eraIndex || 0;
if (curIdx >= 1) addStatFloat('pib', 0.3);
if (curIdx >= 2) { addStatFloat('arm', 0.3); state.softPower = clamp((state.softPower || 40) + 0.3); }
if (curIdx >= 3) { addStatFloat('pib', 0.4); addStatFloat('bud', 0.4); }
if (curIdx >= 4) {
addStatFloat('pib', 0.5);
addStatFloat('arm', 0.4);
if (state.turn % 3 === 0 && state.spaceProgram?.activeStage && state.spaceProgram.activeStage.monthsLeft > 1) {
state.spaceProgram.activeStage.monthsLeft--;
}
}
// 2. Check Era advancement (turn OR early strategic milestone fast-track)
const nextIdx = curIdx + 1;
if (nextIdx < CAMPAIGN_ERAS_DEF.length) {
const curDef = CAMPAIGN_ERAS_DEF[curIdx];
const nextDef = CAMPAIGN_ERAS_DEF[nextIdx];
const owned = typeof getOwnedCount === 'function' ? getOwnedCount(state.playerId) : 1;
const techs = (state.research?.completed || []).length;
const space = (state.spaceProgram?.completedStages || []).length;
const reachedByTurn = (state.turn || 1) >= nextDef.minTurn;
const reachedByMilestone = (curDef.nextOwned > 0 && owned >= curDef.nextOwned)
|| (curDef.nextTech > 0 && techs >= curDef.nextTech)
|| (curDef.nextSpace > 0 && space >= curDef.nextSpace);
if (reachedByTurn || reachedByMilestone) {
arc.eraIndex = nextIdx;
arc.lastEraTurn = state.turn || 1;
if (!arc.unlockedEras.includes(nextIdx)) arc.unlockedEras.push(nextIdx);
const rw = nextDef.reward || {};
if (rw.pib) state.stats.pib = clamp(state.stats.pib + rw.pib);
if (rw.bud) state.stats.bud = clamp(state.stats.bud + rw.bud);
if (rw.arm) state.stats.arm = clamp(state.stats.arm + rw.arm);
if (rw.pop) state.stats.pop = clamp(state.stats.pop + rw.pop);
if (rw.soft) state.softPower = clamp((state.softPower || 40) + rw.soft);
if (typeof SFX !== 'undefined' && typeof SFX.victory === 'function') SFX.victory();
if (typeof spawnShockwave === 'function') spawnShockwave(state.playerId, '#38BDF8', 145);
const viaTxt = reachedByTurn ? 'chronologique' : 'par percée stratégique';
const eraMsg = `🏛️ NOUVELLE ÈRE (${viaTxt}) — Ère ${nextDef.roman} · ${nextDef.name} : ${nextDef.rewardText} · Bonus permanent : ${nextDef.perkLabel} !`;
addChronicle(eraMsg, 'good');
setTicker(eraMsg);
showToast(`🏛️ Ère ${nextDef.roman} : ${nextDef.name}`, `${nextDef.rewardText} · Passif : ${nextDef.perkLabel}`, 'good', '🏛️', 5800);
}
}
// 3. Momentum Streak & Âge d'Or
const s = state.stats || { pib: 50, pop: 50, arm: 50, bud: 50, pouv: 50 };
const vals = [s.pib, s.pop, s.arm, s.bud, s.pouv];
const minStat = Math.min(...vals);
const strongCount = vals.filter(v => v >= 55).length;
const inCrisis = minStat < 26 || Boolean(state.revolution && state.revolution.active && state.revolution.stage >= 2);
if (mom.goldenAgeTurns > 0) {
addStatFloat('pib', 0.7);
addStatFloat('bud', 0.6);
state.softPower = clamp((state.softPower || 40) + 0.8);
if (state.turn % 2 === 0 && state.spaceProgram?.activeStage && state.spaceProgram.activeStage.monthsLeft > 1) {
state.spaceProgram.activeStage.monthsLeft--;
}
if (state.turn % 2 === 0 && state.research?.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft--;
}
mom.goldenAgeTurns = Math.max(0, mom.goldenAgeTurns - 1);
if (mom.goldenAgeTurns === 0) {
addChronicle(`✨ Fin de l’Âge d’Or : vos acquis demeurent. Enchaînez 5 tours solides ou validez des objectifs pour lancer le prochain !`, 'info');
}
} else if (inCrisis) {
if (mom.streak > 0) {
mom.streak = 0;
mom.lastGainReason = 'Crise interne';
}
} else if (minStat >= 45 || (strongCount >= 4 && minStat >= 30)) {
mom.streak = clamp(mom.streak + 1, 0, 10);
if (mom.streak > mom.bestStreak) mom.bestStreak = mom.streak;
mom.lastGainReason = 'Gouvernance solide';
triggerGoldenAgeIfReady('Série de 5 tours solides');
}
}
function claimStrategicMission(missionId) {
if (!Array.isArray(state.missions)) return;
const idx = state.missions.findIndex(m => m.id === missionId);
if (idx < 0) return;
const m = state.missions[idx];
const prog = evaluateMissionProgress(m);
if (!prog.done) return;
const { mom } = ensureCampaignArcAndMomentum();
const rw = m.reward || {};
if (rw.bud) state.stats.bud = clamp(state.stats.bud + rw.bud);
if (rw.pib) state.stats.pib = clamp(state.stats.pib + rw.pib);
if (rw.pop) state.stats.pop = clamp(state.stats.pop + rw.pop);
if (rw.arm) state.stats.arm = clamp(state.stats.arm + rw.arm);
if (rw.pouv) state.stats.pouv = clamp(state.stats.pouv + rw.pouv);
if (rw.soft) state.softPower = clamp((state.softPower || 40) + rw.soft);
const hasMomentumBonus = mom.goldenAgeTurns > 0 || mom.streak >= 3;
if (hasMomentumBonus) {
state.stats.bud = clamp(state.stats.bud + 1);
state.softPower = clamp((state.softPower || 40) + 1);
}
let momNote = '';
if (mom.goldenAgeTurns > 0) {
mom.goldenAgeTurns = Math.min(12, mom.goldenAgeTurns + 2);
momNote = ' · ✨ Âge d’Or +2t';
} else {
mom.streak = clamp(mom.streak + 2, 0, 10);
if (mom.streak > mom.bestStreak) mom.bestStreak = mom.streak;
momNote = ` · 🔥 Élan ${mom.streak}/5`;
}
state.missionsCompleted = (state.missionsCompleted || 0) + 1;
state.missions.splice(idx, 1);
ensureStrategicMissions();
if (typeof SFX.missionSuccess === 'function') SFX.missionSuccess('normal');
else SFX.victory();
spawnShockwave(state.playerId, '#30D158', 120);
const bonusTxt = hasMomentumBonus ? ' (+1 Bud, +1 Soft d’élan)' : '';
addChronicle(`🏆 OBJECTIF ACCOMPLI : ${m.icon} ${m.title} (${m.rewardText}${bonusTxt}${momNote}).`, 'good');
setTicker(`🏆 OBJECTIF VALIDÉ : ${m.title} (${m.rewardText}${momNote}) !`);
showToast('Objectif de mandat validé !', `${m.icon} ${m.title} · ${m.rewardText}${momNote}`, 'good', '🏆', 4600);
triggerGoldenAgeIfReady(`Objectif : ${m.title}`);
renderNationFocus();
if (typeof renderNationSummaryStrip === 'function') renderNationSummaryStrip();
updateAllHUD();
}
function finalizeTurnEconHistories() {
if (!Array.isArray(state.corpHistory)) state.corpHistory = [];
if (!Array.isArray(state.debtHistory)) state.debtHistory = [];
if (state.corporate) {
const prevCorpPts = state.corpHistory.length > 0
? Number(state.corpHistory[state.corpHistory.length - 1])
: Number(state.corporate.basePoints || state.corporate.points || 1000);
recomputeCorporateIndex(prevCorpPts);
const finalPts = Math.round(state.corporate.points);
state.corporate.points = finalPts;
state.corporate.lastDeltaPct = prevCorpPts > 0
? Number((((finalPts - prevCorpPts) / prevCorpPts) * 100).toFixed(1))
: 0;
state.corpHistory.push(finalPts);
if (state.corpHistory.length > 120) state.corpHistory.shift();
}
if (state.debt) {
const prevDebtRatio = state.debtHistory.length > 0
? Number(state.debtHistory[state.debtHistory.length - 1])
: Number(state.debt.ratioPct || 0);
const finalRatio = Number(clampFloat(state.debt.ratioPct, 0, 295).toFixed(1));
state.debt.ratioPct = finalRatio;
state.debt.lastDelta = Number((finalRatio - prevDebtRatio).toFixed(1));
state.debtHistory.push(finalRatio);
if (state.debtHistory.length > 120) state.debtHistory.shift();
}
}
function stepNationalFocusAndMissions() {
if (!Array.isArray(state.corpHistory)) state.corpHistory = [];
if (!Array.isArray(state.debtHistory)) state.debtHistory = [];
if ((state.sovereignFundLevel || 0) > 0 && state.turn % 2 === 0) {
addStatFloat('bud', state.sovereignFundLevel * 0.9);
addStatFloat('pib', state.sovereignFundLevel * 0.4);
}
const foc = getActiveNationalFocusDef();
if (foc && state.nationalFocus) {
if (foc.id === 'reindustrialize') {
addStatFloat('pib', 0.8);
adjustCorporateSectors({ industry: 1.4 }, 0.5);
} else if (foc.id === 'fortress') {
addStatFloat('arm', 0.8);
adjustCorporateSectors({ defense: 1.4 }, 0);
} else if (foc.id === 'ai_space') {
adjustCorporateSectors({ tech: 1.4 }, 0.5);
if (state.turn % 4 === 0 && state.spaceProgram?.activeStage && state.spaceProgram.activeStage.monthsLeft > 1) {
state.spaceProgram.activeStage.monthsLeft--;
}
} else if (foc.id === 'debt_clean') {
if (state.debt) state.debt.ratioPct = Number(clampFloat(state.debt.ratioPct - 1.4, 0, 295).toFixed(1));
addStatFloat('bud', 0.8);
if (state.corporate) state.corporate.confidence = clamp(state.corporate.confidence + 2, 10, 100);
} else if (foc.id === 'diplomacy') {
state.softPower = clamp((state.softPower || 40) + 1.2);
if (state.turn % 2 === 0) {
for (const id in state.nations) {
const n = state.nations[id];
if (n && n.allyWithPlayer && !isNationConquered(n)) n.relWithPlayer = clamp((n.relWithPlayer ?? 60) + 2);
}
}
} else if (foc.id === 'imperial') {
addStatFloat('arm', 0.8);
if (state.turn % 3 === 0) state.threatLevel = clamp((state.threatLevel || 0) + 2, 0, 100);
}
state.nationalFocus.monthsLeft--;
if (state.nationalFocus.monthsLeft <= 0) {
SFX.good();
state.softPower = clamp((state.softPower || 40) + 3);
addChronicle(`🎯 CAP STRATÉGIQUE ACHEVÉ : « ${foc.name} » complété avec succès (+3 % Rayonnement).`, 'good');
showToast('Cap Stratégique achevé !', `${foc.icon} ${foc.name} terminé. Choisissez un nouveau cap dans « Cap & Objectifs ».`, 'good', '🎯', 4200);
state.nationalFocus = null;
}
}
ensureStrategicMissions();
let readyNow = 0;
for (let i = 0; i < state.missions.length; i++) {
const m = state.missions[i];
const p = evaluateMissionProgress(m);
if (p.done) {
readyNow++;
if (!m._notifiedReady) {
m._notifiedReady = true;
showToast('Objectif accompli !', `${m.icon} ${m.title} — Réclamez votre récompense (${m.rewardText}) !`, 'good', '🏆', 4500);
}
}
}
return readyNow;
}
function drawMiniSparkline(canvasId, series, strokeColor, fillTop, refLines = []) {
const cv = document.getElementById(canvasId);
if (!cv || !Array.isArray(series) || series.length < 2) return;
const dpr = Math.min(2, window.devicePixelRatio || 1);
const w = cv.clientWidth || 280;
const h = cv.clientHeight || 46;
cv.width = Math.round(w * dpr);
cv.height = Math.round(h * dpr);
const ctx = cv.getContext('2d');
ctx.scale(dpr, dpr);
ctx.clearRect(0, 0, w, h);
let minV = Math.min(...series);
let maxV = Math.max(...series);
refLines.forEach(rl => {
if (rl.val >= minV * 0.8 && rl.val <= maxV * 1.2) {
minV = Math.min(minV, rl.val);
maxV = Math.max(maxV, rl.val);
}
});
const span = Math.max(1, maxV - minV);
const padX = 4, padY = 6;
const mapX = idx => padX + (idx / Math.max(1, series.length - 1)) * (w - padX * 2);
const mapY = val => padY + (1 - (val - minV) / span) * (h - padY * 2);
refLines.forEach(rl => {
if (rl.val < minV || rl.val > maxV) return;
const ry = mapY(rl.val);
ctx.save();
ctx.setLineDash([3, 3]);
ctx.strokeStyle = rl.color || 'rgba(255,255,255,0.22)';
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(padX, ry);
ctx.lineTo(w - padX, ry);
ctx.stroke();
ctx.restore();
});
const grad = ctx.createLinearGradient(0, 0, 0, h);
grad.addColorStop(0, fillTop);
grad.addColorStop(1, 'rgba(0,0,0,0)');
ctx.beginPath();
series.forEach((v, i) => {
const x = mapX(i), y = mapY(v);
if (i === 0) ctx.moveTo(x, y);
else ctx.lineTo(x, y);
});
ctx.lineTo(mapX(series.length - 1), h - 1);
ctx.lineTo(mapX(0), h - 1);
ctx.closePath();
ctx.fillStyle = grad;
ctx.fill();
ctx.beginPath();
series.forEach((v, i) => {
const x = mapX(i), y = mapY(v);
if (i === 0) ctx.moveTo(x, y);
else ctx.lineTo(x, y);
});
ctx.strokeStyle = strokeColor;
ctx.lineWidth = 2;
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
ctx.stroke();
const lx = mapX(series.length - 1);
const ly = mapY(series[series.length - 1]);
ctx.beginPath();
ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
ctx.fillStyle = '#FFFFFF';
ctx.fill();
ctx.strokeStyle = strokeColor;
ctx.lineWidth = 1.6;
ctx.stroke();
}
function renderNationFocus() {
const wrap = document.getElementById('nation-tab-focus');
if (!wrap) return;
ensureStrategicMissions();
const { mom } = ensureCampaignArcAndMomentum();
const eraProg = getCampaignEraProgress();
const activeFoc = getActiveNationalFocusDef();
const missions = state.missions || [];
const isGolden = mom.goldenAgeTurns > 0;
const eraStepsHtml = CAMPAIGN_ERAS_DEF.map((e, i) => {
const unlocked = i <= eraProg.idx;
const isCur = i === eraProg.idx;
return `<div class="era-step-card${isCur ? ' current' : unlocked ? ' unlocked' : ''}">
<div class="era-step-top"><strong class="tabular">Ère ${escapeHTML(e.roman)}</strong><span>${escapeHTML(e.name)}</span></div>
<div class="era-step-perk">${escapeHTML(e.perkLabel)}</div>
</div>`;
}).join('');
wrap.innerHTML = `
<div class="era-momentum-panel${isGolden ? ' is-golden-age' : ''}">
<div class="era-momentum-head">
<div>
<strong style="font-size:14.5px;color:#FFFFFF">🏛️ Arc de Campagne · Ère ${escapeHTML(eraProg.currentEra.roman)} : ${escapeHTML(eraProg.currentEra.name)}</strong>
<div style="font-size:12px;color:var(--text-muted)">${escapeHTML(eraProg.currentEra.desc)} · Passif actif : <strong style="color:#BAE6FD">${escapeHTML(eraProg.currentEra.perkLabel)}</strong></div>
</div>
<div class="era-momentum-stat tabular">
${isGolden
? `<strong style="color:#FDE68A">✨ Âge d’Or · ${mom.goldenAgeTurns}t restants</strong><span>+0.7 PIB · +0.6 Bud · R&D ×2</span>`
: `<strong style="color:#93C5FD">🔥 Élan Stratégique · ${mom.streak}/5</strong><span>5 tours solides ou missions → Âge d’Or (6t)</span>`}
</div>
</div>
<div class="era-progress-row">
<span style="font-size:11.5px;color:#CBD5E1">${escapeHTML(eraProg.nextHint)}</span>
<strong class="tabular" style="font-size:11.5px;color:#E2E8F0">${eraProg.pct}%</strong>
</div>
<div class="gauge-track" style="height:6px;margin-bottom:10px"><div class="gauge-fill" style="width:${eraProg.pct}%;background:${isGolden ? 'linear-gradient(90deg,#F59E0B,#FDE68A)' : 'linear-gradient(90deg,#0A84FF,#64D2FF)'}"></div></div>
<div class="era-steps-grid">${eraStepsHtml}</div>
</div>

<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
<div>
<strong style="font-size:14.5px;color:#FFFFFF">🎯 Cap Stratégique National (12 mois)</strong>
<div style="font-size:12px;color:var(--text-muted)">Définissez la grande priorité gouvernementale de l’année (changement anticipé : -3 % Budget).</div>
</div>
<span class="bloc-ideo-tag">${activeFoc ? `${activeFoc.icon} Actif : ${escapeHTML(activeFoc.name)} (${state.nationalFocus.monthsLeft}m)` : '⏳ Aucun cap sélectionné (gratuit)'}</span>
</div>
<div class="focus-grid" id="focus-cards-grid"></div>

<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 10px">
<div>
<strong style="font-size:14.5px;color:#FFFFFF">🏆 Objectifs de Mandat Dynamiques</strong>
<div style="font-size:12px;color:var(--text-muted)">Valider un objectif octroie +2 Élan Stratégique (ou +2 tours d’Âge d’Or) et renouvelle aussitôt le défi.</div>
</div>
<span class="bloc-ideo-tag tabular">✓ ${state.missionsCompleted || 0} validé(s) · Record élan ${mom.bestStreak}</span>
</div>
<div class="missions-list" id="missions-cards-grid"></div>
        `;
const fGrid = document.getElementById('focus-cards-grid');
NATIONAL_FOCUS_DEF.forEach(f => {
const isAct = activeFoc && activeFoc.id === f.id;
const cost = (!isAct && activeFoc) ? 3 : 0;
const canPick = !isAct && (cost === 0 || state.stats.bud >= cost);
const card = document.createElement('div');
card.className = `focus-card ${isAct ? 'active' : ''}`;
card.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
<strong style="font-size:13.5px;color:#fff">${f.icon} ${escapeHTML(f.name)}</strong>
<span class="corp-tag">${escapeHTML(f.tag)}</span>
</div>
<p style="font-size:12px;color:#cbd5e1;margin:0;line-height:1.42">${escapeHTML(f.desc)}</p>
            ${isAct ? `<div class="gauge-track" style="height:5px"><div class="gauge-fill" style="width:${Math.round(((12 - state.nationalFocus.monthsLeft) / 12) * 100)}%;background:linear-gradient(90deg,#0A84FF,#64D2FF)"></div></div>` : ''}
<button type="button" class="btn-hud ${isAct ? '' : canPick ? 'primary' : ''}" style="width:100%;margin-top:auto" ${!canPick ? 'disabled' : ''}>
              ${isAct ? `✓ En cours (${state.nationalFocus.monthsLeft} mois restants)` : cost > 0 ? `Changer de cap (-${cost} % Bud)` : 'Activer ce Cap (Gratuit)'}
</button>
          `;
card.querySelector('button').onclick = () => selectNationalFocus(f.id);
fGrid.appendChild(card);
});
const mGrid = document.getElementById('missions-cards-grid');
missions.forEach(m => {
const prog = evaluateMissionProgress(m);
const card = document.createElement('div');
card.className = `mission-card ${prog.done ? 'ready' : ''}`;
card.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px">
<strong style="font-size:13.5px;color:#fff">${m.icon} ${escapeHTML(m.title)}</strong>
<span class="corp-tag ${prog.done ? 'giant' : ''}">${prog.done ? '✓ Prêt' : `${prog.pct}%`}</span>
</div>
<p style="font-size:11.5px;color:var(--text-muted);margin:0;line-height:1.4">${escapeHTML(m.desc)}</p>
<div>
<div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1;margin-bottom:3px">
<span>Progression</span>
<strong class="tabular">${escapeHTML(prog.label)}</strong>
</div>
<div class="gauge-track" style="height:5px"><div class="gauge-fill" style="width:${prog.pct}%;background:${prog.done ? '#30D158' : 'linear-gradient(90deg,#0A84FF,#64D2FF)'}"></div></div>
</div>
<div class="mission-reward-row">🎁 Récompense : ${escapeHTML(m.rewardText)}</div>
<button type="button" class="btn-hud ${prog.done ? 'primary' : ''}" style="width:100%;margin-top:auto" ${!prog.done ? 'disabled' : ''}>
              ${prog.done ? '🏆 Réclamer la Récompense' : 'En cours…'}
</button>
          `;
card.querySelector('button').onclick = () => claimStrategicMission(m.id);
mGrid.appendChild(card);
});
}
let _powerCacheVersion = 0;
let _powerAggKey = '';
let _powerAgg = null;
let _sortedRankingKey = '';
let _sortedRankingCache = null;
let _researchTechMapCache = null;
let _spaceMilestoneMapCache = null;
function invalidatePowerCache() {
_powerCacheVersion++;
}
function getResearchTechById(id) {
if (!_researchTechMapCache && typeof RESEARCH_TECHS_DEF !== 'undefined') {
_researchTechMapCache = Object.create(null);
for (let i = 0; i < RESEARCH_TECHS_DEF.length; i++) {
_researchTechMapCache[RESEARCH_TECHS_DEF[i].id] = RESEARCH_TECHS_DEF[i];
}
}
return _researchTechMapCache ? _researchTechMapCache[id] : null;
}
function getSpaceMilestoneById(id) {
if (!_spaceMilestoneMapCache && typeof SPACE_MILESTONES_DEF !== 'undefined') {
_spaceMilestoneMapCache = Object.create(null);
for (let i = 0; i < SPACE_MILESTONES_DEF.length; i++) {
_spaceMilestoneMapCache[SPACE_MILESTONES_DEF[i].id] = SPACE_MILESTONES_DEF[i];
}
}
return _spaceMilestoneMapCache ? _spaceMilestoneMapCache[id] : null;
}
function getPowerCacheSignature() {
const st = state.stats || {};
const tr = state.trophies || {};
const warsLen = Array.isArray(state.wars) ? state.wars.length : 0;
const blocsLen = Array.isArray(state.blocs) ? state.blocs.length : 0;
const diploTick = (tr.alliancesFormed || 0) + (tr.tradePacts || 0) * 3 + (tr.vassalsCreated || 0) * 7 + (tr.totalAnnexations || 0) * 11;
const ds = state.defconSystem;
const noNukesFlag = state.campaignRules?.noNukes ? 1 : 0;
let aiNukeSig = 0;
if (!noNukesFlag && ds && ds.armsRace && ds.armsRace.aiArsenals) {
for (const aid in ds.armsRace.aiArsenals) {
const ae = ds.armsRace.aiArsenals[aid];
if (ae) aiNukeSig += (ae.stage || 0) * 100 + (ae.warheads || 0) * 7 + (ae.triadTier || 0) * 3 + (ae.hypersonic ? 1 : 0);
}
}
const pTriadSig = ds && ds.triad
? ((ds.triad.landSilos || 0) + (ds.triad.ssbnSubs || 0) * 10 + (ds.triad.airBombers || 0) * 100 + (ds.triad.hypersonicGlide ? 1000 : 0))
: 0;
return `${_powerCacheVersion}|${state.started ? 1 : 0}|${state.playerId || ''}|${warsLen}|${blocsLen}|${diploTick}|` +
`${Math.round(st.pib || 0)}|${Math.round(st.arm || 0)}|${Math.round(st.pop || 0)}|${Math.round(st.bud || 0)}|` +
`${state.regime || ''}|${state.federation ? state.federation.members.length : 0}|${state.formedNation ? state.formedNation.id : ''}|` +
`${(state.completedProjects || []).length}|${(state.research?.completed || []).length}|${(state.spaceProgram?.completedStages || []).length}|` +
`${Math.round(state.softPower || 40)}|${state.sovereignFundLevel || 0}|${state.debt ? Math.round(state.debt.ratioPct) : 0}|` +
`${state.corporate ? Math.round(state.corporate.points || 0) : 0}|${state.civilWar?.active ? 1 : 0}|` +
`${state.military?.corps?.length || 0}|${noNukesFlag}|${ds?.programStage || 0}|${ds?.warheads || 0}|${pTriadSig}|${aiNukeSig}`;
}
let _countryStaticPowerList = null;
let _countryStaticPowerById = null;
function ensureCountryStaticPowerCache() {
if (_countryStaticPowerList) return _countryStaticPowerList;
const list = new Array(COUNTRIES_DEF.length);
const byId = Object.create(null);
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
const id = def.id;
const baseArea = getCountryBaseAreaKm2(id);
const baseStat = getNationBaseStature(id, def);
const baseStats = def.baseStats || { pop: 50, pib: 50, pouv: 50, bud: 50, arm: 40 };
const item = {
id,
def,
baseArea,
baseStat,
sqrtBaseStat: Math.sqrt(baseStat),
sizeScale: Math.min(1.0, 0.16 + baseStat / 260),
areaScale: Math.min(1.0, 0.18 + baseStat / 220),
tradeUnitPts: Math.min(15, 3 + Math.sqrt(baseStat) * 0.36),
allyWeight: Math.round(8 + Math.sqrt(baseStat) * 0.72),
allyCapMult: Math.min(1.0, 0.38 + baseStat / 180),
nukeBase: NUCLEAR_DETERRENCE_BASE[id] || 0,
metropoleId: def.metropoleId || null,
baseEco: baseStats.pib,
baseArm: baseStats.arm,
basePop: baseStats.pop,
baseBud: baseStats.bud
};
list[i] = item;
byId[id] = item;
}
_countryStaticPowerList = list;
_countryStaticPowerById = byId;
return list;
}
function getWorldPowerAggregates() {
const sig = getPowerCacheSignature();
if (_powerAgg && _powerAggKey === sig) return _powerAgg;
_powerAggKey = sig;
const staticList = ensureCountryStaticPowerCache();
const staticById = _countryStaticPowerById;
const annexPts = Object.create(null);
const vassalPts = Object.create(null);
const areaKm2 = Object.create(null);
const rawAreaKm2 = Object.create(null);
const ownedCnt = Object.create(null);
const sovereignOwnedCnt = Object.create(null);
const tradeCnt = Object.create(null);
const allyPts = Object.create(null);
const allyNum = Object.create(null);
const blocMap = Object.create(null);
if (Array.isArray(state.blocs)) {
for (let bi = 0; bi < state.blocs.length; bi++) {
const b = state.blocs[bi];
if (!b || !Array.isArray(b.members)) continue;
for (let mi = 0; mi < b.members.length; mi++) {
blocMap[b.members[mi]] = b;
}
}
}
const nations = state.nations || {};
const pid = state.playerId;
const pidAllyWeight = pid && staticById[pid] ? staticById[pid].allyWeight : Math.round(8 + Math.sqrt(getNationBaseStature(pid)) * 0.72);
for (let i = 0; i < staticList.length; i++) {
const meta = staticList[i];
const id = meta.id;
const o = nations[id];
const baseArea = meta.baseArea;
const baseStat = meta.baseStat;
if (!o) {
areaKm2[id] = baseArea;
rawAreaKm2[id] = baseArea;
ownedCnt[id] = 1;
sovereignOwnedCnt[id] = 1;
continue;
}
if (o.annexedBy) {
const ownerId = o.annexedBy;
annexPts[ownerId] = (annexPts[ownerId] || 0) + Math.max(12, Math.round(16 + baseStat * 0.52));
areaKm2[ownerId] = (areaKm2[ownerId] || 0) + baseArea;
rawAreaKm2[ownerId] = (rawAreaKm2[ownerId] || 0) + baseArea;
ownedCnt[ownerId] = (ownedCnt[ownerId] || 0) + 1;
sovereignOwnedCnt[ownerId] = (sovereignOwnedCnt[ownerId] || 0) + 1;
continue;
}
if (o.partition && Array.isArray(o.partition.owners)) {
const owners = o.partition.owners;
for (let oi = 0; oi < owners.length; oi++) {
const oid = owners[oi];
const share = (o.partition.shares && o.partition.shares[oid]) || 0.5;
annexPts[oid] = (annexPts[oid] || 0) + Math.round((14 + baseStat * 0.48) * share);
areaKm2[oid] = (areaKm2[oid] || 0) + baseArea * share;
rawAreaKm2[oid] = (rawAreaKm2[oid] || 0) + baseArea * share;
ownedCnt[oid] = (ownedCnt[oid] || 0) + share;
sovereignOwnedCnt[oid] = (sovereignOwnedCnt[oid] || 0) + share;
}
continue;
}
areaKm2[id] = (areaKm2[id] || 0) + baseArea;
rawAreaKm2[id] = (rawAreaKm2[id] || 0) + baseArea;
ownedCnt[id] = (ownedCnt[id] || 0) + 1;
if (!o.vassalOf) {
sovereignOwnedCnt[id] = (sovereignOwnedCnt[id] || 0) + 1;
} else {
const lordId = o.vassalOf;
const isNativeDep = Boolean(meta.metropoleId && meta.metropoleId === lordId);
vassalPts[lordId] = (vassalPts[lordId] || 0) + (isNativeDep ? Math.max(2, Math.round(2 + baseStat * 0.10)) : Math.max(8, Math.round(9 + baseStat * 0.24)));
areaKm2[lordId] = (areaKm2[lordId] || 0) + baseArea * (isNativeDep ? 0.35 : 0.55);
rawAreaKm2[lordId] = (rawAreaKm2[lordId] || 0) + baseArea * 0.55;
ownedCnt[lordId] = (ownedCnt[lordId] || 0) + (isNativeDep ? 0.12 : 0.8);
if (!isNativeDep) {
sovereignOwnedCnt[lordId] = (sovereignOwnedCnt[lordId] || 0) + 0.8;
}
}
if (o.tradeWithPlayer && pid && id !== pid) {
tradeCnt[pid] = (tradeCnt[pid] || 0) + 1;
tradeCnt[id] = (tradeCnt[id] || 0) + 1;
}
if (o.allyWithPlayer && pid && id !== pid) {
const cP = allyNum[pid] || 0;
if (cP < 14) {
allyNum[pid] = cP + 1;
allyPts[pid] = (allyPts[pid] || 0) + meta.allyWeight;
}
const cO = allyNum[id] || 0;
if (cO < 14) {
allyNum[id] = cO + 1;
allyPts[id] = (allyPts[id] || 0) + pidAllyWeight;
}
}
if (Array.isArray(o.aiTradePacts)) {
let tc = tradeCnt[id] || 0;
for (let ti = 0; ti < o.aiTradePacts.length; ti++) {
const pN = nations[o.aiTradePacts[ti]];
if (pN && !isNationConquered(pN)) tc++;
}
tradeCnt[id] = tc;
}
if (Array.isArray(o.aiAllies)) {
let ac = allyNum[id] || 0;
let ap = allyPts[id] || 0;
for (let ai = 0; ai < o.aiAllies.length && ac < 14; ai++) {
const aid = o.aiAllies[ai];
const aN = nations[aid];
if (aN && !isNationConquered(aN)) {
ac++;
const aMeta = staticById[aid];
ap += aMeta ? aMeta.allyWeight : Math.round(8 + Math.sqrt(getNationBaseStature(aid)) * 0.72);
}
}
allyNum[id] = ac;
allyPts[id] = ap;
}
}
_powerAgg = {
sig, annexPts, vassalPts, areaKm2, rawAreaKm2, ownedCnt, sovereignOwnedCnt, tradeCnt, allyPts, blocMap,
activeContCount: state.started ? getActiveContinents().length : 0,
breakdowns: Object.create(null)
};
return _powerAgg;
}
function computePowerBreakdown(nationId, aggOverride = null) {
const agg = aggOverride || getWorldPowerAggregates();
const cached = agg.breakdowns[nationId];
if (cached) return cached;
const meta = _countryStaticPowerById ? _countryStaticPowerById[nationId] : null;
const def = meta ? meta.def : COUNTRIES_MAP[nationId];
const n = state.nations && state.nations[nationId];
if (!def) return { total: 10, ecoPts: 5, milPts: 3, nukePts: 0, warheadsReal: 0, terrPts: 1, diploPts: 1, stabPts: 0, sovMult: 1, isNuclear: false };
if (n && isNationConquered(n)) {
const zero = { total: 0, ecoPts: 0, milPts: 0, nukePts: 0, warheadsReal: 0, terrPts: 0, diploPts: 0, stabPts: 0, sovMult: 0, isNuclear: false };
agg.breakdowns[nationId] = zero;
return zero;
}
const isPlayer = Boolean(state.started && nationId === state.playerId);
const baseStature = meta ? meta.baseStat : getNationBaseStature(nationId, def);
const eco = isPlayer ? (state.stats?.pib ?? (meta ? meta.baseEco : 50)) : (n ? n.economy : (meta ? meta.baseEco : 50));
const arm = isPlayer ? (state.stats?.arm ?? (meta ? meta.baseArm : 40)) : (n ? n.army : (meta ? meta.baseArm : 40));
const stab = isPlayer ? (state.stats?.pop ?? (meta ? meta.basePop : 50)) : (n ? n.stability : (meta ? meta.basePop : 50));
const bud = isPlayer ? (state.stats?.bud ?? (meta ? meta.baseBud : 50)) : (n ? (n.budget ?? 55) : (meta ? meta.baseBud : 50));
const sizeScale = meta ? meta.sizeScale : Math.min(1.0, 0.16 + baseStature / 260);
const tradeCount = agg.tradeCnt[nationId] || 0;
const allyPtsRaw = agg.allyPts[nationId] || 0;
const annexStaturePts = agg.annexPts[nationId] || 0;
const vassalStaturePts = agg.vassalPts[nationId] || 0;
const ecoMult = 0.48 + ((eco * 0.72 + bud * 0.28) / 100) * 0.88;
const tradePts = Math.min(8, tradeCount) * (meta ? meta.tradeUnitPts : Math.min(15, 3 + Math.sqrt(baseStature) * 0.36));
let ecoPts = baseStature * 0.56 * ecoMult + (eco * 0.35 + bud * 0.15) * sizeScale + tradePts;
const milMult = 0.44 + (arm / 100) * 0.94;
const nukeProf = typeof getNationNuclearPowerProfile === 'function'
? getNationNuclearPowerProfile(nationId)
: { isNuclear: Boolean(NUCLEAR_DETERRENCE_BASE[nationId]), warheadsReal: (typeof REAL_WORLD_NUCLEAR_WARHEADS_2026 !== 'undefined' ? (REAL_WORLD_NUCLEAR_WARHEADS_2026[nationId] || 0) : 0), nukePts: NUCLEAR_DETERRENCE_BASE[nationId] || 0 };
const nukePts = nukeProf.nukePts || 0;
const warheadsReal = nukeProf.warheadsReal || 0;
const isNuclear = Boolean(nukeProf.isNuclear);
let milPts = baseStature * 0.44 * milMult + (arm * 0.38) * sizeScale;
const totalAreaKm2 = agg.areaKm2[nationId] || (meta ? meta.baseArea : getCountryBaseAreaKm2(nationId));
const areaScale = meta ? meta.areaScale : Math.min(1.0, 0.18 + baseStature / 220);
const areaBasePts = Math.pow(Math.log10(Math.max(10, totalAreaKm2)), 1.35) * 4.2 * areaScale;
let terrPts = areaBasePts + annexStaturePts + vassalStaturePts;
const bloc = agg.blocMap[nationId] || null;
const blocPts = bloc ? (bloc.leader === nationId ? 38 : 18) : 0;
const allyCap = Math.min(240, allyPtsRaw) * (meta ? meta.allyCapMult : Math.min(1.0, 0.38 + baseStature / 180));
const stabPts = baseStature * 0.09 * ((stab - 50) / 50) + (stab * 0.12) * sizeScale;
let diploPts = allyCap + blocPts;
if (isPlayer) {
const corpsBonus = (state.military?.corps?.length || 0) * 18;
const docBonus = state.military?.doctrine ? 16 : 0;
milPts += corpsBonus + docBonus;
const projBonus = (state.completedProjects || []).length * 36;
const rndBonus = (state.research?.completed || []).reduce((acc, tid) => {
const td = getResearchTechById(tid);
return acc + (td ? Math.round(td.score * 0.8) : 28);
}, 0);
const spaceBonus = (state.spaceProgram?.completedStages || []).reduce((acc, sid) => {
const st = getSpaceMilestoneById(sid);
return acc + (st ? Math.round(st.score * 0.85) : 0);
}, 0) + (state.spaceProgram?.worldFirstFinalWinner === state.playerId && typeof SPACE_WORLD_FIRST_FINAL_BONUS !== 'undefined' ? SPACE_WORLD_FIRST_FINAL_BONUS.scoreBonus : 0);
const corpBonus = (state.corporate && state.corporate.points && state.corporate.basePoints)
? clamp(Math.round(((state.corporate.points / state.corporate.basePoints) - 1) * 85), -40, 85)
: 0;
const lowDebtScoreBonus = state.debt ? getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive).scoreBonus : 0;
const debtMalus = (state.debt && state.debt.ratioPct > 135)
? -Math.min(75, Math.round((state.debt.ratioPct - 135) * 0.6))
: lowDebtScoreBonus;
const fundBonus = (state.sovereignFundLevel || 0) * 18;
ecoPts += projBonus + Math.round(rndBonus * 0.55) + corpBonus + debtMalus + fundBonus;
milPts += Math.round(rndBonus * 0.45) + Math.round(spaceBonus * 0.5);
const fedBonus = state.federation ? (240 + Math.max(0, state.federation.members.length - 3) * 48) : 0;
const formBonus = state.formedNation?.perks?.score ? Math.round(state.formedNation.perks.score * 0.85) : 0;
const contBonus = agg.activeContCount * 65;
const softBonus = Math.max(0, Math.round(((state.softPower || 40) - 40) * 1.25));
diploPts += fedBonus + formBonus + contBonus + softBonus + Math.round(spaceBonus * 0.5);
}
let sovMult = 1.0;
const isDependency = Boolean(def.metropoleId && !(isPlayer && state.autonomyMetropole === null));
if (isDependency && !(n && n.independentFromMetropole)) sovMult *= 0.72;
if (n && n.vassalOf) sovMult *= 0.76;
if ((isPlayer && state.civilWar && state.civilWar.active) || (n && n.civilWar && n.civilWar.active)) {
sovMult *= 0.88;
}
const total = Math.max(5, Math.round((ecoPts + milPts + nukePts + terrPts + diploPts + stabPts) * sovMult));
const res = {
total,
ecoPts: Math.round(ecoPts * sovMult),
milPts: Math.round(milPts * sovMult),
nukePts: Math.round(nukePts * sovMult),
warheadsReal,
terrPts: Math.round(terrPts * sovMult),
diploPts: Math.round((diploPts + stabPts) * sovMult),
stabPts: Math.round(stabPts * sovMult),
sovMult,
isNuclear
};
agg.breakdowns[nationId] = res;
return res;
}
function getPowerScore(nationId) {
return computePowerBreakdown(nationId).total;
}
function getSortedRanking() {
const agg = getWorldPowerAggregates();
if (_sortedRankingCache && _sortedRankingKey === agg.sig) {
return _sortedRankingCache;
}
const list = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
const n = state.nations[d.id];
if (n && n.annexedBy) continue;
const bd = computePowerBreakdown(d.id, agg);
list.push({
id: d.id,
name: getNationDisplayName(d.id),
score: bd.total,
breakdown: bd,
areaKm2: agg.areaKm2[d.id] || getCountryBaseAreaKm2(d.id),
nation: n,
owned: Math.round((agg.ownedCnt[d.id] || 1) * 10) / 10
});
}
list.sort((a, b) => b.score - a.score);
_sortedRankingKey = agg.sig;
_sortedRankingCache = list;
return list;
}
function notifyLocalSavesBridge() {
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyLocalSavesChanged === 'function') {
__BRIDGE__.notifyLocalSavesChanged();
}
if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
try { window.dispatchEvent(new CustomEvent('hegemonie:saves-updated')); } catch (_) {}
}
}
let _cachedSaveSlots = null;
let _cachedAutoSaveSlot = undefined;
function invalidateSaveSlotCache() {
_cachedSaveSlots = null;
_cachedAutoSaveSlot = undefined;
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
window.addEventListener('storage', (ev) => {
if (!ev || !ev.key || ev.key === SAVE_STORAGE_KEY || ev.key === AUTOSAVE_STORAGE_KEY) {
invalidateSaveSlotCache();
}
});
}
function readSaveSlots() {
if (_cachedSaveSlots) return [_cachedSaveSlots[0], _cachedSaveSlots[1], _cachedSaveSlots[2]];
try {
const raw = localStorage.getItem(SAVE_STORAGE_KEY);
const parsed = raw ? (typeof safeJsonParse === 'function' ? safeJsonParse(raw) : JSON.parse(raw)) : [null, null, null];
const normalized = [0, 1, 2].map(i => (Array.isArray(parsed) && parsed[i]) ? parsed[i] : null);
_cachedSaveSlots = normalized;
return [normalized[0], normalized[1], normalized[2]];
} catch {
return [null, null, null];
}
}
function writeSaveSlots(slots) {
const normalized = [0, 1, 2].map(i => (Array.isArray(slots) && slots[i]) ? slots[i] : null);
_cachedSaveSlots = normalized;
try {
localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(normalized));
} catch {
_cachedSaveSlots = null;
setTicker('ERREUR : Impossible d’écrire la sauvegarde dans le navigateur.');
}
refreshMainMenuUI();
notifyLocalSavesBridge();
}
function readAutoSaveSlot() {
if (_cachedAutoSaveSlot !== undefined) return _cachedAutoSaveSlot;
try {
const raw = localStorage.getItem(AUTOSAVE_STORAGE_KEY);
const parsed = raw ? (typeof safeJsonParse === 'function' ? safeJsonParse(raw) : JSON.parse(raw)) : null;
_cachedAutoSaveSlot = parsed;
return parsed;
} catch {
return null;
}
}
function writeAutoSaveSlot(entry) {
_cachedAutoSaveSlot = entry || null;
try {
if (entry) localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(entry));
else localStorage.removeItem(AUTOSAVE_STORAGE_KEY);
} catch (_) {
_cachedAutoSaveSlot = undefined;
}
refreshMainMenuUI();
notifyLocalSavesBridge();
}
function signAndPersistSlotSha256(slotIdx, snapshot) {
if (!snapshot || !snapshot.payload || typeof AntiCheat === 'undefined' || typeof AntiCheat.signPayloadSha256 !== 'function') return;
const targetTs = snapshot.updatedAtMs;
AntiCheat.signPayloadSha256(snapshot.payload).then(sha => {
if (!sha) return;
const latest = readSaveSlots();
if (!latest[slotIdx]) return;
if (targetTs !== undefined && latest[slotIdx].updatedAtMs !== targetTs) return;
if (latest[slotIdx].sigSha256 === sha) return;
latest[slotIdx].sigSha256 = sha;
writeSaveSlots(latest);
}).catch(() => {});
}
function signAndPersistAutoSaveSha256(snapshot) {
if (!snapshot || !snapshot.payload || typeof AntiCheat === 'undefined' || typeof AntiCheat.signPayloadSha256 !== 'function') return;
const targetTs = snapshot.updatedAtMs;
AntiCheat.signPayloadSha256(snapshot.payload).then(sha => {
if (!sha) return;
const latest = readAutoSaveSlot();
if (!latest) return;
if (targetTs !== undefined && latest.updatedAtMs !== targetTs) return;
if (latest.sigSha256 === sha) return;
latest.sigSha256 = sha;
writeAutoSaveSlot(latest);
}).catch(() => {});
}
function renewSaveEntryToV8(rawEntry) {
if (!rawEntry || typeof rawEntry !== 'object' || !rawEntry.payload || typeof rawEntry.payload !== 'object') {
return { entry: rawEntry, renewed: false };
}
const check = AntiCheat.validateSaveEntry(rawEntry);
if (!check.valid || check.tampered || rawEntry.payload.integrityCompromised) {
return { entry: rawEntry, renewed: false };
}
const curVer = Number(rawEntry.version || rawEntry.meta?.version || 1);
const pOrig = rawEntry.payload;
const hasBadCardIdx = Boolean(pOrig.currentCardIdx && typeof pOrig.currentCardIdx === 'object' && (
!Number.isInteger(Number(pOrig.currentCardIdx.idx))
|| Number(pOrig.currentCardIdx.idx) < 0
|| Number(pOrig.currentCardIdx.idx) >= (pOrig.currentCardIdx.isUrgent ? URGENT_DISPATCHES.length : DECISION_CARDS.length)
));
const hasLegacyCorpTransform = Boolean(pOrig.corporate && Array.isArray(pOrig.corporate.companies) && pOrig.corporate.companies.some(c =>
c && (Object.prototype.hasOwnProperty.call(c, 'ideologyTransform')
|| ((c.name === 'LVMH' || c.name === 'Inditex') && c.sectorKey === 'industry')
|| (/mistral|orange/i.test(c.name || '') && c.rival && (c.rival.nationId === 'RU' || /shopify|yandex/i.test(c.rival.name || ''))))
));
const missingPacts = !pOrig.continentPacts || ['EU', 'NA', 'SA', 'AF', 'AS', 'OC'].some(k => typeof pOrig.continentPacts[k] !== 'boolean');
const missingSharedLoyalty = typeof pOrig.armyLoyalty !== 'number' || !Number.isFinite(pOrig.armyLoyalty);
const hasSelfRel = Boolean(pOrig.nations && pOrig.playerId && pOrig.nations[pOrig.playerId] && Object.prototype.hasOwnProperty.call(pOrig.nations[pOrig.playerId], 'relWithPlayer'));
const needsSealUpgrade = Boolean(check.legacySeal) || (!rawEntry.integritySeal && typeof AntiCheat.signPayloadExtendedSync === 'function');
const needsRenew = curVer < 8 || hasBadCardIdx || hasLegacyCorpTransform || missingPacts || missingSharedLoyalty || hasSelfRel || needsSealUpgrade || Boolean(pOrig.defconSystem && Object.prototype.hasOwnProperty.call(pOrig.defconSystem, '_uiTab'));
if (!needsRenew) {
return { entry: rawEntry, renewed: false };
}
const out = fastClone(rawEntry);
const p = out.payload;
const pid = p.playerId || 'FR';
const unifiedRegime = p.regime || p.orientation || 'centre';
p.regime = unifiedRegime;
p.orientation = unifiedRegime;
p.continentPacts = { EU: false, NA: false, SA: false, AF: false, AS: false, OC: false, ...(p.continentPacts || {}) };
const loyalty = clamp(Math.round(
typeof p.armyLoyalty === 'number' && Number.isFinite(p.armyLoyalty)
? p.armyLoyalty
: (typeof p.civilWar?.armyLoyalty === 'number' && Number.isFinite(p.civilWar.armyLoyalty)
? p.civilWar.armyLoyalty
: (typeof p.revolution?.armyLoyalty === 'number' && Number.isFinite(p.revolution.armyLoyalty)
? p.revolution.armyLoyalty
: Math.round(35 + (p.stats?.arm || 50) * 0.45 + (p.stats?.pop || 40) * 0.25)))
), 15, 95);
p.armyLoyalty = loyalty;
if (p.revolution && typeof p.revolution === 'object') p.revolution.armyLoyalty = loyalty;
if (p.civilWar && typeof p.civilWar === 'object') p.civilWar.armyLoyalty = loyalty;
if (p.nations && p.nations[pid] && typeof p.nations[pid] === 'object') {
if (p.stats) {
p.nations[pid].economy = Math.round(p.stats.pib ?? p.nations[pid].economy ?? 50);
p.nations[pid].budget = Math.round(p.stats.bud ?? p.nations[pid].budget ?? 50);
p.nations[pid].army = Math.round(p.stats.arm ?? p.nations[pid].army ?? 50);
p.nations[pid].stability = Math.round(p.stats.pop ?? p.nations[pid].stability ?? 50);
}
delete p.nations[pid].relWithPlayer;
}
if (p.nations && p.superpowers && typeof p.superpowers === 'object') {
['US', 'RU', 'CN'].forEach(sp => {
if (sp !== pid && p.nations[sp] && typeof p.nations[sp].relWithPlayer === 'number') {
p.superpowers[sp] = Math.round(p.nations[sp].relWithPlayer);
}
});
}
if (p.defconSystem && typeof p.defconSystem === 'object') {
delete p.defconSystem._uiTab;
}
if (hasBadCardIdx) {
p.currentCardIdx = null;
}
if (p.corporate && Array.isArray(p.corporate.companies)) {
p.corporate.companies.forEach(c => {
if (!c || typeof c !== 'object') return;
if ((c.name === 'LVMH' || c.name === 'Inditex') && c.sectorKey === 'industry') {
c.sectorKey = 'luxury';
if (c.rival && (c.rival.nationId === 'SA' || /SABIC/i.test(c.rival.name || ''))) {
c.rival = pickForeignRivalForCompany(c, pid);
}
}
if (c.sectorKey === 'tech' && /mistral|orange/i.test(c.name || '') && c.rival && (c.rival.nationId === 'RU' || /yandex|shopify/i.test(c.rival.name || ''))) {
c.rival = pickForeignRivalForCompany(c, pid);
}
delete c.ideologyTransform;
});
}
if (p.corporate && Array.isArray(p.corpHistory) && p.corpHistory.length >= 2) {
const lastH = Number(p.corpHistory[p.corpHistory.length - 1]);
const prevH = Number(p.corpHistory[p.corpHistory.length - 2]);
if (Number.isFinite(lastH) && lastH > 0) p.corporate.points = Math.round(lastH);
if (Number.isFinite(prevH) && prevH > 0) {
p.corporate.lastDeltaPct = Number((((p.corporate.points - prevH) / prevH) * 100).toFixed(1));
}
}
if (p.debt && Array.isArray(p.debtHistory) && p.debtHistory.length >= 2) {
const lastD = Number(p.debtHistory[p.debtHistory.length - 1]);
const prevD = Number(p.debtHistory[p.debtHistory.length - 2]);
if (Number.isFinite(lastD) && Number.isFinite(prevD)) {
p.debt.ratioPct = Number(lastD.toFixed(1));
p.debt.lastDelta = Number((lastD - prevD).toFixed(1));
}
}
out.version = 8;
out.checksum = AntiCheat.signPayloadSync(out.payload);
if (typeof AntiCheat.signPayloadExtendedSync === 'function') {
out.integritySeal = AntiCheat.signPayloadExtendedSync(out.payload);
}
delete out.sigSha256;
return { entry: out, renewed: true };
}
function autoRenewAllLocalSaves() {
let renewedCount = 0;
try {
const slots = readSaveSlots();
let slotsChanged = false;
const slotsNeedingSha = [];
const nextSlots = slots.map((s, idx) => {
if (!s) return null;
const res = renewSaveEntryToV8(s);
if (res.renewed) {
renewedCount++;
slotsChanged = true;
}
const finalEntry = res.entry;
if (finalEntry && finalEntry.payload && !finalEntry.payload.integrityCompromised && !finalEntry.sigSha256) {
const check = AntiCheat.validateSaveEntry(finalEntry);
if (check.valid && !check.tampered) {
slotsNeedingSha.push({ idx, entry: finalEntry });
}
}
return finalEntry;
});
if (slotsChanged) {
writeSaveSlots(nextSlots);
}
for (let i = 0; i < slotsNeedingSha.length; i++) {
signAndPersistSlotSha256(slotsNeedingSha[i].idx, slotsNeedingSha[i].entry);
}
const autoEntry = readAutoSaveSlot();
if (autoEntry) {
const resAuto = renewSaveEntryToV8(autoEntry);
if (resAuto.renewed) {
renewedCount++;
writeAutoSaveSlot(resAuto.entry);
}
const finalAuto = resAuto.entry;
if (finalAuto && finalAuto.payload && !finalAuto.payload.integrityCompromised && !finalAuto.sigSha256) {
const checkAuto = AntiCheat.validateSaveEntry(finalAuto);
if (checkAuto.valid && !checkAuto.tampered) {
signAndPersistAutoSaveSha256(finalAuto);
}
}
}
if (renewedCount > 0) {
refreshMainMenuUI();
notifyLocalSavesBridge();
}
} catch (_) {}
return renewedCount;
}
function serializeCleanDefconSystem(ds) {
if (!ds || typeof ds !== 'object') return null;
const out = fastClone(ds);
delete out._uiTab;
return out;
}
function serializeCleanCorporateState(corp) {
if (!corp || typeof corp !== 'object') return null;
const out = fastClone(corp);
if (Array.isArray(out.companies)) {
for (let i = 0; i < out.companies.length; i++) {
if (out.companies[i] && typeof out.companies[i] === 'object') {
delete out.companies[i].ideologyTransform;
}
}
}
return out;
}
function buildCurrentSaveSnapshot(isAuto = false) {
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
const def = getCountryDef(state.playerId);
const sharedLoyalty = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : (state.armyLoyalty ?? 76);
const fullContinentPacts = { EU: false, NA: false, SA: false, AF: false, AS: false, OC: false, ...(state.continentPacts || {}) };
const snapshot = {
version: 8,
isAutoSave: Boolean(isAuto),
savedAt: new Date().toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }),
meta: {
playerId: state.playerId,
countryName: state.formedNation ? state.formedNation.name : (state.federation ? `${getPlayerDisplayName()} (${state.federation.name})` : getPlayerDisplayName()),
leaderTitle: getLeaderTitle(),
regimeLabel: IDEOLOGY_INFO[state.regime].label,
turn: state.turn,
dateLabel: formatDate(state.turn),
score: getPowerScore(state.playerId),
integrityCompromised: Boolean(state.integrityCompromised)
},
payload: {
started: true,
ended: false,
turn: state.turn,
playerId: state.playerId,
orientation: state.regime,
scenario: state.scenario || 'multipolar',
difficulty: state.difficulty,
campaignRules: { ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false, ...(state.campaignRules || {}) },
customNationName: state.customNationName || '',
regime: state.regime,
mapMode: state.mapMode || 'political',
mapPreset: state.mapPreset || 'world',
mapZoom: typeof state.mapZoom === 'number' && Number.isFinite(state.mapZoom) ? Math.round(state.mapZoom * 1000) / 1000 : null,
mapPan: state.mapPan && Number.isFinite(state.mapPan.x) && Number.isFinite(state.mapPan.y)
? { x: Math.round(state.mapPan.x), y: Math.round(state.mapPan.y) }
: null,
pendingDiploOffer: state.pendingDiploOffer ? fastClone(state.pendingDiploOffer) : null,
diploOfferCooldown: typeof state.diploOfferCooldown === 'number' ? state.diploOfferCooldown : 4,
stats: { ...state.stats },
statFrac: { ...(state.statFrac || { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 }) },
fiscalPolicy: state.fiscalPolicy || 'balanced',
military: state.military
? { chief: state.military.chief, corps: [...state.military.corps], doctrine: state.military.doctrine, doctrineCooldown: state.military.doctrineCooldown || 0 }
: { chief: null, corps: [], doctrine: null, doctrineCooldown: 0 },
prevStats: state.prevStats ? { ...state.prevStats } : { ...state.stats },
nukeUsed: state.nukeUsed,
inspectedId: state.inspectedId,
inspectedContinent: state.inspectedContinent,
inspectedStrait: state.inspectedStrait,
armyLoyalty: sharedLoyalty,
revolution: { ...state.revolution, armyLoyalty: sharedLoyalty },
endlessMode: Boolean(state.endlessMode),
civilWar: { ...state.civilWar, armyLoyalty: sharedLoyalty },
forcedCivilFlipUsed: state.forcedCivilFlipUsed,
parliamentMajority: state.parliamentMajority,
censureCooldown: state.censureCooldown,
activeProject: state.activeProject ? { ...state.activeProject } : null,
lastProjectYear: state.lastProjectYear,
completedProjects: [...state.completedProjects],
research: state.research
? { active: state.research.active ? { ...state.research.active } : null, completed: [...(state.research.completed || [])] }
: { active: null, completed: [] },
worldFirstTechs: state.worldFirstTechs && typeof state.worldFirstTechs === 'object' ? { ...state.worldFirstTechs } : {},
rndDiscount: state.rndDiscount ? { ...state.rndDiscount } : { pct: 0, turnsLeft: 0 },
federation: state.federation ? fastClone(state.federation) : null,
formedNation: state.formedNation ? fastClone(state.formedNation) : null,
energyCrisis: { ...state.energyCrisis },
pendingRefugeeCard: state.pendingRefugeeCard ? { ...state.pendingRefugeeCard } : null,
refugeeCooldown: state.refugeeCooldown,
defconTension: state.defconTension,
defcon: state.defcon,
lastNuclearCrisisTurn: state.lastNuclearCrisisTurn,
defconSystem: serializeCleanDefconSystem(state.defconSystem),
softPower: state.softPower,
unCooldown: state.unCooldown,
councilCooldowns: { ...(state.councilCooldowns || {}) },
portStatus: state.portStatus ? fastClone(state.portStatus) : {},
continentPacts: fullContinentPacts,
playerBlockadedTurns: state.playerBlockadedTurns,
straitBlockades: fastClone(state.straitBlockades || {}),
cyberDefense: state.cyberDefense || 1,
rndFreezeTurns: state.rndFreezeTurns || 0,
infraStatus: fastClone(state.infraStatus || {}),
operatorEspionage: fastClone(state.operatorEspionage || {}),
customInfra: fastClone(state.customInfra || []),
monetary: fastClone(state.monetary || createDefaultMonetaryState()),
activeChallenge: state.activeChallenge ? fastClone(state.activeChallenge) : null,
warsDeclared: state.warsDeclared || 0,
logisticsEvents: fastClone(state.logisticsEvents || []),
newspaper: fastClone((state.newspaper || []).slice(0, 30)),
unreadNews: state.unreadNews || 0,
superpowers: { ...state.superpowers },
spCooldowns: { ...state.spCooldowns },
worldCrises: fastClone(state.worldCrises),
worldCrisisCooldown: state.worldCrisisCooldown,
nations: serializeCompactNations(state.nations),
wars: fastClone(state.wars),
warHistory: fastClone((state.warHistory || []).slice(0, 60)),
trophies: { ...state.trophies },
prevRankMap: state.prevRankMap ? { ...state.prevRankMap } : {},
history: fastClone(state.history.slice(-360)),
macroHistory: fastClone((state.macroHistory || []).slice(-240)),
chronicle: fastClone(state.chronicle.slice(0, 120)),
autonomyMetropole: state.autonomyMetropole || null,
blocs: fastClone(state.blocs || []),
debt: fastClone(state.debt || createDefaultDebtState(state.playerId)),
corporate: serializeCleanCorporateState(state.corporate || createDefaultCorporateState(state.playerId)),
corpHistory: Array.isArray(state.corpHistory) ? state.corpHistory.slice(-120) : [],
debtHistory: Array.isArray(state.debtHistory) ? state.debtHistory.slice(-120) : [],
sovereignFundLevel: state.sovereignFundLevel || 0,
nationalFocus: state.nationalFocus ? { ...state.nationalFocus } : null,
missions: fastClone(state.missions || []),
missionsCompleted: state.missionsCompleted || 0,
campaignArc: fastClone(state.campaignArc || createDefaultCampaignArc()),
momentum: fastClone(state.momentum || createDefaultMomentumState()),
lastStandUsed: Boolean(state.lastStandUsed),
customFlagsByIdeology: fastClone(state.customFlagsByIdeology || {}),
customSoundsByIdeology: typeof IdeologyAudioManager !== 'undefined' ? IdeologyAudioManager.getCustomMetaSnapshot() : fastClone(state.customSoundsByIdeology || {}),
market: fastClone(state.market || createDefaultMarket()),
spaceProgram: fastClone(state.spaceProgram || createDefaultSpaceProgram()),
mapSnapshots: fastClone((state.mapSnapshots || []).slice(-120)),
threatLevel: Math.round((state.threatLevel || 0) * 10) / 10,
easterEggsSeen: state.easterEggsSeen ? { ...state.easterEggsSeen } : {},
ctxEventCooldowns: state.ctxEventCooldowns ? { ...state.ctxEventCooldowns } : {},
militaryStats: state.militaryStats ? { ...state.militaryStats } : { civilWarCasualties: 0 },
pantheonRecorded: Boolean(state.pantheonRecorded),
pantheonVictoryRecorded: Boolean(state.pantheonVictoryRecorded),
showEncirclementLayer: state.showEncirclementLayer !== false,
integrityCompromised: Boolean(state.integrityCompromised),
integrityReason: state.integrityReason || '',
deckIndices: [...state.deckIndices],
urgentIndices: [...state.urgentIndices],
deckLen: DECISION_CARDS.length,
urgentLen: URGENT_DISPATCHES.length,
currentCardIdx: (() => {
if (!state.currentCard || !state.currentCard.card) return null;
const isUrg = Boolean(state.currentCard.isUrgent);
const deck = isUrg ? URGENT_DISPATCHES : DECISION_CARDS;
const foundIdx = deck.indexOf(state.currentCard.card._sourceCard || state.currentCard.card);
return (Number.isInteger(foundIdx) && foundIdx >= 0 && foundIdx < deck.length)
? { isUrgent: isUrg, idx: foundIdx }
: null;
})()
}
};
snapshot.checksum = AntiCheat.signPayloadSync(snapshot.payload);
if (typeof AntiCheat.signPayloadExtendedSync === 'function') {
snapshot.integritySeal = AntiCheat.signPayloadExtendedSync(snapshot.payload);
}
snapshot.updatedAtMs = Date.now();
snapshot.source = 'local';
return snapshot;
}
function setActiveSessionFlag(isActive) {
try {
if (isActive) localStorage.setItem(ACTIVE_SESSION_KEY, '1');
else localStorage.removeItem(ACTIVE_SESSION_KEY);
} catch (_) {}
}
function hasActiveSessionToResume() {
try {
if (localStorage.getItem(ACTIVE_SESSION_KEY) !== '1') return false;
const entry = readAutoSaveSlot();
return Boolean(entry && entry.payload && entry.payload.started && !entry.payload.ended);
} catch (_) {
return false;
}
}
function tryAutoResumeActiveSession() {
if (!hasActiveSessionToResume()) return false;
const entry = readAutoSaveSlot();
if (!entry || !entry.payload) {
setActiveSessionFlag(false);
return false;
}
try {
const ok = loadSaveEntryDirect(entry, { silentAutoResume: true });
if (!ok) setActiveSessionFlag(false);
return Boolean(ok);
} catch (_) {
setActiveSessionFlag(false);
return false;
}
}
let _pendingAutoSave = null;
let _pendingAutoSaveTimer = null;
function flushPendingAutoSave(force = false) {
if (_pendingAutoSaveTimer !== null) {
if (typeof cancelIdleCallback === 'function' && _pendingAutoSave && _pendingAutoSave.isIdle) {
try { cancelIdleCallback(_pendingAutoSaveTimer); } catch (_) {}
} else {
clearTimeout(_pendingAutoSaveTimer);
}
_pendingAutoSaveTimer = null;
}
const job = _pendingAutoSave;
_pendingAutoSave = null;
if (!state.started || state.ended) return;
if (!job && !force) return;
try {
const snapshot = buildCurrentSaveSnapshot(true);
try {
localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(snapshot));
_cachedAutoSaveSlot = snapshot;
} catch (quotaErr) {
if (snapshot && snapshot.payload) {
snapshot.payload.mapSnapshots = Array.isArray(snapshot.payload.mapSnapshots) ? snapshot.payload.mapSnapshots.slice(-24) : [];
snapshot.payload.newspaper = Array.isArray(snapshot.payload.newspaper) ? snapshot.payload.newspaper.slice(0, 10) : [];
snapshot.payload.chronicle = Array.isArray(snapshot.payload.chronicle) ? snapshot.payload.chronicle.slice(0, 40) : [];
if (typeof AntiCheat !== 'undefined' && typeof AntiCheat.signPayloadSync === 'function') {
snapshot.checksum = AntiCheat.signPayloadSync(snapshot.payload);
if (typeof AntiCheat.signPayloadExtendedSync === 'function') {
snapshot.integritySeal = AntiCheat.signPayloadExtendedSync(snapshot.payload);
}
}
}
localStorage.setItem(AUTOSAVE_STORAGE_KEY, JSON.stringify(snapshot));
_cachedAutoSaveSlot = snapshot;
}
setActiveSessionFlag(true);
notifyLocalSavesBridge();
signAndPersistAutoSaveSha256(snapshot);
if (job && !job.silent) {
showToast(
'Sauvegarde automatique',
`${snapshot.meta.countryName} · ${snapshot.meta.dateLabel}${job.reasonLabel ? ' (' + job.reasonLabel + ')' : ''}`,
'info',
'🔄',
2400
);
}
} catch (_) {
_cachedAutoSaveSlot = undefined;
const nowTs = Date.now();
if (!window._lastAutoSaveQuotaWarnTs || (nowTs - window._lastAutoSaveQuotaWarnTs) > 60000) {
window._lastAutoSaveQuotaWarnTs = nowTs;
if (typeof showToast === 'function') {
showToast(
'Stockage local saturé',
'La sauvegarde automatique n’a pas pu s’écrire : libérez un emplacement dans Sauvegardes.',
'warn',
'💾',
5200
);
}
}
}
}
function performAutoSave(reasonLabel = '', silent = false, immediate = false) {
if (!state.started || state.ended) return;
setActiveSessionFlag(true);
_pendingAutoSave = { reasonLabel, silent, isIdle: false };
if (immediate) {
flushPendingAutoSave(true);
return;
}
if (_pendingAutoSaveTimer !== null) return;
if (typeof requestIdleCallback === 'function') {
_pendingAutoSave.isIdle = true;
_pendingAutoSaveTimer = requestIdleCallback(() => flushPendingAutoSave(), { timeout: 1500 });
} else {
_pendingAutoSaveTimer = setTimeout(() => flushPendingAutoSave(), 0);
}
}
function saveActiveSessionOnLeave() {
if (state.started && !state.ended) {
flushPendingAutoSave(true);
}
}
window.addEventListener('pagehide', saveActiveSessionOnLeave);
window.addEventListener('beforeunload', saveActiveSessionOnLeave);
document.addEventListener('freeze', saveActiveSessionOnLeave);
document.addEventListener('visibilitychange', () => {
if (document.hidden) saveActiveSessionOnLeave();
});
function loadAutoSave() {
flushPendingAutoSave();
const entry = readAutoSaveSlot();
if (!entry || !entry.payload) return;
loadSaveEntryDirect(entry);
}
function serializeCompactNations(nationsMap) {
const out = {};
for (const id in nationsMap) {
const n = nationsMap[id];
if (!n) continue;
const c = {
ideology: n.ideology,
economy: Math.round(n.economy),
budget: Math.round(n.budget ?? 50),
army: Math.round(n.army),
stability: Math.round(n.stability)
};
if (id !== state.playerId) {
c.relWithPlayer = Math.round(n.relWithPlayer ?? 50);
}
if (n.allyWithPlayer) c.allyWithPlayer = true;
if (n.tradeWithPlayer) c.tradeWithPlayer = true;
if (n.tariffTier && n.tariffTier !== 'standard') c.tariffTier = n.tariffTier;
if (n.openSkies) c.openSkies = true;
if (n.airspaceClosed) c.airspaceClosed = true;
if (n.tradeEmbargo) c.tradeEmbargo = true;
if (n.defensePactWithPlayer) c.defensePactWithPlayer = true;
if (n.researchPactWithPlayer) c.researchPactWithPlayer = true;
if (n.hostileToPlayer) c.hostileToPlayer = true;
if (n.dynasticMarriage) c.dynasticMarriage = true;
if (n.annexedBy) c.annexedBy = n.annexedBy;
if (n.vassalOf) {
c.vassalOf = n.vassalOf;
if (typeof n.vassalLoyalty === 'number') c.vassalLoyalty = Math.round(n.vassalLoyalty);
if (n.vassalPolicy && n.vassalPolicy !== 'standard') c.vassalPolicy = n.vassalPolicy;
if (n.vassalCooldown > 0) c.vassalCooldown = n.vassalCooldown;
if (n.vassalMobilized === false) c.vassalMobilized = false;
if (Array.isArray(n.independenceSupporters) && n.independenceSupporters.length) c.independenceSupporters = [...n.independenceSupporters];
if (typeof n.vassalSinceTurn === 'number') c.vassalSinceTurn = n.vassalSinceTurn;
}
if (n.rebelFromOverlord) c.rebelFromOverlord = n.rebelFromOverlord;
if (n.partition) c.partition = fastClone(n.partition);
if (n.civilWar && n.civilWar.active) c.civilWar = { ...n.civilWar };
if (n.aiAllies && n.aiAllies.length) c.aiAllies = [...n.aiAllies];
if (n.aiDefensePacts && n.aiDefensePacts.length) c.aiDefensePacts = [...n.aiDefensePacts];
if (n.aiTradePacts && n.aiTradePacts.length) c.aiTradePacts = [...n.aiTradePacts];
if (n.debtTrap > 0) c.debtTrap = n.debtTrap;
if (n.demilitarizedTurns > 0) c.demilitarizedTurns = n.demilitarizedTurns;
if (n.straitBlockadedTurns > 0) c.straitBlockadedTurns = n.straitBlockadedTurns;
if (n.tradeCooldown > 0) c.tradeCooldown = n.tradeCooldown;
if (n.contagionCooldown > 0) c.contagionCooldown = n.contagionCooldown;
if (n.spyCooldown > 0) c.spyCooldown = n.spyCooldown;
if (n.econCooldown > 0) c.econCooldown = n.econCooldown;
if (n.remoteCooldown > 0) c.remoteCooldown = n.remoteCooldown;
if (n.proxyCooldown > 0) c.proxyCooldown = n.proxyCooldown;
if (n.sanctionedTurns > 0) c.sanctionedTurns = n.sanctionedTurns;
if (n.swiftExcludedTurns > 0) c.swiftExcludedTurns = n.swiftExcludedTurns;
if (n.rndFreezeTurns > 0) c.rndFreezeTurns = n.rndFreezeTurns;
if (n.cableSabotagedTurns > 0) c.cableSabotagedTurns = n.cableSabotagedTurns;
if (n.milStats && (n.milStats.warsFought > 0 || n.milStats.milCasualties > 0 || n.milStats.civCasualties > 0 || n.milStats.civilWarCasualties > 0 || n.milStats.victories > 0 || n.milStats.defeats > 0)) {
c.milStats = { ...n.milStats };
}
out[id] = c;
}
return out;
}
function saveGameToSlot(slotIdx) {
if (!state.started || state.ended) return;
if (state.campaignRules && state.campaignRules.ironman) {
SFX.bad();
showToast('Mode Ironman actif', 'Sauvegarde manuelle verrouillée : votre partie est automatiquement enregistrée à chaque tour.', 'warn', '🛡️');
return;
}
const slots = readSaveSlots();
const snapshot = buildCurrentSaveSnapshot(false);
AntiCheat.auditRuntime('save');
snapshot.version = 8;
snapshot.payload.integrityCompromised = Boolean(state.integrityCompromised);
snapshot.payload.integrityReason = state.integrityReason || '';
snapshot.meta.integrityCompromised = Boolean(state.integrityCompromised);
snapshot.checksum = AntiCheat.signPayloadSync(snapshot.payload);
if (typeof AntiCheat.signPayloadExtendedSync === 'function') {
snapshot.integritySeal = AntiCheat.signPayloadExtendedSync(snapshot.payload);
}
snapshot.updatedAtMs = Date.now();
const allowCloud = !isEffectiveOffline() && !state.integrityCompromised && Boolean(window.CloudSavesAPI && window.CloudSavesAPI.getState().user);
snapshot.source = allowCloud ? 'cloud' : 'local';
slots[slotIdx] = snapshot;
writeSaveSlots(slots);
signAndPersistSlotSha256(slotIdx, snapshot);
if (allowCloud) {
window.CloudSavesAPI.saveCloudSlot(slotIdx, snapshot).then(() => {
if (typeof renderCloudAuthUI === 'function') renderCloudAuthUI();
if (document.getElementById('modal-saves')?.classList.contains('open')) {
renderSavesModalContent(savesModalMode);
}
}).catch(() => {});
}
SFX.good();
const cloudNote = isOfflineModeEnabled()
? ' · ✈️ Mode Hors Ligne (Local)'
: state.integrityCompromised
? ' · ⚠️ Mode Sandbox (Sync Cloud bloquée)'
: (snapshot.source === 'cloud' ? ' · ☁️ Synchronisée Google' : '');
setTicker(`SAUVEGARDE : Campagne enregistrée sur l’emplacement #${slotIdx + 1} (${getPlayerDisplayName()} · ${formatDate(state.turn)})${cloudNote}.`);
showToast(`Emplacement #${slotIdx + 1} sauvegardé`, `${getPlayerDisplayName()} · ${formatDate(state.turn)}${cloudNote}`, 'good', '💾');
}
function loadGameFromSlot(slotIdx) {
if (state.started && !state.ended && state.campaignRules && state.campaignRules.ironman) {
SFX.bad();
showToast('Mode Ironman actif', 'Impossible de recharger une ancienne sauvegarde en cours de partie Ironman. Revenez au Menu Principal pour quitter.', 'warn', '🛡️');
return;
}
const slots = readSaveSlots();
const entry = slots[slotIdx];
if (!entry || !entry.payload) return;
loadSaveEntryDirect(entry);
}
function loadSaveEntryDirect(entry, opts = {}) {
if (!entry || !entry.payload) return false;
const validation = AntiCheat.validateSaveEntry(entry);
if (!validation.valid) {
if (!opts.silentAutoResume) {
SFX.bad();
setTicker(`CHARGEMENT REFUSÉ : Sauvegarde corrompue ou invalide (${validation.reason}).`);
}
return false;
}
const p = entry.payload;
state.started = true;
state.ended = false;
state.turn = p.turn || 1;
state.playerId = p.playerId || 'FR';
const unifiedRegime = p.regime || p.orientation || 'centre';
state.regime = unifiedRegime;
state.orientation = unifiedRegime;
state.scenario = p.scenario || 'multipolar';
state.difficulty = p.difficulty || 'normal';
state.campaignRules = {
ironman: false, noNukes: false, freeDiplomacy: false, bonusTreasury: false,
...(p.campaignRules && typeof p.campaignRules === 'object' ? p.campaignRules : {})
};
state.customNationName = typeof p.customNationName === 'string' ? p.customNationName.trim().slice(0, 46) : '';
state.mapMode = ['political', 'ideology', 'diplomacy', 'blocs', 'power', 'debt', 'logistics', 'tactical'].includes(p.mapMode) ? p.mapMode : 'political';
state.pendingDiploOffer = p.pendingDiploOffer ? fastClone(p.pendingDiploOffer) : null;
state.diploOfferCooldown = typeof p.diploOfferCooldown === 'number' ? p.diploOfferCooldown : 4;
state.stats = { ...p.stats };
state.statFrac = p.statFrac ? { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0, ...p.statFrac } : { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
state.fiscalPolicy = p.fiscalPolicy || 'balanced';
state.military = p.military
? {
chief: p.military.chief || null,
corps: Array.isArray(p.military.corps) ? [...p.military.corps] : [],
doctrine: p.military.doctrine || null,
doctrineCooldown: typeof p.military.doctrineCooldown === 'number' ? p.military.doctrineCooldown : 0
}
: { chief: null, corps: [], doctrine: null, doctrineCooldown: 0 };
state.prevStats = { ...(p.prevStats || p.stats) };
state.nukeUsed = Boolean(p.nukeUsed);
state.inspectedId = p.inspectedId || null;
state.inspectedContinent = p.inspectedContinent || null;
state.inspectedStrait = p.inspectedStrait || null;
state.inspTab = 'diplo';
const migratedLoyalty = clamp(
Math.round(
typeof p.armyLoyalty === 'number' && Number.isFinite(p.armyLoyalty)
? p.armyLoyalty
: (typeof p.civilWar?.armyLoyalty === 'number' && Number.isFinite(p.civilWar.armyLoyalty)
? p.civilWar.armyLoyalty
: (typeof p.revolution?.armyLoyalty === 'number' && Number.isFinite(p.revolution.armyLoyalty)
? p.revolution.armyLoyalty
: Math.round(35 + (state.stats?.arm || 50) * 0.45 + (state.stats?.pop || 40) * 0.25)))
),
15, 95
);
state.armyLoyalty = migratedLoyalty;
state.revolution = p.revolution
? { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 0, ...p.revolution, armyLoyalty: migratedLoyalty }
: { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 0, armyLoyalty: migratedLoyalty };
state.endlessMode = Boolean(p.endlessMode);
state.civilWar = p.civilWar
? { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste', progress: 0, ...p.civilWar, armyLoyalty: migratedLoyalty }
: { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste', progress: 0, armyLoyalty: migratedLoyalty };
state.forcedCivilFlipUsed = Boolean(p.forcedCivilFlipUsed);
state.parliamentMajority = typeof p.parliamentMajority === 'number' ? p.parliamentMajority : 56;
state.censureCooldown = typeof p.censureCooldown === 'number' ? p.censureCooldown : 0;
state.activeProject = p.activeProject ? { ...p.activeProject } : null;
state.lastProjectYear = typeof p.lastProjectYear === 'number' ? p.lastProjectYear : null;
state.completedProjects = Array.isArray(p.completedProjects) ? [...p.completedProjects] : [];
state.research = p.research
? {
active: p.research.active
  ? {
      ...p.research.active,
      id: (typeof normalizeResearchTechId === 'function' ? normalizeResearchTechId(p.research.active.id) : p.research.active.id) || p.research.active.id
    }
  : null,
completed: typeof normalizeCompletedResearchList === 'function'
  ? normalizeCompletedResearchList(p.research.completed)
  : (Array.isArray(p.research.completed) ? [...p.research.completed] : [])
}
: { active: null, completed: [] };
state.worldFirstTechs = p.worldFirstTechs && typeof p.worldFirstTechs === 'object' ? { ...p.worldFirstTechs } : {};
state.rndDiscount = p.rndDiscount ? { pct: Number(p.rndDiscount.pct) || 0, turnsLeft: Number(p.rndDiscount.turnsLeft) || 0 } : { pct: 0, turnsLeft: 0 };
state.federation = p.federation ? fastClone(p.federation) : null;
state.formedNation = p.formedNation ? fastClone(p.formedNation) : null;
state.energyCrisis = p.energyCrisis ? { ...p.energyCrisis } : { active: false, source: '', turnsLeft: 0 };
state.pendingRefugeeCard = p.pendingRefugeeCard ? { ...p.pendingRefugeeCard } : null;
state.refugeeCooldown = typeof p.refugeeCooldown === 'number' ? p.refugeeCooldown : 0;
state.defconTension = typeof p.defconTension === 'number' ? p.defconTension : 14;
if (state.campaignRules && state.campaignRules.noNukes && state.defconTension > 76) state.defconTension = 76;
state.defcon = computeDefconFromTension(state.defconTension);
state.lastNuclearCrisisTurn = typeof p.lastNuclearCrisisTurn === 'number' ? p.lastNuclearCrisisTurn : -20;
state.defconSystem = typeof hydrateDefconSystem === 'function' ? hydrateDefconSystem(p.defconSystem, state.playerId) : null;
state.softPower = typeof p.softPower === 'number' ? p.softPower : 40;
state.unCooldown = typeof p.unCooldown === 'number' ? p.unCooldown : 0;
state.councilCooldowns = { ...(p.councilCooldowns || {}) };
state.continentPacts = { EU: false, NA: false, SA: false, AF: false, AS: false, OC: false, ...(p.continentPacts || {}) };
state.playerBlockadedTurns = typeof p.playerBlockadedTurns === 'number' ? p.playerBlockadedTurns : 0;
state.straitBlockades = p.straitBlockades ? fastClone(p.straitBlockades) : {};
state.cyberDefense = typeof p.cyberDefense === 'number' ? clamp(p.cyberDefense, 1, 5) : 1;
state.rndFreezeTurns = typeof p.rndFreezeTurns === 'number' ? Math.max(0, p.rndFreezeTurns) : 0;
state.infraStatus = p.infraStatus ? fastClone(p.infraStatus) : {};
state.portStatus = p.portStatus ? fastClone(p.portStatus) : {};
state.operatorEspionage = p.operatorEspionage ? fastClone(p.operatorEspionage) : {};
state.customInfra = Array.isArray(p.customInfra) ? fastClone(p.customInfra) : [];
if (typeof rebuildInfraGeometry === 'function') rebuildInfraGeometry();
state.monetary = p.monetary ? { ...createDefaultMonetaryState(), ...fastClone(p.monetary) } : createDefaultMonetaryState();
state.activeChallenge = p.activeChallenge ? fastClone(p.activeChallenge) : null;
state.warsDeclared = typeof p.warsDeclared === 'number' ? p.warsDeclared : 0;
state.inspectedInfra = null;
state.inspectedHub = null;
state.logisticsEvents = Array.isArray(p.logisticsEvents) ? fastClone(p.logisticsEvents) : [];
state.newspaper = Array.isArray(p.newspaper) ? fastClone(p.newspaper) : [];
state.unreadNews = typeof p.unreadNews === 'number' ? p.unreadNews : 0;
state.superpowers = { ...(p.superpowers || { US: 64, RU: 26, CN: 48 }) };
state.spCooldowns = { ...(p.spCooldowns || { US: 0, RU: 0, CN: 0 }) };
state.worldCrises = Array.isArray(p.worldCrises) ? fastClone(p.worldCrises) : [];
state.worldCrisisCooldown = typeof p.worldCrisisCooldown === 'number' ? p.worldCrisisCooldown : 6;
state.blocs = Array.isArray(p.blocs) ? fastClone(p.blocs) : null;
state.market = p.market ? fastClone(p.market) : createDefaultMarket();
state.spaceProgram = p.spaceProgram ? fastClone(p.spaceProgram) : createDefaultSpaceProgram();
state.debt = p.debt ? fastClone(p.debt) : createDefaultDebtState(state.playerId);
state.corporate = p.corporate ? fastClone(p.corporate) : createDefaultCorporateState(state.playerId);
if (state.corporate && Array.isArray(state.corporate.companies)) {
finalizeCorporateLatestTechs(state.corporate.companies, state.playerId);
if (!Array.isArray(state.corporate.techFeed)) state.corporate.techFeed = [];
const rs = getCorporateGlobalReachSummary(state.corporate, state.playerId);
state.corporate.globalReachAvg = rs.avgReach;
state.corporate.globalHubs = rs.totalHubs;
}
state.corpHistory = Array.isArray(p.corpHistory) && p.corpHistory.length > 0
? (state.turn === 1 ? [p.corpHistory[p.corpHistory.length - 1]] : [...p.corpHistory])
: [state.corporate.points];
state.debtHistory = Array.isArray(p.debtHistory) && p.debtHistory.length > 0
? (state.turn === 1 ? [p.debtHistory[p.debtHistory.length - 1]] : [...p.debtHistory])
: [state.debt.ratioPct];
state.sovereignFundLevel = typeof p.sovereignFundLevel === 'number' ? p.sovereignFundLevel : 0;
state.nationalFocus = p.nationalFocus ? { ...p.nationalFocus } : null;
state.missions = Array.isArray(p.missions) ? fastClone(p.missions).map(m => {
if (!m || typeof m !== 'object') return m;
const tgt = Number(m.target) || 1;
const suffix = Math.abs(tgt) <= 1 ? '' : 's';
if (typeof m.title === 'string') {
if (m.kind === 'rnd_count' && /\(s\)/.test(m.title)) m.title = `Déployer ${formatPluralFr(tgt, 'technologie', 'technologies')} R&D`;
else if (m.kind === 'straits_count' && /\(s\)/.test(m.title)) m.title = `Contrôler ou allier ${formatPluralFr(tgt, 'détroit stratégique', 'détroits stratégiques')}`;
else if (m.kind === 'corp_giant' && /\(s\)/.test(m.title)) m.title = `Hisser ${formatPluralFr(tgt, 'entreprise', 'entreprises')} au rang Méga-Champion (≥ 75)`;
else if (m.kind === 'owned_count' && /\(s\)/.test(m.title)) m.title = `Étendre votre domaine à ${formatPluralFr(tgt, 'territoire', 'territoires')}`;
else if (/\(s\)/.test(m.title)) m.title = m.title.replace(/\(s\)/g, suffix);
}
if (typeof m.desc === 'string' && /\(s\)/.test(m.desc)) {
m.desc = m.desc.replace(/\(s\)/g, suffix);
}
return m;
}) : [];
state.missionsCompleted = typeof p.missionsCompleted === 'number' ? p.missionsCompleted : 0;
state.campaignArc = p.campaignArc && typeof p.campaignArc === 'object' ? fastClone(p.campaignArc) : createDefaultCampaignArc();
state.momentum = p.momentum && typeof p.momentum === 'object' ? fastClone(p.momentum) : createDefaultMomentumState();
state.lastStandUsed = Boolean(p.lastStandUsed);
state.customFlagsByIdeology = (p.customFlagsByIdeology && typeof p.customFlagsByIdeology === 'object') ? fastClone(p.customFlagsByIdeology) : {};
if (typeof IdeologyAudioManager !== 'undefined') {
if (p.customSoundsByIdeology && typeof p.customSoundsByIdeology === 'object') {
IdeologyAudioManager.mergeSaveMetadata(p.customSoundsByIdeology);
}
state.customSoundsByIdeology = IdeologyAudioManager.getCustomMetaSnapshot();
} else {
state.customSoundsByIdeology = (p.customSoundsByIdeology && typeof p.customSoundsByIdeology === 'object') ? fastClone(p.customSoundsByIdeology) : {};
}
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
ensureCampaignArcAndMomentum();
state.mapSnapshots = Array.isArray(p.mapSnapshots) ? fastClone(p.mapSnapshots) : [];
state.threatLevel = typeof p.threatLevel === 'number' && Number.isFinite(p.threatLevel) ? clamp(p.threatLevel, 0, 100) : 0;
state.easterEggsSeen = (p.easterEggsSeen && typeof p.easterEggsSeen === 'object') ? { ...p.easterEggsSeen } : {};
state.ctxEventCooldowns = (p.ctxEventCooldowns && typeof p.ctxEventCooldowns === 'object') ? { ...p.ctxEventCooldowns } : {};
state.militaryStats = (p.militaryStats && typeof p.militaryStats === 'object') ? { civilWarCasualties: 0, ...p.militaryStats } : { civilWarCasualties: 0 };
state.pantheonRecorded = Boolean(p.pantheonRecorded);
state.pantheonVictoryRecorded = Boolean(p.pantheonVictoryRecorded);
state.showEncirclementLayer = p.showEncirclementLayer !== false;
state.integrityCompromised = Boolean(p.integrityCompromised || validation.tampered);
state.integrityReason = validation.tampered ? (validation.reason || p.integrityReason || 'Sauvegarde modifiée') : (p.integrityReason || '');
state._aiBatchCursor = 0;
if (!state.blocs) initBlocsForStart();
initNationsForStart();
state.autonomyMetropole = p.autonomyMetropole !== undefined ? p.autonomyMetropole : state.autonomyMetropole;
if (p.nations) {
for (const id in p.nations) {
if (state.nations[id]) {
const savedN = p.nations[id];
state.nations[id] = {
...state.nations[id],
allyWithPlayer: false,
tradeWithPlayer: false,
tariffTier: 'standard',
openSkies: false,
airspaceClosed: false,
tradeEmbargo: false,
defensePactWithPlayer: false,
researchPactWithPlayer: false,
hostileToPlayer: false,
dynasticMarriage: false,
annexedBy: null,
vassalOf: null,
vassalLoyalty: 74,
vassalPolicy: 'standard',
vassalCooldown: 0,
vassalMobilized: true,
independenceSupporters: [],
rebelFromOverlord: null,
vassalSinceTurn: 1,
partition: null,
civilWar: null,
aiAllies: [],
aiDefensePacts: [],
aiTradePacts: [],
debtTrap: 0,
straitBlockadedTurns: 0,
tradeCooldown: 0,
contagionCooldown: 0,
spyCooldown: 0,
econCooldown: 0,
remoteCooldown: 0,
proxyCooldown: 0,
sanctionedTurns: 0,
swiftExcludedTurns: 0,
rndFreezeTurns: 0,
cableSabotagedTurns: 0,
...savedN,
relWithPlayer: id === state.playerId ? null : (typeof savedN.relWithPlayer === 'number' ? savedN.relWithPlayer : state.nations[id].relWithPlayer),
vassalLoyalty: typeof savedN.vassalLoyalty === 'number' ? clamp(savedN.vassalLoyalty, 0, 100) : 74,
vassalPolicy: ['standard', 'march', 'tributary', 'autonomous'].includes(savedN.vassalPolicy) ? savedN.vassalPolicy : 'standard',
vassalCooldown: typeof savedN.vassalCooldown === 'number' ? savedN.vassalCooldown : 0,
vassalMobilized: savedN.vassalMobilized !== false,
independenceSupporters: Array.isArray(savedN.independenceSupporters) ? savedN.independenceSupporters.filter(Boolean) : [],
demilitarizedTurns: typeof savedN.demilitarizedTurns === 'number' ? savedN.demilitarizedTurns : 0,
milStats: { ...createDefaultMilStats(), ...(savedN.milStats || {}) }
};
}
}
}
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
syncAllNationIdeologicalNames();
syncPlayerCouncilSeats(true);
refreshDynamicNationTiers(false);
syncDynamicCorporateIdeologyState(true);
recomputeCorporateIndex(null, state.turn === 1 && !state.corporate.calibrationFactor ? { calibrateBaseline: true } : {});
if (state.turn === 1 && state.corpHistory.length === 1) state.corpHistory[0] = state.corporate.points;
ensureStrategicMissions();
state.wars = Array.isArray(p.wars) ? fastClone(p.wars).map(w => ({
supply: 88,
supplyBlocked: false,
enemySupply: 86,
enemySupplyBlocked: false,
interdictionTurns: 0,
enemyInterdictionTurns: 0,
airliftCooldown: 0,
posture: 'balanced',
startedTurn: typeof w.startedTurn === 'number' ? w.startedTurn : (state.turn || 1),
turnsActive: typeof w.turnsActive === 'number' ? w.turnsActive : 0,
attMilLoss: typeof w.attMilLoss === 'number' ? w.attMilLoss : 0,
attCivLoss: typeof w.attCivLoss === 'number' ? w.attCivLoss : 0,
attMatLoss: typeof w.attMatLoss === 'number' ? w.attMatLoss : 0,
defMilLoss: typeof w.defMilLoss === 'number' ? w.defMilLoss : 0,
defCivLoss: typeof w.defCivLoss === 'number' ? w.defCivLoss : 0,
defMatLoss: typeof w.defMatLoss === 'number' ? w.defMatLoss : 0,
_countedStart: true,
...w
})) : [];
sanitizeActiveWars();
if (typeof purgeAnnexedNationData === 'function' && state.nations) {
for (const nid in state.nations) {
const nn = state.nations[nid];
if (nn && isNationConquered(nn)) {
purgeAnnexedNationData(nid, nn.annexedBy || null, { skipCardRedraw: true, skipHudRefresh: true });
}
}
}
if (typeof ensureWarTacticalState === 'function') {
for (let wi = 0; wi < state.wars.length; wi++) {
if (!state.wars[wi].isAIvsAI) ensureWarTacticalState(state.wars[wi]);
}
}
state.hoverWarId = null;
state.selectedWarId = null;
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
_peaceConferenceQueue = [];
_warUiExpandedIds.clear();
_warUiShowAll = false;
state.warHistory = Array.isArray(p.warHistory) ? fastClone(p.warHistory) : [];
state.mapAnimations = [];
state.shockwaves = [];
state.trophies = {
contagionWins: 0, tradePacts: 0, alliancesFormed: 0, revolutionsSurvived: 0,
electionsWon: 0, regimeSwitches: 0, civilWarsWon: 0, partitionsWon: 0,
worldCrisesHandled: 0, vassalsCreated: 0, federationsProclaimed: 0, projectsCompleted: 0,
spyOpsWon: 0, unResolutionsPassed: 0, debtVassals: 0, shockwavesSurvived: 0,
formablesProclaimed: 0, dynasticMarriages: 0, totalAnnexations: 0, techsResearched: 0,
warsWon: 0, pocketsLiquidated: 0,
...(p.trophies || {})
};
state.prevRankMap = (p.prevRankMap && typeof p.prevRankMap === 'object') ? { ...p.prevRankMap } : {};
state.history = Array.isArray(p.history) ? fastClone(p.history) : [{ turn: state.turn, ...state.stats }];
state.macroHistory = Array.isArray(p.macroHistory) ? fastClone(p.macroHistory) : [];
state.chronicle = Array.isArray(p.chronicle) ? fastClone(p.chronicle) : [];
state.deckIndices = Array.isArray(p.deckIndices) ? [...p.deckIndices] : shuffleIndices(DECISION_CARDS.length);
state.urgentIndices = Array.isArray(p.urgentIndices) ? [...p.urgentIndices] : shuffleIndices(URGENT_DISPATCHES.length);
const savedDeckLen = typeof p.deckLen === 'number' ? p.deckLen : Math.max(0, ...state.deckIndices, 0) + 1;
if (savedDeckLen < DECISION_CARDS.length) {
const existingSet = new Set(state.deckIndices);
const added = [];
for (let ci = savedDeckLen; ci < DECISION_CARDS.length; ci++) {
if (!existingSet.has(ci)) added.push(ci);
}
if (added.length > 0) {
state.deckIndices = [...state.deckIndices, ...added];
for (let si = state.deckIndices.length - 1; si > 0; si--) {
const sj = Math.floor(Math.random() * (si + 1));
const tmp = state.deckIndices[si];
state.deckIndices[si] = state.deckIndices[sj];
state.deckIndices[sj] = tmp;
}
}
}
const savedUrgentLen = typeof p.urgentLen === 'number' ? p.urgentLen : Math.max(0, ...state.urgentIndices, 0) + 1;
if (savedUrgentLen < URGENT_DISPATCHES.length) {
const existingUSet = new Set(state.urgentIndices);
const addedU = [];
for (let ui = savedUrgentLen; ui < URGENT_DISPATCHES.length; ui++) {
if (!existingUSet.has(ui)) addedU.push(ui);
}
if (addedU.length > 0) {
state.urgentIndices = [...state.urgentIndices, ...addedU];
for (let si = state.urgentIndices.length - 1; si > 0; si--) {
const sj = Math.floor(Math.random() * (si + 1));
const tmp = state.urgentIndices[si];
state.urgentIndices[si] = state.urgentIndices[sj];
state.urgentIndices[sj] = tmp;
}
}
}
setMapPreset(p.mapPreset || 'world');
if (typeof p.mapZoom === 'number' && Number.isFinite(p.mapZoom) && p.mapPan && Number.isFinite(p.mapPan.x) && Number.isFinite(p.mapPan.y)) {
state.mapZoom = clamp(p.mapZoom, typeof getMinMapZoom === 'function' ? getMinMapZoom() : 1, typeof getMaxMapZoom === 'function' ? getMaxMapZoom() : 7);
state.mapPan = { x: p.mapPan.x, y: p.mapPan.y };
if (typeof clampMapPan === 'function') clampMapPan(cachedMapW || 900, cachedMapH || 480);
}
syncMapModeUI();
updateMapLegend();
closeStatPopover();
applyRegimeTheme();
document.body.classList.remove('mode-start-map');
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.remove('open');
document.body.classList.remove('on-main-menu');
document.getElementById('main-menu').classList.add('hidden');
document.getElementById('start').classList.add('hidden');
if (typeof wakeMapLoop === 'function') wakeMapLoop();
closeAllModals();
let restoredCard = false;
if (p.currentCardIdx && typeof p.currentCardIdx === 'object') {
const isUrg = Boolean(p.currentCardIdx.isUrgent);
const deck = isUrg ? URGENT_DISPATCHES : DECISION_CARDS;
const cIdx = Number(p.currentCardIdx.idx);
if (Number.isInteger(cIdx) && cIdx >= 0 && cIdx < deck.length && deck[cIdx]) {
const blockedByAnnex = typeof isCardReferencingAnnexedNation === 'function' && isCardReferencingAnnexedNation(deck[cIdx]);
if (!blockedByAnnex) {
const safeCard = typeof sanitizeCardForAnnexedNations === 'function' ? sanitizeCardForAnnexedNations(deck[cIdx]) : deck[cIdx];
renderCardUI(safeCard, isUrg);
restoredCard = true;
}
}
}
if (!restoredCard) {
drawNextCard();
}
// Réaligner les deltas CAC 40 / Dette sur l'historique chargé si disponibles
if (state.corporate && Array.isArray(state.corpHistory) && state.corpHistory.length >= 2) {
const lastC = Number(state.corpHistory[state.corpHistory.length - 1]);
const prevC = Number(state.corpHistory[state.corpHistory.length - 2]);
if (Number.isFinite(lastC) && lastC > 0) state.corporate.points = Math.round(lastC);
if (Number.isFinite(prevC) && prevC > 0) {
state.corporate.lastDeltaPct = Number((((state.corporate.points - prevC) / prevC) * 100).toFixed(1));
}
}
if (state.debt && Array.isArray(state.debtHistory) && state.debtHistory.length >= 2) {
const lastD = Number(state.debtHistory[state.debtHistory.length - 1]);
const prevD = Number(state.debtHistory[state.debtHistory.length - 2]);
if (Number.isFinite(lastD) && Number.isFinite(prevD)) {
state.debt.ratioPct = Number(lastD.toFixed(1));
state.debt.lastDelta = Number((lastD - prevD).toFixed(1));
}
}
state._hudLastStats = { ...state.stats };
invalidatePowerCache();
AntiCheat.syncShadow();
if (state.integrityCompromised) {
AntiCheat.flagTampering(state.integrityReason || 'Sauvegarde modifiée');
} else if (entry.sigSha256 && typeof AntiCheat.verifyPayloadSha256 === 'function') {
const loadedPlayerId = state.playerId;
const loadedTurn = state.turn;
AntiCheat.verifyPayloadSha256(entry).then(res => {
if (res && res.checked && !res.valid && state.started && state.playerId === loadedPlayerId && state.turn === loadedTurn) {
AntiCheat.flagTampering(res.reason || 'Empreinte SHA-256 de sauvegarde altérée');
}
}).catch(() => {});
}
setActiveSessionFlag(true);
// Renouvellement automatique du sceau et de sigSha256 sur l'autosave lors du chargement d'une sauvegarde plus ancienne
if ((Number(entry.version || 1) < 9 || validation.legacySeal || !entry.sigSha256) && !state.integrityCompromised) {
try {
const renewedAuto = buildCurrentSaveSnapshot(true);
writeAutoSaveSlot(renewedAuto);
signAndPersistAutoSaveSha256(renewedAuto);
} catch (_) {}
}
if (!opts.silentAutoResume) {
SFX.election();
spawnShockwave(state.playerId, '#38bdf8', 110);
}
setTicker(state.integrityCompromised
? `⚠️ PARTIE MODIFIÉE CHARGÉE : ${getPlayerDisplayName()} (${formatDate(state.turn)}) — Mode Sandbox (trophées & Cloud désactivés).`
: opts.silentAutoResume
? `REPRISE AUTOMATIQUE : Partie restaurée (${entry.meta.countryName} · ${formatDate(state.turn)}).`
: `CHARGEMENT : Campagne reprise (${entry.meta.countryName} · ${formatDate(state.turn)}).`);
if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') {
setBottomSheetState('collapsed');
}
if (typeof syncMapCanvasMetrics === 'function') {
requestAnimationFrame(() => syncMapCanvasMetrics());
}
refreshDynamicNationTiers(false);
if (typeof resetMapVisualCaches === 'function') resetMapVisualCaches();
else if (typeof markMapDirty === 'function') markMapDirty();
if (!state.prevRankMap || Object.keys(state.prevRankMap).length === 0) captureRankSnapshot();
updateJournalBadge();
updateAllHUD();
refreshMainMenuUI();
return true;
}
function deleteSaveSlot(slotIdx) {
const slots = readSaveSlots();
slots[slotIdx] = null;
writeSaveSlots(slots);
if (window.CloudSavesAPI && window.CloudSavesAPI.getState().user) {
window.CloudSavesAPI.deleteCloudSlot(slotIdx).catch(() => {});
}
SFX.click();
renderSavesModalContent(savesModalMode);
refreshMainMenuUI();
}
let savesModalMode = 'load';
function openSavesModal(mode = 'load') {
flushPendingAutoSave();
if (state.started && !state.ended && state.campaignRules && state.campaignRules.ironman) {
SFX.bad();
showToast('Mode Ironman actif', 'Sauvegardes manuelles désactivées : une sauvegarde automatique unique est mise à jour à chaque tour.', 'warn', '🛡️', 4200);
return;
}
savesModalMode = mode;
SFX.click();
const isCloud = !isEffectiveOffline() && Boolean(window.CloudSavesAPI && window.CloudSavesAPI.getState().user);
document.getElementById('saves-modal-title').textContent =
mode === 'save' ? 'Sauvegarder la Campagne' : 'Charger une Campagne';
document.getElementById('saves-modal-desc').textContent = isOfflineModeEnabled()
? '✈️ Mode Hors Ligne actif : vos 3 emplacements, votre sauvegarde automatique et vos exports JSON sont 100 % stockés localement sur cet appareil.'
: mode === 'save'
? (isCloud
? 'Choisissez l’un des 3 emplacements : chaque sauvegarde est enregistrée localement et synchronisée sur votre compte Google.'
: 'Choisissez l’un des 3 emplacements locaux pour enregistrer ou écraser votre progression. Connectez-vous avec Google pour les retrouver sur tous vos appareils.')
: (isCloud
? 'Vos 3 emplacements sont synchronisés entre cet appareil et votre compte Google.'
: 'Sélectionnez une sauvegarde locale ou connectez votre compte Google pour récupérer vos sauvegardes Cloud.');
if (typeof renderCloudAuthUI === 'function') renderCloudAuthUI();
renderSavesModalContent(mode);
openModal('modal-saves');
}
function renderSavesModalContent(mode) {
const grid = document.getElementById('saves-grid');
const slots = readSaveSlots();
const isCloud = Boolean(window.CloudSavesAPI && window.CloudSavesAPI.getState().user);
grid.innerHTML = '';
const autoSlot = readAutoSaveSlot();
if (autoSlot && autoSlot.meta) {
const am = autoSlot.meta;
const autoRow = document.createElement('div');
autoRow.className = 'save-slot is-autosave';
autoRow.innerHTML = `
<div class="save-slot-left">
<canvas class="save-flag-cv" data-fid="${escapeHTML(am.playerId || 'FR')}" width="58" height="38" style="width:52px;height:34px;border-radius:5px;border:1px solid rgba(100,210,255,0.45);flex-shrink:0"></canvas>
<div style="min-width:0">
<div style="font-size:14px;font-weight:700;color:#fff">${escapeHTML(am.countryName || 'Nation')} · <span style="color:#64D2FF">${escapeHTML(am.leaderTitle || 'Dirigeant')}</span><span style="display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(10,132,255,0.22);border:1px solid rgba(100,210,255,0.5);color:#BAE6FD;margin-left:6px">🔄 Auto</span></div>
<div style="font-size:12px;color:#cbd5e1">${escapeHTML(am.regimeLabel || '')} · ${escapeHTML(am.dateLabel || '')} (Tour ${Number(am.turn) || 1}) · <strong class="tabular">${Number(am.score) || 0} pts</strong></div>
<div style="font-size:11px;color:var(--text-muted)">Sauvegarde automatique · Enregistrée le ${escapeHTML(autoSlot.savedAt || '—')}</div>
</div>
</div>
<div class="save-slot-actions">
<button class="btn-hud primary" id="btn-load-autosave">Reprendre Auto</button>
<button class="btn-hud" style="border-color:rgba(244,63,94,0.45);color:#fda4af" id="btn-del-autosave">Effacer</button>
</div>
          `;
grid.appendChild(autoRow);
}
slots.forEach((slot, idx) => {
const row = document.createElement('div');
row.className = 'save-slot';
if (!slot) {
row.innerHTML = `
<div class="save-slot-left">
<div style="width:52px;height:34px;border-radius:6px;border:1px dashed rgba(255,255,255,0.22);display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:12px">#${idx + 1}</div>
<div>
<strong style="font-size:13.5px;color:#cbd5e1">Emplacement #${idx + 1} — Vide</strong>
<div style="font-size:11.5px;color:var(--text-muted)">Aucune campagne enregistrée</div>
</div>
</div>
<div class="save-slot-actions">
                ${mode === 'save' && state.started && !state.ended ? `<button class="btn-hud primary" data-save-slot="${idx}">Sauvegarder ici</button>` : ''}
</div>
            `;
} else {
const m = slot.meta || {};
const isMod = Boolean(slot.meta?.integrityCompromised || slot.payload?.integrityCompromised);
const syncBadge = isMod
? '<span style="display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(255,159,10,0.2);border:1px solid rgba(255,159,10,0.5);color:#FFD60A;margin-left:6px">⚠️ Modifiée (Local)</span>'
: (slot.source === 'cloud' || isCloud)
? '<span style="display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(48,209,88,0.16);border:1px solid rgba(48,209,88,0.38);color:#6ee78f;margin-left:6px">☁️ Cloud + Local</span>'
: '<span style="display:inline-flex;align-items:center;gap:3px;padding:1px 7px;border-radius:999px;font-size:10px;font-weight:700;background:rgba(148,163,184,0.16);border:1px solid rgba(148,163,184,0.32);color:#cbd5e1;margin-left:6px">💾 Local</span>';
row.innerHTML = `
<div class="save-slot-left">
<canvas class="save-flag-cv" data-fid="${escapeHTML(m.playerId || 'FR')}" width="58" height="38" style="width:52px;height:34px;border-radius:5px;border:1px solid rgba(255,255,255,0.28);flex-shrink:0"></canvas>
<div style="min-width:0">
<div style="font-size:14px;font-weight:700;color:#fff">${escapeHTML(m.countryName || 'Nation')} · <span style="color:var(--accent)">${escapeHTML(m.leaderTitle || 'Dirigeant')}</span>${syncBadge}</div>
<div style="font-size:12px;color:#cbd5e1">${escapeHTML(m.regimeLabel || '')} · ${escapeHTML(m.dateLabel || '')} (Tour ${Number(m.turn) || 1}) · <strong class="tabular">${Number(m.score) || 0} pts</strong></div>
<div style="font-size:11px;color:var(--text-muted)">Emplacement #${idx + 1} · Enregistré le ${escapeHTML(slot.savedAt || '—')}</div>
</div>
</div>
<div class="save-slot-actions">
                ${mode === 'save' && state.started && !state.ended ? `<button class="btn-hud primary" data-save-slot="${idx}">Écraser</button>` : ''}
<button class="btn-hud ${mode === 'load' ? 'primary' : ''}" data-load-slot="${idx}">Charger</button>
<button class="btn-hud" style="border-color:rgba(244,63,94,0.45);color:#fda4af" data-del-slot="${idx}">Supprimer</button>
</div>
            `;
}
grid.appendChild(row);
});
grid.querySelectorAll('.save-flag-cv').forEach(cv => {
paintFlagToCanvas(cv, cv.dataset.fid);
});
grid.querySelectorAll('[data-save-slot]').forEach(btn => {
btn.onclick = () => {
saveGameToSlot(Number(btn.dataset.saveSlot));
renderSavesModalContent(mode);
};
});
grid.querySelectorAll('[data-load-slot]').forEach(btn => {
btn.onclick = () => loadGameFromSlot(Number(btn.dataset.loadSlot));
});
grid.querySelectorAll('[data-del-slot]').forEach(btn => {
btn.onclick = () => deleteSaveSlot(Number(btn.dataset.delSlot));
});
const btnLoadAuto = document.getElementById('btn-load-autosave');
if (btnLoadAuto) btnLoadAuto.onclick = () => loadAutoSave();
const btnDelAuto = document.getElementById('btn-del-autosave');
if (btnDelAuto) {
btnDelAuto.onclick = () => {
writeAutoSaveSlot(null);
setActiveSessionFlag(false);
SFX.click();
renderSavesModalContent(mode);
refreshMainMenuUI();
};
}
}
function exportSavesJSON() {
try {
autoRenewAllLocalSaves();
const slots = readSaveSlots();
const autosave = readAutoSaveSlot();
let pantheon = null;
try {
const rawP = localStorage.getItem(PANTHEON_STORAGE_KEY);
pantheon = rawP ? JSON.parse(rawP) : null;
} catch (_) { pantheon = null; }
const hasPantheon = Boolean(pantheon && (Array.isArray(pantheon) ? pantheon.length > 0 : (Array.isArray(pantheon.records) ? pantheon.records.length > 0 : Object.keys(pantheon).length > 0)));
if (!slots.some(Boolean) && !autosave && !hasPantheon) {
SFX.warn();
setTicker('EXPORT IMPOSSIBLE : Enregistrez d’abord une campagne avant d’exporter.');
return;
}
const bundle = {
format: 'hegemonie2026_local_bundle_v2',
schemaVersion: 8,
exportedAt: new Date().toISOString(),
slots,
autosave,
pantheon
};
const jsonStr = JSON.stringify(bundle, null, 2);
const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
const dStr = new Date().toISOString().slice(0, 10);
a.href = url;
a.download = `hegemonie2026_coffre_${dStr}.json`;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 1000);
SFX.good();
setTicker('ARCHIVE JSON v2 (Schéma v8) : Emplacements, autosave et Panthéon exportés (.json).');
} catch (err) {
SFX.bad();
setTicker('ERREUR EXPORT : Impossible de générer le fichier de sauvegarde JSON.');
}
}
function importSavesJSON(file) {
if (!file) return;
const maxBytes = typeof MAX_JSON_IMPORT_BYTES === 'number' ? MAX_JSON_IMPORT_BYTES : 8 * 1024 * 1024;
if (typeof file.size === 'number' && file.size > maxBytes) {
SFX.bad();
setTicker('IMPORT REFUSÉ : Archive JSON trop volumineuse (limite de 8 Mo dépassée).');
return;
}
const reader = new FileReader();
reader.onload = () => {
try {
const rawStr = String(reader.result || '');
if (rawStr.length > maxBytes) {
SFX.bad();
setTicker('IMPORT REFUSÉ : Archive JSON trop volumineuse.');
return;
}
const parsed = typeof safeJsonParse === 'function' ? safeJsonParse(rawStr) : JSON.parse(rawStr);
if (!parsed || typeof parsed !== 'object') {
SFX.bad();
setTicker('IMPORT REFUSÉ : Structure JSON non reconnue.');
return;
}
// Compatible : hegemonie2026_local_bundle_v2 (v8), hegemonie2026_local_bundle_v1,
// hegemonie2026-saves (v5), et capture unitaire { meta, payload }.
let rawSlotCandidates = null;
if (Array.isArray(parsed.slots)) {
rawSlotCandidates = [0, 1, 2].map(i => parsed.slots[i] || null);
} else if (parsed.payload && typeof parsed.payload === 'object' && parsed.payload.playerId) {
const cur = readSaveSlots();
const emptyIdx = cur.findIndex(x => !x);
const targetIdx = emptyIdx >= 0 ? emptyIdx : 0;
cur[targetIdx] = parsed;
rawSlotCandidates = cur;
}
let tamperedCount = 0;
let importedSlotsCount = 0;
let importedAuto = false;
let importedPantheon = false;
let renewedCount = 0;
const sanitizeAndRenew = (entry) => {
if (!entry || typeof entry !== 'object') return null;
const check = AntiCheat.validateSaveEntry(entry);
if (!check.valid) return null;
const cleanEntry = fastClone(entry);
if (check.tampered) {
tamperedCount++;
cleanEntry.payload.integrityCompromised = true;
cleanEntry.payload.integrityReason = check.reason || 'Archive JSON modifiée manuellement';
cleanEntry.meta = cleanEntry.meta || {};
cleanEntry.meta.integrityCompromised = true;
cleanEntry.source = 'local';
return cleanEntry;
}
const res = renewSaveEntryToV8(cleanEntry);
if (res.renewed) renewedCount++;
return res.entry;
};
if (rawSlotCandidates) {
const curSlots = readSaveSlots();
const importedSlots = [0, 1, 2].map(idx => {
const cand = rawSlotCandidates[idx];
if (!cand) return curSlots[idx];
const clean = sanitizeAndRenew(cand);
if (clean) importedSlotsCount++;
return clean || curSlots[idx];
});
if (importedSlotsCount > 0) {
writeSaveSlots(importedSlots);
importedSlots.forEach((s, idx) => {
if (s && s.payload && !s.payload.integrityCompromised) {
const origCand = rawSlotCandidates[idx];
if (origCand && origCand.sigSha256 && typeof AntiCheat.verifyPayloadSha256 === 'function') {
AntiCheat.verifyPayloadSha256(origCand).then(res => {
if (res && res.checked && !res.valid) {
const cur = readSaveSlots();
if (cur[idx] && cur[idx].updatedAtMs === s.updatedAtMs) {
cur[idx].payload.integrityCompromised = true;
cur[idx].payload.integrityReason = res.reason || 'Empreinte SHA-256 altérée';
cur[idx].meta = cur[idx].meta || {};
cur[idx].meta.integrityCompromised = true;
cur[idx].source = 'local';
writeSaveSlots(cur);
}
} else if (!s.sigSha256) {
signAndPersistSlotSha256(idx, s);
}
}).catch(() => {});
} else if (!s.sigSha256) {
signAndPersistSlotSha256(idx, s);
}
}
});
if (window.CloudSavesAPI && window.CloudSavesAPI.getState().user) {
importedSlots.forEach((s, idx) => {
if (s && !s.payload?.integrityCompromised) {
window.CloudSavesAPI.saveCloudSlot(idx, s).catch(() => {});
}
});
}
}
}
if (parsed.autosave && typeof parsed.autosave === 'object') {
const rawAutoCand = parsed.autosave;
const cleanAuto = sanitizeAndRenew(rawAutoCand);
if (cleanAuto) {
writeAutoSaveSlot(cleanAuto);
if (cleanAuto.payload && !cleanAuto.payload.integrityCompromised) {
if (rawAutoCand.sigSha256 && typeof AntiCheat.verifyPayloadSha256 === 'function') {
AntiCheat.verifyPayloadSha256(rawAutoCand).then(res => {
if (res && res.checked && !res.valid) {
const curAuto = readAutoSaveSlot();
if (curAuto && curAuto.updatedAtMs === cleanAuto.updatedAtMs) {
curAuto.payload.integrityCompromised = true;
curAuto.payload.integrityReason = res.reason || 'Empreinte SHA-256 altérée';
curAuto.meta = curAuto.meta || {};
curAuto.meta.integrityCompromised = true;
curAuto.source = 'local';
writeAutoSaveSlot(curAuto);
}
} else if (!cleanAuto.sigSha256) {
signAndPersistAutoSaveSha256(cleanAuto);
}
}).catch(() => {});
} else if (!cleanAuto.sigSha256) {
signAndPersistAutoSaveSha256(cleanAuto);
}
}
importedAuto = true;
}
}
if (parsed.pantheon && typeof parsed.pantheon === 'object') {
const hasRecords = Array.isArray(parsed.pantheon)
? parsed.pantheon.length > 0
: (Array.isArray(parsed.pantheon.records) ? parsed.pantheon.records.length > 0 : Object.keys(parsed.pantheon).length > 0);
if (hasRecords) {
savePantheonData(parsed.pantheon);
importedPantheon = true;
}
}
if (importedSlotsCount === 0 && !importedAuto && !importedPantheon) {
SFX.bad();
setTicker('IMPORT REFUSÉ : Aucune sauvegarde Hégémonie 2026 conforme détectée dans ce fichier JSON.');
return;
}
renderSavesModalContent(savesModalMode);
refreshMainMenuUI();
notifyLocalSavesBridge();
const summaryParts = [];
if (importedSlotsCount > 0) summaryParts.push(formatPluralFr(importedSlotsCount, 'emplacement', 'emplacements'));
if (importedAuto) summaryParts.push('autosave');
if (importedPantheon) summaryParts.push('Panthéon');
const renewNote = renewedCount > 0 ? ` · ${formatPluralFr(renewedCount, 'sauvegarde renouvelée', 'sauvegardes renouvelées')} en v8` : '';
if (tamperedCount > 0) {
SFX.warn();
setTicker(`⚠️ IMPORT SANDBOX : ${summaryParts.join(', ')} restaurés (dont ${formatPluralFr(tamperedCount, 'modifiée', 'modifiées')}).`);
} else {
SFX.good();
setTicker(`IMPORT RÉUSSI : ${summaryParts.join(', ')} vérifiés et restaurés${renewNote}.`);
}
} catch (e) {
SFX.bad();
setTicker('IMPORT REFUSÉ : Fichier JSON corrompu ou illisible.');
}
};
reader.readAsText(file);
}
function renderCloudAuthUI() {
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyLocalSavesChanged === 'function') {
__BRIDGE__.notifyLocalSavesChanged();
}
}
function attachCloudSavesBridge() {
autoRenewAllLocalSaves();
refreshMainMenuUI();
}
function refreshMainMenuUI(force = false) {
const mmEl = typeof $id === 'function' ? $id('main-menu') : document.getElementById('main-menu');
const isMenuVisible = !mmEl || !mmEl.classList.contains('hidden');
const mobSavesSub = typeof $id === 'function' ? $id('mob-act-saves-sub') : document.getElementById('mob-act-saves-sub');
if (!force && !isMenuVisible && !(mobSavesSub && window.innerWidth <= 850)) return;
const slots = readSaveSlots();
let used = 0;
for (let i = 0; i < slots.length; i++) if (slots[i]) used++;
const hasAuto = Boolean(readAutoSaveSlot());
if (mobSavesSub) {
const mobTxt = used > 0 ? `${used}/3 · Local` : '3 emplacements';
if (mobSavesSub.textContent !== mobTxt) mobSavesSub.textContent = mobTxt;
}
if (!isMenuVisible && !force) return;
const cntEl = typeof $id === 'function' ? $id('mm-saves-count') : document.getElementById('mm-saves-count');
if (cntEl) {
const cntTxt = (used > 0 || hasAuto) ? `${used}/3${hasAuto ? ' + 🔄 Auto' : ''}` : 'Vide (3 emplacements)';
if (cntEl.textContent !== cntTxt) cntEl.textContent = cntTxt;
}
const saveBtn = typeof $id === 'function' ? $id('mm-save') : document.getElementById('mm-save');
const saveSub = typeof $id === 'function' ? $id('mm-save-sub') : document.getElementById('mm-save-sub');
const canSave = Boolean(state.started && !state.ended && state.playerId);
const activeNationLbl = canSave ? `${getCountryDef(state.playerId).name} · Tour ${state.turn}` : 'Aucune campagne active';
if (saveBtn && saveSub) {
saveBtn.disabled = !canSave;
if (saveSub.textContent !== activeNationLbl) saveSub.textContent = activeNationLbl;
}
const resumeBtn = typeof $id === 'function' ? $id('mm-resume') : document.getElementById('mm-resume');
const resumeSub = typeof $id === 'function' ? $id('mm-resume-sub') : document.getElementById('mm-resume-sub');
if (resumeBtn) {
resumeBtn.style.display = canSave ? '' : 'none';
if (resumeSub && canSave) {
const resTxt = `${activeNationLbl} · Retour immédiat sur l’atlas`;
if (resumeSub.textContent !== resTxt) resumeSub.textContent = resTxt;
}
}
renderCloudAuthUI();
}
function resumeActiveCampaign() {
if (!state.started || state.ended || !state.playerId) return;
SFX.click();
document.getElementById('main-menu')?.classList.add('hidden');
document.getElementById('start')?.classList.add('hidden');
document.body.classList.remove('on-main-menu', 'mode-start-map');
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.onLeaveMenu === 'function') {
IdeologyAudioManager.onLeaveMenu();
}
if (typeof SFX !== 'undefined' && typeof SFX.applyAmbientParams === 'function') {
SFX.applyAmbientParams();
}
if (typeof wakeMapLoop === 'function') wakeMapLoop();
if (typeof updateAllHUD === 'function') updateAllHUD();
}
function showMainMenu() {
SFX.click();
closeAllModals();
if (typeof setPcExpandedMap === 'function') setPcExpandedMap(false);
document.body.classList.remove('mode-start-map');
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.remove('open');
document.getElementById('start').classList.add('hidden');
document.body.classList.add('on-main-menu');
document.body.classList.remove('mob-inspector-open');
document.getElementById('main-menu').classList.remove('hidden');
document.getElementById('mm-status-note').textContent = '';
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.onEnterMenu === 'function') {
IdeologyAudioManager.onEnterMenu();
}
if (typeof SFX !== 'undefined' && typeof SFX.applyAmbientParams === 'function') {
SFX.applyAmbientParams();
}
if (typeof closeMobileMoreSheet === 'function') closeMobileMoreSheet();
if (typeof updateSheetPeekSummary === 'function') updateSheetPeekSummary();
refreshMainMenuUI();
}
function openActionConfirmModal({ title, desc, confirmLabel = 'Confirmer', cancelLabel = 'Annuler', danger = false, onConfirm }) {
SFX.click();
const titleEl = document.getElementById('confirm-title');
const descEl = document.getElementById('confirm-desc');
const acts = document.getElementById('confirm-actions');
if (!acts) return;
if (titleEl) titleEl.textContent = title || 'Confirmation requise';
if (descEl) descEl.textContent = desc || 'Confirmez-vous cette action irréversible ?';
acts.innerHTML = '';
const btnOk = document.createElement('button');
btnOk.className = 'choice-btn';
if (danger) {
btnOk.style.borderColor = 'rgba(255,69,58,0.65)';
btnOk.style.background = 'rgba(255,69,58,0.16)';
btnOk.style.color = '#fecaca';
}
btnOk.innerHTML = `<strong>${escapeHTML(confirmLabel)}</strong>`;
btnOk.onclick = () => {
closeModal('modal-confirm');
if (typeof onConfirm === 'function') onConfirm();
};
acts.appendChild(btnOk);
const btnCancel = document.createElement('button');
btnCancel.className = 'choice-btn';
btnCancel.innerHTML = `<strong>${escapeHTML(cancelLabel)}</strong>`;
btnCancel.onclick = () => {
SFX.click();
closeModal('modal-confirm');
};
acts.appendChild(btnCancel);
openModal('modal-confirm');
}
function openConfirmMenuModal() {
SFX.click();
const titleEl = document.getElementById('confirm-title');
if (titleEl) titleEl.textContent = 'Retour au Menu Principal';
const acts = document.getElementById('confirm-actions');
acts.innerHTML = '';
if (state.started && !state.ended) {
document.getElementById('confirm-desc').textContent =
'Voulez-vous sauvegarder ou revenir au menu principal ? Toute progression non sauvegardée sera perdue.';
const btnSaveQuit = document.createElement('button');
btnSaveQuit.className = 'choice-btn';
btnSaveQuit.innerHTML = '<strong>Sauvegarder puis Retour au Menu</strong>';
btnSaveQuit.onclick = () => {
closeModal('modal-confirm');
openSavesModal('save');
};
acts.appendChild(btnSaveQuit);
if (typeof openConfirmEndGameModal === 'function') {
const btnFinishNow = document.createElement('button');
btnFinishNow.className = 'choice-btn';
btnFinishNow.style.borderColor = 'rgba(251,191,36,0.5)';
btnFinishNow.innerHTML = '<strong>🏁 Terminer la Partie &amp; Voir le Bilan</strong>';
btnFinishNow.onclick = () => {
closeModal('modal-confirm');
openConfirmEndGameModal();
};
acts.appendChild(btnFinishNow);
}
} else {
document.getElementById('confirm-desc').textContent = 'Revenir à l’écran d’accueil principal ?';
}
const btnQuit = document.createElement('button');
btnQuit.className = 'choice-btn';
btnQuit.style.borderColor = 'rgba(244,63,94,0.45)';
btnQuit.innerHTML = '<strong>Revenir au Menu Principal</strong>';
btnQuit.onclick = () => {
resetToStartScreen(true);
};
acts.appendChild(btnQuit);
const btnCancel = document.createElement('button');
btnCancel.className = 'choice-btn';
btnCancel.innerHTML = '<strong>Reprendre la Partie</strong>';
btnCancel.onclick = () => {
SFX.click();
closeModal('modal-confirm');
};
acts.appendChild(btnCancel);
openModal('modal-confirm');
}
