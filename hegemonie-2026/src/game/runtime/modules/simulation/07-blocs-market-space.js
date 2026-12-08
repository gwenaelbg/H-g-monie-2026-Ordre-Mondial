// Module : 05-blocs-market-space.js
// Domaine : Blocs militaires, Article 5, marché mondial des matières premières & Course à l Espace

const INITIAL_BLOCS_DEF = [
{
id: 'otan',
name: 'OTAN',
icon: '🛡️',
color: '#2563EB',
leaderId: 'US',
desc: 'Alliance atlantique de défense collective et de dissuasion mutuelle.',
members: ['US','UK','FR','DE','IT','ES','PL','CA','NL','BE','PT','NO','DK','SE','FI','GR','TR','RO','CZ','HU','BG','HR','SK','SI','LT','LV','EE','IS','LU','AL','ME','MK']
},
{
id: 'brics',
name: 'BRICS+',
icon: '🌐',
color: '#DC2626',
leaderId: 'CN',
desc: 'Coalition économique et stratégique des grandes puissances émergentes.',
members: ['CN','RU','BR','IN','ZA','EG','ET','IR','AE','SA','ID']
},
{
id: 'indo_pacific',
name: 'Axe Indo-Pacifique',
icon: '⚓',
color: '#0891B2',
leaderId: 'JP',
desc: 'Pacte de sécurité maritime, semi-conducteurs et liberté de navigation.',
members: ['JP','KR','AU','NZ','TW','PH','SG']
},
{
id: 'african_pact',
name: 'Pacte Africain',
icon: '🦁',
color: '#16A34A',
leaderId: 'NG',
desc: 'Coalition continentale de stabilité, sécurité collective et souveraineté minière.',
members: ['NG','KE','MA','DZ','GH','SN','CI','TZ','AO','CD']
}
];
const BLOC_CUSTOM_COLORS = ['#7C3AED', '#EA580C', '#E11D48', '#0D9488', '#D97706', '#2563EB'];
const WORLD_MARKET_RESOURCES = [
{
id: 'oil',
icon: '🛢️',
name: 'Pétrole',
straits: ['hormuz', 'suez', 'bab_el_mandeb'],
keyNations: ['SA', 'RU', 'IR', 'US', 'AE', 'IQ', 'NO', 'KW', 'QA', 'VE', 'DZ', 'LY', 'NG', 'AO'],
producerRegex: /pétrole|hydrocarbures|gaz|énergie|ormuz|raffinage/i,
desc: 'Fluctue selon Ormuz, Suez et les conflits des producteurs d’hydrocarbures.'
},
{
id: 'chips',
icon: '🔬',
name: 'Semi-conducteurs',
straits: ['taiwan', 'malacca'],
keyNations: ['TW', 'KR', 'CN', 'JP', 'US', 'NL', 'SG'],
producerRegex: /semi-conducteurs|puces|haute tech|robotique|tech|ia/i,
desc: 'Sensible au détroit de Taïwan et aux tensions en Asie-Pacifique.'
},
{
id: 'grain',
icon: '🌾',
name: 'Céréales',
straits: ['bosphorus', 'panama'],
keyNations: ['UA', 'RU', 'BR', 'FR', 'US', 'CA', 'AR', 'AU'],
producerRegex: /céréales|agriculture|agro|grenier|semences/i,
desc: 'Dépend du Bosphore et de la stabilité des grands exportateurs agricoles.'
},
{
id: 'rareEarths',
icon: '💎',
name: 'Terres Rares',
straits: ['malacca', 'northwest_passage'],
keyNations: ['CN', 'CD', 'AU', 'GL', 'CL', 'ZA', 'NC', 'ID', 'VN'],
producerRegex: /terres rares|cobalt|lithium|nickel|minerais|cuivre|uranium|or/i,
desc: 'Essentielles à la défense, aux batteries et à la course spatiale.'
}
];
const SPACEPORT_BONUS_IDS = ['GF', 'US', 'CN', 'RU', 'IN', 'KZ'];
const SPACE_MILESTONES_DEF = [
{
id: 'launcher',
step: 1,
icon: '🚀',
name: 'Lanceur Orbital Souverain',
costBud: 14,
months: 5,
desc: 'Accès indépendant à l’orbite basse et déploiement de constellations souveraines.',
fxText: 'Permanent : +0,5 % PIB/mois · +4 % Rayonnement · Débloque GPS & Télécoms',
score: 80
},
{
id: 'station',
step: 2,
icon: '🛰️',
name: 'Station Orbitale Permanente',
costBud: 20,
months: 7,
desc: 'Laboratoire en microgravité et plateforme de commandement stratégique.',
fxText: 'Permanent : -1 mois sur toutes les recherches R&D · +0,5 % Armée/mois · Débloque Solaire Orbital',
score: 120
},
{
id: 'lunar',
step: 3,
icon: '🌙',
name: 'Base Lunaire Stratégique',
costBud: 28,
months: 9,
desc: 'Avant-poste permanent au pôle Sud lunaire et exploitation d’hélium-3.',
fxText: 'Permanent : +0,9 % PIB/mois · +15 % poids diplomatique à l’ONU · Débloque Télescope Spatial',
score: 180
},
{
id: 'mars',
step: 4,
icon: '🪐',
name: 'Mission Habitée vers Mars',
costBud: 34,
months: 11,
desc: 'Colonie scientifique sur la planète rouge consacrant la présence interplanétaire humaine.',
fxText: 'Trophée « Premier sur Mars » · +0,9 % toutes jauges/mois · +320 pts Puissance',
score: 320
},
{
id: 'asteroid_mining',
step: 5,
icon: '☄️',
name: 'Exploitation Minière Astéroïdale',
costBud: 40,
months: 12,
desc: 'Capture et raffinage en orbite de métaux rares et d’eau spatiale sur les géocroiseurs.',
fxText: 'Permanent : +1,2 % PIB/mois · +0,9 % Budget/mois · Amortit les pénuries de terres rares · +420 pts',
score: 420
},
{
id: 'deep_space_ark',
step: 6,
icon: '🌌',
name: 'Arche Interstellaire & Espace Profond',
costBud: 48,
months: 14,
isFinal: true,
desc: 'DERNIÈRE MISSION SPATIALE : assemblage du vaisseau-arche à propulsion avancée vers l’espace profond.',
fxText: 'Débloque le Décollage 3D Unique · +1,4 % toutes jauges/mois · +560 pts · Grand Bonus Premier Mondial',
score: 560
}
];
const SPACE_WORLD_FIRST_FINAL_BONUS = {
allStatsInstant: 10,
softPowerInstant: 25,
scoreBonus: 500,
monthlyPib: 1.5,
monthlyBud: 1.2
};
const SPACE_SATELLITES_DEF = [
{
id: 'sat_recon',
icon: '📡',
name: 'Constellation GPS & Reconnaissance',
reqStage: 'launcher',
costBud: 9,
desc: 'Couverture satellitaire militaire globale pour guidage de précision et renseignement.',
fxText: '+0,4 % Armée/mois · +4 % Armée immédiat · Soutien tactique continu',
instant: { arm: 4 },
monthly: { arm: 0.4 }
},
{
id: 'sat_telecom',
icon: '🌐',
name: 'Méga-Constellation Télécoms',
reqStage: 'launcher',
costBud: 10,
desc: 'Connectivité haut débit souveraine couvrant zones isolées, commerce maritime et industrie.',
fxText: '+0,5 % PIB/mois · +0,3 % Pop/mois · +0,4 % Rayonnement/mois',
instant: { pib: 3, pop: 2 },
monthly: { pib: 0.5, pop: 0.3, softPower: 0.4 }
},
{
id: 'sat_solar',
icon: '☀️',
name: 'Collecteurs Solaires Orbitaux',
reqStage: 'station',
costBud: 14,
desc: 'Transmission micro-ondes d’énergie solaire continue 24h/24 vers votre réseau électrique.',
fxText: '+0,6 % Budget/mois · +0,5 % PIB/mois · +4 % Pouv immédiat',
instant: { pouv: 4, bud: 2 },
monthly: { bud: 0.6, pib: 0.5 }
},
{
id: 'sat_telescope',
icon: '🔭',
name: 'Télescope Spatial & Labo Quantique',
reqStage: 'lunar',
costBud: 16,
desc: 'Observatoire en point de Lagrange L2 dopé aux communications quantiques.',
fxText: '-1 mois sur R&D et missions spatiales · +0,7 % Rayonnement/mois · +6 % Rayonnement immédiat',
instant: { softPower: 6 },
monthly: { softPower: 0.7 }
}
];
function createDefaultMarket() {
return {
oil: 100,
chips: 100,
grain: 100,
rareEarths: 100,
deltas: { oil: 0, chips: 0, grain: 0, rareEarths: 0 },
stockpiles: { oil: 0, chips: 0, grain: 0, rareEarths: 0 },
autoSell: { oil: false, chips: false, grain: false, rareEarths: false, uranium: false },
autoSellThresholds: { oil: 60, chips: 60, grain: 60, rareEarths: 60, uranium: 65 },
lastInflows: { oil: 0, chips: 0, grain: 0, rareEarths: 0 },
totalSoldBud: 0,
exportRoutes: [],
_surplusSeeded: false
};
}
const SPACE_HERITAGE_START_LAUNCHER = {
US: { monthsLeft: 3, totalMonths: 5 },
CN: { monthsLeft: 3, totalMonths: 5 },
RU: { monthsLeft: 3, totalMonths: 4 },
FR: { monthsLeft: 3, totalMonths: 4 },
IN: { monthsLeft: 4, totalMonths: 5 },
JP: { monthsLeft: 4, totalMonths: 5 },
DE: { monthsLeft: 4, totalMonths: 5 },
IT: { monthsLeft: 4, totalMonths: 5 },
UK: { monthsLeft: 4, totalMonths: 5 },
KR: { monthsLeft: 4, totalMonths: 5 },
CA: { monthsLeft: 4, totalMonths: 5 }
};
function createDefaultSpaceProgram() {
const rivals = {};
['US', 'CN', 'IN', 'RU', 'FR', 'JP'].forEach(rid => {
if (rid !== state.playerId) {
rivals[rid] = {
stageIdx: 0,
progress: rid === 'US' ? 42 : rid === 'CN' ? 36 : rid === 'RU' ? 28 : rid === 'IN' ? 22 : rid === 'FR' ? 24 : 18,
completed: []
};
}
});
let activeStage = null;
const heritage = state.scenario !== 'fragmented' ? SPACE_HERITAGE_START_LAUNCHER[state.playerId] : null;
if (heritage) {
activeStage = { id: 'launcher', monthsLeft: heritage.monthsLeft, totalMonths: heritage.totalMonths };
}
return {
completedStages: [],
activeStage,
rivals,
worldFirsts: {},
satellites: [],
fundingMode: 'standard',
rocketLaunchedBy: {},
worldFirstFinalWinner: null
};
}
function ensureSpaceProgram() {
if (!state.spaceProgram) {
state.spaceProgram = createDefaultSpaceProgram();
return state.spaceProgram;
}
const sp = state.spaceProgram;
if (!Array.isArray(sp.completedStages)) sp.completedStages = [];
if (!sp.worldFirsts || typeof sp.worldFirsts !== 'object') sp.worldFirsts = {};
if (!Array.isArray(sp.satellites)) sp.satellites = [];
if (sp.fundingMode !== 'priority' && sp.fundingMode !== 'standard') sp.fundingMode = 'standard';
if (!sp.rocketLaunchedBy || typeof sp.rocketLaunchedBy !== 'object') sp.rocketLaunchedBy = {};
if (sp.worldFirstFinalWinner === undefined) sp.worldFirstFinalWinner = null;
if (!sp.rivals || typeof sp.rivals !== 'object') sp.rivals = createDefaultSpaceProgram().rivals;
return sp;
}
function initBlocsForStart() {
if (state.scenario === 'fragmented') {
state.blocs = [];
return;
}
state.blocs = INITIAL_BLOCS_DEF.map(b => ({
id: b.id,
name: b.name,
icon: b.icon,
color: b.color,
leaderId: b.leaderId,
desc: b.desc,
members: b.members.filter(mid => Boolean(COUNTRIES_MAP[mid]))
}));
}
let _blocLookupSig = '';
let _blocLookupMap = null;
function getNationBloc(nationId) {
if (!nationId || !Array.isArray(state.blocs) || state.blocs.length === 0) return null;
let sig = String(state.blocs.length);
for (let i = 0; i < state.blocs.length; i++) {
const b = state.blocs[i];
const m = b.members;
const ml = m ? m.length : 0;
sig += '|' + b.id + ':' + ml + ':' + (ml > 0 ? m[0] : '') + ':' + (ml > 1 ? m[ml - 1] : '');
}
if (!_blocLookupMap || _blocLookupSig !== sig) {
const map = Object.create(null);
for (let i = 0; i < state.blocs.length; i++) {
const b = state.blocs[i];
const m = b.members;
if (!m) continue;
for (let j = 0; j < m.length; j++) map[m[j]] = b;
}
_blocLookupMap = map;
_blocLookupSig = sig;
}
return _blocLookupMap[nationId] || null;
}
function evaluateBlocEligibility(nationId, bloc) {
if (!nationId || !bloc) {
return { eligible: false, metCount: 0, totalCount: 1, checks: [], blockingReason: 'Coalition invalide.' };
}
const isPlayer = nationId === state.playerId;
const def = COUNTRIES_MAP[nationId];
const n = state.nations[nationId];
if (!def || !n || isNationConquered(n)) {
return { eligible: false, metCount: 0, totalCount: 1, checks: [], blockingReason: 'Nation non souveraine.' };
}
const controlled = typeof getControlledTerritories === 'function' ? getControlledTerritories(nationId) : [nationId];
const controlledContinents = new Set();
let hasCoastalAccess = false;
for (let i = 0; i < controlled.length; i++) {
const td = COUNTRIES_MAP[controlled[i]];
if (!td) continue;
if (td.continent) controlledContinents.add(td.continent);
if (!td.isLandlocked && !td.landlocked) hasCoastalAccess = true;
}
const army = isPlayer ? Math.round(state.stats.arm || 0) : Math.round(n.army ?? 50);
const pib = isPlayer ? Math.round(state.stats.pib || 0) : Math.round(n.economy ?? n.gdp ?? n.pib ?? 50);
const pop = isPlayer ? Math.round(state.stats.pop || 0) : Math.round(n.stability ?? n.pop ?? 55);
const softPower = isPlayer
? Math.round(state.softPower || 0)
: Math.round(n.softPower ?? (def.tier === 'superpuissance' ? 78 : def.tier === 'grande' ? 64 : def.tier === 'majeure' ? 54 : def.tier === 'regionale' ? 42 : 30));
const regime = isPlayer ? (state.regime || 'centre') : (n.ideology || def.ideology || 'centre');
const inCivilWar = isPlayer
? Boolean((state.civilWar && state.civilWar.active) || (state.revolution && state.revolution.active))
: Boolean(n.civilWar && n.civilWar.active);
const activeWars = (state.wars || []).filter(w => w.attacker === nationId || w.defender === nationId);
const warWithBlocMember = activeWars.some(w => {
const other = w.attacker === nationId ? w.defender : w.attacker;
return Array.isArray(bloc.members) && bloc.members.includes(other);
});
const threat = isPlayer ? Math.round(state.threatLevel || 0) : 0;
const curBloc = getNationBloc(nationId);
const leader = state.nations[bloc.leaderId];
const leaderLiving = Boolean(leader && !isNationConquered(leader) && leader.id !== nationId);
const leaderName = (leader && leader.name) || (COUNTRIES_MAP[bloc.leaderId] && COUNTRIES_MAP[bloc.leaderId].name) || bloc.leaderId;
const isAlliedWithLeader = !leaderLiving || (isPlayer ? Boolean(leader.allyWithPlayer || leader.defensePactWithPlayer) : Boolean(leader.aiAllies && leader.aiAllies.includes(nationId)));
const relWithLeader = !leaderLiving
? 100
: (isPlayer ? Math.round(leader.relWithPlayer ?? 50) : (isAlliedWithLeader ? 78 : (leader.aiEnemies && leader.aiEnemies.includes(nationId)) ? 18 : 55));
const leaderHostile = leaderLiving && (isPlayer
? (getIdeologyCompatibility(leader.ideology, leader.id).tier === 'hostile' || Boolean(leader.hostileToPlayer))
: Boolean(leader.aiEnemies && leader.aiEnemies.includes(nationId)));
const checks = [];
const pushCheck = (key, label, detail, ok) => checks.push({ key, label, detail, ok: Boolean(ok) });
if (bloc.id === 'otan') {
const hasEuroAtlantic = controlledContinents.has('EU') || controlledContinents.has('NA');
pushCheck(
'geo',
'Ancrage Euro-Atlantique (Article 10)',
hasEuroAtlantic ? 'Europe / Am. Nord' : 'Territoire EU ou NA requis',
hasEuroAtlantic
);
const demoOk = !['fasciste', 'communiste', 'anarchiste'].includes(regime);
const ideoLabel = (IDEOLOGY_INFO[regime] && IDEOLOGY_INFO[regime].short) || regime;
pushCheck(
'regime',
'Régime démocratique ou constitutionnel',
demoOk ? ideoLabel : `${ideoLabel} incompatible`,
demoOk
);
pushCheck(
'army',
'Standard OTAN de défense (≥ 50 % Armée)',
`${army} % / 50 %`,
army >= 50
);
const peaceOk = activeWars.length === 0 && !inCivilWar;
pushCheck(
'peace',
'Aucune guerre ouverte ni crise interne',
peaceOk ? 'Territoire en paix' : (inCivilWar ? 'Guerre civile active' : `${activeWars.length} guerre(s) active(s)`),
peaceOk
);
const leaderOk = !warWithBlocMember && !leaderHostile && (isAlliedWithLeader || relWithLeader >= 55) && threat < 50;
pushCheck(
'leader',
`Consensus Alliés & ${leaderName}`,
warWithBlocMember
? 'En guerre vs membre'
: leaderHostile
? `Veto ${leaderName}`
: threat >= 50
? `Menace ${threat}/50`
: `${relWithLeader}/55 · Menace ${threat}/50`,
leaderOk
);
} else if (bloc.id === 'brics') {
const isMajorTier = ['superpuissance', 'grande', 'majeure', 'regionale'].includes(def.tier);
const econOk = pib >= 52 || isMajorTier;
pushCheck(
'econ',
'Poids économique (PIB ≥ 52 % ou puissance rég.)',
isMajorTier ? `${def.tierLabel} · PIB ${pib} %` : `PIB ${pib} % / 52 %`,
econOk
);
const notNato = !curBloc || curBloc.id !== 'otan';
pushCheck(
'non_nato',
'Indépendance vis-à-vis de l’OTAN',
notNato ? 'Hors OTAN' : 'Quittez l’OTAN d’abord',
notNato
);
const stabOk = pop >= 45 && softPower >= 35 && !inCivilWar;
pushCheck(
'stab',
'Stabilité (Pop ≥ 45 %) & Rayonnement (≥ 35 %)',
inCivilWar ? 'Guerre civile active' : `Pop ${pop} % · Ray. ${softPower} %`,
stabOk
);
const leaderOk = !warWithBlocMember && !leaderHostile && (isAlliedWithLeader || relWithLeader >= 50);
pushCheck(
'leader',
`Accord du pilier ${leaderName} (Rel ≥ 50)`,
warWithBlocMember ? 'En guerre vs membre' : leaderHostile ? `Veto ${leaderName}` : `${relWithLeader} / 50`,
leaderOk
);
} else if (bloc.id === 'indo_pacific') {
const hasIndoPac = controlledContinents.has('AS') || controlledContinents.has('OC') || controlledContinents.has('NA');
const maritimeOk = hasIndoPac && hasCoastalAccess;
pushCheck(
'geo',
'Présence Indo-Pacifique & accès maritime',
maritimeOk ? 'Façade maritime active' : (!hasIndoPac ? 'Territoire AS/OC/NA requis' : 'Accès naval requis'),
maritimeOk
);
pushCheck(
'army',
'Projection navale & Défense (Armée ≥ 52 %)',
`${army} % / 52 %`,
army >= 52
);
pushCheck(
'pib',
'Chaîne tech & commerce (PIB ≥ 55 %)',
`${pib} % / 55 %`,
pib >= 55
);
const regimeOk = !['fasciste', 'anarchiste'].includes(regime);
const leaderOk = regimeOk && !warWithBlocMember && !leaderHostile && (isAlliedWithLeader || relWithLeader >= 55);
pushCheck(
'leader',
`Alignement & accord ${leaderName} (Rel ≥ 55)`,
!regimeOk ? 'Régime incompatible' : warWithBlocMember ? 'En guerre vs membre' : leaderHostile ? `Veto ${leaderName}` : `${relWithLeader} / 55`,
leaderOk
);
} else if (bloc.id === 'african_pact') {
const hasAfrica = controlledContinents.has('AF');
pushCheck(
'geo',
'Ancrage territorial en Afrique',
hasAfrica ? 'Présence africaine' : 'Territoire / vassal AF requis',
hasAfrica
);
const stabOk = pop >= 45 && !inCivilWar;
pushCheck(
'stab',
'Stabilité politique (Pop ≥ 45 %, hors guerre civile)',
inCivilWar ? 'Suspendu (guerre civile)' : `Pop ${pop} % / 45 %`,
stabOk
);
pushCheck(
'army',
'Contribution sécurité collective (Armée ≥ 40 %)',
`${army} % / 40 %`,
army >= 40
);
const leaderOk = !warWithBlocMember && !leaderHostile && (isAlliedWithLeader || relWithLeader >= 48) && threat < 60;
pushCheck(
'leader',
`Entente continentale & ${leaderName}`,
warWithBlocMember ? 'En guerre vs membre' : leaderHostile ? `Veto ${leaderName}` : threat >= 60 ? `Menace ${threat}/60` : `${relWithLeader}/48 · Menace ${threat}/60`,
leaderOk
);
} else {
const readyOk = army >= 45 && !inCivilWar;
pushCheck(
'ready',
'Capacité militaire (Armée ≥ 45 %, stable)',
inCivilWar ? 'Guerre civile active' : `${army} % / 45 %`,
readyOk
);
const leaderOk = !warWithBlocMember && !leaderHostile && (isAlliedWithLeader || relWithLeader >= 55);
pushCheck(
'leader',
`Accord de ${leaderName} (Rel ≥ 55)`,
warWithBlocMember ? 'En guerre vs membre' : leaderHostile ? `Veto ${leaderName}` : `${relWithLeader} / 55`,
leaderOk
);
}
const metCount = checks.filter(c => c.ok).length;
const firstFail = checks.find(c => !c.ok);
return {
eligible: !firstFail,
metCount,
totalCount: checks.length,
checks,
blockingReason: firstFail ? `${firstFail.label} (${firstFail.detail})` : ''
};
}
function evaluateFoundBlocEligibility() {
const bud = Math.round(state.stats.bud || 0);
const arm = Math.round(state.stats.arm || 0);
const soft = Math.round(state.softPower || 0);
const stable = !((state.civilWar && state.civilWar.active) || (state.revolution && state.revolution.active));
const checks = [
{ key: 'bud', label: `Budget ${bud} % / 8 %`, ok: bud >= 8 },
{ key: 'arm', label: `Armée ${arm} % / 50 %`, ok: arm >= 50 },
{ key: 'soft', label: `Rayonnement ${soft} % / 45 %`, ok: soft >= 45 },
{ key: 'stab', label: stable ? 'Stabilité interne ✓' : 'Crise interne active', ok: stable }
];
const firstFail = checks.find(c => !c.ok);
let inviteCount = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n || id === state.playerId || isNationConquered(n)) continue;
if ((n.allyWithPlayer || n.vassalOf === state.playerId) && !getNationBloc(id)) inviteCount++;
}
return {
eligible: !firstFail,
checks,
inviteCount,
blockingReason: firstFail ? firstFail.label : ''
};
}
function computeDiplomaticAcceptance(targetId, kind = 'alliance', blocObj = null) {
const factors = [];
const pushF = (label, val) => {
const v = Math.round(val);
if (v !== 0) factors.push({ label, val: v });
return v;
};
const playerDef = COUNTRIES_MAP[state.playerId];
const playerInWar = (state.wars || []).some(w => !w.isAIvsAI);
const threat = state.threatLevel || 0;
const soft = state.softPower || 40;
const arm = state.stats?.arm || 50;
const corpReach = state.corporate?.globalReachAvg || 0;

if (kind === 'bloc_join' && blocObj) {
const living = (blocObj.members || []).filter(mid => mid !== state.playerId && state.nations[mid] && !isNationConquered(state.nations[mid]));
let score = 52;
factors.push({ label: 'Base adhésion', val: 52 });
const leader = state.nations[blocObj.leaderId];
const avgRel = living.length > 0
? living.reduce((s, mid) => s + (state.nations[mid]?.relWithPlayer ?? 50), 0) / living.length
: 55;
const leaderRel = leader ? (leader.relWithPlayer ?? 55) : avgRel;
score += pushF('Relations avec le bloc', ((avgRel * 0.55 + leaderRel * 0.45) - 52) * 0.65);
if (typeof getBlocIdeologicalProfile === 'function') {
const bProf = getBlocIdeologicalProfile(blocObj);
const compat = typeof getIdeologyCompatibility === 'function' ? getIdeologyCompatibility(bProf.dominant || 'centre', blocObj.leaderId) : { tier: 'neutral' };
if (compat.tier === 'high') score += pushF('Affinité idéologique', 14);
else if (compat.tier === 'hostile') score += pushF('Écart idéologique', -20);
}
score += pushF('Puissance militaire', (arm - 48) * 0.28);
score += pushF('Rayonnement (Soft Power)', (soft - 45) * 0.24);
if (corpReach >= 60) score += pushF('Champions mondiaux', 6);
if (typeof hasNationNuclearDeterrence === 'function' && hasNationNuclearDeterrence(state.playerId)) {
score += pushF('Dissuasion nucléaire', 8);
}
if ((state.defcon || 5) <= 3) score += pushF(`Tension DEFCON ${state.defcon}`, 6);
if (threat >= 45) score += pushF('Menace perçue', -((threat - 40) * 0.42));
if (playerInWar) score += pushF('Guerre en cours', -14);
const pct = clamp(Math.round(score), 8, 98);
const tier = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : 'low';
const topNeg = factors.filter(f => f.val < 0).sort((a, b) => a.val - b.val)[0];
return { pct, tier, label: pct >= 75 ? 'Très probable' : pct >= 45 ? 'Incertain' : 'Risqué', factors, topBlocker: topNeg ? topNeg.label : '' };
}

const n = state.nations && state.nations[targetId];
const def = COUNTRIES_MAP[targetId];
if (!n) return { pct: 0, tier: 'low', label: 'Impossible', factors: [], topBlocker: 'Nation introuvable' };
if (n.vassalOf === state.playerId || n.dynasticMarriage) {
return {
pct: 100,
tier: 'high',
label: 'Assuré',
factors: [{ label: n.vassalOf === state.playerId ? 'État vassal' : 'Union dynastique', val: 100 }],
topBlocker: ''
};
}

let score = kind === 'defense_pact' ? 38 : kind === 'bloc_invite' ? 32 : 44;
factors.push({ label: kind === 'defense_pact' ? 'Base pacte défensif' : kind === 'bloc_invite' ? 'Base bloc défensif' : 'Base alliance', val: score });

const rel = n.relWithPlayer ?? 50;
score += pushF(`Relations (${Math.round(rel)}/100)`, (rel - 52) * 0.68);

const compat = typeof getIdeologyCompatibility === 'function' ? getIdeologyCompatibility(n.ideology, targetId) : { tier: 'neutral' };
if (compat.tier === 'high') score += pushF('Affinité idéologique', 16);
else if (compat.tier === 'hostile') score += pushF('Incompatibilité idéologique', -26);

if (kind === 'alliance') {
if (n.tradeWithPlayer) score += pushF('Pacte commercial actif', 10);
} else if (kind === 'defense_pact') {
if (n.allyWithPlayer) score += pushF('Alliance stratégique', 12);
if (n.tradeWithPlayer) score += pushF('Lien commercial', 6);
const pBloc = getNationBloc(state.playerId);
const tBloc = getNationBloc(targetId);
if (pBloc && tBloc && pBloc.id === tBloc.id) score += pushF('Même bloc militaire', 22);
} else if (kind === 'bloc_invite') {
if (n.defensePactWithPlayer) score += pushF('Pacte de défense actif', 22);
else if (n.allyWithPlayer) score += pushF('Allié stratégique', 14);
if (n.tradeWithPlayer) score += pushF('Pacte commercial', 6);
if (getNationBloc(targetId)) score += pushF('Déjà dans un autre bloc', -38);
}

score += pushF('Rayonnement culturel', (soft - 45) * 0.26);
if (corpReach >= 60) score += pushF('Rayonnement champions', 5);
if (kind !== 'alliance') {
score += pushF('Crédibilité militaire', (arm - 48) * 0.30);
if (typeof hasNationNuclearDeterrence === 'function' && hasNationNuclearDeterrence(state.playerId)) {
const umbrellaOn = Boolean(state.defconSystem?.umbrella?.active);
score += pushF(umbrellaOn ? 'Parapluie nucléaire actif' : 'Dissuasion nucléaire', umbrellaOn ? 14 : 8);
}
if ((state.defcon || 5) <= 3) score += pushF(`Contexte DEFCON ${state.defcon}`, 6);
}
if (playerDef && def && playerDef.continent === def.continent) {
score += pushF('Même continent', 6);
}
// Shared enemy bonus
const playerEnemies = new Set((state.wars || []).filter(w => !w.isAIvsAI).map(w => w.attacker === state.playerId ? w.defender : w.attacker));
const sharesEnemy = (state.wars || []).some(w =>
(w.attacker === targetId && playerEnemies.has(w.defender)) ||
(w.defender === targetId && playerEnemies.has(w.attacker))
);
if (sharesEnemy) {
score += pushF('Ennemi commun', 18);
} else if (playerInWar) {
score += pushF('Votre pays est en guerre', -14);
}
if (n.hostileToPlayer) score += pushF('Méfiance / hostilité', -24);
if (threat >= 45) score += pushF('Menace mondiale', -((threat - 40) * 0.42));

const pct = clamp(Math.round(score), 5, 98);
const tier = pct >= 75 ? 'high' : pct >= 45 ? 'mid' : 'low';
const topNeg = factors.filter(f => f.val < 0).sort((a, b) => a.val - b.val)[0];
return {
pct,
tier,
label: pct >= 75 ? 'Très probable' : pct >= 45 ? 'Incertain' : 'Risqué',
factors,
topBlocker: topNeg ? topNeg.label : ''
};
}
function formatAcceptanceTooltip(acc) {
if (!acc || !Array.isArray(acc.factors)) return '';
const lines = acc.factors.map(f => `${f.val >= 0 ? '+' : ''}${f.val} % ${f.label}`);
return `Chance d’acceptation : ${acc.pct} % (${acc.label})\n• ${lines.join('\n• ')}`;
}
function inviteNationToPlayerBloc(targetId) {
const pBloc = getNationBloc(state.playerId);
const n = state.nations && state.nations[targetId];
if (!pBloc || !n || isNationConquered(n)) return false;
if (pBloc.members.includes(targetId)) return false;
if (getNationBloc(targetId)) {
SFX.bad();
setTicker(`INVITATION IMPOSSIBLE : ${n.name} appartient déjà à un autre bloc militaire.`);
return false;
}
if (state.stats.bud < 4) {
SFX.bad();
setTicker('DIPLOMATIE : 4 % Budget requis pour inviter ce pays dans votre bloc défensif.');
return false;
}
if ((n.tradeCooldown || 0) > 0) return false;
const acc = computeDiplomaticAcceptance(targetId, 'bloc_invite', pBloc);
state.stats.bud = clamp(state.stats.bud - 4);
n.tradeCooldown = 2;
const roll = Math.random() * 100;
if (roll > acc.pct) {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 3, 0, 100);
spawnShockwave(targetId, '#FF9F0A', 65);
const reason = acc.topBlocker ? ` (frein : ${acc.topBlocker})` : '';
const msg = `REFUS D’ADHÉSION (${acc.pct} %) : ${n.name} décline l’invitation dans « ${pBloc.name} »${reason}.`;
setTicker(msg);
addChronicle(`🛡️ INVITATION DÉCLINÉE : ${n.name} refuse de rejoindre « ${pBloc.name} » (chance ${acc.pct} %${reason}).`, 'danger');
showToast(`${n.name} décline (${acc.pct} %)`, `Invitation dans « ${pBloc.name} » refusée${reason}. Améliorez relations ou pactes.`, 'warn', '🛡️', 4000);
updateAllHUD();
return false;
}
pBloc.members.push(targetId);
n.allyWithPlayer = true;
n.defensePactWithPlayer = true;
n.hostileToPlayer = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 60) + 14, 0, 100);
state.softPower = clamp((state.softPower || 40) + 2, 0, 100);
SFX.good();
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: targetId, icons: ['🛡️', '🌐'], ttl: 260, maxTtl: 260 });
spawnShockwave(targetId, pBloc.color || '#38BDF8', 105);
addChronicle(`🛡️ ÉLARGISSEMENT DU BLOC : ${n.name} accepte (chance ${acc.pct} %) et rejoint « ${pBloc.name} » (Article 5 actif) !`, 'good');
setTicker(`BLOC DÉFENSIF : ${n.name} rejoint « ${pBloc.name} » (${acc.pct} % d’acceptation) !`);
showToast(`${n.name} rejoint ${pBloc.name} !`, `Adhésion acceptée (${acc.pct} %). Article 5 et défense mutuelle actifs.`, 'good', '🛡️', 4000);
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function') renderNationBlocs();
updateAllHUD();
return true;
}
function joinBloc(blocId) {
const target = (state.blocs || []).find(b => b.id === blocId);
if (!target) return false;
const cur = getNationBloc(state.playerId);
if (cur && cur.id === target.id) return false;
if ((target.joinCooldownTurn || 0) > state.turn) {
SFX.bad();
const waitTurns = target.joinCooldownTurn - state.turn;
setTicker(`CANDIDATURE EN ATTENTE (${target.name}) : nouvelle demande possible dans ${formatPluralFr(waitTurns, 'tour', 'tours')}.`);
return false;
}
const elig = evaluateBlocEligibility(state.playerId, target);
if (!elig.eligible) {
SFX.bad();
setTicker(`ADHÉSION REFUSÉE (${target.name}) : critère non rempli — ${elig.blockingReason}.`);
if (typeof renderNationBlocs === 'function') renderNationBlocs();
return false;
}
const acc = computeDiplomaticAcceptance(state.playerId, 'bloc_join', target);
const roll = Math.random() * 100;
if (roll > acc.pct) {
target.joinCooldownTurn = state.turn + 2;
SFX.bad();
const reason = acc.topBlocker ? ` (frein : ${acc.topBlocker})` : '';
const msg = `VOTE DU BLOC NÉGATIF (${acc.pct} %) : Les membres de « ${target.name} » ajournent votre adhésion${reason}.`;
setTicker(msg);
addChronicle(`🛡️ CANDIDATURE AJOURNÉE : « ${target.name} » rejette temporairement l’adhésion de ${getPlayerDisplayName()} (chance ${acc.pct} %${reason}).`, 'danger');
showToast(`Candidature ajournée (${acc.pct} %)`, `« ${target.name} » a voté contre votre entrée${reason}. Réessayez dans 2 tours.`, 'warn', '🛡️', 4200);
if (typeof renderNationBlocs === 'function') renderNationBlocs();
updateAllHUD();
return false;
}
if (cur) {
cur.members = cur.members.filter(id => id !== state.playerId);
if (cur.leaderId === state.playerId) {
const nextLeader = cur.members.find(mid => state.nations[mid] && !isNationConquered(state.nations[mid]));
if (nextLeader) cur.leaderId = nextLeader;
else state.blocs = state.blocs.filter(b => b.id !== cur.id);
}
}
if (!target.members.includes(state.playerId)) target.members.push(state.playerId);
target.members.forEach(mid => {
if (mid === state.playerId) return;
const mn = state.nations[mid];
if (mn && !isNationConquered(mn)) {
mn.relWithPlayer = clamp((mn.relWithPlayer ?? 52) + 8, 0, 100);
}
});
SFX.good();
addChronicle(`🛡️ ADHÉSION AU BLOC : ${getPlayerDisplayName()} est admis dans « ${target.name} » (chance ${acc.pct} % · +15 % défense mutuelle & Article 5).`, 'diplomacy');
setTicker(`BLOC MILITAIRE : Vous siégez désormais au sein de « ${target.name} » (Article 5 actif) !`);
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function') renderNationBlocs();
updateAllHUD();
return true;
}
function computeLeaveBlocRepercussions(blocOverride = null) {
const cur = blocOverride || getNationBloc(state.playerId);
if (!cur) return null;
const isLeader = cur.leaderId === state.playerId;
const livingOthers = (cur.members || []).filter(mid => mid !== state.playerId && state.nations[mid] && !isNationConquered(state.nations[mid]));
const rift = (typeof computeBlocExpulsionRisk === 'function')
? computeBlocExpulsionRisk(state.playerId, state.regime, cur)
: { incompatible: false, reason: '', blocProfileLabel: '', opposedMembers: [] };
const isIdeologicalRift = Boolean(rift && rift.incompatible);
const opposedCount = isIdeologicalRift
? (Array.isArray(rift.opposedMembers) ? rift.opposedMembers.length : livingOthers.length)
: 0;
if (isIdeologicalRift) {
const relPenalty = isLeader ? -24 : -18;
const pibDelta = isLeader ? -6 : -5;
const budDelta = isLeader ? -5 : -4;
const popDelta = -3;
const softPowerDelta = isLeader ? -7 : -5;
const threatDelta = isLeader ? 10 : 8;
const defconDelta = 4;
const cooldownTurns = 18;
const summaryLines = [
`Perte immédiate du bouclier Article 5 et du bonus +15 % de défense mutuelle${isLeader ? ' (transfert ou dissolution de la direction)' : ''}.`,
`Choc économique & retrait militaire : ${pibDelta} % PIB, ${budDelta} % Budget, ${popDelta} % Popularité, ${softPowerDelta} Rayonnement.`,
`Sanctions diplomatiques : ${relPenalty} relations avec ${livingOthers.length > 1 ? `les ${livingOthers.length} membres` : `le membre`} du bloc${opposedCount > 0 ? `, rupture des accords commerciaux / Ciel Ouvert / défense avec ${formatPluralFr(opposedCount, 'membre opposé', 'membres opposés')}` : ''}.`,
`Tensions géopolitiques : +${threatDelta} Menace mondiale, +${defconDelta} tension DEFCON et blocage d’adhésion pendant ${cooldownTurns} mois.`
];
return {
isIdeologicalRift: true,
isLeader,
bloc: cur,
reason: rift.reason || `idéologie opposée à la ligne commune (${rift.blocProfileLabel || 'du bloc'})`,
blocProfileLabel: rift.blocProfileLabel || getBlocIdeologicalProfile(cur, state.playerId).label,
livingOthers,
opposedMembers: Array.isArray(rift.opposedMembers) ? rift.opposedMembers : [],
relPenalty,
pibDelta,
budDelta,
popDelta,
softPowerDelta,
threatDelta,
defconDelta,
cooldownTurns,
breaksOpposedTrade: true,
summaryLines
};
}
const relPenalty = isLeader ? -12 : -8;
const pibDelta = -1;
const budDelta = -2;
const popDelta = 0;
const softPowerDelta = isLeader ? -3 : -2;
const threatDelta = 2;
const defconDelta = 0;
const cooldownTurns = 8;
const summaryLines = [
`Perte de la protection Article 5 et du bonus +15 % de défense mutuelle${isLeader ? ' (transfert de direction ou dissolution)' : ''}.`,
`Frais de désengagement : ${pibDelta} % PIB, ${budDelta} % Budget, ${softPowerDelta} Rayonnement.`,
`Refroidissement diplomatique : ${relPenalty} relations avec ${livingOthers.length > 1 ? `les ${livingOthers.length} membres` : `le membre`} de la coalition et délai de retour de ${cooldownTurns} mois.`
];
return {
isIdeologicalRift: false,
isLeader,
bloc: cur,
reason: '',
blocProfileLabel: getBlocIdeologicalProfile(cur, state.playerId).label,
livingOthers,
opposedMembers: [],
relPenalty,
pibDelta,
budDelta,
popDelta,
softPowerDelta,
threatDelta,
defconDelta,
cooldownTurns,
breaksOpposedTrade: false,
summaryLines
};
}
function promptLeaveBlocWithRepercussions(blocOverride = null) {
const cur = blocOverride || getNationBloc(state.playerId);
if (!cur) return;
const rep = computeLeaveBlocRepercussions(cur);
if (!rep) return;
const title = rep.isIdeologicalRift
? `Quitter « ${cur.name} » pour rupture idéologique ?`
: (rep.isLeader ? `Quitter ou dissoudre « ${cur.name} » ?` : `Quitter le bloc « ${cur.name} » ?`);
const intro = rep.isIdeologicalRift
? `Votre idéologie (${IDEOLOGY_INFO[state.regime]?.short || state.regime}) s’oppose à la ligne commune de « ${cur.name} » (${rep.blocProfileLabel}). Vous pouvez quitter la faction dès maintenant, avec les répercussions suivantes :\n• ${rep.summaryLines.join('\n• ')}`
: `Vous pouvez quitter « ${cur.name} » à tout moment. Répercussions du retrait :\n• ${rep.summaryLines.join('\n• ')}`;
openActionConfirmModal({
title,
desc: intro,
confirmLabel: rep.isIdeologicalRift ? `Quitter ${cur.name} (assumer les répercussions)` : `Confirmer le retrait de ${cur.name}`,
cancelLabel: 'Rester dans la faction',
danger: true,
onConfirm: () => leaveBloc()
});
}
function leaveBloc() {
const cur = getNationBloc(state.playerId);
if (!cur) return false;
const rep = computeLeaveBlocRepercussions(cur);
const blocName = cur.name;
cur.members = cur.members.filter(id => id !== state.playerId);
cur.joinCooldownTurn = Math.max(cur.joinCooldownTurn || 0, (state.turn || 1) + (rep ? rep.cooldownTurns : 8));
let leaderTransferMsg = '';
if (cur.leaderId === state.playerId) {
const nextLeader = cur.members
.filter(mid => state.nations[mid] && !isNationConquered(state.nations[mid]))
.sort((a, b) => getPowerScore(b) - getPowerScore(a))[0];
if (nextLeader) {
cur.leaderId = nextLeader;
leaderTransferMsg = ` ${state.nations[nextLeader]?.name || nextLeader} reprend la direction du bloc.`;
} else {
state.blocs = state.blocs.filter(b => b.id !== cur.id);
leaderTransferMsg = ` La coalition « ${blocName} » est dissoute.`;
}
}
let brokenTrades = 0;
let brokenDefense = 0;
if (rep) {
if (rep.pibDelta) state.stats.pib = clamp((state.stats.pib || 50) + rep.pibDelta);
if (rep.budDelta) state.stats.bud = clamp((state.stats.bud || 50) + rep.budDelta);
if (rep.popDelta) state.stats.pop = clamp((state.stats.pop || 50) + rep.popDelta);
if (rep.softPowerDelta) state.softPower = clamp((state.softPower || 40) + rep.softPowerDelta, 0, 100);
if (rep.threatDelta) state.threatLevel = clamp((state.threatLevel || 0) + rep.threatDelta, 0, 100);
if (rep.defconDelta && typeof adjustDefconTension === 'function') adjustDefconTension(rep.defconDelta);
const opposedSet = new Set(rep.opposedMembers || []);
rep.livingOthers.forEach(mid => {
const mn = state.nations[mid];
if (!mn || isNationConquered(mn)) return;
const isOpp = opposedSet.has(mid) || (typeof areIdeologiesAntagonistic === 'function' && areIdeologiesAntagonistic(state.regime, mn.ideology));
const delta = isOpp && rep.isIdeologicalRift ? (rep.relPenalty - 6) : rep.relPenalty;
mn.relWithPlayer = clamp((mn.relWithPlayer ?? 50) + delta);
if (!mn.vassalOf && mn.defensePactWithPlayer && (rep.isIdeologicalRift || isOpp)) {
mn.defensePactWithPlayer = false;
brokenDefense++;
}
if (rep.breaksOpposedTrade && isOpp && !mn.vassalOf) {
if (mn.tradeWithPlayer) { mn.tradeWithPlayer = false; brokenTrades++; }
if (mn.researchPactWithPlayer) mn.researchPactWithPlayer = false;
if (mn.openSkies) mn.openSkies = false;
if (mn.allyWithPlayer && (mn.relWithPlayer ?? 50) < 55) mn.allyWithPlayer = false;
mn.hostileToPlayer = true;
}
});
}
if (rep && rep.isIdeologicalRift) {
SFX.bad();
spawnShockwave(state.playerId, '#FF453A', 135);
const ideoLabel = IDEOLOGY_INFO[state.regime]?.short || state.regime;
const ruptExtra = (brokenTrades > 0 || brokenDefense > 0)
? ` (${formatPluralFr(brokenTrades, 'accord commercial', 'accords commerciaux')} et ${formatPluralFr(brokenDefense, 'pacte de défense', 'pactes de défense')} rompus)`
: '';
const pNameArt = formatCountryWithArticle(getPlayerDisplayName());
addChronicle(`🚪 RUPTURE DE FACTION : ${pNameArt} quitte « ${blocName} » suite à son virage ${ideoLabel} (${rep.pibDelta} % PIB, ${rep.budDelta} % Bud, ${rep.relPenalty} rel.${ruptExtra}).${leaderTransferMsg}`, 'danger');
setTicker(`🚪 RUPTURE : Vous quittez « ${blocName} » (${rep.pibDelta} % PIB, ${rep.budDelta} % Bud, sanctions diplomatiques).`);
showToast(
`Retrait de « ${blocName} »`,
`Rupture idéologique assumée : ${rep.pibDelta} % PIB, ${rep.budDelta} % Bud, ${rep.relPenalty} relations${ruptExtra}.${leaderTransferMsg}`,
'danger',
'🚪',
5600,
true
);
publishNewsArticle(
'CRISE DES ALLIANCES',
`${pNameArt} claque la porte de « ${blocName} » après sa bascule ${ideoLabel}`,
`Refusant de rester dans une coalition à l’idéologie opposée (${rep.blocProfileLabel}), ${formatCountryWithArticle(getPlayerDisplayName(), { capitalize: false })} a décidé de quitter « ${blocName} ». Les États membres répliquent par un gel diplomatique et des mesures de rétorsion économiques.${leaderTransferMsg}`,
true
);
} else {
SFX.click();
addChronicle(`🛡️ RETRAIT DE BLOC : ${formatCountryWithArticle(getPlayerDisplayName())} quitte la coalition « ${blocName} » (${rep ? `${rep.pibDelta} % PIB, ${rep.budDelta} % Bud, ${rep.relPenalty} rel.` : 'retrait'}).${leaderTransferMsg}`, 'diplomacy');
setTicker(`NON-ALIGNEMENT : Vous avez quitté le bloc « ${blocName} ».`);
showToast(
`Retrait de « ${blocName} »`,
rep ? `Désengagement acté : ${rep.pibDelta} % PIB, ${rep.budDelta} % Bud, ${rep.relPenalty} relations.${leaderTransferMsg}` : `Vous avez quitté « ${blocName} ».`,
'warn',
'🛡️',
4200,
true
);
}
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function') renderNationBlocs();
if (typeof renderNationIdeologies === 'function') renderNationIdeologies();
updateAllHUD();
return true;
}
function getBlocIdeologicalProfile(bloc, excludeNationId = null) {
if (!bloc) return { label: 'Non-Aligné', dominant: 'centre', otherMembers: [] };
const otherMembers = (bloc.members || []).filter(mid =>
mid !== excludeNationId && state.nations[mid] && !isNationConquered(state.nations[mid])
);
let demoCount = 0, radCounts = { fasciste: 0, communiste: 0, monarchie: 0, anarchiste: 0 };
otherMembers.forEach(mid => {
const ideo = mid === state.playerId ? state.regime : (state.nations[mid]?.ideology || 'centre');
if (radCounts[ideo] !== undefined) radCounts[ideo]++;
else demoCount++;
});
const total = otherMembers.length || 1;
let label = 'Démocratique';
let dominant = 'centre';
if (bloc.id === 'otan') {
label = 'Démocratique / Atlantique';
dominant = 'centre';
} else if (bloc.id === 'indo_pacific') {
label = 'Démocratique / Maritime';
dominant = 'droite';
} else if (bloc.id === 'brics') {
label = radCounts.communiste / total >= 0.4 ? 'Collectiviste / Émergent' : 'Multipolaire / Émergent';
dominant = radCounts.communiste > 0 ? 'communiste' : 'souverainiste';
} else {
let topRad = null, topRadVal = 0;
for (const k in radCounts) {
if (radCounts[k] > topRadVal) { topRad = k; topRadVal = radCounts[k]; }
}
if (topRad && topRadVal / total >= 0.45) {
dominant = topRad;
label = IDEOLOGY_INFO[topRad]?.short || topRad;
} else if (demoCount / total >= 0.5) {
dominant = 'centre';
label = 'Démocratique / Pluraliste';
} else {
const leaderIdeo = bloc.leaderId && bloc.leaderId !== excludeNationId
? (bloc.leaderId === state.playerId ? state.regime : state.nations[bloc.leaderId]?.ideology)
: 'centre';
dominant = leaderIdeo || 'centre';
label = IDEOLOGY_INFO[dominant]?.short || 'Mixte';
}
}
return { label, dominant, otherMembers, demoCount, radCounts };
}
function computeBlocExpulsionRisk(nationId, targetIdeology, blocOverride = null) {
const bloc = blocOverride || getNationBloc(nationId);
if (!bloc || !targetIdeology) {
return { incompatible: false, chance: 0, reason: '', bloc: bloc || null, blocProfileLabel: '', opposedMembers: [], antagCount: 0, otherCount: 0, isLeader: false };
}
const profile = getBlocIdeologicalProfile(bloc, nationId);
const others = profile.otherMembers;
const otherCount = others.length;
if (otherCount === 0) {
return { incompatible: false, chance: 0, reason: '', bloc, blocProfileLabel: profile.label, opposedMembers: [], antagCount: 0, otherCount: 0, isLeader: bloc.leaderId === nationId };
}
const isLeader = bloc.leaderId === nationId;
const isPlayer = nationId === state.playerId;
let antagCount = 0;
let sameIdeoCount = 0;
const opposedMembers = [];
others.forEach(mid => {
const mIdeo = mid === state.playerId ? state.regime : (state.nations[mid]?.ideology || 'centre');
if (mIdeo === targetIdeology) {
sameIdeoCount++;
} else if (areIdeologiesAntagonistic(targetIdeology, mIdeo)) {
antagCount++;
opposedMembers.push(mid);
} else if (targetIdeology === 'monarchie' && !IDEOLOGY_INFO[mIdeo]?.radical) {
antagCount += 0.55;
if (['otan', 'indo_pacific'].includes(bloc.id)) opposedMembers.push(mid);
}
});
const antagRatio = antagCount / otherCount;
const alignedRatio = sameIdeoCount / otherCount;
const leaderNation = !isLeader && bloc.leaderId ? state.nations[bloc.leaderId] : null;
const leaderIdeo = leaderNation ? (leaderNation.id === state.playerId ? state.regime : leaderNation.ideology) : null;
const leaderOpposed = Boolean(
leaderIdeo && (
areIdeologiesAntagonistic(targetIdeology, leaderIdeo) ||
(targetIdeology === 'monarchie' && ['otan', 'indo_pacific'].includes(bloc.id) && !IDEOLOGY_INFO[leaderIdeo]?.radical)
)
);
const dominantOpposed = Boolean(profile.dominant && areIdeologiesAntagonistic(targetIdeology, profile.dominant));
let baseChance = 0;
let incompatible = false;
let reason = '';
if (alignedRatio >= 0.40) {
return { incompatible: false, chance: 0, reason: '', bloc, blocProfileLabel: profile.label, opposedMembers, antagCount: Math.round(antagCount), otherCount, isLeader };
}
if (bloc.id === 'otan') {
if (targetIdeology === 'fasciste') { incompatible = true; baseChance = 78; reason = 'régime fasciste contraire à la charte démocratique de l’OTAN'; }
else if (targetIdeology === 'communiste') { incompatible = true; baseChance = 84; reason = 'régime communiste incompatible avec l’Alliance Atlantique'; }
else if (targetIdeology === 'anarchiste') { incompatible = true; baseChance = 72; reason = 'régime anarchiste contraire au commandement intégré de l’OTAN'; }
else if (targetIdeology === 'monarchie' && antagRatio >= 0.35) { incompatible = true; baseChance = 44; reason = 'monarchie souveraine en rupture avec les républiques de l’OTAN'; }
} else if (bloc.id === 'indo_pacific') {
if (targetIdeology === 'fasciste') { incompatible = true; baseChance = 74; reason = 'régime fasciste contraire au pacte Indo-Pacifique'; }
else if (targetIdeology === 'communiste') { incompatible = true; baseChance = 72; reason = 'régime communiste opposé à l’Axe Indo-Pacifique'; }
else if (targetIdeology === 'anarchiste') { incompatible = true; baseChance = 68; reason = 'régime anarchiste incompatible avec la sécurité maritime commune'; }
else if (targetIdeology === 'extreme_gauche' && antagRatio >= 0.35) { incompatible = true; baseChance = 48; reason = 'ligne d’extrême gauche opposée à l’axe libéral Indo-Pacifique'; }
else if (targetIdeology === 'monarchie' && antagRatio >= 0.38) { incompatible = true; baseChance = 38; reason = 'absolutisme monarchique en tension avec l’Axe Indo-Pacifique'; }
} else if (bloc.id === 'brics') {
if (targetIdeology === 'fasciste') { incompatible = true; baseChance = 64; reason = 'dérive fasciste rejetée par la majorité des BRICS+'; }
else if (targetIdeology === 'anarchiste') { incompatible = true; baseChance = 68; reason = 'régime anarchiste contraire aux États souverains des BRICS+'; }
else if (targetIdeology === 'monarchie' && antagRatio >= 0.42) { incompatible = true; baseChance = 46; reason = 'monarchie souveraine en conflit avec les membres collectivistes/républicains des BRICS+'; }
else if (targetIdeology === 'communiste' && antagRatio >= 0.55 && leaderOpposed) { incompatible = true; baseChance = 54; reason = 'virage communiste rejeté par la nouvelle direction des BRICS+'; }
else if ((targetIdeology === 'droite' || targetIdeology === 'centre') && dominantOpposed && antagRatio >= 0.35) { incompatible = true; baseChance = 52; reason = `ligne ${IDEOLOGY_INFO[targetIdeology]?.short || targetIdeology} opposée à l’orientation ${profile.label} des BRICS+`; }
} else {
if (antagRatio >= 0.40 || (dominantOpposed && antagRatio >= 0.30) || (leaderOpposed && antagRatio >= 0.30)) {
incompatible = true;
baseChance = Math.round(32 + antagRatio * 48 + (leaderOpposed ? 10 : 0));
const ideoLbl = IDEOLOGY_INFO[targetIdeology]?.short || targetIdeology;
reason = `idéologie ${ideoLbl} opposée à la ligne commune (${profile.label}) du bloc « ${bloc.name} »`;
}
}
if (!incompatible && dominantOpposed && antagRatio >= 0.38) {
incompatible = true;
baseChance = Math.round(36 + antagRatio * 42);
const ideoLbl = IDEOLOGY_INFO[targetIdeology]?.short || targetIdeology;
reason = `idéologie ${ideoLbl} opposée à la ligne commune (${profile.label}) de « ${bloc.name} »`;
}
if (!incompatible) {
return { incompatible: false, chance: 0, reason: '', bloc, blocProfileLabel: profile.label, opposedMembers, antagCount: Math.round(antagCount), otherCount, isLeader };
}
let chance = baseChance + Math.round((antagRatio - 0.5) * 20);
if (isLeader) {
if (!isPlayer && antagRatio < 0.48) {
return { incompatible: false, chance: 0, reason: '', bloc, blocProfileLabel: profile.label, opposedMembers, antagCount: Math.round(antagCount), otherCount, isLeader };
}
chance -= 18;
}
if (isPlayer) {
if ((state.softPower || 40) >= 62) chance -= 10;
else if ((state.softPower || 40) <= 32) chance += 8;
if ((state.threatLevel || 0) >= 55) chance += 10;
chance = Math.max(18, Math.min(76, Math.round(chance * 0.80)));
} else {
const n = state.nations[nationId];
if (n && n.tier === 'superpuissance') chance -= 12;
else if (n && n.tier === 'petite') chance += 8;
chance = Math.max(20, Math.min(92, Math.round(chance)));
}
return { incompatible: true, chance, reason, bloc, blocProfileLabel: profile.label, opposedMembers, antagCount: Math.round(antagCount), otherCount, isLeader };
}
function evaluateBlocIdeologicalExpulsion(nationId, newIdeology, opts = {}) {
const risk = computeBlocExpulsionRisk(nationId, newIdeology);
if (!risk.incompatible || !risk.bloc || risk.chance <= 0) {
return { checked: false, expelled: false, survived: false };
}
const bloc = risk.bloc;
const scale = typeof opts.probabilityScale === 'number' ? opts.probabilityScale : 1.0;
const effectiveChance = Math.max(5, Math.min(95, Math.round(risk.chance * scale)));
const isPlayer = nationId === state.playerId;
const nationName = isPlayer ? getPlayerDisplayName() : (state.nations[nationId]?.name || COUNTRIES_MAP[nationId]?.name || nationId);
const ideoLabel = IDEOLOGY_INFO[newIdeology]?.short || newIdeology;
const playerInSameBloc = !isPlayer && bloc.members.includes(state.playerId);
const rolled = Math.random() * 100;
if (rolled < effectiveChance) {
const remainingLivingBefore = (bloc.members || []).filter(mid => mid !== nationId && state.nations[mid] && !isNationConquered(state.nations[mid]));
bloc.members = bloc.members.filter(id => id !== nationId);
let leaderTransferMsg = '';
if (bloc.leaderId === nationId) {
const livingRem = bloc.members
.filter(mid => state.nations[mid] && !isNationConquered(state.nations[mid]))
.sort((a, b) => getPowerScore(b) - getPowerScore(a));
if (livingRem.length > 0) {
bloc.leaderId = livingRem[0];
leaderTransferMsg = ` ${state.nations[livingRem[0]]?.name || livingRem[0]} reprend la direction du bloc.`;
} else {
state.blocs = state.blocs.filter(b => b.id !== bloc.id);
leaderTransferMsg = ` La coalition « ${bloc.name} » est dissoute.`;
}
}
if (isPlayer) {
bloc.joinCooldownTurn = Math.max(bloc.joinCooldownTurn || 0, (state.turn || 1) + 20);
state.stats.pib = clamp((state.stats.pib || 50) - 3);
state.stats.bud = clamp((state.stats.bud || 50) - 3);
state.softPower = clamp((state.softPower || 40) - 5, 0, 100);
state.threatLevel = clamp((state.threatLevel || 0) + 6, 0, 100);
if (typeof adjustDefconTension === 'function') adjustDefconTension(3);
const opposedSet = new Set(risk.opposedMembers || []);
let brokenTrades = 0;
let brokenDefense = 0;
remainingLivingBefore.forEach(mid => {
const mn = state.nations[mid];
if (!mn || isNationConquered(mn)) return;
const isOpp = opposedSet.has(mid) || (typeof areIdeologiesAntagonistic === 'function' && areIdeologiesAntagonistic(newIdeology, mn.ideology));
mn.relWithPlayer = clamp((mn.relWithPlayer ?? 50) - (isOpp ? 24 : 18));
if (!mn.vassalOf && mn.defensePactWithPlayer) {
mn.defensePactWithPlayer = false;
brokenDefense++;
}
if (isOpp && !mn.vassalOf) {
if (mn.tradeWithPlayer) { mn.tradeWithPlayer = false; brokenTrades++; }
if (mn.researchPactWithPlayer) mn.researchPactWithPlayer = false;
if (mn.openSkies) mn.openSkies = false;
if (mn.allyWithPlayer && (mn.relWithPlayer ?? 50) < 55) mn.allyWithPlayer = false;
mn.hostileToPlayer = true;
}
});
const ruptExtra = (brokenTrades > 0 || brokenDefense > 0)
? ` (${brokenTrades} accord(s) commercial(aux) et ${brokenDefense} pacte(s) de défense annulés)`
: '';
SFX.bad();
spawnShockwave(state.playerId, '#FF453A', 135);
addChronicle(`🚫 EXPULSION DE BLOC : ${nationName} est exclu de « ${bloc.name} » (${risk.reason} · risque ${effectiveChance} %)${ruptExtra}.${leaderTransferMsg}`, 'danger');
setTicker(`🚫 EXPULSION : Les membres de « ${bloc.name} » vous ont exclu de la coalition !`);
showToast(
`Expulsé de « ${bloc.name} » !`,
`Votre virage ${ideoLabel} a déclenché votre exclusion (-3 % PIB, -3 % Bud, -5 Rayonnement${ruptExtra}).${leaderTransferMsg}`,
'danger',
'🚫',
6000,
true
);
publishNewsArticle(
'CRISE DES ALLIANCES',
`${nationName} expulsé de « ${bloc.name} » après son virage ${ideoLabel}`,
`Lors d’un vote d’urgence, les membres de « ${bloc.name} » ont prononcé l’expulsion de ${nationName}, estimant son régime ${ideoLabel} incompatible avec la ligne commune (${risk.blocProfileLabel}).${leaderTransferMsg}`,
true
);
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function' && document.getElementById('modal-nation')?.classList.contains('open')) renderNationBlocs();
if (typeof renderNationIdeologies === 'function' && document.getElementById('modal-nation')?.classList.contains('open')) renderNationIdeologies();
if (typeof updateAllHUD === 'function') updateAllHUD();
return {
checked: true,
expelled: true,
survived: false,
playerCanLeave: false,
blocId: bloc.id,
blocName: bloc.name,
reason: risk.reason,
chance: effectiveChance,
effectObj: { icon: '🚫', text: `Expulsion de coalition : votre nation est virée de « ${bloc.name} » (${risk.reason} · risque ${effectiveChance} %).${leaderTransferMsg}` }
};
}
const n = state.nations[nationId];
if (n) {
bloc.members.forEach(mid => {
if (n.aiAllies) n.aiAllies = n.aiAllies.filter(a => a !== mid);
const mn = state.nations[mid];
if (mn && mn.aiAllies) mn.aiAllies = mn.aiAllies.filter(a => a !== nationId);
});
}
const msg = `EXPULSION DE BLOC : ${nationName} est exclu de « ${bloc.name} » suite à son virage ${ideoLabel}.${leaderTransferMsg}`;
addChronicle(`🚫 ${msg}`, 'diplomacy');
const nd = COUNTRIES_MAP[nationId];
if (playerInSameBloc || (nd && ['superpuissance', 'grande', 'majeure'].includes(nd.tier))) {
spawnShockwave(nationId, '#FF453A', 95);
if (playerInSameBloc) {
showToast(`Membre exclu de ${bloc.name}`, `${nationName} (${ideoLabel}) a été viré du bloc.`, 'warn', '🚫', 4200);
}
publishNewsArticle(
'CRISE DES ALLIANCES',
`${nationName} exclu de « ${bloc.name} » (virage ${ideoLabel})`,
`Les membres de « ${bloc.name} » ont prononcé l’expulsion de ${nationName} après son changement de régime vers le modèle ${ideoLabel}.${leaderTransferMsg}`,
playerInSameBloc
);
}
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function' && document.getElementById('modal-nation')?.classList.contains('open')) {
renderNationBlocs();
}
return {
checked: true,
expelled: true,
survived: false,
blocName: bloc.name,
chance: effectiveChance,
effectObj: { icon: '🚫', text: `Expulsion de coalition : ${nationName} est viré du bloc « ${bloc.name} » (${risk.reason} · risque ${effectiveChance} %).${leaderTransferMsg}` }
};
} else {
if (isPlayer) {
if (opts.periodicCheck) {
(risk.opposedMembers || []).forEach(mid => {
const mn = state.nations[mid];
if (mn && !isNationConquered(mn)) mn.relWithPlayer = clamp((mn.relWithPlayer ?? 50) - 2);
});
return {
checked: true,
expelled: false,
survived: true,
playerCanLeave: true,
blocId: bloc.id,
blocName: bloc.name,
reason: risk.reason,
chance: effectiveChance
};
}
addChronicle(`⚠️ SURSIS DANS « ${bloc.name} » : Malgré un risque d’expulsion de ${effectiveChance} % (${risk.reason}), vous conservez votre siège pour l’instant. Vous pouvez quitter la faction à tout moment dans Blocs & Coalitions (avec répercussions) ou risquer un futur vote d’expulsion.`, 'diplomacy');
showToast(
`Sursis dans « ${bloc.name} »`,
`Expulsion évitée de justesse (${effectiveChance} % de risque). Vous pouvez quitter la faction quand vous voulez (avec répercussions) ou risquer un vote ultérieur.`,
'warn',
'⚠️',
5500,
true
);
if (typeof renderNationBlocs === 'function' && document.getElementById('modal-nation')?.classList.contains('open')) {
renderNationBlocs();
}
return {
checked: true,
expelled: false,
survived: true,
playerCanLeave: true,
blocId: bloc.id,
blocName: bloc.name,
reason: risk.reason,
chance: effectiveChance,
effectObj: { icon: '⚠️', text: `Sursis dans « ${bloc.name} » : malgré un risque d’expulsion de ${effectiveChance} % (${risk.reason}), vous restez membre pour l’instant. Vous pouvez quitter la faction à tout moment (avec répercussions) ou risquer une expulsion lors d’un prochain sommet.` }
};
}
if (!opts.silentOnSurvive && playerInSameBloc) {
addChronicle(`⚠️ TENSION DANS « ${bloc.name} » : ${nationName} (${ideoLabel}) évite de justesse l’expulsion du bloc.`, 'diplomacy');
}
return {
checked: true,
expelled: false,
survived: true,
blocName: bloc.name,
chance: effectiveChance,
effectObj: { icon: '⚠️', text: `Sursis dans « ${bloc.name} » : malgré le risque d’expulsion (${effectiveChance} %), ${nationName} conserve provisoirement son siège.` }
};
}
}
function foundPlayerBloc(customName, customColor) {
const cleanName = String(customName || '').trim().slice(0, 32);
if (!cleanName) {
SFX.bad();
setTicker('BLOC : Saisissez un nom pour votre nouvelle coalition militaire.');
return false;
}
const fElig = evaluateFoundBlocEligibility();
if (!fElig.eligible) {
SFX.bad();
setTicker(`FONDATION REFUSÉE : condition manquante — ${fElig.blockingReason}.`);
if (typeof renderNationBlocs === 'function') renderNationBlocs();
return false;
}
const prev = getNationBloc(state.playerId);
if (prev) {
prev.members = prev.members.filter(id => id !== state.playerId);
if (prev.members.length === 0) state.blocs = state.blocs.filter(b => b.id !== prev.id);
}
state.stats.bud = clamp(state.stats.bud - 8);
const members = [state.playerId];
const declined = [];
for (const id in state.nations) {
const n = state.nations[id];
if (!n || id === state.playerId || isNationConquered(n)) continue;
if ((n.allyWithPlayer || n.vassalOf === state.playerId) && !getNationBloc(id)) {
const acc = computeDiplomaticAcceptance(id, 'bloc_invite');
if (n.vassalOf === state.playerId || Math.random() * 100 <= acc.pct) {
members.push(id);
} else {
declined.push(n.name);
}
}
}
const newBloc = {
id: `bloc_custom_${state.turn}_${Date.now().toString(36).slice(-4)}`,
name: cleanName,
icon: '🛡️',
color: customColor || BLOC_CUSTOM_COLORS[0],
leaderId: state.playerId,
desc: `Coalition stratégique fondée par ${getPlayerDisplayName()} (Article 5 & +15 % défense mutuelle).`,
members
};
state.blocs.unshift(newBloc);
state.softPower = clamp(state.softPower + 4);
SFX.victory();
spawnShockwave(state.playerId, newBloc.color, 130);
const decNote = declined.length > 0 ? ` (${formatPluralFr(declined.length, 'allié a', 'alliés ont')} décliné l’invitation initiale)` : '';
addChronicle(`🛡️ NOUVEAU BLOC MONDIAL : ${formatCountryWithArticle(getPlayerDisplayName())} fonde « ${cleanName} » (${formatPluralFr(members.length, 'membre fondateur', 'membres fondateurs')}, Article 5 actif)${decNote}.`, 'good');
publishNewsArticle(
'COALITION MONDIALE',
`${formatCountryWithArticle(getPlayerDisplayName())} fonde le bloc militaire « ${cleanName} »`,
`Un nouveau pacte de défense collective réunissant ${formatPluralFr(members.length, 'nation', 'nations')} vient de voir le jour sous l’égide ${formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' })}, bouleversant l’équilibre des alliances planétaires.`,
true
);
setTicker(`COALITION FONDÉE : « ${cleanName} » regroupe ${formatPluralFr(members.length, 'membre', 'membres')}${decNote} !`);
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof renderNationBlocs === 'function') renderNationBlocs();
updateAllHUD();
return true;
}
function triggerBlocArticle5(attackerId, defenderId) {
const defBloc = getNationBloc(defenderId);
if (!defBloc) return 0;
if (defBloc.members.includes(attackerId)) return 0; // Internal crisis does not trigger Article 5
const attNation = state.nations[attackerId];
const defNation = state.nations[defenderId];
if (!attNation || !defNation) return 0;
let activated = 0;
const candidates = defBloc.members
.filter(mid => mid !== defenderId && mid !== attackerId && state.nations[mid] && !isNationConquered(state.nations[mid]))
.sort((a, b) => (state.nations[b]?.army || 0) - (state.nations[a]?.army || 0));
for (let i = 0; i < candidates.length && activated < 3; i++) {
const mid = candidates[i];
const member = state.nations[mid];
if (mid === state.playerId) {
state.stats.arm = clamp(state.stats.arm + 2);
addChronicle(`🛡️ ARTICLE 5 (${defBloc.name}) : Votre bloc se mobilise pour défendre ${defNation.name} face à ${attNation.name} !`, 'war');
activated++;
continue;
}
if (defenderId === state.playerId) {
state.stats.bud = clamp(state.stats.bud + 2);
state.wars.forEach(w => {
if (!w.isAIvsAI && (w.attacker === attackerId || w.defender === attackerId)) {
w.supply = clamp((w.supply ?? 85) + 12);
}
});
pushMapAnimSafe({ type: 'arms', from: mid, to: state.playerId, icons: ['🛡️', '✈️', '📦'], ttl: 240, maxTtl: 240 });
const reach = canLaunchLandInvasion(mid, attackerId);
if (!hasWarBetween(mid, attackerId) && reach.allowed && activated < 2) {
if (pushWarSafe({
id: `war_art5_${state.turn}_${mid}_${attackerId}`,
attacker: mid,
defender: attackerId,
progress: 32,
playerDeployment: 0,
supply: 92,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true
})) {
spawnShockwave(attackerId, defBloc.color, 95);
}
}
activated++;
} else if (attackerId === state.playerId) {
defNation.army = clamp(defNation.army + 5);
pushMapAnimSafe({ type: 'arms', from: mid, to: defenderId, icons: ['🛡️', '⚔️', '📦'], ttl: 240, maxTtl: 240 });
const reach = canLaunchLandInvasion(mid, state.playerId);
if (!hasWarBetween(mid, state.playerId) && reach.allowed && activated < 2) {
if (pushWarSafe({
id: `pwar_art5_${state.turn}_${mid}`,
attacker: mid,
defender: state.playerId,
progress: 24,
playerDeployment: 45,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: false
})) {
member.hostileToPlayer = true;
spawnShockwave(state.playerId, defBloc.color, 95);
}
}
activated++;
} else {
defNation.army = clamp(defNation.army + 4);
activated++;
}
}
if (activated > 0) {
const headline = `ARTICLE 5 (${defBloc.name}) : Défense collective activée pour ${defNation.name}`;
addChronicle(`🛡️ ${headline} face à l’offensive de ${attNation.name} (${formatPluralFr(activated, 'puissance mobilisée', 'puissances mobilisées')}).`, 'war');
if (defenderId === state.playerId || attackerId === state.playerId) {
setTicker(`🛡️ ARTICLE 5 (${defBloc.name}) : ${formatPluralFr(activated, 'allié du bloc se mobilise', 'alliés du bloc se mobilisent')} !`);
}
}
return activated;
}
function isNationResourceProducer(nationId, resKey) {
const res = WORLD_MARKET_RESOURCES.find(r => r.id === resKey);
if (!res) return false;
const controlled = getControlledTerritories(nationId);
for (let i = 0; i < controlled.length; i++) {
const cid = controlled[i];
if (res.keyNations.includes(cid)) return true;
const d = COUNTRIES_MAP[cid];
if (d && d.specialty && res.producerRegex.test(d.specialty)) return true;
}
return false;
}
function registerLogisticsEvent(ev) {
if (!ev || !ev.id) return;
if (!Array.isArray(state.logisticsEvents)) state.logisticsEvents = [];
const turns = Math.max(1, ev.turnsLeft || ev.turns || 3);
const entry = {
id: ev.id,
title: ev.title || 'Perturbation logistique',
icon: ev.icon || '🌐',
kind: ev.kind || 'global',
straits: Array.isArray(ev.straits) ? [...ev.straits] : [],
continents: Array.isArray(ev.continents) ? [...ev.continents] : [],
nations: Array.isArray(ev.nations) ? [...ev.nations] : [],
severe: Boolean(ev.severe),
speedMult: typeof ev.speedMult === 'number' ? ev.speedMult : 1.0,
valueMult: typeof ev.valueMult === 'number' ? ev.valueMult : 1.0,
turnsLeft: turns,
tone: ev.tone || (ev.speedMult > 1 ? 'good' : ev.severe ? 'bad' : 'warn'),
source: ev.source || 'event'
};
const idx = state.logisticsEvents.findIndex(x => x.id === entry.id);
if (idx !== -1) state.logisticsEvents[idx] = entry;
else state.logisticsEvents.push(entry);
if (typeof markMapDirty === 'function') markMapDirty();
}
function getLogisticsEventsForRoute(aId, bId, mode, straitsUsed, transitCountries) {
const active = Array.isArray(state.logisticsEvents) ? state.logisticsEvents : [];
let speedMult = 1.0;
let valueMult = 1.0;
const labels = [];
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
for (let i = 0; i < active.length; i++) {
const ev = active[i];
if (!ev || ev.turnsLeft <= 0) continue;
let hit = false;
if (ev.kind === 'global') {
hit = true;
} else if (ev.kind === mode) {
if (ev.continents.length === 0 && ev.nations.length === 0) {
hit = true;
} else {
if (ev.nations.includes(aId) || ev.nations.includes(bId)) hit = true;
if (!hit && defA && ev.continents.includes(defA.continent)) hit = true;
if (!hit && defB && ev.continents.includes(defB.continent)) hit = true;
if (!hit && Array.isArray(transitCountries)) {
for (let ti = 0; ti < transitCountries.length; ti++) {
const td = COUNTRIES_MAP[transitCountries[ti]];
if (ev.nations.includes(transitCountries[ti]) || (td && ev.continents.includes(td.continent))) { hit = true; break; }
}
}
}
} else if (ev.kind === 'strait' && mode === 'sea' && Array.isArray(straitsUsed)) {
for (let si = 0; si < straitsUsed.length; si++) {
if (ev.straits.includes(straitsUsed[si])) { hit = true; break; }
}
}
if (hit) {
speedMult *= ev.speedMult;
valueMult *= ev.valueMult;
labels.push(`${ev.icon} ${ev.title}`);
}
}
if (state.energyCrisis && state.energyCrisis.active) {
speedMult *= 0.84;
valueMult *= 0.86;
labels.push('⚡ Pénurie Énergétique');
}
if (state.defcon <= 2) {
speedMult *= 0.82;
valueMult *= 0.85;
labels.push(`☢️ DEFCON ${state.defcon}`);
} else if (state.defcon === 3) {
speedMult *= 0.93;
}
return { speedMult: Math.max(0.35, Math.min(1.5, speedMult)), valueMult: Math.max(0.35, Math.min(1.5, valueMult)), labels };
}
function getWorldCrisisLogisticsSpec(crisisId) {
const map = {
suez_crisis: { id: 'wc_suez_crisis', title: 'Crise du Canal de Suez', icon: '🚢', kind: 'strait', straits: ['suez', 'bab_el_mandeb'], severe: true, speedMult: 0.66, valueMult: 0.72, turns: 4, tone: 'bad', source: 'crise' },
hormuz: { id: 'wc_hormuz', title: 'Crise du Détroit d’Ormuz', icon: '🛢️', kind: 'strait', straits: ['hormuz'], severe: true, speedMult: 0.65, valueMult: 0.72, turns: 4, tone: 'bad', source: 'crise' },
taiwan: { id: 'wc_taiwan', title: 'Blocus du Détroit de Taïwan', icon: '🚢', kind: 'strait', straits: ['taiwan'], severe: true, speedMult: 0.68, valueMult: 0.74, turns: 4, tone: 'bad', source: 'crise' },
east_asia_flashpoint: { id: 'wc_east_asia', title: 'Tensions Navales Mer de Chine', icon: '⚓', kind: 'strait', straits: ['taiwan'], severe: true, speedMult: 0.74, valueMult: 0.80, turns: 4, tone: 'warn', source: 'crise' },
bosphorus_blacksea: { id: 'wc_bosphorus', title: 'Crise du Bosphore & Mer Noire', icon: '🌾', kind: 'strait', straits: ['bosphorus'], severe: true, speedMult: 0.62, valueMult: 0.70, turns: 4, tone: 'bad', source: 'crise' },
eastern_front: { id: 'wc_eastern_front', title: 'Escalade Flanc Oriental (Rail/Ciel)', icon: '🚧', kind: 'rail', nations: ['RU', 'UA', 'BY', 'PL'], continents: ['EU'], severe: true, speedMult: 0.72, valueMult: 0.78, turns: 4, tone: 'bad', source: 'crise' },
na_mexico_shock: { id: 'wc_na_shock', title: 'Choc Douanier Amérique du Nord', icon: '🚂', kind: 'rail', continents: ['NA'], speedMult: 0.78, valueMult: 0.82, turns: 4, tone: 'warn', source: 'crise' },
tech_war: { id: 'wc_tech_war', title: 'Guerre Commerciale Aérienne & Puces', icon: '✈️', kind: 'air', continents: ['AS', 'NA'], speedMult: 0.80, valueMult: 0.82, turns: 4, tone: 'warn', source: 'crise' },
arctic_canada: { id: 'wc_arctic', title: 'Ouverture Routes Polaires Arctiques', icon: '🧊', kind: 'sea', continents: ['NA', 'EU'], speedMult: 1.14, valueMult: 1.12, turns: 4, tone: 'good', source: 'crise' }
};
return map[crisisId] || null;
}
function computePlayerMaterialSurplusRate(resId) {
  if (!state.started || !state.playerId) return 0;
  const res = WORLD_MARKET_RESOURCES.find(r => r.id === resId);
  if (!res) return 0;
  const controlled = typeof getControlledTerritories === 'function' ? getControlledTerritories(state.playerId) : [state.playerId];
  let prodCount = 0;
  for (let i = 0; i < controlled.length; i++) {
    const cid = controlled[i];
    const d = COUNTRIES_MAP && COUNTRIES_MAP[cid];
    const isMatch = res.keyNations.includes(cid) || Boolean(d && d.specialty && res.producerRegex.test(d.specialty));
    if (!isMatch) continue;
    const nat = state.nations && state.nations[cid];
    const weight = (cid !== state.playerId && nat && nat.vassalOf === state.playerId && !nat.annexedBy) ? 0.65 : 1.0;
    prodCount += weight;
  }
  let rate = prodCount > 0 ? (2.6 + Math.min(7.0, (prodCount - 1) * 1.8)) : 0.45;
  const corp = state.corporate;
  if (corp && Array.isArray(corp.companies)) {
    for (let i = 0; i < corp.companies.length; i++) {
      const c = corp.companies[i];
      if (!c || c.crashed) continue;
      const matches =
        (resId === 'oil' && c.sectorKey === 'energy')
        || (resId === 'chips' && c.sectorKey === 'tech')
        || (resId === 'rareEarths' && (c.sectorKey === 'industry' || c.sectorKey === 'energy'))
        || (resId === 'grain' && c.sectorKey === 'industry');
      if (matches) {
        const eff = (c.distress && c.distress.level === 'strain') ? 0.45 : 1.0;
        rate += ((c.size || 45) / 56) * 1.15 * eff;
      }
    }
  }
  if (resId === 'rareEarths' && state.spaceProgram && Array.isArray(state.spaceProgram.completedStages) && state.spaceProgram.completedStages.includes('asteroid_mining')) {
    rate += 3.8;
  }
  return Math.round(rate * 10) / 10;
}

function getAutoSellThreshold(resId) {
  const m = ensureMarketSurplusState();
  const isUra = resId === 'uranium';
  const defVal = isUra ? 65 : 60;
  const raw = m.autoSellThresholds && typeof m.autoSellThresholds[resId] === 'number'
    ? m.autoSellThresholds[resId]
    : defVal;
  return clamp(Math.round(raw), isUra ? 20 : 15, isUra ? 95 : 110);
}

function ensureMarketSurplusState() {
  if (!state.market) state.market = createDefaultMarket();
  const m = state.market;
  if (!m.stockpiles || typeof m.stockpiles !== 'object') {
    m.stockpiles = { oil: 0, chips: 0, grain: 0, rareEarths: 0 };
  }
  if (!m.autoSell || typeof m.autoSell !== 'object') {
    m.autoSell = { oil: false, chips: false, grain: false, rareEarths: false, uranium: false };
  }
  if (!m.autoSellThresholds || typeof m.autoSellThresholds !== 'object') {
    m.autoSellThresholds = { oil: 60, chips: 60, grain: 60, rareEarths: 60, uranium: 65 };
  }
  ['oil', 'chips', 'grain', 'rareEarths', 'uranium'].forEach(k => {
    const defVal = k === 'uranium' ? 65 : 60;
    if (typeof m.autoSellThresholds[k] !== 'number' || !Number.isFinite(m.autoSellThresholds[k])) {
      m.autoSellThresholds[k] = defVal;
    }
  });
  if (!m.lastInflows || typeof m.lastInflows !== 'object') {
    m.lastInflows = { oil: 0, chips: 0, grain: 0, rareEarths: 0 };
  }
  if (typeof m.totalSoldBud !== 'number' || !Number.isFinite(m.totalSoldBud)) m.totalSoldBud = 0;
  if (!Array.isArray(m.exportRoutes)) m.exportRoutes = [];

  if (!m._surplusSeeded && state.started && state.playerId) {
    WORLD_MARKET_RESOURCES.forEach(res => {
      const cur = Number(m.stockpiles[res.id]) || 0;
      if (cur <= 0) {
        const rate = computePlayerMaterialSurplusRate(res.id);
        m.stockpiles[res.id] = Math.round(clamp(rate * 3.5, 4, 30) * 10) / 10;
      }
    });
    m._surplusSeeded = true;
  }
  return m;
}

const MATERIAL_BUYER_PROFILES = {
  oil: {
    majorImporters: ['DE', 'JP', 'KR', 'FR', 'IT', 'IN', 'CN', 'ES', 'PL', 'TR', 'NL', 'BE', 'TH', 'PH', 'PK', 'TW', 'SE', 'CH', 'AT', 'CZ', 'GR', 'PT', 'UK', 'ZA', 'MA', 'CL', 'SG', 'VN', 'ID'],
    majorExporters: ['SA', 'RU', 'AE', 'QA', 'KW', 'IQ', 'NO', 'IR', 'VE', 'LY', 'DZ', 'NG', 'AO', 'KZ', 'OM', 'AZ', 'GY'],
    reason: 'Importateur énergétique & raffinage'
  },
  chips: {
    majorImporters: ['US', 'DE', 'FR', 'UK', 'CN', 'JP', 'KR', 'IT', 'CA', 'IN', 'SE', 'CH', 'NL', 'ES', 'PL', 'BR', 'MX', 'AU', 'SG', 'IL', 'TR', 'AE', 'SA', 'AT', 'BE', 'CZ', 'FI'],
    majorExporters: ['TW'],
    reason: 'Industrie haute technologie & IA'
  },
  grain: {
    majorImporters: ['EG', 'JP', 'KR', 'CN', 'DZ', 'MA', 'SA', 'AE', 'ID', 'MX', 'NG', 'IT', 'ES', 'UK', 'DE', 'TR', 'PH', 'IR', 'IQ', 'PK', 'BD', 'ET', 'KE', 'VN', 'PE', 'CO', 'ZA', 'TN', 'LY', 'PT', 'GR'],
    majorExporters: ['UA', 'AR', 'CA', 'AU', 'RU', 'US', 'BR', 'FR'],
    reason: 'Sécurité alimentaire & agroalimentaire'
  },
  rareEarths: {
    majorImporters: ['US', 'DE', 'JP', 'KR', 'FR', 'UK', 'IT', 'SE', 'NL', 'CH', 'TW', 'IN', 'PL', 'ES', 'CA', 'TR', 'IL', 'SG', 'CZ', 'AT', 'BE', 'FI', 'NO', 'BR'],
    majorExporters: ['CD', 'GL', 'NC', 'AU', 'CL', 'BO'],
    reason: 'Défense, batteries & industrie spatiale'
  },
  uranium: {
    majorImporters: ['FR', 'US', 'CN', 'JP', 'KR', 'UK', 'IN', 'RU', 'ES', 'SE', 'FI', 'BE', 'CZ', 'SK', 'HU', 'UA', 'PK', 'BR', 'AR', 'AE', 'TR', 'EG', 'PL', 'SA', 'CH', 'RO', 'BG', 'ZA', 'MX', 'CA'],
    majorExporters: ['KZ', 'NA', 'NE', 'UZ', 'AU'],
    reason: 'Parc nucléaire civil & énergie atomique'
  }
};

function pickCoherentMaterialBuyer(resId, deterministic = false) {
  if (!state.started || !state.playerId || !state.nations) return null;
  const prof = MATERIAL_BUYER_PROFILES[resId] || MATERIAL_BUYER_PROFILES.oil;
  const m = ensureMarketSurplusState();
  const activeRoutes = Array.isArray(m.exportRoutes) ? m.exportRoutes : [];
  const pBloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
  const candidates = [];

  for (const nid in state.nations) {
    if (!nid || nid === state.playerId) continue;
    const n = state.nations[nid];
    const def = COUNTRIES_MAP && COUNTRIES_MAP[nid];
    if (!n || !def) continue;
    if (typeof isNationConquered === 'function' && isNationConquered(n)) continue;
    if (typeof isAtWarWithPlayer === 'function' && isAtWarWithPlayer(nid)) continue;
    if (n.hostileToPlayer || n.tradeEmbargo) continue;
    const rel = n.relWithPlayer ?? 50;
    if (rel < 20) continue;

    const econ = n.economy ?? 50;
    let score = econ * 0.55 + (rel - 50) * 0.45;
    const isMajorImporter = prof.majorImporters.includes(nid);
    const isMajorExporter = prof.majorExporters.includes(nid);
    const isProducer = resId !== 'uranium' && typeof isNationResourceProducer === 'function' && isNationResourceProducer(nid, resId);

    if (isMajorImporter) score += 44;
    if (isMajorExporter) score -= 38;
    else if (isProducer) score -= 18;

    if (resId === 'uranium') {
      const hasNucCivil = isMajorImporter || Boolean(n.hasNukes || n.nuclearProgram || (def.specialty && /nucléaire|énergie|industrie|défense/i.test(def.specialty)));
      if (hasNucCivil) score += 26;
      else score -= 35;
      if (rel < 38) score -= 22;
    } else if (resId === 'chips') {
      if (econ >= 65) score += 16;
      else if (econ < 42) score -= 24;
    } else if (resId === 'oil' || resId === 'rareEarths') {
      if (econ >= 60) score += 12;
    }

    if (n.allyWithPlayer) score += 26;
    if (n.defensePactWithPlayer) score += 10;
    if (n.tradeWithPlayer) score += 18;
    if (n.openSkies) score += 8;
    if (n.vassalOf === state.playerId) score += 14;
    const nBloc = typeof getNationBloc === 'function' ? getNationBloc(nid) : null;
    if (pBloc && nBloc && pBloc.id === nBloc.id) score += 12;

    if (def.tier === 'superpuissance') score += 12;
    else if (def.tier === 'grande') score += 9;
    else if (def.tier === 'majeure') score += 6;
    else if (def.tier === 'regionale') score += 3;

    // Encourage opening new coherent routes with distinct buyers instead of overwriting the same line
    const sameMatRoute = activeRoutes.find(r => r.b === nid && r.resId === resId);
    const anyRoute = activeRoutes.find(r => r.b === nid);
    if (sameMatRoute) score -= 45;
    else if (anyRoute) score -= 28;

    if (!deterministic) score += Math.random() * 7;

    let specificReason = prof.reason;
    if (n.allyWithPlayer) specificReason = `Allié · ${prof.reason}`;
    else if (n.tradeWithPlayer) specificReason = `Partenaire commercial · ${prof.reason}`;
    else if (isMajorImporter) specificReason = prof.reason;
    else specificReason = `Demande industrielle (${getNationDisplayName(nid)})`;

    candidates.push({
      id: nid,
      name: getNationDisplayName(nid),
      reason: specificReason,
      score,
      rel,
      allied: Boolean(n.allyWithPlayer),
      trade: Boolean(n.tradeWithPlayer)
    });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0];
}

function pickCoherentTransportMode(fromId, toId, resId) {
  const defA = COUNTRIES_MAP && COUNTRIES_MAP[fromId];
  const defB = COUNTRIES_MAP && COUNTRIES_MAP[toId];
  const nB = state.nations && state.nations[toId];
  if (!defA || !defB || !defA.capXY || !defB.capXY) {
    return { mode: 'air', icon: '✈️', label: 'Avion cargo', reason: 'Fret aérien international' };
  }
  const isIslandA = !Array.isArray(defA.landNeighbors) || defA.landNeighbors.length === 0;
  const isIslandB = !Array.isArray(defB.landNeighbors) || defB.landNeighbors.length === 0;
  const eitherLandlocked = Boolean(defA.isLandlocked || defB.isLandlocked);
  const directLand = Array.isArray(defA.landNeighbors) && defA.landNeighbors.includes(toId);
  const sameLandmass = defA.continent === defB.continent
    || (['EU', 'AS', 'ME'].includes(defA.continent) && ['EU', 'AS', 'ME'].includes(defB.continent))
    || (['NA', 'SA'].includes(defA.continent) && ['NA', 'SA'].includes(defB.continent));
  const dx = typeof shortestWrappedDeltaX === 'function'
    ? shortestWrappedDeltaX(defA.capXY[0], defB.capXY[0])
    : (defB.capXY[0] - defA.capXY[0]);
  const dist = Math.hypot(dx, defB.capXY[1] - defA.capXY[1]);
  const hasSeaPorts = !eitherLandlocked && (typeof getNationPortsXY !== 'function' || (getNationPortsXY(fromId).length > 0 && getNationPortsXY(toId).length > 0));
  const airspaceClosed = Boolean(nB && nB.airspaceClosed);

  let hasValidLandPath = false;
  if (!isIslandA && !isIslandB && sameLandmass) {
    if (directLand) {
      hasValidLandPath = true;
    } else if (typeof computeLandTransitPath === 'function') {
      const lp = computeLandTransitPath(fromId, toId, true, null, false);
      if (lp && Array.isArray(lp.ids) && lp.ids.length >= 2 && (eitherLandlocked || lp.geoDist <= Math.max(310, dist * 2.15))) {
        hasValidLandPath = true;
      }
    } else if (dist <= 220) {
      hasValidLandPath = true;
    }
  }

  // Helper to verify rail geometry passes the strict zero-water check on the map
  const canRenderRailRoute = () => {
    if (!hasValidLandPath) return false;
    if (typeof buildTradeRouteGeometry === 'function') {
      try {
        const testGeom = buildTradeRouteGeometry(fromId, toId, true, null, null, 'rail');
        if (!testGeom || testGeom.mode !== 'rail') return false;
      } catch (_) {
        return false;
      }
    }
    return true;
  };

  // 1) High-value lightweight semiconductors: air over medium/long distance, rail only for nearby neighbors
  if (resId === 'chips') {
    if ((directLand || dist <= 130) && canRenderRailRoute()) {
      return { mode: 'rail', icon: '🚂', label: 'Train de fret express', reason: 'Corridor ferroviaire direct haute tech' };
    }
    if (!airspaceClosed) {
      return { mode: 'air', icon: '✈️', label: 'Avion cargo express', reason: 'Pont aérien semi-conducteurs haute valeur' };
    }
    if (canRenderRailRoute()) return { mode: 'rail', icon: '🚂', label: 'Train de fret', reason: 'Corridor ferroviaire transcontinental' };
    return { mode: 'sea', icon: '🚢', label: 'Porte-conteneurs', reason: 'Ligne maritime électronique' };
  }

  // 2) Overland same-landmass bulk & strategic materials -> Train de fret!
  if ((directLand || eitherLandlocked || dist <= 235) && canRenderRailRoute()) {
    const railReasons = {
      oil: 'Train-citerne ferroviaire transcontinental',
      grain: 'Train céréalier terrestre',
      rareEarths: 'Convoi ferroviaire de minerais critiques',
      uranium: 'Convoi ferroviaire nucléaire escorté'
    };
    return { mode: 'rail', icon: '🚂', label: 'Train de fret', reason: railReasons[resId] || 'Corridor ferroviaire direct' };
  }

  // 3) Landlocked buyer/seller without land rail path -> Air cargo!
  if (!hasSeaPorts) {
    return {
      mode: 'air',
      icon: '✈️',
      label: 'Avion cargo',
      reason: resId === 'uranium' ? 'Pont aérien nucléaire sécurisé' : 'Pont aérien longue distance (pays enclavé)'
    };
  }

  // 4) Uranium over very long distance or Open Skies -> secure airlift; coastal medium-long -> specialized sea vessel
  if (resId === 'uranium' && !airspaceClosed && (dist > 300 || (nB && nB.openSkies))) {
    return { mode: 'air', icon: '✈️', label: 'Avion cargo sécurisé', reason: 'Pont aérien nucléaire certifié AIEA' };
  }

  // 5) Overseas / intercontinental bulk -> Cargo / Tanker ship!
  const seaMeta = {
    oil: { label: 'Pétrolier maritime', reason: 'Route maritime pétrolière intercontinentale' },
    grain: { label: 'Vraquier céréalier', reason: 'Route maritime céréalière internationale' },
    rareEarths: { label: 'Minéralier maritime', reason: 'Corridor maritime des terres rares' },
    uranium: { label: 'Navire spécialisé nucléaire', reason: 'Convoi maritime certifié combustible nucléaire' }
  }[resId] || { label: 'Cargo maritime', reason: 'Corridor maritime commercial' };
  return { mode: 'sea', icon: '🚢', label: seaMeta.label, reason: seaMeta.reason };
}

function getSurplusSaleQuote(resId, mode) {
  const m = ensureMarketSurplusState();
  if (resId === 'uranium') {
    const ds = typeof ensureDefconSystem === 'function' ? ensureDefconSystem() : state.defconSystem;
    const curStock = ds && ds.materials ? (Number(ds.materials.uranium) || 0) : 0;
    const safetyFloor = 10;
    const sellable = Math.max(0, Math.round((curStock - safetyFloor) * 10) / 10);
    const qty = mode === 'all' ? sellable : Math.min(20, sellable);
    const defconScarcity = 1 + Math.max(0, 5 - (state.defcon || 5)) * 0.12;
    const priceIdx = Math.round(105 * defconScarcity + ((m.oil || 100) - 100) * 0.25);
    const budGain = qty >= 5 ? Math.round((qty / 20) * (priceIdx / 100) * 3.2 * 10) / 10 : 0;
    const pibGain = qty >= 5 ? Math.round((qty / 20) * (priceIdx / 100) * 0.8 * 10) / 10 : 0;
    return {
      resId: 'uranium',
      icon: '☢️',
      name: 'Minerai d’Uranium',
      stock: curStock,
      sellable,
      qty,
      minQty: 10,
      priceIdx,
      budGain,
      pibGain,
      canSell: qty >= 10
    };
  }

  const res = WORLD_MARKET_RESOURCES.find(r => r.id === resId);
  if (!res) return null;
  const curStock = Math.round((Number(m.stockpiles[resId]) || 0) * 10) / 10;
  const qty = mode === 'all' ? curStock : Math.min(15, curStock);
  const priceIdx = Math.round(m[resId] ?? 100);
  const priceMult = priceIdx / 100;
  const budGain = qty >= 10 ? Math.round((qty / 15) * priceMult * 2.4 * 10) / 10 : 0;
  const pibGain = qty >= 10 ? Math.round((qty / 15) * priceMult * 0.65 * 10) / 10 : 0;
  return {
    resId,
    icon: res.icon,
    name: res.name,
    stock: curStock,
    sellable: curStock,
    qty,
    minQty: 10,
    priceIdx,
    budGain,
    pibGain,
    canSell: qty >= 10
  };
}

function getConcernedCompaniesForMaterial(resId) {
  if (!state.corporate || !Array.isArray(state.corporate.companies)) return [];
  const sectorMap = {
    oil: ['energy'],
    chips: ['tech'],
    grain: ['industry'],
    rareEarths: ['industry', 'energy'],
    uranium: ['energy', 'defense']
  };
  const regexMap = {
    oil: /pétrole|hydrocarb|gaz|énergie|total|exxon|shell|aramco|bp|eni|raffin/i,
    chips: /tech|puce|semi|numér|ia|micro|elec|asml|tsmc|nvidia|intel|samsung|mistral/i,
    grain: /agri|agro|céréal|aliment|danone|nestl|cargill|industr/i,
    rareEarths: /mines|métal|terres rares|lithium|cobalt|batter|aéro|industr|énergie/i,
    uranium: /nuclé|uran|atome|orano|edf|énergie|défense|armement|airbus|safran|thales/i
  };
  const sectors = sectorMap[resId] || ['industry'];
  const rx = regexMap[resId] || null;
  let matched = state.corporate.companies.filter(c => {
    if (!c || c.crashed) return false;
    if (sectors.includes(c.sectorKey)) return true;
    const text = `${c.name || ''} ${c.sector || ''}`;
    return Boolean(rx && rx.test(text));
  });
  // Fallback for grain if a country has luxury/consumer instead of industry
  if (matched.length === 0 && resId === 'grain') {
    matched = state.corporate.companies.filter(c => c && !c.crashed && (c.sectorKey === 'luxury' || c.sectorKey === 'energy'));
  }
  return matched;
}

function applySurplusSaleCompanyBoost(resId, qty, priceIdx) {
  if (!state.corporate || !Array.isArray(state.corporate.companies)) return null;
  const targets = getConcernedCompaniesForMaterial(resId);
  if (targets.length === 0) return null;
  const prevPts = state.corporate.points;
  const scale = clamp(((Number(qty) || 15) / 15) * ((Number(priceIdx) || 100) / 100), 0.65, 2.2);
  const splitMult = targets.length > 2 ? 0.76 : targets.length === 2 ? 0.88 : 1.0;
  const baseSizeGain = 1.6 * scale * splitMult;
  const baseReachGain = 1.3 * scale * splitMult;
  const baseShareGain = 0.9 * scale * splitMult;
  const boostTurns = Math.min(5, Math.max(3, Math.round(2.2 + scale)));
  const boosted = [];
  const curTurn = state.turn || 0;

  for (let i = 0; i < targets.length; i++) {
    const c = targets[i];
    const oldSize = c.size || 50;
    const oldReach = c.globalReach || 35;
    const highDim = oldSize >= 80 ? 0.55 : oldSize >= 68 ? 0.78 : 1.0;
    const sameTurnDim = (c.lastSaleBoost && c.lastSaleBoost.turn === curTurn) ? 0.50 : 1.0;
    const dim = highDim * sameTurnDim;
    const sizeGain = Math.round(baseSizeGain * dim * 10) / 10;
    const reachGain = Math.round(baseReachGain * dim * 10) / 10;
    const shareGain = Math.round(baseShareGain * dim * 10) / 10;
    c.size = clamp(Math.round((oldSize + sizeGain) * 10) / 10, 10, 100);
    c.lastDelta = Math.round((c.size - oldSize) * 10) / 10;
    c.globalReach = clamp(Math.round((oldReach + reachGain) * 10) / 10, 5, 100);
    c.lastReachDelta = Math.round((c.globalReach - oldReach) * 10) / 10;
    c.marketShare = clamp(Math.round(((c.marketShare || 25) + shareGain) * 10) / 10, 8, 72);
    c.exportBoostTurns = Math.max(c.exportBoostTurns || 0, boostTurns);
    c.lastSaleBoost = { turn: curTurn, resId, deltaSize: c.lastDelta, deltaReach: c.lastReachDelta };
    if (c.distress && c.distress.level === 'strain') {
      c.distress.turns = Math.max(0, (c.distress.turns || 1) - 1);
      if (c.distress.turns <= 0) c.distress = null;
    }
    boosted.push({ id: c.id, name: c.name, icon: c.icon || '🏢', deltaSize: c.lastDelta, deltaReach: c.lastReachDelta });
  }

  const confGain = Math.round(1.1 * scale * 10) / 10;
  state.corporate.confidence = clamp(Math.round(((state.corporate.confidence || 55) + confGain) * 10) / 10, 12, 100);
  if (typeof recomputeCorporateIndex === 'function') recomputeCorporateIndex(prevPts);
  return { boosted, sizeGain: Math.round(baseSizeGain * 10) / 10, reachGain: Math.round(baseReachGain * 10) / 10, boostTurns, confGain };
}

function sellSurplusMaterial(resId, mode, silent) {
  if (!state.started || state.ended) return false;
  const m = ensureMarketSurplusState();
  const quote = getSurplusSaleQuote(resId, mode === 'all' ? 'all' : 'lot');
  if (!quote || !quote.canSell) {
    if (!silent) {
      showToast('Surplus insuffisant', `Il faut au moins ${quote ? quote.minQty : 10} u. vendables pour conclure un lot d’exportation.`, 'info', '📦', 3200);
    }
    return false;
  }

  const buyer = pickCoherentMaterialBuyer(resId, false);
  const transport = buyer ? pickCoherentTransportMode(state.playerId, buyer.id, resId) : null;

  if (resId === 'uranium') {
    const ds = typeof ensureDefconSystem === 'function' ? ensureDefconSystem() : state.defconSystem;
    if (!ds || !ds.materials) return false;
    ds.materials.uranium = Math.max(0, Math.round((ds.materials.uranium - quote.qty) * 10) / 10);
    if (ds.armsRace && ds.armsRace.iaeaPressure > 0) {
      ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure - 2, 0, 100);
    }
  } else {
    m.stockpiles[resId] = Math.max(0, Math.round(((m.stockpiles[resId] || 0) - quote.qty) * 10) / 10);
    // Selling large surplus slightly eases global commodity tension
    const ease = Math.min(8, Math.max(2, Math.round(quote.qty / 10)));
    const prevIdx = m[resId] || 100;
    m[resId] = Math.max(55, prevIdx - ease);
    if (m.deltas) m.deltas[resId] = (m.deltas[resId] || 0) - ease;
  }

  addStatFloat('bud', quote.budGain);
  addStatFloat('pib', quote.pibGain);
  m.totalSoldBud = Math.round(((m.totalSoldBud || 0) + quote.budGain) * 10) / 10;

  const corpBoost = applySurplusSaleCompanyBoost(resId, quote.qty, quote.priceIdx);

  let createdRoute = null;
  if (buyer && transport) {
    if (!Array.isArray(m.exportRoutes)) m.exportRoutes = [];
    const existingIdx = m.exportRoutes.findIndex(r => r && r.a === state.playerId && r.b === buyer.id && r.mode === transport.mode);
    const routeRec = {
      id: `exp_${resId}_${buyer.id}_${Date.now().toString(36).slice(-4)}`,
      a: state.playerId,
      b: buyer.id,
      mode: transport.mode,
      resId,
      resIcon: quote.icon,
      resName: quote.name,
      qty: quote.qty,
      buyerName: buyer.name,
      buyerReason: buyer.reason,
      routeReason: transport.reason,
      transportIcon: transport.icon,
      transportLabel: transport.label,
      turnsLeft: 18,
      createdTurn: state.turn || 0
    };
    if (existingIdx >= 0) {
      m.exportRoutes[existingIdx] = routeRec;
    } else {
      m.exportRoutes.unshift(routeRec);
      if (m.exportRoutes.length > 10) m.exportRoutes.length = 10;
    }
    createdRoute = routeRec;
    const bn = state.nations && state.nations[buyer.id];
    if (bn) bn.relWithPlayer = clamp((bn.relWithPlayer ?? 50) + 2);
    if (typeof markMapDirty === 'function') markMapDirty();
    if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
  }

  if (!silent) {
    SFX.click();
    const corpTxt = corpBoost && corpBoost.boosted.length > 0
      ? ` · 🏢 ${corpBoost.boosted.map(b => `${b.name} (+${b.deltaSize.toFixed(1)} perf.)`).join(', ')}`
      : '';
    const routeTxt = createdRoute
      ? ` · ${createdRoute.transportIcon} ${createdRoute.transportLabel} → ${createdRoute.buyerName} (${createdRoute.buyerReason})`
      : '';
    const msg = `📦 EXPORT ${quote.icon} ${quote.name} : ${quote.qty.toFixed(1)} u. (indice ${quote.priceIdx}) → +${quote.budGain.toFixed(1)} % Bud, +${quote.pibGain.toFixed(1)} % PIB${corpTxt}${routeTxt}.`;
    setTicker(msg);
    addChronicle(msg, 'good');
    const toastBody = createdRoute
      ? `${quote.qty.toFixed(1)} u. → ${createdRoute.buyerName} (${createdRoute.transportIcon} ${createdRoute.transportLabel}) · +${quote.budGain.toFixed(1)} % Bud${corpTxt}.`
      : `${quote.qty.toFixed(1)} u. → +${quote.budGain.toFixed(1)} % Bud · +${quote.pibGain.toFixed(1)} % PIB${corpTxt}.`;
    showToast(`💰 Export ${quote.name}${createdRoute ? ` → ${createdRoute.buyerName}` : ''}`, toastBody, 'good', createdRoute ? createdRoute.transportIcon : quote.icon, 4600);
    if (typeof updateAllHUD === 'function') updateAllHUD();
    if (typeof renderNationEconomy === 'function') renderNationEconomy();
    if (typeof renderNationSummaryStrip === 'function') renderNationSummaryStrip();
    if (resId === 'uranium' && typeof renderDefconHubModal === 'function') renderDefconHubModal();
  }
  return true;
}

function toggleAutoSellMaterial(resId) {
  const m = ensureMarketSurplusState();
  if (!(resId in m.autoSell)) return;
  SFX.click();
  m.autoSell[resId] = !m.autoSell[resId];
  const thr = getAutoSellThreshold(resId);
  const label = resId === 'uranium' ? 'Uranium' : (WORLD_MARKET_RESOURCES.find(r => r.id === resId)?.name || resId);
  setTicker(`🤖 AUTO-VENTE ${label.toUpperCase()} : ${m.autoSell[resId] ? `Activée (seuil ≥ ${thr} u.)` : 'Désactivée'}.`);
  if (typeof renderNationEconomy === 'function') renderNationEconomy();
}

function setAutoSellThreshold(resId, val) {
  const m = ensureMarketSurplusState();
  if (!(resId in m.autoSellThresholds)) return;
  const isUra = resId === 'uranium';
  const clamped = clamp(Math.round(Number(val) || (isUra ? 65 : 60)), isUra ? 20 : 15, isUra ? 95 : 110);
  m.autoSellThresholds[resId] = clamped;
  SFX.click();
  const label = isUra ? 'Uranium' : (WORLD_MARKET_RESOURCES.find(r => r.id === resId)?.name || resId);
  setTicker(`🤖 SEUIL AUTO-VENTE ${label.toUpperCase()} : fixé à ${clamped} u.${m.autoSell[resId] ? ' (actif)' : ' (activez Auto pour déclencher)'}.`);
  if (typeof renderNationEconomy === 'function') renderNationEconomy();
}

function toggleAllAutoSell() {
  const m = ensureMarketSurplusState();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  const keys = noNukes ? ['oil', 'chips', 'grain', 'rareEarths'] : ['oil', 'chips', 'grain', 'rareEarths', 'uranium'];
  const allOn = keys.every(k => Boolean(m.autoSell[k]));
  const nextVal = !allOn;
  keys.forEach(k => { m.autoSell[k] = nextVal; });
  SFX.click();
  setTicker(`🤖 AUTO-VENTE GLOBALE : ${nextVal ? 'Activée sur toutes les ressources selon vos seuils' : 'Désactivée sur toutes les ressources'}.`);
  if (typeof renderNationEconomy === 'function') renderNationEconomy();
}

function setGlobalAutoSellThreshold(val) {
  const m = ensureMarketSurplusState();
  const num = Math.round(Number(val) || 60);
  ['oil', 'chips', 'grain', 'rareEarths'].forEach(k => {
    m.autoSellThresholds[k] = clamp(num, 15, 110);
  });
  m.autoSellThresholds.uranium = clamp(Math.max(20, num), 20, 95);
  SFX.click();
  setTicker(`🤖 SEUIL GLOBAL D’AUTO-VENTE : fixé à ${clamp(num, 15, 110)} u. pour toutes les ressources.`);
  if (typeof renderNationEconomy === 'function') renderNationEconomy();
}

function updateWorldMarketMonthly() {
const m = ensureMarketSurplusState();
const prev = {
oil: m.oil,
chips: m.chips,
grain: m.grain,
rareEarths: m.rareEarths
};
const deltas = { oil: 0, chips: 0, grain: 0, rareEarths: 0 };
let totalMarketBud = 0;
let totalMarketPib = 0;
let totalMarketPouvDrag = 0;
const autoSoldList = [];
WORLD_MARKET_RESOURCES.forEach(res => {
let pressure = 0;
res.straits.forEach(sid => {
if (state.straitBlockades && state.straitBlockades[sid]) {
pressure += 20;
}
if (Array.isArray(state.logisticsEvents)) {
for (let li = 0; li < state.logisticsEvents.length; li++) {
const lev = state.logisticsEvents[li];
if (lev && lev.turnsLeft > 0 && lev.straits && lev.straits.includes(sid)) {
pressure += lev.severe ? 16 : 9;
}
}
}
});
if (Array.isArray(state.logisticsEvents)) {
for (let li = 0; li < state.logisticsEvents.length; li++) {
const lev = state.logisticsEvents[li];
if (!lev || lev.turnsLeft <= 0) continue;
if (lev.kind === 'global') pressure += lev.tone === 'good' ? -8 : 10;
else if ((lev.kind === 'rail' || lev.kind === 'air') && lev.severe) pressure += 5;
}
}
let warHits = 0;
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if (res.keyNations.includes(w.attacker) || res.keyNations.includes(w.defender)) {
warHits++;
}
}
let embargoHits = 0;
for (let ki = 0; ki < res.keyNations.length; ki++) {
const kn = state.nations && state.nations[res.keyNations[ki]];
if (kn && (kn.tradeEmbargo || kn.airspaceClosed)) embargoHits++;
}
pressure += Math.min(30, warHits * 11) + Math.min(18, embargoHits * 6);
if (state.defcon <= 2) pressure += 8;
else if (state.defcon === 3) pressure += 4;
const cur = m[res.id] || 100;
const target = Math.max(55, Math.min(198, 100 + pressure + Math.round((Math.random() - 0.5) * 8)));
const next = Math.max(50, Math.min(200, Math.round(cur + (target - cur) * 0.38)));
m[res.id] = next;
deltas[res.id] = next - (prev[res.id] || 100);
if (next > 132) {
const playerProduces = isNationResourceProducer(state.playerId, res.id);
if (playerProduces) {
totalMarketBud += 0.40;
totalMarketPib += 0.30;
} else {
totalMarketPouvDrag += 0.55;
}
if ((prev[res.id] || 100) <= 132) {
publishNewsArticle(
'MARCHÉ MONDIAL',
`Flambée du cours : ${res.icon} ${res.name} atteint l’indice ${next}`,
`Les tensions géopolitiques propulsent l’indice mondial (${res.name}) au-dessus de 132. Les pays producteurs engrangent des recettes exceptionnelles tandis que les importateurs subissent l’inflation.`,
next >= 160
);
}
}

// Accumulation mensuelle du surplus de matériaux
const inflow = computePlayerMaterialSurplusRate(res.id);
m.lastInflows[res.id] = inflow;
m.stockpiles[res.id] = clamp(Math.round(((m.stockpiles[res.id] || 0) + inflow) * 10) / 10, 0, 120);
const resThreshold = getAutoSellThreshold(res.id);
if (m.autoSell[res.id] && m.stockpiles[res.id] >= resThreshold) {
  if (sellSurplusMaterial(res.id, 'lot', true)) {
    autoSoldList.push(`${res.icon} ${res.name}`);
  }
}
});
// Auto-vente optionnelle du surplus d'uranium selon le seuil configuré
const uraThreshold = getAutoSellThreshold('uranium');
if (m.autoSell.uranium && state.defconSystem && state.defconSystem.materials && (state.defconSystem.materials.uranium || 0) >= uraThreshold) {
  if (sellSurplusMaterial('uranium', 'lot', true)) {
    autoSoldList.push('☢️ Uranium');
  }
}
if (autoSoldList.length > 0) {
  addChronicle(`🤖 AUTO-VENTE SURPLUS : lots exportés automatiquement (${autoSoldList.join(', ')}) au franchissement de vos seuils.`, 'good');
}
// Mise à jour mensuelle des corridors d'exportation de surplus
if (Array.isArray(m.exportRoutes) && m.exportRoutes.length > 0) {
  m.exportRoutes = m.exportRoutes.filter(er => {
    if (!er || !er.b || er.a !== state.playerId) return false;
    er.turnsLeft = (er.turnsLeft || 0) - 1;
    if (er.turnsLeft <= 0) return false;
    const bn = state.nations && state.nations[er.b];
    if (!bn || (typeof isNationConquered === 'function' && isNationConquered(bn))) return false;
    if (bn.hostileToPlayer || bn.tradeEmbargo || (typeof isAtWarWithPlayer === 'function' && isAtWarWithPlayer(er.b))) return false;
    return true;
  });
}
if (totalMarketBud > 0) addStatFloat('bud', Math.min(0.85, totalMarketBud));
if (totalMarketPib > 0) addStatFloat('pib', Math.min(0.65, totalMarketPib));
if (totalMarketPouvDrag > 0) addStatFloat('pouv', -Math.min(1.20, totalMarketPouvDrag));
m.deltas = deltas;
}
function buildMarketStripHTML() {
const m = state.market || createDefaultMarket();
return `
<div class="market-strip" aria-label="Indices du Marché Mondial des Ressources">
            ${WORLD_MARKET_RESOURCES.map(res => {
const val = Math.round(m[res.id] ?? 100);
const d = (m.deltas && m.deltas[res.id]) || 0;
const isProd = state.started && isNationResourceProducer(state.playerId, res.id);
const cls = val >= 160 ? 'crisis' : val > 135 ? 'spike' : '';
const barColor = val >= 160 ? '#FF453A' : val > 135 ? '#FF9F0A' : val < 85 ? '#30D158' : '#38BDF8';
const pct = Math.max(5, Math.min(100, Math.round(((val - 50) / 150) * 100)));
const trendTxt = d > 0 ? `+${d}` : d < 0 ? `${d}` : '=';
const effectNote = val > 135
? (isProd ? '✅ Producteur : +Bud / +PIB' : '⚠️ Importateur : inflation (-Pouv)')
: (isProd ? 'Producteur souverain' : 'Cours équilibré');
return `
<div class="market-card ${cls}" title="${res.desc}">
<div class="market-card-top">
<span>${res.icon} ${res.name}</span>
<span class="market-idx-val tabular" style="color:${barColor}">${val} <small style="font-size:10px;opacity:0.8">(${trendTxt})</small></span>
</div>
<div class="market-bar-track"><div class="market-bar-fill" style="width:${pct}%;background:${barColor}"></div></div>
<div class="market-card-note">${effectNote}</div>
</div>
              `;
}).join('')}
</div>
        `;
}
function playerHasSpaceportBonus() {
const controlled = getControlledTerritories(state.playerId);
return controlled.some(cid => SPACEPORT_BONUS_IDS.includes(cid));
}
function getSpaceProgramBonuses() {
const sp = ensureSpaceProgram();
const tb = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
let costMult = tb ? tb.spaceCostMult : 1.0;
let monthsSaved = tb ? tb.spaceMonthsSaved : 0;
const labels = [];
if (playerHasSpaceportBonus()) {
costMult *= 0.80;
labels.push('🚀 Port Spatial (-20 % coût)');
}
if (tb && tb.spaceCostMult < 1) {
labels.push(`🚀 Techs Spatiales (-${Math.round((1 - tb.spaceCostMult) * 100)} % coût)`);
}
if (tb && tb.spaceMonthsSaved > 0) {
labels.push(`🌌 Propulsion & Orbite (-${tb.spaceMonthsSaved} mois)`);
}
if (sp.satellites.includes('sat_telescope')) {
monthsSaved += 1;
labels.push('🔭 Télescope L2 (-1 mois)');
}
const actFoc = typeof getActiveNationalFocusDef === 'function' ? getActiveNationalFocusDef() : null;
if (actFoc && actFoc.id === 'ai_space') {
costMult *= 0.90;
labels.push('🎯 Focus IA & Espace (-10 % coût)');
}
return { costMult: Math.max(0.40, Math.round(costMult * 100) / 100), monthsSaved, labels };
}
function getSpaceStageCost(stage) {
const b = getSpaceProgramBonuses();
return Math.max(6, Math.round(stage.costBud * b.costMult));
}
function getSpaceStageMonths(stage) {
const b = getSpaceProgramBonuses();
return Math.max(3, stage.months - b.monthsSaved);
}
function getFinalSpaceMilestone() {
return SPACE_MILESTONES_DEF[SPACE_MILESTONES_DEF.length - 1];
}
function hasNationFinishedFinalSpaceMission(nationId) {
const sp = ensureSpaceProgram();
const finalStage = getFinalSpaceMilestone();
if (!finalStage) return false;
if (nationId === state.playerId) {
return sp.completedStages.includes(finalStage.id);
}
const rv = sp.rivals && sp.rivals[nationId];
return Boolean(rv && Array.isArray(rv.completed) && rv.completed.includes(finalStage.id));
}
function canNationLaunchSpaceRocket(nationId) {
const sp = ensureSpaceProgram();
if (!nationId || !hasNationFinishedFinalSpaceMission(nationId)) return false;
return !sp.rocketLaunchedBy[nationId];
}
function markSpaceRocketLaunched(nationId) {
const sp = ensureSpaceProgram();
if (!nationId || sp.rocketLaunchedBy[nationId]) return false;
sp.rocketLaunchedBy[nationId] = true;
const isPlayer = nationId === state.playerId;
const finalStage = getFinalSpaceMilestone();
const nName = isPlayer
? getPlayerDisplayName()
: (state.nations[nationId]?.name || COUNTRIES_MAP[nationId]?.name || nationId);
addChronicle(`🚀 DÉCOLLAGE 3D HISTORIQUE : La fusée spatiale de ${nName} a quitté la Terre vers l’espace profond (${finalStage ? finalStage.name : 'Mission Finale'}) !`, isPlayer ? 'good' : 'diplomacy');
if (isPlayer) {
SFX.victory();
spawnShockwave(state.playerId, '#38BDF8', 175);
showToast('Décollage Spatial 3D Accompli', `La fusée de ${nName} s’est élancée vers l’espace profond !`, 'good', '🚀', 5500);
setTicker(`🚀 DÉCOLLAGE RÉUSSI : La fusée 3D de ${nName} a atteint l’espace profond (tir unique accompli) !`);
}
if (typeof renderNationSpace === 'function') renderNationSpace();
updateAllHUD();
return true;
}
function launchFinalSpaceRocket3D(nationId, autoStart = false) {
const sp = ensureSpaceProgram();
const targetId = nationId || state.playerId;
const finalStage = getFinalSpaceMilestone();
if (!hasNationFinishedFinalSpaceMission(targetId)) {
if (targetId === state.playerId) {
SFX.bad();
setTicker(`FUSÉE 3D : Achevez d’abord la dernière mission spatiale « ${finalStage.name} ».`);
}
return false;
}
if (sp.rocketLaunchedBy[targetId]) {
if (targetId === state.playerId) {
SFX.bad();
setTicker('FUSÉE 3D : Votre fusée spatiale a déjà été lancée une fois — tir unique déjà effectué.');
}
return false;
}
const isPlayer = targetId === state.playerId;
const nName = isPlayer
? getPlayerDisplayName()
: (state.nations[targetId]?.name || COUNTRIES_MAP[targetId]?.name || targetId);
const accent = (typeof NATION_ACCENTS !== 'undefined' && NATION_ACCENTS[targetId]) ? NATION_ACCENTS[targetId] : '#38BDF8';
const isWorldFirst = sp.worldFirstFinalWinner === targetId;
if (typeof window !== 'undefined' && typeof window.__openSpaceRocketLaunch3D === 'function') {
window.__openSpaceRocketLaunch3D({
nationId: targetId,
nationName: nName,
missionName: finalStage.name,
isPlayer,
isWorldFirst,
accentColor: accent,
autoStart: Boolean(autoStart),
onLaunched: () => markSpaceRocketLaunched(targetId)
});
return true;
}
markSpaceRocketLaunched(targetId);
return true;
}
function setSpaceFundingMode(mode) {
const sp = ensureSpaceProgram();
const next = mode === 'priority' ? 'priority' : 'standard';
if (sp.fundingMode === next) return false;
sp.fundingMode = next;
SFX.click();
addChronicle(
next === 'priority'
? '🚀 FINANCEMENT SPATIAL : Mode « Priorité Nationale » activé (-1,5 % Budget/mois · +35 % vitesse missions).'
: '🚀 FINANCEMENT SPATIAL : Retour au régime « Standard » (sans surcoût mensuel).',
'policy'
);
setTicker(next === 'priority' ? '🚀 ESPACE : Priorité Nationale activée (-1,5 % Bud/m · missions accélérées).' : '🚀 ESPACE : Financement ramené au régime standard.');
if (typeof renderNationSpace === 'function') renderNationSpace();
updateAllHUD();
return true;
}
function accelerateSpaceStage() {
const sp = ensureSpaceProgram();
if (!sp.activeStage) return false;
if (sp.activeStage.monthsLeft <= 1) {
SFX.bad();
setTicker('PROGRAMME SPATIAL : Achèvement imminent dès le mois prochain.');
return false;
}
if (state.stats.bud < 7) {
SFX.bad();
setTicker('PROGRAMME SPATIAL : 7 % de Budget requis pour accélérer la mission spatiale.');
return false;
}
const stage = SPACE_MILESTONES_DEF.find(s => s.id === sp.activeStage.id);
state.stats.bud = clamp(state.stats.bud - 7);
sp.activeStage.monthsLeft = Math.max(1, sp.activeStage.monthsLeft - 2);
SFX.good();
addChronicle(`⚡ ESPACE ACCÉLÉRÉ : Crédits d’urgence alloués à « ${stage ? stage.name : 'mission'} » (-7 % Bud · ${sp.activeStage.monthsLeft} mois ${sp.activeStage.monthsLeft > 1 ? 'restants' : 'restant'}).`, 'policy');
setTicker(`⚡ ESPACE : Mission accélérée (${sp.activeStage.monthsLeft} mois ${sp.activeStage.monthsLeft > 1 ? 'restants' : 'restant'}) !`);
if (typeof renderNationSpace === 'function') renderNationSpace();
updateAllHUD();
return true;
}
function deploySpaceSatellite(satId) {
const sp = ensureSpaceProgram();
const sat = SPACE_SATELLITES_DEF.find(s => s.id === satId);
if (!sat) return false;
if (sp.satellites.includes(sat.id)) return false;
if (!sp.completedStages.includes(sat.reqStage)) {
SFX.bad();
const reqDef = SPACE_MILESTONES_DEF.find(s => s.id === sat.reqStage);
setTicker(`CONSTELLATION : Requiert l’étape « ${reqDef ? reqDef.name : sat.reqStage} ».`);
return false;
}
const b = getSpaceProgramBonuses();
const effCost = Math.max(5, Math.round(sat.costBud * b.costMult));
if (state.stats.bud < effCost) {
SFX.bad();
setTicker(`CONSTELLATION : ${effCost} % de Budget requis pour déployer « ${sat.name} ».`);
return false;
}
state.stats.bud = clamp(state.stats.bud - effCost);
sp.satellites.push(sat.id);
if (sat.instant) {
for (const k in sat.instant) {
if (k === 'softPower') state.softPower = clamp((state.softPower || 40) + sat.instant[k]);
else if (state.stats[k] !== undefined) state.stats[k] = clamp(state.stats[k] + sat.instant[k]);
}
}
SFX.good();
spawnShockwave(state.playerId, '#38BDF8', 110);
addChronicle(`🛰️ ORBITE : Déploiement de « ${sat.name} » (-${effCost} % Budget · ${sat.fxText}).`, 'good');
showToast('Constellation déployée', `${sat.icon} ${sat.name} est opérationnelle !`, 'good', '🛰️', 4200);
setTicker(`🛰️ CONSTELLATION : « ${sat.name} » mise en orbite !`);
if (typeof renderNationSpace === 'function') renderNationSpace();
if (typeof renderNationRnd === 'function') renderNationRnd();
updateAllHUD();
return true;
}
function startSpaceStage(stageId) {
const sp = ensureSpaceProgram();
if (sp.activeStage) {
SFX.bad();
setTicker('PROGRAMME SPATIAL : Une mission est déjà en cours de développement.');
return false;
}
const idx = SPACE_MILESTONES_DEF.findIndex(s => s.id === stageId);
if (idx < 0) return false;
const stage = SPACE_MILESTONES_DEF[idx];
if (sp.completedStages.includes(stage.id)) return false;
if (idx > 0 && !sp.completedStages.includes(SPACE_MILESTONES_DEF[idx - 1].id)) {
SFX.bad();
setTicker('PROGRAMME SPATIAL : Complétez d’abord l’étape orbitale précédente.');
return false;
}
const cost = getSpaceStageCost(stage);
const effMonths = getSpaceStageMonths(stage);
if (state.stats.bud < cost) {
SFX.bad();
setTicker(`PROGRAMME SPATIAL : ${cost} % de Budget requis pour lancer « ${stage.name} ».`);
return false;
}
state.stats.bud = clamp(state.stats.bud - cost);
sp.activeStage = { id: stage.id, monthsLeft: effMonths, totalMonths: effMonths };
SFX.good();
addChronicle(`🚀 COURSE À L’ESPACE : Lancement du programme « ${stage.name} » (-${cost} % Budget · ${effMonths} mois).`, 'good');
setTicker(`🚀 ESPACE : Programme « ${stage.name} » lancé (${effMonths} mois) !`);
if (typeof renderNationSpace === 'function') renderNationSpace();
updateAllHUD();
return true;
}
function advanceSpaceProgramMonthly() {
const sp = ensureSpaceProgram();
const done = sp.completedStages || [];
const finalStage = getFinalSpaceMilestone();
if (done.includes('launcher')) addStatFloat('pib', 0.5);
if (done.includes('station')) addStatFloat('arm', 0.5);
if (done.includes('lunar')) addStatFloat('pib', 0.9);
if (done.includes('mars')) {
addStatFloat('pop', 0.9);
addStatFloat('pib', 0.9);
addStatFloat('pouv', 0.9);
addStatFloat('bud', 0.9);
addStatFloat('arm', 0.9);
}
if (done.includes('asteroid_mining')) {
addStatFloat('pib', 1.2);
addStatFloat('bud', 0.9);
}
if (done.includes('deep_space_ark')) {
addStatFloat('pop', 1.4);
addStatFloat('pib', 1.4);
addStatFloat('pouv', 1.4);
addStatFloat('bud', 1.4);
addStatFloat('arm', 1.4);
}
if (sp.worldFirstFinalWinner === state.playerId) {
addStatFloat('pib', SPACE_WORLD_FIRST_FINAL_BONUS.monthlyPib);
addStatFloat('bud', SPACE_WORLD_FIRST_FINAL_BONUS.monthlyBud);
}
// Orbital Constellations monthly effects
(sp.satellites || []).forEach(sid => {
const sat = SPACE_SATELLITES_DEF.find(s => s.id === sid);
if (!sat || !sat.monthly) return;
for (const k in sat.monthly) {
if (k === 'softPower') state.softPower = clamp((state.softPower || 40) + sat.monthly[k]);
else addStatFloat(k, sat.monthly[k]);
}
});
// Priority space funding monthly upkeep & speed boost
if (sp.fundingMode === 'priority') {
if (sp.activeStage) {
addStatFloat('bud', -1.5);
}
}
if (sp.activeStage) {
let step = 1;
if (sp.fundingMode === 'priority' && sp.activeStage.monthsLeft > 1 && state.turn % 3 === 0) {
step += 1;
}
sp.activeStage.monthsLeft -= step;
if (sp.activeStage.monthsLeft <= 0) {
const stage = SPACE_MILESTONES_DEF.find(s => s.id === sp.activeStage.id);
sp.activeStage = null;
if (stage && !sp.completedStages.includes(stage.id)) {
sp.completedStages.push(stage.id);
const isWorldFirst = !sp.worldFirsts[stage.id];
if (isWorldFirst) sp.worldFirsts[stage.id] = state.playerId;
if (stage.id === 'launcher') state.softPower = clamp(state.softPower + 4);
if (stage.id === 'lunar') state.softPower = clamp(state.softPower + 8);
if (stage.id === 'mars') {
state.softPower = clamp(state.softPower + 14);
if (isWorldFirst) state.trophies.firstOnMars = true;
}
if (stage.id === 'asteroid_mining') {
state.softPower = clamp(state.softPower + 12);
}
let finalBonusNote = '';
if (finalStage && stage.id === finalStage.id) {
const wonFinalFirst = !sp.worldFirstFinalWinner;
if (wonFinalFirst) {
sp.worldFirstFinalWinner = state.playerId;
state.trophies.firstInterstellar = true;
const bonus = SPACE_WORLD_FIRST_FINAL_BONUS;
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
state.stats[k] = clamp(state.stats[k] + bonus.allStatsInstant);
});
state.softPower = clamp(state.softPower + bonus.softPowerInstant);
finalBonusNote = ` 🏆 GRAND BONUS PREMIER MONDIAL : +${bonus.allStatsInstant} % toutes jauges · +${bonus.softPowerInstant} Rayonnement · +${bonus.scoreBonus} pts Puissance · +${bonus.monthlyPib} % PIB/m & +${bonus.monthlyBud} % Bud/m permanents !`;
}
}
SFX.victory();
spawnShockwave(state.playerId, '#64D2FF', 165);
const wfLabel = isWorldFirst ? ' (PREMIÈRE MONDIALE 🏆)' : '';
addChronicle(`🚀 SUCCÈS SPATIAL${wfLabel} : ${getPlayerDisplayName()} achève « ${stage.name} » !${finalBonusNote}`, 'good');
publishNewsArticle(
'COURSE À L’ESPACE',
`${isWorldFirst ? '🏆 PREMIÈRE MONDIALE : ' : ''}${getPlayerDisplayName()} réussit « ${stage.name} »`,
`${stage.desc} ${stage.fxText}.${finalBonusNote}`,
true
);
setTicker(`🚀 ESPACE : « ${stage.name} » achevé${wfLabel} !`);
// Auto-open the one-time 3D Rocket Launchpad when the player finishes the final space mission
if (finalStage && stage.id === finalStage.id && canNationLaunchSpaceRocket(state.playerId)) {
setTimeout(() => {
if (canNationLaunchSpaceRocket(state.playerId)) {
launchFinalSpaceRocket3D(state.playerId, false);
}
}, 450);
}
}
}
}
if (sp.rivals && state.scenario !== 'fragmented') {
for (const rid in sp.rivals) {
if (rid === state.playerId) continue;
const rn = state.nations[rid];
if (!rn || isNationConquered(rn)) {
delete sp.rivals[rid];
continue;
}
const rv = sp.rivals[rid];
if (rv.stageIdx >= SPACE_MILESTONES_DEF.length) continue;
const gain = Math.max(2, Math.round((rn.economy + (rn.budget ?? 50)) / 36) + (Math.random() < 0.30 ? 2 : 0));
rv.progress += gain;
if (rv.progress >= 100) {
const stage = SPACE_MILESTONES_DEF[rv.stageIdx];
rv.progress = 0;
rv.stageIdx++;
if (stage && !rv.completed.includes(stage.id)) {
rv.completed.push(stage.id);
const isStageFirst = !sp.worldFirsts[stage.id];
if (isStageFirst) {
sp.worldFirsts[stage.id] = rid;
publishNewsArticle(
'COURSE À L’ESPACE',
`🚀 PREMIÈRE MONDIALE : ${rn.name} accomplit « ${stage.name} »`,
`L’agence spatiale de ${rn.name} devance ses rivaux internationaux en validant l’étape « ${stage.name} », renforçant son prestige orbital.`,
stage.step >= 3
);
addChronicle(`🚀 RIVAL SPATIAL : ${rn.name} remporte la première mondiale sur « ${stage.name} » !`, 'diplomacy');
}
if (finalStage && stage.id === finalStage.id) {
if (!sp.worldFirstFinalWinner) {
sp.worldFirstFinalWinner = rid;
rn.economy = clamp((rn.economy ?? 60) + 10);
rn.army = clamp((rn.army ?? 60) + 10);
rn.stability = clamp((rn.stability ?? 60) + 8);
publishNewsArticle(
'TRIOMPHE INTERSTELLAIRE',
`🏆 ${rn.name} REMPORTE LA COURSE À L’ESPACE FINALE !`,
`${rn.name} est la toute première nation à achever « ${finalStage.name} », remportant le Grand Bonus du Premier Mondial et lançant sa fusée historique vers l’espace profond !`,
true
);
addChronicle(`🏆 COURSE SPATIALE FINALE : ${rn.name} termine en premier « ${finalStage.name} » et décroche le Grand Bonus Premier Mondial !`, 'war');
}
if (canNationLaunchSpaceRocket(rid)) {
launchFinalSpaceRocket3D(rid, true);
}
}
}
}
}
}
}
function proclaimTerritoryIndependence(mode) {
const metroId = state.autonomyMetropole;
if (!metroId) return false;
const metro = state.nations[metroId];
const pDef = getCountryDef(state.playerId);
if (!metro || !pDef) {
state.autonomyMetropole = null;
return false;
}
if (mode === 'negotiate') {
if (state.stats.bud < 10) {
SFX.bad();
setTicker('INDÉPENDANCE : 10 % de Budget requis pour financer le référendum et le traité souverain.');
return false;
}
state.stats.bud = clamp(state.stats.bud - 10);
state.stats.pop = clamp(state.stats.pop + 10);
state.softPower = clamp(state.softPower + 6);
metro.relWithPlayer = clamp((metro.relWithPlayer ?? 60) - 10, 20, 100);
state.autonomyMetropole = null;
if (state.nations[state.playerId]) state.nations[state.playerId].vassalOf = null;
SFX.victory();
spawnShockwave(state.playerId, '#30D158', 135);
addChronicle(`🗽 INDÉPENDANCE NÉGOCIÉE : ${pDef.name} obtient sa pleine souveraineté internationale par traité avec ${metro.name} !`, 'good');
publishNewsArticle(
'SOUVERAINETÉ',
`${pDef.name} proclame pacifiquement son indépendance`,
`À l’issue de négociations constitutionnelles avec ${metro.name}, ${pDef.name} accède à la pleine souveraineté et siège désormais comme État indépendant.`,
true
);
setTicker(`🗽 INDÉPENDANCE PROCLAMÉE : ${pDef.name} est désormais pleinement souverain !`);
} else {
state.stats.pop = clamp(state.stats.pop + 14);
state.stats.arm = clamp(state.stats.arm + 8);
state.autonomyMetropole = null;
if (state.nations[state.playerId]) state.nations[state.playerId].vassalOf = null;
metro.allyWithPlayer = false;
metro.hostileToPlayer = true;
metro.relWithPlayer = 10;
if (!isAtWarWithPlayer(metroId) && !isNationConquered(metro)) {
state.wars.push({
id: `pwar_indep_${state.turn}_${metroId}`,
attacker: state.playerId,
defender: metroId,
progress: 34,
playerDeployment: 55,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
posture: 'balanced',
mode: 'amphibie',
isAIvsAI: false
});
}
SFX.war();
spawnShockwave(state.playerId, '#FF453A', 140);
addChronicle(`🗽 GUERRE D’INDÉPENDANCE : ${pDef.name} rompt unilatéralement avec ${metro.name} et prend les armes pour sa souveraineté !`, 'war');
publishNewsArticle(
'GUERRE D’INDÉPENDANCE',
`${pDef.name} déclare son indépendance face à ${metro.name}`,
`Refusant la tutelle de ${metro.name}, ${pDef.name} proclame son indépendance unilatérale et mobilise ses forces.`,
true
);
setTicker(`🗽 GUERRE D’INDÉPENDANCE : ${pDef.name} affronte ${metro.name} !`);
}
captureMapSnapshot(true);
invalidateTerritoryIndex();
syncPlayerCouncilSeats(false);
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
return true;
}
let _timelapseTimer = null;
let _timelapseIdx = 0;
function captureMapSnapshot(force = false) {
if (!state.started) return;
if (!Array.isArray(state.mapSnapshots)) state.mapSnapshots = [];
const last = state.mapSnapshots[state.mapSnapshots.length - 1];
if (!force && last && (state.turn - last.turn) < 6) return;
const owners = {};
let playerOwnedCount = 1;
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
if (n.annexedBy) {
owners[id] = n.annexedBy;
if (n.annexedBy === state.playerId) playerOwnedCount++;
} else if (n.vassalOf) {
owners[id] = `V:${n.vassalOf}`;
if (n.vassalOf === state.playerId) playerOwnedCount++;
}
}
if (last && last.turn === state.turn) {
last.owners = owners;
last.playerCount = playerOwnedCount;
return;
}
state.mapSnapshots.push({
turn: state.turn,
date: formatDate(state.turn),
playerCount: playerOwnedCount,
owners
});
if (state.mapSnapshots.length > 120) {
state.mapSnapshots.splice(1, 1);
}
}
function drawTimelapseFrame(snapIdx) {
const cv = document.getElementById('timelapse-canvas');
if (!cv) return;
const ctx = cv.getContext('2d');
const snaps = state.mapSnapshots || [];
const safeIdx = Math.max(0, Math.min(snaps.length - 1, snapIdx));
const snap = snaps[safeIdx];
if (!snap) return;
const W = cv.width;
const H = cv.height;
ctx.clearRect(0, 0, W, H);
const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
bgGrad.addColorStop(0, '#09142b');
bgGrad.addColorStop(1, '#040814');
ctx.fillStyle = bgGrad;
ctx.fillRect(0, 0, W, H);
const worldW = (typeof LOGICAL_W === 'number' && LOGICAL_W > 0) ? LOGICAL_W : 1400;
const worldH = (typeof LOGICAL_H === 'number' && LOGICAL_H > 0) ? LOGICAL_H : 720;
const scale = Math.min(W / worldW, H / worldH);
const offX = (W - worldW * scale) * 0.5;
const offY = (H - worldH * scale) * 0.5;
const owners = snap.owners || {};
const pId = state.playerId;
ctx.save();
ctx.translate(offX, offY);
ctx.scale(scale, scale);
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
const rawOwner = owners[def.id];
let fill = '#22304a';
if (def.id === pId || rawOwner === pId) {
fill = '#1D84FF';
} else if (rawOwner === `V:${pId}`) {
fill = '#0EA5E9';
} else if (rawOwner) {
const cleanOwner = rawOwner.startsWith('V:') ? rawOwner.slice(2) : rawOwner;
fill = (typeof NATION_ACCENTS !== 'undefined' && NATION_ACCENTS[cleanOwner]) ? NATION_ACCENTS[cleanOwner] : '#64748b';
}
ctx.fillStyle = fill;
ctx.strokeStyle = 'rgba(255,255,255,0.12)';
ctx.lineWidth = 0.65 / scale;
const polys = def.polys || [];
for (let p = 0; p < polys.length; p++) {
const ring = polys[p];
if (!ring || ring.length < 3) continue;
ctx.beginPath();
ctx.moveTo(ring[0][0], ring[0][1]);
for (let k = 1; k < ring.length; k++) ctx.lineTo(ring[k][0], ring[k][1]);
ctx.closePath();
ctx.fill();
ctx.stroke();
}
}
ctx.restore();
const readout = document.getElementById('timelapse-readout');
const statsEl = document.getElementById('timelapse-stats');
const slider = document.getElementById('timelapse-slider');
const pCnt = snap.playerCount || 1;
if (readout) readout.textContent = `Tour ${snap.turn} · ${snap.date}`;
if (statsEl) statsEl.textContent = pCnt > 1 ? `${pCnt} territoires contrôlés` : `1 territoire contrôlé`;
if (slider) slider.value = String(safeIdx);
}
let _timelapseStepMs = 520;
function stopTimelapsePlayback() {
if (_timelapseTimer) {
clearInterval(_timelapseTimer);
_timelapseTimer = null;
}
const btn = document.getElementById('btn-timelapse-play');
if (btn) btn.textContent = '▶ Lecture';
}
function startTimelapseInterval(snaps) {
if (_timelapseTimer) clearInterval(_timelapseTimer);
_timelapseTimer = setInterval(() => {
_timelapseIdx++;
if (_timelapseIdx >= snaps.length) {
_timelapseIdx = snaps.length - 1;
stopTimelapsePlayback();
return;
}
drawTimelapseFrame(_timelapseIdx);
}, _timelapseStepMs);
}
function initEndTimelapse() {
stopTimelapsePlayback();
captureMapSnapshot(true);
const snaps = state.mapSnapshots || [];
const slider = document.getElementById('timelapse-slider');
const btn = document.getElementById('btn-timelapse-play');
_timelapseIdx = Math.max(0, snaps.length - 1);
if (slider) {
slider.min = '0';
slider.max = String(Math.max(0, snaps.length - 1));
slider.value = String(_timelapseIdx);
slider.oninput = () => {
stopTimelapsePlayback();
_timelapseIdx = Number(slider.value) || 0;
drawTimelapseFrame(_timelapseIdx);
};
}
document.querySelectorAll('[data-tl-speed]').forEach(sb => {
sb.classList.toggle('active', Number(sb.dataset.tlSpeed) === _timelapseStepMs);
sb.onclick = () => {
const nextMs = Number(sb.dataset.tlSpeed) || 520;
_timelapseStepMs = nextMs;
document.querySelectorAll('[data-tl-speed]').forEach(b => b.classList.toggle('active', b === sb));
if (_timelapseTimer && snaps.length > 1) {
startTimelapseInterval(snaps);
}
};
});
if (btn) {
btn.onclick = () => {
if (_timelapseTimer) {
stopTimelapsePlayback();
return;
}
if (snaps.length <= 1) {
drawTimelapseFrame(0);
return;
}
if (_timelapseIdx >= snaps.length - 1) _timelapseIdx = 0;
btn.textContent = '⏸ Pause';
drawTimelapseFrame(_timelapseIdx);
startTimelapseInterval(snaps);
};
}
drawTimelapseFrame(_timelapseIdx);
}
const __TECH_SYS__ = (typeof __BRIDGE__ !== 'undefined' && __BRIDGE__.techSystem) ? __BRIDGE__.techSystem : null;
const RESEARCH_PILLARS = __TECH_SYS__
? __TECH_SYS__.TECH_BRANCHES.map(b => ({ id: b.id, label: `${b.icon} ${b.name}`, color: b.color }))
: [
{ id: 'energy', label: '⚡ Énergie & Ressources', color: '#10B981' },
{ id: 'defense', label: '⚔️ Défense & Tactique', color: '#EF4444' },
{ id: 'cyber', label: '🛰️ Cyber & Renseignement', color: '#8B5CF6' },
{ id: 'industry', label: '🏭 Industrie & Logistique', color: '#F59E0B' },
{ id: 'society', label: '🧬 Société, Bio & Finance', color: '#EC4899' },
{ id: 'space', label: '🚀 Spatial & Frontières', color: '#38BDF8' }
];
const RESEARCH_TECHS_DEF = __TECH_SYS__ ? __TECH_SYS__.NATIONAL_TECHS : [];
function normalizeResearchTechId(techId) {
if (!techId) return null;
if (__TECH_SYS__ && typeof __TECH_SYS__.normalizeTechId === 'function') {
return __TECH_SYS__.normalizeTechId(techId);
}
return String(techId);
}
function normalizeCompletedResearchList(rawList) {
if (__TECH_SYS__ && typeof __TECH_SYS__.normalizeCompletedTechIds === 'function') {
return __TECH_SYS__.normalizeCompletedTechIds(rawList);
}
return Array.isArray(rawList) ? rawList.filter(x => typeof x === 'string') : [];
}
function hasTech(techId) {
if (!state.research || !Array.isArray(state.research.completed)) return false;
if (state.research.completed.includes(techId)) return true;
const canon = normalizeResearchTechId(techId);
return Boolean(canon && state.research.completed.includes(canon));
}
function getPlayerTechBonuses() {
const done = (state.research && Array.isArray(state.research.completed)) ? state.research.completed : [];
if (__TECH_SYS__ && typeof __TECH_SYS__.computeTechBonuses === 'function') {
return __TECH_SYS__.computeTechBonuses(done);
}
return {
completedCount: done.length,
completedByBranch: { energy: 0, defense: 0, cyber: 0, industry: 0, society: 0, space: 0 },
monthly: { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0, softPower: 0 },
cyberDefenseBonus: 0,
inflationReductionPct: 0,
debtInterestReduction: 0,
globalHubsBonus: 0,
spaceCostMult: 1,
spaceMonthsSaved: 0,
energyCrisisResistance: 0,
unlocksHypersonicGlide: false,
warWearMult: 1,
warCostMult: 1,
corpsCostDiscountPct: 0,
rndCostMult: 1,
rndMonthsSaved: 0,
revoltRiskMult: 1,
cableDividendMult: 1,
rndFreezeImmunity: false,
sigintDetectionMult: 1,
resourceYieldBonusPct: 0,
powerScoreTotal: 0,
corpSectorProgressBonusPct: { tech: 0, industry: 0, defense: 0, energy: 0, finance: 0, luxury: 0 }
};
}
function getResearchMonthlyTotals() {
const b = getPlayerTechBonuses();
return { ...b.monthly };
}
function getPlayerTrait() {
const def = getCountryDef(state.playerId);
return def && def.passiveTrait ? def.passiveTrait : null;
}
function hasTrait(key) {
const tr = getPlayerTrait();
return Boolean(tr && tr.key === key);
}
function getResearchEngineModifiers() {
let traitAndFocusCostMult = 1.0;
const branchCostMult = {};
if (hasTrait('cn_factory')) branchCostMult.industry = (branchCostMult.industry || 1) * 0.80;
else if (hasTrait('ar_lithium') || hasTrait('cl_copper')) branchCostMult.energy = (branchCostMult.energy || 1) * 0.85;
if (hasTrait('se_nordic')) branchCostMult.defense = (branchCostMult.defense || 1) * 0.85;
if (hasTrait('pt_ocean')) branchCostMult.society = (branchCostMult.society || 1) * 0.85;
if (playerHasSpaceportBonus()) branchCostMult.space = (branchCostMult.space || 1) * 0.85;
if (hasTrait('tw_chips')) traitAndFocusCostMult *= 0.80;
if (hasTrait('bo_lithium') || hasTrait('sg_hub')) traitAndFocusCostMult *= 0.85;
if (hasTrait('ee_cyber') || hasTrait('ne_uran') || hasTrait('rw_tech')) traitAndFocusCostMult *= 0.88;
if (hasTrait('my_malacca') || hasTrait('zw_lith')) traitAndFocusCostMult *= 0.90;
const actFocRnd = typeof getActiveNationalFocusDef === 'function' ? getActiveNationalFocusDef() : null;
if (actFocRnd && actFocRnd.id === 'ai_space') traitAndFocusCostMult *= 0.80;
else if (actFocRnd && actFocRnd.id === 'reindustrialize') branchCostMult.industry = (branchCostMult.industry || 1) * 0.90;
let externalMonthsSaved = 0;
if (hasTrait('jp_robotics')) externalMonthsSaved += 1;
const sp = ensureSpaceProgram();
if (sp.completedStages.includes('station')) externalMonthsSaved += 1;
if (sp.satellites.includes('sat_telescope')) externalMonthsSaved += 1;
return {
traitAndFocusCostMult: Math.round(traitAndFocusCostMult * 1000) / 1000,
externalMonthsSaved,
branchCostMult
};
}
function getPlayerStolenPatents() {
return (state.defconSystem && state.defconSystem.espionage && Array.isArray(state.defconSystem.espionage.stolenPatents))
? state.defconSystem.espionage.stolenPatents
: [];
}
function getResearchTechEvaluation(techId) {
const canon = normalizeResearchTechId(techId);
if (!canon || !__TECH_SYS__) return null;
const eraIndex = state.campaignArc && typeof state.campaignArc.eraIndex === 'number' ? state.campaignArc.eraIndex : 0;
const all = __TECH_SYS__.getAvailableTechs({
completed: (state.research && state.research.completed) || [],
active: (state.research && state.research.active) || null,
budget: state.stats ? state.stats.bud : 0,
eraIndex,
rndDiscount: state.rndDiscount || { pct: 0, turnsLeft: 0 },
rndFreezeTurns: state.rndFreezeTurns || 0,
stolenPatents: getPlayerStolenPatents(),
worldFirstTechs: state.worldFirstTechs || {},
playerId: state.playerId,
modifiers: getResearchEngineModifiers()
});
return all.find(e => e.tech.id === canon) || null;
}
function getResearchTechCost(td) {
if (!td) return 10;
const ev = getResearchTechEvaluation(td.id);
if (ev) return ev.effectiveCostBud;
return td.costBud || td.cost || 10;
}
function getResearchTechMonths(td) {
if (!td) return 3;
const ev = getResearchTechEvaluation(td.id);
if (ev) return ev.effectiveDurationMonths;
return td.durationMonths || td.months || 3;
}
function getResearchEfficiencyBreakdown() {
const sp = ensureSpaceProgram();
const chips = [];
if (sp.completedStages.includes('station')) chips.push('Station Orbitale (-1 mois)');
if (sp.satellites.includes('sat_telescope')) chips.push('Télescope L2 (-1 mois)');
if (hasTrait('jp_robotics')) chips.push('Trait Robotique (-1 mois)');
if (playerHasSpaceportBonus()) chips.push('Port Spatial (-15 % Spatial)');
const researchPartnersCount = Object.values(state.nations || {}).filter(
n => n && n.id !== state.playerId && n.researchPactWithPlayer && !isNationConquered(n) && !isAtWarWithPlayer(n.id)
).length;
if (researchPartnersCount > 0) {
chips.push(`${formatPluralFr(researchPartnersCount, 'Pacte R&D', 'Pactes R&D')} (+vitesse)`);
}
const actFoc = typeof getActiveNationalFocusDef === 'function' ? getActiveNationalFocusDef() : null;
if (actFoc && actFoc.id === 'ai_space') chips.push('Focus IA & Espace (-20 % coût)');
else if (actFoc && actFoc.id === 'reindustrialize') chips.push('Focus Réindustrialisation (-10 % Industrie)');
return chips;
}
function applyTechInstantEffects(td) {
if (!td) return;
const inst = (td.effects && td.effects.instant) || td.instant || null;
if (!inst) return;
['pop', 'pib', 'pouv', 'bud', 'arm'].forEach(k => {
if (typeof inst[k] === 'number' && state.stats && state.stats[k] !== undefined) {
state.stats[k] = clamp(state.stats[k] + inst[k]);
}
});
if (typeof inst.softPower === 'number' && inst.softPower !== 0) {
state.softPower = clamp((state.softPower || 40) + inst.softPower);
}
if (typeof inst.cyberDefense === 'number' && inst.cyberDefense > 0) {
state.cyberDefense = clamp((state.cyberDefense || 1) + inst.cyberDefense, 1, 5);
}
if (inst.unlocksHypersonicGlide && typeof ensureDefconSystem === 'function') {
const ds = ensureDefconSystem();
if (ds && ds.triad) ds.triad.hypersonicGlide = true;
}
}
function startResearchTech(techId) {
const canon = normalizeResearchTechId(techId);
const td = RESEARCH_TECHS_DEF.find(t => t.id === canon);
if (!td) return false;
if (!state.research) state.research = { active: null, completed: [] };
const ev = getResearchTechEvaluation(td.id);
if (ev && !ev.canStart) {
SFX.bad();
setTicker(`R&D : ${ev.blockReason || 'Conditions non réunies'} pour « ${td.name} ».`);
return false;
}
const effCost = ev ? ev.effectiveCostBud : getResearchTechCost(td);
const totalMonths = ev ? ev.effectiveDurationMonths : getResearchTechMonths(td);
if (state.stats.bud < effCost) {
SFX.bad();
setTicker(`R&D : Budget insuffisant (${effCost} % requis) pour lancer « ${td.name} ».`);
return false;
}
SFX.click();
state.stats.bud = clamp(state.stats.bud - effCost);
state.research.active = { id: td.id, monthsLeft: totalMonths, totalMonths };
const patNote = ev && ev.hasPatentDiscount ? ' · Brevet volé -25 %' : '';
addChronicle(`🔬 R&D LANCÉE : Financement de « ${td.name} » (-${effCost} % Budget · ${totalMonths} mois${patNote}).`, 'policy');
setTicker(`🔬 RECHERCHE : Programme « ${td.name} » lancé (${totalMonths} mois${patNote}).`);
renderNationRnd();
updateAllHUD();
return true;
}
function accelerateResearchTech() {
if (!state.research || !state.research.active) return false;
if ((state.rndFreezeTurns || 0) > 0) {
SFX.bad();
setTicker(`R&D : Laboratoires gelés (${state.rndFreezeTurns} mois restant(s)).`);
return false;
}
if (state.stats.bud < 6) {
SFX.bad();
setTicker('R&D : 6 % de Budget requis pour accélérer la recherche en cours.');
return false;
}
const canon = normalizeResearchTechId(state.research.active.id);
const td = RESEARCH_TECHS_DEF.find(t => t.id === canon);
SFX.good();
state.stats.bud = clamp(state.stats.bud - 6);
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - 2);
const remM = state.research.active.monthsLeft;
addChronicle(`⚡ R&D ACCÉLÉRÉE : Crédits d’urgence alloués à « ${td ? td.name : 'programme'} » (${remM} mois ${remM > 1 ? 'restants' : 'restant'}).`, 'policy');
setTicker(`⚡ R&D : Recherche accélérée (${remM} mois ${remM > 1 ? 'restants' : 'restant'}) !`);
renderNationRnd();
updateAllHUD();
return true;
}
const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));
const clampFloat = (v, lo = 0, hi = 100) => {
const n = Number(v);
return Math.max(lo, Math.min(hi, Number.isFinite(n) ? n : lo));
};
function addStatFloat(key, delta) {
if (!delta) return;
if (!state.statFrac) state.statFrac = { pop: 0, pib: 0, pouv: 0, bud: 0, arm: 0 };
const total = (state.statFrac[key] || 0) + delta;
const whole = total >= 0 ? Math.floor(total) : Math.ceil(total);
state.statFrac[key] = Math.round((total - whole) * 1000) / 1000;
if (whole !== 0) {
state.stats[key] = clamp(state.stats[key] + whole);
}
}
function getCountryDef(id) {
return COUNTRIES_MAP[id] || null;
}
function isNationConquered(n) {
return Boolean(n && (n.annexedBy || n.partition));
}
function isPlayerControlledNation(n) {
if (!n) return false;
if (n.id === state.playerId) return true;
if (n.annexedBy === state.playerId || n.vassalOf === state.playerId) return true;
if (n.partition && n.partition.owners && n.partition.owners.includes(state.playerId)) return true;
return false;
}
function isNationAlignedWithPlayer(n) {
if (!n) return false;
if (isPlayerControlledNation(n)) return true;
if (n.allyWithPlayer && !isNationConquered(n)) return true;
return false;
}
function computeDefconFromTension(t) {
if (t >= 85) return 1;
if (t >= 65) return 2;
if (t >= 45) return 3;
if (t >= 25) return 4;
return 5;
}
function adjustDefconTension(delta, rawExact = false) {
const prev = state.defcon;
const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
const maxT = noNukes ? 76 : 100;
let applied = Number(delta) || 0;
if (applied > 0 && !rawExact) {
// Escalade modérée : réduit la vitesse de montée du DEFCON (~55 %) tout en préservant l'impact des crises majeures
const scaled = applied >= 20 ? applied * 0.72 : applied * 0.55;
if (state.defconSystem && typeof state.defconSystem === 'object') {
const acc = (Number(state.defconSystem.tensionFrac) || 0) + scaled;
applied = Math.floor(acc);
state.defconSystem.tensionFrac = Math.round((acc - applied) * 100) / 100;
} else {
applied = Math.max(1, Math.round(scaled));
}
}
if (applied === 0) return;
state.defconTension = clamp(state.defconTension + applied, 0, maxT);
state.defcon = computeDefconFromTension(state.defconTension);
if (state.defcon < prev) {
if (state.started && typeof SFX !== 'undefined' && typeof SFX.defconStep === 'function') SFX.defconStep(state.defcon);
addChronicle(`ALERTE MONDIALE : L’horloge stratégique passe à DEFCON ${state.defcon} !`, state.defcon <= 2 ? 'danger' : 'war');
} else if (state.defcon > prev && state.started) {
if (typeof SFX !== 'undefined' && typeof SFX.defconStep === 'function') SFX.defconStep(state.defcon);
addChronicle(`DÉTENTE MONDIALE : Le niveau d’alerte redescend à DEFCON ${state.defcon}.`, 'diplomacy');
}
}
let _contStatusCacheSig = '';
let _contStatusCache = Object.create(null);
let _activeContsCache = null;
function getContinentCacheSig() {
const p = state.continentPacts;
return `${mapStateVersion || 0}|${state.turn}|${state.playerId || ''}|${p && p.SA ? 1 : 0}|${p && p.AF ? 1 : 0}`;
}
function getContinentStatus(contId) {
const cDef = CONTINENTS_MAP[contId];
if (!cDef) return { active: false, progressText: '0/0', def: null };
const sig = getContinentCacheSig();
if (_contStatusCacheSig !== sig) {
_contStatusCacheSig = sig;
_contStatusCache = Object.create(null);
_activeContsCache = null;
}
const cached = _contStatusCache[contId];
if (cached) return cached;
let aligned = 0;
const nats = cDef.nations;
for (let i = 0; i < nats.length; i++) {
if (isNationAlignedWithPlayer(state.nations[nats[i]])) aligned++;
}
let res;
if (contId === 'SA') {
const pact = Boolean(state.continentPacts && state.continentPacts.SA);
res = { active: pact || aligned >= 6, aligned, needed: 6, progressText: pact ? 'Pacte Actif' : `${aligned} / 6 alliées`, def: cDef };
} else if (contId === 'AF') {
const pact = Boolean(state.continentPacts && state.continentPacts.AF);
res = { active: pact || aligned >= 20, aligned, needed: 20, progressText: pact ? 'Partenariat Actif' : `${aligned} / 20 alliées`, def: cDef };
} else {
const needed = contId === 'EU' ? 20 : contId === 'AS' ? 14 : contId === 'NA' ? 10 : contId === 'ME' ? 7 : contId === 'OC' ? 6 : nats.length;
res = { active: aligned >= needed, aligned, needed, progressText: `${aligned} / ${needed} alliées`, def: cDef };
}
_contStatusCache[contId] = res;
return res;
}
function getActiveContinents() {
const sig = getContinentCacheSig();
if (_contStatusCacheSig === sig && _activeContsCache) return _activeContsCache;
const out = [];
for (let i = 0; i < CONTINENTS_DEF.length; i++) {
const cid = CONTINENTS_DEF[i].id;
if (getContinentStatus(cid).active) out.push(cid);
}
_activeContsCache = out;
return out;
}
function getGrandProjectCost(baseCost) {
let mult = 1.0;
if (getContinentStatus('AF').active) mult *= 0.75;
if (hasTrait('us_hegemon') || hasTrait('ae_hub')) mult *= 0.85;
if (hasTrait('cd_cobalt')) mult *= 0.80;
if (hasTrait('mm_jade') || hasTrait('gn_baux')) mult *= 0.88;
if (hasTrait('lu_fin')) mult *= 0.90;
return Math.max(4, Math.round(baseCost * mult));
}
function getStraitStatus(straitId) {
const def = STRAITS_MAP[straitId];
if (!def) return { def: null, controlled: false, riparians: [], blockade: null };
const controlled = def.riparians.some(rid => isNationAlignedWithPlayer(state.nations[rid]));
const blockade = (state.straitBlockades && state.straitBlockades[straitId]) ? state.straitBlockades[straitId] : null;
return { def, controlled, riparians: def.riparians, blockade };
}
function getControlledStraits() {
return STRAITS_DEF.filter(s => getStraitStatus(s.id).controlled);
}
function imposeStraitBlockade(straitId, targetId) {
const st = getStraitStatus(straitId);
const target = state.nations[targetId];
if (!st.def || !st.controlled || !target || isNationConquered(target) || target.id === state.playerId) return;
const budCost = (hasTrait('tr_bosphorus') && straitId === 'bosphorus') ? 3 : 5;
if (state.stats.bud < budCost) {
SFX.bad();
setTicker(`BLOCUS MARITIME : Budget insuffisant (-${budCost} % requis).`);
return;
}
SFX.war();
state.stats.bud = clamp(state.stats.bud - budCost);
if (!state.straitBlockades) state.straitBlockades = {};
state.straitBlockades[straitId] = { targetId, turnsLeft: 4 };
target.straitBlockadedTurns = Math.max(target.straitBlockadedTurns || 0, 4);
const impactMult = hasTrait('uk_seas') ? 1.15 : (hasTrait('za_minerals') || (hasTrait('ir_hormuz') && straitId === 'hormuz')) ? 1.10 : 1.0;
target.economy = clamp(target.economy - Math.round(10 * impactMult));
target.budget = clamp((target.budget ?? 50) - Math.round(10 * impactMult));
target.relWithPlayer = clamp((target.relWithPlayer ?? 50) - 18);
target.allyWithPlayer = false;
target.defensePactWithPlayer = false;
target.researchPactWithPlayer = false;
target.tradeWithPlayer = false;
target.hostileToPlayer = true;
state.wars.forEach(w => {
if (w.attacker === targetId || w.defender === targetId) {
if (w.isAIvsAI && w.attacker === targetId) {
w.supply = clamp((w.supply ?? 80) - 35);
w.supplyBlocked = true;
} else if (!w.isAIvsAI && (w.attacker === targetId || w.defender === targetId)) {
target.army = clamp(target.army - 6);
}
}
});
adjustDefconTension(3);
addThreatLevel(8, `blocus naval dans le ${st.def.name}`);
state.mapAnimations.push({ type: 'war', from: st.def.xy, to: targetId, icons: ['⚓', '🚫'], ttl: 260, maxTtl: 260 });
spawnShockwave(st.def.xy, '#32ADE6', 90);
spawnShockwave(targetId, '#FF453A', 85);
const msg = `BLOCUS STRATÉGIQUE (${st.def.name}) : Les convois maritimes de ${target.name} sont bloqués pendant 4 mois !`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle(
'GÉOPOLITIQUE MARITIME',
`Blocus naval imposé dans le ${st.def.name} contre ${target.name}`,
`Les forces maritimes sous contrôle de ${state.nations[state.playerId].name} ferment le ${st.def.name} aux navires de ${target.name}. L’asphyxie commerciale et logistique menace directement son économie et ses fronts militaires.`,
true
);
updateAllHUD();
}
function isMinorOrDependencyTerritory(def) {
if (!def) return true;
return Boolean(def.metropoleId || def.tierLabel === 'Micro-État' || def._isMicroState);
}
function evaluatePancontinentalEligibility() {
const controlled = getControlledTerritories(state.playerId);
let weightedSovereignScore = 0;
let fullSovereignCount = 0;
let minorDependencyCount = 0;
let majorPowerCount = 0;
const contFullCounts = Object.create(null);
for (let i = 0; i < controlled.length; i++) {
const cid = controlled[i];
const def = COUNTRIES_MAP[cid];
if (!def) continue;
const isMinor = isMinorOrDependencyTerritory(def);
if (isMinor) {
minorDependencyCount++;
weightedSovereignScore += 0.25;
} else {
fullSovereignCount++;
weightedSovereignScore += 1;
const cKey = def.continent || 'EU';
contFullCounts[cKey] = (contFullCounts[cKey] || 0) + 1;
if (def.tier === 'superpuissance' || def.tier === 'grande' || def.tier === 'majeure') {
majorPowerCount++;
}
}
}
weightedSovereignScore = Math.round(weightedSovereignScore * 100) / 100;
const solidContinents = Object.keys(contFullCounts).filter(ck => contFullCounts[ck] >= 2);
const popOk = (state.stats?.pop || 0) >= 60;
const pibOk = (state.stats?.pib || 0) >= 65;
const softOk = (state.softPower || 0) >= 65;
const budOk = (state.stats?.bud || 0) >= 25;
const peaceInternalOk = !state.civilWar?.active && !state.revolution?.active;
const sovereignOk = weightedSovereignScore >= 14;
const majorOk = majorPowerCount >= 3;
const contOk = solidContinents.length >= 3;
const checks = [
{
id: 'sovereign',
ok: sovereignOk,
label: `États souverains : ${weightedSovereignScore.toFixed(weightedSovereignScore % 1 === 0 ? 0 : 2)} / 14`,
detail: minorDependencyCount > 0 ? `(micro-États & dép. : ${minorDependencyCount} × 0,25)` : '(annexion ou vassalisation)'
},
{
id: 'majors',
ok: majorOk,
label: `Grandes / Superpuissances : ${majorPowerCount} / 3`,
detail: '(hors micro-États & dépendances)'
},
{
id: 'continents',
ok: contOk,
label: `Continents implantés : ${solidContinents.length} / 3`,
detail: '(min. 2 États souverains / continent)'
},
{
id: 'domestic',
ok: popOk && pibOk && softOk,
label: `Pop ${state.stats?.pop || 0}/60% · PIB ${state.stats?.pib || 0}/65% · Ray. ${Math.round(state.softPower || 0)}/65%`,
detail: ''
},
{
id: 'stability',
ok: peaceInternalOk,
label: peaceInternalOk ? 'Stabilité intérieure : Ordre assuré' : 'Stabilité : Crise interne active',
detail: '(aucune guerre civile ni révolution)'
},
{
id: 'budget',
ok: budOk,
label: `Coût de proclamation : ${state.stats?.bud || 0} / 25 % Budget`,
detail: '(-25 % Bud, +12 Tension mondiale)'
}
];
const missingReasons = checks.filter(c => !c.ok).map(c => c.label);
const eligible = checks.every(c => c.ok);
return {
eligible,
controlled,
weightedSovereignScore,
fullSovereignCount,
minorDependencyCount,
majorPowerCount,
solidContinents,
checks,
missingReasons
};
}
function getFederationNameForBloc(members) {
const evalRes = evaluatePancontinentalEligibility();
if (evalRes.eligible || (evalRes.solidContinents.length >= 3 && evalRes.weightedSovereignScore >= 14)) {
return 'Union Pancontinentale';
}
const has = id => members.includes(id);
if (has('US') && (has('UK') || has('FR') || has('DE'))) return 'Alliance Transatlantique Unifiée';
if ((has('CN') || has('IN') || has('PK')) && (has('RU') || has('IR'))) return 'Bloc Eurasiatique Unifié';
if ((has('FR') || has('ES') || has('PT')) && (has('BE') || has('NL') || has('UK'))) return 'Union Occidentale';
if ((has('DE') || has('AT') || has('PL')) && (has('CH') || has('NL') || has('BE'))) return 'Fédération Centrale';
if ((has('IT') || has('ES') || has('FR')) && (has('IL') || has('CH') || has('AT'))) return 'Fédération Méditerranéenne';
return 'Union Pancontinentale';
}
function addThreatLevel(delta, reason = '') {
if (!state.started) return;
const prev = Number(state.threatLevel) || 0;
state.threatLevel = clamp(Math.round((prev + delta) * 10) / 10, 0, 100);
if (delta >= 8 && state.threatLevel >= 65 && prev < 65) {
const msg = `⚠️ ALERTE ENDIGUEMENT : Votre expansion agressive (${Math.round(state.threatLevel)}/100) alarme les grandes puissances mondiales !`;
setTicker(msg);
addChronicle(msg + (reason ? ` (${reason})` : ''), 'danger');
}
}
function formatDate(turn) {
const idx = turn - 1;
const year = 2026 + Math.floor(idx / 12);
const month = MONTHS_FR[idx % 12];
return `${month} ${year}`;
}
const IDEOLOGICAL_NAME_OVERRIDES = {
FR: { monarchie: 'Royaume de France', fasciste: 'Directoire National de France', communiste: 'Commune Populaire de France', anarchiste: 'Fédération des Communes Libres de France', souverainiste: 'République Souveraine de France', extreme_gauche: 'République Sociale de France' },
US: { monarchie: 'Empire Couronné d’Amérique', fasciste: 'Directoire Impérial d’Amérique', communiste: 'Union des Syndicats d’Amérique', anarchiste: 'Confédération Libre d’Amérique', souverainiste: 'Fédération Souveraine d’Amérique', extreme_gauche: 'Union Sociale d’Amérique' },
UK: { monarchie: 'Empire Britannique', fasciste: 'Protectorat de Fer d’Albion', communiste: 'Union Ouvrière de Grande-Bretagne', anarchiste: 'Communes Libres d’Albion', souverainiste: 'Couronne Souveraine de Grande-Bretagne', extreme_gauche: 'République Sociale Britannique' },
DE: { monarchie: 'Empire Allemand (Kaiserreich)', fasciste: 'Directoire de Fer Germanique', communiste: 'République Populaire d’Allemagne', anarchiste: 'Communes Libres du Rhin', souverainiste: 'Confédération Souveraine d’Allemagne', extreme_gauche: 'République Sociale d’Allemagne' },
RU: { monarchie: 'Empire de Toutes les Russies', fasciste: 'Autocratie Impériale Russe', communiste: 'Union Soviétique Renouvelée', anarchiste: 'Territoire Libre d’Eurasie', souverainiste: 'Fédération Souveraine de Russie', extreme_gauche: 'République Sociale de Russie' },
CN: { monarchie: 'Empire Céleste du Milieu', fasciste: 'Hégémonie Impériale Han', communiste: 'République Populaire de Chine', anarchiste: 'Communes Libres du Fleuve Jaune', centre: 'République Fédérale de Chine', droite: 'République Fédérale de Chine', gauche: 'République Démocratique de Chine', souverainiste: 'République Souveraine de Chine' },
JP: { monarchie: 'Empire du Soleil Levant', fasciste: 'Shogunat Impérial du Japon', communiste: 'République Populaire du Japon', anarchiste: 'Archipel Libre du Japon', souverainiste: 'Archipel Souverain du Japon', extreme_gauche: 'République Sociale du Japon' },
IT: { monarchie: 'Royaume d’Italie', fasciste: 'Directoire Impérial de Rome', communiste: 'République des Conseils d’Italie', anarchiste: 'Ligue des Cités Libres d’Italie', souverainiste: 'République Souveraine d’Italie' },
ES: { monarchie: 'Couronne d’Espagne', fasciste: 'Phalange Nationale d’Espagne', communiste: 'République Populaire d’Espagne', anarchiste: 'Confédération Libertaire Ibérique', souverainiste: 'Royaume Souverain d’Espagne' },
BR: { monarchie: 'Empire du Brésil', fasciste: 'État Intégraliste du Brésil', communiste: 'Union Populaire du Brésil', anarchiste: 'Fédération Libre d’Amazonie et du Brésil', souverainiste: 'République Souveraine du Brésil' },
IN: { monarchie: 'Empire Souverain de Bharat', fasciste: 'Directoire National de Bharat', communiste: 'Union Populaire de l’Inde', anarchiste: 'Communes Libres du Gange', souverainiste: 'République de Bharat' },
TR: { monarchie: 'Sultanat d’Anatolie', fasciste: 'Directoire Panturc d’Anatolie', communiste: 'République Populaire de Turquie', anarchiste: 'Communes Libres d’Anatolie', souverainiste: 'République Souveraine de Turquie' },
IR: { monarchie: 'Empire Impérial de Perse', fasciste: 'Directoire Souverain d’Iran', communiste: 'République Populaire de Perse', anarchiste: 'Fédération Libre du Plateau Iranien', centre: 'République Constitutionnelle d’Iran', droite: 'République d’Iran', gauche: 'République Démocratique d’Iran' },
PL: { monarchie: 'Couronne de Pologne', fasciste: 'Bastion National Polonais', communiste: 'République Populaire de Pologne', anarchiste: 'Communes Libres de la Vistule', souverainiste: 'République Souveraine de Pologne' },
UA: { monarchie: 'Hetmanat Royal d’Ukraine', fasciste: 'Directoire National d’Ukraine', communiste: 'République des Soviets d’Ukraine', anarchiste: 'Territoire Libre de Makhnovie', souverainiste: 'République Souveraine d’Ukraine' },
EG: { monarchie: 'Royaume d’Égypte', fasciste: 'Directoire du Nil', communiste: 'République Populaire du Nil', anarchiste: 'Communes Libres du Nil', souverainiste: 'République Souveraine d’Égypte' },
GR: { monarchie: 'Royaume des Hellènes', fasciste: 'Directoire Spartiate de Grèce', communiste: 'République Populaire Hellénique', anarchiste: 'Ligue des Cités Libres de Grèce' },
SE: { monarchie: 'Couronne de Suède', fasciste: 'Directoire Nordique de Suède', communiste: 'Union Populaire de Suède', anarchiste: 'Communes Libres du Nord' },
NO: { monarchie: 'Couronne des Fjords', fasciste: 'Directoire Boréal de Norvège', communiste: 'Union Populaire de Norvège', anarchiste: 'Communes Libres des Fjords' },
CH: { monarchie: 'Principauté Alpine d’Helvétie', fasciste: 'Directoire Alpin d’Helvétie', communiste: 'Commune Populaire d’Helvétie', anarchiste: 'Cantons Libres d’Helvétie' },
VA: { monarchie: 'États Pontificaux', souverainiste: 'États Pontificaux', fasciste: 'Ordre Militant de Saint-Pierre', communiste: 'Cité Populaire du Vatican', anarchiste: 'Commune Libre du Tibre' },
KR: { monarchie: 'Empire de Joseon', fasciste: 'Directoire National de Corée', communiste: 'République Populaire de Corée', anarchiste: 'Communes Libres de Corée' },
KP: { monarchie: 'Royaume de Goguryeo', centre: 'République Libre de Corée du Nord', droite: 'République de Corée du Nord', gauche: 'République Démocratique du Nord', anarchiste: 'Communes Libres du Nord Coréen' },
CU: { monarchie: 'Couronne des Antilles de Cuba', centre: 'République Libre de Cuba', droite: 'République de Cuba', gauche: 'République Démocratique de Cuba', anarchiste: 'Communes Libres de La Havane' },
VN: { monarchie: 'Empire du Đại Việt', centre: 'République Fédérale du Viêt Nam', droite: 'République du Viêt Nam', gauche: 'République Démocratique du Viêt Nam', anarchiste: 'Communes Libres du Mékong' },
MX: { monarchie: 'Empire du Mexique', fasciste: 'Directoire National Mexicain', communiste: 'Union Populaire du Mexique', anarchiste: 'Fédération Zapatiste du Mexique' },
CA: { monarchie: 'Dominion Royal du Canada', fasciste: 'Directoire Boréal du Canada', communiste: 'Union Populaire du Canada', anarchiste: 'Communes Libres Boréales' },
AU: { monarchie: 'Royaume Austral d’Australie', fasciste: 'Directoire du Pacifique Sud', communiste: 'Union Populaire d’Australie', anarchiste: 'Confédération Libre Australe' },
MA: { monarchie: 'Empire Chérifien du Maroc', fasciste: 'Directoire de l’Atlas', communiste: 'République Populaire du Maroc', anarchiste: 'Communes Libres de l’Atlas' },
DZ: { monarchie: 'Royaume de Numidie', fasciste: 'Directoire National d’Algérie', communiste: 'République Populaire d’Algérie', anarchiste: 'Confédération Libre du Sahara' },
ZA: { monarchie: 'Royaume d’Afrique Australe', fasciste: 'Directoire du Cap', communiste: 'Union Populaire d’Afrique du Sud', anarchiste: 'Communes Libres du Cap' },
SA: { monarchie: 'Royaume d’Arabie', fasciste: 'Directoire du Désert', communiste: 'République Populaire d’Arabie', anarchiste: 'Confédération Libre d’Arabie' },
IL: { monarchie: 'Royaume de Judée-Israël', fasciste: 'Directoire Stratégique d’Israël', communiste: 'Fédération des Kibboutz d’Israël', anarchiste: 'Communes Libres du Levant' },
NL: { monarchie: 'Royaume des Provinces-Unies', fasciste: 'Directoire Néerlandais', communiste: 'République Populaire des Pays-Bas', anarchiste: 'Communes Libres des Polders' },
BE: { monarchie: 'Royaume de Belgique', fasciste: 'Directoire National Belge', communiste: 'Commune Populaire de Belgique', anarchiste: 'Fédération Libre de Flandre et Wallonie' },
PT: { monarchie: 'Royaume de Portugal', fasciste: 'État Nouveau Lusitanien', communiste: 'République Populaire Lusitanienne', anarchiste: 'Communes Libres de Lusitanie' },
AT: { monarchie: 'Archiduché Impérial d’Autriche', fasciste: 'Directoire Danubien', communiste: 'République des Conseils d’Autriche', anarchiste: 'Communes Libres du Danube' },
AR: { monarchie: 'Royaume du Río de la Plata', fasciste: 'Directoire Austral d’Argentine', communiste: 'Union Populaire d’Argentine', anarchiste: 'Fédération Libre de Patagonie' },
MC: { monarchie: 'Principauté Souveraine de Monaco', fasciste: 'Directoire du Rocher', communiste: 'Commune Populaire du Rocher', anarchiste: 'Cité Libre de Monaco' }
};
const _FR_PLURAL_IDS = new Set(['US','NL','PH','BS','MV','KM','SC','SB','MH','TC','KY','VG','VI','FO','AX','FK','MP','CK','PN','UM','BQ','AE','TF']);
const _FR_NO_ARTICLE_IDS = new Set(['CU','CY','MT','MG','SG','TW','MC','AD','SM','BH','OM','DJ','MU','FJ','WS','TO','NR','TV','KI','VU','PW','IL','GI','HK','MO','GU','AW','CW','ST','NU','TK','AI','MS','BM','JE','GG','PM','BL','MF','SX','YT','PR','HT','LC','VC','GD','AG','DM','KN','TT','BB']);
const _FR_MASC_IDS = new Set(['BR','CA','MA','JP','MX','PE','CL','PT','DK','SD','SN','ML','NE','TD','GA','CG','GH','TG','BJ','CM','KE','RW','BI','MW','BW','LS','LB','KW','QA','YE','PK','BD','NP','BT','LA','KH','VN','KZ','TM','KG','TJ','LU','ME','XK','SV','GT','HN','NI','PA','BZ','PY','UY','SR','VE','GL','SJ','LI','ZA','NG','ZW','ZM','MZ','SS','BF','LR','SL','GM','CV','TL','BN','MM']);
function formatFrenchCountryOf(id, rawName) {
if (!rawName) return '';
if (_FR_PLURAL_IDS.has(id) || /^Îles /i.test(rawName)) return `des ${rawName.replace(/^Les /i, '')}`;
if (/^Rép\.\s*/i.test(rawName)) return `de ${rawName.replace(/^Rép\.\s*/i, '')}`;
if (/^La /i.test(rawName)) return `de la ${rawName.slice(3)}`;
if (/^[AEIOUYÉÈÊËÀÂÎÏÔÖÙÛÜÆŒ]/i.test(rawName)) return `d’${rawName}`;
if (_FR_NO_ARTICLE_IDS.has(id)) return `de ${rawName}`;
if (_FR_MASC_IDS.has(id)) return `du ${rawName}`;
return `de la ${rawName}`;
}
function getIdeologicalCountryName(id, ideology) {
const def = COUNTRIES_MAP[id];
if (!def) return id;
const base = def.name;
if (!ideology) return base;
const ov = IDEOLOGICAL_NAME_OVERRIDES[id];
if (ov && ov[ideology]) return ov[ideology];
const wasCommDefault = def.defaultIdeology === 'communiste';
if (ideology === 'centre' || ideology === 'droite' || ideology === 'gauche') {
if (wasCommDefault) return `République Libre ${formatFrenchCountryOf(id, base)}`;
return base;
}
if (ideology === def.defaultIdeology && !IDEOLOGY_INFO[ideology]?.radical) {
return base;
}
const h = ((id.charCodeAt(0) || 65) * 31 + (id.charCodeAt(1) || 66) * 17) % 4;
const ofName = formatFrenchCountryOf(id, base);
if (ideology === 'monarchie') {
if (def.continent === 'ME' && !['IL','LB','CY','XC','PS'].includes(id)) {
const p = ['Sultanat', 'Émirat Royal', 'Couronne', 'Royaume'][h];
return `${p} ${ofName}`;
}
const p = ['Royaume', 'Couronne', 'Empire', 'Principauté Souveraine'][h];
return `${p} ${ofName}`;
}
if (ideology === 'fasciste') {
const p = ['Directoire National', 'État de Fer', 'Hégémonie', 'Ordre Suprême'][h];
return `${p} ${ofName}`;
}
if (ideology === 'communiste') {
const p = ['République Populaire', 'Union Populaire', 'Commune Populaire', 'Union des Conseils'][h];
return `${p} ${ofName}`;
}
if (ideology === 'anarchiste') {
const p = ['Communes Libres', 'Territoire Libre', 'Confédération Libertaire', 'Fédération Libre'][h];
return `${p} ${ofName}`;
}
if (ideology === 'souverainiste') {
const p = ['République Souveraine', 'Nation Souveraine', 'État Souverain', 'Fédération Souveraine'][h];
return `${p} ${ofName}`;
}
if (ideology === 'extreme_gauche') {
const p = ['République Sociale', 'Union Sociale', 'République Solidaire', 'Fédération Sociale'][h];
return `${p} ${ofName}`;
}
return base;
}
function syncNationIdeologicalName(id, explicitIdeo = null) {
const n = state.nations && state.nations[id];
if (!n) return;
if (id === state.playerId && state.customNationName && state.customNationName.trim()) {
n.name = state.customNationName.trim();
return;
}
if (id === state.playerId && state.formedNation && state.formedNation.name) {
n.name = state.formedNation.name;
return;
}
const ideo = explicitIdeo || (id === state.playerId ? state.regime : n.ideology);
n.name = getIdeologicalCountryName(id, ideo);
}
function syncAllNationIdeologicalNames() {
if (!state.nations) return;
for (const id in state.nations) syncNationIdeologicalName(id);
}
function getPlayerDisplayName() {
if (state.customNationName && state.customNationName.trim()) return state.customNationName.trim();
if (state.formedNation && state.formedNation.name) return state.formedNation.name;
if (state.started && state.playerId) return getIdeologicalCountryName(state.playerId, state.regime);
const c = getCountryDef(state.playerId);
return c ? c.name : 'Nation';
}
function getNationDisplayName(id) {
if (id === state.playerId) return getPlayerDisplayName();
const n = state.nations && state.nations[id];
if (n && n.ideology) return getIdeologicalCountryName(id, n.ideology);
if (n && n.name) return n.name;
const c = getCountryDef(id);
return c ? c.name : id;
}
function getLeaderTitle(playerId = state.playerId, regime = state.regime) {
if (playerId === state.playerId && state.formedNation && state.formedNation.title) {
return state.formedNation.title;
}
const c = getCountryDef(playerId);
if (regime === 'monarchie') return ROYAL_TITLES[playerId] || 'Roi Souverain';
if (regime === 'fasciste') return 'Guide Suprême';
if (regime === 'communiste') return 'Secrétaire Général';
if (regime === 'anarchiste') return 'Délégué des Assemblées';
return c ? c.titleDefault : 'Chef de l’État';
}
const FR_NO_ARTICLE_COUNTRIES = new Set([
'Israël', 'Cuba', 'Singapour', 'Monaco', 'Malte', 'Chypre', 'Taïwan', 'Madagascar',
'Haïti', 'Panama', 'Oman', 'Bahreïn', 'Djibouti', 'Andorre', 'Saint-Marin',
'Cap-Vert', 'Maurice', 'Nauru', 'Palaos', 'Samoa', 'Tonga', 'Tuvalu', 'Vanuatu',
'Kiribati', 'Brunei', 'Timor oriental', 'Sainte-Lucie', 'Saint-Vincent-et-les-Grenadines',
'Antigua-et-Barbuda', 'Saint-Christophe-et-Niévès', 'Sao Tomé-et-Principe', 'Gibraltar',
'Hong Kong', 'Macao', 'Porto Rico', 'Guam', 'Aruba', 'Curaçao', 'Bermudes'
]);
const FR_PLURAL_COUNTRIES = /^(États-Unis|Pays-Bas|Émirats|Philippines|Maldives|Seychelles|Comores|Bahamas|Îles\b|Salomon|Fidji|Marshall|Caïmans|Malouines|Turques)/i;
const FR_MASC_ENDING_E = new Set(['Mexique', 'Cambodge', 'Mozambique', 'Zimbabwe', 'Belize', 'Suriname', 'Zaïre']);
function formatPluralFr(count, singular, plural = null) {
const n = Math.round(Number(count) || 0);
const word = Math.abs(n) <= 1 ? singular : (plural || `${singular}s`);
return `${n} ${word}`;
}
function formatCountryWithArticle(rawName, opts = {}) {
const name = String(rawName || '').trim();
if (!name) return '';
const capitalize = opts.capitalize !== false;
const prep = opts.prep || null; // 'de' | 'en' | 'a' | null
const hasLeadingArticle = /^(le |la |les |l['’])/i.test(name);
if (hasLeadingArticle) {
if (prep === 'de') {
if (/^les /i.test(name)) return `des ${name.slice(4)}`;
if (/^le /i.test(name)) return `du ${name.slice(3)}`;
if (/^la /i.test(name)) return `de la ${name.slice(3)}`;
if (/^l['’]/i.test(name)) return `de l’${name.slice(2)}`;
}
if (prep === 'a') {
if (/^les /i.test(name)) return `aux ${name.slice(4)}`;
if (/^le /i.test(name)) return `au ${name.slice(3)}`;
if (/^la /i.test(name)) return `à la ${name.slice(3)}`;
if (/^l['’]/i.test(name)) return `à l’${name.slice(2)}`;
}
return capitalize ? name.charAt(0).toUpperCase() + name.slice(1) : name.charAt(0).toLowerCase() + name.slice(1);
}
const startsVowel = /^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜŒÆ]|^H(?![oô]nduras|aïti|ongrie)/i.test(name);
if (FR_NO_ARTICLE_COUNTRIES.has(name)) {
if (prep === 'de') return startsVowel ? `d’${name}` : `de ${name}`;
if (prep === 'en' || prep === 'a') return `à ${name}`;
return name;
}
let det = 'le';
if (FR_PLURAL_COUNTRIES.test(name)) {
det = 'les';
} else if (/^(Empire|Union|État|Ordre|Archipel)/i.test(name)) {
det = 'l’';
} else if (/^(République|Fédération|Confédération|Commune|Principauté|Démocratie|Coalition|Ligue|Alliance|Couronne)/i.test(name)) {
det = 'la';
} else if (/^(Royaume|Grand-Duché|Duché|Sultanat|Émirat|Califat|Protectorat|Commonwealth|Dominion|Premier Empire)/i.test(name)) {
det = startsVowel ? 'l’' : 'le';
} else if (startsVowel) {
det = 'l’';
} else if (name.endsWith('e') && !FR_MASC_ENDING_E.has(name)) {
det = 'la';
} else {
det = 'le';
}
if (prep === 'de') {
if (det === 'les') return `des ${name}`;
if (det === 'le') return `du ${name}`;
if (det === 'la') return `de la ${name}`;
return `de l’${name}`;
}
if (prep === 'a') {
if (det === 'les') return `aux ${name}`;
if (det === 'le') return `au ${name}`;
if (det === 'la') return `à la ${name}`;
return `à l’${name}`;
}
if (prep === 'en') {
if (det === 'les') return `aux ${name}`;
if (det === 'le') return `au ${name}`;
return `en ${name}`;
}
const outDet = capitalize ? (det.charAt(0).toUpperCase() + det.slice(1)) : det;
return det === 'l’' ? `${outDet}${name}` : `${outDet} ${name}`;
}
function formatPlaceWithArticle(rawPlace, opts = {}) {
const place = String(rawPlace || '').trim();
if (!place) return '';
if (/^(le |la |les |l['’]|au |aux |à |chez )/i.test(place)) return place;
if (/^(Zhongnanhai|Downing Street|Whitehall|Capitol Hill|Putrajaya|Brasília|Canberra)/i.test(place)) return place;
const femPattern = /^(Maison|Chancellerie|Cité|Résidence|Présidence|Villa|Casa|Tour|Cour|Salle|Chambre|Diète|Douma|Knesset|Gouvernance|Forteresse|Citadelle|Mairie)/i;
const vowelPattern = /^(Hôtel|Assemblée|Élysée|Escurial|Alhambra|Alvorada|Akasaka|Istana|Aso Rock|Union Buildings|Oosterdok)/i;
let art = 'le ';
if (vowelPattern.test(place)) art = 'l’';
else if (femPattern.test(place)) art = 'la ';
else if (/^10 Downing/i.test(place)) art = 'le ';
const full = `${art}${place}`;
if (opts.capitalize) return full.charAt(0).toUpperCase() + full.slice(1);
return full;
}
var _terrIdxVer = -1;
var _terrIdxTurn = -1;
var _terrIdxNationsRef = null;
var _terrControlledMap = Object.create(null);
var _terrDirectMap = Object.create(null);
var _terrNeighborsCache = Object.create(null);
function invalidateTerritoryIndex() {
_terrIdxVer = -1;
_terrIdxNationsRef = null;
}
function _ensureTerritoryIndex() {
const nations = state && state.nations;
const curVer = (typeof mapStateVersion === 'number') ? mapStateVersion : 0;
const curTurn = (state && state.turn) || 0;
if (_terrIdxNationsRef === nations && _terrIdxVer === curVer && _terrIdxTurn === curTurn) return;
_terrIdxNationsRef = nations;
_terrIdxVer = curVer;
_terrIdxTurn = curTurn;
const ctrlMap = Object.create(null);
const dirMap = Object.create(null);
if (nations) {
for (const id in nations) {
const n = nations[id];
if (!n) continue;
if (!isNationConquered(n)) {
if (!ctrlMap[id]) ctrlMap[id] = [];
ctrlMap[id].push(id);
if (!dirMap[id]) dirMap[id] = [];
dirMap[id].push(id);
}
if (n.annexedBy) {
const ob = n.annexedBy;
if (!ctrlMap[ob]) ctrlMap[ob] = [];
ctrlMap[ob].push(id);
if (!dirMap[ob]) dirMap[ob] = [];
dirMap[ob].push(id);
} else if (n.vassalOf) {
const vo = n.vassalOf;
if (!ctrlMap[vo]) ctrlMap[vo] = [];
ctrlMap[vo].push(id);
}
if (n.partition && Array.isArray(n.partition.owners)) {
const owners = n.partition.owners;
for (let oi = 0; oi < owners.length; oi++) {
const po = owners[oi];
if (!ctrlMap[po]) ctrlMap[po] = [];
if (ctrlMap[po].indexOf(id) === -1) ctrlMap[po].push(id);
if (!dirMap[po]) dirMap[po] = [];
if (dirMap[po].indexOf(id) === -1) dirMap[po].push(id);
}
}
}
}
_terrControlledMap = ctrlMap;
_terrDirectMap = dirMap;
_terrNeighborsCache = Object.create(null);
}
function getExpandedNeighbors(nationId) {
if (!nationId) return [];
_ensureTerritoryIndex();
const cached = _terrNeighborsCache[nationId];
if (cached) return cached;
const controlled = getControlledTerritories(nationId);
const ownedSet = new Set(controlled);
const out = new Set();
for (let i = 0; i < controlled.length; i++) {
const def = getCountryDef(controlled[i]);
if (!def) continue;
const ln = def.landNeighbors;
if (ln) {
for (let j = 0; j < ln.length; j++) {
if (!ownedSet.has(ln[j])) out.add(ln[j]);
}
}
const sl = def.seaLinks;
if (sl) {
for (let j = 0; j < sl.length; j++) {
if (!ownedSet.has(sl[j])) out.add(sl[j]);
}
}
}
const arr = Array.from(out);
_terrNeighborsCache[nationId] = arr;
return arr;
}
function purgeAnnexedNationData(annexedId, victorId = null, opts = null) {
if (!annexedId || !state) return;
const n = state.nations && state.nations[annexedId];
const annexedName = (n && n.name) || (COUNTRIES_MAP[annexedId] && COUNTRIES_MAP[annexedId].name) || '';
if (n) {
n.vassalOf = null;
n.vassalLoyalty = 0;
n.vassalPolicy = 'standard';
n.vassalSinceTurn = null;
n.rebelFromOverlord = null;
n.independenceSupporters = [];
n.partition = null;
n.occupiedBy = null;
n.allyWithPlayer = false;
n.defensePactWithPlayer = false;
n.researchPactWithPlayer = false;
n.tradeWithPlayer = false;
n.tradePactWithPlayer = false;
n.hostileToPlayer = false;
n.dynasticMarriage = false;
n.tradeEmbargo = false;
n.airspaceClosed = false;
n.openSkies = false;
n.openSkiesWithPlayer = false;
n.highTariffs = false;
n.tariffsOnPlayer = false;
n.demilitarizedTurns = 0;
n.swiftExcludedTurns = 0;
n.rndFreezeTurns = 0;
n.cableSabotagedTurns = 0;
n.debtToPlayer = 0;
n.civilWar = { active: false, turnsLeft: 0, rebelIdeology: 'communiste' };
n.aiAllies = [];
n.aiDefensePacts = [];
n.aiTradePacts = [];
n.aiEnemies = [];
n.army = 0;
n.stability = 0;
}
if (state.nations) {
for (const oid in state.nations) {
const other = state.nations[oid];
if (!other || oid === annexedId) continue;
if (other.rebelFromOverlord === annexedId) other.rebelFromOverlord = null;
if (other.occupiedBy === annexedId) other.occupiedBy = null;
if (Array.isArray(other.independenceSupporters) && other.independenceSupporters.includes(annexedId)) {
other.independenceSupporters = other.independenceSupporters.filter(x => x !== annexedId);
}
if (Array.isArray(other.aiAllies) && other.aiAllies.includes(annexedId)) {
other.aiAllies = other.aiAllies.filter(x => x !== annexedId);
}
if (Array.isArray(other.aiDefensePacts) && other.aiDefensePacts.includes(annexedId)) {
other.aiDefensePacts = other.aiDefensePacts.filter(x => x !== annexedId);
}
if (Array.isArray(other.aiTradePacts) && other.aiTradePacts.includes(annexedId)) {
other.aiTradePacts = other.aiTradePacts.filter(x => x !== annexedId);
}
if (Array.isArray(other.aiEnemies) && other.aiEnemies.includes(annexedId)) {
other.aiEnemies = other.aiEnemies.filter(x => x !== annexedId);
}
}
}
if (Array.isArray(state.wars)) {
state.wars = state.wars.filter(w => w && w.defender !== annexedId && w.attacker !== annexedId);
if (typeof sanitizeActiveWars === 'function') sanitizeActiveWars();
}
if (state.selectedWarId && (!Array.isArray(state.wars) || !state.wars.some(w => w.id === state.selectedWarId))) {
state.selectedWarId = null;
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
}
if (typeof _peaceConferenceQueue !== 'undefined' && Array.isArray(_peaceConferenceQueue)) {
_peaceConferenceQueue = _peaceConferenceQueue.filter(q => q && q.defender && q.defender.id !== annexedId);
}
if (state.federation && Array.isArray(state.federation.members)) {
state.federation.members = state.federation.members.filter(m => m !== annexedId);
}
if (Array.isArray(state.blocs)) {
for (let bi = state.blocs.length - 1; bi >= 0; bi--) {
const b = state.blocs[bi];
if (!b) continue;
if (Array.isArray(b.members)) {
b.members = b.members.filter(m => m !== annexedId);
}
if (b.leaderId === annexedId) {
const livingMembers = (b.members || []).filter(mid => {
const mn = state.nations && state.nations[mid];
return mn && !isNationConquered(mn);
});
if (livingMembers.length > 0) {
livingMembers.sort((a, c) => (typeof getPowerScore === 'function' ? getPowerScore(c) - getPowerScore(a) : 0));
b.leaderId = livingMembers[0];
} else {
b.leaderId = null;
}
}
if (b.custom && (!b.members || b.members.length === 0)) {
state.blocs.splice(bi, 1);
}
}
_blocLookupMap = null;
_blocLookupSig = '';
}
if (state.monetary && state.monetary.commonCurrency && Array.isArray(state.monetary.commonCurrency.members)) {
state.monetary.commonCurrency.members = state.monetary.commonCurrency.members.filter(m => m !== annexedId);
}
if (state.market && Array.isArray(state.market.exportRoutes)) {
state.market.exportRoutes = state.market.exportRoutes.filter(er => er && er.a !== annexedId && er.b !== annexedId);
}
if (Array.isArray(state.customInfra)) {
const keptInfra = [];
for (let ci = 0; ci < state.customInfra.length; ci++) {
const c = state.customInfra[ci];
if (!c) continue;
if (c.allAllies && Array.isArray(c.nations)) {
c.nations = c.nations.filter(nid => nid !== annexedId);
if (c.nations.length >= 2 && c.owner !== annexedId) {
keptInfra.push(c);
} else {
if (state.infraStatus && c.id) delete state.infraStatus[c.id];
if (state.inspectedInfra === c.id) state.inspectedInfra = null;
}
} else {
const mentions = c.owner === annexedId || (Array.isArray(c.nations) && c.nations.includes(annexedId));
if (mentions) {
if (state.infraStatus && c.id) delete state.infraStatus[c.id];
if (state.inspectedInfra === c.id) state.inspectedInfra = null;
} else {
keptInfra.push(c);
}
}
}
state.customInfra = keptInfra;
}
if (state.operatorEspionage && typeof state.operatorEspionage === 'object') {
for (const opKey in state.operatorEspionage) {
const es = state.operatorEspionage[opKey];
const keyHit = opKey.startsWith(annexedId + '|') || opKey.startsWith(annexedId + ':') || opKey.endsWith('|' + annexedId);
if (keyHit || (es && (es.ownerId === annexedId || es.countryId === annexedId))) {
delete state.operatorEspionage[opKey];
}
}
}
if (state.straitBlockades && typeof state.straitBlockades === 'object') {
for (const sid in state.straitBlockades) {
const blk = state.straitBlockades[sid];
if (!blk || blk.targetId === annexedId || blk.actorId === annexedId || blk.ownerId === annexedId) {
delete state.straitBlockades[sid];
}
}
}
if (state.spaceProgram && state.spaceProgram.rivals && state.spaceProgram.rivals[annexedId]) {
delete state.spaceProgram.rivals[annexedId];
}
if (state.defconSystem) {
const ar = state.defconSystem.armsRace;
if (ar) {
if (ar.aiArsenals && ar.aiArsenals[annexedId]) delete ar.aiArsenals[annexedId];
if (ar.rivalTargetId === annexedId) ar.rivalTargetId = null;
}
const esp = state.defconSystem.espionage;
if (esp) {
if (esp.cells && esp.cells[annexedId]) delete esp.cells[annexedId];
if (esp.selectedTargetId === annexedId) esp.selectedTargetId = null;
}
}
if (Array.isArray(state.worldCrises) && state.worldCrises.length > 0) {
const beforeLen = state.worldCrises.length;
state.worldCrises = state.worldCrises.filter(wc => !wc || !Array.isArray(wc.actors) || !wc.actors.includes(annexedId));
if (state.worldCrises.length !== beforeLen && typeof closeModal === 'function') {
const wm = document.getElementById('modal-world');
if (wm && wm.classList.contains('open')) closeModal('modal-world');
}
}
if (state.pendingDiploOffer) {
const po = state.pendingDiploOffer;
if (po.fromId === annexedId || po.foeId === annexedId || po.otherId === annexedId) {
state.pendingDiploOffer = null;
}
}
if (state.pendingRefugeeCard) {
const pr = state.pendingRefugeeCard;
if (
pr.fromId === annexedId || pr.toId === annexedId ||
(annexedName && (pr.fromName === annexedName || pr.toName === annexedName))
) {
state.pendingRefugeeCard = null;
}
}
if (Array.isArray(state.mapAnimations)) {
state.mapAnimations = state.mapAnimations.filter(a => a && a.from !== annexedId && a.to !== annexedId);
}
if (state.prevRankMap && Object.prototype.hasOwnProperty.call(state.prevRankMap, annexedId)) {
delete state.prevRankMap[annexedId];
}
if (typeof syncSuperpowersFromNations === 'function') {
syncSuperpowersFromNations();
}
if (state.inspectedId === annexedId) {
state.inspectedId = (victorId && victorId !== state.playerId) ? victorId : null;
if (typeof closeModal === 'function') {
const nm = document.getElementById('modal-nation');
if (nm && nm.classList.contains('open')) closeModal('modal-nation');
}
}
if (state.hoverId === annexedId) state.hoverId = null;
if (state.autonomyMetropole === annexedId) state.autonomyMetropole = null;
if (state.inspectedVehicle) {
const iv = state.inspectedVehicle;
if (iv.from === annexedId || iv.to === annexedId || iv.ownerId === annexedId || iv.flag === annexedId || iv.originId === annexedId || iv.destId === annexedId) {
state.inspectedVehicle = null;
}
}
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
if (typeof markMapDirty === 'function') markMapDirty();
const skipCard = Boolean(opts && opts.skipCardRedraw);
if (!skipCard && state.started && !state.ended && state.currentCard && state.currentCard.card) {
if (typeof isCardReferencingAnnexedNation === 'function' && isCardReferencingAnnexedNation(state.currentCard.card)) {
if (typeof drawNextCard === 'function') drawNextCard();
} else if (typeof sanitizeCardForAnnexedNations === 'function') {
const hasDeadSp = Array.isArray(state.currentCard.card.choices) && state.currentCard.card.choices.some(ch => ch && ch.sp && Object.prototype.hasOwnProperty.call(ch.sp, annexedId));
if (hasDeadSp && typeof renderCardUI === 'function') {
renderCardUI(sanitizeCardForAnnexedNations(state.currentCard.card), state.currentCard.isUrgent);
}
}
}
if (!(opts && opts.skipHudRefresh)) {
if (typeof renderCrisesSlot === 'function') renderCrisesSlot(true);
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
}
}
function absorbNationCompletely(defender, victorId) {
if (!defender || !victorId || defender.id === victorId) return;
const oldName = defender.name;
for (const id in state.nations) {
const other = state.nations[id];
if (!other || id === defender.id) continue;
if (other.annexedBy === defender.id) other.annexedBy = victorId;
if (other.vassalOf === defender.id) {
const oldLoy = typeof other.vassalLoyalty === 'number' ? other.vassalLoyalty : 60;
if (oldLoy < 50 || other.id === victorId) {
other.vassalOf = null;
other.vassalPolicy = 'standard';
other.independenceSupporters = [];
other.rebelFromOverlord = null;
other.army = Math.max(other.army || 30, 35);
if (typeof addChronicle === 'function') {
addChronicle(`🕊️ ÉMANCIPATION : Suite à la chute ${formatCountryWithArticle(oldName, { prep: 'de' })}, ${formatCountryWithArticle(other.name, { capitalize: false })} proclame son indépendance !`, 'diplomacy');
}
} else {
other.vassalOf = victorId;
other.vassalLoyalty = 48;
other.vassalPolicy = 'standard';
other.vassalSinceTurn = (state && state.turn) || 1;
other.independenceSupporters = [];
if (victorId === state.playerId) {
other.allyWithPlayer = true;
other.hostileToPlayer = false;
other.relWithPlayer = Math.max(other.relWithPlayer ?? 55, 62);
}
}
}
}
defender.annexedBy = victorId;
purgeAnnexedNationData(defender.id, victorId);
captureMapSnapshot(true);
if (victorId === state.playerId) {
state.trophies.totalAnnexations = (state.trophies.totalAnnexations || 0) + 1;
const vDef = getCountryDef(victorId);
const dDef = getCountryDef(defender.id);
addThreatLevel(isMinorOrDependencyTerritory(dDef) ? 6 : 12, `annexion de ${oldName}`);
if (victorId === 'VA' && defender.id === 'IT') {
state.trophies.easterVaticanRome = true;
state.softPower = clamp((state.softPower || 40) + 18, 0, 100);
spawnShockwave('IT', '#FACC15', 165);
publishNewsArticle(
'ÉDITION SPÉCIALE · EASTER EGG',
'HABEMUS IMPERIUM : Le Vatican encercle enfin Rome à l’envers !',
'L’enclave de 0,44 km² vient d’absorber toute la péninsule italienne. La Garde Suisse défile du Colisée jusqu’aux Alpes sous les cloches de Saint-Pierre.',
true
);
setTicker('⛪ EASTER EGG DÉBLOQUÉ : HABEMUS IMPERIUM — Le Vatican absorbe l’Italie !');
} else if (victorId === 'MC' && defender.id === 'FR') {
state.trophies.easterMonacoFrance = true;
state.softPower = clamp((state.softPower || 40) + 18, 0, 100);
spawnShockwave('FR', '#FACC15', 165);
publishNewsArticle(
'ÉDITION SPÉCIALE · EASTER EGG',
'RACHAT HOSTILE : Monaco acquiert la France au mètre carré !',
'Après avoir réaménagé la Côte d’Azur, la Principauté étend le circuit de Formule 1 jusqu’aux Champs-Élysées. Les bourses mondiales applaudissent.',
true
);
setTicker('🏎️ EASTER EGG DÉBLOQUÉ : La Principauté de Monaco rachète la France !');
} else if (victorId === 'LI' && (defender.id === 'CH' || defender.id === 'AT')) {
state.trophies.easterLiechtenstein81 = true;
state.softPower = clamp((state.softPower || 40) + 15, 0, 100);
spawnShockwave(defender.id, '#FACC15', 155);
publishNewsArticle(
'ÉDITION SPÉCIALE · EASTER EGG',
`L’ARMÉE DES 81 SOLDATS TRIOMPHE : ${vDef.name} annexe ${oldName} !`,
'Fidèle à la légende de 1866 où 80 soldats étaient revenus à 81, Vaduz vient de conquérir son voisin alpin par pur charisme stratégique.',
true
);
setTicker(`🥾 EASTER EGG DÉBLOQUÉ : L’armée des 81 soldats du Liechtenstein conquiert ${oldName} !`);
} else if (victorId === 'SM' && defender.id === 'IT') {
state.trophies.easterDavidGoliath = true;
state.softPower = clamp((state.softPower || 40) + 18, 0, 100);
spawnShockwave('IT', '#FACC15', 165);
publishNewsArticle(
'ÉDITION SPÉCIALE · EASTER EGG',
'301 AP. J.-C. — LA REVANCHE DU MONT TITANO : Saint-Marin unifie l’Italie !',
'La plus vieille république du monde quitte enfin son sommet rocheux pour gouverner toute la botte italienne.',
true
);
setTicker('📜 EASTER EGG DÉBLOQUÉ : Saint-Marin (301 ap. J.-C.) unifie l’Italie !');
} else if (vDef && (vDef.tier === 'petite' || vDef._isMicroState || HIT_COMPACT_SET.has(victorId) || Boolean(MICRO_EASTER_EGG_CARDS[victorId])) && dDef && (dDef.tier === 'majeure' || dDef.tier === 'grande' || dDef.tier === 'superpuissance')) {
state.trophies.easterDavidGoliath = true;
state.softPower = clamp((state.softPower || 40) + 14, 0, 100);
spawnShockwave(defender.id, '#FACC15', 160);
publishNewsArticle(
'EXPLOIT HISTORIQUE · DAVID CONTRE GOLIATH',
`STUPEUR PLANÉTAIRE : Le petit État de ${vDef.name} fait tomber le géant ${oldName} !`,
`Les manuels d’histoire militaire sont réécrits ce matin : parti d’un territoire minuscule, ${vDef.name} vient d’annexer une puissance majeure (${oldName}).`,
true
);
setTicker(`🪨 EASTER EGG « DAVID CONTRE GOLIATH » : ${vDef.name} fait tomber ${oldName} !`);
}
} else if (state.nations[victorId]) {
state.nations[victorId].economy = clamp(state.nations[victorId].economy + 5, 10, 100);
state.nations[victorId].army = clamp(state.nations[victorId].army + 3, 10, 100);
}
publishNewsArticle(
'CARTE MONDIALE REDESSINÉE',
`Disparition ${formatCountryWithArticle(oldName, { prep: 'de' })} : ${formatCountryWithArticle(getNationDisplayName(victorId))} absorbe l’intégralité du territoire`,
`À la suite de l’annexion totale, ${formatCountryWithArticle(oldName, { capitalize: false })} cesse d’exister sur la scène internationale. Ses frontières, ses provinces et ses infrastructures sont pleinement intégrées au territoire souverain ${formatCountryWithArticle(getNationDisplayName(victorId), { prep: 'de' })}.`,
true
);
if (typeof syncPlayerCouncilSeats === 'function') syncPlayerCouncilSeats(false);
}
function evaluateFormable(fDef) {
const controlled = new Set(getControlledTerritories(state.playerId));
const isEligible = !fDef.eligible || fDef.eligible.includes(state.playerId);
const alreadyFormed = state.formedNation && state.formedNation.id === fDef.id;
const reqAll = fDef.reqAll || [];
const reqAny = fDef.reqAny || [];
const reqAnyCount = fDef.reqAnyCount || 0;
const missingAll = reqAll.filter(id => !controlled.has(id));
const ownedAny = reqAny.filter(id => controlled.has(id));
const meetsAll = missingAll.length === 0;
const meetsAny = ownedAny.length >= reqAnyCount;
const ownedTotal = controlled.size;
const meetsMinOwned = !fDef.reqMinOwned || ownedTotal >= fDef.reqMinOwned;
const activeConts = getActiveContinents().length;
const meetsMinConts = !fDef.reqMinConts || activeConts >= fDef.reqMinConts;
const canForm = isEligible && !alreadyFormed && meetsAll && meetsAny && meetsMinOwned && meetsMinConts;
return {
isEligible, alreadyFormed, canForm, controlled,
missingAll, ownedAny, reqAnyCount, ownedTotal, activeConts,
meetsAll, meetsAny, meetsMinOwned, meetsMinConts
};
}
function getReadyFormables() {
if (!state.started || state.ended) return [];
return FORMABLE_NATIONS_DEF.filter(f => evaluateFormable(f).canForm);
}
function proclaimFormableNation(formId) {
const fDef = FORMABLE_NATIONS_DEF.find(f => f.id === formId);
if (!fDef) return;
const ev = evaluateFormable(fDef);
if (!ev.canForm) return;
SFX.election();
state.formedNation = {
id: fDef.id,
name: fDef.name,
short: fDef.short,
title: fDef.title,
capital: fDef.capital,
palace: fDef.palace,
color: fDef.color,
bonusDesc: fDef.bonusDesc,
perks: { ...(fDef.perks || {}) }
};
state.trophies.formablesProclaimed = (state.trophies.formablesProclaimed || 0) + 1;
state.stats.pop = clamp(state.stats.pop + 8);
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.arm = clamp(state.stats.arm + 5);
state.softPower = clamp((state.softPower || 40) + 12, 0, 100);
spawnShockwave(state.playerId, '#E5B94C', 220);
spawnShockwave(state.playerId, '#FFFFFF', 150);
addChronicle(`👑 PROCLAMATION HISTORIQUE : ${fDef.name} est proclamé depuis ${fDef.palace} ! Nouveau drapeau impérial et bonus permanents activés.`, 'good');
publishNewsArticle(
'ÉDITION SPÉCIALE · PROCLAMATION',
`NAISSANCE DE ${fDef.name.toUpperCase()} : UNE NOUVELLE SUPERPUISSANCE EST NÉE`,
`Dans un fracas historique, ${fDef.title} a proclamé l’avènement de ${fDef.name} depuis ${fDef.palace}. Un nouveau drapeau flotte désormais sur l’ensemble des provinces unifiées, bouleversant durablement l’ordre mondial.`,
true
);
setTicker(`👑 NATION FORMÉE : ${fDef.name} proclamé ! (${fDef.bonusDesc})`);
renderNationFormables();
updateAllHUD();
}
function updateJournalBadge() {
const count = Math.max(0, state.unreadNews || 0);
['journal-badge', 'journal-badge-mobile', 'dock-badge-journal'].forEach(bid => {
const el = document.getElementById(bid);
if (!el) return;
el.textContent = count > 9 ? '9+' : String(count);
el.classList.toggle('empty', count === 0);
});
}
function publishNewsArticle(category, headline, body, isBreaking = false, meta = null) {
if (!state.newspaper) state.newspaper = [];
if (state.newspaper.length > 0 && state.newspaper[0].turn === state.turn && state.newspaper[0].headline === headline) {
return;
}
const articleObj = {
id: `news_${state.turn}_${state.newspaper.length}_${Math.floor(Math.random() * 999)}`,
turn: state.turn,
date: formatDate(state.turn),
category: category || 'MONDE',
headline,
body,
isBreaking: Boolean(isBreaking)
};
if (meta && typeof meta === 'object') {
if (meta.anthemCountryId) articleObj.anthemCountryId = String(meta.anthemCountryId).toUpperCase();
if (meta.anthemIdeology) articleObj.anthemIdeology = String(meta.anthemIdeology);
}
state.newspaper.unshift(articleObj);
if (state.newspaper.length > 48) state.newspaper.pop();
state.unreadNews = Math.min(99, (state.unreadNews || 0) + 1);
updateJournalBadge();
}
let _journalActiveFilter = 'all';
function getJournalArticleClass(cat) {
const c = String(cat || '').toUpperCase();
if (/TECH|INNOVATION|R&D|ESPACE/.test(c)) return 'cat-tech';
if (/MARCHÉ|CONCURRENCE|ÉCONOMIE|COMMERCE/.test(c)) return 'cat-econ';
if (/GUERRE|CONFLIT|NUCLÉAIRE|URGENCE|CYBER/.test(c)) return 'cat-war';
if (/IDÉOLOG|POLITIQUE|RESTAURATION|PROCLAMATION/.test(c)) return 'cat-ideo';
if (/DIPLOMAT|PAIX|ALLIANCE|SOLIDARITÉ/.test(c)) return 'cat-diplo';
return '';
}
function matchesJournalFilter(article, filterKey) {
if (!filterKey || filterKey === 'all') return true;
const c = String(article.category || '').toUpperCase();
if (filterKey === 'tech') return /TECH|INNOVATION|R&D|ESPACE|SCIEN/.test(c);
if (filterKey === 'econ') return /MARCHÉ|CONCURRENCE|ÉCONOMIE|COMMERCE|ENTREPRISE/.test(c);
if (filterKey === 'war') return /GUERRE|CONFLIT|NUCLÉAIRE|URGENCE|CYBER|ALERTE|TENSION/.test(c);
if (filterKey === 'poli') return /IDÉOLOG|POLITIQUE|DIPLOMAT|PAIX|ALLIANCE|INVESTITURE|RESTAURATION|PROCLAMATION/.test(c);
return true;
}
function renderJournalContent() {
const contentEl = document.getElementById('journal-content');
if (!contentEl) return;
const allArticles = state.newspaper || [];
const filtered = allArticles.filter(a => matchesJournalFilter(a, _journalActiveFilter));
const techCount = allArticles.filter(a => matchesJournalFilter(a, 'tech')).length;
const econCount = allArticles.filter(a => matchesJournalFilter(a, 'econ')).length;
const techFeed = (state.corporate && Array.isArray(state.corporate.techFeed)) ? state.corporate.techFeed.slice(0, 4) : [];
const filterBarHTML = `
<div class="journal-filters" role="tablist" aria-label="Filtrer les rubriques du journal">
<button type="button" class="journal-filter-btn ${_journalActiveFilter === 'all' ? 'active' : ''}" data-jfilter="all">📰 Toutes (${allArticles.length})</button>
<button type="button" class="journal-filter-btn ${_journalActiveFilter === 'tech' ? 'active' : ''}" data-jfilter="tech">🔬 Tech & Entreprises (${techCount})</button>
<button type="button" class="journal-filter-btn ${_journalActiveFilter === 'econ' ? 'active' : ''}" data-jfilter="econ">📈 Marchés & Concurrence (${econCount})</button>
<button type="button" class="journal-filter-btn ${_journalActiveFilter === 'war' ? 'active' : ''}" data-jfilter="war">⚔️ Conflits & Alertes</button>
<button type="button" class="journal-filter-btn ${_journalActiveFilter === 'poli' ? 'active' : ''}" data-jfilter="poli">🏛️ Politique & Diplomatie</button>
</div>
`;
const techStripHTML = techFeed.length > 0 ? `
<section class="journal-tech-strip" aria-label="Dernières technologies des entreprises">
<div class="journal-tech-head">
<strong>🔬 Veille Technologique — Dernières Innovations des Entreprises</strong>
<span>Percées R&D nationales & mondiales</span>
</div>
<div class="journal-tech-grid">
${techFeed.map(item => `
<div class="journal-tech-chip ${item.isPlayer ? 'is-player' : ''}">
<div class="journal-tech-chip-top">
<strong>${escapeHTML(item.icon || '🔬')} ${escapeHTML(item.company)}</strong>
<span class="journal-tech-lvl">Niv.${item.level || 1} · ${escapeHTML(item.nationName || '')}</span>
</div>
<div class="journal-tech-title">${escapeHTML(item.title)}</div>
<div class="journal-tech-meta">${escapeHTML(item.date || '')}${item.isPlayer ? ' · Champion national' : ' · Concurrent mondial'}</div>
</div>
`).join('')}
</div>
</section>
` : '';
if (filtered.length === 0) {
contentEl.innerHTML = `${filterBarHTML}${techStripHTML}<div style="text-align:center;padding:22px;color:var(--text-muted);font-size:13px">Aucune dépêche dans cette rubrique pour le moment. Avancez quelques mois ou investissez en R&D industrielle.</div>`;
} else {
const lead = filtered[0];
const rest = filtered.slice(1, 19);
const renderNewsAnthemBtn = (art) => {
if (!art || !art.anthemCountryId || !art.anthemIdeology) return '';
const cur = (typeof IdeologyAudioManager !== 'undefined' && IdeologyAudioManager.getState)
? IdeologyAudioManager.getState().current
: null;
const isPlaying = Boolean(cur && cur.countryId === art.anthemCountryId && cur.ideology === art.anthemIdeology);
return `<div class="news-anthem-row"><button type="button" class="news-anthem-btn${isPlaying ? ' is-playing' : ''}" data-news-anthem-country="${escapeHTML(art.anthemCountryId)}" data-news-anthem-ideology="${escapeHTML(art.anthemIdeology)}">${isPlaying ? '⏹ Arrêter l’hymne' : '🎵 Écouter l’hymne'}</button></div>`;
};
contentEl.innerHTML = `
${filterBarHTML}
${techStripHTML}
<article class="news-lead ${getJournalArticleClass(lead.category)}">
<div class="news-kicker">${lead.isBreaking ? '🔴 ÉDITION SPÉCIALE · ' : ''}${escapeHTML(lead.category)} · ${escapeHTML(lead.date)}</div>
<h3>${escapeHTML(lead.headline)}</h3>
<p>${escapeHTML(lead.body)}</p>
${renderNewsAnthemBtn(lead)}
</article>
${rest.length > 0 ? `
<div class="news-grid">
${rest.map(a => `
<article class="news-article ${getJournalArticleClass(a.category)}">
<div class="news-article-meta">
<span>${escapeHTML(a.category)}</span>
<span class="tabular">${escapeHTML(a.date)}</span>
</div>
<h4>${escapeHTML(a.headline)}</h4>
<p>${escapeHTML(a.body)}</p>
${renderNewsAnthemBtn(a)}
</article>
`).join('')}
</div>
` : ''}
`;
}
contentEl.querySelectorAll('[data-jfilter]').forEach(btn => {
btn.onclick = () => {
SFX.click();
_journalActiveFilter = btn.dataset.jfilter || 'all';
renderJournalContent();
};
});
contentEl.querySelectorAll('[data-news-anthem-country]').forEach(btn => {
btn.onclick = () => {
const cid = btn.dataset.newsAnthemCountry;
const ideo = btn.dataset.newsAnthemIdeology;
if (typeof IdeologyAudioManager !== 'undefined' && cid && ideo) {
IdeologyAudioManager.toggleCountryIdeology(cid, ideo, { crossfadeSec: 0.7 });
}
};
});
}
function openJournalModal() {
SFX.click();
state.unreadNews = 0;
updateJournalBadge();
const def = getCountryDef(state.playerId);
const dateEl = document.getElementById('journal-edition-date');
const metaEl = document.getElementById('journal-edition-meta');
const numEl = document.getElementById('journal-edition-num');
if (dateEl) dateEl.textContent = formatDate(state.turn);
if (metaEl) metaEl.textContent = `Édition Internationale · ${def ? def.capital : 'Monde'} · ${COUNTRIES_DEF.length} Nations · ${STRAITS_DEF.length} Détroits · DEFCON ${state.defcon}`;
if (numEl) numEl.textContent = `N° ${state.turn}`;
const mktStripEl = document.getElementById('journal-market-strip');
if (mktStripEl) mktStripEl.innerHTML = buildMarketStripHTML();
renderJournalContent();
openModal('modal-journal');
}
function addChronicle(text, kind = 'info') {
state.chronicle.unshift({ date: formatDate(state.turn), text, kind });
if (state.chronicle.length > 160) state.chronicle.pop();
if (state.started && (kind === 'war' || kind === 'danger' || kind === 'ideology' || kind === 'nuke' ||
(kind === 'diplomacy' && /PACTE|ALLIANCE|CONFLIT MONDIAL|ONU|PAIX|DÉTENTE|VASSAL|BLOCUS|DETTE/i.test(text)) ||
(kind === 'good' && /GRAND PROJET|FÉDÉRATION|GUERRE CIVILE|DISSOLUTION|VICTOIRE/i.test(text)))) {
const catMap = {
war: 'CONFLIT & DÉFENSE',
danger: 'ALERTE STRATÉGIQUE',
ideology: 'BOULEVERSEMENT POLITIQUE',
nuke: 'URGENCE NUCLÉAIRE',
diplomacy: 'DIPLOMATIE MONDIALE',
good: 'ÉCONOMIE & RÉUSSITE'
};
const parts = text.split(' : ');
const headline = parts.length > 1 ? parts[0].replace(/^[^\wÀ-ÿ]+/, '').trim() : text.slice(0, 74);
const body = parts.length > 1 ? parts.slice(1).join(' : ') : text;
publishNewsArticle(catMap[kind] || 'INTERNATIONAL', headline, body, kind === 'war' || kind === 'nuke' || kind === 'danger');
}
}
const MAX_VISIBLE_TOASTS = 3;
let _toastQueue = [];
let _toastRecentKeys = Object.create(null);
let _turnDigestActive = false;
let _turnDigestItems = [];
function beginTurnToastBatch() {
_turnDigestActive = true;
_turnDigestItems = [];
}
function flushTurnToastBatch() {
_turnDigestActive = false;
if (_turnDigestItems.length === 0) return;
const items = _turnDigestItems.slice();
_turnDigestItems = [];
if (items.length === 1) {
const t = items[0];
showToast(t.title, t.body, t.kind, t.icon, t.durationMs, true);
return;
}
const hasDanger = items.some(x => x.kind === 'danger');
const hasWarn = items.some(x => x.kind === 'warn');
const summaryLines = items.slice(0, 3).map(x => `${x.icon} ${x.title}`).join(' · ');
const extra = items.length > 3 ? ` (+${items.length - 3})` : '';
showToast(
`Bilan du mois (${items.length} événements)`,
`${summaryLines}${extra}`,
hasDanger ? 'danger' : hasWarn ? 'warn' : 'good',
hasDanger ? '🚨' : '📜',
4800,
true
);
}
function drainToastQueue() {
const stack = document.getElementById('toast-stack');
if (!stack) return;
while (stack.children.length < MAX_VISIBLE_TOASTS && _toastQueue.length > 0) {
const t = _toastQueue.shift();
const item = document.createElement('div');
item.className = `toast-item ${t.kind}`;
item.innerHTML = `<span class="toast-ico" aria-hidden="true">${t.icon}</span><div class="toast-body"><strong>${escapeHTML(t.title)}</strong>${t.body ? `<span>${escapeHTML(t.body)}</span>` : ''}</div>`;
const dismiss = () => {
if (!item.parentNode) return;
item.classList.add('toast-out');
setTimeout(() => { item.remove(); drainToastQueue(); }, 230);
};
item.addEventListener('click', dismiss);
stack.appendChild(item);
setTimeout(dismiss, t.durationMs);
}
}
function showToast(title, body = '', kind = 'info', icon = '🌐', durationMs = 3600, bypassBatch = false) {
if (!title) return;
const dedupKey = `${title}|${body}`;
const now = Date.now();
if (_toastRecentKeys[dedupKey] && (now - _toastRecentKeys[dedupKey]) < 1800) return;
_toastRecentKeys[dedupKey] = now;
if (_turnDigestActive && !bypassBatch) {
_turnDigestItems.push({ title, body, kind, icon, durationMs });
return;
}
_toastQueue.push({ title, body, kind, icon, durationMs });
if (_toastQueue.length > 8) _toastQueue = _toastQueue.slice(-8);
drainToastQueue();
}
let _lastMobTickerMsg = '';
let _lastMobTickerTs = 0;
function setTicker(msg) {
setTextIfChanged('ticker-msg', msg);
if (msg && window.innerWidth <= 850 && state.started) {
const txt = String(msg).trim();
const now = Date.now();
if (txt === _lastMobTickerMsg && (now - _lastMobTickerTs) < 2500) return;
const low = txt.toLowerCase();
const isImportant = /insuffisant|impossible|refus|erreur|bloqué|alerte|guerre|defcon|pénurie|révolte|blocus|victoire|défaite|paix|alliance|pacte|vassal|détroit|nucléaire|révolution|sanction|censure|rayonnement|horloge|easter/i.test(low);
if (isImportant) {
_lastMobTickerMsg = txt;
_lastMobTickerTs = now;
const kind = /erreur|refus|insuffisant|alerte|défaite|pénurie|révolte|blocus|guerre|censure/i.test(low)
? 'warn'
: /victoire|paix|alliance|pacte|easter/i.test(low) ? 'good' : 'info';
const colonIdx = txt.indexOf(' : ');
const tHead = colonIdx > 0 && colonIdx < 34 ? txt.slice(0, colonIdx) : 'Ordre Mondial';
const tBody = colonIdx > 0 && colonIdx < 34 ? txt.slice(colonIdx + 3) : txt;
showToast(tHead, tBody, kind, kind === 'warn' ? '⚠️' : kind === 'good' ? '✅' : '🌐', 3200);
}
}
}
function createDefaultMilStats() {
return {
milCasualties: 0,
civCasualties: 0,
enemyInflicted: 0,
equipmentLost: 0,
warsFought: 0,
warsStarted: 0,
victories: 0,
defeats: 0,
truces: 0,
nukeStrikesSuffered: 0,
civilWarCasualties: 0
};
}
function ensureNationMilStats(nationId) {
const n = state.nations && state.nations[nationId];
if (!n) return null;
if (!n.milStats || typeof n.milStats !== 'object') {
n.milStats = createDefaultMilStats();
} else {
const def = createDefaultMilStats();
for (const k in def) {
if (typeof n.milStats[k] !== 'number' || Number.isNaN(n.milStats[k])) {
n.milStats[k] = 0;
}
}
}
return n.milStats;
}
function ensureWarTelemetry(w) {
if (!w) return w;
if (typeof w.startedTurn !== 'number') w.startedTurn = state.turn || 1;
if (typeof w.turnsActive !== 'number') w.turnsActive = 0;
if (typeof w.attMilLoss !== 'number') w.attMilLoss = 0;
if (typeof w.attCivLoss !== 'number') w.attCivLoss = 0;
if (typeof w.attMatLoss !== 'number') w.attMatLoss = 0;
if (typeof w.defMilLoss !== 'number') w.defMilLoss = 0;
if (typeof w.defCivLoss !== 'number') w.defCivLoss = 0;
if (typeof w.defMatLoss !== 'number') w.defMatLoss = 0;
if (!w.mode) {
const reach = canLaunchLandInvasion(w.attacker, w.defender);
w.mode = reach.mode === 'amphibie' ? 'amphibie' : 'terrestre';
}
if (!w._countedStart) {
w._countedStart = true;
const aMs = ensureNationMilStats(w.attacker);
const dMs = ensureNationMilStats(w.defender);
if (aMs) { aMs.warsFought++; aMs.warsStarted++; }
if (dMs) { dMs.warsFought++; }
}
return w;
}
function getTierCasualtyScale(tier) {
if (tier === 'superpuissance') return 1.85;
if (tier === 'grande') return 1.35;
if (tier === 'regionale') return 0.92;
return 0.65;
}
function recordWarTurnCasualties(w, opts = {}) {
ensureWarTelemetry(w);
const att = state.nations[w.attacker];
const def = state.nations[w.defender];
if (!att || !def) return;
const attMs = ensureNationMilStats(w.attacker);
const defMs = ensureNationMilStats(w.defender);
w.turnsActive++;
const deployMult = opts.deployMult || 1.0;
const posture = opts.posture || w.posture || 'balanced';
const supplyLow = Boolean(opts.supplyLow || (typeof w.supply === 'number' && w.supply < 30));
const attScale = getTierCasualtyScale(att.tier);
const defScale = getTierCasualtyScale(def.tier);
const randA = 0.82 + Math.random() * 0.36;
const randD = 0.82 + Math.random() * 0.36;
let attMil = Math.round((1650 + (def.army || 50) * 26) * attScale * deployMult * (supplyLow ? 1.38 : 1.0) * randA);
let defMil = Math.round((1520 + (att.army || 50) * 28) * defScale * deployMult * randD);
let attCiv = Math.round(attMil * (0.08 + Math.random() * 0.08));
let defCiv = Math.round(defMil * (0.26 + Math.random() * 0.16));
let attMat = Math.max(4, Math.round(attMil / 95));
let defMat = Math.max(4, Math.round(defMil / 88));
if (posture === 'blitz') {
attMil = Math.round(attMil * 1.28);
defMil = Math.round(defMil * 1.22);
attMat = Math.round(attMat * 1.30);
defMat = Math.round(defMat * 1.25);
} else if (posture === 'attrition') {
attMil = Math.round(attMil * 0.82);
defMil = Math.round(defMil * 1.32);
defMat = Math.round(defMat * 1.22);
} else if (posture === 'strikes') {
attMil = Math.round(attMil * 0.72);
defCiv = Math.round(defCiv * 1.55);
defMat = Math.round(defMat * 1.60);
}
if (w.mode === 'amphibie') {
attMil = Math.round(attMil * 1.12);
attMat = Math.round(attMat * 1.18);
}
w.attMilLoss += attMil;
w.attCivLoss += attCiv;
w.attMatLoss += attMat;
w.defMilLoss += defMil;
w.defCivLoss += defCiv;
w.defMatLoss += defMat;
if (attMs) {
attMs.milCasualties += attMil;
attMs.civCasualties += attCiv;
attMs.enemyInflicted += defMil;
attMs.equipmentLost += attMat;
}
if (defMs) {
defMs.milCasualties += defMil;
defMs.civCasualties += defCiv;
defMs.enemyInflicted += attMil;
defMs.equipmentLost += defMat;
}
}
function recordWarConclusion(w, outcome, winnerId, summary) {
if (!w || w._recordedConclusion) return;
ensureWarTelemetry(w);
w._recordedConclusion = true;
const att = state.nations[w.attacker];
const def = state.nations[w.defender];
const attMs = ensureNationMilStats(w.attacker);
const defMs = ensureNationMilStats(w.defender);
if (winnerId === w.attacker) {
if (attMs) attMs.victories++;
if (defMs) defMs.defeats++;
} else if (winnerId === w.defender) {
if (defMs) defMs.victories++;
if (attMs) attMs.defeats++;
} else {
if (attMs) attMs.truces++;
if (defMs) defMs.truces++;
}
if (winnerId && winnerId === state.playerId && (w.attacker === state.playerId || w.defender === state.playerId) && state.trophies) {
state.trophies.warsWon = (state.trophies.warsWon || 0) + 1;
}
if (!Array.isArray(state.warHistory)) state.warHistory = [];
state.warHistory.unshift({
id: w.id || `hist_${state.turn}_${w.attacker}_${w.defender}`,
attacker: w.attacker,
defender: w.defender,
attackerName: att ? att.name : (getCountryDef(w.attacker)?.name || w.attacker),
defenderName: def ? def.name : (getCountryDef(w.defender)?.name || w.defender),
startedTurn: w.startedTurn || state.turn,
endedTurn: state.turn,
duration: Math.max(1, (state.turn - (w.startedTurn || state.turn)) + 1),
mode: outcome === 'nuke' ? 'nucléaire' : (w.mode || 'terrestre'),
outcome: outcome || 'truce',
winnerId: winnerId || null,
attMilLoss: w.attMilLoss || 0,
attCivLoss: w.attCivLoss || 0,
attMatLoss: w.attMatLoss || 0,
defMilLoss: w.defMilLoss || 0,
defCivLoss: w.defCivLoss || 0,
defMatLoss: w.defMatLoss || 0,
summary: summary || 'Fin des hostilités'
});
if (state.warHistory.length > 160) state.warHistory.length = 160;
}
function recordRemoteStrikeCasualties(attackerId, targetId, milLoss, civLoss, matLoss) {
const aMs = ensureNationMilStats(attackerId);
const tMs = ensureNationMilStats(targetId);
if (tMs) {
tMs.milCasualties += milLoss;
tMs.civCasualties += civLoss;
tMs.equipmentLost += matLoss;
}
if (aMs) {
aMs.enemyInflicted += milLoss;
}
}
function formatCasualtyCount(n) {
const v = Math.max(0, Math.round(n || 0));
if (v >= 1000000) return `${(v / 1000000).toFixed(2).replace('.', ',')} M`;
if (v >= 10000) return `${(v / 1000).toFixed(1).replace('.', ',')} k`;
if (v >= 1000) return `${(v / 1000).toFixed(2).replace('.', ',')} k`;
return v.toLocaleString('fr-FR');
}
const EU_CORE_DIPLO_IDS = new Set([
'FR','DE','IT','ES','PL','NL','BE','PT','AT','SE','FI','DK','IE','CZ','GR','RO','HU','BG','HR','SK','SI','LT','LV','EE','LU','MT','CY'
]);
const WESTERN_ALIGNED_IDS = new Set([
'US','CA','UK','NO','IS','CH','AU','NZ','JP','KR','TW','SG','IL'
]);
const PARIAH_RIVAL_IDS = new Set(['KP','IR','SY','AF','BY','VE','CU','MM','ER']);
function computeInitialRelWithPlayer(def, startVassalOf) {
if (!def || def.id === state.playerId) return null;
if (state.scenario === 'fragmented') return 50;
const pId = state.playerId;
const pDef = COUNTRIES_MAP[pId];
const pRegime = state.regime || state.orientation || 'centre';
const tIdeo = def.defaultIdeology || 'centre';
const pBloc = typeof getNationBloc === 'function' ? getNationBloc(pId) : null;
const tBloc = typeof getNationBloc === 'function' ? getNationBloc(def.id) : null;
const pIsWestern = Boolean((pBloc && (pBloc.id === 'otan' || pBloc.id === 'indo_pacific')) || EU_CORE_DIPLO_IDS.has(pId) || WESTERN_ALIGNED_IDS.has(pId));
const tIsWestern = Boolean((tBloc && (tBloc.id === 'otan' || tBloc.id === 'indo_pacific')) || EU_CORE_DIPLO_IDS.has(def.id) || WESTERN_ALIGNED_IDS.has(def.id));
if (startVassalOf === pId || def.id === state.autonomyMetropole) return 76;

let rel = 50;
// Deterministic subtle diplomatic variation (-2..+2)
const hash = ((pId.charCodeAt(0) * 17 + def.id.charCodeAt(0) * 31 + (def.id.charCodeAt(1) || 7) * 13) % 5) - 2;
rel += hash;

// 1. Shared bloc / strategic alignment
if (pBloc && tBloc && pBloc.id === tBloc.id) {
rel += pBloc.id === 'otan' ? 16 : 14;
} else if (pBloc && tBloc) {
if ((pBloc.id === 'otan' && tBloc.id === 'indo_pacific') || (pBloc.id === 'indo_pacific' && tBloc.id === 'otan')) {
rel += 10;
} else if ((pBloc.id === 'otan' && tBloc.id === 'brics') || (pBloc.id === 'brics' && tBloc.id === 'otan')) {
if (def.id === 'RU' || pId === 'RU') rel -= 20;
else if (def.id === 'IR' || pId === 'IR') rel -= 20;
else if (def.id === 'CN' || pId === 'CN') rel -= 8;
else if (def.id === 'IN' || pId === 'IN' || def.id === 'BR' || pId === 'BR') rel += 2;
else rel -= 4;
}
}
if (EU_CORE_DIPLO_IDS.has(pId) && EU_CORE_DIPLO_IDS.has(def.id)) {
rel += 4;
if ((pId === 'FR' && (def.id === 'DE' || def.id === 'IT' || def.id === 'ES' || def.id === 'BE' || def.id === 'NL' || def.id === 'PL')) ||
    (def.id === 'FR' && (pId === 'DE' || pId === 'IT' || pId === 'ES' || pId === 'BE' || pId === 'NL' || pId === 'PL'))) {
rel += 2;
}
}

// 2. Ideological proximity / hostility
const pInfo = IDEOLOGY_INFO[pRegime] || IDEOLOGY_INFO.centre;
const tInfo = IDEOLOGY_INFO[tIdeo] || IDEOLOGY_INFO.centre;
if (pRegime === tIdeo) {
rel += 6;
} else if (!pInfo.radical && !tInfo.radical) {
rel += 2;
} else if (pInfo.radical && !tInfo.radical) {
rel -= (pRegime === 'monarchie' ? 5 : 13);
} else if (!pInfo.radical && tInfo.radical) {
rel -= (tIdeo === 'monarchie' ? 3 : 12);
} else if (pInfo.radical && tInfo.radical) {
const opposed = (pRegime === 'communiste' && (tIdeo === 'fasciste' || tIdeo === 'monarchie')) ||
                (pRegime === 'fasciste' && (tIdeo === 'communiste' || tIdeo === 'anarchiste')) ||
                (pRegime === 'anarchiste' && (tIdeo === 'fasciste' || tIdeo === 'monarchie'));
rel += opposed ? -18 : 4;
}

// 3. Pariah states & geopolitical rivalries
if (PARIAH_RIVAL_IDS.has(def.id)) {
if (pIsWestern && !pInfo.radical) {
rel -= (def.id === 'KP' ? 22 : def.id === 'IR' || def.id === 'SY' || def.id === 'AF' ? 18 : def.id === 'BY' ? 16 : 12);
} else if (pId === 'RU' || pId === 'CN' || pRegime === 'communiste') {
if (def.id === 'BY' || def.id === 'KP' || def.id === 'IR' || def.id === 'CU' || def.id === 'VE') rel += 8;
} else {
rel -= 8;
}
} else if (PARIAH_RIVAL_IDS.has(pId) && tIsWestern && !tInfo.radical) {
rel -= 18;
}

// Specific well-known 2026 geopolitical baselines
if (pIsWestern && !pInfo.radical) {
if (def.id === 'RU') rel = clamp(rel, 22, 30);
if (def.id === 'BY') rel = clamp(rel, 22, 28);
if (def.id === 'KP') rel = clamp(rel, 18, 22);
if (def.id === 'IR') rel = clamp(rel, 20, 26);
if (def.id === 'SY' || def.id === 'AF') rel = clamp(rel, 22, 30);
if (def.id === 'UA') rel += 12;
if (def.id === 'CH' || def.id === 'NO' || def.id === 'UK') rel += 5;
}
if ((pId === 'IN' && def.id === 'PK') || (pId === 'PK' && def.id === 'IN')) rel -= 24;
if ((pId === 'IL' && (def.id === 'IR' || def.id === 'SY')) || ((pId === 'IR' || pId === 'SY') && def.id === 'IL')) rel -= 28;
if ((pId === 'KR' && def.id === 'KP') || (pId === 'KP' && def.id === 'KR')) rel -= 30;
if ((pId === 'CN' && def.id === 'TW') || (pId === 'TW' && def.id === 'CN')) rel -= 26;
if ((pId === 'UA' && def.id === 'RU') || (pId === 'RU' && def.id === 'UA')) rel -= 34;

// Same continent mild proximity (excluding pariahs/rivals)
if (pDef && pDef.continent === def.continent && rel >= 46) {
rel += 2;
}
// Player superpower orientation nuance
if (def.id === 'US' && (pRegime === 'communiste' || pRegime === 'extreme_gauche')) rel -= 14;
if (def.id === 'CN' && pRegime === 'communiste') rel += 14;
if (def.id === 'RU' && pRegime === 'souverainiste') rel += 8;

return clamp(Math.round(rel), 18, 84);
}
const _PRISTINE_COUNTRIES_SNAPSHOT = (typeof COUNTRIES_DEF !== 'undefined' && Array.isArray(COUNTRIES_DEF))
? COUNTRIES_DEF.map(def => ({
id: def.id,
name: def.name,
adj: def.adj,
capital: def.capital,
palace: def.palace,
continent: def.continent,
tier: def.tier,
tierLabel: def.tierLabel,
specialty: def.specialty,
metropoleId: def.metropoleId || null,
warCostMult: def.warCostMult,
defaultIdeology: def.defaultIdeology,
desc: def.desc,
titleDefault: def.titleDefault,
baseStats: def.baseStats ? { ...def.baseStats } : { pop: 50, pib: 50, pouv: 50, bud: 50, arm: 50 },
neighbors: Array.isArray(def.neighbors) ? [...def.neighbors] : []
}))
: [];
function restorePristineCountryDefs() {
if (!_PRISTINE_COUNTRIES_SNAPSHOT.length || typeof COUNTRIES_DEF === 'undefined') return;
for (let i = 0; i < _PRISTINE_COUNTRIES_SNAPSHOT.length; i++) {
const snap = _PRISTINE_COUNTRIES_SNAPSHOT[i];
const target = (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP && COUNTRIES_MAP[snap.id]) || COUNTRIES_DEF[i];
if (!target || target.id !== snap.id || Object.isFrozen(target)) continue;
const assignIfWritable = (key, val) => {
const desc = Object.getOwnPropertyDescriptor(target, key);
if (!desc || (desc.writable && desc.configurable !== false)) {
target[key] = val;
}
};
assignIfWritable('name', snap.name);
assignIfWritable('adj', snap.adj);
assignIfWritable('capital', snap.capital);
assignIfWritable('palace', snap.palace);
assignIfWritable('continent', snap.continent);
assignIfWritable('tier', snap.tier);
assignIfWritable('tierLabel', snap.tierLabel);
assignIfWritable('specialty', snap.specialty);
assignIfWritable('metropoleId', snap.metropoleId);
assignIfWritable('warCostMult', snap.warCostMult);
assignIfWritable('defaultIdeology', snap.defaultIdeology);
assignIfWritable('desc', snap.desc);
assignIfWritable('titleDefault', snap.titleDefault);
assignIfWritable('baseStats', { ...snap.baseStats });
assignIfWritable('neighbors', [...snap.neighbors]);
}
}
function initNationsForStart() {
restorePristineCountryDefs();
state.nations = {};
const useAutonomyLinks = state.scenario !== 'fragmented';
const playerDef = COUNTRIES_MAP[state.playerId];
state.autonomyMetropole = (useAutonomyLinks && playerDef && playerDef.metropoleId && COUNTRIES_MAP[playerDef.metropoleId])
? playerDef.metropoleId
: null;
const activeRegime = state.regime || state.orientation || 'centre';
const usePlayerLiveStats = Boolean(state.started && state.stats);
COUNTRIES_DEF.forEach(def => {
const isPlayer = def.id === state.playerId;
const hasMetropole = Boolean(useAutonomyLinks && def.metropoleId && COUNTRIES_MAP[def.metropoleId]);
const startVassalOf = (hasMetropole && !isPlayer) ? def.metropoleId : null;
const initRel = isPlayer ? null : computeInitialRelWithPlayer(def, startVassalOf);
const pEco = isPlayer && usePlayerLiveStats ? Math.round(state.stats.pib) : def.baseStats.pib;
const pArm = isPlayer && usePlayerLiveStats ? Math.round(state.stats.arm) : def.baseStats.arm;
const pStab = isPlayer && usePlayerLiveStats ? Math.round(state.stats.pop) : def.baseStats.pop;
const pBud = isPlayer && usePlayerLiveStats ? Math.round(state.stats.bud) : def.baseStats.bud;
state.nations[def.id] = {
id: def.id,
name: def.name,
adj: def.adj,
capital: def.capital,
palace: def.palace,
continent: def.continent,
tier: def.tier,
tierLabel: def.tierLabel,
specialty: def.specialty,
metropoleId: def.metropoleId || null,
warCostMult: def.warCostMult,
neighbors: [...def.neighbors],
economy: pEco,
prevEconomy: pEco,
army: pArm,
stability: pStab,
budget: pBud,
debtTrap: 0,
relWithPlayer: initRel,
ideology: isPlayer ? activeRegime : def.defaultIdeology,
annexedBy: null,
vassalOf: startVassalOf,
partition: null,
civilWar: { active: false, turnsLeft: 0, rebelIdeology: 'communiste' },
allyWithPlayer: !isPlayer && (startVassalOf === state.playerId || def.id === state.autonomyMetropole),
defensePactWithPlayer: false,
researchPactWithPlayer: false,
tradeWithPlayer: false,
tariffTier: 'standard',
openSkies: false,
airspaceClosed: false,
tradeEmbargo: false,
hostileToPlayer: !isPlayer && typeof initRel === 'number' && initRel <= 24,
coalitionAgainstPlayer: false,
aiAllies: [],
aiDefensePacts: [],
aiTradePacts: [],
straitBlockadedTurns: 0,
demilitarizedTurns: 0,
tradeCooldown: 0,
contagionCooldown: 0,
spyCooldown: 0,
econCooldown: 0,
remoteCooldown: 0,
milStats: createDefaultMilStats()
};
});
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
if (typeof resetMapVisualCaches === 'function') resetMapVisualCaches();
else if (typeof markMapDirty === 'function') markMapDirty();
}
function getControlledTerritories(nationId) {
if (!nationId) return [];
_ensureTerritoryIndex();
const cached = _terrControlledMap[nationId];
if (cached && cached.length > 0) return cached;
if (state.nations && state.nations[nationId]) {
const fallback = [nationId];
_terrControlledMap[nationId] = fallback;
return fallback;
}
return [];
}
function getNationCouncilAccess(nationId, councilId) {
if (councilId === 'un') {
return { unlocked: true, reason: 'universal', territories: [] };
}
const council = CONTINENTAL_COUNCILS_MAP[councilId];
if (!council || !nationId) {
return { unlocked: false, reason: 'locked', territories: [] };
}
const homeDef = COUNTRIES_MAP[nationId];
const controlled = getControlledTerritories(nationId);
const matchingIds = controlled.filter(tid => {
const d = COUNTRIES_MAP[tid];
return Boolean(d && council.continents.includes(d.continent));
});
if (homeDef && council.continents.includes(homeDef.continent)) {
return {
unlocked: true,
reason: 'native',
territories: matchingIds.length > 0 ? matchingIds : [nationId]
};
}
if (matchingIds.length > 0) {
return {
unlocked: true,
reason: 'conquest',
territories: matchingIds
};
}
return { unlocked: false, reason: 'locked', territories: [] };
}
const _councilZoneTotalCache = Object.create(null);
function computeCouncilTerritorialInfluence(nationId, councilId) {
const council = CONTINENTAL_COUNCILS_MAP[councilId];
if (!council || !nationId) {
return {
zoneOwned: 0, totalZoneTerritories: 1, directCount: 0, vassalCount: 0,
sharePct: 0, voteWeight: 1, influenceMod: 0, conquestPenalty: 0,
tierLabel: '📍 Siège Standard', tierColor: '#CBD5E1'
};
}
if (!_councilZoneTotalCache[councilId]) {
let cnt = 0;
for (let ci = 0; ci < COUNTRIES_DEF.length; ci++) {
if (council.continents.includes(COUNTRIES_DEF[ci].continent)) cnt++;
}
_councilZoneTotalCache[councilId] = Math.max(1, cnt);
}
const totalZoneTerritories = _councilZoneTotalCache[councilId];
const access = getNationCouncilAccess(nationId, councilId);
const zoneTerrs = access.unlocked ? (access.territories || []) : [];
const zoneOwned = zoneTerrs.length;
let directCount = 0;
let vassalCount = 0;
for (let i = 0; i < zoneTerrs.length; i++) {
const tid = zoneTerrs[i];
const tn = state.nations[tid];
if (tn && tn.vassalOf === nationId) vassalCount++;
else directCount++;
}
const sharePct = Math.round((zoneOwned / totalZoneTerritories) * 1000) / 10;
const voteWeight = zoneOwned <= 0
? 0
: (zoneOwned === 1 ? 1 : Math.min(24, 1 + Math.round(Math.pow(zoneOwned - 1, 0.85) * 1.15)));
const def = COUNTRIES_MAP[nationId];
const tier = def ? def.tier : 'moyenne';
let influenceMod = 0;
if (zoneOwned <= 1) {
if (tier === 'petite') influenceMod = -6;
else if (tier === 'moyenne' || tier === 'regionale') influenceMod = -2;
else influenceMod = 2;
} else {
influenceMod = Math.min(28, Math.round((zoneOwned - 1) * 2.4 + sharePct * 0.45));
}
const conquestPenalty = access.reason === 'conquest'
? Math.min(0, -12 + Math.max(0, zoneOwned - 1) * 3)
: 0;
let tierLabel = '📍 Siège Standard';
let tierColor = '#CBD5E1';
if (sharePct >= 32 || zoneOwned >= 14) {
tierLabel = '👑 Hégémon Continental';
tierColor = '#FFD60A';
} else if (sharePct >= 16 || zoneOwned >= 7) {
tierLabel = '🏛️ Puissance Dominante';
tierColor = '#30D158';
} else if (zoneOwned >= 3) {
tierLabel = '⚖️ Puissance Influente';
tierColor = '#64D2FF';
} else if (zoneOwned === 2) {
tierLabel = '🧭 Acteur Régional';
tierColor = '#93C5FD';
} else if (zoneOwned <= 1 && tier === 'petite') {
tierLabel = '🔹 Influence Marginale';
tierColor = '#FF9F0A';
}
return {
zoneOwned,
totalZoneTerritories,
directCount,
vassalCount,
sharePct,
voteWeight,
influenceMod,
conquestPenalty,
tierLabel,
tierColor,
reason: access.reason
};
}
function getCouncilInfluenceRanking(councilId, members) {
const list = [];
let totalVotes = 0;
for (let i = 0; i < members.length; i++) {
const d = members[i];
const n = state.nations[d.id];
if (!n || isNationConquered(n)) continue;
const inf = computeCouncilTerritorialInfluence(d.id, councilId);
totalVotes += inf.voteWeight;
list.push({
id: d.id,
name: d.id === state.playerId ? getPlayerDisplayName() : n.name,
inf,
power: getPowerScore(d.id)
});
}
list.sort((a, b) =>
(b.inf.voteWeight - a.inf.voteWeight) ||
(b.inf.zoneOwned - a.inf.zoneOwned) ||
(b.power - a.power)
);
const byId = Object.create(null);
list.forEach((item, idx) => {
item.rank = idx + 1;
item.voteSharePct = totalVotes > 0 ? Math.round((item.inf.voteWeight / totalVotes) * 1000) / 10 : 0;
byId[item.id] = item;
});
return { list, byId, totalVotes };
}
function getCouncilMembers(councilId) {
if (councilId === 'un') {
return COUNTRIES_DEF.filter(d => {
const n = state.nations[d.id];
return Boolean(n && !isNationConquered(n));
});
}
const council = CONTINENTAL_COUNCILS_MAP[councilId];
if (!council) return [];
return COUNTRIES_DEF.filter(d => {
const n = state.nations[d.id];
if (!n || isNationConquered(n)) return false;
return getNationCouncilAccess(d.id, councilId).unlocked;
});
}
function getPlayerUnlockedCouncilIds() {
if (!state.playerId) return [];
return CONTINENTAL_COUNCILS
.filter(c => getNationCouncilAccess(state.playerId, c.id).unlocked)
.map(c => c.id);
}
function syncPlayerCouncilSeats(silent = false) {
const nowUnlocked = getPlayerUnlockedCouncilIds();
if (silent || !state.started || !Array.isArray(state._knownUnlockedCouncils)) {
state._knownUnlockedCouncils = nowUnlocked;
return;
}
const prevSet = new Set(state._knownUnlockedCouncils);
const nowSet = new Set(nowUnlocked);
const pName = getPlayerDisplayName();
for (let i = 0; i < nowUnlocked.length; i++) {
const cid = nowUnlocked[i];
if (prevSet.has(cid)) continue;
const council = CONTINENTAL_COUNCILS_MAP[cid];
if (!council) continue;
const access = getNationCouncilAccess(state.playerId, cid);
const terrNames = access.territories
.slice(0, 3)
.map(tid => state.nations[tid]?.name || COUNTRIES_MAP[tid]?.name || tid)
.join(', ');
const terrLabel = terrNames || council.continentLabel;
addChronicle(
`CONSEIL CONTINENTAL DÉBLOQUÉ : Grâce à sa présence territoriale (${terrLabel}), ${pName} obtient un siège à ${council.name} (${council.seat}).`,
'diplomacy'
);
setTicker(
`🏛️ SIÈGE DÉBLOQUÉ : ${pName} entre à « ${council.name} » grâce à sa présence territoriale (${terrLabel}) !`
);
publishNewsArticle(
'DIPLOMATIE CONTINENTALE',
`${pName} obtient un siège au conseil : ${council.name}`,
`À la suite de son implantation territoriale en ${council.continentLabel} (${terrLabel}), ${pName} obtient désormais un siège officiel au sein de ${council.name} (${council.seat}) avec droit de proposition et de vote.`,
true
);
}
for (const cid of prevSet) {
if (nowSet.has(cid)) continue;
const council = CONTINENTAL_COUNCILS_MAP[cid];
if (!council) continue;
addChronicle(
`PERTE DE SIÈGE : ${pName} ne contrôle plus aucun territoire en ${council.continentLabel} et perd son siège à ${council.name}.`,
'danger'
);
setTicker(
`🔒 SIÈGE PERDU : ${pName} perd son siège à ${council.name} (plus aucun territoire contrôlé en ${council.continentLabel}).`
);
}
state._knownUnlockedCouncils = nowUnlocked;
}
function getEmpireDirectTerritories(nationId) {
if (!nationId) return [];
_ensureTerritoryIndex();
const cached = _terrDirectMap[nationId];
if (cached && cached.length > 0) return cached;
if (state.nations && state.nations[nationId]) {
const fallback = [nationId];
_terrDirectMap[nationId] = fallback;
return fallback;
}
return [];
}
function canLaunchLandInvasion(attackerId, targetId) {
if (!attackerId || !targetId || attackerId === targetId) {
return { allowed: false, mode: 'none', reason: 'Cible invalide' };
}
const attTerrs = getControlledTerritories(attackerId);
const defTerrs = getEmpireDirectTerritories(targetId);
const targetDef = getCountryDef(targetId);
if (!targetDef || defTerrs.length === 0) return { allowed: false, mode: 'none', reason: 'Territoire inconnu' };
// 1. Direct land border between ANY attacker controlled territory (incl. loyal vassals) and ANY defender empire territory (base or annexed)
for (const tid of attTerrs) {
const tNat = state.nations && state.nations[tid];
if (tid !== attackerId && tNat && tNat.vassalOf === attackerId && (typeof tNat.vassalLoyalty === 'number' ? tNat.vassalLoyalty : 74) < 35) continue;
const aDef = getCountryDef(tid);
if (!aDef || !Array.isArray(aDef.landNeighbors)) continue;
for (const did of defTerrs) {
if (aDef.landNeighbors.includes(did)) {
const dDef = getCountryDef(did);
const isViaVassal = tid !== attackerId && tNat && tNat.vassalOf === attackerId;
const viaLbl = tid !== attackerId ? `${aDef.name} (${isViaVassal ? 'vassal' : 'annexé'})` : aDef.name;
const intoLbl = did !== targetId && dDef ? ` → ${dDef.name} (territoire annexé)` : '';
return {
allowed: true,
mode: 'terrestre',
via: aDef.name,
viaId: tid,
viaVassal: Boolean(isViaVassal),
entryTargetId: did,
entryTargetName: dDef ? dDef.name : did,
reason: `Frontière terrestre directe via ${viaLbl}${intoLbl}`
};
}
}
}
// 2. Direct sea link between ANY coastal attacker territory (incl. loyal vassals) and ANY coastal defender empire territory
for (const tid of attTerrs) {
const tNat = state.nations && state.nations[tid];
if (tid !== attackerId && tNat && tNat.vassalOf === attackerId && (typeof tNat.vassalLoyalty === 'number' ? tNat.vassalLoyalty : 74) < 35) continue;
const aDef = getCountryDef(tid);
if (!aDef || aDef.isLandlocked || !Array.isArray(aDef.seaLinks)) continue;
for (const did of defTerrs) {
const dDef = getCountryDef(did);
if (!dDef || dDef.isLandlocked) continue;
if (aDef.seaLinks.includes(did)) {
const isViaVassal = tid !== attackerId && tNat && tNat.vassalOf === attackerId;
const viaLbl = tid !== attackerId ? `${aDef.name} (${isViaVassal ? 'vassal' : 'annexé'})` : aDef.name;
const intoLbl = did !== targetId ? ` vers ${dDef.name} (annexé)` : '';
return {
allowed: true,
mode: 'amphibie',
via: aDef.name,
viaId: tid,
viaVassal: Boolean(isViaVassal),
entryTargetId: did,
entryTargetName: dDef.name,
reason: `Accès maritime direct depuis ${viaLbl}${intoLbl} (assaut amphibie)`
};
}
}
}
const ownDef = getCountryDef(attackerId);
if (ownDef && ownDef.isLandlocked && attTerrs.every(tid => getCountryDef(tid)?.isLandlocked)) {
return {
allowed: false,
mode: 'remote',
reason: `${ownDef.name} est enclavé sans accès maritime : invasion terrestre impossible au-delà de ses frontières directes.`
};
}
return {
allowed: false,
mode: 'remote',
reason: `Distance intercontinentale sans frontière ni liaison maritime directe : seules les opérations à distance (blocus naval, frappes de missiles/cyber, guerre économique, espionnage) sont possibles.`
};
}
function computeWarLogistics(attackerId, defenderId) {
const attTerrs = getControlledTerritories(attackerId);
const defTerrs = getEmpireDirectTerritories(defenderId);
let minDist = 999;
let stagingId = attackerId;
let entryId = defenderId;
for (let i = 0; i < attTerrs.length; i++) {
const aDef = getCountryDef(attTerrs[i]);
if (!aDef || !aDef.capXY) continue;
for (let j = 0; j < defTerrs.length; j++) {
const dDef = getCountryDef(defTerrs[j]);
if (!dDef || !dDef.capXY) continue;
const d = Math.hypot(shortestWrappedDeltaX(aDef.capXY[0], dDef.capXY[0]), aDef.capXY[1] - dDef.capXY[1]);
if (d < minDist) {
minDist = d;
stagingId = attTerrs[i];
entryId = defTerrs[j];
}
}
}
if (minDist === 999) minDist = 260;
const isPlayerAtt = attackerId === state.playerId;
const attBud = isPlayerAtt ? state.stats.bud : (state.nations[attackerId]?.budget ?? 55);
let stalled = false;
let supplyFactor = 1.0;
if (attBud < 15) {
stalled = true;
supplyFactor = 0.15;
} else if (attBud < 30) {
supplyFactor = 0.72;
} else {
supplyFactor = 1.0 + Math.min(0.14, (attBud - 50) * 0.003);
}
let distFactor = Math.max(0.56, 1.08 - minDist / 780);
if (isPlayerAtt) {
if (state.military.chief === 'logistician') distFactor = Math.min(1.06, distFactor + 0.14);
if (state.military.corps.includes('expeditionary')) distFactor = Math.min(1.06, distFactor + 0.12);
}
let nearbyRelay = false;
const defTerrSet = new Set(defTerrs);
for (const id in state.nations) {
const n = state.nations[id];
if (!n || id === attackerId || defTerrSet.has(id) || isNationConquered(n)) continue;
const isFriendly = isPlayerAtt
? (n.allyWithPlayer || n.vassalOf === state.playerId)
: (state.nations[attackerId]?.aiAllies?.includes(id) || n.vassalOf === attackerId);
if (!isFriendly) continue;
const nDef = getCountryDef(id);
if (!nDef) continue;
const ln = nDef.landNeighbors || [];
const sl = nDef.seaLinks || [];
if (defTerrs.some(did => ln.includes(did) || sl.includes(did))) {
nearbyRelay = true;
break;
}
}
const hasForwardBase = stagingId !== attackerId;
const forwardBaseMult = hasForwardBase ? 1.06 : 1.0;
const relayMult = nearbyRelay ? 1.16 : 1.0;
const multiplier = Math.max(0.15, Math.min(1.34, supplyFactor * distFactor * relayMult * forwardBaseMult));
const efficiency = Math.round(multiplier * 100);
let status = 'ok';
const stagingDef = hasForwardBase ? getCountryDef(stagingId) : null;
const baseNote = hasForwardBase && stagingDef ? ` · base avancée ${stagingDef.name}` : '';
let label = `📦 Logistique ${efficiency} %${nearbyRelay ? ' (relais allié)' : ''}${baseNote}`;
if (stalled) {
status = 'stall';
label = `⚠️ Offensive enlisée — Budget < 15 % (faute de ravitaillement)`;
} else if (efficiency < 78) {
status = 'warn';
label = `📦 Ravitaillement tendu (${efficiency} %)${baseNote}`;
}
return { efficiency, multiplier, stalled, status, label, distPx: Math.round(minDist), nearbyRelay, stagingId, entryId, hasForwardBase };
}
function getTerritorialResistanceMultiplier(defenderId) {
const defTerrs = getEmpireDirectTerritories(defenderId);
const def = getCountryDef(defenderId);
if (!def) return 1.0;
let totalArea = 0;
for (let i = 0; i < defTerrs.length; i++) {
const td = getCountryDef(defTerrs[i]);
if (td) totalArea += (td._mainArea || 120);
}
if (totalArea <= 0) totalArea = def._mainArea || 120;
const owned = Math.max(1, getOwnedCount(defenderId));
let sizeMult = 1.0;
if (totalArea < 18 && defTerrs.length === 1 && def._isMicroState) sizeMult = 1.48;
else if (totalArea < 65) sizeMult = 1.24;
else if (totalArea < 240) sizeMult = 1.04;
else if (totalArea < 700) sizeMult = 0.86;
else if (totalArea < 1800) sizeMult = 0.72;
else sizeMult = 0.56;
const empireDepth = 1 / (1 + Math.min(10, owned - 1) * 0.055);
return Math.max(0.40, Math.min(1.55, sizeMult * empireDepth));
}
function getOwnedCount(nationId) {
let count = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (n.partition && n.partition.shares && n.partition.shares[nationId]) {
count += n.partition.shares[nationId];
} else if (n.annexedBy === nationId) {
count += 1;
} else if (n.vassalOf === nationId) {
count += 0.8;
} else if (!n.annexedBy && !n.partition && !n.vassalOf && n.id === nationId) {
count += 1;
}
}
return Math.round(count * 10) / 10;
}
const POWER_STATURE_BASE = {
US: 1420, CN: 1340, IN: 980, RU: 960, JP: 810, DE: 805, FR: 790, UK: 785,
KR: 710, BR: 685, IT: 670, CA: 640, AU: 615, TR: 610, ID: 595, SA: 590,
ES: 580, MX: 555, PL: 540, NL: 515, TW: 505, IL: 500, IR: 490, CH: 485,
AE: 480, SE: 465, EG: 465, PK: 460, VN: 445, UA: 435, SG: 430, TH: 420,
NO: 415, BE: 410, AR: 405, NG: 405, ZA: 400, MY: 385, PH: 380, CO: 375,
AT: 360, DK: 358, CL: 352, DZ: 350, IE: 348, QA: 340, KZ: 335, CZ: 328,
FI: 322, RO: 318, PT: 305, GR: 302, BD: 300, PE: 292, IQ: 288, MA: 284,
NZ: 272, HU: 264, KW: 258, ET: 258, KP: 255, KE: 250, HK: 245, UZ: 240,
OM: 230, SK: 224, BG: 218, HR: 212, RS: 206, EC: 200, DO: 196, AZ: 192,
AO: 188, CD: 185, GH: 182, TZ: 179, VE: 176, BY: 173, LT: 170, SI: 167,
CR: 164, PA: 161, UY: 158, LK: 155, GT: 152, MM: 149, JO: 146, TN: 143,
CI: 140, CM: 138, SN: 135, LU: 135, UG: 132, SD: 130, LY: 128, SY: 126,
CU: 124, TM: 122, LV: 118, EE: 116, PY: 114, BO: 112, BH: 108, GE: 108,
KH: 106, NP: 104, CY: 98, BA: 98, AL: 96, IS: 96, AM: 94, MZ: 92,
PR: 92, ZM: 90, BW: 88, RW: 86, MN: 84, BN: 78, MU: 78, JM: 76,
TT: 74, HN: 74, SV: 72, NI: 70, MT: 68, AF: 66, YE: 64, LB: 62,
MK: 60, MD: 58, ME: 56, XK: 54, MO: 52, KG: 52, TJ: 50, LA: 48,
GY: 48, PG: 46, NA: 44, BS: 42, GA: 42, CG: 40, ML: 39, BF: 38,
NE: 37, TD: 36, MR: 35, GN: 34, FJ: 34, BJ: 33, TG: 32, SR: 32,
ZW: 31, MG: 30, SO: 29, ER: 28, DJ: 28, MV: 28, XS: 28, MW: 27,
SS: 26, BB: 26, GL: 26, XC: 26, HT: 25, PS: 24, SZ: 24, CV: 24,
NC: 24, RE: 24, KY: 24, GU: 24, SC: 22, LS: 22, BZ: 22, TL: 22,
GF: 22, BM: 22, BT: 20, SB: 20, EH: 20, JE: 20, CW: 20, SL: 18,
GM: 18, PF: 18, GP: 18, MQ: 18, IM: 18, LR: 17, CF: 16, VU: 16,
KM: 16, MC: 16, GG: 16, AW: 16, BI: 15, WS: 15, LI: 15, FO: 15,
GQ: 14, GW: 14, LC: 14, AD: 14, GI: 14, VG: 14, VI: 14, IO: 14,
AG: 13, GD: 12, VC: 12, TO: 12, SX: 12, YT: 12, DM: 11, KN: 11,
SM: 11, FM: 10, ST: 10, AX: 10, MF: 10, TC: 10, MP: 10, VA: 9,
KI: 9, MH: 9, PW: 9, FK: 9, AS: 9, CK: 8, UM: 8, AI: 7,
TV: 6, NR: 6, WF: 6, BL: 6, PM: 6, BQ: 6, SJ: 6, MS: 5,
SH: 5, NF: 5, NU: 5, TF: 4, CX: 4, CC: 4, TK: 4, GS: 3, PN: 3
};
// Référence mondiale actuelle (estimations SIPRI / FAS 2025-2026 : ~12 107 ogives au total)
const REAL_WORLD_NUCLEAR_WARHEADS_2026 = {
RU: 5420,
US: 5042,
CN: 620,
FR: 290,
UK: 225,
IN: 190,
PK: 170,
IL: 90,
KP: 60
};
const REAL_WORLD_NUCLEAR_META_2026 = {
RU: { deployed: 1796, baseTactical: 12, warheadsPerUnit: 80, triadLegs: 3, ssbn: true, hypersonic: true },
US: { deployed: 1770, baseTactical: 12, warheadsPerUnit: 80, triadLegs: 3, ssbn: true, hypersonic: true },
CN: { deployed: 34, baseTactical: 8, warheadsPerUnit: 45, triadLegs: 3, ssbn: true, hypersonic: true },
FR: { deployed: 280, baseTactical: 6, warheadsPerUnit: 20, triadLegs: 2, ssbn: true, hypersonic: false },
UK: { deployed: 120, baseTactical: 5, warheadsPerUnit: 20, triadLegs: 1, ssbn: true, hypersonic: false },
IN: { deployed: 12, baseTactical: 5, warheadsPerUnit: 20, triadLegs: 3, ssbn: true, hypersonic: false },
PK: { deployed: 0, baseTactical: 4, warheadsPerUnit: 20, triadLegs: 2, ssbn: false, hypersonic: false },
IL: { deployed: 0, baseTactical: 4, warheadsPerUnit: 15, triadLegs: 3, ssbn: true, hypersonic: false },
KP: { deployed: 0, baseTactical: 3, warheadsPerUnit: 15, triadLegs: 1, ssbn: false, hypersonic: false }
};
const NUCLEAR_DETERRENCE_BASE = {
RU: 332, US: 328, CN: 224, FR: 178, UK: 165, IN: 164, PK: 148, IL: 136, KP: 107
};
function computeNuclearRankingPoints(warheadsReal, triadLegs = 1, hasSSBN = false, hypersonic = false) {
const wh = Math.max(0, Math.round(Number(warheadsReal) || 0));
if (wh <= 0) return 0;
const whPts = Math.round(18 + Math.pow(Math.log10(Math.max(1, wh)), 1.62) * 34);
const vecPts = Math.min(3, Math.max(1, Math.round(triadLegs || 1))) * 3 + (hasSSBN ? 8 : 0) + (hypersonic ? 10 : 0);
return whPts + vecPts;
}
function getNationNuclearPowerProfile(nationId) {
const empty = { isNuclear: false, warheadsReal: 0, tacticalWarheads: 0, triadLegs: 0, hasSSBN: false, hypersonic: false, nukePts: 0 };
if (!nationId || (state && state.campaignRules && state.campaignRules.noNukes)) return empty;
const n = state && state.nations && state.nations[nationId];
if (n && isNationConquered(n)) return empty;
const isPlayer = Boolean(state && state.started && nationId === state.playerId);
const baseReal = REAL_WORLD_NUCLEAR_WARHEADS_2026[nationId] || 0;
const meta = REAL_WORLD_NUCLEAR_META_2026[nationId] || null;
let tacticalWarheads = 0;
let warheadsReal = 0;
let triadLegs = 0;
let hasSSBN = false;
let hypersonic = false;
if (isPlayer && state.defconSystem) {
const ds = state.defconSystem;
const hasDet = (ds.programStage >= 3) || (baseReal > 0 && ds.programStage !== 0);
tacticalWarheads = hasDet ? Math.max(0, Math.round(Number(ds.warheads) || 0)) : 0;
if (hasDet && tacticalWarheads > 0) {
const t = ds.triad || {};
triadLegs = ((t.landSilos || 0) > 0 ? 1 : 0) + ((t.ssbnSubs || 0) > 0 ? 1 : 0) + ((t.airBombers || 0) > 0 ? 1 : 0);
if (triadLegs === 0) triadLegs = meta ? meta.triadLegs : 1;
hasSSBN = (t.ssbnSubs || 0) > 0;
hypersonic = Boolean(t.hypersonicGlide);
if (baseReal > 0 && meta) {
warheadsReal = Math.max(10, Math.round(baseReal + (tacticalWarheads - meta.baseTactical) * meta.warheadsPerUnit));
} else {
warheadsReal = Math.max(10, tacticalWarheads * 15);
}
}
} else {
const aiNuke = state && state.defconSystem && state.defconSystem.armsRace && state.defconSystem.armsRace.aiArsenals
? state.defconSystem.armsRace.aiArsenals[nationId]
: null;
if (aiNuke) {
tacticalWarheads = aiNuke.stage >= 3 ? Math.max(0, Math.round(Number(aiNuke.warheads) || 0)) : 0;
if (aiNuke.stage >= 3 && tacticalWarheads > 0) {
triadLegs = Math.max(1, Math.round(aiNuke.triadTier || (meta ? meta.triadLegs : 1)));
hasSSBN = meta ? Boolean(meta.ssbn || triadLegs >= 2) : (triadLegs >= 2);
hypersonic = Boolean(aiNuke.hypersonic);
if (baseReal > 0 && meta) {
warheadsReal = Math.max(10, Math.round(baseReal + (tacticalWarheads - meta.baseTactical) * meta.warheadsPerUnit));
} else {
warheadsReal = Math.max(10, tacticalWarheads * 15);
}
}
} else if (baseReal > 0 && meta) {
tacticalWarheads = meta.baseTactical;
warheadsReal = baseReal;
triadLegs = meta.triadLegs;
hasSSBN = meta.ssbn;
hypersonic = meta.hypersonic;
}
}
if (warheadsReal <= 0) return empty;
const nukePts = computeNuclearRankingPoints(warheadsReal, triadLegs, hasSSBN, hypersonic);
return { isNuclear: true, warheadsReal, tacticalWarheads, triadLegs, hasSSBN, hypersonic, nukePts };
}
function getNationBaseStature(nationId, def = null) {
if (POWER_STATURE_BASE[nationId] !== undefined) return POWER_STATURE_BASE[nationId];
const d = def || COUNTRIES_MAP[nationId];
if (!d) return 15;
if (d.tier === 'superpuissance') return 1100;
if (d.tier === 'grande') return 680;
if (d.tier === 'regionale') return 350;
if (d.tier === 'moyenne') return 95;
if (d.tierLabel === 'Micro-État' || d.metropoleId) return 8;
return 20;
}
function hasNationNuclearDeterrence(nationId) {
if (state.campaignRules && state.campaignRules.noNukes) return false;
const prof = getNationNuclearPowerProfile(nationId);
return Boolean(prof && prof.isNuclear);
}
function getMilitaryWeight(nationId) {
const n = state.nations[nationId];
if (!n || isNationConquered(n)) return 0;
const def = COUNTRIES_MAP[nationId];
const isPlayer = nationId === state.playerId;
const arm = isPlayer ? (state.stats?.arm || 50) : (n.army || 40);
const bud = isPlayer ? (state.stats?.bud || 50) : (n.budget ?? 50);
const eco = isPlayer ? (state.stats?.pib || 50) : (n.economy || 45);
const tierMult = def?.tier === 'superpuissance' ? 2.15 : def?.tier === 'grande' ? 1.55 : def?.tier === 'regionale' ? 1.15 : def?.tier === 'moyenne' ? 0.85 : isMinorOrDependencyTerritory(def) ? 0.42 : 0.65;
let bonus = 1.0;
if (isPlayer) {
if (state.military?.corps?.length) bonus += state.military.corps.length * 0.08;
if (state.research?.completed?.length) bonus += Math.min(0.35, state.research.completed.length * 0.04);
if (state.completedProjects?.includes('shield')) bonus += 0.12;
if (typeof computePlayerDeterrenceProfile === 'function') {
const det = computePlayerDeterrenceProfile();
if (det.score > 0) bonus += Math.min(0.28, det.score * 0.0024 + (det.secondStrikeReady ? 0.06 : 0));
}
} else if (hasNationNuclearDeterrence(nationId)) {
bonus += 0.12;
}
const statureBoost = Math.sqrt(Math.max(10, getNationBaseStature(nationId, def))) * 1.45;
return Math.round(((arm * 1.65 + bud * 0.45 + eco * 0.35) * tierMult + statureBoost) * bonus);
}
function computeEffectiveDefenseCoalitionWeight(targetId) {
const target = state.nations[targetId];
if (!target || isNationConquered(target)) return 1;
const counted = new Set([targetId]);
let total = getMilitaryWeight(targetId);
if (targetId === state.playerId) {
for (const id in state.nations) {
const other = state.nations[id];
if (!other || counted.has(id) || isNationConquered(other)) continue;
if (other.defensePactWithPlayer || other.vassalOf === state.playerId) {
counted.add(id);
total += getMilitaryWeight(id) * 0.72;
}
}
} else {
(target.aiDefensePacts || []).forEach(aid => {
const ally = state.nations[aid];
if (ally && !counted.has(aid) && !isNationConquered(ally)) {
counted.add(aid);
total += getMilitaryWeight(aid) * 0.72;
}
});
if (target.defensePactWithPlayer && !counted.has(state.playerId)) {
counted.add(state.playerId);
total += getMilitaryWeight(state.playerId) * 0.75;
}
}
const bloc = typeof getNationBloc === 'function' ? getNationBloc(targetId) : null;
if (bloc && Array.isArray(bloc.members)) {
let blocPower = 0;
let blocCount = 0;
for (let i = 0; i < bloc.members.length; i++) {
const mid = bloc.members[i];
if (counted.has(mid)) continue;
const mN = state.nations[mid];
if (!mN || isNationConquered(mN)) continue;
counted.add(mid);
blocPower += getMilitaryWeight(mid) * 0.52;
blocCount++;
if (blocCount >= 6) break;
}
total = (total + blocPower) * 1.15; // +15% Article 5 defensive coordination
}
if (typeof isNationUnderPlayerUmbrella === 'function' && isNationUnderPlayerUmbrella(targetId)) {
total *= 1.22; // +22% Dissuasion du Parapluie Nucléaire joueur
}
return Math.max(1, Math.round(total));
}
const AI_INTEL_PROFILES = {
4: {
level: 4,
code: 'elite',
icon: '🧠',
label: 'IA Génie Stratégique',
cadence: 1,
maxTargetScan: 8,
combatMult: 1.07,
minRatioMod: -0.05,
allowOffensiveWar: true,
allowProxyAid: true,
allowDiplomaticExpansion: true,
ecoSmartWeight: 1.0
},
3: {
level: 3,
code: 'strategic',
icon: '🎯',
label: 'IA Stratégique',
cadence: 2,
maxTargetScan: 4,
combatMult: 1.03,
minRatioMod: 0.0,
allowOffensiveWar: true,
allowProxyAid: false,
allowDiplomaticExpansion: false,
ecoSmartWeight: 0.65
},
2: {
level: 2,
code: 'tactical',
icon: '⚖️',
label: 'IA Tactique',
cadence: 3,
maxTargetScan: 2,
combatMult: 1.00,
minRatioMod: 0.10,
allowOffensiveWar: true,
allowProxyAid: false,
allowDiplomaticExpansion: false,
ecoSmartWeight: 0.35
},
1: {
level: 1,
code: 'reactive',
icon: '🛡️',
label: 'IA Réactive',
cadence: 5,
maxTargetScan: 1,
combatMult: 0.94,
minRatioMod: 0.45,
allowOffensiveWar: false,
allowProxyAid: false,
allowDiplomaticExpansion: false,
ecoSmartWeight: 0.12
}
};
const _aiSlotIndexMap = Object.create(null);
function getNationAISlotIdx(nationId) {
if (_aiSlotIndexMap[nationId] !== undefined) return _aiSlotIndexMap[nationId];
let h = 0;
for (let i = 0; i < nationId.length; i++) h = (h * 31 + nationId.charCodeAt(i)) & 0x7fffffff;
_aiSlotIndexMap[nationId] = h;
return h;
}
function getNationAIIntelligence(nationId, ownedOverride = null) {
const def = COUNTRIES_MAP[nationId];
const n = state.nations[nationId];
const tier = (n && n.tier) || (def && def.tier) || 'petite';
let lv = 1;
if (tier === 'superpuissance' || tier === 'grande') lv = 4;
else if (tier === 'majeure' || tier === 'regionale') lv = 3;
else if (tier === 'moyenne') lv = 2;
else lv = 1;
if (def && (def._isMicroState || def.metropoleId) && lv > 1) lv = 1;
const owned = ownedOverride !== null ? ownedOverride : (n ? getOwnedCount(nationId) : 1);
if (owned >= 5 && lv < 4) lv = 4;
else if (owned >= 3 && lv < 3) lv = 3;
else if (owned >= 2 && lv < 2) lv = 2;
return AI_INTEL_PROFILES[lv];
}
function getNationAIStrategyStance(nationId, intel = null, atWarOverride = null) {
const n = state.nations[nationId];
if (!n) return { icon: '🛡️', label: 'Neutralité' };
const ai = intel || getNationAIIntelligence(nationId);
const inWar = atWarOverride !== null
? atWarOverride
: state.wars.some(w => w.attacker === nationId || w.defender === nationId);
if (inWar) return { icon: '⚔️', label: 'Guerre Totale' };
if ((state.threatLevel || 0) >= 60 && (n.hostileToPlayer || ai.level >= 4) && !n.allyWithPlayer) {
return { icon: '🔥', label: 'Endiguement' };
}
if (n.economy < 44 || (n.budget ?? 50) < 34) {
return { icon: '💶', label: 'Redressement Éco.' };
}
if (ai.level >= 3 && (n.ideology === 'fasciste' || (n.army >= 68 && (n.budget ?? 50) >= 48))) {
return { icon: '🦅', label: 'Expansionniste' };
}
if (ai.level >= 3 && ((n.aiAllies && n.aiAllies.length >= 2) || (typeof getNationBloc === 'function' && getNationBloc(nationId)))) {
return { icon: '🏛️', label: 'Pivot Diplomatique' };
}
if (ai.level <= 1) {
return { icon: '🕊️', label: 'Survie & Commerce' };
}
return { icon: '🛡️', label: 'Défensive' };
}
function evaluateAIWarOpportunity(attId, defId, options = {}) {
const att = state.nations[attId];
const def = state.nations[defId];
if (!att || !def || attId === defId || isNationConquered(att) || isNationConquered(def)) {
return { shouldAttack: false, ratio: 0, reason: 'invalid' };
}
if (att.demilitarizedTurns > 0 || att.vassalOf) {
return { shouldAttack: false, ratio: 0, reason: 'restricted' };
}
const aiIntel = options.aiIntel || getNationAIIntelligence(attId);
if (!aiIntel.allowOffensiveWar && !options.isCoalition && !options.isUltimatum) {
if (att.ideology !== 'fasciste' || (def.tier !== 'petite')) {
return { shouldAttack: false, ratio: 0, reason: 'passive_micro_ai' };
}
}
const attWars = options.attWarsCount !== undefined
? options.attWarsCount
: state.wars.filter(w => w.attacker === attId || w.defender === attId).length;
const maxFronts = aiIntel.level >= 4 ? 2 : 1;
if (attWars >= maxFronts) {
return { shouldAttack: false, ratio: 0, reason: 'too_many_fronts' };
}
if ((att.stability ?? 50) < (aiIntel.level >= 4 ? 32 : 38)) {
return { shouldAttack: false, ratio: 0, reason: 'low_stability' };
}
if ((att.budget ?? 50) <= (aiIntel.level >= 4 ? 28 : 34) && !options.isCoalition) {
return { shouldAttack: false, ratio: 0, reason: 'low_budget' };
}
const reach = canLaunchLandInvasion(attId, defId);
if (!reach.allowed) {
return { shouldAttack: false, ratio: 0, reason: 'unreachable' };
}
const attBloc = options.attBloc !== undefined
? options.attBloc
: (typeof getNationBloc === 'function' ? getNationBloc(attId) : null);
const defBloc = typeof getNationBloc === 'function' ? getNationBloc(defId) : null;
if ((attBloc && attBloc.members.includes(defId)) || (defBloc && defBloc.members.includes(attId))) {
return { shouldAttack: false, ratio: 0, reason: 'same_bloc' };
}
const isDirectAlly = (att.aiAllies || []).includes(defId)
|| (def.aiAllies || []).includes(attId)
|| (att.aiDefensePacts || []).includes(defId)
|| (def.aiDefensePacts || []).includes(attId)
|| (defId === state.playerId && att.allyWithPlayer);
if (isDirectAlly) {
return { shouldAttack: false, ratio: 0, reason: 'allied' };
}
const attRadical = Boolean(IDEOLOGY_INFO[att.ideology]?.radical);
const defRadical = Boolean(IDEOLOGY_INFO[def.ideology]?.radical);
const ideoRift = Boolean(typeof areIdeologiesAntagonistic === 'function' && areIdeologiesAntagonistic(att.ideology, def.ideology));
const hasTradeTie = (att.aiTradePacts || []).includes(defId) || (def.aiTradePacts || []).includes(attId);
if (hasTradeTie && !attRadical && !ideoRift && !options.isCoalition && (state.defcon || 5) > 2) {
return { shouldAttack: false, ratio: 0, reason: 'trade_partner' };
}
// Garde-fou géopolitique : empêcher deux pays UE / OTAN / démocraties occidentales alignées
// de se déclarer la guerre aléatoirement sans rupture idéologique ni crise majeure préalable.
const attIsEU = EU_CORE_DIPLO_IDS.has(attId);
const defIsEU = EU_CORE_DIPLO_IDS.has(defId);
const attIsWest = Boolean(attIsEU || WESTERN_ALIGNED_IDS.has(attId) || (attBloc && attBloc.id === 'otan'));
const defIsWest = Boolean(defIsEU || WESTERN_ALIGNED_IDS.has(defId) || (defBloc && defBloc.id === 'otan'));
if (((attIsEU && defIsEU) || (attIsWest && defIsWest)) && !attRadical && !defRadical && !ideoRift && !options.isCoalition && !options.isUltimatum && (state.defcon || 5) > 2) {
return { shouldAttack: false, ratio: 0, reason: 'eu_nato_alignment' };
}
if (!attRadical && !defRadical && !ideoRift && !options.isCoalition && !options.isUltimatum && state.scenario !== 'powderkeg' && (state.defcon || 5) >= 3) {
if (att.continent === def.continent && (att.continent === 'EU' || att.continent === 'NA' || att.continent === 'OC') && (state.turn || 1) <= 12) {
return { shouldAttack: false, ratio: 0, reason: 'stable_democratic_neighbors' };
}
}
let attWeight = getMilitaryWeight(attId) * aiIntel.combatMult;
if (options.coalitionPowerBonus) attWeight += options.coalitionPowerBonus;
const defCoalitionWeight = computeEffectiveDefenseCoalitionWeight(defId);
let opportunisticFactor = 1.0;
if (aiIntel.level >= 3) {
const defAlreadyAtWar = options.underAttackSet
? options.underAttackSet.has(defId)
: state.wars.some(w => w.defender === defId || w.attacker === defId);
if (defAlreadyAtWar) opportunisticFactor += (aiIntel.level >= 4 ? 0.22 : 0.12);
if (def.civilWar && def.civilWar.active) opportunisticFactor += 0.25;
}
const ratio = (attWeight * opportunisticFactor) / Math.max(1, defCoalitionWeight);
const baseMinRatio = options.isCoalition ? 0.45 : (options.isUltimatum ? 0.48 : (att.ideology === 'fasciste' ? 0.62 : 0.78));
const minRatio = Math.max(0.42, baseMinRatio + (options.isCoalition ? 0 : aiIntel.minRatioMod));
if (ratio < minRatio) {
return { shouldAttack: false, ratio, reason: 'deterred' };
}
return { shouldAttack: true, ratio, reach, attWeight, defCoalitionWeight, aiIntel };
}
const POWER_TIER_META = {
micro:          { rank: 0, id: 'micro',          label: 'Micro-État',          short: 'Micro',   warCostMult: 1.85 },
petite:         { rank: 1, id: 'petite',         label: 'Petite puissance',    short: 'Petite',  warCostMult: 1.55 },
moyenne:        { rank: 2, id: 'moyenne',        label: 'Puissance moyenne',   short: 'Moyenne', warCostMult: 1.18 },
regionale:      { rank: 3, id: 'regionale',      label: 'Puissance régionale', short: 'Région.', warCostMult: 1.02 },
grande:         { rank: 4, id: 'grande',         label: 'Grande puissance',    short: 'Grande',  warCostMult: 0.88 },
superpuissance: { rank: 5, id: 'superpuissance', label: 'Superpuissance',      short: 'Super.',  warCostMult: 0.74 }
};
const COUNTRY_AREA_KM2 = {
RU: 17098242, CA: 9984670, US: 9833520, CN: 9596961, BR: 8515767, AU: 7692024, IN: 3287263, AR: 2780400,
KZ: 2724900, DZ: 2381741, CD: 2344858, GL: 2166086, SA: 2149690, MX: 1964375, ID: 1904569, SD: 1861484,
LY: 1759540, IR: 1648195, MN: 1564116, PE: 1285216, TD: 1284000, NE: 1267000, AO: 1246700, ML: 1240192,
ZA: 1221037, CO: 1141748, ET: 1104300, BO: 1098581, MR: 1030700, EG: 1002450, TZ: 945087, NG: 923768,
VE: 916445, PK: 881913, NA: 825615, MZ: 801590, TR: 783562, CL: 756102, ZM: 752612, MM: 676578,
AF: 652230, FR: 643801, SO: 637657, CF: 622984, SS: 619745, UA: 603628, MG: 587041, BW: 581730,
KE: 580367, YE: 527968, TH: 513120, ES: 505990, TM: 488100, CM: 475442, PG: 462840, SE: 450295,
UZ: 447400, MA: 446550, IQ: 438317, PY: 406752, ZW: 390757, NO: 385207, JP: 377975, DE: 357588,
CG: 342000, FI: 338455, VN: 331212, MY: 330803, CI: 322463, PL: 312696, OM: 309500, IT: 301340,
PH: 300000, EC: 283561, BF: 274200, NZ: 268838, GA: 267667, EH: 266000, GN: 245857, UK: 243610,
UG: 241550, GH: 238535, RO: 238397, LA: 236800, GY: 214969, BY: 207600, KG: 199951, SN: 196722,
SY: 185180, KH: 181035, UY: 176215, SR: 163820, TN: 163610, BD: 147570, NP: 147516, TJ: 143100,
XS: 137600, GR: 131957, NI: 130375, KP: 120538, MW: 118484, ER: 117600, BJ: 114763, HN: 112492,
LR: 111369, BG: 110879, CU: 109884, GT: 108889, IS: 103000, KR: 100210, HU: 93028, PT: 92225,
JO: 89342, RS: 88361, AZ: 86600, AT: 83879, AE: 83600, GF: 83534, CZ: 78866, PA: 75417,
SL: 71740, IE: 70273, GE: 69700, LK: 65610, LT: 65300, LV: 64589, SJ: 61022, TG: 56785,
HR: 56594, BA: 51197, CR: 51100, SK: 49035, DO: 48671, EE: 45227, DK: 42933, NL: 41543,
CH: 41285, BT: 38394, TW: 36193, GW: 36125, MD: 33846, BE: 30528, LS: 30355, AM: 29743,
SB: 28896, AL: 28748, GQ: 28051, BI: 27834, HT: 27750, RW: 26338, MK: 25713, DJ: 23200,
BZ: 22966, IL: 22072, SV: 21041, SI: 20273, NC: 18575, FJ: 18274, KW: 17818, SZ: 17364,
TL: 14874, BS: 13943, ME: 13812, VU: 12189, FK: 12173, QA: 11586, GM: 11295, JM: 10991,
XK: 10887, LB: 10452, CY: 9251, PR: 9104, TF: 7829, PS: 6020, BN: 5765, TT: 5128,
CV: 4033, PF: 4000, GS: 3903, XC: 3355, WS: 2842, LU: 2586, RE: 2511, KM: 2235,
MU: 2040, GP: 1628, AX: 1580, FO: 1393, MQ: 1128, HK: 1114, ST: 964, TC: 948,
KI: 811, BH: 786, DM: 751, TO: 747, SG: 734, FM: 702, LC: 616, IM: 572,
GU: 549, AD: 468, MP: 464, PW: 459, SC: 459, CW: 444, AG: 442, BB: 430,
VC: 389, YT: 374, VI: 347, GD: 344, BQ: 322, MT: 316, MV: 300, KY: 264,
KN: 261, NU: 260, PM: 242, CK: 236, AS: 199, MH: 181, AW: 180, LI: 160,
VG: 151, WF: 142, CX: 135, SH: 122, JE: 116, MS: 102, AI: 91, GG: 78,
SM: 61, IO: 60, BM: 54, MF: 53, PN: 47, NF: 36, SX: 34, UM: 34,
MO: 33, TV: 26, BL: 25, NR: 21, CC: 14, TK: 12, GI: 7, MC: 2, VA: 0.49
};
function getCountryBaseAreaKm2(id) {
if (COUNTRY_AREA_KM2[id] !== undefined) return COUNTRY_AREA_KM2[id];
const d = COUNTRIES_MAP[id];
if (!d) return 15000;
if (d.tierLabel === 'Micro-État') return 350;
if (d.tier === 'petite') return 12000;
if (d.tier === 'moyenne') return 95000;
return 350000;
}
function getNationTotalAreaKm2(nationId) {
const n = state.nations[nationId];
if (!n || isNationConquered(n)) return 0;
if (typeof getWorldPowerAggregates === 'function') {
const agg = getWorldPowerAggregates();
if (agg && agg.rawAreaKm2 && agg.rawAreaKm2[nationId] !== undefined) {
return agg.rawAreaKm2[nationId];
}
}
let total = getCountryBaseAreaKm2(nationId);
for (const k in state.nations) {
const other = state.nations[k];
if (!other || k === nationId) continue;
if (other.annexedBy === nationId) {
total += getCountryBaseAreaKm2(k);
} else if (other.vassalOf === nationId && !other.annexedBy) {
total += getCountryBaseAreaKm2(k) * 0.55;
} else if (other.partition && other.partition.owners && other.partition.owners.includes(nationId)) {
const share = (other.partition.shares && other.partition.shares[nationId]) || 0.5;
total += getCountryBaseAreaKm2(k) * share;
}
}
return total;
}
function formatAreaKm2(km2) {
if (!km2 || km2 <= 0) return '—';
const unitSys = (typeof window !== 'undefined' && window.__HEGEMONIE_UNIT_SYSTEM__)
|| (typeof window !== 'undefined' && window.__HEGEMONIE_ENGINE_SETTINGS__?.display?.unitSystem)
|| 'metric';
if (unitSys === 'imperial') {
const mi2 = km2 * 0.386102;
if (mi2 >= 1000000) return `${(mi2 / 1000000).toFixed(2).replace('.', ',')} M mi²`;
if (mi2 >= 10000) return `${Math.round(mi2 / 1000).toLocaleString('fr-FR')} k mi²`;
if (mi2 < 10) return `${mi2.toFixed(1).replace('.', ',')} mi²`;
return `${Math.round(mi2).toLocaleString('fr-FR')} mi²`;
}
if (unitSys === 'nautical') {
const nm2 = km2 * 0.291553;
if (nm2 >= 1000000) return `${(nm2 / 1000000).toFixed(2).replace('.', ',')} M NM²`;
if (nm2 >= 10000) return `${Math.round(nm2 / 1000).toLocaleString('fr-FR')} k NM²`;
if (nm2 < 10) return `${nm2.toFixed(1).replace('.', ',')} NM²`;
return `${Math.round(nm2).toLocaleString('fr-FR')} NM²`;
}
if (km2 >= 1000000) return `${(km2 / 1000000).toFixed(2).replace('.', ',')} M km²`;
if (km2 >= 10000) return `${Math.round(km2 / 1000).toLocaleString('fr-FR')} k km²`;
if (km2 < 10) return `${km2.toFixed(1).replace('.', ',')} km²`;
return `${Math.round(km2).toLocaleString('fr-FR')} km²`;
}
const COUNTRY_POP_M_2026 = {
IN: 1451, CN: 1409, US: 342, ID: 284, PK: 251, NG: 233, BR: 213, BD: 175, RU: 144, MX: 131,
ET: 132, JP: 123, PH: 117, EG: 116, CD: 109, VN: 101, IR: 91, TR: 86, DE: 84.5, TH: 71.7,
UK: 69.2, FR: 68.6, TZ: 69, ZA: 64, IT: 58.9, KE: 56.5, MM: 54.6, CO: 52.8, KR: 51.7, UG: 50,
SD: 49.5, ES: 48.8, AR: 46.8, DZ: 46.5, IQ: 46, AF: 43, PL: 37.5, CA: 41.2, MA: 38, SA: 37.4,
UA: 36.5, AO: 37.9, UZ: 37.2, YE: 35.5, PE: 34.4, MY: 34.8, GH: 34.5, MZ: 34.6, NP: 31, MG: 31.5,
VE: 28.5, CM: 29.1, CI: 29.6, AU: 27.3, KP: 26.3, NE: 27.5, TW: 23.4, ML: 24.1, BF: 23.6, SY: 24,
LK: 21.9, MW: 21.5, ZM: 21.1, RO: 19, CL: 19.8, KZ: 20.4, TD: 19.3, EC: 18.3, NL: 18, SN: 18.5,
GT: 18.4, KH: 17.2, ZW: 16.9, GN: 14.6, RW: 14.4, BJ: 14.2, BI: 13.7, TN: 12.6, BO: 12.5, BE: 11.8,
HT: 11.8, JO: 11.5, DO: 11.4, CU: 11, SS: 11.4, SE: 10.6, CZ: 10.9, GR: 10.3, PT: 10.6, AZ: 10.2,
HU: 9.6, AE: 10.5, HN: 10.8, TJ: 10.4, IL: 10, BY: 9.1, AT: 9.2, PG: 10.5, CH: 9, TG: 9.3,
SL: 9, LA: 7.7, HK: 7.5, RS: 6.6, LY: 7, BG: 6.4, PY: 6.9, KG: 7.2, SV: 6.4, NI: 7.1,
DK: 6, FI: 5.6, CG: 6.2, SG: 6, NO: 5.6, SK: 5.4, IE: 5.4, NZ: 5.3, CR: 5.2, OM: 5.1,
LB: 5.3, LR: 5.6, CF: 5.8, MR: 5, PA: 4.5, KW: 4.9, HR: 3.85, GE: 3.7, ER: 3.8, UY: 3.4,
MN: 3.5, BA: 3.2, AM: 3, PR: 3.2, QA: 3.1, JM: 2.8, LT: 2.9, NA: 2.7, AL: 2.7, MD: 2.5,
GM: 2.8, BW: 2.7, GA: 2.5, LS: 2.3, SI: 2.1, MK: 1.8, LV: 1.87, BH: 1.6, GQ: 1.8, TT: 1.5,
EE: 1.37, MU: 1.26, CY: 1.35, SZ: 1.23, DJ: 1.15, FJ: 0.94, RE: 0.89, KM: 0.87, GY: 0.82, BT: 0.79,
SB: 0.76, MO: 0.69, LU: 0.67, ME: 0.62, SR: 0.63, CV: 0.6, MT: 0.55, MV: 0.53, BN: 0.46, BZ: 0.42,
BS: 0.41, IS: 0.4, GP: 0.38, MQ: 0.36, VU: 0.34, GF: 0.31, NC: 0.29, PF: 0.28, BB: 0.28, ST: 0.23,
WS: 0.22, LC: 0.18, GU: 0.17, CW: 0.15, KI: 0.13, GD: 0.12, FM: 0.11, AW: 0.11, TO: 0.11, SC: 0.10,
AG: 0.095, AD: 0.082, IM: 0.085, DM: 0.073, KY: 0.071, BM: 0.064, GL: 0.057, FO: 0.055, KN: 0.048,
LI: 0.040, MC: 0.039, SM: 0.034, GI: 0.034, VA: 0.0008
};
const COUNTRY_GDP_BN_2026 = {
US: 30200, CN: 19400, DE: 4780, JP: 4320, IN: 4280, UK: 3720, FR: 3250, IT: 2420, BR: 2340, CA: 2290,
RU: 2180, MX: 1920, KR: 1890, AU: 1840, ES: 1790, ID: 1510, TR: 1360, NL: 1240, SA: 1160, CH: 960,
PL: 910, TW: 830, BE: 675, SE: 640, AR: 635, IE: 595, AE: 565, SG: 545, AT: 540, IL: 540,
TH: 545, NO: 515, VN: 495, PH: 495, BD: 485, MY: 465, IR: 435, DK: 425, CO: 415, ZA: 410,
HK: 415, EG: 395, PK: 390, RO: 385, CL: 355, CZ: 350, NG: 345, FI: 315, PT: 310, KZ: 295,
PE: 285, IQ: 270, DZ: 265, GR: 260, NZ: 260, QA: 235, HU: 230, ET: 215, UA: 195, MA: 162,
KW: 168, SK: 145, DO: 132, EC: 126, KE: 124, PR: 122, BG: 112, GT: 114, OM: 112, AO: 108,
VE: 106, UZ: 115, CU: 105, CR: 98, LU: 94, HR: 92, PA: 90, CI: 89, LT: 85, RS: 84,
UY: 84, TZ: 85, GH: 80, AZ: 79, LK: 86, BY: 74, SI: 74, CD: 73, TM: 72, MM: 68,
UG: 56, JO: 54, CM: 54, TN: 53, BH: 49, BO: 49, LV: 46, PY: 46, EE: 44, NP: 44,
SN: 36, SV: 36, HN: 37, KH: 46, CY: 35, IS: 34, GE: 34, ZW: 35, BA: 29, PG: 33,
SD: 28, LY: 45, LB: 22, ZM: 30, TT: 29, AL: 26, AM: 26, ML: 23, BF: 22, GA: 21,
BW: 21, MZ: 23, MN: 23, MT: 23, NI: 19, JM: 20, MD: 18, MG: 17, NE: 19, BJ: 21,
TD: 18, BN: 16, MK: 16, KG: 15, RW: 15, MU: 15, BS: 15, NA: 14, LA: 16, TJ: 13,
MC: 9.5, LI: 7.8, BM: 8.2, KY: 7.2, ME: 8.1, AD: 4.0, GL: 3.6, SM: 2.1, GI: 3.1, VA: 0.05
};
function getCountryBasePopM(id) {
if (COUNTRY_POP_M_2026[id] !== undefined) return COUNTRY_POP_M_2026[id];
const d = COUNTRIES_MAP[id];
if (!d) return 1.5;
const area = getCountryBaseAreaKm2(id);
if (d.tierLabel === 'Micro-État' || d.tier === 'micro') return Math.max(0.015, Math.min(0.65, area * 0.00045 + 0.035));
if (d.tier === 'petite') return Math.max(0.25, Math.min(14, Math.sqrt(area) * 0.018 + 0.4));
if (d.tier === 'moyenne') return Math.max(3.5, Math.min(42, Math.sqrt(area) * 0.036 + 2.5));
return Math.max(12, Math.min(95, Math.sqrt(area) * 0.055 + 8));
}
function getCountryBaseGdpBn(id) {
if (COUNTRY_GDP_BN_2026[id] !== undefined) return COUNTRY_GDP_BN_2026[id];
const d = COUNTRIES_MAP[id];
const popM = getCountryBasePopM(id);
if (!d) return Math.max(0.5, popM * 8);
const pibIdx = d.baseStats?.pib ?? 50;
const contMult = d.continent === 'EU' ? 32 : d.continent === 'NA' ? 34 : d.continent === 'OC' ? 28 : d.continent === 'ME' ? 18 : d.continent === 'AS' ? 12 : d.continent === 'SA' ? 11 : 4.2;
const perCapK = Math.max(0.9, contMult * (0.45 + (pibIdx / 70) * 0.9));
return Math.max(0.15, Math.round(popM * perCapK * 10) / 10);
}
const MICRO_STATE_MACRO_IDS = new Set([
'MC','LI','SM','AD','VA','GI','BM','KY','VG','TC','FO','GG','JE','IM','GL','PM','BL','MF','WF','NU','CK','NR','TV','PW','MH','FM','KI','WS','TO','SC','MV','AG','KN','LC','VC','GD','DM','BB','MT'
]);
function getNationMacroWeight(nationId) {
const def = COUNTRIES_MAP[nationId];
const gdpBn = getCountryBaseGdpBn(nationId);
const isMicro = Boolean(
MICRO_STATE_MACRO_IDS.has(nationId) ||
(def && (def.tier === 'micro' || def.tierLabel === 'Micro-État'))
);
// Weight global macro indices by real economic scale so micro-states with high GDP/capita
// never outweigh France, Germany, or other major economies.
const baseWeight = Math.pow(Math.max(0.1, gdpBn), 0.75);
return isMicro ? Math.min(1.5, baseWeight * 0.25) : baseWeight;
}
function formatPopulationShort(popM) {
if (!Number.isFinite(popM) || popM <= 0) return '—';
if (popM >= 1000) return `${(popM / 1000).toFixed(2).replace('.', ',')} Md`;
if (popM >= 100) return `${Math.round(popM).toLocaleString('fr-FR')} M`;
if (popM >= 10) return `${popM.toFixed(1).replace('.', ',')} M`;
if (popM >= 1) return `${popM.toFixed(2).replace('.', ',')} M`;
const k = popM * 1000;
if (k >= 10) return `${Math.round(k).toLocaleString('fr-FR')} k`;
return `${Math.max(500, Math.round(k * 1000)).toLocaleString('fr-FR')} hab.`;
}
function formatGdpShort(gdpBn) {
if (!Number.isFinite(gdpBn) || gdpBn <= 0) return '—';
if (gdpBn >= 1000) return `${(gdpBn / 1000).toFixed(2).replace('.', ',')} T $`;
if (gdpBn >= 100) return `${Math.round(gdpBn).toLocaleString('fr-FR')} Md $`;
if (gdpBn >= 1) return `${gdpBn.toFixed(1).replace('.', ',')} Md $`;
return `${Math.max(10, Math.round(gdpBn * 1000)).toLocaleString('fr-FR')} M $`;
}
function formatGrowthPct(g) {
if (!Number.isFinite(g)) return '0,0 %';
const sign = g > 0.05 ? '+' : '';
return `${sign}${g.toFixed(1).replace('.', ',')} %`;
}
function getNationDynamicProfile(nationId) {
const def = COUNTRIES_MAP[nationId];
const n = state.nations && state.nations[nationId];
const isPlayer = state.started && nationId === state.playerId;
const elapsedYears = Math.max(0, ((Number(state.turn) || 1) - 1) / 12);
const basePop = getCountryBasePopM(nationId);
const baseGdp = getCountryBaseGdpBn(nationId);
const baseEcoIdx = Math.max(18, def?.baseStats?.pib ?? 52);
const curEcoIdx = isPlayer ? (state.stats?.pib ?? baseEcoIdx) : (n?.economy ?? baseEcoIdx);
const curStab = isPlayer ? (state.stats?.pop ?? 55) : (n?.stability ?? 55);
const contPopRate = def?.continent === 'AF' ? 0.022 : def?.continent === 'ME' ? 0.015 : def?.continent === 'AS' ? 0.008 : def?.continent === 'SA' ? 0.007 : def?.continent === 'NA' ? 0.006 : 0.002;
const stabPopDrag = curStab < 30 ? -0.008 : 0;
let popM = basePop * Math.max(0.72, 1 + (contPopRate + stabPopDrag) * elapsedYears);
let gdpBn = baseGdp * Math.pow(Math.max(0.35, curEcoIdx / baseEcoIdx), 1.18) * (1 + 0.016 * elapsedYears);
if (n && state.nations) {
for (const k in state.nations) {
const other = state.nations[k];
if (!other || k === nationId) continue;
if (other.annexedBy === nationId) {
popM += getCountryBasePopM(k);
gdpBn += getCountryBaseGdpBn(k) * 0.85;
} else if (other.vassalOf === nationId && !other.annexedBy) {
popM += getCountryBasePopM(k) * 0.25;
gdpBn += getCountryBaseGdpBn(k) * 0.22;
} else if (other.partition && other.partition.shares && other.partition.shares[nationId]) {
const sh = other.partition.shares[nationId];
popM += getCountryBasePopM(k) * sh;
gdpBn += getCountryBaseGdpBn(k) * sh * 0.8;
}
}
}
const inWar = Boolean(state.wars && state.wars.some(w => w.attacker === nationId || w.defender === nationId));
const inCivil = Boolean(isPlayer ? state.civilWar?.active : n?.civilWar?.active);
const energyHit = Boolean(state.energyCrisis && state.energyCrisis.active && def?.continent !== 'ME');
let growthPct = def?.continent === 'AS' ? 3.8 : def?.continent === 'AF' ? 3.4 : def?.continent === 'ME' ? 2.9 : def?.continent === 'SA' ? 2.2 : def?.continent === 'NA' ? 2.1 : 1.5;
if (isPlayer) {
const hist = Array.isArray(state.history) ? state.history : [];
if (hist.length >= 2) {
const lookback = hist[Math.max(0, hist.length - Math.min(6, hist.length))];
const dPib = (state.stats.pib ?? baseEcoIdx) - (lookback.pib ?? baseEcoIdx);
const span = Math.max(1, hist.length - 1 - Math.max(0, hist.length - Math.min(6, hist.length)));
growthPct += (dPib / span) * 1.45;
}
if (state.fiscalPolicy === 'stimulus') growthPct += 0.9;
else if (state.fiscalPolicy === 'austerity') growthPct -= 0.7;
const inf = Number(state.monetary?.inflation ?? 2.4);
if (inf > 5.5) growthPct -= (inf - 5.5) * 0.35;
if (inWar) growthPct -= 2.1;
if (inCivil) growthPct -= 4.2;
if (energyHit) growthPct -= 0.9;
if ((state.sovereignFundLevel || 0) > 0) growthPct += state.sovereignFundLevel * 0.25;
} else if (n) {
const prevEco = n.prevEconomy !== undefined ? n.prevEconomy : baseEcoIdx;
const momentum = (curEcoIdx - prevEco) * 1.35 + (curEcoIdx - baseEcoIdx) * 0.08;
growthPct += momentum;
if (inWar) growthPct -= 2.4;
if (inCivil) growthPct -= 4.5;
if (n.straitBlockadedTurns > 0) growthPct -= 1.8;
if (n.tradeEmbargo) growthPct -= 0.7;
if (energyHit) growthPct -= 0.7;
if (n.ideology === 'communiste') growthPct -= 0.4;
}
growthPct = Math.round(clamp(growthPct, -12.5, 14.5) * 10) / 10;
const growthTone = growthPct >= 2.0 ? 'good' : growthPct >= 0.4 ? 'mid' : growthPct > -0.4 ? 'flat' : 'bad';
const gdpPerCapita = popM > 0 ? Math.round((gdpBn * 1000) / popM) : 0;
return {
popM,
gdpBn,
gdpPerCapita,
growthPct,
growthTone,
econIndex: Math.round(curEcoIdx),
inWar,
inCivil,
popText: formatPopulationShort(popM),
gdpText: formatGdpShort(gdpBn),
growthText: formatGrowthPct(growthPct)
};
}
function getSovereignOwnedCount(nationId) {
if (!state.nations) return 1;
if (typeof getWorldPowerAggregates === 'function') {
const agg = getWorldPowerAggregates();
if (agg && agg.sovereignOwnedCnt) {
return Math.round((agg.sovereignOwnedCnt[nationId] || 0) * 10) / 10;
}
}
let count = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
const d = COUNTRIES_MAP[id];
const isNativeDep = Boolean(d && d.metropoleId === nationId && n.vassalOf === nationId && !n.annexedBy);
if (isNativeDep) continue;
if (n.partition && n.partition.shares && n.partition.shares[nationId]) {
count += n.partition.shares[nationId];
} else if (n.annexedBy === nationId) {
count += 1;
} else if (n.vassalOf === nationId) {
count += 0.8;
} else if (!n.annexedBy && !n.partition && !n.vassalOf && n.id === nationId) {
count += 1;
}
}
return Math.round(count * 10) / 10;
}
function computeDynamicNationTier(nationId, aggOverride = null) {
const def = COUNTRIES_MAP[nationId];
if (!def) return POWER_TIER_META.moyenne;
const n = state.nations && state.nations[nationId];
const agg = aggOverride || (typeof getWorldPowerAggregates === 'function' ? getWorldPowerAggregates() : null);
const bd = typeof computePowerBreakdown === 'function' ? computePowerBreakdown(nationId, agg) : null;
const score = bd ? bd.total : getNationBaseStature(nationId, def);
const sovereignOwned = n
? (agg && agg.sovereignOwnedCnt ? Math.round((agg.sovereignOwnedCnt[nationId] || 0) * 10) / 10 : getSovereignOwnedCount(nationId))
: 1;
const totalArea = n && !isNationConquered(n)
? (agg && agg.rawAreaKm2 && agg.rawAreaKm2[nationId] !== undefined ? agg.rawAreaKm2[nationId] : getNationTotalAreaKm2(nationId))
: getCountryBaseAreaKm2(nationId);
const baseStature = getNationBaseStature(nationId, def);
if (score >= 1340 && (totalArea >= 2000000 || sovereignOwned >= 4 || baseStature >= 940)) {
return POWER_TIER_META.superpuissance;
}
if (score >= 680) return POWER_TIER_META.grande;
if (score >= 350) return POWER_TIER_META.regionale;
if (score >= 130) return POWER_TIER_META.moyenne;
if (score >= 42)  return POWER_TIER_META.petite;
return POWER_TIER_META.micro;
}
function refreshDynamicNationTiers(notifyPlayer = false) {
if (!state.nations) return;
const agg = typeof getWorldPowerAggregates === 'function' ? getWorldPowerAggregates() : null;
for (const id in state.nations) {
const n = state.nations[id];
if (!n || isNationConquered(n)) continue;
const prevTier = n.tier;
const prevMeta = POWER_TIER_META[prevTier] || POWER_TIER_META.moyenne;
const nextMeta = computeDynamicNationTier(id, agg);
if (nextMeta.id !== prevTier || n.tierLabel !== nextMeta.label) {
n.tier = nextMeta.id;
n.tierLabel = nextMeta.label;
n.warCostMult = nextMeta.warCostMult;
if (notifyPlayer && state.started && id === state.playerId && nextMeta.id !== prevTier) {
const promoted = nextMeta.rank > prevMeta.rank;
const pName = getPlayerDisplayName();
const msg = promoted
? `ASCENSION GÉOPOLITIQUE : ${pName} atteint le rang de ${nextMeta.label} (${formatAreaKm2(getNationTotalAreaKm2(id))}) !`
: `DÉCLASSEMENT STRATÉGIQUE : ${pName} redescend au rang de ${nextMeta.label}.`;
addChronicle(`${promoted ? '🌟' : '📉'} ${msg}`, promoted ? 'good' : 'danger');
setTicker(msg);
showToast(
promoted ? `Rang atteint : ${nextMeta.label}` : `Rang abaissé : ${nextMeta.label}`,
promoted ? 'Votre expansion et votre puissance hissent votre nation dans la hiérarchie mondiale !' : 'Votre perte d’influence ou de territoire réduit votre statut mondial.',
promoted ? 'good' : 'warn',
promoted ? '🌟' : '📉',
4600
);
if (promoted) spawnShockwave(state.playerId, '#FFD60A', 120);
}
}
}
}
function getPlayerTierMeta() {
const pn = state.nations && state.nations[state.playerId];
if (pn && POWER_TIER_META[pn.tier]) return POWER_TIER_META[pn.tier];
return computeDynamicNationTier(state.playerId);
}
function evaluateGrandProjectEligibility(projDef) {
const tierMeta = getPlayerTierMeta();
const owned = getOwnedCount(state.playerId);
const totalArea = getNationTotalAreaKm2(state.playerId);
const pib = Math.round(state.stats.pib || 0);
const tierOk = tierMeta.rank >= (projDef.minTierRank || 2) ||
(owned >= (projDef.minTerritoriesAlt || 2) && totalArea >= (projDef.minAreaKm2 || 18000));
const pibOk = pib >= (projDef.minPib || 50);
const checks = [
{
label: `Statut ≥ ${projDef.minTierName} (ou ${projDef.minTerritoriesAlt} terr. & ${formatAreaKm2(projDef.minAreaKm2)})`,
detail: `${tierMeta.label} · ${owned} terr.`,
ok: tierOk
},
{
label: `Base économique (PIB ≥ ${projDef.minPib} %)`,
detail: `${pib} % / ${projDef.minPib} %`,
ok: pibOk
}
];
const firstFail = checks.find(c => !c.ok);
return {
eligible: !firstFail,
checks,
reason: firstFail ? firstFail.label : ''
};
}
const REAL_2026_DEBT_PCT = {
JP: 251, SD: 205, GR: 153, LB: 162, IT: 139, US: 124, FR: 115, CA: 107, BE: 106, UK: 104,
ES: 103, PT: 95, EG: 92, CN: 90, BR: 88, AR: 85, IN: 83, FI: 82, AT: 78, ZA: 75,
HU: 74, IL: 68, DE: 63, CO: 58, MX: 57, PL: 56, KR: 54, AU: 50, NL: 46, MY: 64,
TH: 65, PH: 61, VN: 36, ID: 40, PK: 71, UA: 96, NO: 42, CH: 38, SE: 34, DK: 31,
IE: 41, SG: 44, TR: 28, SA: 29, AE: 30, QA: 41, KW: 12, RU: 21, KZ: 24, CL: 42,
PE: 34, NG: 51, KE: 68, MA: 70, DZ: 53, TN: 84, GH: 79, SN: 76, ET: 46, CD: 18,
RO: 55, CZ: 44, SK: 59, HR: 58, SI: 67, BG: 25, LU: 27, EE: 23, LT: 39, LV: 44,
IS: 60, NZ: 48, IR: 36, IQ: 45, VE: 158, CU: 112, UY: 63, EC: 55, BO: 82, PY: 41,
TW: 27, BD: 39, LK: 108, MC: 4, LI: 3, AD: 36, SM: 66, VA: 18, MT: 51, CY: 71
};
function getInitialDebtForNation(nationId) {
if (REAL_2026_DEBT_PCT[nationId] !== undefined) return REAL_2026_DEBT_PCT[nationId];
const d = COUNTRIES_MAP[nationId];
if (!d) return 58;
if (d.tier === 'superpuissance') return 98;
if (d.tier === 'grande') return 86;
if (d.continent === 'EU') return 64;
if (d.continent === 'ME') return 44;
if (d.continent === 'AF') return 62;
if (d.continent === 'SA') return 60;
if (d.continent === 'AS') return 54;
return 52;
}
function computeCreditRating(debtPct, pib, inWar, corpAvg) {
let score = 100 - Math.max(0, debtPct - 35) * 0.56 + (pib - 55) * 0.45 + (corpAvg - 55) * 0.2 - (inWar ? 8 : 0);
if (score >= 88 && debtPct <= 60)  return { grade: 'AAA', cls: 'aaa', rate: 2.1, label: 'Prime Souverain' };
if (score >= 76 && debtPct <= 95)  return { grade: 'AA',  cls: 'aa',  rate: 3.0, label: 'Haute Qualité' };
if (score >= 64 && debtPct <= 125) return { grade: 'A',   cls: 'aa',  rate: 3.9, label: 'Solide' };
if (score >= 52 && debtPct <= 155) return { grade: 'BBB', cls: 'bbb', rate: 5.1, label: 'Sous Surveillance' };
if (score >= 38 && debtPct <= 185) return { grade: 'BB',  cls: 'junk', rate: 6.8, label: 'Spéculatif' };
if (score >= 24)                   return { grade: 'B',   cls: 'junk', rate: 8.6, label: 'Risque Élevé' };
return                                    { grade: 'CCC', cls: 'junk', rate: 11.4, label: 'Crise Souveraine' };
}

const EUROZONE_IDS = new Set(['FR','DE','IT','ES','PT','BE','NL','AT','IE','FI','GR','SK','SI','EE','LV','LT','CY','MT','LU','HR','MC','SM','AD','VA','ME','XK','GP','MQ','GF','RE','YT','PM','MF','BL']);
const USD_ZONE_IDS = new Set(['US','PR','VI','GU','AS','MP','UM','EC','SV','PA','FM','MH','PW','TL','ZW','TC','VG','BQ']);
const GBP_ZONE_IDS = new Set(['UK','GI','IM','JE','GG','FK','GS','SH','IO']);
const CNY_ZONE_IDS = new Set(['CN','HK','MO']);
const JPY_ZONE_IDS = new Set(['JP']);
const NATIONAL_CURRENCIES = {
CH:'CHF (Fr.)', CA:'CAD ($)', AU:'AUD ($)', NZ:'NZD ($)', RU:'RUB (₽)', IN:'INR (₹)', BR:'BRL (R$)',
KR:'KRW (₩)', MX:'MXN ($)', TR:'TRY (₺)', SA:'SAR (﷼)', AE:'AED (د.إ)', ZA:'ZAR (R)', PL:'PLN (zł)',
SE:'SEK (kr)', NO:'NOK (kr)', DK:'DKK (kr)', SG:'SGD ($)', TW:'TWD (NT$)', ID:'IDR (Rp)', AR:'ARS ($)',
EG:'EGP (£)', NG:'NGN (₦)', MA:'MAD (DH)', DZ:'DZD (DA)', IL:'ILS (₪)', IR:'IRR (﷼)', PK:'PKR (₨)',
UA:'UAH (₴)', VN:'VND (₫)', TH:'THB (฿)', MY:'MYR (RM)', PH:'PHP (₱)', CO:'COP ($)', CL:'CLP ($)',
PE:'PEN (S/)', KZ:'KZT (₸)', QA:'QAR (﷼)', KW:'KWD (KD)', CZ:'CZK (Kč)', HU:'HUF (Ft)', RO:'RON (lei)'
};
const RATE_STANCES_DEF = [
{ id: 'low', icon: '🟢', name: 'Taux Bas (1,5 %)', tag: 'Relance', desc: '+0,9 % PIB/m · -0,6 % taux dette · +0,65 % inflation/m (risque Pouvoir d’achat).' },
{ id: 'neutral', icon: '⚖️', name: 'Taux Neutre (3,5 %)', tag: 'Équilibre', desc: 'Stabilise l’inflation vers 2,2 % · Croissance et coût de la dette maîtrisés.' },
{ id: 'high', icon: '🔴', name: 'Taux Élevé (6,0 %)', tag: 'Anti-Inflation', desc: '-0,85 % inflation/m (protège le Pouvoir d’achat) · +0,7 % taux dette · -0,4 % PIB/m.' }
];
function createDefaultMonetaryState() {
return { rateStance: 'neutral', inflation: 2.4, commonCurrency: null, swiftCooldown: 0 };
}
function getNationCurrencyInfo(nationId) {
const mon = state.monetary;
if (mon && mon.commonCurrency && Array.isArray(mon.commonCurrency.members) && mon.commonCurrency.members.includes(nationId)) {
return { code: mon.commonCurrency.code, name: mon.commonCurrency.name, symbol: mon.commonCurrency.symbol, isReserve: true, isCommon: true };
}
if (USD_ZONE_IDS.has(nationId)) return { code: 'USD', name: 'Dollar américain', symbol: '$', isReserve: true, isCommon: false };
if (EUROZONE_IDS.has(nationId)) return { code: 'EUR', name: 'Euro', symbol: '€', isReserve: true, isCommon: false };
if (CNY_ZONE_IDS.has(nationId)) return { code: 'CNY', name: 'Yuan Renminbi', symbol: '¥', isReserve: true, isCommon: false };
if (JPY_ZONE_IDS.has(nationId)) return { code: 'JPY', name: 'Yen japonais', symbol: '¥', isReserve: true, isCommon: false };
if (GBP_ZONE_IDS.has(nationId)) return { code: 'GBP', name: 'Livre sterling', symbol: '£', isReserve: true, isCommon: false };
const nat = NATIONAL_CURRENCIES[nationId];
if (nat) {
const parts = nat.split(' ');
return { code: parts[0], name: `Devise ${parts[0]}`, symbol: (parts[1] || '').replace(/[()]/g, '') || parts[0], isReserve: false, isCommon: false };
}
return { code: `${nationId}N`, name: 'Devise nationale', symbol: '¤', isReserve: false, isCommon: false };
}
function getPlayerCommonCurrencyGroup() {
const fed = state.federation && Array.isArray(state.federation.members) && state.federation.members.length >= 2
? { label: state.federation.name, members: [...state.federation.members] }
: null;
if (fed) return fed;
const bloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
if (bloc && Array.isArray(bloc.members) && bloc.members.length >= 2) {
return { label: bloc.name, members: [...bloc.members] };
}
return null;
}
function foundCommonCurrency() {
if (!state.started || state.ended) return;
if (!state.monetary) state.monetary = createDefaultMonetaryState();
if (state.monetary.commonCurrency) return;
const grp = getPlayerCommonCurrencyGroup();
if (!grp) {
SFX.bad();
showToast('Bloc ou Fédération requis', 'Rejoignez un Bloc (≥2 membres) ou fondez une Fédération pour créer une Monnaie Commune.', 'warn', '💱', 3800);
return;
}
if (state.stats.bud < 12) {
SFX.bad();
showToast('Budget insuffisant', '-12 % Budget requis pour lancer la Banque Centrale Commune.', 'warn', '💶', 3000);
return;
}
state.stats.bud = clamp(state.stats.bud - 12);
state.stats.pib = clamp(state.stats.pib + 3);
state.softPower = clamp((state.softPower || 40) + 6);
const cleanCode = grp.label.replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 3) || 'UNI';
state.monetary.commonCurrency = {
code: cleanCode,
symbol: '◈',
name: `Monnaie Commune (${grp.label})`,
members: grp.members
};
SFX.victory();
spawnShockwave(state.playerId, '#30D158', 135);
const msg = `💱 MONNAIE COMMUNE FONDÉE : ${state.monetary.commonCurrency.name} (${cleanCode}) unit ${grp.members.length} nations (-1,2 % taux dette, +PIB/Bud) !`;
setTicker(msg);
addChronicle(msg, 'good');
showToast('Monnaie Commune lancée !', `${state.monetary.commonCurrency.name} · Intérêts de dette réduits durablement.`, 'good', '💱', 4400);
publishNewsArticle(
'SOUVERAINETÉ MONÉTAIRE',
`${getPlayerDisplayName()} lance une Monnaie Commune avec ${grp.label}`,
`Les ${grp.members.length} États partenaires adoptent le ${cleanCode} (◈), réduisant leurs coûts d’emprunt souverains et défiant les devises de réserve historiques.`,
true
);
if (typeof renderNationEconomy === 'function') renderNationEconomy();
updateAllHUD();
}
function canUseSwiftExclusion() {
const def = COUNTRIES_MAP[state.playerId];
const cur = getNationCurrencyInfo(state.playerId);
const bloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
return Boolean(
(def && (def.tier === 'superpuissance' || def.tier === 'grande')) ||
cur.isReserve ||
(bloc && bloc.members && bloc.members.length >= 3) ||
(state.stats && state.stats.pib >= 72)
);
}
function getInfraCorridorStatus(infraId) {
const st = state.infraStatus && state.infraStatus[infraId];
return {
sabotagedTurns: (st && st.sabotagedTurns) || 0,
securedTurns: (st && st.securedTurns) || 0,
tappedTurns: (st && st.tappedTurns) || 0,
upgraded: Boolean(st && st.upgraded),
by: (st && st.by) || null,
tappedBy: (st && st.tappedBy) || null
};
}
function getPlayerInfraSummary() {
const all = getAllInfraCorridors();
const linked = all.filter(c => c.nations.includes(state.playerId));
const mult = (typeof getPlayerTechBonuses === 'function') ? getPlayerTechBonuses().cableDividendMult : 1.0;
let activeCount = 0, sabotagedCount = 0, upgradedCount = 0, tappedCount = 0, totalTbps = 0, customCount = 0;
let monthlyPib = 0, monthlyBud = 0, monthlyPouv = 0, monthlySoft = 0;
for (let i = 0; i < all.length; i++) {
const c = all[i];
const st = getInfraCorridorStatus(c.id);
if (c.custom && c.owner === state.playerId) customCount++;
if (st.tappedTurns > 0 && st.tappedBy === state.playerId) {
tappedCount++;
monthlyPib += 0.35;
}
if (!c.nations.includes(state.playerId)) continue;
if (st.sabotagedTurns > 0) {
sabotagedCount++;
continue;
}
activeCount++;
const lvMult = st.upgraded ? 1.85 : 1.0;
if (st.upgraded) upgradedCount++;
if (c.capacityTbps) totalTbps += Math.round(c.capacityTbps * (st.upgraded ? 2 : 1));
const baseScale = (c.custom ? 0.65 : 0.25) * lvMult * mult;
if (c.kind === 'cable') {
monthlyPib += 0.24 * baseScale;
monthlySoft += 0.14 * baseScale;
} else if (c.kind === 'quantum') {
monthlyPib += 0.34 * baseScale;
monthlyBud += 0.18 * baseScale;
monthlySoft += 0.22 * baseScale;
} else if (c.kind === 'grid') {
monthlyPouv += 0.26 * baseScale;
monthlyPib += 0.18 * baseScale;
} else {
monthlyBud += 0.28 * baseScale;
monthlyPouv += 0.14 * baseScale;
}
}
monthlyPib = Math.min(2.4, Math.round(monthlyPib * 10) / 10);
monthlyBud = Math.min(2.0, Math.round(monthlyBud * 10) / 10);
monthlyPouv = Math.min(1.8, Math.round(monthlyPouv * 10) / 10);
monthlySoft = Math.min(1.5, Math.round(monthlySoft * 10) / 10);
return {
totalCorridors: all.length,
linkedCount: linked.length,
activeCount,
sabotagedCount,
upgradedCount,
tappedCount,
customCount,
totalTbps,
monthlyPib,
monthlyBud,
monthlyPouv,
monthlySoft
};
}
function isNationLinkedToSabotagedInfra(nationId) {
if (!state.infraStatus) return null;
const all = getAllInfraCorridors();
for (let i = 0; i < all.length; i++) {
const c = all[i];
const st = state.infraStatus[c.id];
if (st && st.sabotagedTurns > 0 && c.nations.includes(nationId)) return c;
}
return null;
}
function stepCyberAndMonetaryTurn() {
if (!state.monetary) state.monetary = createDefaultMonetaryState();
if (!state.infraStatus) state.infraStatus = {};
if (!Array.isArray(state.customInfra)) state.customInfra = [];
const mon = state.monetary;
if (mon.swiftCooldown > 0) mon.swiftCooldown--;
if (state.rndFreezeTurns > 0) state.rndFreezeTurns--;
const inWar = state.wars.some(w => !w.isAIvsAI);
let infTarget = 2.6;
let infDelta = 0;
if (mon.rateStance === 'low') {
addStatFloat('pib', 0.75);
infDelta += 0.80;
} else if (mon.rateStance === 'high') {
addStatFloat('pib', -0.5);
infDelta -= 0.75;
} else {
infDelta += (infTarget - mon.inflation) * 0.25;
}
if (state.fiscalPolicy === 'stimulus') infDelta += 0.45;
else if (state.fiscalPolicy === 'austerity') infDelta -= 0.25;
if (state.energyCrisis && state.energyCrisis.active) infDelta += 0.85;
if (inWar) infDelta += 0.45;
mon.inflation = Number(clampFloat(mon.inflation + infDelta, 0.2, 18.0).toFixed(1));
const tbInf = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const infMit = tbInf ? Math.max(0.35, 1 - (tbInf.inflationReductionPct || 0)) : 1.0;
if (mon.inflation >= 4.2) {
addStatFloat('pouv', -Math.min(2.2, (mon.inflation - 3.6) * 0.34) * infMit);
if (mon.inflation >= 7.5) addStatFloat('pop', -0.65 * infMit);
} else if (mon.inflation <= 1.9 && (state.stats?.pouv ?? 50) < 56) {
addStatFloat('pouv', 0.10);
}
if (mon.commonCurrency) {
const grp = getPlayerCommonCurrencyGroup();
if (grp) mon.commonCurrency.members = grp.members;
addStatFloat('pib', 0.45);
addStatFloat('bud', 0.35);
}
const allInfra = getAllInfraCorridors();
const infraSum = getPlayerInfraSummary();
if (infraSum.monthlyPib > 0) addStatFloat('pib', infraSum.monthlyPib);
if (infraSum.monthlyBud > 0) addStatFloat('bud', infraSum.monthlyBud);
if (infraSum.monthlyPouv > 0) addStatFloat('pouv', infraSum.monthlyPouv);
if (infraSum.monthlySoft > 0) state.softPower = clamp((state.softPower || 40) + Math.round(infraSum.monthlySoft * 0.6));
for (let i = 0; i < allInfra.length; i++) {
const c = allInfra[i];
const st = state.infraStatus[c.id];
if (!st) continue;
if (st.sabotagedTurns > 0) {
st.sabotagedTurns--;
if (c.nations.includes(state.playerId)) {
if (c.kind === 'pipeline') addStatFloat('bud', -0.6);
else if (c.kind === 'grid') addStatFloat('pouv', -0.55);
else addStatFloat('pib', -0.55);
}
if (st.sabotagedTurns === 0) {
addChronicle(`🔧 INFRASTRUCTURE RÉTABLIE : ${c.icon} ${c.name} est de nouveau opérationnel.`, 'good');
markMapDirty();
}
}
if (st.securedTurns > 0) st.securedTurns--;
if (st.tappedTurns > 0) {
st.tappedTurns--;
if (st.tappedBy === state.playerId) {
const tbSig = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const detProb = 0.09 * (tbSig ? (tbSig.sigintDetectionMult || 1) : 1);
if (Math.random() < detProb) {
st.tappedTurns = 0;
st.tappedBy = null;
c.nations.forEach(nid => {
if (nid === state.playerId) return;
const tn = state.nations[nid];
if (tn && !isNationConquered(tn)) tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) - 9);
});
addChronicle(`🕵️ ÉCOUTE SIGINT REPÉRÉE : Des sondes optiques sur ${c.name} ont été retirées par les riverains.`, 'danger');
showToast('Écoute sous-marine détectée', `Votre sonde sur ${c.name} a été démantelée.`, 'warn', '🕵️', 3600);
markMapDirty();
} else if (st.tappedTurns === 0) {
st.tappedBy = null;
addChronicle(`🕵️ FIN D’ÉCOUTE SIGINT : La mission de renseignement sur ${c.name} s’achève sans incident.`, 'policy');
markMapDirty();
}
}
}
}
for (const id in state.nations) {
const n = state.nations[id];
if (!n) continue;
if (n.swiftExcludedTurns > 0) {
n.swiftExcludedTurns--;
n.economy = clamp(n.economy - 2.6, 10, 99);
n.budget = clamp((n.budget ?? 50) - 2.8, 8, 99);
if (n.tradeWithPlayer) n.tradeWithPlayer = false;
}
if (n.rndFreezeTurns > 0) n.rndFreezeTurns--;
if (n.cableSabotagedTurns > 0) n.cableSabotagedTurns--;
}
if (state.turn >= 4 && state.turn % 3 === 0 && !state.ended) {
const hostiles = Object.values(state.nations).filter(n =>
n.id !== state.playerId && !isNationConquered(n) && (n.hostileToPlayer || isAtWarWithPlayer(n.id)) &&
getNationAIIntelligence(n.id).level >= 3
);
if (hostiles.length > 0) {
const cyberDef = Math.max(1, Math.min(5, state.cyberDefense || 1));
const aiChance = Math.max(0.08, 0.25 - (cyberDef - 1) * 0.045);
if (Math.random() < aiChance) {
const actor = hostiles[Math.floor(Math.random() * hostiles.length)];
const blocked = Math.random() < (0.28 + (cyberDef - 1) * 0.16);
if (blocked) {
SFX.cyber();
addChronicle(`🛡️ CYBER-DÉFENSE (Niv. ${cyberDef}) : Intrusion informatique de ${actor.name} neutralisée avant impact !`, 'good');
showToast('Cyberattaque repoussée', `Votre Cyber-Défense (Niv. ${cyberDef}) a bloqué ${actor.name}.`, 'good', '🛡️', 3000);
} else {
SFX.cyber();
const roll = Math.random();
state.mapAnimations.push({ type: 'war', from: actor.id, to: state.playerId, icons: ['💻', '⚡'], ttl: 240, maxTtl: 240 });
spawnShockwave(state.playerId, '#38BDF8', 95);
if (roll < 0.34 && state.corporate) {
adjustCorporateSectors({ tech: -4, finance: -4 }, -5);
addStatFloat('pib', -1.2);
const msg = `💻 CYBERATTAQUE BOURSIÈRE : ${actor.name} frappe ${state.corporate.indexName} (-1,2 % PIB, confiance en baisse) !`;
setTicker(msg);
addChronicle(msg, 'danger');
showToast('Cyberattaque boursière !', `${actor.name} perturbe ${state.corporate.indexName}. Renforcez la Cyber-Défense dans État-Major.`, 'danger', '💻', 4200);
publishNewsArticle('CYBERGUERRE', `Cyberattaque majeure contre la place financière ${formatCountryWithArticle(getPlayerDisplayName(), { prep: 'de' })}`, `Les enquêteurs pointent un groupe lié ${formatCountryWithArticle(actor.name, { prep: 'a' })} derrière la paralysie temporaire de ${state.corporate.indexName}.`, false);
} else if (roll < 0.66) {
const tbFreeze = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
if (tbFreeze && tbFreeze.rndFreezeImmunity) {
addChronicle(`🧠 CONTRE-ESPIONNAGE IA : Tentative de gel R&D par ${actor.name} neutralisée automatiquement !`, 'good');
showToast('Gel R&D déjoué', 'Votre défense cybernétique avancée a absorbé la cyberattaque.', 'good', '🧠', 3200);
} else {
state.rndFreezeTurns = Math.max(state.rndFreezeTurns || 0, 2);
addStatFloat('bud', -1.5);
const msg = `⚡ CYBER-SABOTAGE ÉNERGÉTIQUE : ${actor.name} paralyse nos réseaux (-1,5 % Bud, R&D gelée 2 tours) !`;
setTicker(msg);
addChronicle(msg, 'danger');
showToast('Sabotage Cyber-Énergétique', `R&D gelée 2 tours par ${actor.name}.`, 'danger', '⚡', 4200);
}
} else {
const fleetProt = (state.completedProjects && state.completedProjects.includes('ocean_fleet')) || (typeof hasTech === 'function' && hasTech('mil_abyss'));
const linked = allInfra.find(c => c.nations.includes(state.playerId) && getInfraCorridorStatus(c.id).securedTurns <= 0);
if (linked && (!fleetProt || Math.random() > 0.62)) {
const prevSt = getInfraCorridorStatus(linked.id);
const sabDur = prevSt.upgraded ? 2 : 4;
state.infraStatus[linked.id] = { ...prevSt, sabotagedTurns: sabDur, securedTurns: 0, by: actor.id };
markMapDirty();
const msg = `🔌 SABOTAGE D’INFRASTRUCTURE : ${actor.name} endommage ${linked.name} (${sabDur} tours${prevSt.upgraded ? ', réduit grâce à la redondance Niv.2' : ''}) !`;
setTicker(msg);
addChronicle(msg, 'danger');
showToast('Câble/Pipeline saboté !', `${linked.name} endommagé par ${actor.name}. Cliquez dessus pour réparer.`, 'danger', '🔌', 4400);
} else if (linked && fleetProt) {
addChronicle(`🤿 PATROUILLE ABYSSALE : Tentative de sabotage sur ${linked.name} par ${actor.name} déjouée !`, 'good');
showToast('Sabotage sous-marin déjoué', `Vos drones/navires câbliers ont protégé ${linked.name}.`, 'good', '🤿', 3200);
} else {
addStatFloat('pop', -3);
state.parliamentMajority = clamp(state.parliamentMajority - 4, 8, 92);
const msg = `📡 DÉSINFORMATION : ${actor.name} mène une campagne d’ingérence numérique (-3 % Pop) !`;
setTicker(msg);
addChronicle(msg, 'danger');
}
}
}
}
}
}
}
