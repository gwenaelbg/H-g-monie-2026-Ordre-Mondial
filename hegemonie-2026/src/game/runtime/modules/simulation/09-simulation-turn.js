// Module : 07-simulation-turn.js
// Domaine : Initialisation de campagne, synchronisation HUD, Easter eggs & boucle mensuelle (248 IA)

const MAJOR_PREDEFINED_ORIENTATIONS = {
US: 'droite',
RU: 'souverainiste',
CN: 'communiste',
VN: 'communiste',
VE: 'communiste',
CU: 'communiste',
KP: 'communiste',
NI: 'communiste',
LA: 'communiste'
};
const COMMUNIST_START_IDS = new Set(['CN', 'VN', 'VE', 'CU', 'KP', 'NI', 'LA']);
function syncStartOrientationUI() {
const allowComm = COMMUNIST_START_IDS.has(state.playerId);
const commBtn = document.getElementById('orient-btn-communiste');
if (commBtn) commBtn.style.display = allowComm ? '' : 'none';
if (state.orientation === 'monarchie' || (state.orientation === 'communiste' && !allowComm)) {
state.orientation = MAJOR_PREDEFINED_ORIENTATIONS[state.playerId] || 'centre';
state.regime = state.orientation;
}
document.querySelectorAll('#start-orientations .opt-card').forEach(b => {
b.classList.toggle('active', b.dataset.orient === state.orientation);
});
const noteEl = document.getElementById('start-orient-preset-note');
if (noteEl) {
const preset = MAJOR_PREDEFINED_ORIENTATIONS[state.playerId];
if (preset) {
const def = getCountryDef(state.playerId);
const presetLabel = IDEOLOGY_INFO[preset]?.label || preset;
const curLabel = IDEOLOGY_INFO[state.orientation]?.label || state.orientation;
noteEl.style.display = 'block';
noteEl.innerHTML = state.orientation === preset
? `🏛️ <strong>${def ? def.name : state.playerId}</strong> : orientation prédéfinie au départ (<strong>${presetLabel}</strong>) — modifiable ci-dessous ou en cours de partie.`
: `✏️ <strong>${def ? def.name : state.playerId}</strong> : orientation personnalisée (<strong>${curLabel}</strong> · défaut historique : ${presetLabel}).`;
} else {
noteEl.style.display = 'none';
}
}
}
function selectStartCountry(countryId) {
state.playerId = countryId;
if (MAJOR_PREDEFINED_ORIENTATIONS[countryId]) {
state.orientation = MAJOR_PREDEFINED_ORIENTATIONS[countryId];
} else if (state.orientation === 'communiste' || state.orientation === 'monarchie') {
state.orientation = 'centre';
}
state.regime = state.orientation;
syncStartOrientationUI();
initNationsForStart();
renderStartPreview();
updateAllHUD();
if (typeof markMapDirty === 'function') markMapDirty();
}
let startSearchQuery = '';
function getStartSearchMatches(query) {
const q = (query || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
if (!q) return [];
const starts = [];
const contains = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
const normName = d.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const normCap = (d.capital || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const normId = d.id.toLowerCase();
if (normName.startsWith(q) || normId === q) {
starts.push(d);
} else if (normName.includes(q) || normCap.includes(q)) {
contains.push(d);
}
}
return starts.concat(contains).slice(0, 14);
}
function renderStartQuickPicks() {
const qp = document.getElementById('start-quick-picks');
if (!qp) return;
const q = (startSearchQuery || '').trim();
if (!q) {
qp.innerHTML = '';
qp.style.display = 'none';
return;
}
qp.innerHTML = '';
qp.style.display = 'flex';
const filtered = getStartSearchMatches(q);
if (!filtered.length) {
qp.innerHTML = '<div style="font-size:12px;color:var(--text-muted);padding:6px 8px">Aucun pays trouvé.</div>';
return;
}
filtered.forEach(d => {
const btn = document.createElement('button');
btn.type = 'button';
btn.className = `quick-pick-btn ${d.id === state.playerId ? 'active' : ''}`;
btn.innerHTML = `<span>${d.name}</span><span class="qp-cap">${d.capital}</span>`;
btn.onclick = () => {
SFX.click();
startSearchQuery = '';
const inp = document.getElementById('start-search-input');
if (inp) inp.value = '';
selectStartCountry(d.id);
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(d.id);
};
qp.appendChild(btn);
});
}
function renderStartPreview() {
const def = getCountryDef(state.playerId);
if (!def) return;
syncStartOrientationUI();
const startFlag = document.getElementById('start-flag');
const fctx = startFlag.getContext('2d');
fctx.clearRect(0, 0, startFlag.width, startFlag.height);
paintFlagToCanvas(startFlag, def.id, state.orientation);
const contDef = CONTINENTS_MAP[def.continent];
document.getElementById('start-country-name').textContent = def.name;
const tierEl = document.getElementById('start-country-tier');
const dynTier = computeDynamicNationTier(def.id);
const startRankList = getSortedRanking();
const estRank = startRankList.findIndex(r => r.id === def.id) + 1;
const estScore = startRankList[estRank - 1]?.score || getPowerScore(def.id);
tierEl.textContent = `${dynTier.label}${estRank > 0 ? ` · #${estRank}` : ''}`;
tierEl.className = `tier-badge ${dynTier.id}`;
document.getElementById('start-country-meta').textContent =
`${def.capital} · ${def.palace} · ${contDef ? contDef.name : ''} · Puissance ${estScore}`;
document.getElementById('start-country-desc').textContent = def.desc;
const traitBox = document.getElementById('start-passive-trait');
if (traitBox && def.passiveTrait) {
traitBox.innerHTML = `
<span class="trait-badge-icon">${def.passiveTrait.icon}</span>
<div>
<span class="trait-badge-title">Trait Unique · ${def.passiveTrait.name}</span>
<span>${def.passiveTrait.desc}</span>
</div>
          `;
}
document.querySelectorAll('#start-scenarios .opt-card').forEach(b => {
b.classList.toggle('active', b.dataset.scenario === state.scenario);
});
const baseForPreview = state.scenario === 'fragmented'
? { pop: 56, pib: 56, pouv: 56, bud: 56, arm: 56 }
: def.baseStats;
const previewStats = computeStartingStats(baseForPreview, state.orientation);
const grid = document.getElementById('start-stats-grid');
grid.innerHTML = [
['Pop.', previewStats.pop],
['PIB', previewStats.pib],
['Pouvoir', previewStats.pouv],
['Budget', previewStats.bud],
['Armée', previewStats.arm]
].map(([lbl, val]) => `<div class="stat-mini-cell"><span>${lbl}</span><strong class="tabular">${val}%</strong></div>`).join('');
renderStartQuickPicks();
}
function computeStartingStats(base, orient) {
const s = { ...base };
if (orient === 'extreme_gauche') { s.pop += 6; s.pouv += 7; s.bud -= 4; s.pib -= 2; s.arm -= 2; }
else if (orient === 'gauche') { s.pop += 4; s.pouv += 5; s.bud -= 3; s.arm -= 1; }
else if (orient === 'centre') { s.pib += 3; s.pop += 2; s.bud += 1; s.arm -= 1; }
else if (orient === 'droite') { s.bud += 5; s.pib += 3; s.arm += 2; s.pouv -= 4; }
else if (orient === 'souverainiste') { s.arm += 7; s.pop += 3; s.pib -= 3; s.bud -= 2; }
else if (orient === 'communiste') { s.pouv += 5; s.arm += 4; s.bud += 1; s.pib -= 4; }
for (const k in s) s[k] = clamp(s[k], 15, 92);
return s;
}
function shuffleIndices(len) {
const arr = Array.from({ length: len }, (_, i) => i);
for (let i = arr.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[arr[i], arr[j]] = [arr[j], arr[i]];
}
return arr;
}
function countActiveAiTradePairs() {
const seen = new Set();
if (!state || !state.nations) return 0;
for (const id in state.nations) {
if (id === state.playerId) continue;
const n = state.nations[id];
if (!n || isNationConquered(n) || !Array.isArray(n.aiTradePacts)) continue;
for (let i = 0; i < n.aiTradePacts.length; i++) {
const pid = n.aiTradePacts[i];
if (!pid || pid === state.playerId || pid === id) continue;
const kA = id < pid ? id : pid;
const kB = id < pid ? pid : id;
seen.add(`${kA}|${kB}`);
}
}
return seen.size;
}
function pruneAndCapAiTradePacts(maxGlobalPairs = 22, maxPerNation = 2) {
if (!state || !state.nations) return;
const warSet = new Set();
if (Array.isArray(state.wars)) {
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if (!w || !w.attacker || !w.defender) continue;
const kA = w.attacker < w.defender ? w.attacker : w.defender;
const kB = w.attacker < w.defender ? w.defender : w.attacker;
warSet.add(`${kA}|${kB}`);
}
}
const pairMap = new Map();
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
if (id === state.playerId || isNationConquered(n)) {
n.aiTradePacts = [];
continue;
}
if (!Array.isArray(n.aiTradePacts)) {
n.aiTradePacts = [];
continue;
}
const econA = n.economy ?? 50;
const stabA = n.stability ?? 50;
if (econA < 35 || stabA < 32) {
n.aiTradePacts = [];
continue;
}
for (let i = 0; i < n.aiTradePacts.length; i++) {
const pid = n.aiTradePacts[i];
if (!pid || pid === id || pid === state.playerId) continue;
const pn = state.nations[pid];
if (!pn || isNationConquered(pn)) continue;
const econB = pn.economy ?? 50;
const stabB = pn.stability ?? 50;
if (econB < 35 || stabB < 32) continue;
const kA = id < pid ? id : pid;
const kB = id < pid ? pid : id;
const pk = `${kA}|${kB}`;
if (warSet.has(pk) || pairMap.has(pk)) continue;
pairMap.set(pk, { a: kA, b: kB, score: econA + econB + (stabA + stabB) * 0.4 });
}
n.aiTradePacts = [];
}
const sortedPairs = Array.from(pairMap.values()).sort((x, y) => y.score - x.score);
const deg = Object.create(null);
let kept = 0;
for (let i = 0; i < sortedPairs.length && kept < maxGlobalPairs; i++) {
const p = sortedPairs[i];
if ((deg[p.a] || 0) >= maxPerNation || (deg[p.b] || 0) >= maxPerNation) continue;
const nA = state.nations[p.a];
const nB = state.nations[p.b];
if (!nA || !nB) continue;
nA.aiTradePacts.push(p.b);
nB.aiTradePacts.push(p.a);
deg[p.a] = (deg[p.a] || 0) + 1;
deg[p.b] = (deg[p.b] || 0) + 1;
kept++;
}
}
const DEFAULT_CONTINENT_PACTS = { EU: false, NA: false, SA: false, AF: false, AS: false, OC: false };
function getSharedArmyLoyalty() {
if (typeof state.armyLoyalty === 'number' && Number.isFinite(state.armyLoyalty)) {
return clamp(Math.round(state.armyLoyalty), 15, 95);
}
const fallback = clamp(Math.round(35 + (state.stats?.arm || 50) * 0.45 + (state.stats?.pop || 40) * 0.25), 25, 92);
state.armyLoyalty = fallback;
return fallback;
}
function setSharedArmyLoyalty(val) {
const next = clamp(Math.round(Number(val) || 60), 15, 95);
state.armyLoyalty = next;
if (state.revolution && typeof state.revolution === 'object') state.revolution.armyLoyalty = next;
if (state.civilWar && typeof state.civilWar === 'object') state.civilWar.armyLoyalty = next;
return next;
}
function syncSuperpowersFromNations() {
if (!state.superpowers || typeof state.superpowers !== 'object') {
state.superpowers = { US: 50, RU: 50, CN: 50 };
}
const spIds = ['US', 'RU', 'CN'];
for (let i = 0; i < spIds.length; i++) {
const sp = spIds[i];
const n = state.nations && state.nations[sp];
if (sp === state.playerId || !n || isNationConquered(n)) {
state.superpowers[sp] = null;
} else if (typeof n.relWithPlayer === 'number') {
state.superpowers[sp] = clamp(Math.round(n.relWithPlayer), 0, 100);
}
}
return state.superpowers;
}
function syncPlayerStateConsistency() {
if (!state || !state.stats) return;
const effRegime = state.regime || state.orientation || 'centre';
state.regime = effRegime;
state.orientation = effRegime;
if (!state.continentPacts || typeof state.continentPacts !== 'object') {
state.continentPacts = { ...DEFAULT_CONTINENT_PACTS };
} else {
for (const ck in DEFAULT_CONTINENT_PACTS) {
if (typeof state.continentPacts[ck] !== 'boolean') state.continentPacts[ck] = false;
}
}
const loyalty = getSharedArmyLoyalty();
setSharedArmyLoyalty(loyalty);
const pn = state.nations && state.nations[state.playerId];
if (pn) {
pn.economy = clamp(Math.round(state.stats.pib ?? pn.economy ?? 50), 0, 100);
pn.budget = clamp(Math.round(state.stats.bud ?? pn.budget ?? 50), 0, 100);
pn.army = clamp(Math.round(state.stats.arm ?? pn.army ?? 50), 0, 100);
pn.stability = clamp(Math.round(state.stats.pop ?? pn.stability ?? 50), 0, 100);
pn.ideology = effRegime;
pn.relWithPlayer = null;
pn.allyWithPlayer = false;
pn.hostileToPlayer = false;
}
syncSuperpowersFromNations();
}
function startGame() {
SFX.election();
const def = getCountryDef(state.playerId);
if (state.orientation === 'monarchie' || (state.orientation === 'communiste' && !COMMUNIST_START_IDS.has(state.playerId))) {
state.orientation = MAJOR_PREDEFINED_ORIENTATIONS[state.playerId] || 'centre';
}
state.started = true;
state.ended = false;
state.turn = 1;
state.regime = state.orientation;
const startBase = state.scenario === 'fragmented'
? { pop: 56, pib: 56, pouv: 56, bud: 56, arm: 56 }
: def.baseStats;
state.stats = computeStartingStats(startBase, state.orientation);
state.campaignRules = {
ironman: Boolean(document.getElementById('rule-ironman')?.checked),
noNukes: Boolean(document.getElementById('rule-nonukes')?.checked),
freeDiplomacy: Boolean(document.getElementById('rule-freediplo')?.checked),
bonusTreasury: Boolean(document.getElementById('rule-bonustreasury')?.checked)
};
if (state.campaignRules.bonusTreasury) {
state.stats.bud = clamp(state.stats.bud + 20);
}
state.statFrac = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
state.fiscalPolicy = 'balanced';
state.military = { chief: null, corps: [], doctrine: null, doctrineCooldown: 0 };
state.prevStats = { ...state.stats };
state._hudLastStats = { ...state.stats };
state.nukeUsed = false;
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedInfra = null;
state.inspectedHub = null;
state.hoverInfraId = null;
state.hoverTradeHub = null;
state.inspectedVehicle = null;
state.cyberDefense = 1;
state.rndFreezeTurns = 0;
state.infraStatus = {};
state.portStatus = {};
state.operatorEspionage = {};
state.customInfra = [];
state.monetary = createDefaultMonetaryState();
state.activeChallenge = null;
state.warsDeclared = 0;
state.tradeTelemetry = { sea: 0, air: 0, rail: 0, fluidity: 100, monthlyPib: 0, monthlyBud: 0, embargoedCount: 0 };
state.inspTab = 'diplo';
const initArmyLoyalty = clamp(Math.round(35 + state.stats.arm * 0.45 + state.stats.pop * 0.25), 25, 92);
state.armyLoyalty = initArmyLoyalty;
state.revolution = { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 0, armyLoyalty: initArmyLoyalty, actionUsedTurn: -1, repressCount: 0, factionName: '', targetRegime: '' };
state.endlessMode = false;
state.civilWar = { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste', progress: 0, armyLoyalty: initArmyLoyalty, actionUsedTurn: -1, factionName: '', foreignBacker: null, alliedAid: false, casualties: 0, turnsActive: 0, cooldown: 0 };
state.forcedCivilFlipUsed = false;
state.parliamentMajority = state.regime === 'centre' ? 60 : state.regime === 'droite' ? 56 : 54;
state.censureCooldown = 0;
state.activeProject = null;
state.lastProjectYear = null;
state.completedProjects = [];
state.research = { active: null, completed: [] };
state.rndDiscount = { pct: 0, turnsLeft: 0 };
state.federation = null;
state.formedNation = null;
state.customNationName = '';
state.energyCrisis = { active: false, source: '', turnsLeft: 0 };
state.pendingRefugeeCard = null;
state.refugeeCooldown = 0;
state.pendingDiploOffer = null;
state.diploOfferCooldown = 4;
state.defconTension = state.scenario === 'powderkeg'
? 52
: (state.difficulty === 'hard' ? 30 : state.difficulty === 'easy' ? 14 : 20);
if (state.campaignRules && state.campaignRules.noNukes && state.defconTension > 76) state.defconTension = 76;
state.defcon = computeDefconFromTension(state.defconTension);
state.lastNuclearCrisisTurn = -20;
state.defconSystem = typeof createDefaultDefconSystem === 'function' ? createDefaultDefconSystem(state.playerId, state.defconTension) : null;
state.softPower = state.scenario === 'fragmented' ? 42 : (def.tier === 'superpuissance' ? 54 : def.tier === 'grande' ? 46 : 38);
state.unCooldown = 0;
state.councilCooldowns = {};
state.continentPacts = { ...DEFAULT_CONTINENT_PACTS };
state.playerBlockadedTurns = 0;
state.straitBlockades = {};
state.logisticsEvents = [];
state.newspaper = [];
state.unreadNews = 0;
state.wars = [];
state.warHistory = [];
state.worldCrises = [];
_peaceConferenceQueue = [];
_warUiExpandedIds.clear();
_warUiShowAll = false;
state.worldCrisisCooldown = state.scenario === 'powderkeg' ? 3 : 6;
state.mapAnimations = [];
state.shockwaves = [];
state.mapMode = 'political';
setMapPreset('world');
syncMapModeUI();
updateMapLegend();
state.trophies = {
contagionWins: 0, tradePacts: 0, alliancesFormed: 0, revolutionsSurvived: 0,
electionsWon: 0, regimeSwitches: 0, civilWarsWon: 0, partitionsWon: 0,
worldCrisesHandled: 0, vassalsCreated: 0, federationsProclaimed: 0, projectsCompleted: 0,
spyOpsWon: 0, unResolutionsPassed: 0, debtVassals: 0, shockwavesSurvived: 0,
formablesProclaimed: 0, dynasticMarriages: 0, totalAnnexations: 0, techsResearched: 0,
warsWon: 0, pocketsLiquidated: 0,
easterEggFound: false, easterVaticanRome: false, easterMonacoFrance: false,
easterLiechtenstein81: false, easterDavidGoliath: false, firstOnMars: false, firstInterstellar: false
};
state.market = createDefaultMarket();
state.spaceProgram = createDefaultSpaceProgram();
state.mapSnapshots = [];
state.threatLevel = 0;
state._aiBatchCursor = 0;
state.ctxEventCooldowns = {};
state.prevRankMap = {};
state.selectedWarId = null;
state.hoverWarId = null;
state.lastEndSummary = null;
state._knownUnlockedCouncils = null;
state.militaryStats = { civilWarCasualties: 0 };
state.pantheonRecorded = false;
state.pantheonVictoryRecorded = false;
state.macroHistory = [];
state.currentCard = null;
AntiCheat.reset();
initBlocsForStart();
state.easterEggsSeen = {};
if (typeof _microTapClaimed !== 'undefined') _microTapClaimed.clear();
if (typeof _microTapLastId !== 'undefined') { _microTapLastId = null; _microTapCount = 0; _microTapTs = 0; }
state.chronicle = [];
state.spCooldowns = { US: 0, RU: 0, CN: 0 };
initNationsForStart();
syncPlayerStateConsistency();
syncAllNationIdeologicalNames();
refreshDynamicNationTiers(false);
state.debt = createDefaultDebtState(state.playerId);
state.corporate = createDefaultCorporateState(state.playerId);
if (typeof applyIdeologyToCorporations === 'function') applyIdeologyToCorporations(state.regime, true);
recomputeCorporateIndex(null, { calibrateBaseline: true });
state.corpHistory = [state.corporate.points];
state.debtHistory = [state.debt.ratioPct];
state.sovereignFundLevel = 0;
state.nationalFocus = null;
state.missions = [];
state.missionsCompleted = 0;
state.lastStandUsed = false;
state.customFlagsByIdeology = {};
state.customSoundsByIdeology = typeof IdeologyAudioManager !== 'undefined' ? IdeologyAudioManager.getCustomMetaSnapshot() : {};
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.stop(0.25);
IdeologyAudioManager.hideRegimeChangeBanner();
}
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
state.campaignArc = typeof createDefaultCampaignArc === 'function' ? createDefaultCampaignArc() : { eraIndex: 0, unlockedEras: [0], lastEraTurn: 1 };
state.momentum = typeof createDefaultMomentumState === 'function' ? createDefaultMomentumState() : { streak: 0, bestStreak: 0, goldenAgeTurns: 0, goldenAgesTriggered: 0, lastGainReason: '' };
state.worldFirstTechs = {};
ensureStrategicMissions();
let scenarioBanner = 'Ordre Multipolaire 2026';
if (state.scenario === 'powderkeg') {
scenarioBanner = 'Poudrière Mondiale (DEFCON 3)';
for (const id in state.nations) {
if (id === state.playerId) continue;
const n = state.nations[id];
n.relWithPlayer = clamp((n.relWithPlayer ?? 52) - 10, 14, 78);
n.army = clamp(n.army + 6, 30, 96);
}
const flashPairs = [
['RU', 'UA'],
['RU', 'PL'],
['IN', 'PK'],
['IL', 'IR'],
['CN', 'JP'],
['MA', 'DZ'],
['TR', 'IR'],
['CO', 'VE']
];
let spawned = 0;
for (const [attId, defId] of flashPairs) {
if (spawned >= 2) break;
if (attId === state.playerId || defId === state.playerId) continue;
if (state.wars.some(w => w.attacker === attId || w.defender === attId || w.attacker === defId || w.defender === defId)) continue;
state.wars.push({
id: `war_init_${attId}_${defId}`,
attacker: attId,
defender: defId,
progress: 38,
playerDeployment: 0,
supply: 86,
supplyBlocked: false,
airliftCooldown: 0,
posture: 'balanced',
isAIvsAI: true
});
spawned++;
}
} else if (state.scenario === 'fragmented') {
scenarioBanner = 'Monde Fragmenté (Bac à sable équilibré)';
for (const id in state.nations) {
const n = state.nations[id];
if (id !== state.playerId) {
n.economy = 54 + (id.charCodeAt(0) % 7);
n.army = 54 + (id.charCodeAt(1) % 7);
n.stability = 55 + ((id.charCodeAt(0) + id.charCodeAt(1)) % 7);
n.budget = 54 + (id.charCodeAt(0) % 6);
n.relWithPlayer = 50;
n.allyWithPlayer = false;
n.defensePactWithPlayer = false;
n.researchPactWithPlayer = false;
n.hostileToPlayer = false;
n.aiAllies = [];
n.aiDefensePacts = [];
n.aiTradePacts = [];
}
}
}
syncPlayerStateConsistency();
if (state.scenario !== 'fragmented') {
const initialGlobalTradePairs = [
// Principales économies européennes & marché unique
['DE', 'FR'], ['DE', 'NL'], ['DE', 'IT'], ['DE', 'PL'], ['DE', 'BE'], ['DE', 'ES'], ['DE', 'AT'], ['DE', 'CH'],
['FR', 'IT'], ['FR', 'ES'], ['FR', 'BE'], ['FR', 'NL'], ['FR', 'PL'], ['FR', 'UK'],
['IT', 'ES'], ['IT', 'NL'], ['IT', 'CH'], ['IT', 'US'],
['ES', 'PT'], ['ES', 'UK'], ['ES', 'NL'],
['NL', 'BE'], ['NL', 'UK'], ['NL', 'CN'],
['BE', 'UK'], ['PL', 'CZ'], ['PL', 'UK'],
// Grands axes transatlantiques, indo-pacifiques et mondiaux
['US', 'UK'], ['US', 'DE'], ['US', 'CA'], ['US', 'MX'], ['US', 'JP'], ['US', 'KR'], ['US', 'BR'],
['UK', 'IN'], ['CN', 'DE'], ['CN', 'AU'], ['CN', 'SA'], ['CN', 'SG'], ['CN', 'JP'],
['IN', 'AE'], ['JP', 'KR'], ['BR', 'AR'], ['TR', 'EG'], ['ZA', 'IN']
];
for (let ti = 0; ti < initialGlobalTradePairs.length; ti++) {
const [aId, bId] = initialGlobalTradePairs[ti];
if (aId === state.playerId || bId === state.playerId) continue;
const nA = state.nations[aId];
const nB = state.nations[bId];
if (!nA || !nB) continue;
if (state.wars.some(w => (w.attacker === aId && w.defender === bId) || (w.attacker === bId && w.defender === aId))) continue;
if (!nA.aiTradePacts.includes(bId)) nA.aiTradePacts.push(bId);
if (!nB.aiTradePacts.includes(aId)) nB.aiTradePacts.push(aId);
}
}
state.history = [{ turn: 1, ...state.stats }];
recordMacroHistoryPoint(true);
state.deckIndices = shuffleIndices(DECISION_CARDS.length);
state.urgentIndices = shuffleIndices(URGENT_DISPATCHES.length);
if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
refreshDynamicNationTiers(false);
syncPlayerCouncilSeats(true);
if (typeof resetMapVisualCaches === 'function') resetMapVisualCaches();
else if (typeof markMapDirty === 'function') markMapDirty();
captureRankSnapshot();
captureMapSnapshot(true);
AntiCheat.syncShadow();
if (typeof setActiveSessionFlag === 'function') setActiveSessionFlag(true);
closeStatPopover();
applyRegimeTheme();
document.body.classList.remove('mode-start-map');
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.remove('open');
document.body.classList.remove('on-main-menu');
document.getElementById('main-menu').classList.add('hidden');
document.getElementById('start').classList.add('hidden');
if (typeof wakeMapLoop === 'function') wakeMapLoop();
spawnShockwave(state.playerId, '#0A84FF', 130);
const pInitName = getPlayerDisplayName();
const pInitWithArticle = formatCountryWithArticle(pInitName);
const pInitMidSentence = formatCountryWithArticle(pInitName, { capitalize: false });
const pInitPalace = formatPlaceWithArticle(def.palace);
addChronicle(`${pInitWithArticle} (${def.tierLabel} · ${scenarioBanner}) inaugure son mandat (${IDEOLOGY_INFO[state.regime].short}) depuis ${pInitPalace}.`, 'info');
if (typeof seedInitialCorporateTechFeed === 'function') seedInitialCorporateTechFeed();
publishNewsArticle(
'INVESTITURE MONDIALE',
`${pInitName} : un nouveau cap stratégique (${scenarioBanner})`,
`Sous l’impulsion du ${getLeaderTitle()} (${IDEOLOGY_INFO[state.regime].label}), ${pInitMidSentence} entame un nouveau mandat face à 248 puissances autonomes. Trait national actif : ${def.passiveTrait ? `${def.passiveTrait.icon} ${def.passiveTrait.name}` : def.specialty}.`,
state.scenario === 'powderkeg'
);
setTicker(`INVESTITURE MONDIALE : ${pInitWithArticle} entre sur l’échiquier mondial (${scenarioBanner}).`);
drawNextCard();
performAutoSave(state.campaignRules && state.campaignRules.ironman ? 'Ironman T1' : 'Début de campagne', true);
updateAllHUD();
if (typeof setBottomSheetState === 'function' && window.innerWidth <= 850) setBottomSheetState('collapsed');
if (typeof updateSheetPeekSummary === 'function') updateSheetPeekSummary();
refreshMainMenuUI();
if (typeof syncMapCanvasMetrics === 'function') requestAnimationFrame(() => syncMapCanvasMetrics());
if (typeof maybeShowFirstCampaignTutBanner === 'function') maybeShowFirstCampaignTutBanner();
}
function resetToStartScreen(goToMainMenu = false) {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
if (typeof IdeologyAudioManager.onEnterMenu === 'function') IdeologyAudioManager.onEnterMenu();
else {
IdeologyAudioManager.stop(0.35);
IdeologyAudioManager.hideRegimeChangeBanner();
}
}
if (typeof SFX.applyAmbientParams === 'function') SFX.applyAmbientParams();
if (typeof setActiveSessionFlag === 'function') setActiveSessionFlag(false);
if (typeof stopInteractiveTour === 'function') stopInteractiveTour(true);
state.started = false;
state.ended = false;
state.turn = 1;
const _resetBaseDef = typeof getCountryDef === 'function' ? getCountryDef(state.playerId) : null;
state.stats = _resetBaseDef && _resetBaseDef.baseStats
? { ..._resetBaseDef.baseStats }
: { pop: 50, pib: 50, pouv: 50, bud: 50, arm: 50 };
state.statFrac = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
state.fiscalPolicy = 'balanced';
state.military = { chief: null, corps: [], doctrine: null, doctrineCooldown: 0 };
state.prevStats = null;
state._hudLastStats = null;
state.nukeUsed = false;
state.wars = [];
state.warHistory = [];
state.warsDeclared = 0;
state.worldCrises = [];
_peaceConferenceQueue = [];
_warUiExpandedIds.clear();
_warUiShowAll = false;
state.mapAnimations = [];
state.shockwaves = [];
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedInfra = null;
state.inspectedHub = null;
state.hoverInfraId = null;
state.hoverTradeHub = null;
state.inspectedVehicle = null;
state.cyberDefense = 1;
state.rndFreezeTurns = 0;
state.infraStatus = {};
state.portStatus = {};
state.operatorEspionage = {};
state.customInfra = [];
state.monetary = typeof createDefaultMonetaryState === 'function' ? createDefaultMonetaryState() : state.monetary;
state.activeChallenge = null;
state.tradeTelemetry = { sea: 0, air: 0, rail: 0, fluidity: 100, monthlyPib: 0, monthlyBud: 0, embargoedCount: 0 };
state.armyLoyalty = 76;
state.revolution = { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 0, armyLoyalty: 76 };
state.endlessMode = false;
state.civilWar = { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste', progress: 0, armyLoyalty: 76 };
state.forcedCivilFlipUsed = false;
state.activeProject = null;
state.lastProjectYear = null;
state.completedProjects = [];
state.research = { active: null, completed: [] };
state.rndDiscount = { pct: 0, turnsLeft: 0 };
state.federation = null;
state.formedNation = null;
state.customNationName = '';
state.customFlagsByIdeology = {};
state.nationalFocus = null;
state.missions = [];
state.missionsCompleted = 0;
state.lastStandUsed = false;
state.worldFirstTechs = {};
state.spCooldowns = { US: 0, RU: 0, CN: 0 };
state.superpowers = { US: 50, RU: 50, CN: 50 };
state.campaignArc = typeof createDefaultCampaignArc === 'function' ? createDefaultCampaignArc() : { eraIndex: 0, unlockedEras: [0], lastEraTurn: 1 };
state.momentum = typeof createDefaultMomentumState === 'function' ? createDefaultMomentumState() : { streak: 0, bestStreak: 0, goldenAgeTurns: 0, goldenAgesTriggered: 0, lastGainReason: '' };
state.energyCrisis = { active: false, source: '', turnsLeft: 0 };
state.pendingRefugeeCard = null;
state.pendingDiploOffer = null;
state.diploOfferCooldown = 4;
state.defconTension = 14;
state.defcon = 5;
state.defconSystem = null;
state.softPower = 40;
state.unCooldown = 0;
state.councilCooldowns = {};
state._knownUnlockedCouncils = null;
state.continentPacts = { ...DEFAULT_CONTINENT_PACTS };
state.playerBlockadedTurns = 0;
state.straitBlockades = {};
state.logisticsEvents = [];
state.newspaper = [];
state.unreadNews = 0;
state.autonomyMetropole = null;
state.blocs = [];
state.market = createDefaultMarket();
state.spaceProgram = createDefaultSpaceProgram();
if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
state.mapSnapshots = [];
state.threatLevel = 0;
state._aiBatchCursor = 0;
state.ctxEventCooldowns = {};
state.prevRankMap = {};
state.selectedWarId = null;
state.hoverWarId = null;
state.lastEndSummary = null;
state.militaryStats = { civilWarCasualties: 0 };
state.pantheonRecorded = false;
state.pantheonVictoryRecorded = false;
state.macroHistory = [];
state.currentCard = null;
AntiCheat.reset();
stopTimelapsePlayback();
state.easterEggsSeen = {};
if (typeof _microTapClaimed !== 'undefined') _microTapClaimed.clear();
if (typeof _microTapLastId !== 'undefined') { _microTapLastId = null; _microTapCount = 0; _microTapTs = 0; }
state.mapMode = 'political';
setMapPreset('world');
syncMapModeUI();
updateMapLegend();
if (MAJOR_PREDEFINED_ORIENTATIONS[state.playerId]) {
state.orientation = MAJOR_PREDEFINED_ORIENTATIONS[state.playerId];
} else if (state.orientation === 'monarchie' || state.orientation === 'communiste') {
state.orientation = 'centre';
}
state.regime = state.orientation;
closeStatPopover();
applyRegimeTheme();
initNationsForStart();
syncSuperpowersFromNations();
if (typeof refreshDynamicNationTiers === 'function') refreshDynamicNationTiers(false);
if (typeof resetMapVisualCaches === 'function') resetMapVisualCaches();
else if (typeof markMapDirty === 'function') markMapDirty();
closeAllModals();
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.remove('open');
if (goToMainMenu) {
document.body.classList.remove('mode-start-map');
document.body.classList.add('on-main-menu');
document.body.classList.remove('mob-inspector-open');
document.getElementById('start').classList.add('hidden');
document.getElementById('main-menu').classList.remove('hidden');
} else {
document.body.classList.remove('on-main-menu');
document.body.classList.remove('mob-inspector-open');
document.body.classList.add('mode-start-map');
document.getElementById('main-menu').classList.add('hidden');
document.getElementById('start').classList.remove('hidden');
if (typeof wakeMapLoop === 'function') wakeMapLoop();
}
renderStartPreview();
updateJournalBadge();
updateAllHUD();
if (typeof closeMobileMoreSheet === 'function') closeMobileMoreSheet();
if (typeof updateSheetPeekSummary === 'function') updateSheetPeekSummary();
refreshMainMenuUI();
if (typeof syncMapCanvasMetrics === 'function') requestAnimationFrame(() => syncMapCanvasMetrics());
}
const GAUGE_GRADIENTS = {
pop: 'linear-gradient(90deg, #ff375f, #ff453a)',
pib: 'linear-gradient(90deg, #0a84ff, #64d2ff)',
pouv: 'linear-gradient(90deg, #30d158, #6ee7b7)',
bud: 'linear-gradient(90deg, #32ade6, #5ac8fa)',
arm: 'linear-gradient(90deg, #ff9f0a, #ffd60a)'
};
const GAUGE_HEX = {
pop: '#FF453A',
pib: '#0A84FF',
pouv: '#30D158',
bud: '#32ADE6',
arm: '#FF9F0A'
};
function spawnGaugeFloat(key, delta) {
if (!delta) return;
const box = document.getElementById(`gauge-box-${key}`);
if (!box) return;
const tag = document.createElement('span');
tag.className = `gauge-float ${delta > 0 ? 'pos' : 'neg'}`;
tag.textContent = `${delta > 0 ? '+' : ''}${delta}`;
box.appendChild(tag);
setTimeout(() => tag.remove(), 1100);
}
function clearGaugeHoverPulse() {
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
const el = document.getElementById(`gauge-box-${k}`);
if (el) el.classList.remove('gauge-pulse', 'gauge-pulse-pos', 'gauge-pulse-neg');
});
}
function setGaugeHoverPulse(fx) {
clearGaugeHoverPulse();
if (!fx) return;
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
const v = fx[k];
if (v) {
const el = document.getElementById(`gauge-box-${k}`);
if (el) {
el.classList.add('gauge-pulse', v > 0 ? 'gauge-pulse-pos' : 'gauge-pulse-neg');
}
}
}
}
function computeGaugeDiagnostics(key) {
const val = state.stats[key] ?? 0;
const label = GAUGE_LABELS_FR[key] || key.toUpperCase();
const accent = GAUGE_HEX[key] || '#0A84FF';
let status = { text: 'Stable', color: '#0A84FF' };
if (val <= 0) status = { text: 'Effondrement (0 %)', color: '#FF453A' };
else if (val < 15) status = { text: 'Critique', color: '#FF453A' };
else if (val < 35) status = { text: 'Fragile', color: '#FF9F0A' };
else if (val >= 70) status = { text: 'Optimal', color: '#30D158' };
const effects = [];
let annexCount = 0;
let vassalCount = 0;
let tradePartners = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (n.tradeWithPlayer && !isNationConquered(n)) tradePartners++;
const isDirectAnnex = n.annexedBy === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && (!n.partition.modes || n.partition.modes[state.playerId] !== 'vassal'));
const isPlayerVassal = n.vassalOf === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && n.partition.modes && n.partition.modes[state.playerId] === 'vassal');
if (isDirectAnnex) annexCount++;
else if (isPlayerVassal) vassalCount++;
}
const playerWars = state.wars.filter(w => !w.isAIvsAI);
let warBud = 0, warPib = 0, warArm = 0;
playerWars.forEach(w => {
const uk = computePlayerWarUpkeep(w.playerDeployment || 45, playerWars.length, w.posture || 'balanced');
warBud += uk.budCost;
warPib += uk.pibCost;
warArm += uk.armWear;
});
const sanctionsCount = ['US', 'RU', 'CN'].filter(sp =>
sp !== state.playerId && state.nations[sp] && !isNationConquered(state.nations[sp]) && state.nations[sp].relWithPlayer < 25
).length;
const hasCorridor = state.completedProjects.includes('corridor');
const hasQuantum = state.completedProjects.includes('ai_quantum');
const actConts = getActiveContinents();
const fiscalDef = FISCAL_POLICIES_DEF.find(f => f.id === state.fiscalPolicy) || FISCAL_POLICIES_DEF[1];
const chiefDef = MILITARY_CHIEFS_DEF.find(c => c.id === state.military?.chief);
const doctrineDef = MILITARY_DOCTRINES_DEF.find(d => d.id === state.military?.doctrine);
const pTrait = getPlayerTrait();
if (pTrait) {
effects.push({ text: `${pTrait.icon} Trait National (${pTrait.name}) : ${pTrait.desc}`, kind: 'pos' });
}
if (key === 'pop') {
if (state.fiscalPolicy === 'austerity') effects.push({ text: 'Politique Fiscale (Austérité) : -1,0 % / mois', kind: 'neg' });
else if (state.fiscalPolicy === 'balanced') effects.push({ text: 'Politique Fiscale (Équilibre) : +0,2 % / mois', kind: 'pos' });
if (doctrineDef && doctrineDef.id === 'tech_air') effects.push({ text: 'Doctrine Supériorité Tech/Air : pertes de popularité en guerre réduites (-60 %)', kind: 'pos' });
if (state.federation) effects.push({ text: `${state.federation.name} : supprime les révoltes en zones annexées`, kind: 'pos' });
else if (annexCount > 0 && val < 42) effects.push({ text: `Zones annexées (${annexCount}) : risque de révolte 🔥 (-3 % / tour sous 42 %)`, kind: 'neg' });
if (!IDEOLOGY_INFO[state.regime].radical && state.parliamentMajority < 35) effects.push({ text: `Majorité parlementaire faible (${state.parliamentMajority} %)`, kind: 'neg' });
if (state.stats.pib >= 75 && val < 30) effects.push({ text: 'Alerte « Bulle Spéculative » : croissance sans soutien civique', kind: 'neg' });
if (state.regime === 'monarchie') {
const monPopPos = (state.stats?.pouv ?? 50) >= 45;
effects.push({ text: monPopPos ? 'Monarchie Souveraine : légitimité dynastique (+0,25 % / mois)' : 'Monarchie (Pouv < 45 %) : grogne populaire (-0,25 % / mois)', kind: monPopPos ? 'pos' : 'neg' });
}
if (state.formedNation?.perks?.pop) effects.push({ text: `${state.formedNation.name} : +${state.formedNation.perks.pop} % / mois`, kind: 'pos' });
const rndTotPop = getResearchMonthlyTotals().pop;
if (rndTotPop > 0) effects.push({ text: `🔬 R&D Permanente : +${rndTotPop.toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
if (hasTech('soc_civic')) effects.push({ text: '🔬 Pacte Civique & Démocratie Numérique : risque de révolte divisé par 2', kind: 'pos' });
if (state.regime === 'anarchiste') effects.push({ text: 'Assemblées anarchistes : immunité face aux insurrections < 10 %', kind: 'pos' });
} else if (key === 'pib') {
if (state.formedNation?.perks?.pib) effects.push({ text: `${state.formedNation.name} : +${state.formedNation.perks.pib} % / mois`, kind: 'pos' });
const rndTotPib = getResearchMonthlyTotals().pib;
if (rndTotPib > 0) effects.push({ text: `🔬 R&D Permanente : +${rndTotPib.toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
if (state.fiscalPolicy === 'stimulus') effects.push({ text: 'Politique Fiscale (Relance) : +1,4 % / mois', kind: 'pos' });
if (annexCount > 0) effects.push({ text: `${annexCount} territoire(s) annexé(s) : dividendes pondérés (plafond +2,0 % / mois)`, kind: 'pos' });
if (vassalCount > 0) effects.push({ text: `${vassalCount} territoire(s)/vassal(aux) : dividendes pondérés (plafond +2,2 % / mois)`, kind: 'pos' });
if (playerWars.length === 0 && (state.stats?.pib ?? 50) < 38 && (state.stats?.bud ?? 50) >= 34) effects.push({ text: 'Résilience économique en paix : +0,25 % PIB / mois', kind: 'pos' });
if (tradePartners > 0) effects.push({ text: `${tradePartners} pacte(s) commercial(aux) : +${Math.min(3, Math.ceil(tradePartners / 2))} % / 3 mois`, kind: 'pos' });
['EU', 'NA', 'SA', 'AF', 'OC'].forEach(cid => {
if (actConts.includes(cid)) {
const cDef = CONTINENTS_DEF.find(c => c.id === cid);
effects.push({ text: `Bonus ${cDef.name} : ${cDef.bonusDesc}`, kind: 'pos' });
}
});
if (hasCorridor) effects.push({ text: 'Corridor Transcontinental : jusqu’à +3 % / 2 mois', kind: 'pos' });
if (hasQuantum) effects.push({ text: 'Pôle IA & Quantique : +2 % / 2 mois', kind: 'pos' });
if (state.corporate) {
const giants = (state.corporate.companies || []).filter(c => c.size >= 62).length;
effects.push({
text: `📈 ${state.corporate.indexName} (${state.corporate.points.toLocaleString('fr-FR')} pts · ${giants} géant(s)) : Confiance ${Math.round(state.corporate.confidence)} %`,
kind: state.corporate.confidence >= 52 ? 'pos' : state.corporate.confidence < 38 ? 'neg' : 'neu'
});
}
if ((state.sovereignFundLevel || 0) > 0) effects.push({ text: `🏛️ Fonds Souverain (Niv. ${state.sovereignFundLevel}) : +${(state.sovereignFundLevel * 0.4).toFixed(1)} % PIB / 2 mois`, kind: 'pos' });
if (state.debt && typeof getLowDebtBonus === 'function') {
const ldbPib = getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive);
if (ldbPib.pib > 0) {
effects.push({
text: `${ldbPib.icon} Bonus dette basse (${ldbPib.label} · ${state.debt.ratioPct.toFixed(1).replace('.', ',')} % PIB) : +${ldbPib.pib.toFixed(2).replace(/0$/, '').replace('.', ',')} % PIB / mois`,
kind: 'pos'
});
}
}
if (warPib > 0) effects.push({ text: `Effort de guerre (${playerWars.length} front(s)) : -${warPib.toFixed(1).replace('.0', '')} % / mois`, kind: 'neg' });
if (sanctionsCount > 0) effects.push({ text: `Sanctions majeures (${sanctionsCount}) : -${(sanctionsCount * 0.75).toFixed(2).replace(/0$/, '').replace('.', ',')} % / mois`, kind: 'neg' });
if (state.defcon <= 2) effects.push({ text: state.defcon === 1 ? 'DEFCON 1 : choc économique et boursier critique (-1,8 % PIB / mois)' : 'DEFCON 2 : ralentissement mondial (-1 % PIB / 2 mois)', kind: 'neg' });
if (state.defconSystem && state.defconSystem.nuclearWinterTurns > 0) effects.push({ text: `❄️ Hiver Nucléaire (${state.defconSystem.nuclearWinterTurns} mois) : -1,6 % PIB / mois`, kind: 'neg' });
if (state.energyCrisis.active && !actConts.includes('ME')) effects.push({ text: `Pénurie énergétique ⚡ : -${(hasCorridor || hasTech('eco_fusion')) ? 1 : 2} % / mois`, kind: 'neg' });
if (state.regime === 'communiste') effects.push({ text: 'Planification collectiviste : gains PIB freinés (-28 %)', kind: 'neu' });
} else if (key === 'pouv') {
if (state.formedNation?.perks?.pouv) effects.push({ text: `${state.formedNation.name} : +${state.formedNation.perks.pouv} % / mois`, kind: 'pos' });
const rndTotPouv = getResearchMonthlyTotals().pouv;
if (rndTotPouv > 0) effects.push({ text: `🔬 R&D Permanente : +${rndTotPouv.toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
if (state.regime === 'monarchie' && state.stats.pib < 55) effects.push({ text: 'Monarchie (PIB < 55 %) : train de la Cour (-0,5 % / mois)', kind: 'neg' });
if (state.fiscalPolicy === 'stimulus') effects.push({ text: 'Politique Fiscale (Relance) : +0,9 % / mois', kind: 'pos' });
if (state.fiscalPolicy === 'austerity') effects.push({ text: 'Politique Fiscale (Austérité) : -0,5 % / mois', kind: 'neg' });
if (actConts.includes('SA')) effects.push({ text: 'Bonus Amérique du Sud : +2 % Pouvoir d’achat / 2 mois', kind: 'pos' });
if (actConts.includes('AS')) effects.push({ text: 'Bonus Asie : +1 % Pouvoir d’achat / 2 mois', kind: 'pos' });
if (state.energyCrisis.active && !actConts.includes('ME')) effects.push({ text: `Pénurie énergétique ⚡ : -${(hasCorridor || hasTech('eco_fusion')) ? 1 : 2} % / mois`, kind: 'neg' });
if (state.regime === 'communiste') effects.push({ text: 'Bouclier social communiste : pertes réduites de 50 %', kind: 'pos' });
if (state.debt && typeof getLowDebtBonus === 'function') {
const ldbPouv = getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive);
if (ldbPouv.pouv > 0) {
effects.push({
text: `${ldbPouv.icon} Bonus dette basse (${ldbPouv.label} · ${state.debt.ratioPct.toFixed(1).replace('.', ',')} % PIB) : +${ldbPouv.pouv.toFixed(2).replace(/0$/, '').replace('.', ',')} % Pouvoir d’achat / mois`,
kind: 'pos'
});
}
}
if (!IDEOLOGY_INFO[state.regime].radical && val < 35) effects.push({ text: 'Érosion de majorité (-2 % parlement / mois sous 35 %)', kind: 'neg' });
} else if (key === 'bud') {
if (state.formedNation?.perks?.bud) effects.push({ text: `${state.formedNation.name} : +${state.formedNation.perks.bud} % / mois`, kind: 'pos' });
const rndTotBud = getResearchMonthlyTotals().bud;
if (rndTotBud > 0) effects.push({ text: `🔬 R&D Permanente : +${rndTotBud.toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
if (state.regime === 'monarchie' && vassalCount > 0) effects.push({ text: `Tribut royal des vassaux (${vassalCount}) : jusqu’à +0,8 % / mois`, kind: 'pos' });
if (playerWars.length === 0 && state.stats.pib >= 35) {
const surp = state.stats.pib >= 72 ? '1,4' : state.stats.pib >= 52 ? '0,9' : '0,45';
effects.push({ text: `Recettes fiscales de paix (PIB ${state.stats.pib} %) : +${surp} % / mois`, kind: 'pos' });
} else if (playerWars.length > 0 && state.stats.pib >= 55) {
effects.push({ text: `Recettes fiscales de guerre (PIB ${state.stats.pib} %) : +0,35 % / mois`, kind: 'pos' });
}
if (playerWars.length === 0 && state.stats.arm > 74) {
const peaceMilCost = Math.min(0.65, (state.stats.arm - 74) * 0.025).toFixed(2).replace('.', ',');
effects.push({ text: `Entretien d’une armée très lourde en paix (${state.stats.arm} %) : -${peaceMilCost} % / mois`, kind: 'neg' });
}
if (state.fiscalPolicy === 'stimulus') effects.push({ text: `Politique Fiscale (${fiscalDef.name}) : -1,25 % / mois`, kind: 'neg' });
else if (state.fiscalPolicy === 'austerity') effects.push({ text: `Politique Fiscale (${fiscalDef.name}) : +3,2 % / mois`, kind: 'pos' });
else effects.push({ text: 'Politique Fiscale (Équilibre Budgétaire) : +0,8 % / mois', kind: 'pos' });
if (vassalCount > 0) effects.push({ text: `${vassalCount} territoire(s)/vassal(aux) : recettes pondérées (plafond +2,4 % / mois)`, kind: 'pos' });
if (tradePartners > 0) effects.push({ text: `${tradePartners} pacte(s) commercial(aux) : jusqu’à +3,2 % / mois`, kind: 'pos' });
['NA', 'ME', 'OC'].forEach(cid => {
if (actConts.includes(cid)) {
const cDef = CONTINENTS_DEF.find(c => c.id === cid);
effects.push({ text: `Bonus ${cDef.name} : ${cDef.bonusDesc}`, kind: 'pos' });
}
});
if (actConts.includes('AF')) effects.push({ text: 'Bonus Afrique : -25 % sur le coût des Grands Projets', kind: 'pos' });
if (hasCorridor) effects.push({ text: 'Corridor Transcontinental : +1 % / 2 mois', kind: 'pos' });
if (annexCount > 0) effects.push({ text: `Entretien zones annexées (${annexCount}) : coût pondéré (plafond -1,2 % / mois)`, kind: 'neg' });
if (warBud > 0) effects.push({ text: `Coût militaire (${playerWars.length} front(s)) : -${warBud.toFixed(1).replace('.0', '')} % / mois`, kind: 'neg' });
if (sanctionsCount > 0) effects.push({ text: `Sanctions majeures (${sanctionsCount}) : -${(sanctionsCount * 0.35).toFixed(2).replace('.', ',')} % / mois`, kind: 'neg' });
if (chiefDef && chiefDef.id === 'logistician') effects.push({ text: 'Logisticien en Chef : -35 % coût budgétaire de guerre', kind: 'pos' });
if (doctrineDef && doctrineDef.id === 'asymmetric') effects.push({ text: 'Doctrine Guérilla : -45 % coût budgétaire / -40 % coût PIB en guerre', kind: 'pos' });
if (hasTech('mil_hyper')) effects.push({ text: '🔬 Vecteurs Hypersoniques : -20 % coût budgétaire de guerre', kind: 'pos' });
const controlledStraits = getControlledStraits();
if (controlledStraits.length > 0) {
effects.push({ text: `⚓ Détroits stratégiques (${controlledStraits.length}) : +${(controlledStraits.length * 1.5).toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
}
if (state.playerBlockadedTurns > 0) {
effects.push({ text: `🚫 Blocus maritime subi (${state.playerBlockadedTurns} mois) : ravitaillement militaire coupé`, kind: 'neg' });
}
if (state.regime === 'anarchiste') effects.push({ text: 'Décentralisation anarchiste : coûts budgétaires réduits de 30 %', kind: 'pos' });
if (state.activeProject) effects.push({ text: `Chantier actif (${state.activeProject.monthsLeft} mois restants)`, kind: 'neu' });
if (state.research?.active) effects.push({ text: `🔬 Programme R&D en cours (${state.research.active.monthsLeft} mois restants)`, kind: 'neu' });
if (state.debt) {
const ldbBud = typeof getLowDebtBonus === 'function' ? getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive) : { tier: 0, bud: 0 };
if (ldbBud.tier > 0 && ldbBud.bud > 0) {
effects.push({
text: `${ldbBud.icon} Bonus dette basse (${ldbBud.label} · ${state.debt.ratioPct.toFixed(1).replace('.', ',')} % PIB · Note ${state.debt.rating}) : +${ldbBud.bud.toFixed(2).replace(/0$/, '').replace('.', ',')} % Bud/mois`,
kind: 'pos'
});
} else {
const dCost = state.debt.ratioPct > 110 ? Math.min(1.2, ((state.debt.ratioPct - 108) / 85) * ((state.debt.interestRate || 4) / 5.0)).toFixed(1) : '0.0';
effects.push({
text: `🏦 Dette Publique ${state.debt.ratioPct.toFixed(1)} % PIB (Note ${state.debt.rating}) : -${dCost} % Bud/mois`,
kind: state.debt.ratioPct >= 130 ? 'neg' : state.debt.ratioPct <= 70 ? 'pos' : 'neu'
});
}
}
if ((state.sovereignFundLevel || 0) > 0) effects.push({ text: `🏛️ Dividendes Fonds Souverain (Niv. ${state.sovereignFundLevel}) : +${(state.sovereignFundLevel * 0.9).toFixed(1)} % / 2 mois`, kind: 'pos' });
} else if (key === 'arm') {
if (state.formedNation?.perks?.arm) effects.push({ text: `${state.formedNation.name} : +${state.formedNation.perks.arm} % / mois`, kind: 'pos' });
const rndTotArm = getResearchMonthlyTotals().arm;
if (rndTotArm > 0) effects.push({ text: `🔬 R&D Permanente : +${rndTotArm.toFixed(1).replace('.0', '')} % / mois`, kind: 'pos' });
if (hasTech('mil_cyber')) effects.push({ text: '🔬 Commandement Cyber : -15 % usure militaire en guerre', kind: 'pos' });
if (chiefDef) effects.push({ text: `Chef d’État-Major (${chiefDef.name}) : ${chiefDef.role}`, kind: 'pos' });
if (doctrineDef) effects.push({ text: `Doctrine active : ${doctrineDef.name}`, kind: 'pos' });
if (state.military && state.military.corps.length > 0) effects.push({ text: `Corps d’Armée déployés : ${state.military.corps.length} / 3`, kind: 'pos' });
if (actConts.includes('AS')) effects.push({ text: 'Bonus Asie : +2 % Armée / 2 mois', kind: 'pos' });
if (actConts.includes('OC')) effects.push({ text: 'Bonus Océanie : +15 % puissance militaire expéditionnaire', kind: 'pos' });
if (hasQuantum) effects.push({ text: 'Pôle IA & Quantique : +2 % / 2 mois', kind: 'pos' });
if (warArm > 0) effects.push({ text: `Usure des combats (${playerWars.length} front(s)) : -${warArm.toFixed(1).replace('.0', '')} % / mois`, kind: 'neg' });
if (state.regime === 'fasciste') effects.push({ text: 'Régime fasciste : +25 % gains armée & +40 % vitesse d’invasion', kind: 'pos' });
if (state.regime === 'anarchiste') effects.push({ text: 'Milices anarchistes : -30 % efficacité offensive centralisée (-0,15 % / mois si Armée > 62 %)', kind: 'neg' });
if (val >= 75 && state.stats.bud < 45) effects.push({ text: 'Surchauffe militaire : armée lourde face à un budget tendu (-0,35 % Armée / mois)', kind: 'neg' });
}
if (effects.length === 0) {
effects.push({ text: 'Aucun modificateur mensuel passif actif actuellement.', kind: 'neu' });
}
const thresholds = {
pop: '0 % : Guerre civile · < 24 % : Contestation sociale · < 42 % : Révoltes en zone annexée',
pib: '0 % : Guerre civile économique · > 56 % en paix : +0,2 à +0,45 % Budget/mois · ≥ 75 % avec Pop < 30 % : Bulle',
pouv: '0 % : Guerre civile sociale · < 35 % : Érosion de la majorité parlementaire',
bud: '0 % : Guerre civile fiscale · < 15 % : Offensives militaires enlisées (ravitaillement rompu) · < 12 % : Projets bloqués',
arm: '0 % : Guerre civile militaire · ≤ 55 % : Offensives verrouillées · < 40 % : Rebelles accélérés'
}[key];
return { label, val, accent, status, effects, thresholds };
}
function computeStatWorldContext(key) {
const fieldMap = { pop: 'stability', pib: 'economy', bud: 'budget', arm: 'army' };
const field = fieldMap[key];
const playerVal = Number(state.stats?.[key] ?? 50);
if (!state.nations || !field) {
return { rank: null, total: 0, worldAvg: null };
}
let better = 0;
let total = 0;
let sum = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n || isNationConquered(n)) continue;
const v = id === state.playerId ? playerVal : Number(n[field] ?? 50);
total++;
sum += v;
if (id !== state.playerId && v > playerVal) better++;
}
return {
rank: total > 0 ? better + 1 : null,
total,
worldAvg: total > 0 ? Math.round(sum / total) : null
};
}
function estimateStatMonthlyDelta(key) {
const playerWars = (state.wars || []).filter(w => !w.isAIvsAI);
let warBud = 0, warPib = 0, warArm = 0;
playerWars.forEach(w => {
const uk = computePlayerWarUpkeep(w.playerDeployment || 45, playerWars.length, w.posture || 'balanced');
warBud += uk.budCost;
warPib += uk.pibCost;
warArm += uk.armWear;
});
const rnd = typeof getResearchMonthlyTotals === 'function' ? getResearchMonthlyTotals() : { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
const actConts = typeof getActiveContinents === 'function' ? getActiveContinents() : [];
const formedPerk = Number(state.formedNation?.perks?.[key] || 0);
const energyPen = (state.energyCrisis && state.energyCrisis.active && !actConts.includes('ME')) ? ((state.completedProjects.includes('corridor') || hasTech('eco_fusion')) ? 1 : 2) : 0;
let est = formedPerk + Number(rnd[key] || 0);
const lowDebtEst = (state.debt && typeof getLowDebtBonus === 'function')
? getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive)
: { bud: 0, pib: 0, pouv: 0 };
if (key === 'pop') {
if (state.fiscalPolicy === 'austerity') est -= 1.2;
if (state.regime === 'monarchie') est += ((state.stats?.pouv ?? 50) >= 45 ? 0.25 : -0.25);
if ((state.stats?.pop ?? 50) > 72) est -= 0.12;
if ((state.stats?.pop ?? 50) < 42 && !state.federation) {
let annex = 0;
for (const id in state.nations) if (state.nations[id]?.annexedBy === state.playerId) annex++;
if (annex > 0) est -= 3.0;
}
} else if (key === 'pib') {
if (state.fiscalPolicy === 'stimulus') est += 1.5;
est -= warPib + energyPen;
if (playerWars.length === 0 && (state.stats?.pib ?? 50) < 38 && (state.stats?.bud ?? 50) >= 34) est += 0.2;
if (playerWars.length === 0 && (state.stats?.pib ?? 50) > 82) est -= Math.min(0.5, (state.stats.pib - 82) * 0.03);
if ((state.sovereignFundLevel || 0) > 0) est += state.sovereignFundLevel * 0.2;
if (lowDebtEst.pib > 0) est += lowDebtEst.pib;
if (state.completedProjects.includes('ai_quantum')) est += 1.0;
if (state.completedProjects.includes('corridor')) est += 1.2;
if (state.defcon <= 2) est -= 0.5;
} else if (key === 'pouv') {
if (state.fiscalPolicy === 'stimulus') est += 1.0;
if (state.fiscalPolicy === 'austerity') est -= 0.6;
est -= energyPen;
if (lowDebtEst.pouv > 0) est += lowDebtEst.pouv;
if (state.regime === 'droite' && (state.stats?.pouv ?? 50) > 52 && (state.stats?.pop ?? 50) < 58) est -= 0.15;
if (actConts.includes('SA')) est += 1.0;
if (actConts.includes('AS')) est += 0.5;
const inf = Number(state.monetary?.inflation ?? 2.6);
if (inf >= 4.2) est -= Math.min(2.2, (inf - 3.6) * 0.34);
} else if (key === 'bud') {
if (playerWars.length === 0 && (state.stats?.pib ?? 0) >= 35) est += state.stats.pib >= 72 ? 1.4 : state.stats.pib >= 52 ? 0.9 : 0.45;
else if (playerWars.length > 0 && (state.stats?.pib ?? 0) >= 55) est += 0.35;
if (playerWars.length === 0 && (state.stats?.arm ?? 0) > 74) est -= Math.min(0.65, ((state.stats.arm - 74) * 0.025));
if (playerWars.length === 0 && (state.stats?.bud ?? 0) > 84) est -= Math.min(0.45, (state.stats.bud - 84) * 0.028);
if (state.fiscalPolicy === 'stimulus') est -= 0.8;
else if (state.fiscalPolicy === 'austerity') est += 3.5;
else est += 0.6;
est -= warBud;
const straits = typeof getControlledStraits === 'function' ? getControlledStraits().length : 0;
est += straits * 1.5;
if (lowDebtEst.bud > 0) est += lowDebtEst.bud;
if (state.debt && state.debt.ratioPct > 110) {
est -= Math.min(1.2, ((state.debt.ratioPct - 108) / 85) * ((state.debt.interestRate || 4) / 5.0));
}
if ((state.sovereignFundLevel || 0) > 0) est += state.sovereignFundLevel * 0.45;
if (state.tradeTelemetry && state.tradeTelemetry.monthlyBud > 0) est += state.tradeTelemetry.monthlyBud;
} else if (key === 'arm') {
est -= warArm;
if (playerWars.length === 0 && (state.stats?.arm ?? 0) > 82 && (state.stats?.bud ?? 50) < 30) est -= 0.2;
if (state.regime === 'anarchiste' && (state.stats?.arm ?? 0) > 62) est -= 0.15;
if (actConts.includes('AS')) est += 1.0;
if (state.completedProjects.includes('ai_quantum')) est += 1.0;
}
return Math.round(est * 10) / 10;
}
function buildStatSparklineSvg(key, accent) {
const hist = Array.isArray(state.history) ? state.history.slice(-18) : [];
const curVal = clamp(Math.round(state.stats?.[key] ?? 50), 0, 100);
const pts = hist.length >= 2
? hist.map(h => clamp(Math.round(Number(h[key] ?? curVal)), 0, 100))
: [curVal, curVal];
const W = 356, H = 56, padX = 6, padY = 7;
const minV = Math.max(0, Math.min(...pts, 15) - 6);
const maxV = Math.min(100, Math.max(...pts, 70) + 6);
const span = Math.max(12, maxV - minV);
const coords = pts.map((v, i) => {
const x = padX + (pts.length > 1 ? (i / (pts.length - 1)) * (W - padX * 2) : (W - padX * 2) / 2);
const y = H - padY - ((v - minV) / span) * (H - padY * 2);
return [x, y];
});
const lineD = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const areaD = `${lineD} L${coords[coords.length - 1][0].toFixed(1)},${(H - padY).toFixed(1)} L${coords[0][0].toFixed(1)},${(H - padY).toFixed(1)} Z`;
const dangerVal = key === 'arm' ? 40 : key === 'bud' ? 15 : 35;
const dangerY = H - padY - ((clamp(dangerVal, minV, maxV) - minV) / span) * (H - padY * 2);
const lastPt = coords[coords.length - 1];
const delta = pts[pts.length - 1] - pts[0];
const deltaTxt = `${delta > 0 ? '+' : ''}${delta} pts`;
const deltaCol = delta > 0 ? '#4ADE80' : delta < 0 ? '#F87171' : '#94A3B8';
const gradId = `spg_${key}`;
return `
<div class="stat-pop-spark-wrap">
  <div class="stat-pop-spark-head">
    <span>Évolution (${pts.length} mois)</span>
    <span class="tabular" style="color:${deltaCol};font-weight:700">${deltaTxt}</span>
  </div>
  <svg viewBox="0 0 ${W} ${H}" class="stat-pop-spark-svg" aria-hidden="true">
    <defs>
      <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.35" />
        <stop offset="100%" stop-color="${accent}" stop-opacity="0.02" />
      </linearGradient>
    </defs>
    <line x1="${padX}" y1="${dangerY.toFixed(1)}" x2="${W - padX}" y2="${dangerY.toFixed(1)}" stroke="rgba(255,159,10,0.34)" stroke-dasharray="3 3" stroke-width="1" />
    <path d="${areaD}" fill="url(#${gradId})" />
    <path d="${lineD}" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    <circle cx="${lastPt[0].toFixed(1)}" cy="${lastPt[1].toFixed(1)}" r="3.4" fill="#FFFFFF" stroke="${accent}" stroke-width="2" />
  </svg>
  <div class="stat-pop-spark-foot tabular">
    <span>Min ${Math.min(...pts)}%</span>
    <span>Seuil vigilance ${dangerVal}%</span>
    <span>Max ${Math.max(...pts)}%</span>
  </div>
</div>`;
}
function buildStatDomainKpis(key) {
const prof = typeof getNationDynamicProfile === 'function' ? getNationDynamicProfile(state.playerId) : null;
const inf = Number(state.monetary?.inflation ?? 2.4);
const rate = Number(state.monetary?.interestRate ?? 3.5);
const debtPct = state.debt ? state.debt.ratioPct : getInitialDebtForNation(state.playerId);
const rating = state.debt ? state.debt.rating : 'A';
const fiscalDef = FISCAL_POLICIES_DEF.find(f => f.id === state.fiscalPolicy) || FISCAL_POLICIES_DEF[1];
const chiefDef = MILITARY_CHIEFS_DEF.find(c => c.id === state.military?.chief);
const docDef = MILITARY_DOCTRINES_DEF.find(d => d.id === state.military?.doctrine);
const playerWars = (state.wars || []).filter(w => !w.isAIvsAI);
const controlledStraits = typeof getControlledStraits === 'function' ? getControlledStraits().length : 0;
if (key === 'pop') {
const parl = Math.round(state.parliamentMajority ?? 52);
const soft = Math.round(state.softPower ?? 45);
const regimeName = IDEOLOGY_INFO[state.regime]?.short || state.regime;
const nextElTurn = (Math.floor((Math.max(1, Number(state.turn) || 1) - 1) / 48) + 1) * 48;
const monthsLeft = Math.max(1, nextElTurn - (Number(state.turn) || 1) + 1);
const elecVal = state.regime === 'fasciste' ? 'Supprimées' : `${monthsLeft} m`;
const elecSub = state.regime === 'fasciste'
? 'Pouvoir direct'
: state.regime === 'monarchie'
? 'Jubilé royal'
: state.regime === 'communiste'
? 'Comité central'
: state.regime === 'anarchiste'
? 'Assemblées'
: (IDEOLOGY_INFO[state.regime]?.radical ? 'Pouvoir direct' : 'Avant scrutin');
return [
{ lbl: 'Population', val: prof ? prof.popText : '—', sub: `${prof && prof.gdpPerCapita ? Math.round(prof.gdpPerCapita).toLocaleString('fr-FR') + ' $/hab.' : ''}` },
{ lbl: 'Parlement', val: `${parl} %`, sub: parl >= 50 ? 'Majorité stable' : 'Sous tension', tone: parl >= 50 ? 'good' : parl < 35 ? 'bad' : 'warn' },
{ lbl: 'Soft Power', val: `${soft} / 100`, sub: `Régime ${regimeName}` },
{ lbl: 'Échéance', val: elecVal, sub: elecSub }
];
}
if (key === 'pib') {
const corp = state.corporate;
const idxPts = corp ? `${Math.round(corp.points).toLocaleString('fr-FR')} pts` : '—';
const conf = corp ? `Confiance ${Math.round(corp.confidence)}%` : '';
const tradeCnt = Object.values(state.nations || {}).filter(n => n && n.tradeWithPlayer && !isNationConquered(n)).length;
return [
{ lbl: 'PIB Nominal', val: prof ? prof.gdpText : '—', sub: prof && prof.gdpPerCapita ? `${Math.round(prof.gdpPerCapita).toLocaleString('fr-FR')} $/hab.` : '' },
{ lbl: 'Croissance', val: prof ? `${prof.growthText}/an` : '—', sub: 'Rythme annualisé', tone: prof ? (prof.growthTone === 'good' ? 'good' : prof.growthTone === 'bad' ? 'bad' : 'warn') : '' },
{ lbl: corp?.indexName || 'Bourse', val: idxPts, sub: conf },
{ lbl: 'Commerce', val: `${tradeCnt} pacte${tradeCnt > 1 ? 's' : ''}`, sub: `Fonds souv. Niv.${state.sovereignFundLevel || 0}` }
];
}
if (key === 'pouv') {
const mkt = state.market || { oil: 100, grain: 100 };
const infTone = inf <= 3.0 ? 'good' : inf >= 6.0 ? 'bad' : 'warn';
return [
{ lbl: 'Inflation', val: `${inf.toFixed(1).replace('.', ',')} %`, sub: inf <= 3 ? 'Maîtrisée' : inf >= 6 ? 'Surchauffe' : 'Modérée', tone: infTone },
{ lbl: 'Taux Directeur', val: `${rate.toFixed(2).replace('.', ',')} %`, sub: 'Banque Centrale' },
{ lbl: 'Fiscalité', val: fiscalDef.name.split(' ')[0], sub: state.fiscalPolicy === 'stimulus' ? '+1% Pouv/m' : state.fiscalPolicy === 'austerity' ? '-1% Pouv/m' : 'Neutre' },
{ lbl: 'Énergie / Blé', val: `${Math.round(mkt.oil || 100)} / ${Math.round(mkt.grain || 100)}`, sub: state.energyCrisis?.active ? '⚡ Crise active' : 'Indices base 100', tone: state.energyCrisis?.active ? 'bad' : '' }
];
}
if (key === 'bud') {
const dTone = debtPct >= 115 ? 'bad' : debtPct <= 60 ? 'good' : 'warn';
const surplus = (playerWars.length === 0 && (state.stats?.pib ?? 0) > 50) ? (state.stats.pib > 70 ? '+2 %/m' : '+1 %/m') : `${playerWars.length} front(s)`;
return [
{ lbl: 'Dette Publique', val: `${debtPct.toFixed(0)} % PIB`, sub: `Note ${rating}`, tone: dTone },
{ lbl: 'Politique Fiscale', val: fiscalDef.name.split(' ')[0], sub: state.fiscalPolicy === 'austerity' ? '+3% Bud/m' : state.fiscalPolicy === 'stimulus' ? '-1,5% Bud/m' : 'Équilibre' },
{ lbl: 'Solde de Paix', val: surplus, sub: `${controlledStraits} détroit(s)` },
{ lbl: 'Fonds Souverain', val: `Niv. ${state.sovereignFundLevel || 0}`, sub: state.activeProject ? `Chantier ${state.activeProject.monthsLeft}m` : 'Trésor libre' }
];
}
const corpsCnt = state.military?.corps?.length || 0;
const pNukeInfo = typeof getPlayerNuclearStatus === 'function' ? getPlayerNuclearStatus() : null;
const nukeStatus = pNukeInfo
  ? (pNukeInfo.noNukes ? 'Dénucléarisé 🕊️' : pNukeInfo.hasDeterrence ? `Arme active ☢️ (${pNukeInfo.warheads})` : pNukeInfo.stage > 0 ? `Prog. ${pNukeInfo.stage}/3 ⚛️` : 'Conventionnel')
  : (hasNationNuclearDeterrence(state.playerId) ? 'Arme active ☢️' : 'Conventionnel');
const nukeTone = pNukeInfo && pNukeInfo.hasDeterrence ? 'good' : '';
return [
{ lbl: 'Fronts Actifs', val: `${playerWars.length}`, sub: playerWars.length > 0 ? 'Conflit en cours' : 'Armée en paix', tone: playerWars.length > 0 ? 'warn' : 'good' },
{ lbl: 'Corps Déployés', val: `${corpsCnt} / 3`, sub: docDef ? docDef.name : 'Standard' },
{ lbl: 'État-Major', val: chiefDef ? chiefDef.name.split(' ')[0] : 'Aucun', sub: `DEFCON ${state.defcon || 5}`, tone: (state.defcon || 5) <= 2 ? 'bad' : '' },
{ lbl: 'Dissuasion', val: nukeStatus, sub: state.stats.arm > 55 ? 'Offensives prêtes' : 'Offensives verrouillées (>55%)', tone: nukeTone }
];
}
function getStatQuickActions(key) {
const map = {
pop: [
{ id: 'ideology', label: '🏛️ Régime & Politique', run: () => openNationModal('ideology') },
{ id: 'focus', label: '🎯 Cap Stratégique', run: () => openNationModal('focus') },
{ id: 'ranking', label: '🏆 Classement', run: () => openNationModal('ranking') }
],
pib: [
{ id: 'economy', label: '🏭 Économie & Bourse', run: () => openNationModal('economy') },
{ id: 'macro', label: '📊 Courbes 10 ans', run: () => { const b = document.getElementById('btn-macro-hud') || document.getElementById('btn-macro-mobile'); if (b) b.click(); } },
{ id: 'rnd', label: '🔬 Recherche R&D', run: () => openNationModal('rnd') }
],
pouv: [
{ id: 'economy', label: '🏦 Fiscalité & Monnaie', run: () => openNationModal('economy') },
{ id: 'macro', label: '📊 Inflation 10 ans', run: () => { const b = document.getElementById('btn-macro-hud') || document.getElementById('btn-macro-mobile'); if (b) b.click(); } }
],
bud: [
{ id: 'economy', label: '💶 Trésor & Dette', run: () => openNationModal('economy') },
{ id: 'projects', label: '🏗️ Grands Projets', run: () => openNationModal('projects') },
{ id: 'rnd', label: '🔬 R&D', run: () => openNationModal('rnd') }
],
arm: [
{ id: 'military', label: '⚔️ État-Major & Doctrine', run: () => openNationModal('military') },
{ id: 'mapmil', label: '🗺️ Carte Militaire', run: () => { if (typeof setMapMode === 'function') setMapMode('military'); } },
{ id: 'blocs', label: '🛡️ Alliances & Blocs', run: () => openNationModal('blocs') }
]
};
return map[key] || [];
}
function renderStatPopover(key) {
const pop = document.getElementById('stat-popover');
if (!pop) return;
const d = computeGaugeDiagnostics(key);
const wCtx = computeStatWorldContext(key);
const estDelta = estimateStatMonthlyDelta(key);
const estTxt = `${estDelta > 0 ? '+' : ''}${estDelta.toFixed(1).replace('.', ',')} % / mois`;
const estCol = estDelta > 0.05 ? '#4ADE80' : estDelta < -0.05 ? '#F87171' : '#94A3B8';
const kpis = buildStatDomainKpis(key);
const quickActs = getStatQuickActions(key);
const sparkHtml = buildStatSparklineSvg(key, d.accent);
const statTabs = [
{ k: 'pop', ico: '❤️', lbl: 'Pop.' },
{ k: 'pib', ico: '📈', lbl: 'PIB' },
{ k: 'pouv', ico: '🛒', lbl: 'Pouv.' },
{ k: 'bud', ico: '💶', lbl: 'Bud.' },
{ k: 'arm', ico: '⚔️', lbl: 'Arm.' }
];
const rankMeta = wCtx.rank
? `Rang #${wCtx.rank}/${wCtx.total} · Moy. mondiale ${wCtx.worldAvg}%`
: 'Indice de niveau de vie & consommation';
const warnMark = key === 'arm' ? 55 : key === 'bud' ? 15 : 35;
pop.innerHTML = `
<div class="stat-pop-tabs" role="tablist" aria-label="Changer de statistique">
  ${statTabs.map(t => `<button type="button" class="stat-pop-tab ${t.k === key ? 'active' : ''}" data-stat-tab="${t.k}">${t.ico} <span>${t.lbl}</span> <b class="tabular">${Math.round(state.stats?.[t.k] ?? 0)}%</b></button>`).join('')}
</div>
<div class="stat-pop-head">
  <div style="min-width:0">
    <div class="stat-pop-title" style="color:${d.accent}">${d.label} · <span class="tabular">${d.val}%</span></div>
    <div class="stat-pop-sub tabular">${rankMeta}</div>
  </div>
  <div class="stat-pop-head-right">
    <span class="stat-pop-badge" style="color:${d.status.color};border-color:${d.status.color}55;background:${d.status.color}1a">${d.status.text}</span>
    <button type="button" class="stat-pop-close" id="btn-close-stat-pop" aria-label="Fermer le diagnostic">✕</button>
  </div>
</div>
<div class="stat-pop-meter-block">
  <div class="stat-pop-meter-row">
    <span>Projection mensuelle nette</span>
    <strong class="tabular" style="color:${estCol}">${estTxt}</strong>
  </div>
  <div class="stat-pop-bar-track">
    <div class="stat-pop-bar-fill" style="width:${clamp(d.val, 0, 100)}%;background:${d.accent}"></div>
    <span class="stat-pop-bar-mark" style="left:${warnMark}%" title="Seuil clé (${warnMark}%)"></span>
  </div>
</div>
<div class="stat-pop-kpis">
  ${kpis.map(kp => `
  <div class="stat-pop-kpi ${kp.tone ? 'tone-' + kp.tone : ''}">
    <span class="stat-pop-kpi-lbl">${kp.lbl}</span>
    <strong class="stat-pop-kpi-val tabular">${kp.val}</strong>
    ${kp.sub ? `<span class="stat-pop-kpi-sub">${kp.sub}</span>` : ''}
  </div>`).join('')}
</div>
${sparkHtml}
<div class="stat-pop-sec">
  <h4>Modificateurs Actifs (${d.effects.length})</h4>
  <ul class="stat-pop-list">
    ${d.effects.map(ef => `<li class="${ef.kind}">${ef.text}</li>`).join('')}
  </ul>
</div>
<div class="stat-pop-sec">
  <h4>Seuils & Règles</h4>
  <div class="stat-pop-thresh">${d.thresholds}</div>
</div>
${quickActs.length > 0 ? `
<div class="stat-pop-actions">
  ${quickActs.map((a, idx) => `<button type="button" class="stat-pop-act-btn" data-stat-act="${idx}">${a.label}</button>`).join('')}
</div>` : ''}
`;
const closeBtn = document.getElementById('btn-close-stat-pop');
if (closeBtn) {
closeBtn.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
closeStatPopover();
});
}
pop.querySelectorAll('[data-stat-tab]').forEach(btn => {
btn.addEventListener('click', evt => {
evt.stopPropagation();
const nextKey = btn.getAttribute('data-stat-tab');
if (!nextKey || nextKey === key) return;
SFX.click();
state.activePopoverStat = nextKey;
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
const el = document.getElementById(`gauge-box-${k}`);
if (el) el.classList.toggle('active-popover', k === nextKey);
});
renderStatPopover(nextKey);
const nextBox = document.getElementById(`gauge-box-${nextKey}`);
if (nextBox) positionStatPopover(nextBox);
});
});
pop.querySelectorAll('[data-stat-act]').forEach(btn => {
btn.addEventListener('click', evt => {
evt.stopPropagation();
const idx = Number(btn.getAttribute('data-stat-act'));
const act = quickActs[idx];
if (!act) return;
SFX.click();
closeStatPopover();
act.run();
});
});
}
function positionStatPopover(boxEl) {
const pop = document.getElementById('stat-popover');
if (!pop || !boxEl) return;
const rect = boxEl.getBoundingClientRect();
const isMobile = window.innerWidth <= 850;
if (isMobile) {
const safeTop = Math.max(8, Math.round(rect.bottom + 8));
const maxTop = Math.max(safeTop, Math.round(window.innerHeight - 280));
const top = Math.min(maxTop, safeTop);
pop.style.left = '';
pop.style.top = `${top}px`;
return;
}
const popW = Math.min(420, Math.max(344, pop.offsetWidth || 420), window.innerWidth - 24);
const popH = Math.min(window.innerHeight - 32, pop.offsetHeight || 420);
const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left + rect.width / 2 - popW / 2));
const maxTop = Math.max(12, window.innerHeight - popH - 12);
const top = Math.max(12, Math.min(maxTop, rect.bottom + 10));
pop.style.left = `${Math.round(left)}px`;
pop.style.top = `${Math.round(top)}px`;
}
function closeStatPopover() {
state.activePopoverStat = null;
const pop = document.getElementById('stat-popover');
if (pop) {
pop.classList.remove('open');
pop.setAttribute('aria-hidden', 'true');
}
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
const el = document.getElementById(`gauge-box-${k}`);
if (el) el.classList.remove('active-popover');
});
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
__BRIDGE__.notifyStateUpdated();
}
}
function openStatPopover(key) {
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (window.innerWidth <= 850) {
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
if (typeof closeMobileMoreSheet === 'function') closeMobileMoreSheet();
}
if (state.activePopoverStat === key) {
closeStatPopover();
return;
}
state.activePopoverStat = key;
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
const el = document.getElementById(`gauge-box-${k}`);
if (el) el.classList.toggle('active-popover', k === key);
});
renderStatPopover(key);
const pop = document.getElementById('stat-popover');
const box = document.getElementById(`gauge-box-${key}`);
if (pop && box) {
pop.classList.add('open');
pop.setAttribute('aria-hidden', 'false');
positionStatPopover(box);
}
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
__BRIDGE__.notifyStateUpdated();
}
}
const MAX_AI_WARS_GLOBAL = 12;
const MAX_TOTAL_WARS_GLOBAL = 22;
const MAX_MAP_ANIMATIONS = 30;
const MAX_SHOCKWAVES = 14;
let _peaceConferenceQueue = [];
let _warUiExpandedIds = new Set();
let _warUiShowAll = false;
function hasWarBetween(idA, idB) {
if (!idA || !idB || idA === idB) return false;
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if ((w.attacker === idA && w.defender === idB) || (w.attacker === idB && w.defender === idA)) return true;
}
return false;
}
function pushWarSafe(warObj, forcePlayerManual = false) {
if (!warObj || !warObj.attacker || !warObj.defender || warObj.attacker === warObj.defender) return false;
const att = state.nations && state.nations[warObj.attacker];
const def = state.nations && state.nations[warObj.defender];
if (!att || !def || isNationConquered(att) || isNationConquered(def)) return false;
if (hasWarBetween(warObj.attacker, warObj.defender)) return false;
const isPlayerW = !warObj.isAIvsAI || warObj.attacker === state.playerId || warObj.defender === state.playerId;
if (!forcePlayerManual) {
if (state.wars.length >= MAX_TOTAL_WARS_GLOBAL) return false;
if (!isPlayerW) {
let aiCnt = 0;
for (let i = 0; i < state.wars.length; i++) if (state.wars[i].isAIvsAI) aiCnt++;
if (aiCnt >= MAX_AI_WARS_GLOBAL) return false;
} else {
let pCnt = 0;
for (let i = 0; i < state.wars.length; i++) if (!state.wars[i].isAIvsAI) pCnt++;
if (pCnt >= 10) return false;
}
}
if (typeof warObj.startedTurn !== 'number') warObj.startedTurn = state.turn || 1;
if (typeof warObj.turnsActive !== 'number') warObj.turnsActive = 0;
if (typeof warObj.supply !== 'number') warObj.supply = 88;
if (isPlayerW && typeof ensureWarTacticalState === 'function') {
ensureWarTacticalState(warObj);
}
state.wars.push(warObj);
return true;
}
function pushMapAnimSafe(anim) {
if (!anim || !gfxSettings.animations) return;
if (state.mapAnimations.length >= MAX_MAP_ANIMATIONS) {
state.mapAnimations.shift();
}
state.mapAnimations.push(anim);
if (typeof wakeMapLoop === "function") wakeMapLoop();
}
function sanitizeActiveWars() {
if (!Array.isArray(state.wars)) { state.wars = []; return; }
const seen = new Set();
const clean = [];
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if (!w || !w.attacker || !w.defender || w.attacker === w.defender) continue;
const att = state.nations && state.nations[w.attacker];
const def = state.nations && state.nations[w.defender];
if (!att || !def || isNationConquered(att) || isNationConquered(def)) continue;
const k = w.attacker < w.defender ? `${w.attacker}|${w.defender}` : `${w.defender}|${w.attacker}`;
if (seen.has(k)) continue;
seen.add(k);
clean.push(w);
}
state.wars = clean;
}
function spawnShockwave(idOrPoint, color = '#0A84FF', maxR = 110) {
if (!gfxSettings.animations) return;
let x, y;
if (typeof idOrPoint === 'string') {
const d = COUNTRIES_MAP[idOrPoint];
if (!d || !d.capXY) return;
[x, y] = d.capXY;
} else {
x = idOrPoint[0];
y = idOrPoint[1];
}
if (state.shockwaves.length >= MAX_SHOCKWAVES) state.shockwaves.shift();
state.shockwaves.push({ x, y, r: 6, maxR, color, ttl: 56, maxTtl: 56 });
if (typeof wakeMapLoop === "function") wakeMapLoop();
}
function applyRegimeTheme() {
document.body.classList.remove('regime-fasciste', 'regime-communiste', 'regime-anarchiste', 'regime-monarchie');
if (state.regime === 'fasciste') document.body.classList.add('regime-fasciste');
else if (state.regime === 'communiste') document.body.classList.add('regime-communiste');
else if (state.regime === 'anarchiste') document.body.classList.add('regime-anarchiste');
else if (state.regime === 'monarchie') document.body.classList.add('regime-monarchie');
if (typeof IdeologyAudioManager !== 'undefined' && typeof IdeologyAudioManager.syncWithCurrentRegime === 'function') {
IdeologyAudioManager.syncWithCurrentRegime({ source: 'applyRegimeTheme', withJingle: false, playIfIdle: false });
}
}
function estimateMonthlyGaugeTrends() {
const t = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
if (!state.started || !state.playerId) return t;
const pWars = state.wars.filter(w => !w.isAIvsAI);
const inWar = pWars.length > 0;
const activeFiscal = FISCAL_POLICIES_DEF.find(f => f.id === state.fiscalPolicy) || FISCAL_POLICIES_DEF[1];
if (activeFiscal && activeFiscal.effects) {
for (const fk in activeFiscal.effects) {
if (typeof t[fk] === 'number') t[fk] += activeFiscal.effects[fk];
}
}
if (!inWar && state.stats.pib >= 35) t.bud += state.stats.pib >= 72 ? 1.4 : state.stats.pib >= 52 ? 0.9 : 0.45;
else if (inWar && state.stats.pib >= 55) t.bud += 0.35;
if (!inWar && state.stats.arm > 74) {
t.bud -= Math.min(0.65, (state.stats.arm - 74) * 0.025);
if (state.stats.arm > 82 && state.stats.bud < 30) t.arm -= 0.2;
}
if (!inWar && state.stats.pib < 38 && state.stats.bud >= 34) t.pib += 0.25;
if (!inWar && state.stats.pib > 82) t.pib -= Math.min(0.5, (state.stats.pib - 82) * 0.03);
if (!inWar && state.stats.bud > 84) t.bud -= Math.min(0.45, (state.stats.bud - 84) * 0.028);
if (state.stats.pop > 72) t.pop -= 0.12;
let sanctionsCount = 0;
['US', 'RU', 'CN'].forEach(sp => {
if (sp === state.playerId) return;
const sn = state.nations[sp];
if (sn && !isNationConquered(sn) && sn.relWithPlayer < 25) sanctionsCount++;
});
if (typeof hasTrait === 'function' && hasTrait('ch_alpine') && sanctionsCount === 1) sanctionsCount = 0;
if (sanctionsCount > 0) {
t.pib -= 0.75 * sanctionsCount;
t.bud -= 0.35 * sanctionsCount;
}
if (state.formedNation && state.formedNation.perks) {
for (const pk in state.formedNation.perks) {
if (typeof t[pk] === 'number') t[pk] += state.formedNation.perks[pk];
}
}
if (state.regime === 'monarchie') {
t.pop += (state.stats.pouv >= 45 ? 0.25 : -0.25);
if (state.stats.pib < 55) t.pouv -= 0.5;
}
let annexWeight = 0;
let vassalWeight = 0;
for (const nid in state.nations) {
const n = state.nations[nid];
if (!n) continue;
const isDirectAnnex = n.annexedBy === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && (!n.partition.modes || n.partition.modes[state.playerId] !== 'vassal'));
const isPlayerVassal = n.vassalOf === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && n.partition.modes && n.partition.modes[state.playerId] === 'vassal');
if (!isDirectAnnex && !isPlayerVassal) continue;
const isOverseasTerr = Boolean(n.metropoleId === state.playerId);
const terrWeight = isOverseasTerr ? 0.04 : (n.tier === 'petite' || n.tier === 'micro' || n.tier === 'mineure') ? 0.28 : 0.90;
if (isDirectAnnex) annexWeight += terrWeight;
else if (isPlayerVassal) {
const vPol = (typeof VASSAL_POLICIES !== 'undefined' && VASSAL_POLICIES[n.vassalPolicy]) || { tributeMult: 1 };
vassalWeight += terrWeight * vPol.tributeMult;
}
}
if (annexWeight > 0) {
t.pib += Math.min(2.0, annexWeight * 0.35);
t.bud -= Math.min(1.2, annexWeight * 0.20);
}
if (vassalWeight > 0) {
t.pib += Math.min(2.2, vassalWeight * 0.25);
t.bud += Math.min(2.4, vassalWeight * 0.26);
}
if (inWar) {
const wCnt = Math.min(4, pWars.length);
t.bud -= Math.min(8.5, wCnt * 2.05);
t.pib -= Math.min(6.8, wCnt * 1.25);
t.arm -= Math.min(9.2, wCnt * 1.65);
t.pop -= Math.min(2.6, wCnt * 0.85);
}
if (state.tradeTelemetry) {
t.pib += state.tradeTelemetry.monthlyPib || 0;
t.bud += state.tradeTelemetry.monthlyBud || 0;
}
if (typeof getPlayerPortMonthlyBonus === 'function') {
const pb = getPlayerPortMonthlyBonus();
t.pib += pb.pib || 0;
t.bud += pb.bud || 0;
}
if (state.debt) {
if (typeof getLowDebtBonus === 'function') {
const ldbTrend = getLowDebtBonus(state.debt.ratioPct, state.debt.crisisActive);
if (ldbTrend.tier > 0) {
t.bud += ldbTrend.bud;
t.pib += ldbTrend.pib;
t.pouv += ldbTrend.pouv;
}
}
if (state.debt.ratioPct > 110) {
t.bud -= Math.min(1.2, ((state.debt.ratioPct - 108) / 85) * ((state.debt.interestRate || 4) / 5.0));
if (state.debt.crisisActive) { t.pib -= 0.5; t.pop -= 0.4; }
}
}
if (state.corporate && Array.isArray(state.corporate.companies)) {
const giants = state.corporate.companies.filter(c => c.size >= 62 && !c.crashed);
const crashed = state.corporate.companies.filter(c => c.crashed);
if (crashed.length > 0) {
t.pib -= Math.min(0.4, crashed.length * 0.18);
t.bud -= Math.min(0.25, crashed.length * 0.10);
}
if (giants.length > 0 && state.corporate.confidence >= 52) {
t.pib += Math.min(1.1, giants.length * 0.22);
if (giants.some(c => c.sectorKey === 'defense' && c.size >= 70)) t.arm += 0.35;
}
}
if ((state.sovereignFundLevel || 0) > 0) {
t.bud += state.sovereignFundLevel * 0.45;
t.pib += state.sovereignFundLevel * 0.2;
}
if (typeof getResearchTotals === 'function') {
const rt = getResearchTotals();
t.pop += rt.pop || 0; t.pib += rt.pib || 0; t.pouv += rt.pouv || 0; t.bud += rt.bud || 0; t.arm += rt.arm || 0;
}
if (state.energyCrisis && state.energyCrisis.active) { t.pib -= 1.5; t.pouv -= 1.5; }
if (state.civilWar && state.civilWar.active) { t.pop -= 2.0; t.pib -= 2.0; t.arm -= 1.5; }
if (state.revolution && state.revolution.active) { t.pop -= 1.5; }
const cStraits = typeof getControlledStraits === 'function' ? getControlledStraits().length : 0;
if (cStraits > 0) t.bud += Math.min(3.0, cStraits * 0.8);
return t;
}
function computeStrategicAdvice() {
const recs = [];
if (!state.started || state.ended || !state.playerId) return recs;
const playerWars = (state.wars || []).filter(w => !w.isAIvsAI && (w.attacker === state.playerId || w.defender === state.playerId));
for (let wi = 0; wi < playerWars.length; wi++) {
const pw = playerWars[wi];
const tac = pw.tactical;
const isAtt = pw.attacker === state.playerId;
const enemyId = isAtt ? pw.defender : pw.attacker;
const enemyName = state.nations[enemyId]?.name || enemyId;
if (tac && isAtt && (tac.homelandInvadedPct || 0) > 0) {
recs.push({
prio: 112, cls: 'prio-crit', icon: '🚨',
title: `Sol national envahi (${enemyName} · ${tac.homelandInvadedPct} %)`,
desc: 'Une aile dégarnie a laissé l’ennemi franchir votre frontière ! Réaffectez vos troupes immédiatement.',
cta: 'Salle Ops',
action: () => { if (typeof openWarRoomModal === 'function') openWarRoomModal(pw.id, false); else focusMapOnCountry(enemyId, true); }
});
} else if (tac && tac.playerEncircled) {
recs.push({
prio: 106, cls: 'prio-crit', icon: '⚠️',
title: `Troupes encerclées (${enemyName})`,
desc: 'Un de vos secteurs est coupé par une pince adverse et risque la liquidation automatique.',
cta: 'Dégager',
action: () => { if (typeof openWarRoomModal === 'function') openWarRoomModal(pw.id, false); }
});
} else if (tac && tac.encirclementActive) {
recs.push({
prio: 92, cls: 'prio-high', icon: '↪️',
title: `Poche ennemie active (${enemyName})`,
desc: 'Maintenez la pression sur les ailes : la garnison encerclée s’effondrera automatiquement.',
cta: 'Exploiter',
action: () => { if (typeof openWarRoomModal === 'function') openWarRoomModal(pw.id, false); }
});
}
if (tac && (tac.commandPoints || 0) >= 5) {
recs.push({
prio: 86, cls: 'prio-high', icon: '🎖️',
title: `${Math.round(tac.commandPoints)} PC tactiques disponibles (${enemyName})`,
desc: 'Déclenchez un barrage d’artillerie, une frappe SEAD ou un pont aérien pour percer le front.',
cta: 'Frapper',
action: () => { if (typeof openWarRoomModal === 'function') openWarRoomModal(pw.id, false); }
});
}
}
if ((state.defcon || 5) <= 2) {
recs.push({
prio: 102, cls: 'prio-crit', icon: '☢️',
title: `Alerte nucléaire DEFCON ${state.defcon}`,
desc: 'Tension critique : utilisez la ligne rouge diplomatique ou renforcez votre bouclier antimissile.',
cta: 'Salle DEFCON',
action: () => { if (typeof openDefconHubModal === 'function') openDefconHubModal(); }
});
}
const corp = state.corporate;
const crashedCorps = corp && Array.isArray(corp.companies) ? corp.companies.filter(c => c.crashed) : [];
const debtPct = state.debt ? state.debt.ratioPct : 0;
if (crashedCorps.length > 0 || debtPct >= 140) {
recs.push({
prio: 100, cls: 'prio-crit', icon: crashedCorps.length > 0 ? '💥' : '🏦',
title: crashedCorps.length > 0 ? `Krach ${crashedCorps[0].name} (${corp.indexName})` : `Dette critique (${Math.round(debtPct)} % PIB)`,
desc: crashedCorps.length > 0 ? 'Vos champions freinent le PIB et vos corridors. Lancez un sauvetage.' : 'La charge d’intérêts étouffe le budget. Restructurez ou remboursez.',
cta: 'Bourse & Dette',
action: () => openNationModal('economy')
});
}
const lowSupplyWar = playerWars.find(w => (w.supply ?? 88) < 50 || w.supplyBlocked);
if (lowSupplyWar) {
const enemyId = lowSupplyWar.attacker === state.playerId ? lowSupplyWar.defender : lowSupplyWar.attacker;
const enemyName = state.nations[enemyId]?.name || enemyId;
recs.push({
prio: 95, cls: 'prio-crit', icon: '📦',
title: `Ravitaillement critique (${enemyName})`,
desc: `Front à ${Math.round(lowSupplyWar.supply ?? 0)} % de logistique — déclenchez un pont aérien ou sécurisez les détroits.`,
cta: 'Salle Ops',
action: () => {
if (typeof openWarRoomModal === 'function') openWarRoomModal(lowSupplyWar.id, false);
else if (window.innerWidth <= 850 && typeof setBottomSheetState === 'function') setBottomSheetState('full');
else focusMapOnCountry(enemyId, true);
}
});
}
const readyFormables = typeof getReadyFormables === 'function' ? getReadyFormables() : [];
if (readyFormables.length > 0) {
recs.push({
prio: 88, cls: 'prio-high', icon: '👑',
title: `Nation formable prête : ${readyFormables[0].name}`,
desc: 'Toutes les conditions sont réunies pour proclamer cet État historique.',
cta: 'Proclamer',
action: () => openNationModal('formables')
});
}
const readyMission = (state.missions || []).find(m => evaluateMissionProgress(m).done);
if (readyMission) {
recs.push({
prio: 84, cls: 'prio-high', icon: '🏆',
title: `Objectif accompli : ${readyMission.title}`,
desc: 'Réclamez immédiatement votre récompense stratégique.',
cta: 'Réclamer',
action: () => openNationModal('focus')
});
}
const totalTechs = typeof RESEARCH_TECHS_DEF !== 'undefined' ? RESEARCH_TECHS_DEF.length : 9;
const doneTechs = state.research?.completed?.length || 0;
if (!state.research?.active && doneTechs < totalTechs) {
recs.push({
prio: 72, cls: 'prio-med', icon: '🔬',
title: 'Aucune recherche R&D en cours',
desc: `${doneTechs}/${totalTechs} technologies acquises — lancez un programme pour accélérer votre puissance.`,
cta: 'Ouvrir R&D',
action: () => openNationModal('rnd')
});
}
if ((state.threatLevel || 0) >= 65) {
recs.push({
prio: 70, cls: 'prio-high', icon: '🔥',
title: `Menace mondiale élevée (${Math.round(state.threatLevel)}/100)`,
desc: 'Risque de Coalition d’Endiguement ! Renforcez vos alliances ou apaisez vos rivaux.',
cta: 'Diplomatie',
action: () => { setMapMode('diplomacy'); openNationModal('blocs'); }
});
}
if (!IDEOLOGY_INFO[state.regime]?.radical && (state.parliamentMajority || 55) < 38) {
recs.push({
prio: 68, cls: 'prio-high', icon: '🏛️',
title: `Majorité fragile (${state.parliamentMajority} %)`,
desc: 'Sous 30 %, une Motion de Censure menace votre gouvernement.',
cta: 'Parlement',
action: () => openNationModal('ideology')
});
}
if ((state.stats?.bud || 0) >= 76 && (state.spaceProgram?.completedStages?.length || 0) < 4) {
recs.push({
prio: 60, cls: 'prio-med', icon: '🚀',
title: `Excédent budgétaire disponible (${Math.round(state.stats.bud)} %)`,
desc: 'Investissez dans la Course à l’Espace, un Grand Projet ou votre Fonds Souverain.',
cta: 'Investir',
action: () => openNationModal('space')
});
}
if (!state.nationalFocus) {
recs.push({
prio: 55, cls: 'prio-med', icon: '🎯',
title: 'Aucun Cap Stratégique sélectionné',
desc: 'Choisissez un Cap pour recevoir des bonus passifs gratuits chaque mois.',
cta: 'Choisir Cap',
action: () => openNationModal('focus')
});
}
recs.sort((a, b) => b.prio - a.prio);
return recs.slice(0, 4);
}
function closeAdvisorPopover() {
const pop = document.getElementById('advisor-popover');
const btn = document.getElementById('btn-advisor');
if (pop) { pop.classList.remove('open'); pop.setAttribute('aria-hidden', 'true'); }
if (btn) btn.setAttribute('aria-expanded', 'false');
}
function renderAdvisorPopover() {
const pop = document.getElementById('advisor-popover');
if (!pop) return;
const recs = computeStrategicAdvice();
pop.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
<div><strong style="font-size:13.5px;color:#FFFFFF">🧭 Conseiller Stratégique</strong><div style="font-size:11px;color:var(--text-muted)">Priorités immédiates détectées</div></div>
<button type="button" class="stat-pop-close" id="btn-close-advisor" aria-label="Fermer le conseiller">✕</button>
</div>
<div class="advisor-list">
${recs.length > 0 ? recs.map((r, i) => `
<button type="button" class="advisor-item ${r.cls}" data-adv-idx="${i}">
<div style="min-width:0;flex:1">
<strong>${r.icon} ${escapeHTML(r.title)}</strong>
<small>${escapeHTML(r.desc)}</small>
</div>
<span class="advisor-cta">${escapeHTML(r.cta)} →</span>
</button>
`).join('') : `<div style="padding:10px 12px;border-radius:12px;background:rgba(48,209,88,0.10);border:1px solid rgba(48,209,88,0.34);font-size:12px;color:#DCFCE7">✅ Situation stable : aucune urgence critique détectée. Poursuivez votre expansion diplomatique ou économique.</div>`}
</div>
`;
const closeBtn = document.getElementById('btn-close-advisor');
if (closeBtn) closeBtn.onclick = () => { SFX.click(); closeAdvisorPopover(); };
pop.querySelectorAll('[data-adv-idx]').forEach(btn => {
btn.onclick = () => {
const rec = recs[Number(btn.dataset.advIdx)];
SFX.click();
closeAdvisorPopover();
if (rec && typeof rec.action === 'function') rec.action();
};
});
}
function toggleAdvisorPopover() {
const pop = document.getElementById('advisor-popover');
const btn = document.getElementById('btn-advisor');
if (!pop) return;
const willOpen = !pop.classList.contains('open');
closeStatPopover();
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers(null);
if (willOpen) {
SFX.click();
renderAdvisorPopover();
pop.classList.add('open');
pop.setAttribute('aria-hidden', 'false');
if (btn) btn.setAttribute('aria-expanded', 'true');
} else {
SFX.click();
closeAdvisorPopover();
}
}
function updateAdvisorBadge() {
const recs = computeStrategicAdvice();
const hasCrit = recs.some(r => r.cls === 'prio-crit');
const show = recs.length > 0 && state.started && !state.ended;
['advisor-dot', 'advisor-dot-mobile'].forEach(id => {
const el = document.getElementById(id);
if (!el) return;
el.classList.toggle('show', show);
el.classList.toggle('crit', hasCrit);
});
}
let _lastHudFlagKey = '';
function updateAllHUD() {
if (typeof markMapDirty === 'function') markMapDirty();
const def = COUNTRIES_MAP[state.playerId] || COUNTRIES_DEF[0];
if (!state.stats || typeof state.stats !== 'object') {
state.stats = def && def.baseStats ? { ...def.baseStats } : { pop: 50, pib: 50, pouv: 50, bud: 50, arm: 50 };
}
const activeIdeo = state.started ? state.regime : state.orientation;
const hudFlagKey = `${def.id}|${state.started && state.formedNation ? state.formedNation.id : ''}|${activeIdeo}`;
if (hudFlagKey !== _lastHudFlagKey) {
_lastHudFlagKey = hudFlagKey;
paintFlagToCanvas(document.getElementById('hud-flag'), def.id, activeIdeo);
}
const isCompact = window.innerWidth <= 850;
const pDisplayName = getPlayerDisplayName();
const fedSuffix = state.federation ? (isCompact ? ' 👑' : ` · ${state.federation.name}`) : '';
setTextIfChanged('hud-country', isCompact
? `${state.formedNation ? state.formedNation.short : pDisplayName}${fedSuffix}`
: `${pDisplayName} · ${getLeaderTitle()}${fedSuffix}`);
setTextIfChanged('hud-regime', (IDEOLOGY_INFO[state.regime] || IDEOLOGY_INFO.centre).label);
setTextIfChanged('hud-date', isCompact
? `${MONTHS_FR[(state.turn - 1) % 12].slice(0, 4)}. ${2026 + Math.floor((state.turn - 1) / 12)} · T${state.turn}`
: `${formatDate(state.turn)} · Tour ${state.turn}`);
const ironBadge = $id('hud-ironman-badge');
if (ironBadge) {
const showIron = (state.started && state.campaignRules && state.campaignRules.ironman) ? 'inline-flex' : 'none';
if (ironBadge.style.display !== showIron) ironBadge.style.display = showIron;
}
if (state.started) {
setTextIfChanged('map-expanded-hud-pill', `${pDisplayName} · ${formatDate(state.turn)} · DEFCON ${state.defcon}`);
}
const curPalace = state.formedNation ? state.formedNation.palace : def.palace;
const curCapital = state.formedNation ? state.formedNation.capital : def.capital;
setTextIfChanged('card-palace', `${curPalace} · ${curCapital}`);
const nextElTurn = (Math.floor((state.turn - 1) / 48) + 1) * 48;
const monthsLeft = nextElTurn - state.turn + 1;
const elecTxt = state.regime === 'fasciste'
? 'Élections supprimées'
: state.regime === 'monarchie'
? `Jubilé Royal : ${monthsLeft} mois`
: state.regime === 'communiste'
? `Comité Central : ${monthsLeft} mois`
: state.regime === 'anarchiste'
? `Assemblées : ${monthsLeft} mois`
: `Élections : ${monthsLeft} mois`;
setTextIfChanged('card-election-info', elecTxt);
const trends = estimateMonthlyGaugeTrends();
state._lastGaugeTrends = trends;
const cbGradMap = (typeof getActiveGaugeGradient === 'function') ? getActiveGaugeGradient : (k => GAUGE_GRADIENTS[k]);
const hudBaseStats = state._hudLastStats || state.prevStats;
for (let si = 0; si < STAT_KEYS.length; si++) {
const k = STAT_KEYS[si];
const v = state.stats[k];
if (state.started && hudBaseStats && hudBaseStats[k] !== undefined) {
const delta = v - hudBaseStats[k];
if (delta !== 0) spawnGaugeFloat(k, delta);
}
setTextIfChanged(`g-${k}`, `${v}%`);
const trEl = $id(`gt-${k}`);
if (trEl) {
const tv = trends[k] || 0;
const tCls = tv >= 0.25 ? 'up' : tv <= -0.25 ? 'down' : 'flat';
const tSym = tv >= 0.25 ? '▲' : tv <= -0.25 ? '▼' : '•';
if (trEl.textContent !== tSym) trEl.textContent = tSym;
setClassIfChanged(trEl, `gauge-trend ${tCls}`);
const boxEl = $id(`gauge-box-${k}`);
if (boxEl) {
const tTitle = `Cliquer pour le diagnostic · Tendance mensuelle estimée : ${tv >= 0 ? '+' : ''}${tv.toFixed(1)} %`;
if (boxEl.title !== tTitle) boxEl.title = tTitle;
}
}
const bar = $id(`b-${k}`);
if (bar) {
const wStr = `${v}%`;
if (bar.style.width !== wStr) bar.style.width = wStr;
const gradStr = cbGradMap(k);
if (bar.dataset.grad !== gradStr) { bar.dataset.grad = gradStr; bar.style.background = gradStr; }
}
}
updateAdvisorBadge();
if (state.started) {
state._hudLastStats = { ...state.stats };
}
if (state.activePopoverStat) {
renderStatPopover(state.activePopoverStat);
const activeBox = $id(`gauge-box-${state.activePopoverStat}`);
if (activeBox) positionStatPopover(activeBox);
}
const defconPill = $id('pill-defcon');
const defconCd = (state.defcon === 1 && state.defconSystem && state.defconSystem.crisisCountdown > 0 && !(state.campaignRules && state.campaignRules.noNukes))
  ? state.defconSystem.crisisCountdown
  : 0;
if (defconPill) {
setClassIfChanged(defconPill, `go-pill defcon-${state.defcon}`);
const defSub = isCompact
? (state.defcon === 5 ? 'Paix' : state.defcon === 4 ? 'Vigil.' : state.defcon === 3 ? 'Tension' : state.defcon === 2 ? 'Alerte' : defconCd > 0 ? `J-${defconCd}t!` : 'NUCL.!')
: (state.defcon === 5 ? 'Paix stable' : state.defcon === 4 ? 'Vigilance' : state.defcon === 3 ? 'Tension élevée' : state.defcon === 2 ? 'Alerte critique' : defconCd > 0 ? `Compte à rebours : ${defconCd}t !` : 'Seuil nucléaire !');
setTextIfChanged('hud-defcon-label', `DEFCON ${state.defcon}`);
setTextIfChanged('hud-defcon-sub', defSub);
}
const defconMob = $id('btn-defcon-mobile');
if (defconMob) {
const mobCls = state.defcon <= 2 ? 'btn-hud mob-defcon-chip tabular crit' : state.defcon === 3 ? 'btn-hud mob-defcon-chip tabular warn' : 'btn-hud mob-defcon-chip tabular';
setClassIfChanged(defconMob, mobCls);
setTextIfChanged(defconMob, defconCd > 0 ? `D1·${defconCd}t` : `D${state.defcon}`);
}
const econPill = $id('pill-econ-live');
if (econPill && state.started) {
const cPts = state.corporate ? state.corporate.points : 0;
const cName = state.corporate ? state.corporate.indexName : 'Bourse';
const dPct = state.debt ? Math.round(state.debt.ratioPct) : 0;
const dRate = state.debt ? state.debt.rating : 'A';
let crashedCnt = 0;
const comps = state.corporate && state.corporate.companies;
if (comps) {
for (let ci = 0; ci < comps.length; ci++) if (comps[ci].crashed) crashedCnt++;
}
const ptsStr = cPts.toLocaleString('fr-FR');
setTextIfChanged('hud-econ-idx', crashedCnt > 0 ? `💥 ${cName} ${ptsStr}` : `${cName} ${ptsStr}`);
setTextIfChanged('hud-econ-debt', crashedCnt >= 2 ? `KRACH (${crashedCnt}) · Dette ${dPct}%` : `Dette ${dPct}% (${dRate})`);
econPill.classList.toggle('debt-danger', dPct >= 145 || crashedCnt > 0);
}
let readyM = null;
let readyMCount = 0;
let firstM = null;
let firstMProg = null;
if (state.started) {
ensureStrategicMissions();
const ms = state.missions || [];
for (let mi = 0; mi < ms.length; mi++) {
const m = ms[mi];
const pr = evaluateMissionProgress(m);
if (mi === 0) { firstM = m; firstMProg = pr; }
if (pr.done) {
readyMCount++;
if (!readyM) readyM = m;
}
}
}
const mStrip = $id('btn-card-mission-strip');
if (mStrip && state.started) {
const activeFoc = getActiveNationalFocusDef();
if (readyM) {
mStrip.classList.add('has-claim');
setTextIfChanged('card-mission-text', `🏆 Objectif accompli : ${readyM.title}`);
setTextIfChanged('card-mission-tag', 'Réclamer !');
} else {
mStrip.classList.remove('has-claim');
if (firstM && firstMProg) {
setTextIfChanged('card-mission-text', `${activeFoc ? `${activeFoc.icon} ${activeFoc.name} (${state.nationalFocus.monthsLeft}m) · ` : ''}${firstM.icon} ${firstM.title}`);
setTextIfChanged('card-mission-tag', `${firstMProg.pct}%`);
} else {
setTextIfChanged('card-mission-text', activeFoc ? `${activeFoc.icon} Cap : ${activeFoc.name} (${state.nationalFocus.monthsLeft}m)` : '🎯 Choisir un Cap Stratégique (Gratuit)');
setTextIfChanged('card-mission-tag', activeFoc ? `${state.nationalFocus.monthsLeft}m` : 'Choisir');
}
}
}
const arcStrip = $id('campaign-arc-strip');
if (arcStrip && state.started && typeof getCampaignEraProgress === 'function' && typeof ensureCampaignArcAndMomentum === 'function') {
const { mom } = ensureCampaignArcAndMomentum();
const ep = getCampaignEraProgress();
const isGold = mom.goldenAgeTurns > 0;
arcStrip.classList.toggle('is-golden-age', isGold);
setTextIfChanged('arc-era-label', `Ère ${ep.currentEra.roman} · ${ep.currentEra.name}`);
setTextIfChanged('arc-streak-label', isGold ? `✨ Âge d’Or ${mom.goldenAgeTurns}t` : `🔥 Élan ${mom.streak}/5`);
setTextIfChanged('arc-next-teaser', `${ep.nextHint} · ${ep.pct}%`);
const fillEl = $id('arc-progress-fill');
if (fillEl) {
const targetW = `${ep.pct}%`;
if (fillEl.style.width !== targetW) fillEl.style.width = targetW;
}
}
if (state.started) {
setHtmlIfChanged('tab-btn-focus', readyMCount > 0
? `🎯 Cap & Objectifs <span class="tab-badge-ready" style="background:#30D158;box-shadow:0 0 8px #30D158"></span>`
: `🎯 Cap & Objectifs`);
}
setTextIfChanged('hud-softpower-val', `${Math.round(state.softPower)}%`);
const activeContCnt = getActiveContinents().length;
setTextIfChanged('hud-continents-val', isCompact ? `${activeContCnt}/7 actifs` : `${activeContCnt} / 7 actifs`);
const unBtn = $id('btn-un-summit');
if (unBtn) {
let readyCouncils = 0;
if (isCompact && state.unCooldown > 0) {
for (let ci = 0; ci < CONTINENTAL_COUNCILS.length; ci++) {
const cid = CONTINENTAL_COUNCILS[ci].id;
if (getNationCouncilAccess(state.playerId, cid).unlocked && !(state.councilCooldowns && state.councilCooldowns[cid] > 0)) readyCouncils++;
}
}
unBtn.disabled = !state.started || state.ended;
setHtmlIfChanged('btn-un-summit', state.unCooldown > 0
? (isCompact ? `<span>🏛️ Conseils (${readyCouncils})</span>` : `<span>🏛️ ONU (${state.unCooldown}t) · Conseils</span>`)
: (isCompact ? `<span>🏛️ Conseils</span>` : `<span>🏛️ ONU & Conseils</span>`));
}
const intBadge = $id('hud-integrity-badge');
if (intBadge) {
const showInt = state.integrityCompromised ? 'inline-flex' : 'none';
if (intBadge.style.display !== showInt) intBadge.style.display = showInt;
}
const threatPill = $id('hud-threat-pill');
if (threatPill) {
const tl = Math.round(state.threatLevel || 0);
if (state.started && tl >= 20) {
if (threatPill.style.display !== 'inline-flex') threatPill.style.display = 'inline-flex';
threatPill.classList.toggle('high', tl >= 65);
setTextIfChanged(threatPill, tl >= 65 ? `🔥 Coalition ! (${tl})` : `🔥 Menace : ${tl}`);
} else if (threatPill.style.display !== 'none') {
threatPill.style.display = 'none';
}
}
const warPill = $id('hud-war-effort');
let pWarCount = 0;
let totalBud = 0, totalPib = 0, totalPc = 0, sumAir = 0, hasEncirclement = false;
if (state.started && !state.ended && Array.isArray(state.wars)) {
for (let wi = 0; wi < state.wars.length; wi++) {
const w = state.wars[wi];
if (w.isAIvsAI || !state.nations[w.attacker] || !state.nations[w.defender]) continue;
pWarCount++;
const uk = computePlayerWarUpkeep(w.playerDeployment || 45, pWarCount, w.posture || 'balanced');
totalBud += uk.budCost;
totalPib += uk.pibCost;
const tacW = typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(w) : w.tactical;
if (tacW) {
totalPc += Math.round(tacW.commandPoints || 0);
sumAir += Math.round(tacW.airSuperiority || 50);
if (tacW.encirclementActive) hasEncirclement = true;
}
}
}
const isAtWar = Boolean(state.started && !state.ended && pWarCount > 0);
const avgAir = pWarCount > 0 ? Math.round(sumAir / pWarCount) : 50;
if (document.body.classList.contains('in-active-war') !== isAtWar) {
document.body.classList.toggle('in-active-war', isAtWar);
}
setTextIfChanged('ticker-label', isAtWar ? '⚔️ ÉTAT DE GUERRE' : 'ORDRE MONDIAL');
if (warPill) {
if (isAtWar) {
warPill.classList.add('active');
const encTag = hasEncirclement ? ' · ↪️' : '';
setTextIfChanged(warPill, `⚔️ ${pWarCount} front${pWarCount > 1 ? 's' : ''} · ✈️ ${avgAir}% · 🎖️ ${totalPc} PC · −${totalBud.toFixed(1).replace('.0', '')}% Bud${encTag}`);
} else {
warPill.classList.remove('active');
const surp = state.stats.pib > 75 ? 0.45 : state.stats.pib > 56 ? 0.2 : 0;
setTextIfChanged(warPill, surp > 0 ? `🕊️ Paix : +${surp.toFixed(2).replace(/0$/, '').replace('.', ',')}% excédent Bud/m` : '🕊️ Paix : 0% coût/mois');
}
}
const warMobBtn = $id('btn-war-mobile');
if (warMobBtn) {
setTextIfChanged(warMobBtn, hasEncirclement ? `⚔️${pWarCount}!` : `⚔️${pWarCount}`);
}
const warHqPill = $id('pill-war-hq');
if (warHqPill) {
warHqPill.classList.toggle('is-war-active', isAtWar);
setTextIfChanged('hud-warhq-label', isAtWar ? 'QG Opérations' : 'État-Major');
setTextIfChanged('hud-warhq-sub', isAtWar ? `${pWarCount} front${pWarCount > 1 ? 's' : ''} · ${totalPc} PC` : 'En veille');
}
const sbWarTabs = $id('sidebar-war-tabs');
if (sbWarTabs) {
const wantDisp = isAtWar ? 'flex' : 'none';
if (sbWarTabs.style.display !== wantDisp) sbWarTabs.style.display = wantDisp;
setTextIfChanged('sb-war-count', String(pWarCount));
if (!isAtWar && document.body.classList.contains('sidebar-war-only')) {
document.body.classList.remove('sidebar-war-only');
$id('btn-sb-tab-all')?.classList.add('active');
$id('btn-sb-tab-war')?.classList.remove('active');
}
}
setTextIfChanged('mob-warroom-sub', isAtWar ? `${pWarCount} front${pWarCount > 1 ? 's' : ''} · ${totalPc} PC` : '3 secteurs & interarmées');
if (typeof updateNationPoleBadges === 'function') updateNationPoleBadges();
if (state.research?.active) {
setHtmlIfChanged('tab-btn-rnd', `🔬 Recherche & Dév. (${state.research.active.monthsLeft}m)`);
} else {
const doneCount = (state.research?.completed || []).length;
setHtmlIfChanged('tab-btn-rnd', doneCount < RESEARCH_TECHS_DEF.length && state.stats.bud >= 8
? `🔬 Recherche & Dév. <span class="tab-badge-ready" style="background:#64D2FF;box-shadow:0 0 8px #64D2FF"></span>`
: `🔬 Recherche & Dév.`);
}
if (state.spaceProgram?.activeStage) {
setHtmlIfChanged('tab-btn-space', `🚀 Course à l’Espace (${state.spaceProgram.activeStage.monthsLeft}m)`);
} else if (typeof canNationLaunchSpaceRocket === 'function' && canNationLaunchSpaceRocket(state.playerId)) {
setHtmlIfChanged('tab-btn-space', `🚀 Course à l’Espace <span class="tab-badge-ready" style="background:#FACC15;box-shadow:0 0 8px #FACC15"></span>`);
} else {
setHtmlIfChanged('tab-btn-space', `🚀 Course à l’Espace`);
}
if (state.started) {
const ranking = getSortedRanking();
const playerRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const playerScore = ranking[playerRank - 1]?.score || 0;
setTextIfChanged('ticker-rank', `Rang : #${playerRank} / ${ranking.length} · ${playerScore} pts`);
} else {
setTextIfChanged('ticker-rank', `Rang : — / ${COUNTRIES_DEF.length}`);
}
renderCrisesSlot();
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
renderInspector();
updateJournalBadge();
if (typeof SFX.updateAmbientState === 'function') SFX.updateAmbientState(state.started && state.wars.some(w => !w.isAIvsAI), state.defcon);
if (typeof updateSheetPeekSummary === 'function') updateSheetPeekSummary();
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
__BRIDGE__.notifyStateUpdated();
}
}
function computeMacroSnapshotPoint() {
const turn = Math.max(1, Number(state.turn) || 1);
const year = 2026 + Math.floor((turn - 1) / 12);
const month = ((turn - 1) % 12) + 1;
const playerPib = Number(clampFloat(state.stats?.pib ?? 55, 0, 100).toFixed(1));
let weightedEcon = 0;
let totalWeight = 0;
if (state.nations) {
for (const id in state.nations) {
const n = state.nations[id];
if (!n || n.annexedBy) continue;
const eco = id === state.playerId ? playerPib : Number(n.economy ?? 50);
const w = typeof getNationMacroWeight === 'function' ? getNationMacroWeight(id) : 1;
weightedEcon += eco * w;
totalWeight += w;
}
}
const worldPib = Number(clampFloat(totalWeight > 0 ? weightedEcon / totalWeight : 50, 5, 100).toFixed(1));
const playerInflation = Number(clampFloat(state.monetary?.inflation ?? 2.4, 0.2, 18.0).toFixed(1));
const mkt = state.market || { oil: 100, chips: 100, grain: 100, rareEarths: 100 };
const commodityDelta = (((mkt.oil || 100) - 100) * 0.45 + ((mkt.grain || 100) - 100) * 0.3 + ((mkt.chips || 100) - 100) * 0.15 + ((mkt.rareEarths || 100) - 100) * 0.1) / 18;
const activeWarsCount = Array.isArray(state.wars) ? state.wars.length : 0;
const warPressure = Math.min(2.4, activeWarsCount * 0.22);
const defconPressure = Math.max(0, (5 - (Number(state.defcon) || 5)) * 0.55);
const energyShock = state.energyCrisis && state.energyCrisis.active ? 1.8 : 0;
const crisisPressure = Array.isArray(state.worldCrises) ? Math.min(1.6, state.worldCrises.length * 0.45) : 0;
const baseWorldInf = 2.6 + commodityDelta + warPressure + defconPressure + energyShock + crisisPressure + (playerInflation - 2.4) * 0.18;
const worldInflation = Number(clampFloat(baseWorldInf, 0.4, 16.5).toFixed(1));
return { turn, year, month, playerPib, worldPib, worldInflation, playerInflation };
}
function recordMacroHistoryPoint(reset = false) {
if (!Array.isArray(state.macroHistory) || reset) state.macroHistory = [];
const pt = computeMacroSnapshotPoint();
const last = state.macroHistory[state.macroHistory.length - 1];
if (last && last.turn === pt.turn) {
state.macroHistory[state.macroHistory.length - 1] = pt;
} else {
state.macroHistory.push(pt);
if (state.macroHistory.length > 240) state.macroHistory = state.macroHistory.slice(-240);
}
}
function formatInlineTemperatures(str) {
if (typeof str !== 'string' || str.indexOf('°C') === -1) return str;
const tempUnit = (typeof window !== 'undefined' && window.__HEGEMONIE_TEMPERATURE_UNIT__)
|| (typeof window !== 'undefined' && window.__HEGEMONIE_ENGINE_SETTINGS__?.display?.temperatureUnit)
|| 'celsius';
if (tempUnit !== 'fahrenheit') return str;
return str.replace(/(-?\d+(?:[.,]\d+)?)\s*°C/g, (_, numStr) => {
const c = Number(String(numStr).replace(',', '.'));
if (!Number.isFinite(c)) return `${numStr} °C`;
const f = Math.round((c * 9) / 5 + 32);
return `${f} °F`;
});
}
function personalizeText(str) {
const def = COUNTRIES_MAP[state.playerId] || COUNTRIES_DEF[0];
const replaced = String(str || '')
.replace(/\{COUNTRY\}/g, getPlayerDisplayName())
.replace(/\{CAPITAL\}/g, state.formedNation ? state.formedNation.capital : def.capital)
.replace(/\{PALACE\}/g, state.formedNation ? state.formedNation.palace : def.palace);
return formatInlineTemperatures(replaced);
}
function renderCardUI(card, isUrgent) {
clearGaugeHoverPulse();
state.currentCard = { card, isUrgent };
const cardEl = document.getElementById('decision-card');
cardEl.classList.toggle('urgent', isUrgent);
if (FX.canAnimate()) {
cardEl.classList.remove('card-enter');
void cardEl.offsetWidth;
cardEl.classList.add('card-enter');
}
document.getElementById('card-category').textContent = isUrgent ? card.source : card.cat;
document.getElementById('card-turn').textContent = `Tour ${state.turn}`;
document.getElementById('card-title').textContent = personalizeText(card.title);
document.getElementById('card-body').textContent = personalizeText(card.body);
const list = document.getElementById('choices-list');
list.innerHTML = '';
card.choices.forEach((ch, idx) => {
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'choice-btn';
const domains = [];
if (ch.sp && Object.keys(ch.sp).length) domains.push('Diplomatie');
if (ch.defconDelta) domains.push('DEFCON');
if (ch.rndMonths || ch.rndDiscount) domains.push('R&D');
if (ch.logisticsFx) domains.push('Corridors');
if (ch.softDelta) domains.push('Rayonnement');
if (typeof ch.debtDelta === 'number' && ch.debtDelta !== 0) domains.push('Dette');
if (ch.parlDelta && !IDEOLOGY_INFO[state.regime]?.radical) domains.push('Parlement');
if (ch.domainHint) domains.push(ch.domainHint);
const domHtml = domains.length ? `<span class="choice-meta">${escapeHTML(domains.slice(0, 3).join(' · '))}</span>` : '';
btn.innerHTML = `<span class="choice-row"><span class="choice-kbd tabular" aria-hidden="true">${idx + 1}</span><span class="choice-copy"><span class="choice-text">${escapeHTML(personalizeText(ch.text))}</span>${domHtml}</span></span>`;
btn.addEventListener('mouseenter', () => setGaugeHoverPulse(ch.fx));
btn.addEventListener('focus', () => setGaugeHoverPulse(ch.fx));
btn.addEventListener('mouseleave', clearGaugeHoverPulse);
btn.addEventListener('blur', clearGaugeHoverPulse);
btn.addEventListener('click', () => handleChoice(idx));
list.appendChild(btn);
});
const deckScroll = document.getElementById('deck-scroll-body');
if (deckScroll && window.innerWidth <= 850) deckScroll.scrollTop = 0;
if (typeof updateSheetPeekSummary === 'function') updateSheetPeekSummary();
}
const MICRO_EASTER_EGG_CARDS = {
VA: {
source: '✨ ARCHIVES SECRÈTES DU VATICAN',
title: 'Opération Garde Suisse 2.0',
body: 'Sous la Basilique Saint-Pierre, un parchemin chiffré de la Renaissance vient d’être exhumé tandis que la Garde Suisse présente un prototype de hallebarde en titane.',
choices: [
{ text: 'Déclassifier les archives diplomatiques secrètes pour stupéfier les chancelleries', fx: { pop: 6, pib: 4, bud: 4 }, sp: { IT: 14, FR: 12, ES: 12, PL: 14 }, softDelta: 12 },
{ text: 'Équiper la Garde Suisse d’exosquelettes et de hallebardes haute technologie', fx: { arm: 14, pop: 4, bud: -4 }, softDelta: 6 }
]
},
MC: {
source: '✨ DÉPÊCHE SECRÈTE DU ROCHER',
title: 'Le Grand Prix Diplomatique',
body: 'À la veille du Grand Prix de Formule 1, les dirigeants du G20 et des fonds souverains demandent à négocier secrètement à bord des méga-yachts du port Hercule.',
choices: [
{ text: 'Transformer la grille de départ en sommet économique clandestin', fx: { bud: 10, pib: 6, pop: 4 }, sp: { FR: 12, IT: 10, US: 10 }, softDelta: 10 },
{ text: 'Gagner 2 km² supplémentaires sur la Méditerranée par ingénierie marine', fx: { pib: 8, pouv: 6, bud: -4, pop: 5 }, softDelta: 6 }
]
},
LI: {
source: '✨ CHRONIQUE ALPINE · 1866–2026',
title: 'L’Armée de 80 Soldats Revenus à 81',
body: 'En hommage à l’expédition historique de 1866 où vos 80 soldats étaient revenus à 81 après s’être fait un ami étranger, un milliardaire propose aussi de louer tout le pays pour un week-end.',
choices: [
{ text: 'Rééditer la marche des 81 soldats et inviter Vienne et Berne à un banquet alpin', fx: { pop: 8, arm: 6, pouv: 4 }, sp: { CH: 16, AT: 16, DE: 10 }, softDelta: 10 },
{ text: 'Accepter de louer symboliquement la Principauté pour un week-end VIP', fx: { bud: 12, pib: 6, pop: -2 }, softDelta: 8 }
]
},
SM: {
source: '✨ RÉPUBLIQUE DE L’AN 301',
title: 'La Lettre d’Abraham Lincoln',
body: 'La plus vieille république du monde (fondée en 301 ap. J.-C.) retrouve la correspondance de 1861 avec Abraham Lincoln. Les conseillers du Mont Titano proposent un geste historique.',
choices: [
{ text: 'Envoyer des parchemins de citoyenneté d’honneur aux capitales mondiales', fx: { pop: 7, pib: 5, bud: 4 }, sp: { US: 16, IT: 14, FR: 10 }, softDelta: 12 },
{ text: 'Fortifier les trois tours médiévales du Mont Titano en cyber-citadelle', fx: { arm: 12, pib: 4, bud: -3 }, softDelta: 6 }
]
},
AD: {
source: '✨ PARADOXE DES PYRÉNÉES',
title: 'Le Sommet des Co-Princes',
body: 'Grâce au statut unique d’Andorre, votre gouvernement peut convoquer simultanément Paris et Madrid autour d’un traité pyrénéen hors-norme.',
choices: [
{ text: 'Convoquer le Co-Prince pour sceller un corridor privilégié franco-espagnol', fx: { pib: 7, bud: 6, pop: 5 }, sp: { FR: 16, ES: 16 }, softDelta: 10 },
{ text: 'Creuser le plus grand tunnel commercial détaxé d’Europe à 2 000 m d’altitude', fx: { bud: 10, pouv: 8, pib: 5 }, softDelta: 5 }
]
},
LU: {
source: '✨ AGENCE SPATIALE DU GRAND-DUCHÉ',
title: 'La Ruée vers l’Astéroïde 16 Psyché',
body: 'Pionnier mondial du droit minier spatial, le Luxembourg est prêt à lancer un prospecteur orbital vers un astéroïde métallique riche en platine.',
choices: [
{ text: 'Financer la sonde minière grand-ducale vers l’astéroïde 16 Psyché', fx: { pib: 10, bud: 6, arm: 4 }, softDelta: 12 },
{ text: 'Étendre la gratuité totale des transports à des lignes transfrontalières express', fx: { pop: 9, pouv: 8, bud: -4 }, sp: { FR: 10, BE: 12, DE: 10 }, softDelta: 8 }
]
},
SG: {
source: '✨ CITÉ-JARDIN CYBERNÉTIQUE',
title: 'Le Décret du Chewing-Gum',
body: 'Un sommet technologique international s’ouvre à Marina Bay. La presse mondiale ironise sur l’interdiction historique du chewing-gum pendant que le port autonome bat tous les records.',
choices: [
{ text: 'Maintenir la tolérance zéro et automatiser 100 % du détroit par drones marins', fx: { pib: 8, bud: 8, arm: 6 }, softDelta: 6 },
{ text: 'Créer des « visas chewing-gum diplomatiques » pour un coup médiatique planétaire', fx: { pop: 7, pouv: 5, pib: 4 }, sp: { US: 10, CN: 10, AU: 10 }, softDelta: 14 }
]
},
IS: {
source: '✨ ALERTE ATLANTIQUE NORD',
title: 'La 4e Guerre de la Morue',
body: 'Des chalutiers étrangers s’approchent de vos eaux poissonneuses au moment même où vos centrales volcaniques produisent un excédent géothermique colossal.',
choices: [
{ text: 'Déployer les garde-côtes islandais et bluffer la Royal Navy comme en 1975', fx: { pop: 10, arm: 10, bud: 4 }, sp: { UK: -6, NO: 12 }, softDelta: 10 },
{ text: 'Alimenter les plus grands centres de données IA d’Europe par énergie volcanique', fx: { pib: 10, bud: 9, pouv: 5 }, sp: { UK: 10, US: 10, DE: 10 }, softDelta: 8 }
]
},
TV: {
source: '✨ L’EMPIRE DU DOMAINE .TV',
title: 'Renégociation Planétaire du .tv',
body: 'Votre micro-archipel détient l’extension Internet « .tv » utilisée par les géants mondiaux du streaming. Le contrat de licence expire à minuit.',
choices: [
{ text: 'Tripler les redevances sur toutes les plateformes de streaming de la planète', fx: { bud: 16, pib: 10, pouv: 8 }, softDelta: 8 },
{ text: 'Bâtir la première république souveraine 100 % hébergée dans le cloud mondial', fx: { pib: 8, pop: 8, arm: 4 }, sp: { AU: 12, NZ: 12, US: 10 }, softDelta: 15 }
]
},
CR: {
source: '✨ DOCTRINE PURA VIDA',
title: 'Zéro Armée, 100 % Diplomatie',
body: 'Sans armée permanente depuis 1948, le Costa Rica est sollicité par l’ONU pour devenir le médiateur officiel des tensions mondiales.',
choices: [
{ text: 'Proclamer la Charte Pura Vida à l’ONU et apaiser les tensions planétaires', fx: { pop: 10, pib: 6, bud: 5 }, softDelta: 14, defconDelta: -10 },
{ text: 'Former discrètement une brigade d’élite de « gardes forestiers tactiques »', fx: { arm: 14, pop: 4, bud: -3 }, softDelta: 4 }
]
},
NR: {
source: '✨ 21 KM² D’AMBITION',
title: 'Le Comeback de la Plus Petite Île',
body: 'Plus petite république insulaire du monde, Nauru fait le tour de l’île en 20 minutes à pied… mais attire aujourd’hui tous les regards du Pacifique.',
choices: [
{ text: 'Lancer une coopérative souveraine de terres rares abyssales dans le Pacifique', fx: { bud: 14, pib: 10, pouv: 6 }, softDelta: 8 },
{ text: 'Transformer l’atoll en sanctuaire diplomatique neutre pour sommets secrets', fx: { pop: 9, bud: 8 }, sp: { AU: 14, NZ: 14, JP: 12 }, softDelta: 14 }
]
},
BT: {
source: '✨ ROYAUME DU DRAGON TONNERRE',
title: 'L’Indice du Bonheur National Brut',
body: 'L’Assemblée générale de l’ONU vous invite à présenter votre célèbre « Bonheur National Brut » face aux économistes obsédés par le PIB.',
choices: [
{ text: 'Exporter le Bonheur National Brut et déclencher une vague de détente mondiale', fx: { pop: 12, pouv: 8, bud: 4 }, sp: { IN: 14, JP: 12, FR: 10 }, softDelta: 16, defconDelta: -8 },
{ text: 'Moderniser discrètement les forteresses himalayennes du Dragon', fx: { arm: 12, pop: 6, pib: 4 }, softDelta: 6 }
]
},
MT: {
source: '✨ MÉDITERRANÉE CENTRALE',
title: 'Le Retour des Chevaliers de Malte',
body: 'À La Valette, les archives de l’Ordre souverain de Malte inspirent une initiative maritime audacieuse au carrefour de l’Europe et de l’Afrique.',
choices: [
{ text: 'Réactiver le prestige diplomatique des Chevaliers en Méditerranée', fx: { pop: 7, pib: 6, bud: 6 }, sp: { IT: 14, FR: 10, GR: 12 }, softDelta: 12 },
{ text: 'Créer une flottille rapide de patrouille et de sécurisation des câbles sous-marins', fx: { arm: 12, bud: 4, pib: 5 }, softDelta: 6 }
]
}
};
const MICRO_TAP_EASTER_EGGS = {
VA: { msg: '🕊️ Fumée blanche détectée sur la Place Saint-Pierre !', color: '#FEF08A' },
MC: { msg: '🏎️ Record du tour pulvérisé dans l’épingle du Fairmont à Monaco !', color: '#FACC15' },
LI: { msg: '🥾 Liechtenstein : 80 soldats partis en manœuvre, 81 rentrés avec un nouvel ami !', color: '#60A5FA' },
SM: { msg: '📜 Saint-Marin : république invaincue depuis l’an 301 après J.-C. !', color: '#38BDF8' },
AD: { msg: '🏔️ Andorre : le tunnel hors-taxes pyrénéen tourne à plein régime !', color: '#F59E0B' },
LU: { msg: '🚀 Luxembourg : prospecteur d’astéroïdes prêt sur le pas de tir !', color: '#38BDF8' },
SG: { msg: '🌴 Singapour : l’interdiction du chewing-gum reste scrupuleusement respectée !', color: '#34D399' },
IS: { msg: '🌋 Islande : énergie géothermique à 100 %, morues sous haute surveillance !', color: '#64D2FF' },
TV: { msg: '📺 Tuvalu : merci pour vos clics ! Redevance .tv encaissée !', color: '#A78BFA' },
CR: { msg: '🦥 Costa Rica : mode Pura Vida activé — zéro armée, sérénité maximale !', color: '#30D158' },
NR: { msg: '🏝️ Nauru : 21 km² de surface, 100 % d’ambition géopolitique !', color: '#FBBF24' },
BT: { msg: '🐉 Bhoutan : l’indice du Bonheur National Brut vient d’atteindre 100 % !', color: '#FB923C' },
MT: { msg: '⚔️ Malte : les Chevaliers de La Valette veillent sur la Méditerranée !', color: '#F43F5E' }
};
let _microTapLastId = null;
let _microTapCount = 0;
let _microTapTs = 0;
const _microTapClaimed = new Set();
const CARD_NATION_ALIASES = {
US: /\b(états-unis|etats-unis|américain\w*|americain\w*|washington|pentagone|maison-blanche|wall street|usa|u\.s\.a\.|dollar américain|silicon valley|nasa)\b/i,
CN: /\b(chine|chinois\w*|pékin|pekin|shanghai|yuan|huawei|routes? de la soie)\b/i,
RU: /\b(russie|russe\w*|moscou|kremlin|gazprom|sibérie|siberie|rouble)\b/i,
IN: /\b(inde|indien\w*|new delhi|mumbai|roupie)\b/i,
UK: /\b(royaume-uni|britannique\w*|londres|city de londres|angleterre|downing street)\b/i,
FR: /\b(france|français\w*|francais\w*|paris|élysée|elysee)\b/i,
DE: /\b(allemagne|allemand\w*|berlin|bundeswehr|francfort)\b/i,
JP: /\b(japon|japonais\w*|tokyo|yen)\b/i,
IT: /\b(italie|italien\w*|rome)\b/i,
ES: /\b(espagne|espagnol\w*|madrid)\b/i,
CH: /\b(suisse\w*|berne|genève|geneve|zurich)\b/i,
AT: /\b(autriche|autrichien\w*|vienne)\b/i,
IR: /\b(iran|iranien\w*|téhéran|teheran)\b/i,
IL: /\b(israël|israel|israélien\w*|israelien\w*|tel-aviv|jérusalem|jerusalem)\b/i,
UA: /\b(ukraine|ukrainien\w*|kiev|kyiv)\b/i,
SA: /\b(arabie saoudite|saoudien\w*|riyad)\b/i,
TR: /\b(turquie|turc\w*|ankara|istanbul)\b/i,
TW: /\b(taïwan|taiwan|taïwanais\w*|taiwanais\w*|taipei|tsmc)\b/i,
KP: /\b(corée du nord|coree du nord|nord-coréen\w*|pyongyang)\b/i,
KR: /\b(corée du sud|coree du sud|sud-coréen\w*|séoul|seoul)\b/i,
BR: /\b(brésil|bresil|brésilien\w*|bresilien\w*|brasilia)\b/i,
CA: /\b(canada|canadien\w*|ottawa)\b/i,
AU: /\b(australie|australien\w*|canberra)\b/i,
PL: /\b(pologne|polonais\w*|varsovie)\b/i
};
let _annexedMatcherSig = '';
let _annexedMatchersCache = [];
function _escapeCardRegExp(str) {
return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function getAnnexedNationMatchers() {
if (!state || !state.nations) return [];
const deadIds = [];
for (const id in state.nations) {
const n = state.nations[id];
if (n && isNationConquered(n)) deadIds.push(id);
}
if (deadIds.length === 0) {
_annexedMatcherSig = '';
_annexedMatchersCache = [];
return _annexedMatchersCache;
}
deadIds.sort();
const sig = deadIds.join(',');
if (sig === _annexedMatcherSig) return _annexedMatchersCache;
const out = [];
for (let i = 0; i < deadIds.length; i++) {
const id = deadIds[i];
const n = state.nations[id];
const def = (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP[id]) || null;
const patterns = [];
if (CARD_NATION_ALIASES[id]) patterns.push(CARD_NATION_ALIASES[id]);
const rawTerms = new Set();
if (def && def.name && def.name.length >= 3) rawTerms.add(def.name.trim());
if (n && n.name && n.name.length >= 3) rawTerms.add(n.name.trim());
if (def && def.capital && def.capital.length >= 4) rawTerms.add(def.capital.trim());
rawTerms.forEach(term => {
try {
patterns.push(new RegExp(`(?<![\\p{L}\\p{N}])${_escapeCardRegExp(term)}(?![\\p{L}\\p{N}])`, 'iu'));
} catch (_) {
patterns.push(new RegExp(`\\b${_escapeCardRegExp(term)}\\b`, 'i'));
}
});
if (patterns.length > 0) out.push({ id, patterns });
}
_annexedMatcherSig = sig;
_annexedMatchersCache = out;
return out;
}
function isCardReferencingAnnexedNation(card) {
if (!card || !state || !state.nations) return false;
if (Array.isArray(card._refNationIds)) {
for (let i = 0; i < card._refNationIds.length; i++) {
const rid = card._refNationIds[i];
if (!rid) continue;
const rn = state.nations[rid];
if (!rn || isNationConquered(rn)) return true;
}
}
const matchers = getAnnexedNationMatchers();
if (matchers.length === 0) return false;
let textBlob = `${card.source || ''} ${card.cat || ''} ${card.title || ''} ${card.body || ''}`;
if (Array.isArray(card.choices)) {
for (let i = 0; i < card.choices.length; i++) {
if (card.choices[i] && card.choices[i].text) textBlob += ' ' + card.choices[i].text;
}
}
for (let i = 0; i < matchers.length; i++) {
const pats = matchers[i].patterns;
for (let j = 0; j < pats.length; j++) {
if (pats[j].test(textBlob)) return true;
}
}
return false;
}
function sanitizeCardForAnnexedNations(card) {
if (!card || !Array.isArray(card.choices) || !state || !state.nations) return card;
let changed = false;
const cleanChoices = card.choices.map(ch => {
if (!ch || !ch.sp || typeof ch.sp !== 'object') return ch;
const nextSp = {};
let spChanged = false;
for (const spId in ch.sp) {
const sn = state.nations[spId];
if (spId === state.playerId || !sn || isNationConquered(sn)) {
spChanged = true;
continue;
}
nextSp[spId] = ch.sp[spId];
}
if (!spChanged) return ch;
changed = true;
const copy = { ...ch };
if (Object.keys(nextSp).length > 0) copy.sp = nextSp;
else delete copy.sp;
return copy;
});
return changed ? { ...card, _sourceCard: card._sourceCard || card, choices: cleanChoices } : card;
}
function pickValidCardFromDeck(deck, indicesKey) {
if (!Array.isArray(deck) || deck.length === 0) return null;
const cleanList = (arr) => (Array.isArray(arr) ? arr : []).filter(i => Number.isInteger(i) && i >= 0 && i < deck.length);
state[indicesKey] = cleanList(state[indicesKey]);
for (let pass = 0; pass < 2; pass++) {
if (state[indicesKey].length === 0) state[indicesKey] = shuffleIndices(deck.length);
let guard = state[indicesKey].length;
while (state[indicesKey].length > 0 && guard-- > 0) {
const idx = state[indicesKey].pop();
const cand = deck[idx];
if (cand && !isCardReferencingAnnexedNation(cand)) {
return sanitizeCardForAnnexedNations(cand);
}
}
}
for (let i = 0; i < deck.length; i++) {
if (deck[i] && !isCardReferencingAnnexedNation(deck[i])) {
return sanitizeCardForAnnexedNations(deck[i]);
}
}
return null;
}
function tryBuildContextualEventCard() {
if (!state.started || state.ended || state.turn < 3) return null;
state.ctxEventCooldowns = state.ctxEventCooldowns || {};
const cdOk = (key, minGap = 6) => !state.ctxEventCooldowns[key] || (state.turn - state.ctxEventCooldowns[key]) >= minGap;
const markCd = (key) => { state.ctxEventCooldowns[key] = state.turn; };
const playerWars = (state.wars || []).filter(w => {
if (!w || w.isAIvsAI) return false;
if (w.attacker !== state.playerId && w.defender !== state.playerId) return false;
const oppId = w.attacker === state.playerId ? w.defender : w.attacker;
const opp = state.nations[oppId];
return Boolean(opp && !isNationConquered(opp));
});

// 1. Homeland counter-invasion crisis
const invadedWar = playerWars.find(w => w.attacker === state.playerId && w.tactical && (w.tactical.homelandInvadedPct || 0) >= 10);
if (invadedWar && cdOk('homeland_inv', 5)) {
markCd('homeland_inv');
const en = state.nations[invadedWar.defender];
const enName = en ? en.name : invadedWar.defender;
return {
_refNationIds: [invadedWar.defender],
source: '🚨 ALERTE DÉFENSE TERRITORIALE',
title: `Percée de ${enName} sur le sol de {COUNTRY}`,
body: `Les forces de ${enName} exploitent une brèche sur votre frontière et occupent déjà ${invadedWar.tactical.homelandInvadedPct} % de votre territoire. L’État-Major réclame une mesure d’exception immédiate.`,
choices: [
{
text: 'Décréter la mobilisation patriotique et contre-attaquer les secteurs envahis',
domainHint: 'Front +12%',
fx: { arm: 6, pop: 4, bud: -7, pib: -3 },
onSelect: () => {
if (!en || isNationConquered(en)) return;
if (invadedWar.tactical?.sectors) {
invadedWar.tactical.sectors.forEach(sc => { if ((sc.control || 0) < 0) sc.control = clamp(sc.control + 14, -100, 100); });
if (typeof syncWarProgressFromSectors === 'function') syncWarProgressFromSectors(invadedWar);
}
invadedWar.tactical.playerOrg = clamp((invadedWar.tactical.playerOrg || 75) + 12, 15, 100);
spawnShockwave(state.playerId, '#38BDF8', 110);
addChronicle(`MOBILISATION PATRIOTIQUE : Contre-offensive d’urgence contre les percées de ${enName} !`, 'war');
}
},
{
text: 'Évacuer les industries sensibles et activer la solidarité logistique des alliés',
domainHint: 'Économie & Ravit.',
fx: { pib: 5, bud: -4, pop: -2 },
onSelect: () => {
if (!en || isNationConquered(en)) return;
invadedWar.supply = clamp((invadedWar.supply || 70) + 18, 10, 100);
invadedWar.tactical.commandPoints = Math.min(invadedWar.tactical.maxCommandPoints || 8, (invadedWar.tactical.commandPoints || 0) + 2);
addChronicle(`LOGISTIQUE D’URGENCE : Usines repliées et pont de ravitaillement activé face à ${enName}.`, 'policy');
}
}
]
};
}

// 2. Enemy pocket encirclement exploitation
const encWar = playerWars.find(w => w.tactical && w.tactical.encirclementActive);
if (encWar && cdOk('enemy_pocket', 5)) {
markCd('enemy_pocket');
const isAtt = encWar.attacker === state.playerId;
const enId = isAtt ? encWar.defender : encWar.attacker;
const en = state.nations[enId];
const enName = en ? en.name : enId;
const pSec = encWar.tactical.sectors.find(sc => sc.encircled);
return {
_refNationIds: [enId],
source: '↪️ SALLE D’OPÉRATIONS — POCHE ENCERCLÉE',
title: `Garnison de ${enName} piégée (${pSec ? (pSec.name || pSec.label || pSec.id || 'Front') : 'Front'})`,
body: `Vos manœuvres de tenaille ont isolé plusieurs divisions de ${enName} sans ligne de repli. Les commandants encerclés manquent de munitions et de carburant.`,
choices: [
{
text: 'Lancer un ultimatum de reddition honorable pour hâter l’effondrement de la poche',
domainHint: 'Effondrement poche',
fx: { pop: 4, bud: -2 },
softDelta: 5,
onSelect: () => {
if (!en || isNationConquered(en)) return;
if (pSec) {
const dir = isAtt ? 1 : -1;
pSec.control = clamp((pSec.control || 0) + dir * 18, -100, 100);
pSec.fort = Math.max(0, (pSec.fort || 0) - 25);
if (typeof syncWarProgressFromSectors === 'function') syncWarProgressFromSectors(encWar);
}
en.army = clamp(en.army - 5, 10, 98);
if (typeof SFX.encircle === 'function') SFX.encircle();
addChronicle(`ULTIMATUM DE POCHE : Des régiments encerclés de ${enName} déposent les armes !`, 'war');
}
},
{
text: 'Concentrer l’artillerie et récupérer le matériel tactique dans le chaudron',
domainHint: 'Armée ennemie -8 · +2 PC',
fx: { arm: 3, bud: -4 },
onSelect: () => {
if (!en || isNationConquered(en)) return;
en.army = clamp(en.army - 8, 10, 98);
encWar.tactical.commandPoints = Math.min(encWar.tactical.maxCommandPoints || 8, (encWar.tactical.commandPoints || 0) + 2);
encWar.tactical.enemyOrg = clamp((encWar.tactical.enemyOrg || 70) - 18, 10, 100);
spawnShockwave(enId, '#FBBF24', 105);
addChronicle(`CHAUDRON D’ARTILLERIE : Lourdes pertes infligées aux forces encerclées de ${enName}.`, 'war');
}
}
]
};
}

// 3. Player troops encircled emergency breakout
const trappedWar = playerWars.find(w => w.tactical && w.tactical.playerEncircled);
if (trappedWar && cdOk('player_pocket', 5)) {
markCd('player_pocket');
const isAtt = trappedWar.attacker === state.playerId;
const enId = isAtt ? trappedWar.defender : trappedWar.attacker;
const en = state.nations[enId];
const enName = en?.name || enId;
const tSec = trappedWar.tactical.sectors.find(sc => sc.playerEncircled);
return {
_refNationIds: [enId],
source: '🚨 URGENCE TACTIQUE — CONTRE-ENCERCLEMENT',
title: `Vos forces isolées face à ${enName}`,
body: `Une contre-manœuvre de ${enName} a refermé l’étau sur votre secteur ${tSec ? tSec.name : ''}. Sans percée rapide, le ravitaillement de cette poche va s’épuiser.`,
choices: [
{
text: 'Engager un pont aérien d’urgence et ordonner une percée de dégagement',
domainHint: 'Dégagement & Org +15',
fx: { bud: -6, arm: -2, pop: 3 },
onSelect: () => {
if (!en || isNationConquered(en)) return;
if (tSec) {
const dir = isAtt ? 1 : -1;
tSec.control = clamp((tSec.control || 0) + dir * 12, -100, 100);
tSec.pocketTurns = 0;
if (typeof syncWarProgressFromSectors === 'function') syncWarProgressFromSectors(trappedWar);
}
trappedWar.supply = clamp((trappedWar.supply || 60) + 16, 15, 100);
trappedWar.tactical.playerOrg = clamp((trappedWar.tactical.playerOrg || 65) + 15, 15, 100);
addChronicle(`PERCÉE DE DÉGAGEMENT : Le pont aérien sauve nos troupes encerclées contre ${enName} !`, 'good');
}
},
{
text: 'Ordonner un repli tactique discipliné pour préserver nos divisions blindées',
domainHint: 'Sauve Armée · Repli',
fx: { arm: 3, pop: -3, bud: -2 },
onSelect: () => {
if (!en || isNationConquered(en)) return;
if (tSec) {
tSec.pocketTurns = 0;
tSec.fort = clamp((tSec.fort || 0) + 15, 0, 100);
}
trappedWar.tactical.playerOrg = clamp((trappedWar.tactical.playerOrg || 65) + 10, 15, 100);
addChronicle(`REPLI TACTIQUE : Nos divisions s’extraient de la poche contre ${enName} en bon ordre.`, 'war');
}
}
]
};
}

// 4. DEFCON <= 2 Nuclear brinkmanship crisis
if ((state.defcon || 5) <= 2 && cdOk('defcon_brink', 7)) {
markCd('defcon_brink');
return {
source: '☢️ SALLE DE CRISE — LIGNE ROUGE',
title: `Sommet d’urgence au seuil DEFCON ${state.defcon}`,
body: `Les radars d’alerte avancée tournent à plein régime et les marchés mondiaux tremblent. Les chancelleries proposent d’ouvrir une ligne rouge directe pour éviter l’escalade irréversible.`,
choices: [
{
text: 'Activer la ligne rouge diplomatique et proposer un moratoire sur les essais',
domainHint: 'Désescalade DEFCON',
fx: { pop: 5, pib: 3, arm: -2 },
defconDelta: -16,
softDelta: 7
},
{
text: 'Déployer les sous-marins stratégiques en posture de dissuasion absolue',
domainHint: 'Dissuasion · Armée',
fx: { arm: 6, bud: -5, pop: -2 },
defconDelta: 4
}
]
};
}

// 5. Sovereign debt crisis (> 135% GDP)
if (state.debt && (state.debt.ratioPct || 0) >= 135 && cdOk('debt_crisis', 7)) {
markCd('debt_crisis');
return {
source: '🏦 ALERTE TRÉSOR PUBLIC',
title: `Tension sur la dette souveraine (${Math.round(state.debt.ratioPct)} % PIB)`,
body: `Les agences de notation menacent d’abaisser la note de {COUNTRY}. Les taux d’emprunt flambent sur les marchés obligataires internationaux.`,
choices: [
{
text: 'Négocier un pacte de rigueur crédible pour rassurer les créanciers',
domainHint: 'Dette -16 %',
fx: { bud: 6, pop: -5, pouv: -4, pib: 2 },
onSelect: () => {
if (state.debt) state.debt.ratioPct = Math.max(25, state.debt.ratioPct - 16);
addChronicle('PACTE OBLIGATAIRE : La dette souveraine recule de 16 points de PIB.', 'policy');
}
},
{
text: 'Taxer les superprofits et restructurer souverainement les échéances',
domainHint: 'Dette -10 % · Social',
fx: { bud: 4, pop: 4, pib: -4, pouv: 2 },
onSelect: () => {
if (state.debt) state.debt.ratioPct = Math.max(25, state.debt.ratioPct - 10);
addChronicle('RESTRUCTURATION SOUVERAINE : Allègement de la dette financé par contribution exceptionnelle.', 'policy');
}
}
]
};
}

// 6. Active strait blockade response
const activeBlockades = state.straitBlockades
? Object.keys(state.straitBlockades).filter(sid => {
const blk = state.straitBlockades[sid];
if (!blk) return false;
if (blk.targetId && (!state.nations[blk.targetId] || isNationConquered(state.nations[blk.targetId]))) return false;
if (blk.actorId && (!state.nations[blk.actorId] || isNationConquered(state.nations[blk.actorId]))) return false;
return true;
})
: [];
if (activeBlockades.length > 0 && cdOk('strait_blk', 6)) {
markCd('strait_blk');
const bId = activeBlockades[0];
const sDef = typeof STRAITS_DEF !== 'undefined' ? STRAITS_DEF.find(s => s.id === bId) : null;
const sName = sDef ? sDef.name : bId;
return {
source: '⚓ CRISE MARITIME INTERNATIONALE',
title: `Blocus du détroit de ${sName}`,
body: `Le trafic maritime mondial subit de lourds détournements autour de ${sName}, faisant grimper les coûts du fret et menaçant l’approvisionnement énergétique.`,
choices: [
{
text: 'Déployer une coalition d’escorte navale pour rouvrir le passage stratégique',
domainHint: 'Lève le blocus',
fx: { bud: -5, pib: 5, arm: -2 },
softDelta: 6,
onSelect: () => {
if (state.straitBlockades && state.straitBlockades[bId]) delete state.straitBlockades[bId];
if (typeof SFX.treaty === 'function') SFX.treaty();
addChronicle(`LIBERTÉ DE NAVIGATION : L’escorte navale rouvre le détroit de ${sName} !`, 'good');
}
},
{
text: 'Basculer le fret vers les corridors ferroviaires et puiser dans les stocks stratégiques',
domainHint: 'Corridors Rail',
fx: { pib: 3, bud: -2, pouv: -2 },
logisticsFx: { id: `bypass_${bId}`, title: `Corridors terrestres de contournement (${sName})`, icon: '🚂', tone: 'good', turns: 4 }
}
]
};
}
return null;
}

function drawNextCard() {
clearGaugeHoverPulse();
if (state.started && state.turn === 2 && MICRO_EASTER_EGG_CARDS[state.playerId]) {
state.easterEggsSeen = state.easterEggsSeen || {};
if (!state.easterEggsSeen[state.playerId]) {
state.easterEggsSeen[state.playerId] = true;
const eeCard = MICRO_EASTER_EGG_CARDS[state.playerId];
if (!isCardReferencingAnnexedNation(eeCard)) {
const wrappedCard = sanitizeCardForAnnexedNations({
source: eeCard.source,
title: eeCard.title,
body: eeCard.body,
choices: eeCard.choices.map(ch => ({
...ch,
onSelect: () => {
if (ch.softDelta) state.softPower = clamp((state.softPower || 40) + ch.softDelta, 0, 100);
if (ch.defconDelta) adjustDefconTension(ch.defconDelta);
state.trophies.easterEggFound = true;
spawnShockwave(state.playerId, '#FACC15', 135);
setTicker(`✨ CHRONIQUE SECRÈTE : ${eeCard.title} — ${getPlayerDisplayName()} surprend la scène mondiale !`);
}
}))
});
renderCardUI(wrappedCard, true);
return;
}
}
}
if (state.pendingRefugeeCard) {
const refInfo = state.pendingRefugeeCard;
state.pendingRefugeeCard = null;
const fromAlive = !refInfo.fromId || (state.nations[refInfo.fromId] && !isNationConquered(state.nations[refInfo.fromId]));
const toAlive = !refInfo.toId || (state.nations[refInfo.toId] && !isNationConquered(state.nations[refInfo.toId]));
const refCard = {
_refNationIds: [refInfo.fromId, refInfo.toId].filter(Boolean),
source: 'DÉPÊCHE HUMANITAIRE URGENTE',
title: `Afflux de réfugiés aux frontières (${refInfo.fromName})`,
body: `Les combats entre ${refInfo.fromName} et ${refInfo.toName} poussent des milliers de civils vers {COUNTRY}. Les autorités frontalières demandent une directive immédiate.`,
choices: [
{
text: 'Organiser un accueil solidaire et ouvrir des centres d’hébergement',
fx: { pop: 4, bud: -5, pib: 2, pouv: -2 },
parlDelta: -2
},
{
text: 'Fermer hermétiquement les frontières et déployer les forces de l’ordre',
fx: { pop: -4, arm: 2, bud: -2, pouv: 1 },
sp: { US: -4 },
parlDelta: 3
}
]
};
if (fromAlive && toAlive && !isCardReferencingAnnexedNation(refCard)) {
renderCardUI(sanitizeCardForAnnexedNations(refCard), true);
return;
}
}
const ctxCard = tryBuildContextualEventCard();
if (ctxCard && !isCardReferencingAnnexedNation(ctxCard)) {
renderCardUI(sanitizeCardForAnnexedNations(ctxCard), true);
return;
}
const shouldUrgent =
state.turn > 1 &&
(state.turn % 4 === 0 || (state.stats.bud < 22 && Math.random() < 0.45) || (state.stats.pop < 24 && Math.random() < 0.4));
let card = null, isUrgent = false;
if (shouldUrgent) {
card = pickValidCardFromDeck(URGENT_DISPATCHES, 'urgentIndices');
isUrgent = Boolean(card);
}
if (!card) {
card = pickValidCardFromDeck(DECISION_CARDS, 'deckIndices');
isUrgent = false;
}
if (!card) {
card = sanitizeCardForAnnexedNations(DECISION_CARDS[0]);
isUrgent = false;
}
renderCardUI(card, isUrgent);
}
function applyEffectVector(fx) {
if (!fx) return;
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
if (!fx[k]) continue;
let delta = fx[k];
if (k === 'bud') {
if (delta < 0) {
const diffBudMult = state.difficulty === 'easy' ? 0.60 : state.difficulty === 'hard' ? 1.0 : 0.75;
delta = Math.min(-1, Math.round(delta * diffBudMult));
} else if (delta > 0 && state.difficulty !== 'hard') {
delta = Math.max(1, Math.round(delta * (state.difficulty === 'easy' ? 1.25 : 1.12)));
}
}
if (k === 'pouv' && delta < 0 && state.regime === 'communiste') delta = Math.round(delta * 0.5);
if (k === 'pib' && delta > 0 && state.regime === 'communiste') delta = Math.max(1, Math.round(delta * 0.72));
if (k === 'bud' && delta < 0 && state.regime === 'anarchiste') delta = Math.round(delta * 0.7);
if (k === 'arm' && delta > 0 && state.regime === 'fasciste') delta = Math.round(delta * 1.25);
state.stats[k] = clamp(state.stats[k] + delta);
}
}
function applyDiplomaticMapFX(spMap) {
if (!spMap) return;
for (const sp in spMap) {
if (sp === state.playerId) continue;
const n = state.nations[sp];
if (n && !isNationConquered(n)) {
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + spMap[sp]);
if (n.relWithPlayer < 24) {
n.hostileToPlayer = true;
n.allyWithPlayer = false;
}
if (Math.abs(spMap[sp]) >= 4) {
state.mapAnimations.push({
type: spMap[sp] > 0 ? 'trade' : 'war',
from: sp,
to: state.playerId,
icons: spMap[sp] > 0 ? ['💶', '📦'] : ['🚫', '📜'],
ttl: 220,
maxTtl: 220
});
}
}
}
syncSuperpowersFromNations();
}
function handleChoice(idx) {
if (!state.started || state.ended || !state.currentCard) return;
clearGaugeHoverPulse();
// Snapshot des stats avant les effets de la carte et du tour pour conserver les deltas (+/-) après sauvegarde
state.prevStats = { ...state.stats };
const ch = state.currentCard.card.choices[idx];
const fx = ch.fx || {};
const net = (fx.pop || 0) + (fx.pib || 0) + (fx.pouv || 0) + (fx.bud || 0) + (fx.arm || 0);
if (net >= 3) SFX.good();
else if (net <= -3) SFX.bad();
else SFX.card();
applyEffectVector(fx);
if (!IDEOLOGY_INFO[state.regime].radical) {
const pDelta = typeof ch.parlDelta === 'number'
? ch.parlDelta
: ((fx.pop || 0) >= 4 ? 2 : (fx.pop || 0) <= -5 ? -4 : (net < -2 ? -2 : 1));
state.parliamentMajority = clamp(state.parliamentMajority + pDelta, 8, 92);
}
if (state.currentCard.isUrgent || Math.abs(net) >= 6) {
spawnShockwave(state.playerId, net >= 0 ? '#38bdf8' : '#f43f5e', 95);
}
if (ch.sp) applyDiplomaticMapFX(ch.sp);
if (typeof ch.defconDelta === 'number' && ch.defconDelta !== 0) {
adjustDefconTension(ch.defconDelta);
}
if (typeof ch.softDelta === 'number' && ch.softDelta !== 0) {
state.softPower = clamp(state.softPower + ch.softDelta);
}
if (typeof ch.debtDelta === 'number' && ch.debtDelta !== 0 && state.debt) {
state.debt.ratioPct = Number(clampFloat(state.debt.ratioPct + ch.debtDelta, 0, 295).toFixed(1));
state.debt.lastDelta = Math.round(((state.debt.lastDelta || 0) + ch.debtDelta) * 10) / 10;
}
if (typeof ch.rndMonths === 'number' && ch.rndMonths !== 0) {
if (state.research && state.research.active) {
const rtd = RESEARCH_TECHS_DEF.find(t => t.id === state.research.active.id);
if (ch.rndMonths < 0) {
const savedM = Math.abs(ch.rndMonths);
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - savedM);
const remM = state.research.active.monthsLeft;
addChronicle(`🔬 R&D ACCÉLÉRÉE : « ${rtd ? rtd.name : 'programme'} » avance de ${savedM} mois (${remM} mois ${remM > 1 ? 'restants' : 'restant'}).`, 'good');
showToast('Percée R&D', `${rtd ? rtd.name : 'Programme'} accéléré (-${savedM} mois).`, 'good', '🔬');
} else {
state.research.active.monthsLeft += ch.rndMonths;
state.research.active.totalMonths = Math.max(state.research.active.totalMonths, state.research.active.monthsLeft);
addChronicle(`⚠️ RETARD R&D : « ${rtd ? rtd.name : 'programme'} » recule de +${ch.rndMonths} mois.`, 'danger');
showToast('Retard R&D', `${rtd ? rtd.name : 'Programme'} retardé (+${ch.rndMonths} mois).`, 'warn', '⚠️');
}
} else if (ch.rndMonths < 0 && !ch.rndDiscount) {
const bonusPct = Math.min(25, Math.abs(ch.rndMonths) * 10);
state.rndDiscount = {
pct: Math.max(state.rndDiscount?.pct || 0, bonusPct),
turnsLeft: Math.max(state.rndDiscount?.turnsLeft || 0, 5)
};
showToast('Crédit R&D acquis', `-${state.rndDiscount.pct}% sur votre prochaine technologie (${state.rndDiscount.turnsLeft} mois).`, 'info', '🔬');
}
}
if (ch.rndDiscount && ch.rndDiscount.pct > 0) {
state.rndDiscount = {
pct: Math.min(35, Math.max(state.rndDiscount?.pct || 0, ch.rndDiscount.pct)),
turnsLeft: Math.max(state.rndDiscount?.turnsLeft || 0, ch.rndDiscount.turns || 6)
};
addChronicle(`🔬 SUBVENTION R&D : Coût des technologies réduit de -${state.rndDiscount.pct}% pendant ${state.rndDiscount.turnsLeft} mois.`, 'policy');
showToast('Subvention R&D active', `-${state.rndDiscount.pct}% sur le budget R&D (${state.rndDiscount.turnsLeft} mois).`, 'info', '🧪');
}
if ((fx.arm || 0) >= 4) adjustDefconTension(2);
if ((fx.pop || 0) >= 4) state.softPower = clamp(state.softPower + 1);
if (ch.allyBoost) {
state.softPower = clamp(state.softPower + 2);
for (const id in state.nations) {
const n = state.nations[id];
if (id !== state.playerId && !isNationConquered(n) && !isAtWarWithPlayer(id) && Math.random() < 0.35) {
n.hostileToPlayer = false;
}
}
}
if (ch.logisticsFx) {
registerLogisticsEvent(ch.logisticsFx);
const lf = ch.logisticsFx;
addChronicle(`${lf.icon || '🌐'} CORRIDORS LOGISTIQUES : ${lf.title} (${lf.turns || 3} mois) — voies maritimes, ferroviaires et aériennes adaptées.`, lf.tone === 'good' ? 'good' : 'danger');
showToast(lf.title, `Impact sur les corridors (${lf.turns || 3} mois).`, lf.tone === 'good' ? 'good' : 'warn', lf.icon || '🌐', 3600);
}
if (typeof ch.onSelect === 'function') {
ch.onSelect();
}
applySystemicDecisionRipple(state.currentCard.card, ch, fx);
addChronicle(`Décision : ${personalizeText(ch.text)}.`, 'policy');
advanceTurn();
}
function isAtWarWithPlayer(id) {
return state.wars.some(w =>
!w.isAIvsAI && ((w.attacker === state.playerId && w.defender === id) || (w.defender === state.playerId && w.attacker === id))
);
}
function computePlayerWarUpkeep(deploymentPct, frontCount, posture = 'balanced') {
const pDef = getCountryDef(state.playerId);
const mult = pDef ? pDef.warCostMult : 1.0;
const baseWear = deploymentPct === 75 ? 3.45 : deploymentPct === 45 ? 2.15 : 1.15;
const frontMult = 1 + Math.max(0, frontCount - 1) * 0.58;
let budCost = baseWear * mult * frontMult;
let pibCost = baseWear * 0.64 * mult * frontMult;
let armWear = baseWear * 0.68 * (0.88 + (mult - 0.85) * 0.45) * (1 + Math.max(0, frontCount - 1) * 0.45);
if (state.military && state.military.chief === 'logistician') {
budCost *= 0.65;
}
if (state.military && state.military.doctrine === 'asymmetric') {
budCost *= 0.55;
pibCost *= 0.60;
armWear *= 0.72;
} else if (state.military && state.military.doctrine === 'blitzkrieg') {
pibCost *= 1.3;
}
const tbWar = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
if (tbWar) {
armWear *= tbWar.warWearMult;
budCost *= tbWar.warCostMult;
} else {
if (hasTech('mil_cyber')) armWear *= 0.85;
if (hasTech('mil_hyper')) budCost *= 0.80;
}
if (typeof getActiveNationalFocusDef === 'function' && getActiveNationalFocusDef()?.id === 'imperial') budCost *= 0.85;
if (hasTrait('il_cyber')) armWear *= 0.80;
if (hasTrait('pl_bastion')) armWear *= 0.85;
if (hasTrait('pk_deter')) budCost *= 0.85;
if (hasTrait('iq_tigris')) budCost *= 0.90;
if (posture === 'blitz') {
budCost *= 1.45;
armWear *= 1.45;
} else if (posture === 'attrition') {
budCost *= 0.90;
armWear *= 0.50;
} else if (posture === 'strikes') {
budCost *= 1.18;
armWear *= 0.85;
}
budCost = Math.round(budCost * 10) / 10;
pibCost = Math.round(pibCost * 10) / 10;
armWear = Math.max(0.4, Math.round(armWear * 10) / 10);
return { budCost, pibCost, armWear, mult, frontMult };
}
const VASSAL_POLICIES = {
standard: {
id: 'standard',
label: 'Protectorat',
short: 'Standard',
icon: '⚖️',
tributeMult: 1.0,
milMult: 1.0,
loyaltyBase: 0.6,
autoJoinWar: true,
desc: 'Équilibre entre tribut régulier, loyauté stable (+0,6 %/mois) et mobilisation militaire en cas de guerre.'
},
march: {
id: 'march',
label: 'Marche Militaire',
short: 'Marche',
icon: '🛡️',
tributeMult: 0.25,
milMult: 1.85,
loyaltyBase: 1.3,
autoJoinWar: true,
desc: 'Tribut réduit (-75 %) mais contingent de guerre quasi doublé (+85 %), armée du vassal renforcée (+2/mois) et loyauté +1,3 %/mois.'
},
tributary: {
id: 'tributary',
label: 'Tribut Lourd',
short: 'Tribut Lourd',
icon: '💰',
tributeMult: 1.85,
milMult: 0.45,
loyaltyBase: -2.4,
autoJoinWar: false,
desc: 'Extraction fiscale maximale (+85 % tribut PIB/Budget) mais faible appui militaire et érosion rapide de la loyauté (-2,4 %/mois).'
},
autonomous: {
id: 'autonomous',
label: 'Statut Autonome',
short: 'Autonome',
icon: '🕊️',
tributeMult: 0.4,
milMult: 0.65,
loyaltyBase: 2.6,
autoJoinWar: false,
desc: 'Large autonomie intérieure : calme rapidement les velléités d’indépendance (+2,6 % loyauté/mois) au prix d’un tribut réduit.'
}
};
function ensureVassalState(n) {
if (!n || typeof n !== 'object') return null;
if (!n.vassalOf) {
if (n.vassalPolicy === undefined) n.vassalPolicy = 'standard';
if (!Array.isArray(n.independenceSupporters)) n.independenceSupporters = [];
return null;
}
if (typeof n.vassalLoyalty !== 'number' || Number.isNaN(n.vassalLoyalty)) n.vassalLoyalty = 74;
n.vassalLoyalty = clamp(n.vassalLoyalty, 0, 100);
if (!VASSAL_POLICIES[n.vassalPolicy]) n.vassalPolicy = 'standard';
if (typeof n.vassalCooldown !== 'number' || Number.isNaN(n.vassalCooldown)) n.vassalCooldown = 0;
if (typeof n.vassalMobilized !== 'boolean') n.vassalMobilized = true;
if (!Array.isArray(n.independenceSupporters)) n.independenceSupporters = [];
n.independenceSupporters = n.independenceSupporters.filter(sid => sid && sid !== n.id && sid !== n.vassalOf && state.nations && state.nations[sid] && !isNationConquered(state.nations[sid]));
if (typeof n.vassalSinceTurn !== 'number') n.vassalSinceTurn = (state && state.turn) || 1;
return n;
}
function initVassalRelation(vassalNation, overlordId, opts = {}) {
if (!vassalNation || !overlordId || vassalNation.id === overlordId) return;
vassalNation.vassalOf = overlordId;
vassalNation.rebelFromOverlord = null;
vassalNation.annexedBy = null;
vassalNation.partition = null;
vassalNation.vassalLoyalty = clamp(typeof opts.loyalty === 'number' ? opts.loyalty : 70, 20, 100);
vassalNation.vassalPolicy = VASSAL_POLICIES[opts.policy] ? opts.policy : 'standard';
vassalNation.vassalCooldown = 0;
vassalNation.vassalMobilized = opts.mobilized !== false;
vassalNation.independenceSupporters = [];
vassalNation.vassalSinceTurn = (state && state.turn) || 1;
if (overlordId === state.playerId) {
vassalNation.allyWithPlayer = true;
vassalNation.hostileToPlayer = false;
vassalNation.relWithPlayer = Math.max(vassalNation.relWithPlayer ?? 62, 70);
}
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
}
function getNationVassals(overlordId) {
if (!overlordId || !state || !state.nations) return [];
const out = [];
for (const id in state.nations) {
const n = state.nations[id];
if (n && n.vassalOf === overlordId && !isNationConquered(n)) {
ensureVassalState(n);
out.push(n);
}
}
return out;
}
function computeVassalLoyaltyDelta(v) {
if (!v || !v.vassalOf || isNationConquered(v)) return { delta: 0, reasons: [] };
ensureVassalState(v);
const lordId = v.vassalOf;
const lord = state.nations[lordId];
if (!lord || isNationConquered(lord)) return { delta: -8, reasons: ['Suzerain affaibli'] };
const pol = VASSAL_POLICIES[v.vassalPolicy] || VASSAL_POLICIES.standard;
let delta = pol.loyaltyBase;
const reasons = [`${pol.icon} ${pol.label} (${pol.loyaltyBase >= 0 ? '+' : ''}${pol.loyaltyBase.toFixed(1)})`];
const isPlayerLord = lordId === state.playerId;
const lordArmy = isPlayerLord ? (state.stats.arm || 50) : (lord.army || 50);
const lordStab = isPlayerLord ? (state.stats.pop || 50) : (lord.stability || 50);
const lordIdeo = isPlayerLord ? state.regime : lord.ideology;
const peerVassals = getNationVassals(lordId);
const combinedVassalArmy = peerVassals.reduce((s, pv) => s + (pv.army || 30), 0);
const powerRatio = (v.army || 30) / Math.max(18, lordArmy);
if (powerRatio >= 0.92) {
delta -= 3.2;
reasons.push('Armée vassale rivale (-3,2)');
} else if (powerRatio >= 0.72) {
delta -= 1.6;
reasons.push('Vassal militairement fort (-1,6)');
} else if (powerRatio <= 0.45) {
delta += 0.7;
reasons.push('Supériorité du suzerain (+0,7)');
}
if (peerVassals.length >= 2 && combinedVassalArmy > lordArmy * 1.35) {
delta -= 1.3;
reasons.push('Surextension impériale (-1,3)');
}
if (lordStab < 35) {
delta -= 2.2;
reasons.push('Instabilité du suzerain (-2,2)');
} else if (lordStab >= 68) {
delta += 0.4;
}
if ((isPlayerLord && state.civilWar && state.civilWar.active) || (!isPlayerLord && lord.civilWar && lord.civilWar.active)) {
delta -= 4.2;
reasons.push('Guerre civile chez le suzerain (-4,2)');
}
const lordLosingWar = Array.isArray(state.wars) && state.wars.some(w => {
if (w.attacker === lordId && (w.progress || 0) < -25) return true;
if (w.defender === lordId && (w.progress || 0) > 45) return true;
return false;
});
if (lordLosingWar) {
delta -= 2.4;
reasons.push('Revers militaires du suzerain (-2,4)');
}
if (v.ideology === lordIdeo) {
delta += 0.7;
} else if (IDEOLOGY_INFO[v.ideology]?.radical !== IDEOLOGY_INFO[lordIdeo]?.radical) {
delta -= 1.5;
reasons.push('Divergence idéologique (-1,5)');
}
if (lordIdeo === 'monarchie') {
delta += 0.5;
}
const supporters = Array.isArray(v.independenceSupporters) ? v.independenceSupporters : [];
if (supporters.length > 0) {
const supDrain = Math.min(8.5, supporters.length * 3.2);
delta -= supDrain;
reasons.push(`Soutien étranger à l’indépendance (-${supDrain.toFixed(1)})`);
}
return { delta: Math.round(delta * 10) / 10, reasons };
}
function computeVassalMilitarySupport(overlordId, enemyId) {
const vassals = getNationVassals(overlordId);
if (vassals.length === 0) return { powerBonus: 0, supplyBonus: 0, activeVassals: [], refusedVassals: [] };
const enemyTerrs = typeof getEmpireDirectTerritories === 'function' ? new Set(getEmpireDirectTerritories(enemyId)) : new Set([enemyId]);
let powerBonus = 0;
let supplyBonus = 0;
const activeVassals = [];
const refusedVassals = [];
for (let i = 0; i < vassals.length; i++) {
const v = vassals[i];
if (v.id === enemyId) continue;
const loy = v.vassalLoyalty ?? 74;
const pol = VASSAL_POLICIES[v.vassalPolicy] || VASSAL_POLICIES.standard;
if (loy < 38 || v.vassalMobilized === false) {
refusedVassals.push({ id: v.id, name: v.name, loyalty: Math.round(loy), reason: loy < 38 ? 'déloyal' : 'non mobilisé' });
continue;
}
const vDef = getCountryDef(v.id);
const adjacent = Boolean(vDef && (
(Array.isArray(vDef.landNeighbors) && vDef.landNeighbors.some(nb => enemyTerrs.has(nb))) ||
(Array.isArray(vDef.seaLinks) && vDef.seaLinks.some(nb => enemyTerrs.has(nb)))
));
const loyFactor = clamp(0.45 + (loy / 100) * 0.70, 0.55, 1.15);
const armyScale = clamp((v.army || 35) / 55, 0.45, 1.55);
const adjMult = adjacent ? 1.35 : 1.0;
const pwr = Math.round(5.5 * pol.milMult * loyFactor * armyScale * adjMult);
const sup = Math.round((pol.id === 'march' ? 5 : 3) * (adjacent ? 1.4 : 1.0));
powerBonus += pwr;
supplyBonus += sup;
activeVassals.push({ id: v.id, name: v.name, policy: pol.id, policyIcon: pol.icon, loyalty: Math.round(loy), power: pwr, adjacent });
}
return {
powerBonus: Math.min(34, powerBonus),
supplyBonus: Math.min(18, supplyBonus),
activeVassals,
refusedVassals
};
}
function mobilizeOverlordVassalsForWar(overlordId, enemyId, isDefensiveWar) {
const vassals = getNationVassals(overlordId);
if (vassals.length === 0) return { frontsOpened: 0, supportCount: 0, refusedCount: 0 };
const isPlayerLord = overlordId === state.playerId;
const enemy = state.nations[enemyId];
if (!enemy || isNationConquered(enemy)) return { frontsOpened: 0, supportCount: 0, refusedCount: 0 };
let frontsOpened = 0;
let supportCount = 0;
let refusedCount = 0;
vassals.sort((a, b) => {
const aMarch = a.vassalPolicy === 'march' ? 1 : 0;
const bMarch = b.vassalPolicy === 'march' ? 1 : 0;
if (aMarch !== bMarch) return bMarch - aMarch;
return (b.army || 0) - (a.army || 0);
});
for (let i = 0; i < vassals.length; i++) {
const v = vassals[i];
if (v.id === enemyId) continue;
ensureVassalState(v);
const pol = VASSAL_POLICIES[v.vassalPolicy] || VASSAL_POLICIES.standard;
const minLoy = isDefensiveWar ? 35 : (pol.autoJoinWar ? 40 : 62);
if (v.vassalLoyalty < minLoy || (!isDefensiveWar && v.vassalMobilized === false)) {
refusedCount++;
if (isPlayerLord) {
addChronicle(`⚠️ REFUS DE VASSAL : ${formatCountryWithArticle(v.name)} (loyauté ${Math.round(v.vassalLoyalty)} %) refuse de mobiliser ses troupes contre ${formatCountryWithArticle(enemy.name, { capitalize: false })} !`, 'danger');
}
continue;
}
supportCount++;
if (supportCount <= 4) {
pushMapAnimSafe({
type: 'arms',
from: v.id,
to: overlordId,
icons: pol.id === 'march' ? ['🛡️', '⚔️', '📦'] : ['⚔️', '📦'],
ttl: 240,
maxTtl: 240
});
}
if (isPlayerLord) {
state.wars.forEach(pw => {
if (!pw.isAIvsAI && (pw.attacker === enemyId || pw.defender === enemyId)) {
pw.supply = clamp((pw.supply ?? 85) + (pol.id === 'march' ? 7 : 4));
}
});
} else {
const lord = state.nations[overlordId];
if (lord) lord.army = clamp((lord.army || 45) + (pol.id === 'march' ? 4 : 2), 10, 98);
}
const reach = canLaunchLandInvasion(v.id, enemyId);
const maxVassalFronts = isPlayerLord ? 2 : 1;
const wantsFront = frontsOpened < maxVassalFronts && reach.allowed && !hasWarBetween(v.id, enemyId) && (pol.id === 'march' || (v.army || 30) >= 34);
if (wantsFront) {
const isTargetPlayer = enemyId === state.playerId;
const created = pushWarSafe({
id: isTargetPlayer ? `pwar_${state.turn}_vassal_${v.id}` : `war_${state.turn}_vassal_${v.id}_${enemyId}`,
attacker: v.id,
defender: enemyId,
progress: isTargetPlayer ? 18 : 26,
playerDeployment: isTargetPlayer ? 35 : 0,
supply: 88,
supplyBlocked: false,
enemySupply: 84,
enemySupplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: !isTargetPlayer,
warKind: 'vassal_call',
overlordId
});
if (created) {
frontsOpened++;
if (isTargetPlayer) v.hostileToPlayer = true;
spawnShockwave(enemyId, isPlayerLord ? '#38bdf8' : '#f97316', 85);
const msg = isPlayerLord
? `⚔️ APPEL DES VASSAUX (${pol.icon}) : Notre vassal, ${formatCountryWithArticle(v.name, { capitalize: false })}, ouvre un front ${reach.mode} contre ${formatCountryWithArticle(enemy.name, { capitalize: false })} !`
: `⚔️ CONTINGENT VASSAL : ${formatCountryWithArticle(v.name)} entre en guerre aux côtés de son suzerain contre ${formatCountryWithArticle(enemy.name, { capitalize: false })} !`;
addChronicle(msg, 'war');
if (isPlayerLord || isTargetPlayer) setTicker(msg);
}
}
}
return { frontsOpened, supportCount, refusedCount };
}
function triggerVassalIndependenceWar(vassalNation, opts = {}) {
if (!vassalNation || !vassalNation.vassalOf || isNationConquered(vassalNation)) return false;
const lordId = vassalNation.vassalOf;
const lord = state.nations[lordId];
if (!lord || isNationConquered(lord)) {
vassalNation.vassalOf = null;
return false;
}
ensureVassalState(vassalNation);
const supporters = [...(vassalNation.independenceSupporters || [])].filter(sid => sid !== lordId && sid !== vassalNation.id && state.nations[sid] && !isNationConquered(state.nations[sid]));
vassalNation.vassalOf = null;
vassalNation.rebelFromOverlord = lordId;
vassalNation.vassalPolicy = 'standard';
vassalNation.independenceSupporters = [];
vassalNation.army = clamp((vassalNation.army || 35) + 12, 28, 95);
vassalNation.stability = clamp((vassalNation.stability || 48) + 8, 25, 90);
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
const isPlayerLord = lordId === state.playerId;
if (isPlayerLord) {
vassalNation.allyWithPlayer = false;
vassalNation.defensePactWithPlayer = false;
vassalNation.tradeWithPlayer = false;
vassalNation.hostileToPlayer = true;
vassalNation.relWithPlayer = clamp((vassalNation.relWithPlayer ?? 35) - 38, 0, 100);
}
if (!hasWarBetween(vassalNation.id, lordId)) {
pushWarSafe({
id: isPlayerLord ? `pwar_${state.turn}_indep_${vassalNation.id}` : `war_${state.turn}_indep_${vassalNation.id}_${lordId}`,
attacker: vassalNation.id,
defender: lordId,
progress: isPlayerLord ? 22 : 34,
playerDeployment: isPlayerLord ? 45 : 0,
supply: 88,
supplyBlocked: false,
enemySupply: 86,
enemySupplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: !isPlayerLord,
warKind: 'independence',
rebelVassalId: vassalNation.id,
formerOverlordId: lordId
}, isPlayerLord);
}
// Foreign independence supporters send immediate weapons & may join
const playerSupported = supporters.includes(state.playerId);
supporters.forEach(sid => {
const supNat = state.nations[sid];
if (!supNat || isNationConquered(supNat)) return;
vassalNation.army = clamp((vassalNation.army || 40) + 7, 25, 98);
pushMapAnimSafe({ type: 'arms', from: sid, to: vassalNation.id, icons: ['🔥', '⚔️', '📦'], ttl: 260, maxTtl: 260 });
if (sid === state.playerId) {
vassalNation.relWithPlayer = clamp((vassalNation.relWithPlayer ?? 55) + 25, 0, 100);
vassalNation.hostileToPlayer = false;
vassalNation.allyWithPlayer = true;
} else if (!isPlayerLord && sid !== lordId && canLaunchLandInvasion(sid, lordId).allowed && !hasWarBetween(sid, lordId) && (supNat.army || 40) >= 48 && Math.random() < 0.55) {
pushWarSafe({
id: `war_${state.turn}_sup_${sid}_${lordId}`,
attacker: sid,
defender: lordId,
progress: 24,
playerDeployment: 0,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true,
warKind: 'independence_support'
});
}
});
// Domino effect: other restless vassals of the same overlord may seize the chance
if (!opts.isDomino) {
const peerVassals = getNationVassals(lordId);
peerVassals.forEach(pv => {
if (pv.id !== vassalNation.id && (pv.vassalLoyalty ?? 74) < 30 && Math.random() < 0.45) {
triggerVassalIndependenceWar(pv, { isDomino: true });
}
});
}
spawnShockwave(vassalNation.id, '#f97316', 130);
const msg = isPlayerLord
? `🔥 GUERRE D’INDÉPENDANCE : Votre vassal, ${formatCountryWithArticle(vassalNation.name, { capitalize: false })}, se soulève et prend les armes contre ${getPlayerDisplayName()} !`
: `🔥 GUERRE D’INDÉPENDANCE : ${formatCountryWithArticle(vassalNation.name)} se rebelle contre son suzerain, ${formatCountryWithArticle(lord.name, { capitalize: false })} !`;
addChronicle(msg, isPlayerLord ? 'danger' : 'war');
if (isPlayerLord || playerSupported) {
SFX.war();
setTicker(msg);
if (typeof showToast === 'function') {
showToast(
isPlayerLord ? `Rébellion : ${vassalNation.name} !` : `Indépendance soutenue : ${vassalNation.name} !`,
isPlayerLord
? `Votre vassal s’est soulevé ! Matez la rébellion pour rétablir votre suzeraineté.`
: `Votre soutien clandestin a porté ses fruits : ${vassalNation.name} entre en guerre d’indépendance contre ${lord.name} et s’allie à vous !`,
isPlayerLord ? 'danger' : 'good',
'🔥',
5600
);
}
if (isPlayerLord && typeof publishNewsArticle === 'function') {
publishNewsArticle(
'CRISE IMPÉRIALE',
`Guerre d’indépendance : ${vassalNation.name} défie ${getPlayerDisplayName()}`,
`Excédé par la tutelle suzeraine, le gouvernement de ${vassalNation.name} a proclamé son émancipation unilatérale et mobilisé ses forces contre ${getPlayerDisplayName()}.`,
true
);
}
}
if (typeof markMapDirty === 'function') markMapDirty();
return true;
}
function stepVassalLoyaltyAndRebellions() {
if (!state || !state.nations) return;
const rebellingNow = [];
for (const id in state.nations) {
const v = state.nations[id];
if (!v || !v.vassalOf || isNationConquered(v)) continue;
ensureVassalState(v);
if (v.vassalCooldown > 0) v.vassalCooldown--;
const lord = state.nations[v.vassalOf];
if (!lord || isNationConquered(lord)) {
v.vassalOf = null;
continue;
}
const pol = VASSAL_POLICIES[v.vassalPolicy] || VASSAL_POLICIES.standard;
if (pol.id === 'march') {
v.army = clamp((v.army || 35) + 2, 18, 92);
}
const prevLoy = v.vassalLoyalty;
const { delta } = computeVassalLoyaltyDelta(v);
v.vassalLoyalty = clamp(Math.round((prevLoy + delta) * 10) / 10, 0, 100);
if (v.vassalOf === state.playerId && prevLoy >= 35 && v.vassalLoyalty < 35) {
const warnMsg = `⚠️ AGITATION VASSALE : La loyauté ${formatCountryWithArticle(v.name, { prep: 'de' })} chute à ${Math.round(v.vassalLoyalty)} % — risque de guerre d’indépendance !`;
addChronicle(warnMsg, 'danger');
setTicker(warnMsg);
if (typeof showToast === 'function') {
showToast(`Vassal agité : ${v.name}`, `Loyauté à ${Math.round(v.vassalLoyalty)} %. Pacifiez-le ou accordez-lui le statut Autonome pour éviter une rébellion.`, 'warn', '⚠️', 4800);
}
}
if (v.vassalLoyalty <= 18 && (state.turn - (v.vassalSinceTurn || 1)) >= 2) {
const hasSupport = (v.independenceSupporters || []).length > 0;
const revoltProb = clamp(0.28 + ((18 - v.vassalLoyalty) / 18) * 0.50 + (hasSupport ? 0.22 : 0), 0.25, 0.92);
if (Math.random() < revoltProb) {
rebellingNow.push(v);
}
}
}
for (let i = 0; i < rebellingNow.length; i++) {
triggerVassalIndependenceWar(rebellingNow[i]);
}
}
function triggerAllySolidarityOnWar(attackerId, defenderId, isPlayerWar) {
triggerBlocArticle5(attackerId, defenderId);
const attNation = state.nations[attackerId];
const defNation = state.nations[defenderId];
// 0. OVERLORD PROTECTION GUARANTEE: Attacking ANY vassal ALWAYS triggers immediate Overlord (Suzerain) intervention!
if (defNation && defNation.vassalOf && defNation.vassalOf !== attackerId) {
const overlordId = defNation.vassalOf;
const overlord = state.nations[overlordId];
if (overlord && !isNationConquered(overlord)) {
ensureVassalState(defNation);
defNation.vassalLoyalty = clamp((defNation.vassalLoyalty ?? 70) + 12, 0, 100);
if (overlordId === state.playerId) {
// Enemy attacked the player's vassal -> Player automatically steps in to defend their vassal!
if (attNation && !isNationConquered(attNation)) {
attNation.allyWithPlayer = false;
attNation.tradeWithPlayer = false;
attNation.hostileToPlayer = true;
attNation.relWithPlayer = clamp((attNation.relWithPlayer ?? 40) - 35, 0, 100);
if (!hasWarBetween(state.playerId, attackerId)) {
pushWarSafe({
id: `pwar_${state.turn}_vdef_${attackerId}`,
attacker: attackerId,
defender: state.playerId,
progress: 16,
playerDeployment: 45,
supply: 88,
supplyBlocked: false,
enemySupply: 86,
enemySupplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: false,
warKind: 'vassal_defense',
protectedVassalId: defenderId
}, true);
}
spawnShockwave(defenderId, '#ef4444', 120);
const msg = `🛡️ DÉFENSE DE VASSAL : ${formatCountryWithArticle(attNation.name)} attaque votre vassal, ${formatCountryWithArticle(defNation.name, { capitalize: false })} — ${getPlayerDisplayName()} entre automatiquement en guerre !`;
setTicker(msg);
addChronicle(msg, 'danger');
if (typeof showToast === 'function') {
showToast(`Vassal attaqué : ${defNation.name} !`, `${attNation.name} a envahi votre vassal. Vos armées interviennent automatiquement pour le défendre !`, 'danger', '🛡️', 5600);
}
mobilizeOverlordVassalsForWar(state.playerId, attackerId, true);
}
} else if (attackerId === state.playerId) {
// Player attacked an AI overlord's vassal -> AI Overlord immediately defends its vassal!
overlord.allyWithPlayer = false;
overlord.defensePactWithPlayer = false;
overlord.tradeWithPlayer = false;
overlord.hostileToPlayer = true;
overlord.relWithPlayer = clamp((overlord.relWithPlayer ?? 40) - 42, 0, 100);
defNation.army = clamp((defNation.army || 35) + 10, 15, 98);
pushMapAnimSafe({ type: 'arms', from: overlordId, to: defenderId, icons: ['👑', '🛡️', '⚔️'], ttl: 270, maxTtl: 270 });
const ovReach = canLaunchLandInvasion(overlordId, state.playerId);
if (!hasWarBetween(overlordId, state.playerId) && ovReach.allowed) {
pushWarSafe({
id: `pwar_${state.turn}_overlord_${overlordId}`,
attacker: overlordId,
defender: state.playerId,
progress: 22,
playerDeployment: 45,
supply: 90,
supplyBlocked: false,
enemySupply: 88,
enemySupplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: false,
warKind: 'overlord_defense',
protectedVassalId: defenderId
}, true);
spawnShockwave(overlordId, '#f97316', 125);
const msg = `👑 RIPOSTE DU SUZERAIN : ${formatCountryWithArticle(overlord.name)} entre immédiatement en guerre (${ovReach.mode}) pour défendre son vassal, ${formatCountryWithArticle(defNation.name, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'danger');
if (typeof showToast === 'function') {
showToast(`Intervention du suzerain : ${overlord.name} !`, `${overlord.name} entre en guerre pour protéger son vassal ${defNation.name} !`, 'danger', '👑', 5400);
}
} else {
// Distant overlord still sends heavy expeditionary reinforcement & supply
const curWar = state.wars.find(w => !w.isAIvsAI && w.defender === defenderId);
if (curWar) curWar.enemySupply = clamp((curWar.enemySupply ?? 84) + 18, 0, 100);
const msg = `👑 SOUTIEN DU SUZERAIN : ${formatCountryWithArticle(overlord.name)} rompt ses relations et envoie un corps expéditionnaire d’urgence à son vassal, ${formatCountryWithArticle(defNation.name, { capitalize: false })} (+10 Armée) !`;
setTicker(msg);
addChronicle(msg, 'war');
}
mobilizeOverlordVassalsForWar(overlordId, state.playerId, true);
} else if (!isPlayerWar && attNation) {
// AI attacked another AI's vassal -> AI Overlord automatically defends!
defNation.army = clamp((defNation.army || 35) + 9, 15, 98);
pushMapAnimSafe({ type: 'arms', from: overlordId, to: defenderId, icons: ['👑', '🛡️'], ttl: 230, maxTtl: 230 });
if (!hasWarBetween(overlordId, attackerId) && canLaunchLandInvasion(overlordId, attackerId).allowed) {
pushWarSafe({
id: `war_${state.turn}_overlord_${overlordId}_${attackerId}`,
attacker: overlordId,
defender: attackerId,
progress: 28,
playerDeployment: 0,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true,
warKind: 'overlord_defense',
protectedVassalId: defenderId
});
addChronicle(`👑 PROTECTION SUZERAINE : ${formatCountryWithArticle(overlord.name)} déclare la guerre ${formatCountryWithArticle(attNation.name, { prep: 'a' })} pour défendre son vassal, ${formatCountryWithArticle(defNation.name, { capitalize: false })} !`, 'war');
}
}
}
}
// 1. VASSAL CALL-TO-ARMS for the attacker & defender overlords
if (attackerId === state.playerId) {
mobilizeOverlordVassalsForWar(state.playerId, defenderId, false);
} else if (attNation && !attNation.vassalOf) {
mobilizeOverlordVassalsForWar(attackerId, defenderId, false);
}
if (defenderId === state.playerId) {
mobilizeOverlordVassalsForWar(state.playerId, attackerId, true);
const allies = Object.values(state.nations).filter(n =>
(n.allyWithPlayer || n.defensePactWithPlayer) && n.vassalOf !== state.playerId && !isNationConquered(n) && n.id !== attackerId
);
let joinedCount = 0;
let animSent = 0;
allies.forEach(ally => {
const hasPact = Boolean(ally.defensePactWithPlayer);
if (animSent < 5) {
animSent++;
pushMapAnimSafe({
type: 'arms',
from: ally.id,
to: state.playerId,
icons: hasPact ? ['🛡️', '🚢', '📦'] : ['⚔️', '✈️'],
ttl: 250,
maxTtl: 250
});
}
if (hasPact) {
state.stats.bud = clamp(state.stats.bud + 3);
state.wars.forEach(w => {
if (!w.isAIvsAI && (w.attacker === attackerId || w.defender === attackerId)) {
w.supply = clamp((w.supply ?? 85) + 15);
}
});
} else if (ally.economy > 48) {
state.stats.bud = clamp(state.stats.bud + 2);
if (animSent < 6) {
animSent++;
pushMapAnimSafe({ type: 'trade', from: ally.id, to: state.playerId, icons: ['💶', '📦'], ttl: 240, maxTtl: 240 });
}
}
const reach = canLaunchLandInvasion(ally.id, attackerId);
const autoEnter = hasPact ? (joinedCount < 2) : (joinedCount < 1 && ally.army >= 48 && Math.random() < 0.5);
if (!hasWarBetween(ally.id, attackerId) && reach.allowed && autoEnter) {
if (pushWarSafe({
id: `war_${state.turn}_${ally.id}_${attackerId}`,
attacker: ally.id,
defender: attackerId,
progress: 30,
playerDeployment: 0,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true
})) {
joinedCount++;
spawnShockwave(attackerId, '#38bdf8', 95);
const msg = hasPact
? `PACTE DE DÉFENSE ACTIVÉ (🛡️) : ${formatCountryWithArticle(ally.name)} entre immédiatement en guerre (${reach.mode}) contre ${formatCountryWithArticle(state.nations[attackerId].name, { capitalize: false })} !`
: `SOLIDARITÉ ALLIÉE : ${formatCountryWithArticle(ally.name)} ouvre un second front (${reach.mode}) contre ${formatCountryWithArticle(state.nations[attackerId].name, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'war');
}
} else if (hasPact && !reach.allowed) {
addChronicle(`PACTE DE DÉFENSE (🛡️) : ${formatCountryWithArticle(ally.name)} déploie un pont maritime de ravitaillement (🚢📦 +15 % front) en soutien !`, 'diplomacy');
}
});
} else if (attackerId === state.playerId) {
if (!defNation) return;
mobilizeOverlordVassalsForWar(defenderId, state.playerId, true);
const pactSet = new Set(defNation.aiDefensePacts || []);
const guarantors = new Set([...(defNation.aiAllies || []), ...pactSet]);
if (IDEOLOGY_INFO[defNation.ideology]?.radical) {
const regGuarantor = Object.values(state.nations).find(n =>
n.id !== state.playerId && n.id !== defenderId && !isNationConquered(n) &&
!n.allyWithPlayer && n.continent === defNation.continent && n.ideology === defNation.ideology && n.army >= 55
);
if (regGuarantor) guarantors.add(regGuarantor.id);
}
let joinedWar = 0;
guarantors.forEach(aid => {
const ally = state.nations[aid];
if (!ally || isNationConquered(ally) || ally.id === state.playerId || ally.allyWithPlayer || ally.vassalOf === state.playerId) return;
const isPact = pactSet.has(aid);
pushMapAnimSafe({ type: 'arms', from: ally.id, to: defenderId, icons: isPact ? ['🛡️', '🚢', '📦'] : ['⚔️', '📦'], ttl: 240, maxTtl: 240 });
defNation.army = clamp(defNation.army + (isPact ? 9 : 6));
const reach = canLaunchLandInvasion(ally.id, state.playerId);
const willJoin = isPact ? (joinedWar < 2) : (joinedWar < 2 && ally.army >= 45 && Math.random() < 0.58);
if (!hasWarBetween(ally.id, state.playerId) && reach.allowed && willJoin && pushWarSafe({
id: `pwar_${state.turn}_${ally.id}`,
attacker: ally.id,
defender: state.playerId,
progress: 26,
playerDeployment: 45,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: false
})) {
joinedWar++;
ally.hostileToPlayer = true;
spawnShockwave(state.playerId, '#f97316', 90);
const msg = isPact
? `PACTE DE DÉFENSE ENNEMI (🛡️) : ${formatCountryWithArticle(ally.name)} déclare la guerre (${reach.mode}) pour protéger ${formatCountryWithArticle(defNation.name, { capitalize: false })} !`
: `SOLIDARITÉ DE BLOC : ${formatCountryWithArticle(ally.name)} intervient militairement (${reach.mode}) pour défendre son allié, ${formatCountryWithArticle(defNation.name, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'war');
} else if (!reach.allowed) {
addChronicle(`AIDE DE BLOC : ${formatCountryWithArticle(ally.name)} (trop éloigné pour un front terrestre) envoie des convois d’armement et ravitaillement ${formatCountryWithArticle(defNation.name, { prep: 'a' })}.`, 'diplomacy');
}
});
} else if (!isPlayerWar) {
if (defNation) mobilizeOverlordVassalsForWar(defenderId, attackerId, true);
const pactSet = new Set(defNation?.aiDefensePacts || []);
const allHelpers = new Set([...(defNation?.aiAllies || []), ...pactSet]);
if (defNation && allHelpers.size > 0) {
let joinedCount = 0;
allHelpers.forEach(aid => {
const ally = state.nations[aid];
if (!ally || isNationConquered(ally) || ally.id === state.playerId || ally.id === attackerId) return;
const isPact = pactSet.has(aid);
pushMapAnimSafe({ type: 'arms', from: ally.id, to: defenderId, icons: isPact ? ['🛡️', '📦'] : ['⚔️', '✈️'], ttl: 220, maxTtl: 220 });
defNation.army = clamp(defNation.army + (isPact ? 6 : 3));
const reach = canLaunchLandInvasion(ally.id, attackerId);
const willJoin = isPact ? (joinedCount < 2) : (joinedCount < 1 && ally.army > 48 && Math.random() < 0.42);
if (!hasWarBetween(ally.id, attackerId) && reach.allowed && willJoin && pushWarSafe({
id: `war_${state.turn}_${ally.id}_${attackerId}`,
attacker: ally.id,
defender: attackerId,
progress: 26,
playerDeployment: 0,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true
})) {
joinedCount++;
const msg = `PACTE DE DÉFENSE (🛡️) : ${formatCountryWithArticle(ally.name)} ouvre un second front (${reach.mode}) contre ${formatCountryWithArticle(state.nations[attackerId].name, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'war');
}
});
}
}
}
function processWorldCrisesTurn() {
const nextCrises = [];
const hasME = getContinentStatus('ME').active;
const allActorsAlive = (actors) => !Array.isArray(actors) || actors.every(aid => {
const an = state.nations && state.nations[aid];
return Boolean(an && !isNationConquered(an));
});
for (const wc of state.worldCrises) {
if (!wc || !allActorsAlive(wc.actors)) continue;
wc.turnsLeft--;
if (!wc.responded) {
const def = WORLD_CRISES_DEF.find(d => d.id === wc.id);
if (def && def.strain && !hasME) {
state.stats.pib = clamp(state.stats.pib + Math.round((def.strain.pib || 0) * 0.5));
state.stats.pouv = clamp(state.stats.pouv + Math.round((def.strain.pouv || 0) * 0.5));
}
}
if (wc.turnsLeft > 0) {
nextCrises.push(wc);
} else {
addChronicle(`Fin d’épisode mondial : ${wc.title} entre dans une phase de désescalade.`, 'diplomacy');
}
}
state.worldCrises = nextCrises;
if (state.worldCrisisCooldown > 0) {
state.worldCrisisCooldown--;
return;
}
if (state.worldCrises.length === 0 && state.turn >= 7 && Math.random() < 0.22) {
const eligibleCrises = WORLD_CRISES_DEF.filter(d => d && allActorsAlive(d.actors));
if (eligibleCrises.length === 0) return;
const def = eligibleCrises[Math.floor(Math.random() * eligibleCrises.length)];
const wc = {
id: def.id,
title: def.title,
desc: def.desc,
actors: [...def.actors],
turnsLeft: 4,
responded: false
};
state.worldCrises.push(wc);
state.worldCrisisCooldown = 20;
if (def.strain && !hasME) {
applyEffectVector(def.strain);
}
if (def.convoys) {
def.convoys.forEach(cv => {
const fromId = cv.from === 'PLAYER' ? state.playerId : cv.from;
const toId = cv.to === 'PLAYER' ? state.playerId : cv.to;
const fromN = state.nations && state.nations[fromId];
const toN = state.nations && state.nations[toId];
if (fromId !== toId && fromN && !isNationConquered(fromN) && toN && !isNationConquered(toN)) {
state.mapAnimations.push({
type: cv.type,
from: fromId,
to: toId,
icons: cv.icons,
ttl: 280,
maxTtl: 280
});
}
});
}
const wcLogSpec = getWorldCrisisLogisticsSpec(def.id);
if (wcLogSpec) registerLogisticsEvent(wcLogSpec);
adjustDefconTension(5);
spawnShockwave(state.playerId, '#60a5fa', 110);
SFX.war();
addChronicle(`CONFLIT MONDIAL : ${def.title} secoue les marchés, les détroits et les routes commerciales.`, 'diplomacy');
setTicker(`ALERTE MONDIALE : ${def.title} ! Tension sur les matières premières et le niveau DEFCON.`);
openWorldCrisisModal(wc);
}
}
function openWorldCrisisModal(wc) {
const def = WORLD_CRISES_DEF.find(d => d.id === wc.id);
if (!def) return;
document.getElementById('world-modal-title').textContent = `🌍 ${def.title}`;
document.getElementById('world-modal-desc').textContent = def.desc;
const actEl = document.getElementById('world-modal-actions');
actEl.innerHTML = '';
def.options.forEach(opt => {
const b = document.createElement('button');
b.className = 'choice-btn';
b.innerHTML = `<strong style="display:block;font-size:14px">${opt.title}</strong><span style="font-size:12px;color:var(--text-muted)">${opt.desc}</span>`;
b.onclick = () => {
wc.responded = true;
state.trophies.worldCrisesHandled++;
applyEffectVector(opt.fx);
if (opt.sp) applyDiplomaticMapFX(opt.sp);
if (opt.defconDelta) adjustDefconTension(opt.defconDelta);
if (opt.softDelta) state.softPower = clamp(state.softPower + opt.softDelta);
const wcSpecRes = getWorldCrisisLogisticsSpec(def.id);
if (wcSpecRes) {
const isDeescalate = (opt.defconDelta && opt.defconDelta < 0) || /réouverture|médiation|corridor|escorte|sécuriser|accord|coopération/.test((opt.title || '').toLowerCase());
if (isDeescalate) {
registerLogisticsEvent({
...wcSpecRes,
title: `${wcSpecRes.title} (atténuée)`,
severe: false,
speedMult: Math.max(0.86, wcSpecRes.speedMult),
valueMult: Math.max(0.90, wcSpecRes.valueMult),
turns: 2,
tone: 'warn'
});
}
}
if (opt.convoy) {
const fromId = opt.convoy.from === 'PLAYER' ? state.playerId : opt.convoy.from;
const toId = opt.convoy.to === 'PLAYER' ? state.playerId : opt.convoy.to;
const fromN = state.nations && state.nations[fromId];
const toN = state.nations && state.nations[toId];
if (fromId !== toId && fromN && !isNationConquered(fromN) && toN && !isNationConquered(toN)) {
state.mapAnimations.push({
type: opt.convoy.type,
from: fromId,
to: toId,
icons: opt.convoy.icons,
ttl: 260,
maxTtl: 260
});
}
}
SFX.diplomacy();
spawnShockwave(state.playerId, '#38bdf8', 90);
addChronicle(`Position face à « ${def.title} » : ${opt.title}.`, 'diplomacy');
setTicker(`CRISE MONDIALE : ${opt.title}.`);
closeModal('modal-world');
updateAllHUD();
};
actEl.appendChild(b);
});
openModal('modal-world');
}
const CIVIL_WAR_FACTION_NAMES = {
communiste: 'Front Révolutionnaire Populaire',
fasciste: 'Junte de Salut National',
monarchie: 'Ligue Royaliste & Légitimiste',
anarchiste: 'Fédération des Communes Insurgées',
souverainiste: 'Front Patriotique de Souveraineté',
democratie: 'Coalition Constitutionnelle Libre',
centre: 'Alliance Civique Républicaine',
gauche: 'Union Sociale Démocratique',
droite: 'Comité d’Ordre Conservateur',
theocratie: 'Conseil de Rédemption Sacrée'
};
function getRebelFactionName(ideology) {
return CIVIL_WAR_FACTION_NAMES[ideology] || `Front Insurgé (${(IDEOLOGY_INFO[ideology] && IDEOLOGY_INFO[ideology].short) || 'Opposition'})`;
}
function ensureRevolutionState() {
const sharedLoyalty = getSharedArmyLoyalty();
if (!state.revolution || typeof state.revolution !== 'object') {
state.revolution = {
active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '',
turnsActive: 0, cooldown: 0, armyLoyalty: sharedLoyalty, actionUsedTurn: -1,
repressCount: 0, factionName: '', targetRegime: ''
};
}
const rv = state.revolution;
if (typeof rv.unrest !== 'number' || Number.isNaN(rv.unrest)) rv.unrest = rv.active ? 40 : 0;
rv.armyLoyalty = sharedLoyalty;
if (typeof rv.actionUsedTurn !== 'number') rv.actionUsedTurn = -1;
if (typeof rv.repressCount !== 'number') rv.repressCount = 0;
if (typeof rv.cooldown !== 'number') rv.cooldown = 0;
if (!rv.targetRegime) {
rv.targetRegime = REBEL_OPPOSITE_IDEOLOGY[state.regime] || (state.regime === 'centre' ? 'souverainiste' : 'centre');
}
if (!rv.factionName) rv.factionName = getRebelFactionName(rv.targetRegime);
return rv;
}
function ensureCivilWarState() {
const sharedLoyalty = getSharedArmyLoyalty();
if (!state.civilWar || typeof state.civilWar !== 'object') {
state.civilWar = {
active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: 'communiste',
progress: 0, armyLoyalty: sharedLoyalty, actionUsedTurn: -1, factionName: '',
foreignBacker: null, alliedAid: false, casualties: 0, turnsActive: 0, cooldown: 0
};
}
const cw = state.civilWar;
if (typeof cw.progress !== 'number' || Number.isNaN(cw.progress)) cw.progress = cw.active ? 48 : 0;
cw.armyLoyalty = sharedLoyalty;
if (typeof cw.actionUsedTurn !== 'number') cw.actionUsedTurn = -1;
if (typeof cw.casualties !== 'number') cw.casualties = 0;
if (typeof cw.turnsActive !== 'number') cw.turnsActive = cw.active ? 1 : 0;
if (typeof cw.cooldown !== 'number') cw.cooldown = 0;
if (typeof cw.alliedAid !== 'boolean') cw.alliedAid = false;
if (!cw.rebelIdeology) cw.rebelIdeology = REBEL_OPPOSITE_IDEOLOGY[state.regime] || 'communiste';
if (!cw.factionName) cw.factionName = getRebelFactionName(cw.rebelIdeology);
return cw;
}
function pickForeignRebelBacker() {
const candidates = [];
for (const id in state.nations) {
if (id === state.playerId) continue;
const n = state.nations[id];
if (!n || isNationConquered(n) || n.allyWithPlayer || n.vassalOf === state.playerId) continue;
const rel = typeof n.relWithPlayer === 'number' ? n.relWithPlayer : 50;
const powerTier = n.tier === 'superpuissance' || n.tier === 'majeure' || n.army >= 62;
if (powerTier && rel < 36) {
candidates.push({ id, score: (40 - rel) + (n.army || 50) * 0.5 + (n.hostileToPlayer ? 20 : 0) });
}
}
if (candidates.length === 0) return null;
candidates.sort((a, b) => b.score - a.score);
return Math.random() < 0.72 ? candidates[0].id : null;
}
function escalateToCivilWar(triggerGauge, rebelIdeology, initialProgress, causeLabel) {
const rv = ensureRevolutionState();
const rebId = (rebelIdeology && rebelIdeology !== state.regime)
? rebelIdeology
: (REBEL_OPPOSITE_IDEOLOGY[state.regime] || 'communiste');
const backerId = pickForeignRebelBacker();
const startLoyalty = setSharedArmyLoyalty(
rv.active
? clamp(Math.round(getSharedArmyLoyalty()), 25, 85)
: clamp(Math.round(32 + (state.stats.arm || 50) * 0.45 + (state.stats.pop || 30) * 0.2), 25, 85)
);
const factionName = getRebelFactionName(rebId);
state.civilWar = {
active: true,
turnsLeft: 6,
triggerGauge: triggerGauge || 'pop',
rebelIdeology: rebId,
progress: clamp(Math.round(initialProgress || 48), 32, 68),
armyLoyalty: startLoyalty,
actionUsedTurn: -1,
factionName,
foreignBacker: backerId,
alliedAid: false,
casualties: 0,
turnsActive: 1,
cooldown: 0
};
state.revolution.active = false;
state.revolution.turnsLeft = 0;
state.revolution.unrest = 0;
state.revolution.stage = 0;
state.revolution.repressCount = 0;
state.revolution.armyLoyalty = startLoyalty;
adjustDefconTension(4);
SFX.war();
spawnShockwave(state.playerId, '#ef4444', 135);
const rebelLabel = (IDEOLOGY_INFO[rebId] && IDEOLOGY_INFO[rebId].label) || rebId;
const backerName = backerId && state.nations[backerId] ? state.nations[backerId].name : null;
const backerTxt = backerName ? ` ${backerName} fournit secrètement des armes aux insurgés.` : '';
const msg = `GUERRE CIVILE : ${causeLabel} ! Le ${factionName} (${rebelLabel}) prend les armes (${state.civilWar.progress} % du territoire).${backerTxt}`;
setTicker(msg);
addChronicle(msg, 'danger');
if (typeof publishNewsArticle === 'function') {
publishNewsArticle(
'GUERRE CIVILE OUVERTE',
`${factionName} proclame l’insurrection armée en ${state.nations[state.playerId]?.name || 'votre pays'}`,
`Déclenchée par ${causeLabel}, la fracture politique dégénère en affrontement armé entre les forces loyalistes (loyauté ${startLoyalty} %) et le ${factionName}.${backerTxt}`,
true
);
}
if (typeof markMapDirty === 'function') markMapDirty();
}
function checkCivilWarAtZero() {
const cw = ensureCivilWarState();
if (!cw.active && cw.cooldown > 0) cw.cooldown--;
const keys = ['pop', 'pib', 'pouv', 'bud', 'arm'];
const zeroKey = keys.find(k => state.stats[k] <= 0);
if (cw.active) {
const trig = cw.triggerGauge || 'pop';
const resolvedEarly = cw.progress <= 0 || (cw.progress < 20 && state.stats[trig] >= 20 && state.stats.pop >= 26);
if (resolvedEarly) {
cw.active = false;
cw.turnsLeft = 0;
cw.progress = 0;
cw.alliedAid = false;
cw.foreignBacker = null;
cw.cooldown = 12;
state.trophies.civilWarsWon++;
state.stats.pop = clamp(state.stats.pop + 6);
spawnShockwave(state.playerId, '#10b981', 120);
SFX.good();
const msg = `GUERRE CIVILE MAÎTRISÉE : Les forces loyalistes démantèlent le ${cw.factionName} et restaurent l’unité nationale !`;
setTicker(msg);
addChronicle(msg, 'good');
if (typeof showToast === 'function') showToast('Guerre civile vaincue', 'L’ordre constitutionnel est rétabli sur tout le territoire.', 'good', '🕊️', 4600);
if (typeof markMapDirty === 'function') markMapDirty();
return false;
}
// Pertes humaines réalistes et coût économique de la guerre civile
const monthlyCas = Math.round((1150 + cw.progress * 34 + (cw.foreignBacker ? 650 : 0)) * (0.82 + Math.random() * 0.36));
cw.casualties = (cw.casualties || 0) + monthlyCas;
if (!state.militaryStats || typeof state.militaryStats !== 'object') state.militaryStats = { civilWarCasualties: 0 };
state.militaryStats.civilWarCasualties = (state.militaryStats.civilWarCasualties || 0) + monthlyCas;
if (typeof ensureNationMilStats === 'function') {
const pMs = ensureNationMilStats(state.playerId);
if (pMs) pMs.civilWarCasualties = (pMs.civilWarCasualties || 0) + monthlyCas;
}
addStatFloat('pib', -0.9);
addStatFloat('bud', -0.7);
// Vérification de l’ingérence étrangère active
let backerPush = 0;
if (cw.foreignBacker) {
const bn = state.nations[cw.foreignBacker];
if (!bn || isNationConquered(bn) || bn.allyWithPlayer || (bn.relWithPlayer ?? 50) >= 50) {
cw.foreignBacker = null;
} else {
backerPush = 5;
}
}
const gaugePush = state.stats[trig] <= 5 ? 9 : state.stats[trig] < 18 ? 5 : 1;
const armyPush = state.stats.arm < 30 ? 7 : state.stats.arm < 45 ? 3 : state.stats.arm > 68 ? -3 : 0;
const curLoyalty = getSharedArmyLoyalty();
const loyaltyPush = curLoyalty < 38 ? 5 : curLoyalty < 50 ? 2 : curLoyalty >= 72 ? -2 : 0;
const popPush = state.stats.pop < 18 ? 4 : state.stats.pop >= 48 ? -3 : 0;
const allyRelief = cw.alliedAid ? -5 : 0;
const push = gaugePush + armyPush + loyaltyPush + popPush + backerPush + allyRelief;
cw.progress = clamp(Math.round(cw.progress + push), 0, 100);
setSharedArmyLoyalty(curLoyalty + (state.stats.pop < 20 ? -3 : state.stats.pop >= 45 ? 2 : -1));
cw.turnsActive = (cw.turnsActive || 1) + 1;
cw.turnsLeft--;
SFX.revolution();
spawnShockwave(state.playerId, '#ef4444', 95);
if (typeof markMapDirty === 'function') markMapDirty();
if (cw.progress <= 0) {
cw.active = false;
cw.turnsLeft = 0;
cw.alliedAid = false;
cw.foreignBacker = null;
cw.cooldown = 12;
state.trophies.civilWarsWon++;
state.stats.pop = clamp(state.stats.pop + 6);
spawnShockwave(state.playerId, '#10b981', 120);
SFX.good();
const msg = `VICTOIRE LOYALISTE : L’insurrection du ${cw.factionName} s’effondre faute de soutiens !`;
setTicker(msg);
addChronicle(msg, 'good');
return false;
}
if (cw.progress >= 100 || (cw.turnsLeft <= 0 && cw.progress >= 45)) {
openCivilWarLossModal();
return true;
}
if (cw.turnsLeft <= 0 && cw.progress < 45) {
cw.turnsLeft = 2;
addChronicle(`GUERRE CIVILE : Les loyalistes tiennent l’avantage (${cw.progress} % rebelle) — les combats se prolongent de 2 tours.`, 'war');
}
return false;
}
if (zeroKey && cw.cooldown <= 0) {
const rebelIdeology = REBEL_OPPOSITE_IDEOLOGY[state.regime] || 'communiste';
escalateToCivilWar(zeroKey, rebelIdeology, 48, `${GAUGE_LABELS_FR[zeroKey]} tombé à 0 %`);
}
return false;
}
function openCivilWarLossModal() {
const cw = ensureCivilWarState();
const rawRebelId = cw.rebelIdeology || REBEL_OPPOSITE_IDEOLOGY[state.regime] || 'communiste';
const rebelId = rawRebelId !== state.regime ? rawRebelId : (REBEL_OPPOSITE_IDEOLOGY[state.regime] || 'democratie');
const rebelInfo = IDEOLOGY_INFO[rebelId] || IDEOLOGY_INFO.centre;
const casFmt = (cw.casualties || 0).toLocaleString('fr-FR');
document.getElementById('cw-loss-title').textContent = '⚔️ Bascule Politique — Fin de Guerre Civile';
document.getElementById('cw-loss-desc').textContent =
`Après ${cw.turnsActive || 4} mois de combats (${casFmt} victimes), le ${cw.factionName || rebelInfo.label} encercle ${state.nations[state.playerId].capital} (${Math.round(cw.progress)} % du territoire). ` +
'Vous pouvez acter la transition vers le nouveau régime, tenter un compromis constitutionnel coûteux ou abdiquer volontairement.';
const actEl = document.getElementById('cw-loss-actions');
actEl.innerHTML = '';
const btnFlip = document.createElement('button');
btnFlip.className = 'choice-btn';
btnFlip.style.borderColor = 'rgba(251, 191, 36, 0.58)';
btnFlip.innerHTML = `<strong style="display:block;font-size:14px">🔄 Transition vers : ${rebelInfo.label} (Continuer la campagne)</strong><span style="font-size:12px;color:var(--text-muted)">Refonde l’appareil d’État sous la bannière ${rebelInfo.label}, met fin à la guerre civile et rétablit les jauges critiques à 28 %.</span>`;
btnFlip.onclick = () => {
closeModal('modal-civil-loss');
const prevRegime = state.regime;
state.forcedCivilFlipUsed = true;
const resetFlipLoyalty = setSharedArmyLoyalty(66);
state.civilWar = { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: rebelId, progress: 0, armyLoyalty: resetFlipLoyalty, actionUsedTurn: -1, factionName: '', foreignBacker: null, alliedAid: false, casualties: 0, turnsActive: 0, cooldown: 10 };
state.revolution = { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 10, armyLoyalty: resetFlipLoyalty, actionUsedTurn: -1, repressCount: 0, factionName: '', targetRegime: '' };
state.regime = rebelId;
state.orientation = rebelId;
state.nations[state.playerId].ideology = rebelId;
syncNationIdeologicalName(state.playerId, rebelId);
state.trophies.regimeSwitches++;
state.parliamentMajority = 54;
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
if (state.stats[k] < 28) state.stats[k] = 28;
}
syncPlayerStateConsistency();
applyRegimeTheme();
if (typeof applyIdeologyToCorporations === 'function') applyIdeologyToCorporations(rebelId, false);
SFX.election();
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.onPlayerRegimeChange(state.playerId, prevRegime, rebelId, 'Fin de guerre civile');
}
spawnShockwave(state.playerId, rebelInfo.color, 130);
const msg = `NOUVEAU RÉGIME : Le ${cw.factionName || rebelInfo.label} instaure le ${rebelInfo.label} à la tête ${formatCountryWithArticle(state.nations[state.playerId].name, { prep: 'de' })}. La campagne continue !`;
setTicker(msg);
addChronicle(msg, 'ideology');
triggerIdeologicalShockwave(state.playerId, prevRegime, rebelId, true);
drawNextCard();
updateAllHUD();
};
actEl.appendChild(btnFlip);
if (cw.progress < 88) {
const btnComp = document.createElement('button');
btnComp.className = 'choice-btn';
btnComp.style.borderColor = 'rgba(56, 189, 248, 0.52)';
btnComp.innerHTML = `<strong style="display:block;font-size:14px">🤝 Gouvernement d’Union & Compromis Constitutionnel</strong><span style="font-size:12px;color:var(--text-muted)">Partagez le pouvoir pour préserver la souveraineté actuelle au prix d’une lourde austérité (-14 % Bud, -10 % Arm, majorité affaiblie à 42 %).</span>`;
btnComp.onclick = () => {
closeModal('modal-civil-loss');
const resetCompLoyalty = setSharedArmyLoyalty(59);
state.civilWar = { active: false, turnsLeft: 0, triggerGauge: null, rebelIdeology: rebelId, progress: 0, armyLoyalty: resetCompLoyalty, actionUsedTurn: -1, factionName: '', foreignBacker: null, alliedAid: false, casualties: 0, turnsActive: 0, cooldown: 8 };
state.revolution = { active: false, turnsLeft: 0, unrest: 0, stage: 0, demand: '', turnsActive: 0, cooldown: 8, armyLoyalty: resetCompLoyalty, actionUsedTurn: -1, repressCount: 0, factionName: '', targetRegime: '' };
state.stats.bud = clamp(state.stats.bud - 14);
state.stats.arm = clamp(state.stats.arm - 10);
state.parliamentMajority = 42;
for (const k of ['pop', 'pib', 'pouv', 'bud', 'arm']) {
if (state.stats[k] < 24) state.stats[k] = 24;
}
SFX.diplomacy();
spawnShockwave(state.playerId, '#38bdf8', 120);
const msg = `ACCORDS DE PAIX INTÉRIEURE : Un gouvernement d’union nationale met fin à la guerre civile en ${state.nations[state.playerId].name}.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
drawNextCard();
updateAllHUD();
};
actEl.appendChild(btnComp);
}
const btnCap = document.createElement('button');
btnCap.className = 'choice-btn';
btnCap.style.borderColor = 'rgba(244, 63, 94, 0.45)';
btnCap.innerHTML = `<strong style="display:block;font-size:14px">🏳️ Abdiquer volontairement (Clore la partie)</strong><span style="font-size:12px;color:var(--text-muted)">Mettre fin à votre règne dès maintenant et consulter le bilan historique.</span>`;
btnCap.onclick = () => {
closeModal('modal-civil-loss');
endGame(false, `Abdication nationale : vous avez choisi de quitter le pouvoir face à la guerre civile déclenchée par ${GAUGE_LABELS_FR[cw.triggerGauge] || 'la crise intérieure'}.`);
};
actEl.appendChild(btnCap);
openModal('modal-civil-loss');
}
function captureRankSnapshot() {
const snap = Object.create(null);
const list = getSortedRanking();
for (let i = 0; i < list.length; i++) snap[list[i].id] = i + 1;
state.prevRankMap = snap;
}
function advanceTurn() {
_fpsSkipUntilTs = performance.now() + 950;
beginTurnToastBatch();
if (state.ended) return;
if (typeof SFX.turnTick === 'function') SFX.turnTick();
captureRankSnapshot();
let sanctionsCount = 0;
let energyEmbargo = false;
['US', 'RU', 'CN'].forEach(sp => {
if (sp === state.playerId) return;
const n = state.nations[sp];
if (n && !isNationConquered(n) && n.relWithPlayer < 25) {
sanctionsCount++;
if (sp === 'US' || sp === 'RU') energyEmbargo = true;
}
});
const activeConts = getActiveContinents();
const hasME = activeConts.includes('ME');
const hasEnergyImmunity = hasME || hasTrait('ir_hormuz') || hasTrait('dz_gas') || hasTrait('no_oil') || hasTrait('sa_oil') || hasTrait('ve_orinoco') || hasTrait('is_geo') || hasTrait('py_hydro') || hasTrait('ly_oil') || hasTrait('ao_oil') || hasTrait('om_ormuz') || hasTrait('kw_fund') || hasTrait('az_casp') || hasTrait('tt_lng') || hasTrait('dm_geo') || hasTrait('ne_uran') || hasTrait('ga_oil') || hasTrait('gq_lng') || hasTrait('na_h2') || hasTrait('qa_lng') || hasTrait('bh_bank') || hasTrait('la_hydro') || hasTrait('bn_oil') || hasTrait('tm_gas') || hasTrait('tj_pamir');
if (hasTrait('ch_alpine') && sanctionsCount === 1) {
sanctionsCount = 0;
}
if (sanctionsCount > 0) {
addStatFloat('pib', -0.75 * sanctionsCount);
addStatFloat('bud', -0.35 * sanctionsCount);
if (!hasEnergyImmunity && !state.energyCrisis.active && energyEmbargo && Math.random() < 0.22) {
state.energyCrisis = { active: true, source: 'Embargo des grandes puissances', turnsLeft: 5 };
addChronicle('PÉNURIE ÉNERGÉTIQUE (⚡) : Les sanctions internationales frappent nos approvisionnements.', 'danger');
}
}
const inPlayerWarNow = state.wars.some(w => !w.isAIvsAI);
if (!inPlayerWarNow && state.stats.pib >= 35) {
const surplus = state.stats.pib >= 72 ? 1.4 : state.stats.pib >= 52 ? 0.9 : 0.45;
addStatFloat('bud', surplus);
} else if (inPlayerWarNow && state.stats.pib >= 55) {
addStatFloat('bud', 0.35);
}
if (!inPlayerWarNow && state.stats.arm > 74) {
addStatFloat('bud', -Math.min(0.65, (state.stats.arm - 74) * 0.025));
if (state.stats.arm > 82 && state.stats.bud < 30) addStatFloat('arm', -0.2);
}
if (!inPlayerWarNow && state.stats.pib < 38 && state.stats.bud >= 34) {
addStatFloat('pib', 0.25);
}
if (!inPlayerWarNow && state.stats.pib > 82) {
addStatFloat('pib', -Math.min(0.5, (state.stats.pib - 82) * 0.03));
}
if (!inPlayerWarNow && state.stats.bud > 84) {
addStatFloat('bud', -Math.min(0.45, (state.stats.bud - 84) * 0.028));
}
if (state.stats.pop > 72) {
addStatFloat('pop', -0.12);
}
const activeFiscal = FISCAL_POLICIES_DEF.find(f => f.id === state.fiscalPolicy);
if (activeFiscal && activeFiscal.effects) {
for (const fk in activeFiscal.effects) {
addStatFloat(fk, activeFiscal.effects[fk]);
}
}
stepCorporateAndDebtTurn();
stepCyberAndMonetaryTurn();
stepNationalFocusAndMissions();
let tradePartners = 0;
let alliesCount = 0;
let annexWeight = 0;
let vassalWeight = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (n.tradeWithPlayer && !isNationConquered(n)) tradePartners++;
if (n.allyWithPlayer && !isNationConquered(n)) alliesCount++;
if (n.tradeCooldown > 0) n.tradeCooldown--;
if (n.contagionCooldown > 0) n.contagionCooldown--;
if (n.spyCooldown > 0) n.spyCooldown--;
if (n.econCooldown > 0) n.econCooldown--;
if (n.remoteCooldown > 0) n.remoteCooldown--;
if (n.proxyCooldown > 0) n.proxyCooldown--;
if (n.demilitarizedTurns > 0) {
n.demilitarizedTurns--;
if (n.army > 25) n.army = 25;
}
const isDirectAnnex = n.annexedBy === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && (!n.partition.modes || n.partition.modes[state.playerId] !== 'vassal'));
const isPlayerVassal = n.vassalOf === state.playerId ||
(n.partition && n.partition.owners.includes(state.playerId) && n.partition.modes && n.partition.modes[state.playerId] === 'vassal');
const isOverseasTerr = Boolean(n.metropoleId === state.playerId);
const terrWeight = isOverseasTerr ? 0.04 : (n.tier === 'petite' || n.tier === 'micro' || n.tier === 'mineure') ? 0.28 : 0.90;
if (isDirectAnnex) {
annexWeight += terrWeight;
const tbRev = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const revoltChance = 0.32 * (tbRev ? tbRev.revoltRiskMult : (hasTech('soc_civic') ? 0.5 : 1));
if (state.stats.pop < 42 && !state.federation && Math.random() < revoltChance) {
state.stats.pop = clamp(state.stats.pop - 3);
state.stats.arm = clamp(state.stats.arm - 2);
spawnShockwave(id, '#ef4444', 75);
setTicker(`RÉVOLTE (🔥) : Soulèvement indépendantiste dans le territoire annexé de ${n.name} !`);
addChronicle(`Troubles et sabotages (🔥) dans la zone annexée de ${n.name} (Popularité < 42 %).`, 'danger');
}
} else if (isPlayerVassal) {
const vPol = VASSAL_POLICIES[n.vassalPolicy] || VASSAL_POLICIES.standard;
vassalWeight += terrWeight * vPol.tributeMult;
}
if (n.civilWar && n.civilWar.active && id !== state.playerId && !isNationConquered(n)) {
if (typeof n.civilWar.progress !== 'number' || Number.isNaN(n.civilWar.progress)) n.civilWar.progress = 48;
const loyalistPower = (n.army || 40) * 0.55 + (n.stability || 40) * 0.45;
const rebelPower = 44 + (Math.random() * 22 - 11) + ((n.economy || 40) < 35 ? 6 : 0);
const cwDelta = clamp(Math.round((rebelPower - loyalistPower) * 0.42), -16, 18);
n.civilWar.progress = clamp(n.civilWar.progress + cwDelta, 0, 100);
n.civilWar.turnsLeft--;
n.army = clamp(n.army - 3, 15, 95);
n.stability = clamp(n.stability - 3, 12, 95);
if (n.civilWar.progress <= 0 || (n.civilWar.turnsLeft <= 0 && n.civilWar.progress < 50)) {
n.civilWar.active = false;
n.civilWar.progress = 0;
n.stability = clamp(n.stability + 15, 28, 86);
addChronicle(`FIN DE GUERRE CIVILE (${n.name}) : Les forces gouvernementales écrasent l’insurrection et préservent le régime.`, 'diplomacy');
} else if (n.civilWar.progress >= 100 || n.civilWar.turnsLeft <= 0) {
const prevIdeology = n.ideology;
n.civilWar.active = false;
n.civilWar.progress = 0;
n.ideology = n.civilWar.rebelIdeology || 'communiste';
n.stability = clamp(n.stability + 10, 26, 78);
syncNationIdeologicalName(n.id, n.ideology);
addChronicle(`FIN DE GUERRE CIVILE (${n.name}) : Les insurgés triomphent et imposent un ${IDEOLOGY_INFO[n.ideology].label}.`, 'ideology');
triggerIdeologicalShockwave(n.id, prevIdeology, n.ideology, false);
}
}
}
if (annexWeight > 0) {
addStatFloat('pib', Math.min(2.0, annexWeight * 0.35));
addStatFloat('bud', -Math.min(1.2, annexWeight * 0.20));
}
if (vassalWeight > 0) {
addStatFloat('pib', Math.min(2.2, vassalWeight * 0.25));
addStatFloat('bud', Math.min(2.4, vassalWeight * 0.26));
}
stepVassalLoyaltyAndRebellions();
if (state.operatorEspionage && typeof state.operatorEspionage === 'object') {
let opSpyChanged = false;
for (const opKey in state.operatorEspionage) {
const es = state.operatorEspionage[opKey];
if (!es) continue;
if (es.hijackedTurns > 0) {
if (es.ownerId && es.ownerId !== state.playerId) {
addStatFloat('bud', 0.35);
const tgtN = state.nations[es.ownerId];
if (tgtN && !isNationConquered(tgtN)) tgtN.economy = clamp((tgtN.economy || 50) - 0.5);
}
es.hijackedTurns--;
opSpyChanged = true;
}
if (es.sabotagedTurns > 0) {
es.sabotagedTurns--;
opSpyChanged = true;
}
if (es.infiltratedTurns > 0) {
es.infiltratedTurns--;
opSpyChanged = true;
}
if (es.securedTurns > 0) {
es.securedTurns--;
opSpyChanged = true;
}
if (es.coverFlagTurns > 0) {
es.coverFlagTurns--;
opSpyChanged = true;
}
if ((es.hijackedTurns || 0) <= 0 && (es.coverFlagTurns || 0) <= 0) {
es.coverName = '';
}
if ((es.hijackedTurns || 0) <= 0 && (es.sabotagedTurns || 0) <= 0 && (es.infiltratedTurns || 0) <= 0 && (es.securedTurns || 0) <= 0 && (es.coverFlagTurns || 0) <= 0) {
delete state.operatorEspionage[opKey];
opSpyChanged = true;
}
}
if (opSpyChanged && typeof markMapDirty === 'function') markMapDirty();
}
if (state.portStatus) {
let portChanged = false;
for (const pidKey in state.portStatus) {
const ps = state.portStatus[pidKey];
if (!ps) continue;
if (ps.securedTurns > 0) { ps.securedTurns--; portChanged = true; }
if (ps.disruptedTurns > 0) { ps.disruptedTurns--; portChanged = true; }
}
if (portChanged && typeof markMapDirty === 'function') markMapDirty();
}
if (typeof stepTradeHubQualityMonthly === 'function') stepTradeHubQualityMonthly();
if (typeof getPlayerPortMonthlyBonus === 'function') {
const pbTurn = getPlayerPortMonthlyBonus();
if (pbTurn.pib) addStatFloat('pib', pbTurn.pib);
if (pbTurn.bud) addStatFloat('bud', pbTurn.bud);
}
let activeTradePibGain = 0;
let activeTradeBudGain = 0;
let activeTradePouvDelta = 0;
let openSkiesActive = 0;
let embargoCount = 0;
let closedAirCount = 0;
let freeTradeCount = 0;
let highTariffCount = 0;
for (const id in state.nations) {
if (id === state.playerId) continue;
const n = state.nations[id];
if (!n || isNationConquered(n)) continue;
const inWarWithP = isAtWarWithPlayer(id);
if (n.tradeEmbargo) {
embargoCount++;
const pPower = state.stats.pib || 55;
const targetHit = pPower >= 70 ? 2.4 : pPower >= 55 ? 1.5 : 0.8;
n.economy = clamp(n.economy - targetHit, 12, 99);
n.budget = clamp((n.budget ?? 50) - targetHit * 0.75, 10, 99);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 2);
activeTradePouvDelta -= 0.18;
if (n.tradeWithPlayer) n.tradeWithPlayer = false;
continue;
}
if (n.airspaceClosed) {
closedAirCount++;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 1);
if (n.openSkies) n.openSkies = false;
}
if (inWarWithP) continue;
if (n.openSkies) {
openSkiesActive++;
activeTradePibGain += 0.28;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 0.6);
}
if (n.tradeWithPlayer) {
const rel = n.relWithPlayer ?? 50;
const sameBloc = typeof areNationsSameBloc === 'function' ? areNationsSameBloc(state.playerId, id) : false;
const relMult = (n.allyWithPlayer || sameBloc || rel >= 72) ? 1.35 : rel < 40 ? 0.60 : 1.0;
const tTier = n.tariffTier || 'standard';
const liveP = cachedFrameTradeRoutes.find(r => r.isPlayer && r.mode !== 'air' && (r.a === id || r.b === id));
const routeEff = liveP ? (liveP.routeValueMult || 1.0) : 1.0;
const blockedMult = ((state.playerBlockadedTurns > 0 || (n.straitBlockadedTurns || 0) > 0) ? 0.45 : 1.0) * routeEff;
if (tTier === 'free') {
freeTradeCount++;
activeTradePibGain += 0.50 * relMult * blockedMult;
activeTradePouvDelta += 0.20 * relMult * blockedMult;
activeTradeBudGain += 0.24 * relMult * blockedMult;
n.relWithPlayer = clamp(rel + 0.8);
} else if (tTier === 'high') {
highTariffCount++;
activeTradePibGain += 0.18 * relMult * blockedMult;
activeTradeBudGain += 0.58 * relMult * blockedMult;
activeTradePouvDelta -= 0.12;
n.relWithPlayer = clamp(rel - 1.0);
if (rel < 22 && Math.random() < 0.20) {
n.tradeWithPlayer = false;
addChronicle(`RUPTURE COMMERCIALE : ${n.name} dénonce notre accord commercial suite aux surtaxes de 35 %.`, 'danger');
}
} else {
activeTradePibGain += 0.38 * relMult * blockedMult;
activeTradeBudGain += 0.38 * relMult * blockedMult;
}
}
}
if (activeTradePibGain > 0) addStatFloat('pib', Math.min(3.0, activeTradePibGain));
if (activeTradeBudGain > 0) addStatFloat('bud', Math.min(3.2, activeTradeBudGain));
if (activeTradePouvDelta !== 0) addStatFloat('pouv', Math.max(-1.4, Math.min(1.4, activeTradePouvDelta)));
if (openSkiesActive > 0 && state.turn % 2 === 0) {
state.softPower = clamp((state.softPower || 40) + Math.min(2, Math.ceil(openSkiesActive / 2)), 0, 100);
}
if (Array.isArray(state.logisticsEvents) && state.logisticsEvents.length > 0) {
const nextLE = [];
for (let li = 0; li < state.logisticsEvents.length; li++) {
const lev = state.logisticsEvents[li];
if (!lev) continue;
lev.turnsLeft--;
if (lev.turnsLeft > 0) nextLE.push(lev);
else addChronicle(`✓ Retour à la normale logistique : « ${lev.title} » est levé.`, 'diplomacy');
}
state.logisticsEvents = nextLE;
}
if (typeof pruneAndCapAiTradePacts === 'function') pruneAndCapAiTradePacts(22, 2);
const reroutedPlayerCnt = cachedFrameTradeRoutes.filter(r => r.isPlayer && r.rerouted).length;
const evPenalty = (state.logisticsEvents || []).reduce((acc, ev) => acc + (ev.tone === 'good' ? -8 : ev.severe ? 9 : 4), 0);
const blkPenalty = (state.playerBlockadedTurns > 0 ? 25 : 0) + Object.keys(state.straitBlockades || {}).length * 7 + reroutedPlayerCnt * 3 + evPenalty;
const tradeFluidity = clamp(Math.round(100 - blkPenalty - embargoCount * 5 - closedAirCount * 4 - highTariffCount * 3 + freeTradeCount * 3 + openSkiesActive * 2), 20, 100);
state.tradeTelemetry = {
sea: cachedFrameTradeRoutes.filter(r => r.isPlayer && r.mode === 'sea').length,
air: cachedFrameTradeRoutes.filter(r => r.isPlayer && r.mode === 'air').length,
rail: cachedFrameTradeRoutes.filter(r => r.isPlayer && r.mode === 'rail').length,
fluidity: tradeFluidity,
monthlyPib: Math.round(Math.min(3.0, activeTradePibGain) * 10) / 10,
monthlyBud: Math.round(Math.min(3.2, activeTradeBudGain) * 10) / 10,
embargoedCount: embargoCount
};
const controlledStraitsNow = getControlledStraits();
if (controlledStraitsNow.length > 0) {
addStatFloat('bud', Math.min(4.2, controlledStraitsNow.length * 1.0));
if (hasTrait('eg_suez') && controlledStraitsNow.some(s => s.id === 'suez')) addStatFloat('bud', 1.1);
if (hasTrait('ir_hormuz') && controlledStraitsNow.some(s => s.id === 'hormuz')) addStatFloat('bud', 0.85);
if (hasTrait('om_ormuz') && controlledStraitsNow.some(s => s.id === 'hormuz')) addStatFloat('bud', 0.85);
if (hasTrait('ma_gibraltar') && controlledStraitsNow.some(s => s.id === 'gibraltar')) addStatFloat('bud', 0.85);
if (hasTrait('id_malacca') && controlledStraitsNow.some(s => s.id === 'malacca')) addStatFloat('bud', 1.1);
if (hasTrait('my_malacca') && controlledStraitsNow.some(s => s.id === 'malacca')) addStatFloat('bud', 1.1);
if (hasTrait('sg_hub') && controlledStraitsNow.some(s => s.id === 'malacca')) addStatFloat('bud', 1.1);
if (hasTrait('pa_canal') && controlledStraitsNow.some(s => s.id === 'panama')) addStatFloat('bud', 1.1);
if (hasTrait('dj_strait') && controlledStraitsNow.some(s => s.id === 'bab_el_mandeb')) addStatFloat('bud', 1.1);
if (hasTrait('tw_chips') && controlledStraitsNow.some(s => s.id === 'taiwan')) addStatFloat('bud', 0.85);
}
if (state.turn % 6 === 0 && typeof evaluateBlocIdeologicalExpulsion === 'function' && Array.isArray(state.blocs)) {
if (getNationBloc(state.playerId)) {
evaluateBlocIdeologicalExpulsion(state.playerId, state.regime, { probabilityScale: 0.28, silentOnSurvive: true, periodicCheck: true });
}
for (let bi = 0; bi < state.blocs.length; bi++) {
const b = state.blocs[bi];
if (!b || !Array.isArray(b.members)) continue;
for (let mi = b.members.length - 1; mi >= 0; mi--) {
const mid = b.members[mi];
if (mid === state.playerId) continue;
const mn = state.nations[mid];
if (mn && !isNationConquered(mn) && IDEOLOGY_INFO[mn.ideology]?.radical) {
evaluateBlocIdeologicalExpulsion(mid, mn.ideology, { probabilityScale: 0.22, silentOnSurvive: true });
}
}
}
}
if (state.playerBlockadedTurns > 0) state.playerBlockadedTurns--;
for (const id in state.nations) {
if (state.nations[id].straitBlockadedTurns > 0) state.nations[id].straitBlockadedTurns--;
}
if (state.straitBlockades) {
for (const sid in state.straitBlockades) {
state.straitBlockades[sid].turnsLeft--;
if (state.straitBlockades[sid].turnsLeft <= 0) delete state.straitBlockades[sid];
}
}
if (state.turn % 2 === 0) {
if (activeConts.includes('EU')) addStatFloat('pib', 1.2);
if (activeConts.includes('NA')) { addStatFloat('bud', 1.2); addStatFloat('pib', 0.7); }
if (activeConts.includes('SA')) { addStatFloat('pouv', 1.2); addStatFloat('pib', 0.7); }
if (activeConts.includes('AF')) addStatFloat('pib', 1.2);
if (activeConts.includes('ME')) addStatFloat('bud', 1.2);
if (activeConts.includes('AS')) { addStatFloat('arm', 1.2); addStatFloat('pouv', 0.7); }
if (activeConts.includes('OC')) { addStatFloat('pib', 0.8); addStatFloat('bud', 0.8); }
}
if (hasEnergyImmunity && state.energyCrisis.active) {
state.energyCrisis = { active: false, source: '', turnsLeft: 0 };
addChronicle('Votre souveraineté énergétique met fin immédiatement à la pénurie.', 'good');
}
let softDelta = (alliesCount >= 2 ? 1 : 0) + (activeConts.includes('EU') ? 1 : 0);
if (state.wars.some(w => !w.isAIvsAI)) softDelta -= 1;
if (state.regime === 'fasciste') softDelta -= 1;
if (state.regime === 'monarchie') {
addStatFloat('pop', state.stats.pouv >= 45 ? 0.25 : -0.25);
softDelta += 0.45;
let monarchVassalWeight = 0;
for (const vid in state.nations) {
const vn = state.nations[vid];
if (vn && vn.vassalOf === state.playerId) {
const isOverseas = Boolean(vn.metropoleId === state.playerId);
monarchVassalWeight += isOverseas ? 0.04 : (vn.tier === 'petite' || vn.tier === 'micro' || vn.tier === 'mineure') ? 0.28 : 0.90;
}
}
if (monarchVassalWeight > 0) addStatFloat('bud', Math.min(0.8, monarchVassalWeight * 0.25));
if (state.stats.pib < 55) addStatFloat('pouv', -0.4);
} else if (state.regime === 'droite') {
if (state.stats.pouv > 52 && state.stats.pop < 58) addStatFloat('pouv', -0.15);
} else if (state.regime === 'anarchiste') {
if (state.stats.arm > 62) addStatFloat('arm', -0.15);
}
if (hasTrait('us_hegemon') && !inPlayerWarNow) addStatFloat('bud', 1.0);
if (hasTrait('ca_arctic') && !inPlayerWarNow) addStatFloat('bud', 0.6);
if (hasTrait('mx_corridor')) {
if (tradePartners >= 1) addStatFloat('pouv', 0.8);
if (!inPlayerWarNow) addStatFloat('pib', 0.5);
}
if (hasTrait('br_agro') && !inPlayerWarNow) { addStatFloat('pouv', 0.8); addStatFloat('pop', 0.5); }
if (hasTrait('ar_lithium') && !inPlayerWarNow) addStatFloat('pib', 0.6);
if (hasTrait('ma_gibraltar')) softDelta += 0.5;
if (hasTrait('dz_gas') && !inPlayerWarNow) addStatFloat('bud', 0.8);
if (hasTrait('za_minerals') && !inPlayerWarNow) addStatFloat('pib', 0.8);
if (hasTrait('tr_bosphorus')) addStatFloat('arm', 0.5);
if (hasTrait('in_demog') && !inPlayerWarNow) { addStatFloat('pib', 0.7); addStatFloat('arm', 0.5); }
if (hasTrait('au_pacific') && !inPlayerWarNow) addStatFloat('bud', 0.6);
if (hasTrait('fr_quai')) softDelta += 0.5;
if (hasTrait('es_atlantic')) {
softDelta += 0.5;
if (!inPlayerWarNow) addStatFloat('pouv', 0.7);
}
if (hasTrait('pt_ocean')) softDelta += 0.6;
if (hasTrait('be_hub')) softDelta += 0.6;
if (hasTrait('nl_ports')) {
if (tradePartners >= 1) addStatFloat('bud', 0.9);
if (!inPlayerWarNow) addStatFloat('pib', 0.5);
}
if (hasTrait('de_mittelstand') && !inPlayerWarNow) addStatFloat('pib', 1.0);
if (hasTrait('it_med')) {
softDelta += 0.6;
if (!inPlayerWarNow) addStatFloat('pib', 0.6);
}
if (hasTrait('at_danube') && !inPlayerWarNow) addStatFloat('pop', 0.7);
if (hasTrait('ua_resilience') && inPlayerWarNow) addStatFloat('pop', 1.0);
if (hasTrait('se_nordic') && !inPlayerWarNow) addStatFloat('pib', 1.0);
if (hasTrait('no_oil')) addStatFloat('bud', 2.0);
if (hasTrait('gr_shipping')) { addStatFloat('bud', 1.5); softDelta += 1.0; }
if (hasTrait('sa_oil')) addStatFloat('bud', 2.5);
if (hasTrait('ae_hub')) addStatFloat('pib', 1.5);
if (hasTrait('iq_tigris')) addStatFloat('bud', 1.0);
if (hasTrait('ng_demog')) { addStatFloat('pib', 1.5); if (!inPlayerWarNow) addStatFloat('arm', 0.8); }
if (hasTrait('cd_cobalt')) addStatFloat('bud', 1.5);
if (hasTrait('et_highlands')) addStatFloat('pop', 1.0);
if (hasTrait('ke_hub')) { softDelta += 1.5; addStatFloat('pib', 1.0); }
if (hasTrait('co_oceans')) addStatFloat('pib', 1.0);
if (hasTrait('cl_copper')) addStatFloat('pib', 1.5);
if (hasTrait('ve_orinoco')) addStatFloat('bud', 2.0);
if (hasTrait('vn_resilience')) addStatFloat('pib', 1.5);
if (hasTrait('kz_steppe')) addStatFloat('bud', 1.5);
if (hasTrait('nz_pacific')) addStatFloat('pop', 2.0);
if (hasTrait('ie_tech') && !inPlayerWarNow) addStatFloat('pib', 1.0);
if (hasTrait('dk_wind')) addStatFloat('bud', 1.0);
if (hasTrait('cz_arsenal')) addStatFloat('arm', 0.5);
if (hasTrait('hu_danube')) addStatFloat('bud', 0.5);
if (hasTrait('hr_adriatic')) addStatFloat('pib', 0.5);
if (hasTrait('sk_auto') && !inPlayerWarNow) addStatFloat('pib', 0.5);
if (hasTrait('lv_ports')) addStatFloat('bud', 0.5);
if (hasTrait('is_geo')) addStatFloat('pouv', 0.5);
if (hasTrait('cu_med')) softDelta += 0.5;
if (hasTrait('gt_agro')) addStatFloat('pouv', 0.5);
if (hasTrait('pa_canal')) addStatFloat('bud', 1.0);
if (hasTrait('cr_peace') && !inPlayerWarNow) { addStatFloat('pop', 0.5); softDelta += 0.5; }
if (hasTrait('do_carib')) addStatFloat('pib', 0.5);
if (hasTrait('pe_andes')) { addStatFloat('bud', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('ec_eq')) addStatFloat('bud', 0.5);
if (hasTrait('py_hydro')) addStatFloat('bud', 0.5);
if (hasTrait('uy_stab')) { addStatFloat('pop', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('gy_boom')) { addStatFloat('pib', 1.0); addStatFloat('bud', 0.5); }
if (hasTrait('tn_carthage')) addStatFloat('pib', 0.5);
if (hasTrait('ly_oil')) addStatFloat('bud', 0.5);
if (hasTrait('sn_dakar')) { softDelta += 0.5; addStatFloat('pib', 0.5); }
if (hasTrait('ci_abidjan')) { addStatFloat('pib', 0.5); addStatFloat('bud', 0.5); }
if (hasTrait('gh_gold')) addStatFloat('bud', 0.5);
if (hasTrait('cm_gulf')) addStatFloat('bud', 0.5);
if (hasTrait('ao_oil')) addStatFloat('arm', 0.5);
if (hasTrait('tz_ind')) addStatFloat('pib', 0.5);
if (hasTrait('mz_gnl')) addStatFloat('bud', 0.5);
if (hasTrait('jo_diplo')) softDelta += 0.5;
if (hasTrait('om_ormuz')) addStatFloat('bud', 1.0);
if (hasTrait('kw_fund')) addStatFloat('bud', 1.0);
if (hasTrait('th_asean')) { addStatFloat('pib', 0.5); addStatFloat('pop', 0.5); }
if (hasTrait('bd_textile')) addStatFloat('pib', 0.5);
if (hasTrait('uz_silk')) { addStatFloat('pib', 0.5); addStatFloat('bud', 0.5); }
if (hasTrait('kp_fort') && !inPlayerWarNow) addStatFloat('bud', 0.5);
if (hasTrait('pg_pac')) addStatFloat('bud', 0.5);
if (hasTrait('ee_cyber')) addStatFloat('pib', 0.5);
if (hasTrait('si_alps')) addStatFloat('pib', 0.5);
if (hasTrait('mk_sun')) addStatFloat('pop', 0.5);
if (hasTrait('me_coast')) addStatFloat('bud', 0.5);
if (hasTrait('md_wine')) addStatFloat('pouv', 0.5);
if (hasTrait('lu_fin')) addStatFloat('bud', 1.5);
if (hasTrait('mt_med')) addStatFloat('bud', 0.5);
if (hasTrait('cy_gas')) { addStatFloat('bud', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('ad_pyr')) addStatFloat('bud', 1.0);
if (hasTrait('mc_fin')) { addStatFloat('bud', 1.5); softDelta += 0.5; }
if (hasTrait('sm_rep')) { addStatFloat('pop', 0.5); softDelta += 0.5; }
if (hasTrait('li_bank')) { addStatFloat('bud', 1.5); addStatFloat('pib', 0.5); }
if (hasTrait('va_diplo')) softDelta += 2.0;
if (hasTrait('az_casp')) addStatFloat('bud', 1.0);
if (hasTrait('jm_soft')) softDelta += 1.5;
if (hasTrait('hn_cor')) addStatFloat('pib', 0.5);
if (hasTrait('sv_fin')) addStatFloat('bud', 0.5);
if (hasTrait('bz_reef')) addStatFloat('pop', 0.5);
if (hasTrait('bs_fin') && !inPlayerWarNow) addStatFloat('bud', 1.0);
if (hasTrait('tt_lng')) addStatFloat('bud', 0.5);
if (hasTrait('bb_diplo')) softDelta += 1.0;
if (hasTrait('lc_piton')) addStatFloat('pop', 0.5);
if (hasTrait('gd_spice')) addStatFloat('pouv', 0.5);
if (hasTrait('vc_isle')) addStatFloat('pib', 0.5);
if (hasTrait('ag_sea')) addStatFloat('bud', 0.5);
if (hasTrait('dm_geo')) addStatFloat('pop', 0.5);
if (hasTrait('kn_inv')) addStatFloat('bud', 0.5);
if (hasTrait('sr_oil')) { addStatFloat('bud', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('ss_oil')) addStatFloat('bud', 0.5);
if (hasTrait('ml_gold')) addStatFloat('bud', 0.5);
if (hasTrait('bf_gold')) addStatFloat('bud', 0.5);
if (hasTrait('mr_gas')) { addStatFloat('bud', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('gn_baux')) addStatFloat('pib', 0.5);
if (hasTrait('sl_port')) addStatFloat('bud', 0.5);
if (hasTrait('lr_ship')) addStatFloat('bud', 1.0);
if (hasTrait('tg_port')) addStatFloat('pib', 0.5);
if (hasTrait('bj_cot')) { addStatFloat('pib', 0.5); softDelta += 0.5; }
if (hasTrait('gm_riv')) addStatFloat('pop', 0.5);
if (hasTrait('cv_atl')) addStatFloat('pib', 0.5);
if (hasTrait('ga_oil')) addStatFloat('bud', 0.5);
if (hasTrait('cg_oil')) addStatFloat('bud', 0.5);
if (hasTrait('cf_diam')) addStatFloat('bud', 0.5);
if (hasTrait('gq_lng')) addStatFloat('bud', 0.5);
if (hasTrait('st_gulf')) addStatFloat('bud', 0.5);
if (hasTrait('rw_tech') && !inPlayerWarNow) addStatFloat('pib', 1.0);
if (hasTrait('so_horn')) addStatFloat('bud', 0.5);
if (hasTrait('dj_strait')) addStatFloat('bud', 1.0);
if (hasTrait('zm_copper')) { addStatFloat('pib', 0.5); addStatFloat('bud', 0.5); }
if (hasTrait('zw_lith')) addStatFloat('pib', 0.5);
if (hasTrait('mw_agri')) addStatFloat('pop', 0.5);
if (hasTrait('bw_diam')) { addStatFloat('bud', 0.5); addStatFloat('pop', 0.5); }
if (hasTrait('na_h2')) addStatFloat('pib', 0.5);
if (hasTrait('sz_crown')) addStatFloat('pop', 0.5);
if (hasTrait('mu_fin')) { addStatFloat('bud', 0.5); addStatFloat('pib', 0.5); }
if (hasTrait('sc_blue')) addStatFloat('bud', 0.5);
if (hasTrait('km_chan')) addStatFloat('pouv', 0.5);
if (hasTrait('qa_lng')) { addStatFloat('bud', 2.0); softDelta += 1.0; }
if (hasTrait('bh_bank')) addStatFloat('bud', 1.0);
if (hasTrait('lb_cedar')) softDelta += 1.5;
if (hasTrait('ps_res')) softDelta += 0.5;
if (hasTrait('tw_chips')) addStatFloat('pib', 1.5);
if (hasTrait('sg_hub')) addStatFloat('bud', 1.5);
if (hasTrait('kh_angkor')) { addStatFloat('pib', 0.5); softDelta += 0.5; }
if (hasTrait('la_hydro')) addStatFloat('bud', 0.5);
if (hasTrait('lk_port')) addStatFloat('pib', 0.5);
if (hasTrait('bt_bnb')) addStatFloat('pop', 1.5);
if (hasTrait('mv_atoll')) addStatFloat('bud', 0.5);
if (hasTrait('bn_oil')) addStatFloat('bud', 1.5);
if (hasTrait('tl_gas')) addStatFloat('bud', 0.5);
if (hasTrait('tm_gas')) addStatFloat('bud', 1.5);
if (hasTrait('fj_hub')) { softDelta += 0.5; addStatFloat('pib', 0.5); }
if (hasTrait('vu_pac')) addStatFloat('pop', 0.5);
if (hasTrait('ws_poly')) addStatFloat('pop', 0.5);
if (hasTrait('to_king')) addStatFloat('pop', 0.5);
if (hasTrait('ki_zee')) addStatFloat('bud', 0.5);
if (hasTrait('fm_pac')) addStatFloat('bud', 0.5);
if (hasTrait('mh_ship')) addStatFloat('bud', 0.5);
if (hasTrait('pw_reef')) { addStatFloat('pop', 0.5); softDelta += 0.5; }
if (hasTrait('tv_net')) addStatFloat('bud', 0.5);
if (hasTrait('nr_phos')) addStatFloat('bud', 0.5);
if (state.formedNation && state.formedNation.perks) {
const pk = state.formedNation.perks;
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
if (pk[k]) addStatFloat(k, pk[k]);
});
if (pk.softPower) softDelta += pk.softPower;
}
const rndMonthly = getResearchMonthlyTotals();
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
if (rndMonthly[k]) addStatFloat(k, rndMonthly[k]);
});
if (rndMonthly.softPower) softDelta += rndMonthly.softPower;
if (softDelta !== 0) {
if (!state.statFrac) state.statFrac = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
const totalSoft = (state.statFrac.soft || 0) + softDelta;
const wholeSoft = totalSoft >= 0 ? Math.floor(totalSoft) : Math.ceil(totalSoft);
state.statFrac.soft = Math.round((totalSoft - wholeSoft) * 1000) / 1000;
if (wholeSoft !== 0) state.softPower = clamp(state.softPower + wholeSoft);
}
// Résolution DEFCON mensuelle centralisée dans 11-defcon-strategic.js (après resolveActiveWars & processWorldCrisesTurn)
if (state.activeProject) {
state.activeProject.monthsLeft--;
if (state.activeProject.monthsLeft <= 0) {
const pDef = GRAND_PROJECTS_DEF.find(p => p.id === state.activeProject.id);
if (pDef && !state.completedProjects.includes(pDef.id)) {
state.completedProjects.push(pDef.id);
state.trophies.projectsCompleted++;
SFX.victory();
spawnShockwave(state.playerId, '#fbbf24', 125);
const msg = `GRAND PROJET ACHEVÉ : ${pDef.icon} ${pDef.name} est désormais opérationnel !`;
setTicker(msg);
addChronicle(msg, 'good');
}
state.activeProject = null;
}
}
if (typeof __BRIDGE__ !== 'undefined' && __BRIDGE__.techSystem && typeof __BRIDGE__.techSystem.advanceResearchTurn === 'function') {
const researchPartnersCount = Object.values(state.nations || {}).filter(
n => n && n.id !== state.playerId && n.researchPactWithPlayer && !isNationConquered(n) && !isAtWarWithPlayer(n.id)
).length;
const resTurn = __BRIDGE__.techSystem.advanceResearchTurn({
active: state.research ? state.research.active : null,
completed: (state.research && state.research.completed) || [],
rndDiscount: state.rndDiscount || { pct: 0, turnsLeft: 0 },
rndFreezeTurns: state.rndFreezeTurns || 0,
researchPartnersCount,
turn: state.turn || 1,
playerId: state.playerId || 'FR',
playerDisplayName: getPlayerDisplayName(),
worldFirstTechs: state.worldFirstTechs || {}
});
state.rndDiscount = resTurn.rndDiscount;
if (!state.research) state.research = { active: null, completed: [] };
state.research.active = resTurn.active;
state.research.completed = resTurn.completed;
state.worldFirstTechs = resTurn.worldFirstTechs;
if (resTurn.completedTech) {
const td = resTurn.completedTech;
state.trophies.techsResearched = (state.trophies.techsResearched || 0) + 1;
if (typeof applyTechInstantEffects === 'function') applyTechInstantEffects(td);
if (resTurn.worldFirstSoftPowerGain > 0) {
state.softPower = clamp((state.softPower || 40) + resTurn.worldFirstSoftPowerGain);
}
if (typeof SFX.missionSuccess === 'function') SFX.missionSuccess(resTurn.isWorldFirst ? 'major' : 'normal');
else SFX.victory();
spawnShockwave(state.playerId, resTurn.isWorldFirst ? '#FACC15' : '#64D2FF', 135);
const wfTag = resTurn.isWorldFirst ? ` · 🏆 PREMIÈRE MONDIALE (+${resTurn.worldFirstSoftPowerGain} % Rayonnement)` : '';
const msg = `PERCÉE SCIENTIFIQUE : ${td.icon} ${td.name} est désormais déployé${wfTag} (${td.fxText}) !`;
setTicker(msg);
addChronicle(msg, 'good');
showToast(
resTurn.isWorldFirst ? '🏆 Première mondiale R&D !' : 'Percée R&D achevée',
`${td.icon} ${td.name} déployé${wfTag} !`,
'good',
resTurn.isWorldFirst ? '🏆' : '🔬',
5000
);
resTurn.newsArticles.forEach(art => {
publishNewsArticle(art.category, art.title, art.body, art.isMajor);
});
}
if (typeof __BRIDGE__.techSystem.simulateAiTechProgress === 'function' && state.nations) {
const aiProfiles = Object.values(state.nations).map(n => ({
id: n.id,
name: typeof getNationDisplayName === 'function' ? getNationDisplayName(n.id) : n.name,
economy: Number(n.economy) || 50,
tier: n.tier || 'minor',
annexedBy: n.annexedBy || null,
partition: n.partition || null,
rndFreezeTurns: n.rndFreezeTurns || 0
}));
const aiRes = __BRIDGE__.techSystem.simulateAiTechProgress({
turn: state.turn || 1,
playerId: state.playerId || 'FR',
nations: aiProfiles,
worldFirstTechs: state.worldFirstTechs || {}
});
state.worldFirstTechs = aiRes.worldFirstTechs;
aiRes.newlyClaimed.forEach(item => {
addChronicle(`🌐 COURSE R&D : ${item.nationName} décroche la première mondiale sur « ${item.tech.name} ».`, 'policy');
publishNewsArticle(item.news.category, item.news.title, item.news.body, item.news.isMajor);
});
}
}
if (state.completedProjects.includes('corridor') && state.turn % 2 === 0) {
addStatFloat('pib', Math.min(2.2, 0.8 + Math.floor(alliesCount / 2) * 0.6));
addStatFloat('bud', 0.8);
}
if (state.completedProjects.includes('ai_quantum') && state.turn % 2 === 0) {
addStatFloat('pib', 1.4);
addStatFloat('arm', 1.4);
}
if (state.completedProjects.includes('cable_hub') && state.turn % 2 === 0) {
addStatFloat('pib', 1.4);
addStatFloat('bud', 1.4);
}
if (state.completedProjects.includes('ocean_fleet') && state.turn % 2 === 0) {
addStatFloat('arm', 1.5);
}
if (state.completedProjects.includes('orbital_solar') && state.turn % 2 === 0) {
addStatFloat('pib', 1.4);
addStatFloat('pouv', 1.4);
}
if (state.energyCrisis.active && !hasEnergyImmunity) {
const tbEn = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const enRes = tbEn ? (tbEn.energyCrisisResistance || 0) : 0;
const basePen = state.completedProjects.includes('orbital_solar') || enRes >= 1 ? 0 : (state.completedProjects.includes('corridor') || enRes >= 0.5 || hasTrait('ca_arctic')) ? 1 : 2;
const mitigated = Math.max(0, Math.round(basePen * (1 - enRes * 0.5)));
if (mitigated > 0) {
state.stats.pib = clamp(state.stats.pib - mitigated);
state.stats.pouv = clamp(state.stats.pouv - mitigated);
}
state.energyCrisis.turnsLeft--;
if (state.energyCrisis.turnsLeft <= 0) {
state.energyCrisis.active = false;
addChronicle('Les circuits d’approvisionnement énergétique se stabilisent progressivement.', 'diplomacy');
}
}
for (const sp of ['US', 'RU', 'CN']) {
if (state.spCooldowns[sp] > 0) state.spCooldowns[sp]--;
}
if (state.refugeeCooldown > 0) state.refugeeCooldown--;
if (state.censureCooldown > 0) state.censureCooldown--;
if (state.unCooldown > 0) state.unCooldown--;
if (state.councilCooldowns) {
for (const cid in state.councilCooldowns) {
if (state.councilCooldowns[cid] > 0) state.councilCooldowns[cid]--;
}
}
if (state.diploOfferCooldown > 0) state.diploOfferCooldown--;
if (state.military && state.military.doctrineCooldown > 0) state.military.doctrineCooldown--;
updateWorldMarketMonthly();
advanceSpaceProgramMonthly();
simulateAINations();
if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
const openedPeaceConf = resolveActiveWars();
if (state.ended) return;
syncPlayerCouncilSeats(false);
captureMapSnapshot(false);
if (!state.pendingDiploOffer && state.diploOfferCooldown <= 0 && state.turn >= 3 && !openedPeaceConf) {
maybeTriggerProactiveDiploOffer();
}
const pDef = getCountryDef(state.playerId);
const neighborWar = state.wars.find(w => {
if (!pDef || !w) return false;
if (w.attacker === state.playerId || w.defender === state.playerId) return false;
if (!pDef.neighbors.includes(w.attacker) && !pDef.neighbors.includes(w.defender)) return false;
const attN = state.nations[w.attacker];
const defN = state.nations[w.defender];
return Boolean(attN && defN && !isNationConquered(attN) && !isNationConquered(defN));
});
if (neighborWar && state.refugeeCooldown === 0 && !state.pendingRefugeeCard && Math.random() < 0.52) {
const warCenter = pDef.neighbors.includes(neighborWar.defender) ? neighborWar.defender : neighborWar.attacker;
state.mapAnimations.push({ type: 'refugee', from: warCenter, to: state.playerId, icons: ['🏕️', '🚶'], ttl: 260, maxTtl: 260 });
state.pendingRefugeeCard = {
fromId: neighborWar.defender,
toId: neighborWar.attacker,
fromName: state.nations[neighborWar.defender]?.name || 'nos voisins',
toName: state.nations[neighborWar.attacker]?.name || 'les belligérants'
};
state.refugeeCooldown = 6;
setTicker(`RÉFUGIÉS (🏕️) : Les combats voisins provoquent un afflux de civils vers nos frontières.`);
addChronicle(`Convois de réfugiés (🏕️) signalés aux frontières suite au conflit ${state.nations[neighborWar.attacker]?.name}–${state.nations[neighborWar.defender]?.name}.`, 'diplomacy');
}
processWorldCrisesTurn();
if (typeof processDefconMonthlyTurn === 'function') {
processDefconMonthlyTurn(openedPeaceConf);
} else if (state.campaignRules && state.campaignRules.noNukes) {
if (state.defconTension > 76) {
state.defconTension = 76;
state.defcon = computeDefconFromTension(state.defconTension);
}
} else if (state.defcon === 1 && !openedPeaceConf && (state.turn - state.lastNuclearCrisisTurn) >= 8) {
state.lastNuclearCrisisTurn = state.turn;
openNuclearCrisisModal();
}
const pausedByCivilModal = checkCivilWarAtZero();
if (pausedByCivilModal || state.ended) {
flushTurnToastBatch();
updateAllHUD();
if (typeof wakeMapLoop === "function") wakeMapLoop();
return;
}
if (!IDEOLOGY_INFO[state.regime].radical) {
if (state.stats.pop < 38) state.parliamentMajority = clamp(state.parliamentMajority - 2.0, 8, 92);
else if (state.stats.pop > 60) state.parliamentMajority = clamp(state.parliamentMajority + 2.0, 8, 92);
if (state.stats.pouv < 34) state.parliamentMajority = clamp(state.parliamentMajority - 1.5, 8, 92);
if (state.parliamentMajority < 26 && state.censureCooldown === 0 && !openedPeaceConf) {
state.censureCooldown = 8;
openCensureModal();
}
}
const rv = ensureRevolutionState();
if ((rv.cooldown || 0) > 0) rv.cooldown--;
if (state.regime === 'anarchiste' || state.civilWar.active) {
rv.active = false;
rv.turnsLeft = 0;
rv.unrest = 0;
rv.stage = 0;
} else {
const debtCrisisFlag = Boolean(state.debt && state.debt.crisisActive);
const lowPopTrigger = state.stats.pop < 20 || (state.stats.pop < 27 && state.stats.pouv < 24) || (state.stats.pop < 25 && debtCrisisFlag);
if (!rv.active) {
if (lowPopTrigger && (rv.cooldown || 0) <= 0) {
const demand = debtCrisisFlag
? 'Rejet de l’austérité et crise de la dette souveraine'
: state.stats.pouv < 34
? 'Hausse du coût de la vie et pouvoir d’achat'
: state.stats.pib < 36
? 'Chômage massif et relance économique'
: 'Libertés publiques et représentation politique';
const targetRegime = REBEL_OPPOSITE_IDEOLOGY[state.regime] || (state.regime === 'centre' ? 'souverainiste' : 'centre');
rv.active = true;
rv.unrest = 28;
rv.stage = 1;
rv.turnsActive = 1;
rv.turnsLeft = 6;
rv.demand = demand;
rv.targetRegime = targetRegime;
rv.factionName = getRebelFactionName(targetRegime);
const nextRevLoyalty = setSharedArmyLoyalty(Math.round(35 + state.stats.arm * 0.45 + state.stats.pop * 0.25));
rv.actionUsedTurn = -1;
rv.repressCount = 0;
SFX.revolution();
const capName = state.nations[state.playerId]?.capital || 'la capitale';
addChronicle(`🪧 CONTESTATION SOCIALE : Des manifestations éclatent à ${capName} (${demand}).`, 'danger');
setTicker(`AGITATION SOCIALE : Contestation à ${capName} (28 % · Loyauté armée ${nextRevLoyalty} %).`);
}
} else {
rv.turnsActive = (rv.turnsActive || 0) + 1;
const inWarExhaustion = state.wars.some(w => !w.isAIvsAI) && state.stats.pop < 30 ? 4 : 0;
const civicBuffer = hasTech('soc_civic') ? -3 : 0;
if (state.stats.pop >= 32) {
rv.unrest = Math.max(0, rv.unrest - 16 + civicBuffer);
setSharedArmyLoyalty(getSharedArmyLoyalty() + 4);
} else if (state.stats.pop >= 23) {
rv.unrest = Math.max(0, rv.unrest - 6 + inWarExhaustion + civicBuffer);
setSharedArmyLoyalty(getSharedArmyLoyalty() + 1);
} else {
const rise = (state.stats.pop < 12 ? 15 : 10) + (state.stats.pouv < 24 ? 4 : 0) + inWarExhaustion + civicBuffer;
rv.unrest = Math.min(100, rv.unrest + Math.max(2, rise));
setSharedArmyLoyalty(getSharedArmyLoyalty() - (state.stats.pop < 14 ? 5 : 3));
}
if (rv.unrest <= 0) {
rv.active = false;
rv.unrest = 0;
rv.stage = 0;
rv.turnsLeft = 0;
rv.repressCount = 0;
rv.cooldown = 7;
state.trophies.revolutionsSurvived++;
state.stats.pop = clamp(state.stats.pop + 5);
spawnShockwave(state.playerId, '#10b981', 100);
addChronicle(`L’ordre civil et la confiance reviennent dans ${state.nations[state.playerId].capital} ; la contestation se dissipe.`, 'good');
} else if (rv.unrest >= 100) {
const newRegime = rv.targetRegime || REBEL_OPPOSITE_IDEOLOGY[state.regime] || (state.regime === 'centre' ? 'souverainiste' : 'centre');
// Lien réaliste Révolution -> Guerre Civile : si l'armée reste fidèle et puissante, elle se scinde au lieu de capituler
if (getSharedArmyLoyalty() >= 45 && state.stats.arm >= 30) {
escalateToCivilWar('pop', newRegime, 52, 'Schisme de l’armée et basculement de l’insurrection');
} else {
const prevRegime = state.regime;
const newInfo = IDEOLOGY_INFO[newRegime] || IDEOLOGY_INFO.centre;
rv.active = false;
rv.unrest = 0;
rv.stage = 0;
rv.turnsLeft = 0;
rv.repressCount = 0;
rv.cooldown = 10;
state.regime = newRegime;
state.orientation = newRegime;
state.nations[state.playerId].ideology = newRegime;
syncNationIdeologicalName(state.playerId, newRegime);
state.trophies.regimeSwitches++;
state.parliamentMajority = 54;
state.stats.pop = clamp(Math.max(state.stats.pop, 36));
state.stats.pouv = clamp(Math.max(state.stats.pouv, 30));
state.stats.bud = clamp(state.stats.bud - 5);
state.stats.pib = clamp(state.stats.pib - 4);
syncPlayerStateConsistency();
applyRegimeTheme();
if (typeof applyIdeologyToCorporations === 'function') applyIdeologyToCorporations(newRegime, false);
SFX.election();
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.onPlayerRegimeChange(state.playerId, prevRegime, newRegime, 'Révolution populaire');
}
spawnShockwave(state.playerId, newInfo.color || '#f59e0b', 135);
const revMsg = `🔄 RÉVOLUTION POPULAIRE : L’armée refuse d’ouvrir le feu ; le peuple renverse l’ordre établi et instaure le ${newInfo.label} ${formatCountryWithArticle(state.nations[state.playerId].name, { prep: 'en' })} !`;
addChronicle(revMsg, 'ideology');
setTicker(revMsg);
showToast(`Révolution : ${newInfo.label}`, `L’armée se rallie à la rue : votre campagne continue sous ce nouveau régime.`, 'warn', '🔄', 5600);
publishNewsArticle(
'RÉVOLUTION NATIONALE',
`Transition historique à ${state.nations[state.playerId].capital} : avènement du ${newInfo.label}`,
`Portée par un vaste mouvement populaire (${rv.demand || 'crise sociale'}) et le ralliement des garnisons, la rue impose un changement constitutionnel vers le ${newInfo.label}.`,
true
);
triggerIdeologicalShockwave(state.playerId, prevRegime, newRegime, true);
}
} else {
const prevStage = rv.stage || 1;
const nextStage = rv.unrest >= 75 ? 3 : rv.unrest >= 40 ? 2 : 1;
rv.stage = nextStage;
rv.turnsLeft = Math.max(1, Math.ceil((100 - rv.unrest) / 14));
if (nextStage === 1) {
addStatFloat('pib', -0.4);
} else if (nextStage === 2) {
addStatFloat('pib', -0.8);
addStatFloat('bud', -0.5);
} else {
addStatFloat('pib', -1.2);
addStatFloat('bud', -0.8);
}
if (nextStage > prevStage) {
SFX.revolution();
const stLbl = nextStage === 3 ? 'INSURRECTION ARMÉE & DÉFECTIONS' : 'ÉMEUTES & BARRICADES';
addChronicle(`🔥 ESCALADE (${stLbl}) : L’agitation atteint ${Math.round(rv.unrest)} % à ${state.nations[state.playerId].capital} (Loyauté armée : ${getSharedArmyLoyalty()} %).`, 'danger');
}
}
}
}
if (evaluateActiveChallengeTurn()) return;
syncPlayerStateConsistency();
const ownedByPlayer = getOwnedCount(state.playerId);
const rankingNow = getSortedRanking();
refreshDynamicNationTiers(true);
const rankNow = rankingNow.findIndex(r => r.id === state.playerId) + 1;
if (!state.endlessMode && !openedPeaceConf) {
if (ownedByPlayer >= 48 || (activeConts.length >= 6 && ownedByPlayer >= 28)) {
const reason = activeConts.length >= 6
? `Ordre Mondial Unifié : vous contrôlez les bonus stratégiques de ${activeConts.length} continents et ${ownedByPlayer} nations pour façonner la gouvernance planétaire.`
: `Hégémonie Planétaire : vous contrôlez désormais ${ownedByPlayer} nations et imposez votre ordre mondial.`;
endGame(true, reason);
return;
}
const activeCountNow = Math.max(1, rankingNow.length || COUNTRIES_DEF.length);
if (state.turn >= 120 && rankNow === 1 && alliesCount >= 6 && (state.softPower || 40) >= 75 && state.stats.pib >= 72) {
endGame(true, `Triomphe Diplomatique & Stratégique : au bout de ${Math.floor(state.turn / 12)} ans, votre nation règne #1 / ${activeCountNow} par la prospérité (PIB ${state.stats.pib} %), son rayonnement (${Math.round(state.softPower || 40)} %) et une coalition de ${alliesCount} alliés.`);
return;
}
if (state.turn >= 240 && rankNow === 1 && alliesCount >= 4) {
endGame(true, `Triomphe Stratégique Mondial : au terme de vingt années de gouvernance, votre nation domine le classement (#1 / ${activeCountNow}) à la tête d’une coalition planétaire.`);
return;
}
}
if (typeof stepCampaignArcAndMomentum === 'function') stepCampaignArcAndMomentum();
const hasNewsThisTurn = (state.newspaper || []).some(a => a.turn === state.turn);
if (!hasNewsThisTurn && state.turn % 3 === 0) {
const leaderNation = rankingNow[0] ? state.nations[rankingNow[0].id] : null;
const pNation = state.nations[state.playerId];
const activeBaroCount = Math.max(1, rankingNow.length || COUNTRIES_DEF.length);
publishNewsArticle(
'ANALYSE & MARCHÉS',
`Baromètre mondial : ${leaderNation ? formatCountryWithArticle(leaderNation.name) : 'les grandes puissances'} en tête du Top ${activeBaroCount}`,
`${formatCountryWithArticle(pNation.name)} occupe le rang #${rankNow} sur ${activeBaroCount} avec ${formatPluralFr(controlledStraitsNow.length, 'détroit stratégique', 'détroits stratégiques')} sous influence. L’horloge mondiale se maintient à DEFCON ${state.defcon} alors que les chancelleries ajustent leurs alliances.`,
false
);
}
AntiCheat.auditRuntime('end_of_turn');
syncPlayerStateConsistency();
if (typeof finalizeTurnEconHistories === 'function') finalizeTurnEconHistories();
state.turn++;
syncPlayerStateConsistency();
state.history.push({ turn: state.turn, ...state.stats });
if (state.history.length > 360) state.history = state.history.slice(-360);
recordMacroHistoryPoint(false);
if (state.turn % 48 === 0) {
triggerFourYearCycle();
} else {
drawNextCard();
}
AntiCheat.syncShadow();
const _esAutoSave = typeof window !== 'undefined' && window.__HEGEMONIE_ENGINE_SETTINGS__ && window.__HEGEMONIE_ENGINE_SETTINGS__.system
? window.__HEGEMONIE_ENGINE_SETTINGS__.system.autoSaveIntervalTurns
: 1;
if (state.campaignRules && state.campaignRules.ironman) {
performAutoSave('Ironman T' + state.turn, true);
} else if (state.turn % 48 === 0) {
performAutoSave('Avant échéance 4 ans');
} else if (_esAutoSave === 0) {
// Auto-save désactivé par les paramètres moteur (hors Ironman et échéance 4 ans)
} else if (_esAutoSave === 3 || _esAutoSave === 5) {
if (state.turn > 1 && state.turn % _esAutoSave === 0) {
performAutoSave('Tour ' + state.turn, true);
}
} else if (state.turn > 1 && state.turn % 6 === 0) {
performAutoSave('Tour ' + state.turn);
} else {
performAutoSave('', true);
}
flushTurnToastBatch();
updateAllHUD();
if (typeof wakeMapLoop === "function") wakeMapLoop();
}
function simulateAINations() {
const diffFactor = state.difficulty === 'easy' ? 0.80 : state.difficulty === 'hard' ? 1.18 : 0.96;
const tensionMod = state.defcon <= 2 ? 1.35 : state.defcon === 3 ? 1.18 : 1.0;
const energyDrag = state.energyCrisis.active ? -0.9 : 0;
let playerAtWar = false;
let aiWarsActive = 0;
const turn = state.turn || 1;
const threat = state.threatLevel || 0;
const aiWarCountMap = Object.create(null);
const aiUnderAttackSet = new Set();
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if (w.isAIvsAI) aiWarsActive++;
else playerAtWar = true;
aiWarCountMap[w.attacker] = (aiWarCountMap[w.attacker] || 0) + 1;
aiWarCountMap[w.defender] = (aiWarCountMap[w.defender] || 0) + 1;
aiUnderAttackSet.add(w.attacker);
aiUnderAttackSet.add(w.defender);
}
const nationBlocMap = Object.create(null);
if (Array.isArray(state.blocs)) {
for (let bi = 0; bi < state.blocs.length; bi++) {
const b = state.blocs[bi];
if (!b || !Array.isArray(b.members)) continue;
for (let mi = 0; mi < b.members.length; mi++) nationBlocMap[b.members[mi]] = b;
}
}
const ownedCountMap = Object.create(null);
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
if (!isNationConquered(n)) ownedCountMap[id] = (ownedCountMap[id] || 0) + 1;
if (n.annexedBy) ownedCountMap[n.annexedBy] = (ownedCountMap[n.annexedBy] || 0) + 1;
else if (n.vassalOf) ownedCountMap[n.vassalOf] = (ownedCountMap[n.vassalOf] || 0) + 1;
}
if (threat > 0) {
const decay = playerAtWar ? 0.35 : 1.5;
state.threatLevel = Math.max(0, Math.round((threat - decay) * 10) / 10);
}
const livingAIs = [];
const tier4Queue = [];
const tier3Queue = [];
const tier2Queue = [];
const tier1Queue = [];
for (const id in state.nations) {
const n = state.nations[id];
if (id === state.playerId || isNationConquered(n)) continue;
const aiIntel = getNationAIIntelligence(id, ownedCountMap[id] || 1);
const inWar = (aiWarCountMap[id] || 0) > 0;
const lowEco = n.economy < 42 || (n.budget ?? 50) < 30;
if (aiIntel.level >= 4) {
const needsBudget = (n.budget ?? 52) < 42;
const needsStab = n.stability < 54;
const needsArmy = (inWar || threat >= 50 || n.ideology === 'fasciste') && n.army < 78;
const ecoDelta = ((needsBudget ? 0.65 : 0.95) + (Math.random() - 0.38) * 2.2 + energyDrag) * diffFactor;
const budDelta = (needsBudget ? 2.4 : (n.economy > 62 ? 1.1 : 0.1) + (Math.random() - 0.46) * 2.2) * diffFactor;
const armDelta = (needsArmy ? 2.1 : (needsBudget ? -0.35 : (n.ideology === 'fasciste' ? 1.6 : (Math.random() - 0.38) * 1.9))) * diffFactor;
const stabDelta = (needsStab ? 1.6 : (Math.random() - 0.42) * 1.8);
n.prevEconomy = n.economy;
n.economy = clamp(n.economy + ecoDelta, 22, 99);
n.budget = clamp((n.budget ?? 55) + budDelta, 14, 98);
n.army = clamp(n.army + armDelta, 24, 99);
n.stability = clamp(n.stability + stabDelta, 22, 97);
} else if (aiIntel.level === 3) {
const growth = ((Math.random() - (lowEco ? 0.33 : 0.38)) * 2.6 + energyDrag) * diffFactor;
n.prevEconomy = n.economy;
n.economy = clamp(n.economy + growth, 18, 98);
const budDrift = lowEco ? 1.9 : ((n.economy > 58 ? 0.9 : -0.45) + (Math.random() - 0.48) * 2.6);
n.budget = clamp((n.budget ?? 52) + budDrift * diffFactor, 12, 96);
const armDrift = lowEco ? -0.4 : (n.ideology === 'fasciste' ? 1.5 : (Math.random() - 0.41) * 2.1);
n.army = clamp(n.army + armDrift * diffFactor, 18, 98);
n.stability = clamp(n.stability + (Math.random() - 0.42) * 2.2, 18, 96);
} else {
const slot = getNationAISlotIdx(id);
if (inWar || aiIntel.level === 2 || ((slot + turn) % 2 === 0)) {
const stepScale = aiIntel.level === 1 ? 0.65 : 0.9;
const growth = ((Math.random() - (lowEco ? 0.36 : 0.42)) * 2.2 + energyDrag * 0.7) * diffFactor * stepScale;
n.prevEconomy = n.economy;
n.economy = clamp(n.economy + growth, 16, 94);
const budDrift = lowEco ? 1.4 : ((n.economy > 56 ? 0.55 : -0.4) + (Math.random() - 0.49) * 2.0);
n.budget = clamp((n.budget ?? 50) + budDrift * stepScale, 10, 92);
const armDrift = lowEco ? -0.5 : ((Math.random() - 0.46) * 1.6);
n.army = clamp(n.army + armDrift * stepScale, 14, 88);
n.stability = clamp(n.stability + (Math.random() - 0.44) * 1.9 * stepScale, 18, 94);
}
}
if (n.debtTrap > 0) n.debtTrap = Math.max(0, n.debtTrap - 4);
if (state.regime === 'fasciste' && !IDEOLOGY_INFO[n.ideology].radical) {
if ((n.relWithPlayer ?? 45) > 22) {
n.relWithPlayer = Math.max(22, clamp((n.relWithPlayer ?? 45) - 0.65));
}
if (n.relWithPlayer < 26) {
n.hostileToPlayer = true;
n.allyWithPlayer = false;
}
}
if (!n.vassalOf) {
livingAIs.push(n);
const slot = getNationAISlotIdx(id);
if (aiIntel.level >= 4) {
tier4Queue.push({ n, aiIntel });
} else if (aiIntel.level === 3 && (inWar || (slot + turn) % aiIntel.cadence === 0)) {
tier3Queue.push({ n, aiIntel });
} else if (aiIntel.level === 2 && (inWar || (slot + turn) % aiIntel.cadence === 0)) {
tier2Queue.push({ n, aiIntel });
} else if (aiIntel.level === 1 && (inWar || (slot + turn) % aiIntel.cadence === 0)) {
tier1Queue.push({ n, aiIntel });
}
}
}
if (livingAIs.length < 2) return;
if (state.straitBlockades) {
for (const sid in state.straitBlockades) {
const blk = state.straitBlockades[sid];
const sDef = STRAITS_MAP[sid];
if (!blk || !sDef) continue;
sDef.riparians.forEach(rid => {
const rn = state.nations[rid];
if (rn && rid !== state.playerId && !isNationConquered(rn) && !rn.allyWithPlayer && !rn.vassalOf) {
const rIntel = getNationAIIntelligence(rid, ownedCountMap[rid] || 1);
rn.army = clamp(rn.army + (rIntel.level >= 3 ? 2.5 : 1.5), 18, 98);
if (blk.targetId === rid) {
rn.relWithPlayer = clamp((rn.relWithPlayer ?? 40) - 4);
rn.hostileToPlayer = true;
}
}
});
}
}
for (let i = state.wars.length - 1; i >= 0; i--) {
const w = state.wars[i];
if (!w.isAIvsAI) continue;
const attN = state.nations[w.attacker];
const defN = state.nations[w.defender];
if (!attN || !defN) continue;
const attIntel = getNationAIIntelligence(attN.id, ownedCountMap[attN.id] || 1);
const attExhausted = (attN.stability < (attIntel.level >= 3 ? 36 : 30) || (attN.budget ?? 50) < 22 || attN.army < 24);
const defExhausted = (defN.stability < 32 || (defN.budget ?? 50) < 22 || defN.army < 24);
const stalemateTurns = attIntel.level >= 4 ? 11 : 14;
if ((attExhausted && defExhausted && Math.random() < 0.48) || ((w.turnsActive || 0) >= stalemateTurns && w.progress > 35 && w.progress < 65 && Math.random() < 0.38)) {
const ended = state.wars.splice(i, 1)[0];
aiWarsActive = Math.max(0, aiWarsActive - 1);
recordWarConclusion(ended, 'truce', null, `Paix blanche négociée entre ${attN.name} et ${defN.name}`);
addChronicle(`🕊️ PAIX BLANCHE : Épuisés par le conflit, ${attN.name} et ${defN.name} signent un armistice.`, 'diplomacy');
}
}
if (threat >= 40 && turn % 2 === 0) {
const pNeighbors = new Set(getExpandedNeighbors(state.playerId));
let containmentPacts = 0;
for (let i = 0; i < livingAIs.length && containmentPacts < 4; i++) {
const n = livingAIs[i];
if (n.allyWithPlayer || n.vassalOf === state.playerId) continue;
const nIntel = getNationAIIntelligence(n.id, ownedCountMap[n.id] || 1);
const isMajorOrNear = pNeighbors.has(n.id) || nIntel.level >= 4;
if (!isMajorOrNear) continue;
const reactProb = (threat >= 65 ? 0.34 : 0.14) * (nIntel.level >= 4 ? 1.35 : nIntel.level === 3 ? 1.0 : 0.65);
if (Math.random() < reactProb) {
n.army = clamp(n.army + (nIntel.level >= 4 ? 4 : 2.5), 20, 99);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - (threat >= 65 ? 6 : 3));
if (threat >= 65) n.hostileToPlayer = true;
const partnerId = (COUNTRIES_MAP[n.id]?.neighbors || []).find(nid => {
const pn = state.nations[nid];
return pn && nid !== state.playerId && !isNationConquered(pn) && !pn.allyWithPlayer && !pn.vassalOf && !(n.aiDefensePacts || []).includes(nid);
});
if (partnerId) {
const pn = state.nations[partnerId];
n.aiDefensePacts = n.aiDefensePacts || [];
pn.aiDefensePacts = pn.aiDefensePacts || [];
n.aiDefensePacts.push(partnerId);
pn.aiDefensePacts.push(n.id);
if (!n.aiAllies.includes(partnerId)) n.aiAllies.push(partnerId);
if (!pn.aiAllies.includes(n.id)) pn.aiAllies.push(n.id);
containmentPacts++;
} else if (Array.isArray(state.blocs) && state.blocs.length > 0 && !nationBlocMap[n.id]) {
const rivalBloc = state.blocs.find(b =>
!b.members.includes(state.playerId) &&
(typeof evaluateBlocEligibility !== 'function' || evaluateBlocEligibility(n.id, b).eligible)
);
if (rivalBloc) {
rivalBloc.members.push(n.id);
nationBlocMap[n.id] = rivalBloc;
containmentPacts++;
}
}
}
}
}
const shuffleSlice = (arr, maxN) => {
if (arr.length <= maxN) return arr;
const offset = (turn * 7) % arr.length;
const out = [];
for (let k = 0; k < maxN; k++) out.push(arr[(offset + k) % arr.length]);
return out;
};
const scheduledActors = [
...tier4Queue,
...shuffleSlice(tier3Queue, 12),
...shuffleSlice(tier2Queue, 8),
...shuffleSlice(tier1Queue, 6)
];
let majorEventsThisTurn = 0;
let proxyAidUsedThisTurn = false;
const maxEvents = (turn % 3 === 0 || turn === 2) ? 4 : 3;
const baseWar = state.difficulty === 'hard' ? 0.13 : state.difficulty === 'normal' ? 0.065 : 0.03;
const warChance = Math.min(0.24, baseWar * tensionMod);
for (let a = 0; a < scheduledActors.length && majorEventsThisTurn < maxEvents; a++) {
const { n: actor, aiIntel } = scheduledActors[a];
const lowFinances = actor.economy < 42 || (actor.budget ?? 50) <= 30;
const actorBloc = nationBlocMap[actor.id] || null;
if (aiIntel.allowProxyAid && !proxyAidUsedThisTurn && !lowFinances && (actor.budget ?? 50) >= 52 && Math.random() < 0.22) {
const proxyWar = state.wars.find(w => {
const attN = state.nations[w.attacker];
const defN = state.nations[w.defender];
if (!attN || !defN || w.attacker === actor.id || w.defender === actor.id) return false;
const rivalAttacker = (w.attacker === state.playerId && (actor.hostileToPlayer || threat >= 55))
|| (actorBloc && nationBlocMap[w.attacker] && nationBlocMap[w.attacker].id !== actorBloc.id);
const friendlyDef = w.defender !== state.playerId && !actor.aiAllies.includes(w.attacker) && !isNationConquered(defN);
return rivalAttacker && friendlyDef;
});
if (proxyWar) {
const defN = state.nations[proxyWar.defender];
const attN = state.nations[proxyWar.attacker];
if (defN && attN) {
actor.budget = clamp((actor.budget ?? 55) - 3, 12, 98);
defN.army = clamp(defN.army + 4, 18, 98);
proxyAidUsedThisTurn = true;
majorEventsThisTurn++;
state.mapAnimations.push({ type: 'arms', from: actor.id, to: defN.id, icons: ['✈️', '⚔️'], ttl: 240, maxTtl: 240 });
spawnShockwave(defN.id, '#64D2FF', 65);
const msg = `PRÊT-BAIL STRATÉGIQUE (🧠) : ${formatCountryWithArticle(actor.name)} livre des armements ${formatCountryWithArticle(defN.name, { prep: 'a' })} face ${formatCountryWithArticle(attN.name, { prep: 'a' })} !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
continue;
}
}
}
if (aiIntel.level >= 3 && !actorBloc && Array.isArray(state.blocs) && state.blocs.length > 0 && Math.random() < (aiIntel.level >= 4 ? 0.14 : 0.08)) {
const eligibleBloc = state.blocs.find(b =>
typeof evaluateBlocEligibility === 'function' && evaluateBlocEligibility(actor.id, b).eligible
);
if (eligibleBloc) {
eligibleBloc.members.push(actor.id);
nationBlocMap[actor.id] = eligibleBloc;
majorEventsThisTurn++;
spawnShockwave(actor.id, eligibleBloc.color || '#64D2FF', 62);
addChronicle(`${eligibleBloc.icon || '🛡️'} ADHÉSION : ${formatCountryWithArticle(actor.name)} rejoint officiellement ${eligibleBloc.name}.`, 'diplomacy');
continue;
}
}
const validNeighbors = getExpandedNeighbors(actor.id).filter(nid => {
const target = state.nations[nid];
return target && !isNationConquered(target) && !target.vassalOf && target.id !== state.playerId;
});
if (validNeighbors.length === 0) continue;
const roll = Math.random();
if (aiIntel.allowDiplomaticExpansion && !lowFinances && (actor.budget ?? 50) >= 60 && roll < 0.06) {
const protectorTargetId = validNeighbors.find(nid => {
const tn = state.nations[nid];
return tn && tn.tier === 'petite' && !nationBlocMap[nid] && !(aiWarCountMap[nid] > 0) &&
tn.economy < 44 && tn.army < 36 && !tn.allyWithPlayer && (actor.aiAllies || []).includes(nid);
});
if (protectorTargetId) {
const tn = state.nations[protectorTargetId];
initVassalRelation(tn, actor.id, { loyalty: 74, policy: 'standard' });
actor.budget = clamp((actor.budget ?? 60) - 4, 14, 98);
majorEventsThisTurn++;
markMapDirty();
spawnShockwave(tn.id, '#a855f7', 75);
addChronicle(`👑 SPHÈRE D’INFLUENCE : ${formatCountryWithArticle(tn.name)} se place sous le protectorat diplomatique ${formatCountryWithArticle(actor.name, { prep: 'de' })}.`, 'diplomacy');
continue;
}
}
const actorIsNuke = typeof hasNationNuclearDeterrence === 'function' && hasNationNuclearDeterrence(actor.id);
const tierWarProb = warChance * (aiIntel.level >= 4 ? 1.15 : aiIntel.level === 3 ? 0.88 : aiIntel.level === 2 ? 0.52 : 0.12) * (actorIsNuke ? 0.65 : 1.0);
if (aiIntel.allowOffensiveWar && !lowFinances && aiWarsActive < 6 && roll < tierWarProb) {
const maxScan = aiIntel.maxTargetScan;
const sampleTargets = validNeighbors.length <= maxScan ? validNeighbors : validNeighbors.slice(0, maxScan);
let bestTargetId = null;
let bestEval = null;
for (let t = 0; t < sampleTargets.length; t++) {
const tid = sampleTargets[t];
const ev = evaluateAIWarOpportunity(actor.id, tid, {
aiIntel,
attWarsCount: aiWarCountMap[actor.id] || 0,
attBloc: actorBloc,
underAttackSet: aiUnderAttackSet
});
if (ev.shouldAttack && (!bestEval || ev.ratio > bestEval.ratio)) {
bestTargetId = tid;
bestEval = ev;
}
}
if (bestTargetId && bestEval) {
const target = state.nations[bestTargetId];
aiWarsActive++;
aiWarCountMap[actor.id] = (aiWarCountMap[actor.id] || 0) + 1;
aiWarCountMap[bestTargetId] = (aiWarCountMap[bestTargetId] || 0) + 1;
aiUnderAttackSet.add(actor.id);
aiUnderAttackSet.add(bestTargetId);
majorEventsThisTurn++;
if (Array.isArray(actor.aiTradePacts)) actor.aiTradePacts = actor.aiTradePacts.filter(x => x !== bestTargetId);
if (target && Array.isArray(target.aiTradePacts)) target.aiTradePacts = target.aiTradePacts.filter(x => x !== actor.id);
if (!pushWarSafe({
id: `war_${turn}_${actor.id}_${bestTargetId}`,
attacker: actor.id,
defender: bestTargetId,
progress: 32,
playerDeployment: 0,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
startedTurn: turn,
turnsActive: 0,
isAIvsAI: true
})) continue;
adjustDefconTension(2);
spawnShockwave(bestTargetId, '#f97316', 85);
const underAttackNeighbor = state.wars.some(w => w.defender === bestTargetId && w.attacker !== actor.id);
const flash = underAttackNeighbor
? `SECOND FRONT : ${formatCountryWithArticle(actor.name)} profite de la guerre pour attaquer ${formatCountryWithArticle(target.name, { capitalize: false })} (${bestEval.reach.mode}) !`
: `CONFLIT MONDIAL : ${formatCountryWithArticle(actor.name)} lance une offensive ${bestEval.reach.mode} sur ${formatCountryWithArticle(target.name, { capitalize: false })} !`;
setTicker(flash);
addChronicle(flash, 'war');
SFX.war();
triggerAllySolidarityOnWar(actor.id, bestTargetId, false);
continue;
}
}
if (roll < (aiIntel.level <= 1 ? 0.24 : 0.36)) {
const partnerId = validNeighbors[Math.floor(Math.random() * validNeighbors.length)];
const partner = state.nations[partnerId];
if (!partner) continue;
const atWarPair = state.wars.some(w => (w.attacker === actor.id && w.defender === partnerId) || (w.attacker === partnerId && w.defender === actor.id));
if (atWarPair) continue;
const preferTrade = lowFinances || aiIntel.level <= 1 || Math.random() < 0.48;
if (preferTrade) {
actor.economy = clamp(actor.economy + (aiIntel.level >= 3 ? 2.3 : 1.6));
actor.budget = clamp((actor.budget ?? 50) + (aiIntel.level >= 3 ? 2.1 : 1.5));
partner.economy = clamp(partner.economy + 1.8);
actor.aiTradePacts = actor.aiTradePacts || [];
partner.aiTradePacts = partner.aiTradePacts || [];
const bothHealthyForRoute = (actor.economy >= 42 && partner.economy >= 42 && (actor.stability ?? 50) >= 36 && (partner.stability ?? 50) >= 36);
if (bothHealthyForRoute && !actor.aiTradePacts.includes(partnerId) && actor.aiTradePacts.length < 2 && partner.aiTradePacts.length < 2 && countActiveAiTradePairs() < 22) {
actor.aiTradePacts.push(partnerId);
partner.aiTradePacts.push(actor.id);
majorEventsThisTurn++;
state.mapAnimations.push({ type: 'trade', from: actor.id, to: partnerId, icons: ['💶', '📦'], ttl: 240, maxTtl: 240 });
}
} else if (actor.aiAllies.includes(partnerId) && !(actor.aiDefensePacts || []).includes(partnerId) && Math.random() < 0.42) {
actor.aiDefensePacts = actor.aiDefensePacts || [];
partner.aiDefensePacts = partner.aiDefensePacts || [];
actor.aiDefensePacts.push(partnerId);
partner.aiDefensePacts.push(actor.id);
majorEventsThisTurn++;
state.mapAnimations.push({ type: 'alliance', from: actor.id, to: partnerId, icons: ['🛡️', '📜'], ttl: 240, maxTtl: 240 });
spawnShockwave(actor.id, '#64D2FF', 60);
const flash = `PACTE DE DÉFENSE MUTUELLE (🛡️) : ${formatCountryWithArticle(actor.name)} et ${formatCountryWithArticle(partner.name, { capitalize: false })} scellent une garantie militaire automatique !`;
setTicker(flash);
addChronicle(flash, 'diplomacy');
} else if (!actor.aiAllies.includes(partnerId) && actor.aiAllies.length < (aiIntel.level >= 4 ? 6 : 4) && Math.random() < 0.42) {
actor.aiAllies.push(partnerId);
partner.aiAllies.push(actor.id);
majorEventsThisTurn++;
state.mapAnimations.push({ type: 'alliance', from: actor.id, to: partnerId, icons: ['🕊️', '📜'], ttl: 240, maxTtl: 240 });
spawnShockwave(actor.id, '#38bdf8', 55);
addChronicle(`DIPLOMATIE : ${formatCountryWithArticle(actor.name)} et ${formatCountryWithArticle(partner.name, { capitalize: false })} scellent un pacte d’alliance stratégique.`, 'diplomacy');
}
} else if (turn % 3 === 0 && aiIntel.level >= 2 && actor.stability < 48 && !IDEOLOGY_INFO[actor.ideology].radical && Math.random() < 0.08) {
const radicals = ['fasciste', 'communiste', 'anarchiste', 'monarchie'];
const prevIdeology = actor.ideology;
const nextId = radicals[Math.floor(Math.random() * radicals.length)];
const oldAiName = actor.name;
actor.ideology = nextId;
syncNationIdeologicalName(actor.id, nextId);
if (actor.name !== oldAiName) addChronicle(`🏛️ RÉGIME : ${formatCountryWithArticle(oldAiName)} devient « ${actor.name} » (${IDEOLOGY_INFO[nextId].label}).`, 'ideology');
if (nextId === 'fasciste') actor.army = clamp(actor.army + 8);
else if (nextId === 'monarchie') actor.stability = clamp(actor.stability + 8);
majorEventsThisTurn++;
spawnShockwave(actor.id, IDEOLOGY_INFO[nextId].color, 95);
triggerIdeologicalShockwave(actor.id, prevIdeology, nextId, false);
}
}
if ((turn % 3 === 0) || (threat >= 65 && turn % 2 === 0)) {
checkPlayerCoalitionReaction();
}
}
function checkPlayerCoalitionReaction() {
const owned = getOwnedCount(state.playerId);
const ranking = getSortedRanking();
const playerRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const playerDefensiveWars = state.wars.filter(w => !w.isAIvsAI && w.defender === state.playerId).length;
const threat = state.threatLevel || 0;
if (playerDefensiveWars >= (threat >= 60 ? 3 : 2)) return;
let threatProb = 0;
if (state.difficulty === 'easy') {
threatProb = (owned >= 6 || threat >= 58) ? 0.20 : 0.03;
} else if (state.difficulty === 'normal') {
threatProb = (owned >= 4 || threat >= 40 || (playerRank === 1 && threat >= 22)) ? 0.34 : (state.stats.arm < 38 ? 0.20 : 0.06);
} else {
threatProb = (owned >= 3 || threat >= 30 || (playerRank <= 2 && threat >= 15)) ? 0.50 : 0.20;
}
if (threat >= 70) threatProb += 0.24;
if (state.regime === 'fasciste') threatProb += 0.08;
if (state.defcon <= 2) threatProb += 0.08;
if (state.turn >= 4 && Math.random() < threatProb) {
const allCandidates = Object.values(state.nations).filter(n =>
n.id !== state.playerId && !isNationConquered(n) && !n.vassalOf && !n.allyWithPlayer && !isAtWarWithPlayer(n.id) && !(n.demilitarizedTurns > 0) && n.army > 44
);
if (allCandidates.length === 0) return;
const isContainmentCoalition = threat >= 65;
const coalitionPool = isContainmentCoalition
? allCandidates.filter(n => n.hostileToPlayer || (n.relWithPlayer ?? 50) <= 38 || n.tier === 'superpuissance' || n.tier === 'grande')
: [];
const coalitionBonus = isContainmentCoalition
? coalitionPool.slice(0, 3).reduce((acc, cn) => acc + getMilitaryWeight(cn.id) * 0.55, 0)
: 0;
const viable = allCandidates
.map(n => ({ n, ev: evaluateAIWarOpportunity(n.id, state.playerId, { isCoalition: isContainmentCoalition, coalitionPowerBonus: coalitionBonus }) }))
.filter(item => item.ev.shouldAttack)
.sort((a, b) => ((b.n.hostileToPlayer ? 0.35 : 0) + b.ev.ratio) - ((a.n.hostileToPlayer ? 0.35 : 0) + a.ev.ratio));
if (viable.length > 0) {
const picked = viable[0];
const attacker = picked.n;
const reach = picked.ev.reach;
attacker.hostileToPlayer = true;
const newWar = {
id: `pwar_${state.turn}_${attacker.id}`,
attacker: attacker.id,
defender: state.playerId,
progress: 40,
playerDeployment: 45,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
posture: 'balanced',
startedTurn: state.turn,
turnsActive: 0,
isAIvsAI: false,
needsDeploymentChoice: true
};
state.wars.push(newWar);
adjustDefconTension(7);
SFX.war();
spawnShockwave(state.playerId, '#ef4444', 110);
if (isContainmentCoalition) {
const coPartner = viable.slice(1).find(v => v.n.id !== attacker.id && !isAtWarWithPlayer(v.n.id));
if (coPartner && playerDefensiveWars === 0) {
coPartner.n.hostileToPlayer = true;
state.wars.push({
id: `pwar_${state.turn}_${coPartner.n.id}`,
attacker: coPartner.n.id,
defender: state.playerId,
progress: 38,
playerDeployment: 35,
supply: 86,
supplyBlocked: false,
airliftCooldown: 0,
posture: 'balanced',
startedTurn: state.turn,
turnsActive: 0,
isAIvsAI: false,
needsDeploymentChoice: false
});
spawnShockwave(coPartner.n.id, '#FF453A', 95);
}
const coalMsg = `COALITION D’ENDIGUEMENT : Face à votre expansion agressive, ${formatCountryWithArticle(attacker.name, { capitalize: false })}${coPartner ? ` et ${formatCountryWithArticle(coPartner.n.name, { capitalize: false })}` : ''} déclenchent une offensive coordonnée (${reach.mode}) !`;
setTicker(coalMsg);
addChronicle(coalMsg, 'war');
publishNewsArticle(
'COALITION D’ENDIGUEMENT',
`Front international contre l’hégémonie ${formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' })}`,
`Alarmées par le niveau de menace mondiale (${Math.round(threat)}/100), plusieurs puissances menées par ${formatCountryWithArticle(attacker.name, { capitalize: false })} déclenchent une intervention militaire coordonnée pour contenir votre expansion.`,
true
);
} else {
const msg = `ALERTE CRITIQUE : ${formatCountryWithArticle(attacker.name)} lance une offensive ${reach.mode} contre ${formatCountryWithArticle(state.nations[state.playerId].name, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'war');
}
triggerAllySolidarityOnWar(attacker.id, state.playerId, true);
openDeploymentModal(newWar, true);
} else {
const distantHostiles = allCandidates.filter(n => n.hostileToPlayer || n.tier === 'superpuissance');
if (distantHostiles.length > 0 && Math.random() < 0.45) {
const rival = distantHostiles[Math.floor(Math.random() * distantHostiles.length)];
const shieldMit = state.completedProjects.includes('shield') ? 0.5 : 1.0;
state.stats.pib = clamp(state.stats.pib - Math.round(3 * shieldMit));
state.stats.arm = clamp(state.stats.arm - Math.round(2 * shieldMit));
const straitHit = STRAITS_DEF.find(s => s.riparians.includes(rival.id));
if (straitHit && state.wars.some(w => !w.isAIvsAI)) {
state.playerBlockadedTurns = Math.max(state.playerBlockadedTurns || 0, 2);
}
state.mapAnimations.push({ type: 'war', from: rival.id, to: state.playerId, icons: straitHit ? ['⚓', '🚫'] : ['🚀', '💻'], ttl: 240, maxTtl: 240 });
spawnShockwave(state.playerId, '#f97316', 85);
SFX.bad();
const msg = straitHit
? `BLOCUS MARITIME SUBI : ${formatCountryWithArticle(rival.name)} perturbe nos convois via le ${straitHit.name} !`
: `GUERRE HYBRIDE À DISTANCE : ${formatCountryWithArticle(rival.name)} mène une cyberattaque et un harcèlement maritime contre nos intérêts !`;
setTicker(msg);
addChronicle(msg, 'war');
}
}
}
}
function maybeTriggerProactiveDiploOffer() {
if (state.pendingDiploOffer || !state.started || state.ended) return;
const livingAIs = Object.values(state.nations).filter(n =>
n.id !== state.playerId && !isNationConquered(n) && !n.vassalOf
);
if (livingAIs.length === 0) return;
const candidates = [];
const losingEnemyWar = state.wars.find(w => {
if (w.isAIvsAI) return false;
const enemyId = w.attacker === state.playerId ? w.defender : w.attacker;
const enemyN = state.nations[enemyId];
if (!enemyN || isNationConquered(enemyN)) return false;
const aiLosingFront = w.attacker === state.playerId ? (w.progress >= 72) : (w.progress <= 25);
return aiLosingFront || enemyN.army < 20;
});
if (losingEnemyWar) {
const enemyId = losingEnemyWar.attacker === state.playerId ? losingEnemyWar.defender : losingEnemyWar.attacker;
const enemyN = state.nations[enemyId];
candidates.push({
type: 'peace_offer',
fromId: enemyN.id,
warId: losingEnemyWar.id,
title: `Offre de Paix de ${enemyN.name}`,
desc: `En difficulté sur le front (Armée ${Math.round(enemyN.army)} %), ${enemyN.name} sollicite un traité de paix immédiat avec réparations de guerre (+10 % Budget) et démilitarisation temporaire.`,
isUltimatum: false
});
}
const allyWar = state.wars.find(w => {
if (!w.isAIvsAI) return false;
const a = state.nations[w.attacker];
const d = state.nations[w.defender];
if (!a || !d || isNationConquered(a) || isNationConquered(d)) return false;
return Boolean(a.allyWithPlayer || d.allyWithPlayer);
});
if (allyWar) {
const a = state.nations[allyWar.attacker];
const d = state.nations[allyWar.defender];
const ally = (a && a.allyWithPlayer) ? a : d;
const foe = ally.id === allyWar.attacker ? d : a;
if (ally && foe && !isNationConquered(ally) && !isNationConquered(foe)) {
candidates.push({
type: 'ally_aid',
fromId: ally.id,
foeId: foe.id,
warId: allyWar.id,
title: `Demande d’aide militaire de ${ally.name}`,
desc: `Votre allié ${ally.name} (en conflit contre ${foe.name}) sollicite un soutien financier et logistique d’urgence pour tenir le front.`,
isUltimatum: false
});
}
}
const playerEnemySet = new Set();
for (let wi = 0; wi < state.wars.length; wi++) {
const w = state.wars[wi];
if (!w.isAIvsAI) playerEnemySet.add(w.attacker === state.playerId ? w.defender : w.attacker);
}
const coBelligerentSet = new Set();
if (playerEnemySet.size > 0) {
for (let wi = 0; wi < state.wars.length; wi++) {
const w = state.wars[wi];
if (playerEnemySet.has(w.defender)) coBelligerentSet.add(w.attacker);
if (playerEnemySet.has(w.attacker)) coBelligerentSet.add(w.defender);
}
}
const friendlyPool = livingAIs.filter(n => {
if (n.allyWithPlayer && n.defensePactWithPlayer) return false;
if (playerEnemySet.has(n.id) || n.hostileToPlayer) return false;
return (n.relWithPlayer ?? 50) >= 68 || coBelligerentSet.has(n.id);
});
if (friendlyPool.length > 0) {
const partner = friendlyPool[Math.floor(Math.random() * friendlyPool.length)];
candidates.push({
type: 'alliance',
fromId: partner.id,
title: partner.allyWithPlayer
? `Pacte de Défense proposé par ${partner.name}`
: `Offre d’Alliance Stratégique de ${partner.name}`,
desc: partner.allyWithPlayer
? `${partner.name} souhaite élever votre alliance au rang de Pacte de Défense Mutuelle (🛡️) face aux incertitudes mondiales.`
: `La chancellerie de ${partner.name} propose un traité d’alliance formelle et un partenariat stratégique avec ${getPlayerDisplayName()}.`,
isUltimatum: false
});
}
const aiWars = state.wars.filter(w => {
if (!w || !w.isAIvsAI) return false;
const a = state.nations[w.attacker];
const d = state.nations[w.defender];
return Boolean(a && d && !isNationConquered(a) && !isNationConquered(d));
});
if (aiWars.length > 0) {
const mw = aiWars[Math.floor(Math.random() * aiWars.length)];
const attN = state.nations[mw.attacker];
const defN = state.nations[mw.defender];
candidates.push({
type: 'mediation',
fromId: defN.id,
otherId: attN.id,
warId: mw.id,
title: `Médiation Internationale : ${attN.name} – ${defN.name}`,
desc: `Les chancelleries sollicitent l’arbitrage de ${getPlayerDisplayName()} pour négocier une trêve entre ${attN.name} et ${defN.name} et apaiser l’horloge DEFCON.`,
isUltimatum: false
});
}
const playerScore = getPowerScore(state.playerId);
const hostilePool = livingAIs.filter(n =>
!n.allyWithPlayer && !isAtWarWithPlayer(n.id) && !(n.demilitarizedTurns > 0) &&
(n.hostileToPlayer || (n.relWithPlayer ?? 50) <= 36) &&
getPowerScore(n.id) >= playerScore - 4
);
if (hostilePool.length > 0) {
const bully = hostilePool[Math.floor(Math.random() * hostilePool.length)];
candidates.push({
type: 'ultimatum',
fromId: bully.id,
title: `Ultimatum stratégique de ${bully.name}`,
desc: `${bully.name} exige des concessions commerciales et frontalières immédiates, menaçant de représailles sévères en cas de refus.`,
isUltimatum: true
});
}
if (candidates.length === 0) {
state.diploOfferCooldown = 2;
return;
}
const picked = candidates[Math.floor(Math.random() * candidates.length)];
state.pendingDiploOffer = picked;
state.diploOfferCooldown = 4 + Math.floor(Math.random() * 3); // 4..6 turns
const fromNation = state.nations[picked.fromId];
SFX.diplomacy();
spawnShockwave(picked.fromId, picked.isUltimatum ? '#FF453A' : '#64D2FF', 90);
setTicker(`DÉPÊCHE BILATÉRALE : ${picked.title} (${fromNation ? fromNation.capital : 'Diplomatie'}).`);
}
function resolveProactiveDiploOffer(choiceKey) {
const offer = state.pendingDiploOffer;
if (!offer) return;
const fromN = state.nations[offer.fromId];
state.pendingDiploOffer = null;
state.diploOfferCooldown = 4 + Math.floor(Math.random() * 3);
if (!fromN || isNationConquered(fromN)) {
updateAllHUD();
return;
}
if (offer.type === 'peace_offer') {
const wIdx = state.wars.findIndex(x => x.id === offer.warId);
if (choiceKey === 'accept_reparations' && wIdx >= 0) {
const endedW = state.wars.splice(wIdx, 1)[0];
state.stats.bud = clamp(state.stats.bud + 10);
state.softPower = clamp(state.softPower + 4);
fromN.demilitarizedTurns = 12;
fromN.hostileToPlayer = false;
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) + 12);
adjustDefconTension(-6);
recordWarConclusion(endedW, 'truce', state.playerId, `Paix avec réparations acceptée par ${fromN.name}`);
SFX.victory();
state.mapAnimations.push({ type: 'alliance', from: fromN.id, to: state.playerId, icons: ['🕊️', '💶'], ttl: 260, maxTtl: 260 });
spawnShockwave(fromN.id, '#30D158', 110);
const pArtCap = formatCountryWithArticle(getPlayerDisplayName());
const pArtLow = formatCountryWithArticle(getPlayerDisplayName(), { capitalize: false });
const pArtDe = formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' });
const fArtCap = formatCountryWithArticle(fromN.name);
const fArtLow = formatCountryWithArticle(fromN.name, { capitalize: false });
const fArtDe = formatCountryWithArticle(fromN.name, { prep: 'de' });
const fArtA = formatCountryWithArticle(fromN.name, { prep: 'a' });
const msg = `TRAITÉ DE PAIX : ${fArtCap} capitule diplomatiquement (+10 % Budget, démilitarisé 12 mois).`;
setTicker(msg);
addChronicle(msg, 'good');
publishNewsArticle('TRAITÉ DE PAIX', `${fArtCap} signe la paix avec ${pArtLow}`, `Acculé militairement, ${fArtLow} accepte de verser des réparations de guerre et de démilitariser ses frontières.`, false);
} else if (choiceKey === 'white_peace' && wIdx >= 0) {
const endedW = state.wars.splice(wIdx, 1)[0];
state.softPower = clamp(state.softPower + 6);
fromN.hostileToPlayer = false;
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) + 18);
adjustDefconTension(-8);
recordWarConclusion(endedW, 'truce', null, `Paix blanche magnanime avec ${formatCountryWithArticle(fromN.name, { capitalize: false })}`);
SFX.diplomacy();
spawnShockwave(fromN.id, '#64D2FF', 95);
const msg = `PAIX BLANCHE MAGNANIME : ${formatCountryWithArticle(getPlayerDisplayName())} accorde une trêve honorable ${formatCountryWithArticle(fromN.name, { prep: 'a' })} (+Rayonnement).`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
} else {
SFX.war();
setTicker(`OFFENSIVE MAINTENUE : Vous rejetez l’offre de paix ${formatCountryWithArticle(fromN.name, { prep: 'de' })} pour poursuivre jusqu’à la victoire totale.`);
}
} else if (offer.type === 'alliance') {
const pArtCap = formatCountryWithArticle(getPlayerDisplayName());
const pArtLow = formatCountryWithArticle(getPlayerDisplayName(), { capitalize: false });
const fArtCap = formatCountryWithArticle(fromN.name);
const fArtLow = formatCountryWithArticle(fromN.name, { capitalize: false });
const fArtDe = formatCountryWithArticle(fromN.name, { prep: 'de' });
if (choiceKey === 'accept') {
fromN.allyWithPlayer = true;
fromN.defensePactWithPlayer = true;
fromN.hostileToPlayer = false;
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 55) + 14);
state.softPower = clamp(state.softPower + 2);
state.trophies.alliancesFormed++;
SFX.victory();
state.mapAnimations.push({ type: 'alliance', from: fromN.id, to: state.playerId, icons: ['🛡️', '🤝'], ttl: 260, maxTtl: 260 });
spawnShockwave(fromN.id, '#30D158', 105);
const msg = `ALLIANCE SCELLÉE : ${pArtCap} ratifie un Pacte de Défense avec ${fArtLow} !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('DIPLOMATIE BILATÉRALE', `${pArtCap} et ${fArtLow} scellent un pacte stratégique`, `Répondant favorablement à l’initiative de ${fromN.capital}, ${pArtLow} renforce son réseau d’alliances avec un traité de défense mutuelle.`, false);
} else if (choiceKey === 'trade') {
fromN.tradeWithPlayer = true;
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 55) + 6);
state.stats.pib = clamp(state.stats.pib + 2);
SFX.trade();
state.mapAnimations.push({ type: 'trade', from: fromN.id, to: state.playerId, icons: ['💶', '📦'], ttl: 240, maxTtl: 240 });
const msg = `ACCORD COMMERCIAL : ${pArtCap} préfère un partenariat économique avec ${fArtLow}.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('COMMERCE MONDIAL', `Partenariat commercial privilégié entre ${pArtLow} et ${fArtLow}`, `Sans aller jusqu’à l’alliance militaire, les deux capitales ont signé un corridor économique bilatéral.`, false);
} else {
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 55) - 9);
SFX.click();
const msg = `OFFRE DÉCLINÉE : ${fArtCap} accueille froidement notre refus d’alliance.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('DIPLOMATIE', `${pArtCap} décline l’offre d’alliance ${fArtDe}`, `Privilégiant sa liberté d’action, ${pArtLow} a repoussé la proposition stratégique venue de ${fromN.capital}.`, false);
}
} else if (offer.type === 'ally_aid') {
const pArtCap = formatCountryWithArticle(getPlayerDisplayName());
const fArtCap = formatCountryWithArticle(fromN.name);
const fArtLow = formatCountryWithArticle(fromN.name, { capitalize: false });
const fArtDe = formatCountryWithArticle(fromN.name, { prep: 'de' });
const fArtA = formatCountryWithArticle(fromN.name, { prep: 'a' });
if (choiceKey === 'full_aid') {
if (state.stats.bud < 5) {
SFX.bad();
setTicker('AIDE ALLIÉE : Budget insuffisant (-5 % requis).');
state.pendingDiploOffer = offer;
return;
}
state.stats.bud = clamp(state.stats.bud - 5);
fromN.army = clamp(fromN.army + 12, 18, 98);
fromN.economy = clamp(fromN.economy + 5, 16, 98);
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 60) + 14);
state.softPower = clamp(state.softPower + 3);
const w = state.wars.find(x => x.id === offer.warId);
if (w) {
w.supply = clamp((w.supply ?? 80) + 20);
w.progress = w.attacker === fromN.id ? Math.min(96, w.progress + 12) : Math.max(4, w.progress - 12);
}
SFX.good();
state.mapAnimations.push({ type: 'arms', from: state.playerId, to: fromN.id, icons: ['✈️', '💶', '⚔️'], ttl: 260, maxTtl: 260 });
spawnShockwave(fromN.id, '#64D2FF', 100);
const msg = `SOUTIEN ALLIÉ MASSIF : ${fArtCap} reçoit notre pont logistique et financier (+Rayonnement) !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('SOLIDARITÉ ALLIÉE', `${pArtCap} dépêche un soutien massif ${fArtA}`, `Un important paquet d’aide financière et militaire a été acheminé vers ${fromN.capital}, consolidant la crédibilité internationale de l’alliance.`, false);
} else if (choiceKey === 'light_aid') {
state.stats.bud = clamp(state.stats.bud - 2);
fromN.army = clamp(fromN.army + 5, 18, 98);
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 60) + 5);
state.softPower = clamp(state.softPower + 1);
SFX.trade();
state.mapAnimations.push({ type: 'arms', from: state.playerId, to: fromN.id, icons: ['📦', '⚔️'], ttl: 230, maxTtl: 230 });
const msg = `AIDE LOGISTIQUE : Livraison d’équipements défensifs envoyée ${fArtA}.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('DIPLOMATIE', `${pArtCap} fournit une aide mesurée ${fArtA}`, `Un envoi de matériel défensif soutient ${fArtLow} sans déséquilibrer les finances publiques.`, false);
} else {
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 60) - 18);
state.softPower = clamp(state.softPower - 2);
if (fromN.relWithPlayer < 40) fromN.allyWithPlayer = false;
SFX.bad();
const msg = `REFUS D’ASSISTANCE : Les relations se glacent avec ${fArtLow}.`;
setTicker(msg);
addChronicle(msg, 'danger');
publishNewsArticle('CRISE D’ALLIANCE', `${pArtCap} rejette l’appel à l’aide ${fArtDe}`, `Le refus de soutenir un partenaire en guerre jette un froid durable entre les deux capitales.`, false);
}
} else if (offer.type === 'ultimatum') {
const pArtCap = formatCountryWithArticle(getPlayerDisplayName());
const pArtLow = formatCountryWithArticle(getPlayerDisplayName(), { capitalize: false });
const fArtCap = formatCountryWithArticle(fromN.name);
const fArtLow = formatCountryWithArticle(fromN.name, { capitalize: false });
const fArtDe = formatCountryWithArticle(fromN.name, { prep: 'de' });
const fArtA = formatCountryWithArticle(fromN.name, { prep: 'a' });
if (choiceKey === 'concede') {
state.stats.bud = clamp(state.stats.bud - 5);
state.stats.pop = clamp(state.stats.pop - 4);
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) + 14);
fromN.hostileToPlayer = false;
adjustDefconTension(-3);
SFX.bad();
state.mapAnimations.push({ type: 'trade', from: state.playerId, to: fromN.id, icons: ['💶', '📜'], ttl: 220, maxTtl: 220 });
const msg = `CONCESSIONS : L’ultimatum ${fArtDe} est désamorcé au prix de concessions coûteuses.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('CRISE BILATÉRALE', `${pArtCap} cède à l’ultimatum ${fArtDe}`, `Pour éviter une escalade armée, le gouvernement a accepté des concessions commerciales qui irritent l’opinion nationale.`, false);
} else if (choiceKey === 'negotiate') {
state.stats.bud = clamp(state.stats.bud - 2);
const ok = Math.random() < (0.50 + (state.softPower - 45) * 0.006);
if (ok) {
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) + 6);
state.softPower = clamp(state.softPower + 3);
SFX.good();
spawnShockwave(fromN.id, '#30D158', 95);
const msg = `FERMETÉ DIPLOMATIQUE : ${fArtCap} recule face à votre contre-proposition ferme !`;
setTicker(msg);
addChronicle(msg, 'good');
publishNewsArticle('DIPLOMATIE', `${pArtCap} tient tête à l’ultimatum ${fArtDe}`, `Une négociation musclée a permis de préserver les intérêts vitaux de la nation tout en évitant le conflit.`, false);
} else {
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) - 10);
fromN.hostileToPlayer = true;
adjustDefconTension(4);
SFX.bad();
const msg = `IMPASSE DIPLOMATIQUE : ${fArtCap} rejette la médiation et durcit le ton !`;
setTicker(msg);
addChronicle(msg, 'danger');
publishNewsArticle('TENSION INTERNATIONALE', `Échec des pourparlers entre ${pArtLow} et ${fArtLow}`, `Les deux puissances campent sur leurs positions alors que la tension monte d’un cran.`, false);
}
} else {
state.stats.pop = clamp(state.stats.pop + 4);
state.softPower = clamp(state.softPower + 2);
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 30) - 18);
fromN.hostileToPlayer = true;
adjustDefconTension(5);
const reach = canLaunchLandInvasion(fromN.id, state.playerId);
if (reach.allowed && !isAtWarWithPlayer(fromN.id) && Math.random() < 0.45) {
const newWar = {
id: `pwar_${state.turn}_${fromN.id}`,
attacker: fromN.id,
defender: state.playerId,
progress: 36,
playerDeployment: 45,
supply: 88,
supplyBlocked: false,
airliftCooldown: 0,
posture: 'balanced',
isAIvsAI: false,
needsDeploymentChoice: true
};
state.wars.push(newWar);
SFX.war();
spawnShockwave(state.playerId, '#FF453A', 120);
const msg = `ESCALADE IMMÉDIATE : Suite à votre rejet catégorique, ${fArtLow} déclare la guerre !`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle('GUERRE OUVERTE', `${fArtCap} attaque ${pArtLow} après le rejet de l’ultimatum`, `La rupture diplomatique a dégénéré en offensive ${reach.mode}. L’état-major mobilise immédiatement la défense.`, true);
triggerAllySolidarityOnWar(fromN.id, state.playerId, true);
openDeploymentModal(newWar, true);
} else {
SFX.war();
state.mapAnimations.push({ type: 'war', from: fromN.id, to: state.playerId, icons: ['🚫', '⚡'], ttl: 240, maxTtl: 240 });
spawnShockwave(fromN.id, '#FF9F0A', 95);
const msg = `REJET CATÉGORIQUE : L’opinion salue votre fermeté face ${fArtA} (tensions en hausse).`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle('ÉPREUVE DE FORCE', `${pArtCap} rejette catégoriquement l’ultimatum ${fArtDe}`, `Malgré les menaces de ${fromN.capital}, le gouvernement refuse toute concession sous la contrainte.`, false);
}
}
} else if (offer.type === 'mediation') {
const otherN = state.nations[offer.otherId];
const pArtCap = formatCountryWithArticle(getPlayerDisplayName());
const pArtDe = formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' });
const fArtLow = formatCountryWithArticle(fromN.name, { capitalize: false });
const oArtLow = otherN ? formatCountryWithArticle(otherN.name, { capitalize: false }) : 'les belligérants';
if (choiceKey === 'broker') {
if (state.stats.bud < 6) {
SFX.bad();
setTicker('MÉDIATION : Budget insuffisant (-6 % requis pour garantir la trêve).');
state.pendingDiploOffer = offer;
return;
}
state.stats.bud = clamp(state.stats.bud - 6);
state.softPower = clamp(state.softPower + 6);
adjustDefconTension(-10);
const wIdx = state.wars.findIndex(x => x.id === offer.warId);
if (wIdx >= 0) {
const endedW = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(endedW, 'mediation', null, `Trêve imposée par médiation (${getPlayerDisplayName()})`);
}
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 50) + 12);
if (otherN) otherN.relWithPlayer = clamp((otherN.relWithPlayer ?? 50) + 10);
SFX.victory();
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: fromN.id, icons: ['🕊️', '📜'], ttl: 260, maxTtl: 260 });
if (otherN) state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: otherN.id, icons: ['🕊️', '📜'], ttl: 260, maxTtl: 260 });
spawnShockwave(fromN.id, '#30D158', 115);
const msg = `MÉDIATION RÉUSSIE : ${pArtCap} impose une trêve entre ${oArtLow} et ${fArtLow} !`;
setTicker(msg);
addChronicle(msg, 'good');
publishNewsArticle('PAIX MONDIALE', `Sommet de paix : ${pArtCap} obtient la trêve entre ${oArtLow} et ${fArtLow}`, `Un succès diplomatique retentissant qui fait reculer l’horloge DEFCON et hisse le rayonnement culturel ${pArtDe}.`, true);
} else if (choiceKey === 'humanitarian') {
state.stats.bud = clamp(state.stats.bud - 2);
state.softPower = clamp(state.softPower + 2);
adjustDefconTension(-4);
fromN.relWithPlayer = clamp((fromN.relWithPlayer ?? 50) + 5);
SFX.diplomacy();
state.mapAnimations.push({ type: 'trade', from: state.playerId, to: fromN.id, icons: ['🕊️', '📦'], ttl: 230, maxTtl: 230 });
const msg = `CORRIDOR HUMANITAIRE : Votre initiative apaise les tensions autour ${formatCountryWithArticle(fromN.name, { prep: 'de' })}.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
publishNewsArticle('ACTION HUMANITAIRE', `${pArtCap} ouvre un corridor humanitaire vers ${fArtLow}`, `Les convois de secours salués par la communauté internationale atténuent la crise régionale.`, false);
} else {
SFX.click();
addChronicle(`Médiation déclinée dans le conflit entre ${oArtLow} et ${fArtLow} : neutralité stricte maintenue.`, 'info');
setTicker('DIPLOMATIE : Neutralité maintenue face au conflit régional.');
}
}
updateAllHUD();
}
