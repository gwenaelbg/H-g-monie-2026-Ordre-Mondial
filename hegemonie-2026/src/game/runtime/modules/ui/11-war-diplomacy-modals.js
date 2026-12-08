// Module : 08-war-diplomacy-modals.js
// Domaine : Conférences de paix, Inspecteur, comparateur 1v1, État de la Nation, ONU, DEFCON & Timelapse

function openPeaceConferenceModal(defender, isPartition, sharePct, warSnap = null) {
if (!defender || isNationConquered(defender)) return;
const pcModal = document.getElementById('modal-peace-conf');
if (pcModal && pcModal.classList.contains('open')) {
if (!_peaceConferenceQueue.some(q => q.defender && q.defender.id === defender.id)) {
_peaceConferenceQueue.push({ defender, isPartition, sharePct, warSnap });
}
return;
}
const qNote = _peaceConferenceQueue.length > 0 ? ` (+${_peaceConferenceQueue.length} autre${_peaceConferenceQueue.length > 1 ? 's' : ''} en attente)` : '';
document.getElementById('peace-conf-title').textContent = `Conférence de Paix — Capitulation de ${defender.name}${qNote}`;
document.getElementById('peace-conf-desc').textContent =
`${defender.name} capitule sans condition ! Vous disposez de 100 Points de Victoire pour composer votre traité de paix sur mesure :`;
const acts = document.getElementById('peace-conf-actions');
const VP_BUDGET = 100;
const defenderAnnexed = Object.keys(state.nations).filter(id => id !== defender.id && state.nations[id] && state.nations[id].annexedBy === defender.id);
const defenderVassals = typeof getNationVassals === 'function' ? getNationVassals(defender.id) : Object.values(state.nations).filter(vn => vn && vn.vassalOf === defender.id && !isNationConquered(vn));
const isRebellionWar = Boolean(defender.rebelFromOverlord === state.playerId || (warSnap && warSnap.warKind === 'independence'));
const clauses = [
{
id: 'annex',
cost: 100,
exclusive: true,
title: '👑 Annexion Totale — Absorption Complète',
desc: `${getPlayerDisplayName()} absorbe 100 % du territoire${defenderAnnexed.length > 0 ? ` (+ ${defenderAnnexed.length} territoire(s) annexé(s))` : ''} : ${defender.name} cesse totalement d’exister (+6 % Pop/PIB, +2 % PIB/2 mois, débloque les Nations Formables).`
},
...(defenderAnnexed.length > 0 ? [{
id: 'liberate_annexed',
cost: 35,
exclusive: false,
title: `🕊️ Libérer les Territoires Annexés (${defenderAnnexed.length})`,
desc: `Restaure l’indépendance de ${defenderAnnexed.slice(0, 3).map(id => state.nations[id]?.name || id).join(', ')}${defenderAnnexed.length > 3 ? '…' : ''} en alliés reconnaissants (+8 Soft Power).`
}] : []),
...(defenderVassals.length > 0 ? [{
id: 'liberate_vassals',
cost: 30,
exclusive: false,
title: `🔓 Émanciper les Vassaux de ${escapeHTML(defender.name)} (${defenderVassals.length})`,
desc: `Libère ${defenderVassals.slice(0, 3).map(v => v.name).join(', ')}${defenderVassals.length > 3 ? '…' : ''} de toute tutelle en alliés souverains (+10 Soft Power).`
}, {
id: 'transfer_vassals',
cost: 55,
exclusive: false,
title: `👑 Transférer la Suzeraineté des Vassaux (${defenderVassals.length})`,
desc: `Place directement les vassaux de ${escapeHTML(defender.name)} sous votre couronne (loyauté initiale 58 %).`
}] : []),
{
id: 'vassal',
cost: isRebellionWar ? 50 : 70,
exclusive: false,
title: isRebellionWar ? '⛓️ Ré-assujettir le Vassal Rebelle' : '🏛️ État Vassal Tributaire',
desc: isRebellionWar
? `Rétablit votre suzeraineté sur ${defender.name} (loyauté restaurée à 68 %, démilitarisé 6 mois). Coût réduit suite à la rébellion !`
: `Installe un protectorat aligné (tribut modulable, marche militaire, mobilisation en guerre). Cumulable avec Réparations ou Démilitarisation !`
},
{
id: 'reparations',
cost: 30,
exclusive: false,
title: '💶 Réparations de Guerre',
desc: `Versement immédiat de +12 % Budget au Trésor national et ponction de -15 % sur l’économie du vaincu.`
},
{
id: 'regime',
cost: 40,
exclusive: false,
title: '🧭 Changement de Régime Imposé',
desc: `Aligne immédiatement l’idéologie de ${defender.name} sur votre régime (${IDEOLOGY_INFO[state.regime].short}) et rétablit des relations cordiales.`
},
{
id: 'demil',
cost: 30,
exclusive: false,
title: '🕊️ Démilitarisation 12 mois',
desc: `Plafonne l’armée de ${defender.name} à 25 % et lui interdit toute déclaration de guerre pendant 12 tours.`
}
];
const selected = new Set(['annex']);
function getUsedVP() {
let total = 0;
clauses.forEach(c => { if (selected.has(c.id)) total += c.cost; });
return total;
}
function renderPeaceClauses() {
const used = getUsedVP();
const rem = VP_BUDGET - used;
acts.innerHTML = '';
const vpBar = document.createElement('div');
vpBar.className = 'peace-vp-bar';
vpBar.innerHTML = `
<span>⚖️ Budget du Traité de Paix</span>
<span class="tabular">Restant : ${rem} / ${VP_BUDGET} pts</span>
          `;
acts.appendChild(vpBar);
clauses.forEach(c => {
const isSel = selected.has(c.id);
const blockedByAnnex = !c.exclusive && selected.has('annex');
const blockedByBudget = !isSel && !c.exclusive && (rem < c.cost);
const disabled = blockedByAnnex || blockedByBudget;
const btn = document.createElement('button');
btn.type = 'button';
btn.className = `peace-clause-row ${isSel ? 'selected' : ''}`;
btn.disabled = disabled;
btn.innerHTML = `
<div style="min-width:0">
<strong style="display:block;font-size:13.5px;margin-bottom:2px">${isSel ? '☑' : '☐'} ${c.title}</strong>
<span style="font-size:11.5px;color:var(--text-muted);line-height:1.35;display:block">${c.desc}</span>
</div>
<span class="peace-clause-cost tabular">${c.cost} pts</span>
            `;
btn.onclick = () => {
SFX.click();
if (c.exclusive) {
if (selected.has(c.id)) {
selected.delete(c.id);
} else {
selected.clear();
selected.add(c.id);
}
} else {
if (selected.has('annex')) selected.delete('annex');
if (c.id === 'liberate_vassals') selected.delete('transfer_vassals');
if (c.id === 'transfer_vassals') selected.delete('liberate_vassals');
if (selected.has(c.id)) {
selected.delete(c.id);
} else if (getUsedVP() + c.cost <= VP_BUDGET) {
selected.add(c.id);
}
}
renderPeaceClauses();
};
acts.appendChild(btn);
});
const ratifyBtn = document.createElement('button');
ratifyBtn.type = 'button';
ratifyBtn.className = 'btn-launch';
ratifyBtn.disabled = selected.size === 0;
ratifyBtn.textContent = selected.size === 0
? 'Sélectionnez au moins une clause'
: `✍️ Ratifier le Traité de Paix (${used} / ${VP_BUDGET} pts)`;
ratifyBtn.onclick = () => {
if (selected.size === 0) return;
const oldName = defender.name;
const summaryParts = [];
if (selected.has('annex')) {
if (warSnap) recordWarConclusion(warSnap, 'annexation', state.playerId, `Annexion totale par ${getPlayerDisplayName()}`);
absorbNationCompletely(defender, state.playerId);
state.stats.pop = clamp(state.stats.pop + 6);
state.stats.pib = clamp(state.stats.pib + 6);
SFX.victory();
spawnShockwave(defender.id, '#fbbf24', 140);
addChronicle(`ANNEXION TOTALE : ${oldName} est entièrement absorbé par ${getPlayerDisplayName()} et disparaît de la carte.`, 'war');
setTicker(`ANNEXION TOTALE : ${oldName} n’existe plus — territoire fusionné à ${getPlayerDisplayName()} !`);
publishNewsArticle(
'TRAITÉ DE PAIX',
`Annexion totale : ${oldName} intégré à ${getPlayerDisplayName()}`,
`À l’issue de la Conférence de Paix, ${getPlayerDisplayName()} a ratifié l’absorption intégrale du territoire de ${oldName}.`,
true
);
} else {
defender.annexedBy = null;
defender.partition = null;
defender.hostileToPlayer = false;
defender.civilWar = { active: false, turnsLeft: 0, rebelIdeology: 'communiste' };
if (selected.has('vassal')) {
if (typeof initVassalRelation === 'function') {
initVassalRelation(defender, state.playerId, { loyalty: isRebellionWar ? 68 : 62, policy: 'standard' });
} else {
defender.vassalOf = state.playerId;
}
defender.ideology = state.regime;
syncNationIdeologicalName(defender.id, defender.ideology);
defender.allyWithPlayer = true;
defender.relWithPlayer = Math.max(defender.relWithPlayer ?? 65, 72);
if (isRebellionWar) {
defender.demilitarizedTurns = Math.max(defender.demilitarizedTurns || 0, 6);
defender.army = Math.min(defender.army || 30, 28);
}
state.trophies.vassalsCreated++;
state.stats.pop = clamp(state.stats.pop + 4);
state.stats.bud = clamp(state.stats.bud + 3);
summaryParts.push(isRebellionWar ? 'Ré-assujettissement (Vassal)' : 'État Vassal Tributaire');
captureMapSnapshot(true);
} else {
defender.rebelFromOverlord = null;
}
if (selected.has('liberate_vassals') && defenderVassals.length > 0) {
const freedNames = [];
defenderVassals.forEach(vn => {
vn.vassalOf = null;
vn.rebelFromOverlord = null;
vn.vassalPolicy = 'standard';
vn.independenceSupporters = [];
vn.allyWithPlayer = true;
vn.hostileToPlayer = false;
vn.relWithPlayer = Math.max(vn.relWithPlayer ?? 70, 82);
freedNames.push(vn.name);
spawnShockwave(vn.id, '#34D399', 95);
});
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
state.softPower = clamp((state.softPower || 40) + 10, 0, 100);
summaryParts.push(`Vassaux émancipés (${freedNames.slice(0, 3).join(', ')})`);
captureMapSnapshot(true);
}
if (selected.has('transfer_vassals') && defenderVassals.length > 0) {
const trNames = [];
defenderVassals.forEach(vn => {
if (typeof initVassalRelation === 'function') {
initVassalRelation(vn, state.playerId, { loyalty: 58, policy: 'standard' });
} else {
vn.vassalOf = state.playerId;
}
trNames.push(vn.name);
spawnShockwave(vn.id, '#38BDF8', 95);
});
state.trophies.vassalsCreated += defenderVassals.length;
summaryParts.push(`Suzeraineté transférée (${trNames.slice(0, 3).join(', ')})`);
captureMapSnapshot(true);
}
if (selected.has('reparations')) {
state.stats.bud = clamp(state.stats.bud + 12);
defender.economy = clamp(defender.economy - 15, 12, 95);
defender.budget = clamp((defender.budget ?? 45) - 14, 10, 95);
summaryParts.push('Réparations (+12 % Bud)');
}
if (selected.has('regime')) {
const prevId = defender.ideology;
defender.ideology = state.regime;
syncNationIdeologicalName(defender.id, defender.ideology);
defender.relWithPlayer = Math.max(defender.relWithPlayer ?? 60, 68);
if (prevId !== state.regime) {
summaryParts.push(`Régime aligné (${IDEOLOGY_INFO[state.regime].short})`);
if (typeof evaluateBlocIdeologicalExpulsion === 'function') {
evaluateBlocIdeologicalExpulsion(defender.id, state.regime, { silentOnSurvive: true });
}
} else {
summaryParts.push('Gouvernement pro-allié');
}
}
if (selected.has('liberate_annexed') && defenderAnnexed.length > 0) {
const libNames = [];
defenderAnnexed.forEach(aid => {
const an = state.nations[aid];
if (!an) return;
an.annexedBy = null;
an.vassalOf = null;
an.partition = null;
an.army = Math.max(an.army || 0, 35);
an.stability = Math.max(an.stability || 0, 58);
an.allyWithPlayer = true;
an.relWithPlayer = Math.max(an.relWithPlayer ?? 70, 82);
libNames.push(an.name);
spawnShockwave(aid, '#34D399', 95);
});
state.softPower = clamp((state.softPower || 40) + 8, 0, 100);
summaryParts.push(`Libération (${libNames.slice(0, 3).join(', ')})`);
captureMapSnapshot(true);
}
if (selected.has('demil')) {
defender.army = Math.min(defender.army, 25);
defender.demilitarizedTurns = 12;
summaryParts.push('Démilitarisation 12 mois');
}
SFX.diplomacy();
spawnShockwave(defender.id, '#fde047', 125);
const clausesStr = summaryParts.join(' · ');
if (warSnap) recordWarConclusion(warSnap, selected.has('vassal') ? 'vassal' : 'treaty', state.playerId, `Traité de paix : ${clausesStr}`);
addChronicle(`TRAITÉ DE PAIX (${oldName}) : ${clausesStr}.`, 'diplomacy');
setTicker(`TRAITÉ RATIFIÉ (${oldName}) : ${clausesStr} !`);
publishNewsArticle(
'TRAITÉ DE PAIX',
`Conférence de Paix : ${getPlayerDisplayName()} impose ses conditions à ${oldName}`,
`Les plénipotentiaires ont ratifié le traité comprenant : ${clausesStr}.`,
false
);
}
closeModal('modal-peace-conf');
syncPlayerCouncilSeats(false);
updateAllHUD();
if (_peaceConferenceQueue.length > 0 && !state.ended) {
const nextConf = _peaceConferenceQueue.shift();
if (nextConf && nextConf.defender && !isNationConquered(nextConf.defender)) {
setTimeout(() => openPeaceConferenceModal(nextConf.defender, nextConf.isPartition, nextConf.sharePct, nextConf.warSnap), 60);
}
}
};
acts.appendChild(ratifyBtn);
}
renderPeaceClauses();
openModal('modal-peace-conf');
}
function applyConquestOrPartition(defender, primaryAttacker, activeWarsSnapshot) {
const coWars = activeWarsSnapshot.filter(cw =>
cw.defender === defender.id &&
state.nations[cw.attacker] &&
!isNationConquered(state.nations[cw.attacker])
);
const uniqueAttIds = [];
coWars.sort((a, b) => b.progress - a.progress).forEach(cw => {
if (!uniqueAttIds.includes(cw.attacker)) uniqueAttIds.push(cw.attacker);
});
adjustDefconTension(4);
let openedModal = false;
const playerInvolved = primaryAttacker.id === state.playerId || uniqueAttIds.includes(state.playerId);
if (playerInvolved) {
SFX.victory();
if (uniqueAttIds.length >= 2) state.trophies.partitionsWon++;
const playerWarSnap = coWars.find(cw => cw.attacker === state.playerId) || coWars[0] || null;
openPeaceConferenceModal(defender, uniqueAttIds.length >= 2, 100, playerWarSnap);
coWars.forEach(cw => {
if (cw !== playerWarSnap) {
recordWarConclusion(cw, 'treaty', cw.attacker, `Co-belligérance victorieuse contre ${defender.name}`);
}
});
openedModal = true;
spawnShockwave(defender.id, '#fbbf24', 130);
} else {
const oldName = defender.name;
const primaryWarSnap = coWars.find(cw => cw.attacker === primaryAttacker.id) || coWars[0];
if (primaryWarSnap) {
recordWarConclusion(primaryWarSnap, 'annexation', primaryAttacker.id, `Annexion totale par ${primaryAttacker.name}`);
}
coWars.forEach(cw => {
if (cw !== primaryWarSnap) {
recordWarConclusion(cw, 'treaty', cw.attacker, `Chute de ${oldName} (absorbé par ${primaryAttacker.name})`);
}
});
absorbNationCompletely(defender, primaryAttacker.id);
primaryAttacker.economy = clamp(primaryAttacker.economy + 5);
primaryAttacker.army = clamp(primaryAttacker.army - 4);
const msg = `ANNEXION TOTALE : ${primaryAttacker.name} absorbe entièrement ${oldName}, qui disparaît de la carte !`;
setTicker(msg);
addChronicle(msg, 'war');
spawnShockwave(defender.id, '#f97316', 125);
}
return openedModal;
}
function resolveActiveWars() {
sanitizeActiveWars();
const snapshot = [...state.wars];
const nationFrontCounts = Object.create(null);
let playerFronts = 0;
for (let i = 0; i < snapshot.length; i++) {
const sw = snapshot[i];
if (!sw.isAIvsAI) playerFronts++;
nationFrontCounts[sw.attacker] = (nationFrontCounts[sw.attacker] || 0) + 1;
nationFrontCounts[sw.defender] = (nationFrontCounts[sw.defender] || 0) + 1;
}
const capitulatedDefenders = new Set();
let openedPeaceModal = false;
const hasOC = getContinentStatus('OC').active;
const hasME = getContinentStatus('ME').active;
let preAllyHelp = 0;
let preHasDefensePact = false;
const preVassalNeighborSet = new Set();
let supportAnimsSent = 0;
let supportBudGain = 0;
for (const nid in state.nations) {
const sn = state.nations[nid];
if (!sn || isNationConquered(sn)) continue;
if (sn.vassalOf === state.playerId) {
preAllyHelp += 9;
if (Array.isArray(sn.neighbors)) {
for (let ni = 0; ni < sn.neighbors.length; ni++) preVassalNeighborSet.add(sn.neighbors[ni]);
}
if (playerFronts > 0 && supportAnimsSent < 4) {
supportAnimsSent++;
pushMapAnimSafe({ type: 'arms', from: sn.id, to: state.playerId, icons: ['⚔️', '✈️'], ttl: 210, maxTtl: 210 });
}
if (playerFronts > 0 && sn.economy >= 50 && state.turn % 2 === 0 && supportBudGain < 8) {
supportBudGain += 2;
}
} else if (sn.defensePactWithPlayer) {
preAllyHelp += 11;
preHasDefensePact = true;
if (playerFronts > 0 && supportAnimsSent < 4 && Math.random() < 0.55) {
supportAnimsSent++;
pushMapAnimSafe({ type: 'arms', from: sn.id, to: state.playerId, icons: ['🛡️', '✈️'], ttl: 210, maxTtl: 210 });
}
} else if (sn.allyWithPlayer) {
preAllyHelp += 8;
if (playerFronts > 0 && supportAnimsSent < 4 && Math.random() < 0.45) {
supportAnimsSent++;
pushMapAnimSafe({ type: 'arms', from: sn.id, to: state.playerId, icons: ['⚔️', '✈️'], ttl: 210, maxTtl: 210 });
}
if (playerFronts > 0 && sn.economy >= 50 && state.turn % 2 === 0 && supportBudGain < 8) {
supportBudGain += 2;
}
}
}
if (supportBudGain > 0) state.stats.bud = clamp(state.stats.bud + supportBudGain);
let accBudDrain = 0;
let accPibDrain = 0;
let accArmWear = 0;
let accPopWear = 0;
let accPouvWear = 0;
const remaining = [];
for (const w of snapshot) {
if (capitulatedDefenders.has(w.defender)) continue;
const att = state.nations[w.attacker];
const def = state.nations[w.defender];
if (!att || !def || isNationConquered(att) || isNationConquered(def)) continue;
if (typeof w.supply !== 'number') w.supply = 88;
if (typeof w.enemySupply !== 'number') w.enemySupply = 86;
if (typeof w.interdictionTurns !== 'number') w.interdictionTurns = 0;
if (typeof w.enemyInterdictionTurns !== 'number') w.enemyInterdictionTurns = 0;
if (w.airliftCooldown > 0) w.airliftCooldown--;
if (w.interdictionTurns > 0) w.interdictionTurns--;
if (w.enemyInterdictionTurns > 0) w.enemyInterdictionTurns--;
w.turnsActive = (w.turnsActive || 0) + 1;
if (w.isAIvsAI) {
if (w.turnsActive >= 14 && w.progress > 16 && w.progress < 84) {
recordWarConclusion(w, 'truce', def.id, `Armistice d’épuisement entre ${formatCountryWithArticle(att.name, { capitalize: false })} et ${formatCountryWithArticle(def.name, { capitalize: false })}`);
addChronicle(`🤝 ARMISTICE : ${formatCountryWithArticle(att.name)} et ${formatCountryWithArticle(def.name, { capitalize: false })} signent un cessez-le-feu après ${w.turnsActive} mois de guerre d’usure.`, 'diplomacy');
continue;
}
const aiFronts = nationFrontCounts[att.id] || 1;
const aiWear = Math.round(1.6 * (att.warCostMult || 1) * (1 + Math.max(0, aiFronts - 1) * 0.55));
att.economy = clamp(att.economy - aiWear, 12, 96);
att.army = clamp(att.army - Math.max(1, Math.round(aiWear * 0.6)), 14, 98);
const aiLog = computeWarLogistics(att.id, def.id);
if ((att.straitBlockadedTurns || 0) > 0 || (att.budget ?? 50) < 18) {
w.supplyBlocked = true;
w.supply = clamp(w.supply - 22);
} else {
w.supplyBlocked = false;
const aiTargetSup = clamp(Math.round(aiLog.efficiency), 24, 96);
w.supply = w.supply < aiTargetSup ? clamp(w.supply + 7, 10, aiTargetSup) : clamp(w.supply - 2, 10, 96);
}
const defVassalSup = typeof computeVassalMilitarySupport === 'function' ? computeVassalMilitarySupport(def.id, att.id).powerBonus : 0;
const attVassalSup = typeof computeVassalMilitarySupport === 'function' ? computeVassalMilitarySupport(att.id, def.id).powerBonus : 0;
const defAllyHelp = def.aiAllies.filter(aid => state.nations[aid] && !isNationConquered(state.nations[aid])).length * 5 + Math.round(defVassalSup * 0.7);
const attAllyHelp = att.aiAllies.filter(aid => state.nations[aid] && !isNationConquered(state.nations[aid])).length * 4 + Math.round(attVassalSup * 0.7);
const defCivilPenalty = (def.civilWar && def.civilWar.active) ? 14 : 0;
const attIntel = getNationAIIntelligence(att.id);
const defIntel = getNationAIIntelligence(def.id);
const attEff = (att.army * attIntel.combatMult) + attAllyHelp + (att.ideology === 'fasciste' ? Math.round(att.army * 0.16 + 4) : 0);
const defEff = (def.army * Math.max(1.0, defIntel.combatMult)) + defAllyHelp - defCivilPenalty + 10;
const ratio = attEff / Math.max(18, defEff);
let step = (ratio - 0.92) * 14 + (Math.random() - 0.45) * 10;
if (w.supply < 25) {
step = Math.min(-2.5, step - 4.5);
att.army = clamp(att.army - 2, 12, 98);
} else if (w.supply < 50 && step > 0) {
step *= 0.65 * aiLog.multiplier * getTerritorialResistanceMultiplier(def.id);
} else if (step > 0) {
step *= aiLog.multiplier * (w.supply >= 70 ? 1.15 : 1.0) * getTerritorialResistanceMultiplier(def.id);
}
recordWarTurnCasualties(w, { deployMult: 0.9, posture: 'balanced', supplyLow: w.supply < 35 });
w.progress = Math.max(0, Math.min(100, w.progress + step));
if (w.progress >= 100) {
capitulatedDefenders.add(def.id);
if (applyConquestOrPartition(def, att, snapshot)) openedPeaceModal = true;
continue;
} else if (w.progress <= 0) {
if (w.warKind === 'independence' && att.rebelFromOverlord === def.id) {
// Overlord crushed AI vassal rebellion -> re-subjugate!
if (typeof initVassalRelation === 'function') initVassalRelation(att, def.id, { loyalty: 62, policy: 'standard' });
else att.vassalOf = def.id;
att.demilitarizedTurns = 6;
recordWarConclusion(w, 'vassal', def.id, `${formatCountryWithArticle(def.name)} mate la rébellion ${formatCountryWithArticle(att.name, { prep: 'de' })}`);
addChronicle(`⛓️ RÉBELLION MATÉE : ${formatCountryWithArticle(def.name)} rétablit sa suzeraineté sur ${formatCountryWithArticle(att.name, { capitalize: false })}.`, 'war');
continue;
}
recordWarConclusion(w, 'repelled', def.id, `${formatCountryWithArticle(def.name)} repousse l’invasion ${formatCountryWithArticle(att.name, { prep: 'de' })}`);
const msg = `PAIX BLANCHE : ${formatCountryWithArticle(def.name)} repousse l’invasion ${formatCountryWithArticle(att.name, { prep: 'de' })}.`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
continue;
}
remaining.push(w);
} else {
const warCtx = {
hasME,
preHasDefensePact,
playerFronts,
accBudDrain,
accPibDrain,
accArmWear,
accPopWear,
accPouvWear
};
const res = resolvePlayerWarTurnStrategic(w, warCtx);
accBudDrain = warCtx.accBudDrain;
accPibDrain = warCtx.accPibDrain;
accArmWear = warCtx.accArmWear;
accPopWear = warCtx.accPopWear;
accPouvWear = warCtx.accPouvWear;
const enemy = res.enemy;
if (res.status === 'skip' || !enemy) continue;
if (res.status === 'attacker_wins') {
const enemyAnnexedProvs = Object.keys(state.nations).filter(id => id !== enemy.id && state.nations[id] && state.nations[id].annexedBy === enemy.id);
if (enemyAnnexedProvs.length > 0) {
// Capture the closest annexed border territory of the enemy empire first, then push into their heartland!
const pDef = COUNTRIES_MAP[state.playerId];
let capId = enemyAnnexedProvs[0];
if (pDef && pDef.capXY) {
let bestDist = Infinity;
for (let ei = 0; ei < enemyAnnexedProvs.length; ei++) {
const candId = enemyAnnexedProvs[ei];
const cDef = COUNTRIES_MAP[candId];
if (!cDef || !cDef.capXY) continue;
const d = Math.hypot(shortestWrappedDeltaX(pDef.capXY[0], cDef.capXY[0]), cDef.capXY[1] - pDef.capXY[1]);
if (d < bestDist) { bestDist = d; capId = candId; }
}
}
const capNation = state.nations[capId];
if (capNation) {
capNation.annexedBy = state.playerId;
capNation.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(capId, state.playerId);
}
w.progress = 56;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = 56; sc.entrenchment = 28; sc.breached = false; });
}
SFX.good();
spawnShockwave(capId, '#38BDF8', 120);
const remEnemyTerr = enemyAnnexedProvs.length;
const capMsg = `PROVINCE ANNEXÉE CONQUISE : Vos forces s’emparent ${formatCountryWithArticle(capNation ? capNation.name : capId, { prep: 'de' })} sur l’empire ${formatCountryWithArticle(enemy.name, { prep: 'de' })} ! La campagne continue vers ${enemy.capital} (${formatPluralFr(remEnemyTerr, 'territoire restant', 'territoires restants')}).`;
addChronicle(capMsg, 'war');
setTicker(capMsg);
showToast(`Territoire conquis : ${capNation ? capNation.name : capId}`, `L’empire ${formatCountryWithArticle(enemy.name, { prep: 'de' })} recule — le front poursuit vers son cœur national !`, 'good', '⚔️', 5200);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
capitulatedDefenders.add(enemy.id);
if (applyConquestOrPartition(enemy, state.nations[state.playerId], snapshot)) openedPeaceModal = true;
continue;
} else if (res.status === 'attacker_invaded') {
const playerAnnexedProvinces = Object.keys(state.nations).filter(id => id !== state.playerId && state.nations[id] && state.nations[id].annexedBy === state.playerId);
if (playerAnnexedProvinces.length > 0) {
const enemyDef = COUNTRIES_MAP[enemy.id];
let lostId = playerAnnexedProvinces[0];
if (enemyDef && enemyDef.capXY) {
let bestDist = Infinity;
for (let pi = 0; pi < playerAnnexedProvinces.length; pi++) {
const candId = playerAnnexedProvinces[pi];
const cDef = COUNTRIES_MAP[candId];
if (!cDef || !cDef.capXY) continue;
const d = Math.hypot(shortestWrappedDeltaX(enemyDef.capXY[0], cDef.capXY[0]), cDef.capXY[1] - enemyDef.capXY[1]);
if (d < bestDist) { bestDist = d; lostId = candId; }
}
}
const lostNation = state.nations[lostId];
if (lostNation) {
lostNation.annexedBy = enemy.id;
lostNation.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(lostId, enemy.id);
}
w.progress = -52;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = -52; sc.entrenchment = 32; sc.pocketTurns = 0; });
}
enemy.army = clamp(enemy.army - 8, 12, 98);
state.stats.pop = clamp(state.stats.pop - 5);
SFX.bad();
spawnShockwave(lostId, '#ef4444', 120);
const remCount = playerAnnexedProvinces.length;
const lossMsg = `CONTRE-INVASION : ${formatCountryWithArticle(enemy.name)} retourne votre offensive et capture ${formatCountryWithArticle(lostNation ? lostNation.name : lostId, { capitalize: false })} ! Votre nation résiste encore (${formatPluralFr(remCount, 'territoire restant', 'territoires restants')}).`;
addChronicle(lossMsg, 'danger');
setTicker(lossMsg);
showToast(`Contre-invasion : ${lostNation ? lostNation.name : lostId} perdu !`, `${formatCountryWithArticle(enemy.name)} avance désormais vers votre cœur national !`, 'danger', '🚨', 5400);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
if (!state.lastStandUsed) {
state.lastStandUsed = true;
w.progress = -60;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = -60; sc.entrenchment = 45; sc.pocketTurns = 0; sc.playerEncircled = false; });
w.tactical.playerOrg = Math.max(58, w.tactical.playerOrg || 58);
}
enemy.army = clamp(enemy.army - 10, 12, 98);
state.stats.arm = clamp(state.stats.arm + 12);
state.stats.pop = clamp(state.stats.pop + 8);
if (typeof SFX.homelandAlert === 'function') SFX.homelandAlert(); else SFX.bad();
spawnShockwave(state.playerId, '#F59E0B', 145);
const lsMsg = `🔥 SURSAUT NATIONAL : La population et la garde nationale se lèvent devant ${state.nations[state.playerId].capital} ! L'avancée de ${formatCountryWithArticle(enemy.name, { capitalize: false })} est enrayée (+12 Armée, +8 Pop) — ultime chance de renverser la guerre !`;
addChronicle(lsMsg, 'danger');
setTicker(lsMsg);
showToast('🔥 Sursaut National — Dernier Carré !', `${state.nations[state.playerId].capital} résiste ! +12 Armée, +8 Pop — utilisez le QG pour contre-attaquer.`, 'warn', '🛡️', 6200);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
if (state.nations[state.playerId]) state.nations[state.playerId].annexedBy = enemy.id;
if (typeof markMapDirty === 'function') markMapDirty();
recordWarConclusion(w, 'annexation', enemy.id, `Contre-invasion fatale : ${enemy.name} conquiert ${state.nations[state.playerId].name}`);
endGame(false, `Contre-invasion fatale : votre offensive contre ${enemy.name} s’est effondrée et l’ennemi a envahi l’intégralité de votre territoire jusqu’à ${state.nations[state.playerId].capital}.`);
return openedPeaceModal;
} else if (res.status === 'defender_counter_wins') {
const enemyAnnexedProvs = Object.keys(state.nations).filter(id => id !== enemy.id && state.nations[id] && state.nations[id].annexedBy === enemy.id);
if (enemyAnnexedProvs.length > 0) {
const pDef = COUNTRIES_MAP[state.playerId];
let capId = enemyAnnexedProvs[0];
if (pDef && pDef.capXY) {
let bestDist = Infinity;
for (let ei = 0; ei < enemyAnnexedProvs.length; ei++) {
const candId = enemyAnnexedProvs[ei];
const cDef = COUNTRIES_MAP[candId];
if (!cDef || !cDef.capXY) continue;
const d = Math.hypot(shortestWrappedDeltaX(pDef.capXY[0], cDef.capXY[0]), cDef.capXY[1] - pDef.capXY[1]);
if (d < bestDist) { bestDist = d; capId = candId; }
}
}
const capNation = state.nations[capId];
if (capNation) {
capNation.annexedBy = state.playerId;
capNation.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(capId, state.playerId);
}
w.progress = -56;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = -56; sc.entrenchment = 28; sc.breached = false; sc.pocketTurns = 0; });
}
SFX.good();
spawnShockwave(capId, '#38BDF8', 120);
const capMsg = `CONTRE-OFFENSIVE VICTORIEUSE : Vos troupes libèrent et capturent ${capNation ? capNation.name : capId} sur l’empire de ${enemy.name} !`;
addChronicle(capMsg, 'war');
setTicker(capMsg);
showToast(`Contre-invasion : ${capNation ? capNation.name : capId} conquis !`, `Vos forces poussent vers la capitale de ${enemy.name} !`, 'good', '⚔️', 5200);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
capitulatedDefenders.add(enemy.id);
if (applyConquestOrPartition(enemy, state.nations[state.playerId], snapshot)) openedPeaceModal = true;
continue;
} else if (res.status === 'attacker_repelled') {
if ((enemy.army || 0) >= 38 && typeof canLaunchLandInvasion === 'function' && canLaunchLandInvasion(enemy.id, state.playerId).allowed) {
w.attacker = enemy.id;
w.defender = state.playerId;
w.progress = 20;
w.tactical = null;
if (typeof ensureWarTacticalState === 'function') ensureWarTacticalState(w);
state.stats.pop = clamp(state.stats.pop - 5);
SFX.bad();
spawnShockwave(state.playerId, '#ef4444', 115);
const cMsg = `CONTRE-INVASION ENNEMIE : Notre offensive s’effondre et ${formatCountryWithArticle(enemy.name, { capitalize: false })} passe à l’attaque sur nos frontières !`;
setTicker(cMsg);
addChronicle(cMsg, 'danger');
showToast(`Contre-invasion : ${enemy.name}`, `Votre offensive a été refoulée jusqu’à la frontière — passez en défense !`, 'danger', '🚨', 5400);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
recordWarConclusion(w, 'repelled', enemy.id, `Offensive repoussée par ${formatCountryWithArticle(enemy.name, { capitalize: false })}`);
const milDoc = state.military?.doctrine;
let popLoss = milDoc === 'tech_air' ? 2 : 6;
if (w.posture === 'attrition') popLoss = Math.max(1, Math.round(popLoss * 0.5));
state.stats.pop = clamp(state.stats.pop - popLoss);
SFX.bad();
const msg = `REVERS MILITAIRE : Notre offensive contre ${formatCountryWithArticle(enemy.name, { capitalize: false })} est repoussée.`;
setTicker(msg);
addChronicle(msg, 'war');
continue;
} else if (res.status === 'defender_breached') {
const playerAnnexedProvinces = Object.keys(state.nations).filter(id => id !== state.playerId && state.nations[id] && state.nations[id].annexedBy === state.playerId);
if (playerAnnexedProvinces.length > 0) {
const enemyDef = COUNTRIES_MAP[enemy.id];
let lostId = playerAnnexedProvinces[0];
if (enemyDef && enemyDef.capXY) {
let bestDist = Infinity;
for (let pi = 0; pi < playerAnnexedProvinces.length; pi++) {
const candId = playerAnnexedProvinces[pi];
const cDef = COUNTRIES_MAP[candId];
if (!cDef || !cDef.capXY) continue;
const d = Math.hypot(shortestWrappedDeltaX(enemyDef.capXY[0], cDef.capXY[0]), cDef.capXY[1] - enemyDef.capXY[1]);
if (d < bestDist) { bestDist = d; lostId = candId; }
}
}
const lostNation = state.nations[lostId];
if (lostNation) {
lostNation.annexedBy = enemy.id;
lostNation.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(lostId, enemy.id);
}
w.progress = 52;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = 52; sc.entrenchment = 35; });
}
enemy.army = clamp(enemy.army - 8, 12, 98);
state.stats.pop = clamp(state.stats.pop - 4);
SFX.bad();
spawnShockwave(lostId, '#ef4444', 120);
const remCount = playerAnnexedProvinces.length;
const lossMsg = `TERRITOIRE CAPTURÉ : ${formatCountryWithArticle(enemy.name)} s’empare ${formatCountryWithArticle(lostNation ? lostNation.name : lostId, { prep: 'de' })} ! Votre nation tient encore (${formatPluralFr(remCount, 'territoire restant', 'territoires restants')}).`;
addChronicle(lossMsg, 'danger');
setTicker(lossMsg);
showToast(`Territoire perdu : ${lostNation ? lostNation.name : lostId}`, `${formatCountryWithArticle(enemy.name)} progresse mais votre cœur national résiste encore !`, 'danger', '⚔️', 5200);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
if (!state.lastStandUsed) {
state.lastStandUsed = true;
w.progress = 60;
if (w.tactical && Array.isArray(w.tactical.sectors)) {
w.tactical.sectors.forEach(sc => { sc.control = 60; sc.entrenchment = 45; sc.pocketTurns = 0; sc.playerEncircled = false; });
w.tactical.playerOrg = Math.max(58, w.tactical.playerOrg || 58);
}
enemy.army = clamp(enemy.army - 10, 12, 98);
state.stats.arm = clamp(state.stats.arm + 12);
state.stats.pop = clamp(state.stats.pop + 8);
if (typeof SFX.homelandAlert === 'function') SFX.homelandAlert(); else SFX.bad();
spawnShockwave(state.playerId, '#F59E0B', 145);
const lsMsg = `🔥 SURSAUT NATIONAL : La défense de ${state.nations[state.playerId].capital} galvanise toute la nation ! L'assaut ${formatCountryWithArticle(enemy.name, { prep: 'de' })} est brisé aux portes de la capitale (+12 Armée, +8 Pop) — ultime chance de survie !`;
addChronicle(lsMsg, 'danger');
setTicker(lsMsg);
showToast('🔥 Sursaut National — Dernier Carré !', `${state.nations[state.playerId].capital} tient bon ! +12 Armée, +8 Pop — organisez la contre-offensive.`, 'warn', '🛡️', 6200);
if (typeof markMapDirty === 'function') markMapDirty();
remaining.push(w);
continue;
}
if (state.nations[state.playerId]) state.nations[state.playerId].annexedBy = enemy.id;
if (typeof markMapDirty === 'function') markMapDirty();
recordWarConclusion(w, 'annexation', enemy.id, `Capture totale ${formatCountryWithArticle(state.nations[state.playerId].name, { prep: 'de' })} par ${formatCountryWithArticle(enemy.name, { capitalize: false })}`);
endGame(false, `Capture totale : l’intégralité de votre territoire et votre capitale ${state.nations[state.playerId].capital} ont été conquis et annexés par ${formatCountryWithArticle(enemy.name, { capitalize: false })}.`);
return openedPeaceModal;
} else if (res.status === 'defender_wins') {
if (w.warKind === 'independence' && enemy.rebelFromOverlord === state.playerId) {
if (typeof initVassalRelation === 'function') initVassalRelation(enemy, state.playerId, { loyalty: 66, policy: 'standard' });
else enemy.vassalOf = state.playerId;
enemy.demilitarizedTurns = 6;
enemy.army = Math.min(enemy.army || 30, 26);
recordWarConclusion(w, 'vassal', state.playerId, `Rébellion ${formatCountryWithArticle(enemy.name, { prep: 'de' })} écrasée — suzeraineté rétablie`);
state.stats.pop = clamp(state.stats.pop + 5);
state.stats.bud = clamp(state.stats.bud + 3);
SFX.victory();
spawnShockwave(enemy.id, '#38bdf8', 115);
const msg = `⛓️ RÉBELLION MATÉE : ${formatCountryWithArticle(enemy.name)} dépose les armes et retourne sous votre suzeraineté (Loyauté 66 %) !`;
setTicker(msg);
addChronicle(msg, 'good');
if (typeof markMapDirty === 'function') markMapDirty();
continue;
}
recordWarConclusion(w, 'victory_def', state.playerId, `Invasion ${formatCountryWithArticle(enemy.name, { prep: 'de' })} brisée aux frontières`);
state.stats.pop = clamp(state.stats.pop + 6);
state.stats.bud = clamp(state.stats.bud + 4);
enemy.army = clamp(enemy.army - 12);
SFX.good();
spawnShockwave(state.playerId, '#10b981', 115);
const msg = `VICTOIRE DÉFENSIVE : L’invasion ${formatCountryWithArticle(enemy.name, { prep: 'de' })} est brisée aux frontières !`;
setTicker(msg);
addChronicle(msg, 'war');
continue;
}
remaining.push(w);
}
}
state.wars = remaining.filter(w => !capitulatedDefenders.has(w.defender) && !capitulatedDefenders.has(w.attacker));
if (typeof sanitizeActiveWars === 'function') sanitizeActiveWars();
if (state.selectedWarId && !state.wars.some(w => w.id === state.selectedWarId)) {
state.selectedWarId = null;
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
}
return openedPeaceModal;
}
const QUICK_WAR_POSTURES = [
{ id: 'blitz', label: '⚡ Offensive', tip: '+30 % percée · coût/usure +45 %' },
{ id: 'balanced', label: '⚖️ Avance prudente', tip: 'Équilibré · pertes contenues' },
{ id: 'attrition', label: '🛡️ Défense retranchée', tip: '-30 % avancée ennemie · -50 % usure' },
{ id: 'strikes', label: '🎯 Frappe logistique', tip: '-20 à -30 % ravitaillement ennemi/tour' }
];
let _warQuickAnchor = { x: 0, y: 0, hasPos: false };
function setWarPosture(warId, postureId) {
const w = state.wars.find(x => x.id === warId);
if (!w) return;
w.posture = postureId;
if (typeof ensureWarTacticalState === 'function') {
const tac = ensureWarTacticalState(w);
if (postureId === 'blitz') {
tac.sectors[0].playerOrder = 'assault';
tac.sectors[1].playerOrder = 'assault';
tac.sectors[2].playerOrder = 'exploit';
} else if (postureId === 'attrition') {
tac.sectors[0].playerOrder = 'hold';
tac.sectors[1].playerOrder = 'hold';
tac.sectors[2].playerOrder = 'hold';
} else if (postureId === 'strikes') {
tac.sectors[0].playerOrder = 'pin';
tac.sectors[1].playerOrder = 'pin';
tac.sectors[2].playerOrder = 'exploit';
} else {
tac.sectors[0].playerOrder = 'exploit';
tac.sectors[1].playerOrder = 'pin';
tac.sectors[2].playerOrder = 'exploit';
}
}
SFX.click();
const enemyId = w.attacker === state.playerId ? w.defender : w.attacker;
const enemy = state.nations[enemyId];
const meta = QUICK_WAR_POSTURES.find(p => p.id === postureId);
if (postureId === 'strikes') {
pushMapAnimSafe({ type: 'interdiction', warId: w.id, from: state.playerId, to: enemyId, ttl: 190, maxTtl: 190 });
}
setTicker(`ORDRE TACTIQUE (${enemy ? enemy.name : 'Front'}) : ${meta ? meta.label : postureId} appliquée aux 3 secteurs.`);
markMapDirty();
renderCrisesSlot();
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
refreshWarQuickMenu();
if (typeof renderWarRoomModal === 'function' && document.getElementById('modal-war-room')?.classList.contains('open')) {
renderWarRoomModal();
}
}
function triggerWarAirlift(warId) {
const w = state.wars.find(x => x.id === warId);
if (!w || (w.airliftCooldown || 0) > 0 || state.stats.bud < 4) return;
const enemyId = w.attacker === state.playerId ? w.defender : w.attacker;
const enemy = state.nations[enemyId];
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 4);
w.supply = clamp((w.supply ?? 60) + 35);
w.supplyBlocked = false;
w.airliftCooldown = 1;
pushMapAnimSafe({ type: 'arms', from: state.playerId, to: enemyId, icons: ['✈️', '📦'], ttl: 240, maxTtl: 240 });
spawnShockwave(enemyId, '#32ADE6', 85);
const msg = `PONT AÉRIEN : +35 % de ravitaillement parachuté sur le front de ${enemy ? enemy.name : 'guerre'} (${Math.round(w.supply)} %) !`;
setTicker(msg);
addChronicle(msg, 'policy');
publishNewsArticle(
'LOGISTIQUE DE GUERRE',
`Pont aérien massif déployé vers le front de ${enemy ? enemy.name : 'combat'}`,
`L’aviation stratégique de ${state.nations[state.playerId].name} a établi un pont aérien d’urgence, portant le ravitaillement des troupes à ${Math.round(w.supply)} % pour relancer les opérations.`,
false
);
markMapDirty();
updateAllHUD();
refreshWarQuickMenu();
}
function closeWarQuickMenu() {
const el = document.getElementById('war-cmd-popover');
if (el) {
el.classList.remove('open');
el.innerHTML = '';
}
document.body.classList.remove('mob-war-cmd-open');
if (state.selectedWarId) {
state.selectedWarId = null;
markMapDirty();
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
}
}
function positionWarQuickMenu(el, clientX, clientY) {
if (!el) return;
if (window.innerWidth <= 850) {
el.style.left = '';
el.style.top = '';
return;
}
const frame = document.getElementById('map-frame') || document.querySelector('.map-frame');
if (!frame) return;
const fr = frame.getBoundingClientRect();
const popW = Math.min(312, fr.width - 24);
const popH = Math.min(320, el.offsetHeight || 270);
let left = clientX - fr.left + 16;
let top = clientY - fr.top - popH * 0.45;
if (left + popW > fr.width - 12) left = clientX - fr.left - popW - 16;
left = Math.max(12, Math.min(fr.width - popW - 12, left));
top = Math.max(54, Math.min(fr.height - popH - 14, top));
el.style.left = `${Math.round(left)}px`;
el.style.top = `${Math.round(top)}px`;
}
function refreshWarQuickMenu() {
const el = document.getElementById('war-cmd-popover');
if (!el || !el.classList.contains('open')) return;
if (!state.started || state.ended || !state.selectedWarId) {
closeWarQuickMenu();
return;
}
const w = state.wars.find(x => x.id === state.selectedWarId && !x.isAIvsAI);
if (!w) {
closeWarQuickMenu();
return;
}
const isAtt = w.attacker === state.playerId;
const enemyId = isAtt ? w.defender : w.attacker;
const enemy = state.nations[enemyId];
if (!enemy || isNationConquered(enemy)) {
closeWarQuickMenu();
return;
}
const tac = typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(w) : null;
const sup = Math.round(typeof w.supply === 'number' ? w.supply : 88);
const eSup = Math.round(typeof w.enemySupply === 'number' ? w.enemySupply : 86);
const supCol = sup >= 70 ? '#30D158' : sup >= 35 ? '#FF9F0A' : '#FF453A';
const airSup = tac ? Math.round(tac.airSuperiority || 50) : 50;
const pOrg = tac ? Math.round(tac.playerOrg || 85) : 85;
const pcNow = tac ? Math.round(tac.commandPoints || 0) : 0;
const curP = w.posture || 'balanced';
const ratio = typeof w.forceRatio === 'number'
? w.forceRatio
: Math.max(0.15, Math.min(0.85, (state.stats.arm || 50) / Math.max(1, (state.stats.arm || 50) + (enemy.army || 50))));
const playerPct = Math.round(ratio * 100);
const secMiniHtml = tac ? `<div class="wcp-sectors-mini">${tac.sectors.map(sc => `
<div class="wcp-sec-mini ${sc.encircled ? 'encircled' : ''}">
<div class="wcp-sec-mini-top"><span>${sc.code} · ${(SECTOR_ORDERS[sc.playerOrder]?.icon || '🛡️')}</span><strong class="tabular">${(() => { const pS = Math.round(isAtt ? sc.control : -sc.control); return pS > 0 ? `+${pS} %` : `${pS} %`; })()}</strong></div>
<div class="wcp-sup-track"><div class="wcp-sup-fill" style="width:${Math.min(100, Math.abs(Math.round(sc.control)))}%;background:${(isAtt ? sc.control >= 0 : sc.control <= 0) ? '#38BDF8' : '#FB7185'}"></div></div>
</div>`).join('')}</div>` : '';
el.innerHTML = `
<div class="wcp-head">
<div class="wcp-title-wrap">
<span class="wcp-role ${isAtt ? 'att' : 'def'}">${isAtt ? 'OFFENSIVE' : 'DÉFENSE'}</span>
<strong class="wcp-title">${escapeHTML(enemy.name)}</strong>
</div>
<button type="button" class="wcp-close" id="wcp-close-btn" aria-label="Fermer le menu du front">✕</button>
</div>
<div class="wcp-metrics">
<div class="wcp-metric-row">
<span>${(isAtt && tac && tac.homelandInvadedPct > 0) ? `🚨 Sol envahi (${tac.homelandInvadedPct} %)` : tac && tac.encirclementActive ? '🔥 Encerclement auto actif' : 'Ligne de front'}</span>
<strong class="tabular" style="color:${(isAtt ? (w.progress || 0) >= 0 : (w.progress || 0) <= 0) ? '#38BDF8' : '#FB7185'}">${(() => { const pS = Math.round(isAtt ? (w.progress || 0) : -(w.progress || 0)); return pS > 0 ? `+${pS} %` : `${pS} %`; })()}</strong>
</div>
<div class="wcp-ratio-bar" title="Rapport de forces : Vous ${playerPct} % vs ${escapeHTML(enemy.name)} ${100 - playerPct} %">
<div class="wcp-ratio-fill player" style="width:${playerPct}%"></div>
<div class="wcp-ratio-fill enemy" style="width:${100 - playerPct}%"></div>
</div>
${secMiniHtml}
<div class="wcp-tac-strip tabular">
<span>✈️ Air ${airSup} %</span>
<span>·</span>
<span style="color:${supCol}">📦 Ravit. ${sup} %</span>
<span>·</span>
<span>🪖 Org ${pOrg} %</span>
<span>·</span>
<span style="color:#FBBF24">🎖️ ${pcNow} PC</span>
</div>
</div>
<div class="wcp-postures">
${QUICK_WAR_POSTURES.map(pm => `<button type="button" class="wcp-posture-btn ${curP === pm.id ? 'active' : ''}" data-wcp-posture="${pm.id}" title="${escapeHTML(pm.tip)}">${pm.label}</button>`).join('')}
</div>
<div class="wcp-actions">
<button type="button" class="btn-map-act wcp-hq-primary" id="wcp-warroom-btn">🎖️ Salle d’Opérations (QG)</button>
<button type="button" class="btn-map-act" id="wcp-peace-btn">Paix</button>
</div>
`;
const closeBtn = el.querySelector('#wcp-close-btn');
if (closeBtn) closeBtn.onclick = () => { SFX.click(); closeWarQuickMenu(); };
el.querySelectorAll('[data-wcp-posture]').forEach(btn => {
btn.onclick = () => setWarPosture(w.id, btn.dataset.wcpPosture);
});
const wrBtn = el.querySelector('#wcp-warroom-btn');
if (wrBtn) wrBtn.onclick = () => { SFX.click(); openWarRoomModal(w.id, false); };
const peaceBtn = el.querySelector('#wcp-peace-btn');
if (peaceBtn) peaceBtn.onclick = () => openPeaceNegotiationModal(enemyId);
if (_warQuickAnchor.hasPos) {
positionWarQuickMenu(el, _warQuickAnchor.x, _warQuickAnchor.y);
}
}
function openWarQuickMenu(warId, clientX, clientY) {
const w = state.wars.find(x => x.id === warId && !x.isAIvsAI);
if (!w) return;
const el = document.getElementById('war-cmd-popover');
if (!el) return;
if (window.innerWidth <= 850) {
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (typeof closeMobileMoreSheet === 'function') closeMobileMoreSheet();
if (typeof closeStatPopover === 'function' && state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (typeof setBottomSheetCollapsed === 'function') setBottomSheetCollapsed(true);
if (typeof clearMapSelection === 'function') clearMapSelection(true);
document.body.classList.add('mob-war-cmd-open');
}
state.selectedWarId = w.id;
_warQuickAnchor = {
x: typeof clientX === 'number' ? clientX : window.innerWidth * 0.5,
y: typeof clientY === 'number' ? clientY : window.innerHeight * 0.45,
hasPos: typeof clientX === 'number'
};
el.classList.add('open');
refreshWarQuickMenu();
if (_warQuickAnchor.hasPos) {
positionWarQuickMenu(el, _warQuickAnchor.x, _warQuickAnchor.y);
}
markMapDirty();
renderCrisesSlot();
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
}
var _lastCrisesSlotSig = '';
function renderCrisesSlot(forceRebuild) {
const slot = document.getElementById('crisis-slot');
if (!slot) return;
const cw = typeof ensureCivilWarState === 'function' ? ensureCivilWarState() : state.civilWar;
const rv = typeof ensureRevolutionState === 'function' ? ensureRevolutionState() : state.revolution;
const chSig = state.activeChallenge ? `${state.activeChallenge.id}:${state.turn}:${state.stats.pop}:${state.stats.pib}` : '';
const autoSig = state.autonomyMetropole ? `${state.autonomyMetropole}:${state.stats.bud >= 10 ? 1 : 0}` : '';
const cwSig = cw && cw.active ? `1|${cw.progress}|${cw.turnsLeft}|${cw.armyLoyalty}|${cw.actionUsedTurn}|${cw.foreignBacker || ''}|${cw.alliedAid ? 1 : 0}|${cw.casualties || 0}|${state.stats.arm >= 25 ? 1 : 0}|${state.stats.bud >= 4 ? 1 : 0}|${state.turn}` : '0';
const rvSig = rv && rv.active ? `1|${Math.round(rv.unrest || 0)}|${rv.stage}|${Math.round(rv.armyLoyalty || 60)}|${rv.actionUsedTurn}|${rv.repressCount || 0}|${state.stats.bud >= 5 ? 1 : 0}|${state.stats.arm >= 35 ? 1 : 0}|${state.turn}` : '0';
const enSig = state.energyCrisis && state.energyCrisis.active ? `1|${state.energyCrisis.turnsLeft}|${state.energyCrisis.source || ''}` : '0';
const wcSig = (state.worldCrises || []).map(w => `${w.id}:${w.turnsLeft}:${w.responded ? 1 : 0}`).join(',');
const dpSig = state.pendingDiploOffer ? `${state.pendingDiploOffer.fromId}:${state.pendingDiploOffer.type}:${state.stats.bud >= 5 ? 1 : 0}` : '';
const nextSig = `${state.started ? 1 : 0}|${state.ended ? 1 : 0}|${state.regime}|${chSig}|${autoSig}|${cwSig}|${rvSig}|${enSig}|${wcSig}|${dpSig}`;
if (!forceRebuild && nextSig === _lastCrisesSlotSig) return;
_lastCrisesSlotSig = nextSig;
slot.innerHTML = '';
if (state.started && !state.ended && state.activeChallenge) {
const chDef = CHALLENGES_DEF.find(c => c.id === state.activeChallenge.id);
if (chDef) {
const cb = document.createElement('div');
cb.className = 'crisis-banner chal-live-banner';
cb.innerHTML = `<div class="crisis-head"><span>${chDef.icon} Défi actif : ${escapeHTML(chDef.name)}</span><span class="tabular" style="color:#FDE047;font-size:11.5px">${escapeHTML(chDef.progressText())}</span></div><div style="font-size:12px;color:#e2e8f0">${escapeHTML(chDef.goalText)}</div>`;
slot.appendChild(cb);
}
}
if (state.started && !state.ended && state.autonomyMetropole) {
const metro = state.nations[state.autonomyMetropole];
const pDef = getCountryDef(state.playerId);
if (metro && !isNationConquered(metro) && pDef) {
const abox = document.createElement('div');
abox.className = 'crisis-banner autonomy-banner';
abox.innerHTML = `
<div class="crisis-head">
<span>🗽 STATUT D’AUTONOMIE RENFORCÉE — Tutelle : ${metro.name}</span>
<span style="font-size:11px;color:#64D2FF">Territoire Autonome</span>
</div>
<p style="font-size:12px;color:#cbd5e1">${pDef.name} dispose d’un statut autonome rattaché à ${metro.name}. Vous pouvez négocier votre pleine souveraineté ou déclencher une guerre d’indépendance.</p>
<div class="crisis-actions">
<button class="btn-map-act" id="btn-indep-negotiate" ${state.stats.bud < 10 ? 'disabled' : ''}>🗽 Proclamer l’Indépendance (Négociée · -10 % Bud)</button>
<button class="btn-map-act war" id="btn-indep-war">⚔️ Guerre d’Indépendance</button>
</div>
            `;
slot.appendChild(abox);
const btnNeg = document.getElementById('btn-indep-negotiate');
const btnWar = document.getElementById('btn-indep-war');
if (btnNeg) btnNeg.onclick = () => proclaimTerritoryIndependence('negotiate');
if (btnWar) btnWar.onclick = () => proclaimTerritoryIndependence('war');
}
}
if (cw && cw.active) {
const rebelLabel = (IDEOLOGY_INFO[cw.rebelIdeology] && IDEOLOGY_INFO[cw.rebelIdeology].short) || 'Insurgés';
const trigLabel = GAUGE_LABELS_FR[cw.triggerGauge] || 'Stabilité';
const factionName = cw.factionName || `Front ${rebelLabel}`;
const cwLocked = cw.actionUsedTurn === state.turn;
const backerNation = cw.foreignBacker ? state.nations[cw.foreignBacker] : null;
const hasActiveAlly = Object.values(state.nations).some(n => n && n.id !== state.playerId && n.allyWithPlayer && !isNationConquered(n));
const curCwLoyalty = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : clamp(Math.round(cw.armyLoyalty ?? 70), 15, 95);
const loyaltyCol = curCwLoyalty >= 65 ? '#34d399' : curCwLoyalty >= 45 ? '#fbbf24' : '#f87171';
const casLabel = (cw.casualties || 0).toLocaleString('fr-FR');
const box = document.createElement('div');
box.className = 'crisis-banner civil-banner';
box.innerHTML = `
<div class="crisis-head">
<span>⚔️ GUERRE CIVILE — ${escapeHTML(factionName)} (${escapeHTML(rebelLabel)})</span>
<span class="tabular">${cw.turnsLeft} mois · Contrôle rebelle ${Math.round(cw.progress)} %</span>
</div>
<div class="gauge-track" style="height:6px;margin:2px 0 6px">
<div class="gauge-fill" style="width:${Math.round(cw.progress)}%;background:linear-gradient(90deg,#f97316,#ef4444)"></div>
</div>
<div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11.5px;color:#fecaca;margin-bottom:5px">
<span>🪖 Loyauté armée : <strong style="color:${loyaltyCol}">${Math.round(curCwLoyalty)} %</strong></span>
<span>🩸 Pertes : <strong>${casLabel}</strong></span>
<span>📌 Cause : <strong>${escapeHTML(trigLabel)}</strong></span>
${backerNation ? `<span style="color:#fbbf24">🕵️ Ingérence : <strong>${escapeHTML(backerNation.name)}</strong> (+5 %/tour)</span>` : ''}
${cw.alliedAid ? `<span style="color:#34d399">✈️ Soutien allié actif (-5 %/tour)</span>` : ''}
</div>
<p style="font-size:11.5px;color:#fca5a5;margin:0 0 6px">${cwLocked ? '✅ Décision tactique exécutée pour ce tour — passez au tour suivant pour réagir à l’évolution du front.' : '1 décision tactique par tour. Ramenez le contrôle rebelle à 0 % (ou < 20 % avec stabilité rétablie) pour vaincre.'}</p>
<div class="crisis-actions">
<button class="btn-map-act war" id="btn-cw-military" ${cwLocked || state.stats.arm < 25 ? 'disabled' : ''}>⚔️ Assaut Loyaliste (-8 % Arm · -5 % Bud)</button>
<button class="btn-map-act" id="btn-cw-reform" ${cwLocked || state.stats.bud < 4 ? 'disabled' : ''}>🛠️ Plan d’Urgence (-6 % Bud · +16 % ${escapeHTML(trigLabel)})</button>
<button class="btn-map-act" id="btn-cw-truce" ${cwLocked ? 'disabled' : ''}>🤝 Amnistie & Pourparlers (+12 % Pop · +8 % Loyauté)</button>
${backerNation ? `<button class="btn-map-act" id="btn-cw-counter" ${cwLocked || state.stats.bud < 4 ? 'disabled' : ''}>🕵️ Couper l’aide de ${escapeHTML(backerNation.name)} (-4 % Bud)</button>` : (hasActiveAlly && !cw.alliedAid ? `<button class="btn-map-act" id="btn-cw-ally" ${cwLocked || state.stats.bud < 4 ? 'disabled' : ''}>✈️ Soutien Logistique Allié (-4 % Bud)</button>` : '')}
</div>
          `;
slot.appendChild(box);
const checkImmediateCwVictory = () => {
if (cw.progress <= 0) {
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
addChronicle(`Les forces loyalistes écrasent les derniers bastions du ${factionName}.`, 'good');
setTicker('ORDRE RÉTABLI : La rébellion intérieure est vaincue.');
}
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
_lastCrisesSlotSig = '';
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
};
const btnMil = document.getElementById('btn-cw-military');
if (btnMil) btnMil.onclick = () => {
if (cw.actionUsedTurn === state.turn || state.stats.arm < 25) return;
cw.actionUsedTurn = state.turn;
SFX.war();
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : cw.armyLoyalty;
const effDrop = loyNow >= 65 ? 28 : loyNow >= 45 ? 22 : 16;
const assaultCas = Math.round(1400 + Math.random() * 1400);
cw.casualties = (cw.casualties || 0) + assaultCas;
if (!state.militaryStats || typeof state.militaryStats !== 'object') state.militaryStats = { civilWarCasualties: 0 };
state.militaryStats.civilWarCasualties = (state.militaryStats.civilWarCasualties || 0) + assaultCas;
if (typeof ensureNationMilStats === 'function') {
const pMs = ensureNationMilStats(state.playerId);
if (pMs) pMs.civilWarCasualties = (pMs.civilWarCasualties || 0) + assaultCas;
}
cw.progress = Math.max(0, Math.round(cw.progress - effDrop));
state.stats.arm = clamp(state.stats.arm - 8);
state.stats.bud = clamp(state.stats.bud - 5);
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow - 3);
else cw.armyLoyalty = clamp(cw.armyLoyalty - 3, 15, 95);
if (state.stats[cw.triggerGauge] <= 0) state.stats[cw.triggerGauge] = 10;
spawnShockwave(state.playerId, '#f97316', 100);
if (cw.progress > 0) {
addChronicle(`Contre-offensive loyaliste : le contrôle rebelle recule de -${effDrop} % (à ${cw.progress} %).`, 'war');
setTicker(`GUERRE CIVILE : Percée loyaliste ! Contrôle rebelle ramené à ${cw.progress} %.`);
}
checkImmediateCwVictory();
};
const btnRef = document.getElementById('btn-cw-reform');
if (btnRef) btnRef.onclick = () => {
if (cw.actionUsedTurn === state.turn || state.stats.bud < 4) return;
cw.actionUsedTurn = state.turn;
SFX.trade();
cw.progress = Math.max(0, Math.round(cw.progress - 14));
const tKey = cw.triggerGauge || 'pib';
state.stats[tKey] = clamp(state.stats[tKey] + 16);
if (tKey !== 'bud') state.stats.bud = clamp(state.stats.bud - 6);
if (tKey !== 'pop') state.stats.pop = clamp(state.stats.pop + 5);
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : cw.armyLoyalty;
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow + 3);
else cw.armyLoyalty = clamp(cw.armyLoyalty + 3, 15, 95);
spawnShockwave(state.playerId, '#38bdf8', 95);
addChronicle(`Plan d’urgence déployé pour restaurer ${GAUGE_LABELS_FR[tKey]} durant la guerre civile.`, 'policy');
setTicker(`REDRESSEMENT : ${GAUGE_LABELS_FR[tKey]} remonte à ${Math.round(state.stats[tKey])} %.`);
checkImmediateCwVictory();
};
const btnTruce = document.getElementById('btn-cw-truce');
if (btnTruce) btnTruce.onclick = () => {
if (cw.actionUsedTurn === state.turn) return;
cw.actionUsedTurn = state.turn;
SFX.diplomacy();
cw.progress = Math.max(0, Math.round(cw.progress - 18));
state.stats.pop = clamp(state.stats.pop + 12);
state.stats.pouv = clamp(state.stats.pouv + 8);
state.stats.arm = clamp(state.stats.arm - 4);
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : cw.armyLoyalty;
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow + 8);
else cw.armyLoyalty = clamp(cw.armyLoyalty + 8, 15, 95);
if (cw.triggerGauge && state.stats[cw.triggerGauge] < 18) state.stats[cw.triggerGauge] = clamp(state.stats[cw.triggerGauge] + 10);
addChronicle('Amnistie partielle et pourparlers nationaux pour rallier les modérés.', 'diplomacy');
setTicker(`APAISEMENT : Des concessions politiques réduisent le front rebelle à ${cw.progress} %.`);
checkImmediateCwVictory();
};
const btnCounter = document.getElementById('btn-cw-counter');
if (btnCounter && backerNation) btnCounter.onclick = () => {
if (cw.actionUsedTurn === state.turn || state.stats.bud < 4) return;
cw.actionUsedTurn = state.turn;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
cw.foreignBacker = null;
cw.progress = Math.max(0, Math.round(cw.progress - 10));
addChronicle(`Contre-ingérence réussie : les filières d’armement de ${backerNation.name} vers les insurgés sont coupées.`, 'good');
setTicker(`CONTRE-INGÉRENCE : Le ravitaillement étranger des rebelles est neutralisé.`);
checkImmediateCwVictory();
};
const btnAlly = document.getElementById('btn-cw-ally');
if (btnAlly) btnAlly.onclick = () => {
if (cw.actionUsedTurn === state.turn || state.stats.bud < 4) return;
cw.actionUsedTurn = state.turn;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
cw.alliedAid = true;
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : cw.armyLoyalty;
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow + 6);
else cw.armyLoyalty = clamp(cw.armyLoyalty + 6, 15, 95);
cw.progress = Math.max(0, Math.round(cw.progress - 8));
addChronicle('Vos alliés déploient un pont aérien logistique en soutien aux forces loyalistes (-5 % poussée rebelle/tour).', 'good');
setTicker('SOUTIEN ALLIÉ : Assistance logistique internationale activée sur le front intérieur.');
checkImmediateCwVictory();
};
}
if (rv && rv.active) {
const unrest = clamp(Math.round(typeof rv.unrest === 'number' ? rv.unrest : 55), 0, 100);
const stage = rv.stage || (unrest >= 75 ? 3 : unrest >= 40 ? 2 : 1);
const stageMeta = stage === 3
? { ico: '⚡', title: 'INSURRECTION ARMÉE & DÉFECTIONS', col: '#FF453A' }
: stage === 2
? { ico: '🔥', title: 'ÉMEUTES & BARRICADES', col: '#F97316' }
: { ico: '🪧', title: 'MANIFESTATIONS & GRÈVES', col: '#FBBF24' };
const targetRegime = rv.targetRegime || REBEL_OPPOSITE_IDEOLOGY[state.regime] || (state.regime === 'centre' ? 'souverainiste' : 'centre');
const targetRegimeLbl = (IDEOLOGY_INFO[targetRegime] && IDEOLOGY_INFO[targetRegime].short) ? IDEOLOGY_INFO[targetRegime].short : 'Nouveau Régime';
const rvLocked = rv.actionUsedTurn === state.turn;
const loyalty = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : clamp(Math.round(rv.armyLoyalty || 65), 15, 95);
const loyaltyCol = loyalty >= 60 ? '#34d399' : loyalty >= 45 ? '#fbbf24' : '#f87171';
const at100Outcome = (loyalty >= 45 && state.stats.arm >= 30)
? 'guerre civile ouverte (schisme de l’armée)'
: `révolution populaire vers le ${targetRegimeLbl}`;
const mutinyWarn = (rv.repressCount || 0) >= 1 || loyalty < 50;
const rev = document.createElement('div');
rev.className = 'crisis-banner';
rev.innerHTML = `
<div class="crisis-head">
<span>${stageMeta.ico} ${stageMeta.title} (Stade ${stage}/3)</span>
<span class="tabular" style="color:${stageMeta.col}">Agitation : ${unrest} %</span>
</div>
<div class="gauge-track" style="height:6px;margin:2px 0 6px">
<div class="gauge-fill" style="width:${unrest}%;background:${stageMeta.col}"></div>
</div>
<div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11.5px;color:#fde68a;margin-bottom:4px">
<span>🪖 Loyauté armée : <strong style="color:${loyaltyCol}">${loyalty} %</strong></span>
<span>📢 Revendication : <strong>${escapeHTML(rv.demand || 'Crise politique et sociale')}</strong></span>
</div>
<p style="font-size:11.5px;color:#fecaca;line-height:1.38;margin:0 0 6px">${rvLocked ? '✅ Décision prise pour ce tour — l’évolution de la rue sera calculée au tour suivant.' : `1 décision par tour. À 100 % d’agitation : <strong>${escapeHTML(at100Outcome)}</strong>.`}</p>
<div class="crisis-actions">
<button class="btn-map-act" id="btn-rev-dialogue" ${rvLocked || state.stats.bud < 5 ? 'disabled' : ''}>🤝 Dialogue & Réformes (-5 % Bud · -28 %)</button>
<button class="btn-map-act" id="btn-rev-reshuffle" ${rvLocked ? 'disabled' : ''}>🏛️ Remaniement (-3 % PIB · -20 %)</button>
<button class="btn-map-act war" id="btn-rev-crush" ${rvLocked || state.stats.arm < 35 ? 'disabled' : ''}>🛡️ Maintien de l’ordre ${state.stats.arm < 35 ? '(Arm. ≥ 35 %)' : `(-5 % Arm · -12 % Loyauté${mutinyWarn ? ' · ⚠️ Risque mutinerie' : ''})`}</button>
<button class="btn-map-act" id="btn-rev-transition" ${rvLocked ? 'disabled' : ''}>🔄 Transition vers ${escapeHTML(targetRegimeLbl)}</button>
</div>
          `;
slot.appendChild(rev);
const finalizeRevoltCheck = (calmMsg) => {
if (rv.unrest <= 0) {
rv.active = false;
rv.unrest = 0;
rv.stage = 0;
rv.turnsLeft = 0;
rv.repressCount = 0;
rv.cooldown = 7;
state.trophies.revolutionsSurvived++;
spawnShockwave(state.playerId, '#10b981', 100);
addChronicle(calmMsg, 'good');
setTicker(`APAISEMENT : ${calmMsg}`);
} else {
rv.stage = rv.unrest >= 75 ? 3 : rv.unrest >= 40 ? 2 : 1;
rv.turnsLeft = Math.max(1, Math.ceil((100 - rv.unrest) / 14));
}
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
_lastCrisesSlotSig = '';
updateAllHUD();
};
const btnDlg = document.getElementById('btn-rev-dialogue');
if (btnDlg) btnDlg.onclick = () => {
if (rv.actionUsedTurn === state.turn || state.stats.bud < 5) return;
rv.actionUsedTurn = state.turn;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 5);
state.stats.pop = clamp(state.stats.pop + 10);
state.stats.pouv = clamp(state.stats.pouv + 5);
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : (rv.armyLoyalty || 60);
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow + 6);
else rv.armyLoyalty = clamp(loyNow + 6, 15, 95);
rv.unrest = Math.max(0, (rv.unrest || 50) - 28);
if (rv.unrest > 0) {
addChronicle(`Dialogue social et réformes engagés (agitation ramenée à ${Math.round(rv.unrest)} %).`, 'policy');
setTicker(`RÉFORMES : L’agitation recule à ${Math.round(rv.unrest)} %.`);
}
finalizeRevoltCheck('Les réformes négociées désamorcent totalement la contestation populaire.');
};
const btnResh = document.getElementById('btn-rev-reshuffle');
if (btnResh) btnResh.onclick = () => {
if (rv.actionUsedTurn === state.turn) return;
rv.actionUsedTurn = state.turn;
SFX.diplomacy();
state.stats.pop = clamp(state.stats.pop + 7);
state.stats.pib = clamp(state.stats.pib - 3);
state.parliamentMajority = clamp((state.parliamentMajority || 50) + 4, 15, 92);
const loyNow = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : (rv.armyLoyalty || 60);
if (typeof setSharedArmyLoyalty === 'function') setSharedArmyLoyalty(loyNow + 2);
else rv.armyLoyalty = clamp(loyNow + 2, 15, 95);
rv.unrest = Math.max(0, (rv.unrest || 50) - 20);
if (rv.unrest > 0) {
addChronicle(`Remaniement ministériel d’apaisement (agitation ramenée à ${Math.round(rv.unrest)} %).`, 'policy');
setTicker(`REMANIEMENT : La tension dans la rue baisse à ${Math.round(rv.unrest)} %.`);
}
finalizeRevoltCheck('Le remaniement gouvernemental ramène le calme dans le pays.');
};
const btnCrush = document.getElementById('btn-rev-crush');
if (btnCrush) btnCrush.onclick = () => {
if (rv.actionUsedTurn === state.turn || state.stats.arm < 35) return;
rv.actionUsedTurn = state.turn;
rv.repressCount = (rv.repressCount || 0) + 1;
SFX.war();
state.stats.arm = clamp(state.stats.arm - 5);
state.stats.pop = clamp(state.stats.pop - 3);
const loyBefore = typeof getSharedArmyLoyalty === 'function' ? getSharedArmyLoyalty() : (rv.armyLoyalty || 60);
const loyAfter = typeof setSharedArmyLoyalty === 'function' ? setSharedArmyLoyalty(loyBefore - 12) : (rv.armyLoyalty = clamp(loyBefore - 12, 15, 95));
adjustDefconTension(2);
// Risque réaliste de mutinerie et basculement en guerre civile en cas de répression répétée ou faible loyauté
const mutinyChance = loyAfter < 38 ? 0.65 : (rv.repressCount >= 2 && loyAfter < 54) ? 0.45 : (rv.repressCount >= 3 ? 0.55 : 0);
if (mutinyChance > 0 && Math.random() < mutinyChance && typeof escalateToCivilWar === 'function') {
_lastCrisesSlotSig = '';
escalateToCivilWar('pop', targetRegime, 50, 'Mutinerie de régiments après une répression sanglante');
updateAllHUD();
return;
}
rv.unrest = Math.max(0, (rv.unrest || 50) - 26);
spawnShockwave(state.playerId, '#f43f5e', 95);
if (rv.unrest > 0) {
addChronicle(`Opération de maintien de l’ordre : agitation réduite à ${Math.round(rv.unrest)} %, mais la loyauté de l’armée tombe à ${Math.round(loyAfter)} %.`, 'war');
setTicker(`ORDRE PUBLIC : Agitation à ${Math.round(rv.unrest)} % · Loyauté armée ${Math.round(loyAfter)} %.`);
}
finalizeRevoltCheck('Les forces de sécurité ont repris le contrôle total des rues.');
};
const btnTrans = document.getElementById('btn-rev-transition');
if (btnTrans) btnTrans.onclick = () => {
if (rv.actionUsedTurn === state.turn) return;
const prevRegime = state.regime;
const newInfo = IDEOLOGY_INFO[targetRegime] || IDEOLOGY_INFO.centre;
state.regime = targetRegime;
state.orientation = targetRegime;
state.nations[state.playerId].ideology = targetRegime;
syncNationIdeologicalName(state.playerId, targetRegime);
state.trophies.regimeSwitches++;
state.parliamentMajority = 56;
state.stats.pop = clamp(Math.max(state.stats.pop + 18, 38));
state.stats.pouv = clamp(Math.max(state.stats.pouv + 6, 32));
rv.active = false;
rv.unrest = 0;
rv.stage = 0;
rv.turnsLeft = 0;
rv.repressCount = 0;
rv.cooldown = 10;
applyRegimeTheme();
if (typeof applyIdeologyToCorporations === 'function') applyIdeologyToCorporations(targetRegime, false);
SFX.election();
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.onPlayerRegimeChange(state.playerId, prevRegime, targetRegime, 'Transition révolutionnaire');
}
spawnShockwave(state.playerId, newInfo.color || '#10b981', 120);
const msg = `🔄 TRANSITION PACIFIQUE : Vous acceptez la réforme constitutionnelle vers le ${newInfo.label}. Le calme revient immédiatement.`;
addChronicle(msg, 'ideology');
setTicker(msg);
triggerIdeologicalShockwave(state.playerId, prevRegime, targetRegime, true);
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
_lastCrisesSlotSig = '';
updateAllHUD();
};
}
if (state.energyCrisis.active) {
const ebox = document.createElement('div');
ebox.className = 'crisis-banner energy-banner';
ebox.innerHTML = `
<div class="crisis-head">
<span>⚡ PÉNURIE ÉNERGÉTIQUE — ${escapeHTML(state.energyCrisis.source || 'Rupture critique')}</span>
<span class="tabular">${state.energyCrisis.turnsLeft} mois</span>
</div>
<p style="font-size:12px;color:#fef3c7">Le manque d’énergie pénalise le PIB et le Pouvoir d’achat. Signez un pacte commercial avec un producteur d’énergie (Russie, Iran, États-Unis, Royaume-Uni, Pays-Bas...) ou sécurisez le Moyen-Orient.</p>
          `;
slot.appendChild(ebox);
}
state.worldCrises.forEach(wc => {
const wbox = document.createElement('div');
wbox.className = 'crisis-banner world-banner';
wbox.innerHTML = `
<div class="crisis-head">
<span>🌍 CONFLIT MONDIAL : ${escapeHTML(wc.title)}</span>
<span class="tabular">${wc.responded ? 'Position prise' : `${wc.turnsLeft} tour(s)`}</span>
</div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
<span style="font-size:12px;color:#cbd5e1">${wc.responded ? 'Votre diplomatie s’adapte aux remous mondiaux.' : 'Choc matières premières & embargos en cours.'}</span>
              ${!wc.responded ? `<button class="btn-map-act" data-world-open="${escapeHTML(wc.id)}">Réagir à la crise</button>` : ''}
</div>
          `;
slot.appendChild(wbox);
});
slot.querySelectorAll('[data-world-open]').forEach(btn => {
btn.onclick = () => {
const wc = state.worldCrises.find(x => x.id === btn.dataset.worldOpen);
if (wc) openWorldCrisisModal(wc);
};
});
if (state.pendingDiploOffer) {
const offer = state.pendingDiploOffer;
const fromN = state.nations[offer.fromId];
if (fromN && !isNationConquered(fromN)) {
const dbox = document.createElement('div');
dbox.className = `crisis-banner diplo-offer-banner ${offer.isUltimatum ? 'is-ultimatum' : ''}`;
let btnsHtml = '';
if (offer.type === 'peace_offer') {
btnsHtml = `
<button class="btn-map-act" data-diplo-choice="accept_reparations">🕊️ Accepter Paix + Réparations (+10 % Bud)</button>
<button class="btn-map-act" data-diplo-choice="white_peace">🤝 Paix Blanche (+Rayonnement)</button>
<button class="btn-map-act war" data-diplo-choice="refuse">⚔️ Poursuivre la Guerre</button>
              `;
} else if (offer.type === 'alliance') {
btnsHtml = `
<button class="btn-map-act" data-diplo-choice="accept">🛡️ Accepter le Pacte</button>
<button class="btn-map-act" data-diplo-choice="trade">💶 Accord Commercial</button>
<button class="btn-map-act" data-diplo-choice="decline">Décliner</button>
              `;
} else if (offer.type === 'ally_aid') {
btnsHtml = `
<button class="btn-map-act" data-diplo-choice="full_aid" ${state.stats.bud < 5 ? 'disabled' : ''}>✈️ Soutien Massif (-5 % Bud)</button>
<button class="btn-map-act" data-diplo-choice="light_aid" ${state.stats.bud < 2 ? 'disabled' : ''}>📦 Aide Légère (-2 % Bud)</button>
<button class="btn-map-act" data-diplo-choice="refuse">Refuser</button>
              `;
} else if (offer.type === 'ultimatum') {
btnsHtml = `
<button class="btn-map-act" data-diplo-choice="concede">📜 Concessions</button>
<button class="btn-map-act" data-diplo-choice="negotiate">⚖️ Négociation Ferme</button>
<button class="btn-map-act war" data-diplo-choice="reject">⚔️ Rejet Catégorique</button>
              `;
} else if (offer.type === 'mediation') {
btnsHtml = `
<button class="btn-map-act" data-diplo-choice="broker" ${state.stats.bud < 6 ? 'disabled' : ''}>🕊️ Imposer la Trêve (-6 % Bud)</button>
<button class="btn-map-act" data-diplo-choice="humanitarian" ${state.stats.bud < 2 ? 'disabled' : ''}>📦 Corridor Humanitaire (-2 % Bud)</button>
<button class="btn-map-act" data-diplo-choice="neutral">Rester Neutre</button>
              `;
}
dbox.innerHTML = `
<div class="diplo-offer-head">
<canvas class="diplo-offer-flag" id="diplo-offer-flag-cv" width="44" height="28"></canvas>
<div style="min-width:0;flex:1">
<div class="crisis-head" style="margin:0">
<span>${offer.isUltimatum ? '🚨' : '📨'} ${escapeHTML(String(offer.title || '').toUpperCase())}</span>
<span style="font-size:10.5px;opacity:0.85">Dépêche Bilatérale</span>
</div>
</div>
</div>
<p style="font-size:12px;color:#e2e8f0;line-height:1.4">${escapeHTML(offer.desc)}</p>
<div class="crisis-actions">${btnsHtml}</div>
            `;
slot.appendChild(dbox);
const fcv = document.getElementById('diplo-offer-flag-cv');
if (fcv) paintFlagToCanvas(fcv, fromN.id, fromN.ideology);
dbox.querySelectorAll('[data-diplo-choice]').forEach(b => {
b.onclick = () => resolveProactiveDiploOffer(b.dataset.diploChoice);
});
} else {
state.pendingDiploOffer = null;
}
}
const playerWars = state.wars.filter(w => {
if (w.isAIvsAI) return false;
const isAtt = w.attacker === state.playerId;
const enemy = state.nations[isAtt ? w.defender : w.attacker];
return Boolean(enemy && !isNationConquered(enemy));
});
const pFronts = playerWars.length;
const POSTURE_META = [
{ id: 'blitz', label: '⚡ Offensive', short: 'Offensive', tip: 'Percée rapide (+30 %), coût & usure +45 %' },
{ id: 'balanced', label: '⚖️ Avance prudente', short: 'Prudente', tip: 'Progression maîtrisée et logistique équilibrée' },
{ id: 'attrition', label: '🛡️ Défense retranchée', short: 'Retranchée', tip: '-30 % avancée ennemie, -50 % usure, harcèle l’adversaire' },
{ id: 'strikes', label: '🎯 Frappe logistique', short: 'Interdiction', tip: 'Cible le ravitaillement ennemi (-20 à -30 %/tour) et ses dépôts' }
];
const playerAlliesPool = pFronts > 0
? Object.values(state.nations).filter(n => n.allyWithPlayer && !isNationConquered(n))
: [];
if (pFronts > 2) {
const tbar = document.createElement('div');
tbar.className = 'war-theater-bar';
tbar.innerHTML = `
<span><strong>⚔️ ${pFronts} fronts simultanés</strong> · Coût plafonné pour stabilité</span>
<button type="button" class="btn-map-act" id="btn-toggle-all-wars" style="padding:4px 10px;font-size:11px;min-height:28px">${_warUiShowAll ? 'Compacter' : 'Tout déployer'}</button>
`;
slot.appendChild(tbar);
const btnTgl = tbar.querySelector('#btn-toggle-all-wars');
if (btnTgl) {
btnTgl.onclick = () => {
SFX.click();
_warUiShowAll = !_warUiShowAll;
renderCrisesSlot();
};
}
}
const sortedPlayerWars = [...playerWars].sort((a, b) => {
const aDef = a.defender === state.playerId ? 1 : 0;
const bDef = b.defender === state.playerId ? 1 : 0;
if (aDef !== bDef) return bDef - aDef;
return (b.progress || 0) - (a.progress || 0);
});
sortedPlayerWars.forEach((w, wIdx) => {
const isAtt = w.attacker === state.playerId;
const enemy = state.nations[isAtt ? w.defender : w.attacker];
if (!enemy) return;
const isExpanded = _warUiShowAll || pFronts <= 3 || wIdx < 2 || _warUiExpandedIds.has(w.id);
const sup = typeof w.supply === 'number' ? Math.round(w.supply) : 88;
const eSup = typeof w.enemySupply === 'number' ? Math.round(w.enemySupply) : 86;
const supColor = sup >= 70 ? '#30D158' : sup >= 35 ? '#FF9F0A' : '#FF453A';
const eSupColor = eSup >= 70 ? '#30D158' : eSup >= 35 ? '#FF9F0A' : '#FF453A';
if (!isExpanded) {
const crow = document.createElement('button');
crow.type = 'button';
crow.className = 'war-compact-row' + (isAtt ? '' : ' defensive');
crow.innerHTML = `
<span style="font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${isAtt ? '⚔️' : '🛡️'} ${escapeHTML(enemy.name)}</span>
<span class="tabular" style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0">
<span style="color:${(isAtt ? (w.progress || 0) >= 0 : (w.progress || 0) <= 0) ? '#38bdf8' : '#f87171'};font-weight:700">${(() => { const pS = Math.round(isAtt ? (w.progress || 0) : -(w.progress || 0)); return pS > 0 ? `+${pS}%` : `${pS}%`; })()}</span>
<span style="color:${supColor}">Ravit. ${sup}%</span>
<span style="color:#93C5FD;font-size:10.5px">▾ Détails</span>
</span>
`;
crow.onclick = () => {
SFX.click();
_warUiExpandedIds.add(w.id);
renderCrisesSlot();
};
slot.appendChild(crow);
return;
}
const curPosture = w.posture || 'balanced';
const upkeep = computePlayerWarUpkeep(w.playerDeployment || 45, Math.min(4, pFronts), curPosture);
const reachableAllies = playerAlliesPool.filter(n =>
n.id !== enemy.id &&
!hasWarBetween(n.id, enemy.id) &&
canLaunchLandInvasion(n.id, enemy.id).allowed
);
const supDiag = w.supplyBlocked
? ' · Coupé'
: sup < 25
? ' · Rupture & reflux'
: sup < 50
? ' · Avancée -35 %'
: sup >= 70
? ' · Optimal (+16 %)'
: '';
const tac = typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(w) : null;
const airSup = tac ? Math.round(tac.airSuperiority || 50) : 50;
const pOrg = tac ? Math.round(tac.playerOrg || 85) : 85;
const pcNow = tac ? Math.round(tac.commandPoints || 0) : 0;
const wWeather = tac && tac.weather ? tac.weather : { icon: '☀️', label: 'Clair' };
const sectorStripHtml = tac ? `
<div class="war-sec-strip">
${tac.sectors.map(sc => {
  const ord = SECTOR_ORDERS[sc.playerOrder] || SECTOR_ORDERS.hold;
  const pS = Math.round(isAtt ? (sc.control || 0) : -(sc.control || 0));
  const onMySoil = pS < 0;
  return `<div class="war-sec-chip ${sc.encircled ? 'is-encircled' : ''}">
    <div class="war-sec-chip-top"><span>${sc.code} · ${ord.icon} ${ord.label}</span><strong class="tabular" style="color:${onMySoil ? '#FB7185' : '#7DD3FC'}">${pS > 0 ? `+${pS} %` : `${pS} %`}</strong></div>
    <div class="supply-track"><div class="supply-fill" style="width:${Math.min(100, Math.abs(pS))}%;background:${onMySoil ? '#f43f5e' : '#38bdf8'}"></div></div>
  </div>`;
}).join('')}
</div>` : '';
const pSignedGlobal = Math.round(isAtt ? (w.progress || 0) : -(w.progress || 0));
const isInvadedOnSoil = pSignedGlobal < 0 || (isAtt && tac && tac.homelandInvadedPct > 0);
const box = document.createElement('div');
box.className = 'crisis-banner war-banner' + (state.selectedWarId === w.id ? ' is-selected-front' : '');
box.innerHTML = `
<div class="crisis-head">
<span>${isInvadedOnSoil && isAtt ? '🚨 CONTRE-INVASION SUBIE' : (isAtt ? 'THÉÂTRE OFFENSIF' : 'DÉFENSE NATIONALE')} — ${escapeHTML(enemy.name.toUpperCase())}${tac && tac.encirclementActive ? ' · 🔥 ENCERCLEMENT AUTO' : ''}</span>
<span class="tabular" style="display:inline-flex;align-items:center;gap:6px">${pSignedGlobal < 0 ? 'Sol envahi' : 'Front'} : ${pSignedGlobal > 0 ? `+${pSignedGlobal}%` : `${pSignedGlobal}%`}${(pFronts > 3 && !_warUiShowAll && wIdx >= 2) ? ` <button type="button" data-collapse-war="${w.id}" style="font-size:11px;color:#93C5FD;padding:0 4px" title="Réduire ce front">▴</button>` : ''}</span>
</div>
<div class="gauge-track" style="height:6px">
<div class="gauge-fill" style="width:${Math.min(100, Math.abs(pSignedGlobal))}%;background:${pSignedGlobal < 0 ? '#ef4444' : '#38bdf8'}"></div>
</div>
${sectorStripHtml}
<div class="war-tac-meta tabular">
<span>✈️ Air ${airSup} %</span>
<span>·</span>
<span style="color:${supColor}">📦 Ravit. ${sup} %${supDiag}</span>
<span>·</span>
<span>🪖 Cohésion ${pOrg} %</span>
<span>·</span>
<span style="color:#FBBF24">🎖️ ${pcNow} PC</span>
<span>·</span>
<span>${wWeather.icon} ${escapeHTML(wWeather.label)}</span>
</div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
<span style="font-size:11.5px;color:var(--text-muted)">Engagement : <strong style="color:#fff">${w.playerDeployment}%</strong> · Coût/tour : <strong style="color:#fde68a">-${upkeep.budCost} Bud / -${upkeep.pibCost} PIB</strong> · Logistique ennemie <strong style="color:${eSupColor}">${eSup} %</strong></span>
</div>
<div class="crisis-actions">
<button class="btn-map-act war-hq-btn" data-open-warroom="${w.id}">🎖️ Salle d’Opérations (QG)</button>
<button class="btn-map-act" data-focus-war="${w.id}">Voir sur carte</button>
              ${reachableAllies.length > 0 ? `<button class="btn-map-act" data-call-ally="${w.id}">Appeler Alliés</button>` : ''}
<button class="btn-map-act" data-peace="${w.id}">Cessez-le-feu</button>
              ${(() => {
                if (state.campaignRules && state.campaignRules.noNukes) return '';
                const nSt = typeof getPlayerNuclearStatus === 'function' ? getPlayerNuclearStatus() : { hasDeterrence: hasNationNuclearDeterrence(state.playerId), warheads: 1, stage: 0 };
                if (nSt.hasDeterrence && nSt.warheads > 0) {
                  return `<button class="btn-map-act nuke" data-nuke="${w.id}">☢️ Nucléaire (${nSt.warheads})</button>`;
                }
                const lockLbl = nSt.hasDeterrence ? '🔒 ☢️ 0 ogive' : nSt.stage > 0 ? `🔒 ☢️ Prog. ${nSt.stage}/3` : '🔒 ☢️ Dissuasion';
                return `<button class="btn-map-act" data-nuke-locked="1" title="Ouvrir la Salle de Crise DEFCON pour développer la dissuasion nucléaire">${lockLbl}</button>`;
              })()}
</div>
          `;
slot.appendChild(box);
});
slot.querySelectorAll('[data-open-warroom]').forEach(btn => {
btn.onclick = () => {
SFX.click();
openWarRoomModal(btn.dataset.openWarroom, false);
};
});
slot.querySelectorAll('[data-collapse-war]').forEach(btn => {
btn.onclick = (e) => {
e.stopPropagation();
SFX.click();
_warUiExpandedIds.delete(btn.dataset.collapseWar);
renderCrisesSlot();
};
});
slot.querySelectorAll('[data-focus-war]').forEach(btn => {
btn.onclick = () => {
const w = state.wars.find(x => x.id === btn.dataset.focusWar);
if (!w) return;
SFX.click();
state.selectedWarId = w.id;
const targetId = w.attacker === state.playerId ? w.defender : w.attacker;
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(targetId, 4.4);
markMapDirty();
renderCrisesSlot();
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
};
});
slot.querySelectorAll('[data-war-posture]').forEach(btn => {
btn.onclick = () => {
setWarPosture(btn.dataset.warPosture, btn.dataset.posture);
};
});
slot.querySelectorAll('[data-airlift]').forEach(btn => {
btn.onclick = () => {
triggerWarAirlift(btn.dataset.airlift);
};
});
slot.querySelectorAll('[data-redeploy]').forEach(btn => {
btn.onclick = () => {
const w = state.wars.find(x => x.id === btn.dataset.redeploy);
if (w) openDeploymentModal(w, false);
};
});
if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
slot.querySelectorAll('[data-call-ally]').forEach(btn => {
btn.onclick = () => {
const w = state.wars.find(x => x.id === btn.dataset.callAlly);
if (!w) return;
const enemyId = w.attacker === state.playerId ? w.defender : w.attacker;
const ally = Object.values(state.nations).find(n =>
(n.allyWithPlayer || (n.vassalOf === state.playerId && (n.vassalLoyalty ?? 74) >= 40)) &&
!isNationConquered(n) && n.id !== enemyId &&
canLaunchLandInvasion(n.id, enemyId).allowed &&
!state.wars.some(ow => ow.attacker === n.id && ow.defender === enemyId)
);
if (!ally) return;
const reach = canLaunchLandInvasion(ally.id, enemyId);
const isCalledVassal = ally.vassalOf === state.playerId;
SFX.war();
state.wars.push({
id: `war_${state.turn}_${ally.id}_${enemyId}`,
attacker: ally.id,
defender: enemyId,
progress: 30,
playerDeployment: 0,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true,
warKind: isCalledVassal ? 'vassal_call' : 'ally_call',
overlordId: isCalledVassal ? state.playerId : undefined
});
state.mapAnimations.push({ type: 'arms', from: ally.id, to: enemyId, icons: ['⚔️', '✈️'], ttl: 250, maxTtl: 250 });
spawnShockwave(enemyId, '#38bdf8', 95);
const msg = isCalledVassal
? `APPEL DES VASSAUX : Notre vassal ${ally.name} ouvre un second front (${reach.mode}) contre ${state.nations[enemyId].name} !`
: `CO-BELLIGÉRANCE : Notre allié ${ally.name} ouvre un second front (${reach.mode}) contre ${state.nations[enemyId].name} !`;
setTicker(msg);
addChronicle(msg, 'war');
updateAllHUD();
};
});
slot.querySelectorAll('[data-peace]').forEach(btn => {
btn.onclick = () => {
const idx = state.wars.findIndex(x => x.id === btn.dataset.peace);
if (idx === -1) return;
const w = state.wars[idx];
const enemy = state.nations[w.attacker === state.playerId ? w.defender : w.attacker];
if (state.stats.bud < 12) {
setTicker('DIPLOMATIE : Trésor insuffisant pour verser les garanties de cessez-le-feu.');
SFX.bad();
return;
}
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 8);
const endedW = state.wars.splice(idx, 1)[0];
recordWarConclusion(endedW, 'truce', null, `Cessez-le-feu négocié avec ${enemy.name}`);
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: enemy.id, icons: ['🕊️', '📜'], ttl: 220, maxTtl: 220 });
spawnShockwave(enemy.id, '#38bdf8', 85);
addChronicle(`Cessez-le-feu négocié avec ${enemy.name} moyennant compensation financière.`, 'diplomacy');
setTicker(`CESSEZ-LE-FEU : Les armes se taisent entre ${state.nations[state.playerId].name} et ${enemy.name}.`);
updateAllHUD();
};
});
slot.querySelectorAll('[data-nuke-locked]').forEach(btn => {
btn.onclick = () => {
if (typeof openDefconHubModal === 'function') openDefconHubModal();
};
});
slot.querySelectorAll('[data-nuke]').forEach(btn => {
btn.onclick = () => {
const idx = state.wars.findIndex(x => x.id === btn.dataset.nuke);
if (idx === -1) return;
const canStrike = typeof canPlayerLaunchNuclearStrike === 'function' ? canPlayerLaunchNuclearStrike() : hasNationNuclearDeterrence(state.playerId);
if (!canStrike) {
showToast('Dissuasion indisponible', 'Arsenal nucléaire opérationnel requis (Salle de Crise DEFCON).', 'warn', '☢️');
if (typeof openDefconHubModal === 'function') openDefconHubModal();
return;
}
const w = state.wars[idx];
const enemy = state.nations[w.attacker === state.playerId ? w.defender : w.attacker];
const enemyNuclear = enemy && hasNationNuclearDeterrence(enemy.id);
const shieldPct = typeof computePlayerInterceptionChance === 'function' ? computePlayerInterceptionChance() : 0;
const madWarn = enemyNuclear
  ? ` ⚠️ ALERTE MAD : ${enemy.name} possède la dissuasion nucléaire et déclenchera une RIPOSTE BALISTIQUE IMMÉDIATE (${shieldPct > 0 ? `chance d’interception par votre bouclier : ${shieldPct} %` : 'aucun bouclier antimissile actif'}) !`
  : '';
openActionConfirmModal({
title: '☢️ Confirmer la Frappe Nucléaire Stratégique',
desc: `Action irréversible : déclencher une ogive contre ${enemy ? enemy.name : 'l’ennemi'} brisera le front, irradiera le territoire (12 tours), infligera +28 Tension DEFCON, +35 Menace mondiale et rompra toutes vos alliances.${madWarn}`,
confirmLabel: '☢️ Autoriser le Lancement',
cancelLabel: 'Annuler (Maintenir la retenue)',
danger: true,
onConfirm: () => {
const liveIdx = state.wars.findIndex(x => x.id === w.id);
if (liveIdx !== -1) triggerNuclearDeterrence(liveIdx);
}
});
};
});
}
function triggerNuclearDeterrence(warIndex) {
if (typeof executeStrategicNuclearStrike === 'function') {
return executeStrategicNuclearStrike(warIndex);
}
if (state.campaignRules && state.campaignRules.noNukes) {
showToast('Monde Dénucléarisé', 'Les frappes nucléaires sont désactivées dans cette campagne.', 'info', '☢️');
}
}
function openPeaceNegotiationModal(enemyId) {
const wIdx = state.wars.findIndex(w =>
!w.isAIvsAI && ((w.attacker === state.playerId && w.defender === enemyId) || (w.defender === state.playerId && w.attacker === enemyId))
);
if (wIdx === -1) return;
const w = state.wars[wIdx];
const enemy = state.nations[enemyId];
document.getElementById('peace-neg-title').textContent = `🕊️ Négocier la Paix avec ${enemy.name}`;
const pSignedPeace = Math.round(w.attacker === state.playerId ? (w.progress || 0) : -(w.progress || 0));
document.getElementById('peace-neg-desc').textContent =
`Position actuelle de la ligne de front : ${pSignedPeace > 0 ? `+${pSignedPeace} % (en territoire ennemi)` : pSignedPeace < 0 ? `${pSignedPeace} % (sur votre territoire)` : '0 % (sur la frontière)'}. Choisissez les conditions de sortie du conflit :`;
const acts = document.getElementById('peace-neg-actions');
acts.innerHTML = '';
const btnWhite = document.createElement('button');
btnWhite.className = 'choice-btn';
btnWhite.innerHTML = `<strong style="display:block;font-size:14px">Paix Blanche & Retour aux Frontières (-6 % Budget)</strong><span style="font-size:12px;color:var(--text-muted)">Cessez-le-feu immédiat sans gain territorial ni perte d’honneur.</span>`;
btnWhite.disabled = state.stats.bud < 6;
btnWhite.onclick = () => {
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 6);
const endedW = state.wars.splice(wIdx, 1)[0];
const wasIndep = endedW && endedW.warKind === 'independence';
if (wasIndep && enemy) enemy.rebelFromOverlord = null;
recordWarConclusion(endedW, 'truce', wasIndep ? enemyId : null, wasIndep ? `Indépendance reconnue pour ${enemy.name}` : `Paix blanche signée avec ${enemy.name}`);
adjustDefconTension(-4);
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: enemyId, icons: ['🕊️', '📜'], ttl: 240, maxTtl: 240 });
spawnShockwave(enemyId, '#38bdf8', 90);
addChronicle(wasIndep ? `INDÉPENDANCE RECONNUE : ${getPlayerDisplayName()} reconnaît la souveraineté ${formatCountryWithArticle(enemy.name, { prep: 'de' })}.` : `TRAITÉ DE PAIX : Paix blanche conclue avec ${enemy.name}.`, 'diplomacy');
setTicker(wasIndep ? `INDÉPENDANCE RECONNUE : ${enemy.name} devient pleinement souverain.` : `PAIX NÉGOCIÉE : Les armes se taisent avec ${enemy.name}.`);
closeModal('modal-peace-neg');
updateAllHUD();
};
acts.appendChild(btnWhite);
const btnRep = document.createElement('button');
btnRep.className = 'choice-btn';
const isWinning = pSignedPeace >= 45;
btnRep.innerHTML = `<strong style="display:block;font-size:14px">${isWinning ? 'Exiger des Réparations de Guerre (+8 % Budget / +4 % PIB)' : 'Verser des Indemnités pour Paix Rapide (-10 % Budget)'}</strong><span style="font-size:12px;color:var(--text-muted)">${isWinning ? 'Votre avantage militaire vous permet d’imposer des réparations avantageuses.' : 'Garantit la fin des combats même en position défavorable.'}</span>`;
btnRep.disabled = !isWinning && state.stats.bud < 10;
btnRep.onclick = () => {
SFX.diplomacy();
if (isWinning) {
state.stats.bud = clamp(state.stats.bud + 8);
state.stats.pib = clamp(state.stats.pib + 4);
enemy.army = clamp(enemy.army - 8);
} else {
state.stats.bud = clamp(state.stats.bud - 10);
}
const endedW = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(endedW, 'treaty', isWinning ? state.playerId : enemyId, isWinning ? `Réparations imposées à ${enemy.name}` : `Indemnités de paix versées à ${enemy.name}`);
adjustDefconTension(-3);
state.mapAnimations.push({ type: 'trade', from: enemyId, to: state.playerId, icons: ['🕊️', '💶'], ttl: 240, maxTtl: 240 });
spawnShockwave(enemyId, '#10b981', 90);
addChronicle(`TRAITÉ DE PAIX : Accord financier signé avec ${enemy.name}.`, 'diplomacy');
setTicker(`TRAITÉ DE PAIX : Accord conclu avec ${enemy.name} !`);
closeModal('modal-peace-neg');
updateAllHUD();
};
acts.appendChild(btnRep);
// Territorial peace option involving annexed territories (claim enemy annexed province if winning, or cede own annexed province if losing defensively)
const enemyAnnexedIds = Object.keys(state.nations).filter(id => id !== enemyId && state.nations[id] && state.nations[id].annexedBy === enemyId);
const playerAnnexedIds = Object.keys(state.nations).filter(id => id !== state.playerId && state.nations[id] && state.nations[id].annexedBy === state.playerId);
if (isWinning && enemyAnnexedIds.length > 0) {
const targetProvId = enemyAnnexedIds[0];
const targetProv = state.nations[targetProvId];
const btnClaim = document.createElement('button');
btnClaim.className = 'choice-btn';
btnClaim.innerHTML = `<strong style="display:block;font-size:14px">📜 Exiger la Cession de ${escapeHTML(targetProv ? targetProv.name : targetProvId)} (Territoire annexé)</strong><span style="font-size:12px;color:var(--text-muted)">Met fin à la guerre immédiatement et rattache ce territoire annexé de ${escapeHTML(enemy.name)} à votre empire.</span>`;
btnClaim.onclick = () => {
SFX.victory();
if (targetProv) {
targetProv.annexedBy = state.playerId;
targetProv.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(targetProvId, state.playerId);
}
const endedW = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(endedW, 'treaty', state.playerId, `Cession de ${targetProv ? targetProv.name : targetProvId} par ${enemy.name}`);
adjustDefconTension(-3);
spawnShockwave(targetProvId, '#38bdf8', 110);
addChronicle(`TRAITÉ TERRITORIAL : ${enemy.name} cède ${targetProv ? targetProv.name : targetProvId} à ${getPlayerDisplayName()} pour obtenir la paix.`, 'war');
setTicker(`TRAITÉ TERRITORIAL : ${targetProv ? targetProv.name : targetProvId} cédé par ${enemy.name} !`);
closeModal('modal-peace-neg');
if (typeof syncPlayerCouncilSeats === 'function') syncPlayerCouncilSeats(false);
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
};
acts.appendChild(btnClaim);
} else if (!isWinning && w.defender === state.playerId && playerAnnexedIds.length > 0) {
const cedeProvId = playerAnnexedIds[0];
const cedeProv = state.nations[cedeProvId];
const btnCede = document.createElement('button');
btnCede.className = 'choice-btn';
btnCede.innerHTML = `<strong style="display:block;font-size:14px">🏳️ Céder ${escapeHTML(cedeProv ? cedeProv.name : cedeProvId)} pour sauver le cœur national</strong><span style="font-size:12px;color:var(--text-muted)">Sacrifie ce territoire annexé pour signer une paix immédiate sans perdre de budget.</span>`;
btnCede.onclick = () => {
SFX.diplomacy();
if (cedeProv) {
cedeProv.annexedBy = enemyId;
cedeProv.occupiedBy = null;
if (typeof purgeAnnexedNationData === 'function') purgeAnnexedNationData(cedeProvId, enemyId);
}
const endedW = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(endedW, 'treaty', enemyId, `Cession de ${cedeProv ? cedeProv.name : cedeProvId} pour la paix`);
adjustDefconTension(-4);
spawnShockwave(cedeProvId, '#f59e0b', 100);
addChronicle(`PAIX TERRITORIALE : ${getPlayerDisplayName()} cède ${cedeProv ? cedeProv.name : cedeProvId} à ${enemy.name} pour mettre fin à l’invasion.`, 'diplomacy');
setTicker(`PAIX TERRITORIALE : ${cedeProv ? cedeProv.name : cedeProvId} cédé à ${enemy.name}.`);
closeModal('modal-peace-neg');
if (typeof syncPlayerCouncilSeats === 'function') syncPlayerCouncilSeats(false);
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
};
acts.appendChild(btnCede);
}
const enemyVassalsNeg = typeof getNationVassals === 'function' ? getNationVassals(enemyId) : [];
if (isWinning && enemyVassalsNeg.length > 0) {
const btnFreeVas = document.createElement('button');
btnFreeVas.className = 'choice-btn';
btnFreeVas.innerHTML = `<strong style="display:block;font-size:14px">🔓 Exiger l’Émancipation des Vassaux de ${escapeHTML(enemy.name)} (${enemyVassalsNeg.length})</strong><span style="font-size:12px;color:var(--text-muted)">Met fin à la guerre et libère ${escapeHTML(enemyVassalsNeg.slice(0, 3).map(v => v.name).join(', '))} en alliés reconnaissants (+8 Soft Power).</span>`;
btnFreeVas.onclick = () => {
SFX.victory();
enemyVassalsNeg.forEach(vn => {
vn.vassalOf = null;
vn.rebelFromOverlord = null;
vn.vassalPolicy = 'standard';
vn.independenceSupporters = [];
vn.allyWithPlayer = true;
vn.hostileToPlayer = false;
vn.relWithPlayer = Math.max(vn.relWithPlayer ?? 70, 82);
spawnShockwave(vn.id, '#34D399', 95);
});
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
state.softPower = clamp((state.softPower || 40) + 8, 0, 100);
const endedW = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(endedW, 'treaty', state.playerId, `Émancipation des vassaux de ${enemy.name}`);
adjustDefconTension(-3);
addChronicle(`TRAITÉ D’ÉMANCIPATION : ${enemy.name} libère ses États vassaux (${enemyVassalsNeg.map(v => v.name).join(', ')}) pour obtenir la paix !`, 'good');
setTicker(`VASSAUX LIBÉRÉS : L’empire suzerain de ${enemy.name} est démantelé !`);
closeModal('modal-peace-neg');
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
};
acts.appendChild(btnFreeVas);
}
openModal('modal-peace-neg');
}
function getIdeologyCompatibility(targetIdeology, targetId = null) {
const pReg = state.regime;
const pRad = IDEOLOGY_INFO[pReg]?.radical;
if (targetId === 'US' && targetIdeology === 'droite' && !pRad && pReg !== 'souverainiste' && pReg !== 'extreme_gauche') {
return { tier: 'high', label: 'Affinité forte', badgeClass: 'compat-high', tradeCost: 0, allyCost: 0, successRate: 1.0, canDirectAlly: true, reason: 'Alignement atlantique démocratique — accords commerciaux et militaires facilités.' };
}
if (targetId === 'CN' && targetIdeology === 'communiste' && pReg === 'communiste') {
return { tier: 'high', label: 'Affinité forte', badgeClass: 'compat-high', tradeCost: 0, allyCost: 0, successRate: 1.0, canDirectAlly: true, reason: 'Proximité collectiviste — accords stratégiques et industriels sans friction.' };
}
const tRad = IDEOLOGY_INFO[targetIdeology]?.radical;
if (pReg === targetIdeology) {
return { tier: 'high', label: 'Affinité forte', badgeClass: 'compat-high', tradeCost: 0, allyCost: 0, successRate: 1.0, canDirectAlly: true, reason: 'Même idéologie : pactes commerciaux et alliances sans friction.' };
}
if (!pRad && !tRad) {
const closePairs = new Set(['extreme_gauche:gauche', 'gauche:extreme_gauche', 'gauche:centre', 'centre:gauche', 'centre:droite', 'droite:centre', 'droite:souverainiste', 'souverainiste:droite']);
if (closePairs.has(`${pReg}:${targetIdeology}`)) {
return { tier: 'high', label: 'Affinité forte', badgeClass: 'compat-high', tradeCost: 0, allyCost: 0, successRate: 0.94, canDirectAlly: true, reason: 'Convergence démocratique : commerce et alliances largement favorisés.' };
}
return { tier: 'neutral', label: 'Neutre', badgeClass: 'compat-mid', tradeCost: 2, allyCost: 4, successRate: 0.78, canDirectAlly: true, reason: 'Divergence modérée : petit effort budgétaire requis.' };
}
if (pReg === 'monarchie' || targetIdeology === 'monarchie') {
const other = pReg === 'monarchie' ? targetIdeology : pReg;
if (other === 'monarchie') {
return { tier: 'high', label: 'Affinité royale', badgeClass: 'compat-high', tradeCost: 0, allyCost: 0, successRate: 1.0, canDirectAlly: true, reason: 'Maisons souveraines alliées : mariages dynastiques et alliances sans friction.' };
}
if (['droite', 'centre', 'souverainiste'].includes(other)) {
return { tier: 'neutral', label: 'Entente courtoise', badgeClass: 'compat-mid', tradeCost: 2, allyCost: 3, successRate: 0.85, canDirectAlly: true, reason: 'Monarchie constitutionnelle reconnue : accords commerciaux, alliances et mariages dynastiques ouverts.' };
}
if (other === 'gauche' || other === 'extreme_gauche') {
return { tier: 'neutral', label: 'Méfiance républicaine', badgeClass: 'compat-mid', tradeCost: 4, allyCost: 6, successRate: 0.65, canDirectAlly: true, reason: 'Relations prudentes entre Couronne et républicains : effort diplomatique nécessaire.' };
}
}
if (((pReg === 'gauche' || pReg === 'extreme_gauche') && (targetIdeology === 'communiste' || targetIdeology === 'anarchiste')) ||
((pReg === 'communiste' || pReg === 'anarchiste') && (targetIdeology === 'gauche' || targetIdeology === 'extreme_gauche')) ||
(pReg === 'souverainiste' && (targetIdeology === 'droite' || targetIdeology === 'communiste'))) {
return { tier: 'neutral', label: 'Neutre', badgeClass: 'compat-mid', tradeCost: 3, allyCost: 5, successRate: 0.70, canDirectAlly: true, reason: 'Passerelle diplomatique pragmatique : négociations coûteuses mais possibles.' };
}
if (state.campaignRules && state.campaignRules.freeDiplomacy) {
return {
tier: 'neutral',
label: 'Diplomatie Libre',
badgeClass: 'compat-mid',
tradeCost: 2,
allyCost: 4,
successRate: 0.78,
canDirectAlly: true,
reason: 'Modificateur Diplomatie Libre actif : alliances et commerce ouverts malgré les divergences idéologiques.'
};
}
return {
tier: 'hostile',
label: 'Hostilité idéologique',
badgeClass: 'compat-low',
tradeCost: 6,
allyCost: 0,
successRate: 0.40,
canDirectAlly: false,
reason: 'Régimes antagonistes : alliance directe bloquée. Utilisez la Contagion Idéologique (✊) d’abord.'
};
}
function openNationCompareModal(targetId) {
const n = state.nations && state.nations[targetId];
if (!n || !state.playerId || targetId === state.playerId) return;
const body = document.getElementById('compare-modal-body');
if (!body) return;
const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const tRank = ranking.findIndex(r => r.id === targetId) + 1;
const pScore = getPowerScore(state.playerId);
const tScore = getPowerScore(targetId);
const hasSat = state.completedProjects.includes('satellites');
const fmtStat = v => hasSat ? `${Math.round(v)}%` : `~${Math.round(v / 5) * 5}%`;
const pAllies = Object.values(state.nations).filter(x => x && x.allyWithPlayer && !isNationConquered(x)).length;
const tAllies = Array.isArray(n.aiAllies) ? n.aiAllies.filter(aid => state.nations[aid] && !isNationConquered(state.nations[aid])).length : 0;
const pOwned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const tOwned = Math.round(getOwnedCount(targetId) * 10) / 10;
const compat = getIdeologyCompatibility(n.ideology, n.id);
const rows = [
{ lbl: 'Puissance Globale', pv: pScore, tv: tScore, pTxt: `${pScore} pts`, tTxt: `${tScore} pts`, max: Math.max(100, pScore, tScore) },
{ lbl: 'Économie (PIB)', pv: state.stats.pib, tv: n.economy, pTxt: `${Math.round(state.stats.pib)}%`, tTxt: fmtStat(n.economy), max: 100 },
{ lbl: 'Capacité Militaire', pv: state.stats.arm, tv: n.army, pTxt: `${Math.round(state.stats.arm)}%`, tTxt: fmtStat(n.army), max: 100 },
{ lbl: 'Stabilité / Soutien', pv: state.stats.pop, tv: n.stability, pTxt: `${Math.round(state.stats.pop)}%`, tTxt: fmtStat(n.stability), max: 100 },
{ lbl: 'Budget / Trésor', pv: state.stats.bud, tv: n.budget ?? 50, pTxt: `${Math.round(state.stats.bud)}%`, tTxt: fmtStat(n.budget ?? 50), max: 100 }
];
const ratio = (state.stats.arm + pAllies * 6) / Math.max(12, (n.army + tAllies * 6));
const verdict = ratio >= 1.35
? '🟢 Avantage net en votre faveur : supériorité stratégique marquée en cas de confrontation ou de pression diplomatique.'
: ratio >= 0.92
? '🟡 Rapport de force équilibré : une coalition d’alliés ou un blocus logistique fera la différence.'
: '🔴 Adversaire supérieur : privilégiez la diplomatie, les alliances défensives ou la R&D militaire avant toute escalade.';
body.innerHTML = `
<div class="cmp-header-grid">
<div class="cmp-side">
<canvas id="cmp-flag-p" width="56" height="36" style="width:48px;height:31px;border-radius:6px;border:1px solid rgba(100,210,255,0.5);flex-shrink:0"></canvas>
<div style="min-width:0">
<strong style="font-size:14px;color:#FFFFFF;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHTML(getPlayerDisplayName())}</strong>
<div style="font-size:11px;color:#93C5FD">#${pRank || '—'} · ${escapeHTML(IDEOLOGY_INFO[state.regime]?.short || '')} · ${pOwned} terr. · 🤝 ${pAllies}</div>
</div>
</div>
<span class="cmp-vs-badge">VS</span>
<div class="cmp-side right">
<canvas id="cmp-flag-t" width="56" height="36" style="width:48px;height:31px;border-radius:6px;border:1px solid rgba(255,105,97,0.5);flex-shrink:0"></canvas>
<div style="min-width:0">
<strong style="font-size:14px;color:#FFFFFF;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHTML(getNationDisplayName(targetId))}</strong>
<div style="font-size:11px;color:#FCA5A5">#${tRank || '—'} · ${escapeHTML(IDEOLOGY_INFO[n.ideology]?.short || '')} · ${tOwned} terr. · 🤝 ${tAllies}</div>
</div>
</div>
</div>
<div class="cmp-bars-list">
${rows.map(r => `
<div class="cmp-metric-row">
<div class="cmp-metric-top tabular"><span class="l">${escapeHTML(r.pTxt)}</span><span class="m">${escapeHTML(r.lbl)}</span><span class="r">${escapeHTML(r.tTxt)}</span></div>
<div class="cmp-dual-track">
<div class="cmp-half-track left"><div class="cmp-half-fill left" style="width:${Math.max(4, Math.min(100, Math.round((r.pv / r.max) * 100)))}%"></div></div>
<div class="cmp-half-track"><div class="cmp-half-fill right" style="width:${Math.max(4, Math.min(100, Math.round((r.tv / r.max) * 100)))}%"></div></div>
</div>
</div>`).join('')}
</div>
<div class="cmp-verdict-box">
<strong>Analyse d’État-Major :</strong> ${verdict}<br>
<span style="font-size:11.5px;color:var(--text-muted)">Compatibilité diplomatique : <strong>${escapeHTML(compat.label)}</strong> · ${hasSat ? '🛰️ Données exactes (Satellites actifs)' : 'Estimation renseignement (construisez Réseau de Satellites pour des chiffres exacts)'}</span>
</div>
`;
paintFlagToCanvas(document.getElementById('cmp-flag-p'), state.playerId, state.regime);
paintFlagToCanvas(document.getElementById('cmp-flag-t'), targetId, n.ideology);
SFX.click();
openModal('modal-compare');
}
const OPERATOR_COVER_NAMES = {
sea: ['Meridian Maritime Holding', 'Pelagic Trust Navigation', 'Vespera Ocean Charter', 'Nordic Shell Shipping', 'Aurelia Sea Ventures'],
air: ['Aether Cargo Trust', 'Helios Aviation Holding', 'Zephyr Freight Shell', 'Stratos Air Charter', 'Orion Sky Logistics'],
rail: ['Eurasia Freight Shell', 'TransCorridor Rail Trust', 'Meridian Intermodal SA', 'Vanguard Track Holding', 'Boreal Cargo Rail']
};
function getOperatorCoverName(ownerId, mode, isPlayerCover) {
const list = OPERATOR_COVER_NAMES[mode] || OPERATOR_COVER_NAMES.sea;
const seed = `${ownerId || 'XX'}|${mode || 'sea'}|${isPlayerCover ? 'P' : 'F'}`;
let h = 0;
for (let i = 0; i < seed.length; i++) h = ((h * 31) + seed.charCodeAt(i)) >>> 0;
return list[h % list.length];
}
function getOperatorSpyOdds(ownerId, opKey, opType) {
const n = state.nations && state.nations[ownerId];
const spySt = (state.operatorEspionage && state.operatorEspionage[opKey]) || null;
const satBonus = (typeof hasInfra === 'function' && hasInfra('satellite_net')) ? 14 : 0;
const cyberBonus = ((state.cyberDefense || 1) - 1) * 4;
const infilBonus = (spySt && (spySt.infiltratedTurns || 0) > 0 && opType !== 'infiltrate') ? 15 : 0;
const secPenalty = (spySt && (spySt.securedTurns || 0) > 0) ? 18 : 0;
const stabDiff = n ? ((state.stats.pib - (n.economy || 50)) * 0.16 - ((n.stability || 50) - 50) * 0.18) : 0;
const base = opType === 'infiltrate' ? 70 : opType === 'sabotage' ? 58 : 52;
return clamp(Math.round(base + satBonus + cyberBonus + infilBonus - secPenalty + stabDiff), 26, 94);
}
function getTransportOperatorProfile(opKey, ownerId, mode, fallbackName, fallbackChampion) {
const isPlayerOp = ownerId === state.playerId;
const compInfo = typeof getTransportCompanyForRoute === 'function'
? getTransportCompanyForRoute(ownerId, ownerId, mode, isPlayerOp)
: null;
const baseCompany = (compInfo && compInfo.baseCompany) || fallbackName || 'Compagnie Internationale';
const company = (compInfo && compInfo.company) || fallbackName || baseCompany;
const charterChampion = (compInfo && compInfo.charterChampion) || fallbackChampion || '';
const championCrashed = Boolean(compInfo && compInfo.championCrashed);
const spyState = (state.operatorEspionage && state.operatorEspionage[opKey]) || null;
const isDisguised = Boolean(spyState && spyState.coverName && ((spyState.hijackedTurns || 0) > 0 || (spyState.coverFlagTurns || 0) > 0));
const routes = Array.isArray(cachedFrameTradeRoutes)
? cachedFrameTradeRoutes.filter(r => r.operatorKey === opKey || (r.operatorOwnerId === ownerId && r.mode === mode))
: [];
let fleetUnits = 0;
let speedSum = 0;
let yieldSum = 0;
const partnerSet = new Set();
for (let i = 0; i < routes.length; i++) {
const r = routes[i];
fleetUnits += Math.max(1, r.count || 1);
speedSum += (r.speedMult || 1);
yieldSum += (r.routeValueMult || 1);
const pId = r.a === ownerId ? r.b : r.a;
if (pId && pId !== ownerId) partnerSet.add(pId);
}
const corridorsCount = routes.length;
const avgSpeedPct = corridorsCount > 0 ? Math.round((speedSum / corridorsCount) * 100) : (spyState && spyState.sabotagedTurns > 0 ? 58 : 100);
const avgYieldPct = corridorsCount > 0 ? Math.round((yieldSum / corridorsCount) * 100) : (spyState && spyState.sabotagedTurns > 0 ? 55 : spyState && spyState.hijackedTurns > 0 ? 72 : 100);
const ownerNat = state.nations && state.nations[ownerId];
let relScore = isPlayerOp
? (55 + (state.stats.stab || 50) * 0.25 + (state.stats.pib || 50) * 0.2)
: (52 + ((ownerNat && ownerNat.stability) || 50) * 0.24 + ((ownerNat && ownerNat.economy) || 50) * 0.2);
if (championCrashed) relScore -= 20;
if (spyState && spyState.sabotagedTurns > 0) relScore -= 32;
if (spyState && spyState.hijackedTurns > 0) relScore -= 14;
if (spyState && spyState.infiltratedTurns > 0) relScore -= 8;
if (spyState && spyState.securedTurns > 0) relScore += 12;
if (spyState && spyState.coverFlagTurns > 0) relScore += 6;
const reliabilityPct = clamp(Math.round(relScore), 18, 99);
const hqDef = COUNTRIES_MAP[ownerId];
const hqName = getNationDisplayName(ownerId);
const hqCapital = (hqDef && hqDef.capital) ? hqDef.capital : ownerId;
const partnerNames = Array.from(partnerSet).slice(0, 4).map(pid => getNationDisplayName(pid));
return {
operatorKey: opKey,
ownerId,
mode,
isPlayerOp,
baseCompany,
company,
isDisguised,
charterChampion,
championCrashed,
spyState,
corridorsCount,
fleetUnits: Math.max(fleetUnits, corridorsCount > 0 ? fleetUnits : 1),
avgSpeedPct,
avgYieldPct,
reliabilityPct,
hqName,
hqCapital,
partnerNames
};
}
function runOperatorEspionageAction(opKey, ownerId, mode, baseName, opType) {
if (!opKey || !ownerId) return;
if (!state.operatorEspionage) state.operatorEspionage = {};
const isPlayerOp = ownerId === state.playerId;
const cur = state.operatorEspionage[opKey] ? { ...state.operatorEspionage[opKey] } : {};
const costMap = { infiltrate: 3, sabotage: 5, hijack: 6, secure: 3, cover: 4 };
const cost = costMap[opType] || 4;
if ((state.stats.bud || 0) < cost) {
if (typeof SFX !== 'undefined' && SFX.bad) SFX.bad();
showToast('Budget insuffisant', `Cette opération requiert ${cost}% de Budget.`, 'danger', '💸', 2600);
return;
}
state.stats.bud = clamp((state.stats.bud || 0) - cost);
const targetNat = state.nations && state.nations[ownerId];
const modeLabel = mode === 'air' ? 'aérienne' : mode === 'rail' ? 'ferroviaire' : 'maritime';
if (isPlayerOp) {
if (opType === 'secure') {
cur.sabotagedTurns = 0;
cur.infiltratedTurns = 0;
cur.hijackedTurns = 0;
if (!(cur.coverFlagTurns > 0)) delete cur.coverName;
cur.securedTurns = 6;
state.operatorEspionage[opKey] = cur;
if (typeof SFX !== 'undefined' && SFX.good) SFX.good();
const msg = `CONTRE-ESPIONNAGE : ${baseName} est sécurisée (+8% vitesse & rendement pendant 6 mois).`;
setTicker(msg);
addChronicle(msg, 'policy');
showToast('Flotte sécurisée', `${baseName} purgée et protégée (6 mois).`, 'good', '🛡️', 2800);
} else if (opType === 'cover') {
const cover = getOperatorCoverName(ownerId, mode, true);
cur.coverFlagTurns = 6;
cur.coverName = cover;
state.operatorEspionage[opKey] = cur;
if (typeof SFX !== 'undefined' && SFX.good) SFX.good();
const msg = `PAVILLON-ÉCRAN : ${baseName} opère désormais sous couverture « ${cover} » (+6% vitesse, 6 mois).`;
setTicker(msg);
addChronicle(msg, 'policy');
showToast('Couverture activée', `${baseName} ➔ ${cover}`, 'info', '🎭', 2800);
}
} else {
const odds = getOperatorSpyOdds(ownerId, opKey, opType);
const success = Math.random() * 100 < odds;
if (Array.isArray(state.mapAnimations)) {
const animIcons = opType === 'sabotage' ? ['🕵️', '💥'] : opType === 'hijack' ? ['🕵️', '🕶️'] : ['🕵️', '📋'];
state.mapAnimations.push({ type: 'contagion', from: state.playerId, to: ownerId, icons: animIcons, ttl: 210, maxTtl: 210 });
}
if (success) {
if (state.trophies) state.trophies.spyOpsWon = (state.trophies.spyOpsWon || 0) + 1;
if (opType === 'infiltrate') {
cur.infiltratedTurns = 5;
state.operatorEspionage[opKey] = cur;
state.stats.pib = clamp((state.stats.pib || 50) + 2);
if (typeof SFX !== 'undefined' && SFX.trade) SFX.trade();
const msg = `ESPIONNAGE LOGISTIQUE : Manifestes de ${baseName} infiltrés (+2% PIB, +15% succès sabotage/détournement).`;
setTicker(msg);
addChronicle(msg, 'policy');
showToast('Manifestes infiltrés', `${baseName} compromise pendant 5 mois.`, 'good', '🕵️', 2800);
} else if (opType === 'sabotage') {
cur.sabotagedTurns = 5;
cur.securedTurns = 0;
state.operatorEspionage[opKey] = cur;
if (targetNat) targetNat.economy = clamp((targetNat.economy || 50) - 2);
if (typeof spawnShockwave === 'function') spawnShockwave(ownerId, '#ef4444', 75);
if (typeof SFX !== 'undefined' && SFX.cyber) SFX.cyber();
const msg = `SABOTAGE LOGISTIQUE : La compagnie ${modeLabel} ${baseName} est paralysée (-42% vitesse, -45% valeur pendant 5 mois) !`;
setTicker(msg);
addChronicle(msg, 'war');
showToast('Flotte sabotée', `${baseName} ralentie (-42%) et fret dégradé.`, 'warn', '💥', 3000);
} else if (opType === 'hijack') {
const cover = getOperatorCoverName(ownerId, mode, false);
cur.hijackedTurns = 6;
cur.securedTurns = 0;
cur.coverName = cover;
state.operatorEspionage[opKey] = cur;
state.stats.bud = clamp((state.stats.bud || 50) + 3);
if (targetNat) targetNat.economy = clamp((targetNat.economy || 50) - 2);
if (typeof spawnShockwave === 'function') spawnShockwave(ownerId, '#a855f7', 82);
if (typeof SFX !== 'undefined' && SFX.good) SFX.good();
const msg = `SOCIÉTÉ-ÉCRAN : ${baseName} passe sous contrôle clandestin « ${cover} » (+3% Bud & siphonnage actif pendant 6 mois) !`;
setTicker(msg);
addChronicle(msg, 'ideology');
showToast('Compagnie détournée', `${baseName} opère sous « ${cover} » (+0,35 Bud/mois).`, 'good', '🕶️', 3200);
}
} else {
if (typeof SFX !== 'undefined' && SFX.bad) SFX.bad();
if (targetNat) {
targetNat.relWithPlayer = clamp((targetNat.relWithPlayer ?? 50) - 8);
targetNat.spyCooldown = Math.max(targetNat.spyCooldown || 0, 2);
}
const msg = `OPÉRATION DÉJOUÉE : Le contre-espionnage de ${getNationDisplayName(ownerId)} a sécurisé ${baseName}.`;
setTicker(msg);
addChronicle(msg, 'danger');
showToast('Espionnage déjoué', `Agents repérés chez ${baseName} (-8% relations).`, 'danger', '🚨', 2800);
}
}
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
if (state.inspectedVehicle && state.inspectedVehicle.operatorKey === opKey) {
const updated = getTransportCompanyForRoute(ownerId, ownerId, mode, isPlayerOp);
if (updated) {
state.inspectedVehicle.operatorName = updated.company;
state.inspectedVehicle.baseOperatorName = updated.baseCompany;
}
}
if (typeof updateAllHUD === 'function') updateAllHUD();
renderInspector();
}
let _inspectorEmptyRendered = false;
function renderInspector() {
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
__BRIDGE__.notifyStateUpdated();
}
const getEl = typeof $id === 'function' ? $id : (x => document.getElementById(x));
const panelEl = getEl('inspector');
const infoEl = getEl('inspector-info');
const actEl = getEl('inspector-actions');
const ctrlWrap = getEl('inspector-controls-wrap');
const tabsEl = getEl('inspector-tabs');
const closeBtn = getEl('btn-close-inspector');
const id = state.inspectedId;
const contId = state.inspectedContinent;
const straitId = state.inspectedStrait;
const vehicle = state.inspectedVehicle;
const infraId = state.inspectedInfra;
const hubId = state.inspectedHub;
const hasSelection = state.started && ((id && id !== state.playerId) || contId || straitId || infraId || hubId || vehicle);
if (panelEl) {
panelEl.classList.toggle('mobile-visible', Boolean(hasSelection));
panelEl.classList.toggle('pc-expand-empty', !hasSelection);
}
document.body.classList.toggle('mob-inspector-open', Boolean(hasSelection && window.innerWidth <= 850));
if (hasSelection && window.innerWidth <= 850) {
if (typeof setBottomSheetCollapsed === 'function') setBottomSheetCollapsed(true);
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (typeof closeMobileMoreSheet === 'function') closeMobileMoreSheet();
if (typeof closeStatPopover === 'function' && state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
}
if (!vehicle) {
_transitFillEl = null;
_transitPctEl = null;
_transitEtaEl = null;
}
if (!hasSelection) {
if (ctrlWrap && ctrlWrap.style.display !== 'none') ctrlWrap.style.display = 'none';
if (closeBtn && closeBtn.style.display !== 'none') closeBtn.style.display = 'none';
if (!_inspectorEmptyRendered) {
if (infoEl) infoEl.innerHTML = `<span style="font-size:13px;color:var(--text-muted)">Touchez ou cliquez l’une des 248 nations et territoires étrangers, un continent ou l’un des 10 détroits stratégiques (⚓) sur le planisphère pour agir.</span>`;
if (actEl) actEl.innerHTML = '';
_inspectorEmptyRendered = true;
}
return;
}
_inspectorEmptyRendered = false;
if (closeBtn && closeBtn.style.display !== 'inline-flex') closeBtn.style.display = 'inline-flex';
if (vehicle) {
const liveRoute = cachedFrameTradeRoutes.find(r =>
r.mode === vehicle.mode &&
((r.a === vehicle.a && r.b === vehicle.b) || (r.a === vehicle.b && r.b === vehicle.a))
);
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) tabsEl.style.display = 'none';
const routeA = liveRoute ? liveRoute.a : vehicle.a;
const routeB = liveRoute ? liveRoute.b : vehicle.b;
const routeMode = liveRoute ? liveRoute.mode : (vehicle.mode || 'sea');
const fromId = vehicle.outbound ? routeA : routeB;
const toId = vehicle.outbound ? routeB : routeA;
const fromDef = COUNTRIES_MAP[fromId];
const toDef = COUNTRIES_MAP[toId];
const fromName = getNationDisplayName(fromId);
const toName = getNationDisplayName(toId);
const isPlayerRoute = liveRoute ? Boolean(liveRoute.isPlayer) : (routeA === state.playerId || routeB === state.playerId);
const ownerId = (liveRoute && liveRoute.operatorOwnerId) || vehicle.operatorOwnerId || (isPlayerRoute ? state.playerId : routeA);
const opKey = (liveRoute && liveRoute.operatorKey) || vehicle.operatorKey || `${ownerId}|${routeMode}`;
const profile = getTransportOperatorProfile(opKey, ownerId, routeMode, vehicle.baseOperatorName || vehicle.operatorName, vehicle.charterChampion);
const spySt = profile.spyState;
const unitSysSpd = (typeof window !== 'undefined' && window.__HEGEMONIE_UNIT_SYSTEM__)
|| (typeof window !== 'undefined' && window.__HEGEMONIE_ENGINE_SETTINGS__?.display?.unitSystem)
|| 'metric';
const fmtRouteSpd = (kmhVal, defaultSeaKnots) => {
if (defaultSeaKnots && unitSysSpd === 'nautical') return `${Math.round(defaultSeaKnots)} kt`;
if (defaultSeaKnots && unitSysSpd === 'metric') return `${Math.round(defaultSeaKnots)} nœuds`;
if (unitSysSpd === 'imperial') return `${Math.round(kmhVal * 0.621371)} mph`;
if (unitSysSpd === 'nautical') return `${Math.round(kmhVal * 0.539957)} kt`;
return `${Math.round(kmhVal)} km/h`;
};
const spdFactor = (liveRoute && liveRoute.speedMult) || (profile.avgSpeedPct / 100);
const modeMeta = routeMode === 'air'
? { ico: '✈️', label: 'Vol Cargo Aérien', sector: 'Fret Aérien International', cls: 'air', spdTxt: fmtRouteSpd(840 * spdFactor, 0) }
: routeMode === 'rail'
? { ico: '🚂', label: 'Train de Fret International', sector: 'Fret Ferroviaire Transfrontalier', cls: 'rail', spdTxt: fmtRouteSpd(115 * spdFactor, 0) }
: { ico: '🚢', label: 'Porte-Conteneurs Maritime', sector: 'Armement & Fret Maritime', cls: 'sea', spdTxt: fmtRouteSpd(21 * 1.852 * spdFactor, 21 * spdFactor) };
const cargoObj = (liveRoute && liveRoute.cargoOverride) || (vehicle && vehicle.cargoOverride) || getCargoManifestForRoute(fromId, toId, routeMode);
const partnerId = isPlayerRoute ? (routeA === state.playerId ? routeB : routeA) : null;
const showCompanyView = Boolean(vehicle.arrived || vehicle.showCompanyPage || !liveRoute);
const spyTags = [];
if (spySt && spySt.hijackedTurns > 0) spyTags.push(`<span class="transit-pill warn">🕶️ Société-écran (${spySt.hijackedTurns}m)</span>`);
if (spySt && spySt.sabotagedTurns > 0) spyTags.push(`<span class="transit-pill bad">💥 Sabotée (${spySt.sabotagedTurns}m)</span>`);
if (spySt && spySt.infiltratedTurns > 0) spyTags.push(`<span class="transit-pill" style="border-color:rgba(167,139,250,0.55);background:rgba(139,92,246,0.18);color:#DDD6FE">🕵️ Infiltrée (${spySt.infiltratedTurns}m)</span>`);
if (spySt && spySt.coverFlagTurns > 0) spyTags.push(`<span class="transit-pill" style="border-color:rgba(56,189,248,0.55);background:rgba(14,165,233,0.18);color:#BAE6FD">🎭 Pavillon couvert (${spySt.coverFlagTurns}m)</span>`);
if (spySt && spySt.securedTurns > 0) spyTags.push(`<span class="transit-pill good">🛡️ Sécurisée (${spySt.securedTurns}m)</span>`);

if (showCompanyView) {
_transitFillEl = null;
_transitPctEl = null;
_transitEtaEl = null;
const arrivalBanner = !liveRoute
? `<span class="op-arrival-badge warn">⚠️ Corridor suspendu · Archive de la compagnie gestionnaire</span>`
: vehicle.arrived
? `<span class="op-arrival-badge good">✅ Trajet arrivé à destination (${escapeHTML(toDef ? toDef.capital : toName)})${vehicle.arrivedAtDate ? ` · ${escapeHTML(vehicle.arrivedAtDate)}` : ''}</span>`
: `<span class="op-arrival-badge info">📡 Transit en cours (${Math.round((vehicle.progress || 0) * 100)}%) · Fiche opérateur</span>`;
const spyEffectSummary = [];
if (spySt && spySt.hijackedTurns > 0) spyEffectSummary.push('🕶️ Détournement actif : +0,35 Bud/mois siphonnés, fret -28%, couverture active sur la carte.');
if (spySt && spySt.sabotagedTurns > 0) spyEffectSummary.push('💥 Sabotage actif : vitesse de la flotte -42%, valeur commerciale -45%.');
if (spySt && spySt.infiltratedTurns > 0) spyEffectSummary.push('🕵️ Manifestes infiltrés : +15% de réussite sur le sabotage et la société-écran.');
if (spySt && spySt.coverFlagTurns > 0) spyEffectSummary.push('🎭 Pavillon-écran : identité nationale masquée sur les corridors (+6% vitesse).');
if (spySt && spySt.securedTurns > 0) spyEffectSummary.push('🛡️ Contre-espionnage actif : +8% vitesse & rendement, protection renforcée.');

infoEl.innerHTML = `
<div class="op-company-page">
  <div class="op-company-top">
    <div class="op-company-ico">${modeMeta.ico}</div>
    <div class="op-company-id">
      <div class="op-company-title-row">
        <strong class="op-company-name">${escapeHTML(profile.company)}</strong>
        <span class="transit-pill ${modeMeta.cls}">${escapeHTML(modeMeta.sector)}</span>
        ${profile.isPlayerOp ? '<span class="transit-pill good">★ Opérateur National</span>' : ''}
        ${spyTags.join('')}
      </div>
      <div class="op-company-sub">
        ${profile.isDisguised ? `<span style="color:#FDE047">Couverture active · Raison sociale réelle : <span style="text-decoration:line-through;opacity:0.8">${escapeHTML(profile.baseCompany)}</span></span> · ` : ''}
        <span>🏛️ Siège : <strong>${escapeHTML(profile.hqName)}</strong> (${escapeHTML(profile.hqCapital)})</span>
        ${profile.charterChampion ? `<span>· Affréteur : <strong style="color:${profile.championCrashed ? '#FCA5A5' : '#93C5FD'}">${escapeHTML(profile.charterChampion)}</strong></span>` : ''}
      </div>
    </div>
  </div>
  <div class="op-arrival-strip">
    ${arrivalBanner}
    <span class="op-voyage-summary">${escapeHTML(vehicle.callsign || (liveRoute && liveRoute.callsign) || 'FRET')} · <strong>${escapeHTML(fromName)}</strong> ➔ <strong>${escapeHTML(toName)}</strong> · ${escapeHTML(cargoObj.icon)} ${escapeHTML(cargoObj.label)}${(liveRoute && liveRoute.valueLabel) || vehicle.valueLabel ? ` · ${escapeHTML((liveRoute && liveRoute.valueLabel) || vehicle.valueLabel)}` : ''}</span>
  </div>
  <div class="op-company-kpis">
    <div class="op-company-kpi">
      <span class="op-kpi-lbl">Flotte active</span>
      <strong class="tabular">${profile.fleetUnits} u. · ${profile.corridorsCount} ligne${profile.corridorsCount > 1 ? 's' : ''}</strong>
    </div>
    <div class="op-company-kpi">
      <span class="op-kpi-lbl">Vitesse flotte</span>
      <strong class="tabular" style="color:${profile.avgSpeedPct < 85 ? '#FCA5A5' : profile.avgSpeedPct > 105 ? '#86EFAC' : '#F8FAFC'}">${profile.avgSpeedPct}%</strong>
    </div>
    <div class="op-company-kpi">
      <span class="op-kpi-lbl">Rendement fret</span>
      <strong class="tabular" style="color:${profile.avgYieldPct < 85 ? '#FCA5A5' : profile.avgYieldPct > 105 ? '#86EFAC' : '#F8FAFC'}">${profile.avgYieldPct}%</strong>
    </div>
    <div class="op-company-kpi">
      <span class="op-kpi-lbl">Fiabilité</span>
      <strong class="tabular" style="color:${profile.reliabilityPct < 50 ? '#FCA5A5' : profile.reliabilityPct >= 75 ? '#86EFAC' : '#FDE047'}">${profile.reliabilityPct}%</strong>
    </div>
  </div>
  ${profile.partnerNames.length > 0 ? `<div class="op-company-hubs">🌐 Escales & partenaires gérés : <strong>${escapeHTML(profile.partnerNames.join(' · '))}</strong></div>` : ''}
  ${spyEffectSummary.length > 0 ? `<div class="op-spy-banner">${spyEffectSummary.map(s => `<div>${escapeHTML(s)}</div>`).join('')}</div>` : `<div class="op-spy-hint">🕵️ Renseignement : vous pouvez ${profile.isPlayerOp ? 'sécuriser cette compagnie ou la placer sous pavillon-écran.' : 'infiltrer, saboter ou détourner cette compagnie sous société-écran.'}</div>`}
</div>
`;
actEl.innerHTML = '';
if (profile.isPlayerOp) {
const btnSec = document.createElement('button');
btnSec.className = 'btn-map-act primary';
btnSec.textContent = '🛡️ Contre-espionnage (-3% Bud)';
btnSec.onclick = () => {
SFX.click();
runOperatorEspionageAction(opKey, ownerId, routeMode, profile.baseCompany, 'secure');
};
actEl.appendChild(btnSec);
const btnCov = document.createElement('button');
btnCov.className = 'btn-map-act op-spy-act';
btnCov.textContent = '🎭 Pavillon-écran (-4% Bud)';
btnCov.onclick = () => {
SFX.click();
runOperatorEspionageAction(opKey, ownerId, routeMode, profile.baseCompany, 'cover');
};
actEl.appendChild(btnCov);
} else {
const infilOdds = getOperatorSpyOdds(ownerId, opKey, 'infiltrate');
const sabOdds = getOperatorSpyOdds(ownerId, opKey, 'sabotage');
const hijOdds = getOperatorSpyOdds(ownerId, opKey, 'hijack');
const btnInf = document.createElement('button');
btnInf.className = 'btn-map-act op-spy-act';
btnInf.textContent = `🕵️ Infiltrer (${infilOdds}% · -3% Bud)`;
btnInf.onclick = () => {
SFX.click();
runOperatorEspionageAction(opKey, ownerId, routeMode, profile.baseCompany, 'infiltrate');
};
actEl.appendChild(btnInf);
const btnSab = document.createElement('button');
btnSab.className = 'btn-map-act war';
btnSab.textContent = `💥 Saboter flotte (${sabOdds}% · -5% Bud)`;
btnSab.onclick = () => {
SFX.click();
runOperatorEspionageAction(opKey, ownerId, routeMode, profile.baseCompany, 'sabotage');
};
actEl.appendChild(btnSab);
const btnHij = document.createElement('button');
btnHij.className = 'btn-map-act op-spy-act';
btnHij.style.borderColor = 'rgba(192, 132, 252, 0.62)';
btnHij.textContent = `🕶️ Société-écran (${hijOdds}% · -6% Bud)`;
btnHij.onclick = () => {
SFX.click();
runOperatorEspionageAction(opKey, ownerId, routeMode, profile.baseCompany, 'hijack');
};
actEl.appendChild(btnHij);
}
if (liveRoute && !vehicle.arrived) {
const btnBack = document.createElement('button');
btnBack.className = 'btn-map-act';
btnBack.textContent = '← Suivi en direct';
btnBack.onclick = () => {
SFX.click();
vehicle.showCompanyPage = false;
renderInspector();
};
actEl.appendChild(btnBack);
} else if (liveRoute && vehicle.arrived) {
const btnResume = document.createElement('button');
btnResume.className = 'btn-map-act primary';
btnResume.textContent = '🔄 Suivre un nouveau trajet';
btnResume.onclick = () => {
SFX.click();
const animOn = gfxSettings.animations && !gfxSettings.reducedMotion;
const basePhase = getRouteCurrentPhase(liveRoute, animOn);
const baseCount = Math.max(1, liveRoute.count || 1);
const vi = Math.min(baseCount - 1, Math.max(0, vehicle.vi || 0));
const curRaw = (basePhase + (vi / baseCount)) % 1;
vehicle.arrived = false;
vehicle.routeInterrupted = false;
vehicle.showCompanyPage = false;
vehicle.lastRawT = curRaw;
vehicle.progress = curRaw;
vehicle.follow = true;
cancelCameraAnim();
wakeMapLoop();
renderInspector();
};
actEl.appendChild(btnResume);
}
const addCompanyNavBtn = (lbl, targetId, openTab = null) => {
const b = document.createElement('button');
b.className = 'btn-map-act';
b.textContent = lbl;
b.onclick = () => {
SFX.click();
state.inspectedVehicle = null;
if (targetId !== state.playerId) {
state.inspectedId = targetId;
state.inspectedStrait = null;
state.inspectedContinent = null;
if (openTab) state.inspTab = openTab;
}
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(targetId, targetId !== state.playerId);
renderInspector();
};
actEl.appendChild(b);
};
if (!profile.isPlayerOp) addCompanyNavBtn(`🏛️ Siège : ${profile.hqName}`, ownerId, 'spy');
addCompanyNavBtn(`🎯 Destination : ${toName}`, toId, null);
return;
}

const stNames = (liveRoute.straitsUsed || []).map(sid => STRAITS_MAP[sid]?.short || sid);
const trNames = (liveRoute.transitCountries || []).map(cid => getNationDisplayName(cid));
const avItems = [
...(liveRoute.avoidedStraits || []).map(sid => `⚓ ${STRAITS_MAP[sid]?.short || sid}`),
...(liveRoute.avoidedCountries || []).map(cid => getNationDisplayName(cid))
];
const evBadgeTxt = (liveRoute.eventLabels && liveRoute.eventLabels.length > 0) ? liveRoute.eventLabels.join(' · ') : '';
const progPct = Math.max(0, Math.min(100, Math.round((vehicle.progress || 0.5) * 100)));
const etaSec = liveRoute.speed > 0 ? Math.max(1, Math.round(((1 - (vehicle.progress || 0.5)) / liveRoute.speed) / 1000)) : 12;
const statusCls = liveRoute.blockedByStrait ? 'bad' : liveRoute.statusTone === 'good' ? 'good' : liveRoute.statusTone === 'warn' ? 'warn' : modeMeta.cls;
infoEl.innerHTML = `
<div style="width:44px;height:30px;border-radius:8px;background:rgba(56,189,248,0.18);border:1px solid rgba(100,210,255,0.44);display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${modeMeta.ico}</div>
<div class="transit-card">
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<strong style="font-size:14px">${escapeHTML(modeMeta.label)} · <span class="tabular" style="color:#93C5FD">${escapeHTML(vehicle.callsign || liveRoute.callsign)}</span></strong>
                ${profile.company ? `<span class="transit-pill" style="border-color:rgba(253,224,71,0.48);background:rgba(253,224,71,0.14);color:#FEF08A">🏢 ${escapeHTML(profile.company)}${liveRoute.charterChampion ? ` (${escapeHTML(liveRoute.charterChampion)})` : ''}</span>` : ''}
<span class="transit-pill ${statusCls}">${escapeHTML(liveRoute.statusLabel)}</span>
                ${liveRoute.isPlayer ? '<span class="transit-pill good">★ Flotte Nationale</span>' : ''}
                ${liveRoute.rerouted ? '<span class="transit-pill warn">↪️ Itinéraire Dérouté</span>' : ''}
                ${spyTags.join('')}
</div>
<div class="transit-meta-strip">
<span><strong>${escapeHTML(fromName)}</strong> (${escapeHTML(fromDef ? fromDef.capital : fromId)}) ➔ <strong>${escapeHTML(toName)}</strong> (${escapeHTML(toDef ? toDef.capital : toId)})</span>
<span>· ${escapeHTML(cargoObj.icon)} ${escapeHTML(cargoObj.label)}</span>
<span class="tabular">· ${escapeHTML(modeMeta.spdTxt)}</span>
<span class="tabular">· Valeur : ${escapeHTML(liveRoute.valueLabel)}</span>
                ${stNames.length > 0 ? `<span style="color:#93C5FD">· ⚓ Via ${escapeHTML(stNames.join(', '))}</span>` : ''}
                ${trNames.length > 0 ? `<span style="color:#6EE7B7">· 🚂 Transit : ${escapeHTML(trNames.join(' → '))}</span>` : ''}
                ${avItems.length > 0 ? `<span style="color:#FBBF24">· ⛔ Évite : ${escapeHTML(avItems.join(', '))}</span>` : ''}
                ${evBadgeTxt ? `<span style="color:#FCA5A5">· ${escapeHTML(evBadgeTxt)}</span>` : ''}
                ${liveRoute.econLabel ? `<span style="color:${liveRoute.econTone === 'bad' ? '#FCA5A5' : '#6EE78F'}">· ${escapeHTML(liveRoute.econLabel)}</span>` : ''}
</div>
<div class="transit-prog-wrap">
<span>${escapeHTML(fromDef ? fromDef.capital : 'Départ')}</span>
<div class="transit-prog-track"><div class="transit-prog-fill" id="transit-prog-fill" style="width:${progPct}%"></div></div>
<span class="tabular" id="transit-prog-pct" style="color:#F8FAFC;font-weight:700">${progPct}%</span>
<span class="tabular" id="transit-prog-eta" style="color:#93C5FD">~${etaSec}s</span>
</div>
</div>
          `;
_transitFillEl = document.getElementById('transit-prog-fill');
_transitPctEl = document.getElementById('transit-prog-pct');
_transitEtaEl = document.getElementById('transit-prog-eta');
_transitLastDomTs = 0;
actEl.innerHTML = '';
const btnFollow = document.createElement('button');
btnFollow.id = 'btn-follow-vehicle';
btnFollow.className = 'btn-map-act' + (vehicle.follow ? ' primary' : '');
btnFollow.textContent = vehicle.follow ? '🎥 Suivi actif' : '🎥 Suivre';
btnFollow.onclick = () => {
SFX.click();
vehicle.follow = !vehicle.follow;
btnFollow.textContent = vehicle.follow ? '🎥 Suivi actif' : '🎥 Suivre';
btnFollow.classList.toggle('primary', vehicle.follow);
if (vehicle.follow) cancelCameraAnim();
};
actEl.appendChild(btnFollow);
const btnCompany = document.createElement('button');
btnCompany.className = 'btn-map-act op-spy-act';
btnCompany.textContent = '🏢 Entreprise & Espionnage';
btnCompany.onclick = () => {
SFX.click();
vehicle.showCompanyPage = true;
renderInspector();
};
actEl.appendChild(btnCompany);
const addNavBtn = (lbl, targetId, openEcon = false) => {
const b = document.createElement('button');
b.className = 'btn-map-act';
b.textContent = lbl;
b.onclick = () => {
SFX.click();
state.inspectedVehicle = null;
if (targetId !== state.playerId) {
state.inspectedId = targetId;
state.inspectedStrait = null;
state.inspectedContinent = null;
if (openEcon) state.inspTab = 'econ';
}
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(targetId, targetId !== state.playerId);
renderInspector();
};
actEl.appendChild(b);
};
addNavBtn(`📍 Origine : ${fromName}`, fromId, false);
addNavBtn(`🎯 Destination : ${toName}`, toId, false);
if (partnerId) {
const btnPolicy = document.createElement('button');
btnPolicy.className = 'btn-map-act';
btnPolicy.style.borderColor = 'rgba(250, 204, 21, 0.55)';
btnPolicy.textContent = `💸 Douanes & Ciel (${getNationDisplayName(partnerId)})`;
btnPolicy.onclick = () => {
SFX.click();
state.inspectedVehicle = null;
state.inspectedId = partnerId;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspTab = 'econ';
renderInspector();
};
actEl.appendChild(btnPolicy);
}
const blockingNationId = liveRoute.hostileTransitCountry || (liveRoute.avoidedCountries && liveRoute.avoidedCountries[0]) || null;
if (blockingNationId && blockingNationId !== state.playerId && state.nations[blockingNationId]) {
const btnBlkNat = document.createElement('button');
btnBlkNat.className = 'btn-map-act war';
btnBlkNat.textContent = `🚧 Pays bloquant : ${getNationDisplayName(blockingNationId)}`;
btnBlkNat.onclick = () => {
SFX.click();
state.inspectedVehicle = null;
state.inspectedId = blockingNationId;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspTab = 'diplo';
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(blockingNationId, true);
renderInspector();
};
actEl.appendChild(btnBlkNat);
}
if (liveRoute.straitsUsed && liveRoute.straitsUsed.length > 0) {
const stId0 = liveRoute.straitsUsed[0];
const stObj = STRAITS_MAP[stId0];
if (stObj) {
const btnSt = document.createElement('button');
btnSt.className = 'btn-map-act';
btnSt.textContent = `⚓ Détroit : ${stObj.short}`;
btnSt.onclick = () => {
SFX.click();
state.inspectedVehicle = null;
state.inspectedStrait = stId0;
state.inspectedId = null;
state.inspectedContinent = null;
renderInspector();
};
actEl.appendChild(btnSt);
}
}
return;
}
if (straitId) {
const st = getStraitStatus(straitId);
if (!st.def) return;
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) tabsEl.style.display = 'none';
const ripNames = st.riparians.map(rid => state.nations[rid]?.name || rid).join(', ');
const blkTarget = st.blockade ? state.nations[st.blockade.targetId] : null;
infoEl.innerHTML = `
<div style="width:44px;height:30px;border-radius:7px;background:rgba(50,173,230,0.2);border:1px solid rgba(100,210,255,0.48);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0">⚓</div>
<div>
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<span style="font-size:14.5px;font-weight:700">${st.def.name}</span>
<span class="compat-badge ${st.controlled ? 'compat-high' : 'compat-mid'}">${st.controlled ? 'Contrôlé (+1,5 % Bud/mois)' : 'Hors contrôle'}</span>
                ${blkTarget ? `<span class="compat-badge compat-low">🚫 Blocus : ${blkTarget.name} (${st.blockade.turnsLeft}t)</span>` : ''}
</div>
<div style="font-size:12px;color:#64D2FF">${st.def.desc}</div>
<div style="font-size:11.5px;color:var(--text-muted)">Riverains clés : ${ripNames}</div>
</div>
          `;
actEl.innerHTML = '';
if (st.controlled) {
const targets = Object.values(state.nations)
.filter(n => n.id !== state.playerId && !isNationConquered(n) && !n.allyWithPlayer && !n.vassalOf)
.sort((a, b) => ((isAtWarWithPlayer(b.id) ? 100 : 0) + (b.hostileToPlayer ? 40 : 0) + b.economy) - ((isAtWarWithPlayer(a.id) ? 100 : 0) + (a.hostileToPlayer ? 40 : 0) + a.economy))
.slice(0, 4);
targets.forEach(t => {
const btnBlk = document.createElement('button');
btnBlk.className = 'btn-map-act war';
btnBlk.textContent = `⚓🚫 Blocus ${t.name} (-5 % Bud)`;
btnBlk.disabled = state.stats.bud < 5 || (st.blockade && st.blockade.targetId === t.id);
btnBlk.onclick = () => imposeStraitBlockade(straitId, t.id);
actEl.appendChild(btnBlk);
});
} else {
st.riparians.forEach(rid => {
const rn = state.nations[rid];
if (!rn || rn.id === state.playerId) return;
const btnJump = document.createElement('button');
btnJump.className = 'btn-map-act';
btnJump.textContent = `🤝 Diplomatie : ${rn.name}`;
btnJump.onclick = () => {
SFX.click();
state.inspectedStrait = null;
state.inspectedId = rid;
state.inspTab = 'diplo';
renderInspector();
};
actEl.appendChild(btnJump);
});
}
return;
}

if (infraId) {
const c = getInfraCorridorById(infraId);
if (!c) { state.inspectedInfra = null; renderInspector(); return; }
const st = getInfraCorridorStatus(infraId);
const isSab = st.sabotagedTurns > 0;
const isSec = st.securedTurns > 0;
const isTap = st.tappedTurns > 0 && st.tappedBy === state.playerId;
const isUpg = Boolean(st.upgraded);
const isPlayerLinked = c.nations.includes(state.playerId);
const linkedNames = c.nations.map(nid => getNationDisplayName(nid)).join(', ');
const kindLabel = c.kind === 'quantum' ? 'Dorsale Quantique QKD' : c.kind === 'cable' ? 'Câble Fibre Sous-Marin' : c.kind === 'grid' ? 'Super-Réseau HVDC / H₂' : 'Pipeline Énergétique';
const capDisp = c.capacityTbps ? `${Math.round(c.capacityTbps * (isUpg ? 2 : 1))} Tbps${c.kind === 'quantum' ? ' QKD' : ''}` : (c.capacityLabel ? `${c.capacityLabel}${isUpg ? ' ×2' : ''}` : 'Haute capacité');
const repairCost = (state.completedProjects && state.completedProjects.includes('cable_hub')) ? 3 : 6;
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) tabsEl.style.display = 'none';
infoEl.innerHTML = `
<div style="width:44px;height:30px;border-radius:7px;background:${isSab ? 'rgba(255,69,58,0.24)' : isUpg ? 'rgba(250,204,21,0.22)' : 'rgba(56,189,248,0.22)'};border:1px solid ${isSab ? 'rgba(255,69,58,0.58)' : isUpg ? 'rgba(250,204,21,0.62)' : 'rgba(100,210,255,0.48)'};display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0">${c.icon}</div>
<div style="min-width:0">
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<span style="font-size:14.5px;font-weight:700">${escapeHTML(c.name)}</span>
<span class="compat-badge neutral">${escapeHTML(kindLabel)} · ${escapeHTML(capDisp)}</span>
<span class="compat-badge ${isSab ? 'hostile' : isSec ? 'high' : 'neutral'}">${isSab ? `💥 Saboté (${st.sabotagedTurns}t)` : isSec ? `🛡️ Blindé (${st.securedTurns}t)` : '✓ Opérationnel'}</span>
${isUpg ? '<span class="compat-badge high">⭐ Niv. 2 Térabit</span>' : ''}
${isTap ? `<span class="compat-badge" style="background:rgba(168,85,247,0.22);border-color:rgba(192,132,252,0.55);color:#E9D5FF">🕵️ Écoute SIGINT (${st.tappedTurns}t)</span>` : ''}
${c.custom ? '<span class="compat-badge high">🏗️ Souverain</span>' : ''}
</div>
<div style="font-size:12px;color:#cbd5e1;margin-top:2px">${escapeHTML(c.desc)}</div>
<div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">Nations reliées : ${escapeHTML(linkedNames)}${isPlayerLinked ? ' · <strong style="color:#6EE78F">Dividende mensuel actif</strong>' : ''}</div>
</div>`;
actEl.innerHTML = '';
if (!isSab) {
const bUpg = document.createElement('button');
bUpg.className = 'btn-map-act';
bUpg.style.borderColor = isUpg ? 'rgba(48,209,88,0.45)' : 'rgba(250,204,21,0.55)';
bUpg.textContent = isUpg ? '⭐ Déjà modernisé (Niv. 2)' : '⚡ Moderniser Niv. 2 (-9 % Bud)';
bUpg.title = 'Double la capacité du corridor, augmente durablement son dividende mensuel et réduit de moitié la durée des sabotages.';
bUpg.disabled = isUpg || state.stats.bud < 9;
bUpg.onclick = () => {
if (isUpg || state.stats.bud < 9) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 9);
const cur = getInfraCorridorStatus(c.id);
state.infraStatus[c.id] = { ...cur, upgraded: true };
spawnShockwave(c.midXY, '#FACC15', 105);
setTicker(`MODERNISATION TÉRABIT : ${c.name} passe au Niveau 2 (capacité doublée & redondance accrue) !`);
addChronicle(`⚡ MODERNISATION : ${c.icon} ${c.name} porté au Niveau 2 Térabit (capacité ×2, dividendes accrus).`, 'good');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bUpg);

if (c.kind === 'cable' || c.kind === 'quantum') {
const bTap = document.createElement('button');
bTap.className = 'btn-map-act';
bTap.style.borderColor = 'rgba(192,132,252,0.55)';
bTap.textContent = isTap ? `🕵️ Écoute active (${st.tappedTurns}t)` : '🕵️ Mise sur écoute SIGINT (-6 % Bud)';
bTap.title = 'Installe une sonde optique furtive (6 tours) : +0,55 % PIB/mois, accélère la R&D active (-1 mois) et renseignement continu.';
bTap.disabled = isTap || state.stats.bud < 6;
bTap.onclick = () => {
if (isTap || state.stats.bud < 6) return;
SFX.cyber();
state.stats.bud = clamp(state.stats.bud - 6);
const cur = getInfraCorridorStatus(c.id);
state.infraStatus[c.id] = { ...cur, tappedTurns: 6, tappedBy: state.playerId };
if (state.research && state.research.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft--;
}
spawnShockwave(c.midXY, '#C084FC', 95);
setTicker(`OPÉRATION SIGINT : Sonde optique furtive déployée sur ${c.name} (6 tours · renseignement & R&D accélérée).`);
addChronicle(`🕵️ ÉCOUTE SOUS-MARINE : Sonde SIGINT installée sur ${c.name} pendant 6 tours.`, 'policy');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bTap);
}

const bSec = document.createElement('button');
bSec.className = 'btn-map-act';
bSec.textContent = isSec ? `🛡️ Déjà blindé (${st.securedTurns}t)` : '🛡️ Patrouille & Blindage (-5 % Bud)';
bSec.disabled = isSec || state.stats.bud < 5;
bSec.onclick = () => {
if (isSec || state.stats.bud < 5) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 5);
const cur = getInfraCorridorStatus(c.id);
state.infraStatus[c.id] = { ...cur, sabotagedTurns: 0, securedTurns: 6, by: state.playerId };
spawnShockwave(c.midXY, '#30D158', 90);
setTicker(`SÉCURISATION : ${c.name} protégé contre tout sabotage pendant 6 tours.`);
addChronicle(`Patrouille navale et cyber déployée sur ${c.name} (6 tours).`, 'policy');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bSec);

const bSab = document.createElement('button');
bSab.className = 'btn-map-act war';
bSab.textContent = '💥 Saboter le Corridor (-7 % Bud)';
bSab.disabled = state.stats.bud < 7;
bSab.onclick = () => {
if (state.stats.bud < 7) return;
SFX.cyber();
state.stats.bud = clamp(state.stats.bud - 7);
const cur = getInfraCorridorStatus(c.id);
const dur = cur.upgraded ? 3 : 4;
state.infraStatus[c.id] = { ...cur, sabotagedTurns: dur, securedTurns: 0, by: state.playerId };
const cyberDef = state.cyberDefense || 1;
const abyssMult = (typeof hasTech === 'function' && hasTech('mil_abyss')) ? 0.55 : 1.0;
const detected = Math.random() < Math.max(0.12, (0.55 - (cyberDef - 1) * 0.09) * abyssMult);
c.nations.forEach(nid => {
if (nid === state.playerId) return;
const tn = state.nations[nid];
if (!tn || isNationConquered(tn)) return;
tn.economy = clamp(tn.economy - 7);
tn.budget = clamp((tn.budget ?? 50) - 6);
if (detected) {
tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) - 16);
tn.hostileToPlayer = true;
}
});
adjustDefconTension(detected ? 4 : 2);
spawnShockwave(c.midXY, '#FF453A', 110);
const msg = `💥 INFRASTRUCTURE SABOTÉE : ${c.name} coupé pendant ${dur} tours${detected ? ' (Attribution diplomatique détectée !)' : ' (Opération furtive non attribuée)'}.`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle('GUERRE HYBRIDE', `Sabotage mystérieux sur ${c.name}`, `Des explosions sous-marines ont sectionné ${c.name}, ralentissant les flux commerciaux et énergétiques de ${linkedNames}.`, true);
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bSab);
} else {
const bRep = document.createElement('button');
bRep.className = 'btn-map-act';
bRep.textContent = `🔧 Réparer par Navire Câblier (-${repairCost} % Bud)`;
bRep.disabled = state.stats.bud < repairCost;
bRep.onclick = () => {
if (state.stats.bud < repairCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - repairCost);
const cur = getInfraCorridorStatus(c.id);
state.infraStatus[c.id] = { ...cur, sabotagedTurns: 0, securedTurns: 3, by: null };
spawnShockwave(c.midXY, '#30D158', 95);
setTicker(`INFRASTRUCTURE RÉPARÉE : ${c.name} rétabli en urgence !`);
addChronicle(`Réparation d’urgence achevée sur ${c.name}.`, 'good');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bRep);
}
if (c.custom && c.owner === state.playerId) {
const bDel = document.createElement('button');
bDel.className = 'btn-map-act';
bDel.style.borderColor = 'rgba(248,113,113,0.45)';
bDel.textContent = '🗑️ Démanteler';
bDel.onclick = () => {
state.customInfra = (state.customInfra || []).filter(x => x.id !== c.id);
delete state.infraStatus[c.id];
state.inspectedInfra = null;
SFX.click();
setTicker(`CORRIDOR DÉMANTELÉ : ${c.name} a été retiré du réseau.`);
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bDel);
}
return;
}

if (hubId) {
const hub = typeof getTradeHubById === 'function' ? getTradeHubById(hubId) : null;
if (!hub) { state.inspectedHub = null; renderInspector(); return; }
const ls = computeHubLogisticsStats(hub);
const st = ls.st;
const isSea = hub.kind === 'sea';
const isAir = hub.kind === 'air';
const icon = isSea ? '🏗️' : isAir ? '✈️' : '🚂';
const typeLabel = isSea ? 'Port Maritime & Logistique' : isAir ? 'Hub Aérien Cargo' : 'Terminal Fret Ferroviaire';
const unitWord = isSea ? 'navires' : isAir ? 'vols' : 'convois';
const berthWord = isSea ? 'quais' : isAir ? 'pistes' : 'voies';
const isDisrupted = Boolean(ls.blockedCount > 0 || st.disruptedTurns > 0);
const ownerName = getNationDisplayName(hub.nationId);
const lvl2Badge = isSea ? '⭐ Niv. 2 Eau Profonde' : isAir ? '⭐ Niv. 2 Piste Long-Courrier' : '⭐ Niv. 2 Intermodal';
const lvl3Badge = isSea ? '👑 Niv. 3 Méga-Port' : isAir ? '👑 Niv. 3 Méga-Hub Aérien' : '👑 Niv. 3 Méga-Terminal Rail';
const lvlLabel = st.level >= 3 ? lvl3Badge : st.level === 2 ? lvl2Badge : 'Niv. 1 Standard';
const zoneLabel = isSea ? 'Zone Franche' : isAir ? 'Zone Cargo Franche' : 'Port Sec & Zone Franche';
const fluidTone = ls.fluidityPct >= 80 ? 'good' : ls.fluidityPct >= 55 ? 'warn' : 'danger';
const satTone = ls.saturationPct >= 88 ? 'danger' : ls.saturationPct >= 65 ? 'warn' : 'info';
const partnerLinks = (hub.partners || []).slice(0, 6).map(pid => escapeHTML(getNationDisplayName(pid))).join(', ');
const straitLinks = (ls.straits || []).map(sid => escapeHTML(STRAITS_MAP[sid]?.short || sid)).join(' · ');
const opLinks = (hub.operators || []).map(o => escapeHTML(o)).join(' · ');
const qInfo = ls.qualityTier || { score: ls.quality || 60, label: 'Standard', icon: '✓', tone: 'normal', color: '#E2E8F0' };
const qTone = qInfo.tone === 'good' ? 'good' : qInfo.tone === 'info' ? 'info' : qInfo.tone === 'warn' ? 'warn' : qInfo.tone === 'danger' ? 'danger' : '';
const travelSign = (ls.travelImpactPct || 0) >= 0 ? '+' : '';
const pibSign = ls.monthlyPib >= 0 ? '+' : '';
const budSign = ls.monthlyBud >= 0 ? '+' : '';
const econColor = (ls.monthlyPib + ls.monthlyBud) >= 0 ? '#6EE78F' : '#FCA5A5';
const affCorps = Array.isArray(ls.affectedCompanies) && ls.affectedCompanies.length > 0
? ls.affectedCompanies.map(c => escapeHTML(c.name)).join(', ')
: '';
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) tabsEl.style.display = 'none';
infoEl.innerHTML = `
<div style="width:100%;display:flex;flex-direction:column;gap:8px">
  <div style="display:flex;align-items:flex-start;gap:10px">
    <div style="width:42px;height:34px;border-radius:9px;background:${isDisrupted ? 'rgba(255,69,58,0.22)' : ls.owned ? 'rgba(250,204,21,0.20)' : 'rgba(56,189,248,0.20)'};border:1px solid ${isDisrupted ? 'rgba(255,69,58,0.58)' : ls.owned ? 'rgba(250,204,21,0.58)' : 'rgba(56,189,248,0.48)'};display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">${icon}</div>
    <div style="min-width:0;flex:1">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
        <span style="font-size:14.5px;font-weight:800;color:#F8FAFC">${escapeHTML(hub.name)}</span>
        <span class="compat-badge ${ls.owned ? 'high' : 'neutral'}">${ls.owned ? '★ Souverain' : escapeHTML(ownerName)}</span>
        <span class="compat-badge neutral">${lvlLabel}</span>
        <span class="compat-badge ${qInfo.tone === 'good' || qInfo.tone === 'info' ? 'high' : qInfo.tone === 'danger' ? 'hostile' : 'neutral'}">${qInfo.icon} Qualité ${ls.quality} % (${qInfo.label})</span>
        ${st.freeZone ? `<span class="compat-badge high">🏛️ ${zoneLabel}</span>` : ''}
        ${st.securedTurns > 0 ? `<span class="compat-badge high">🛡️ Sécurisé (${st.securedTurns}t)</span>` : ''}
        ${st.disruptedTurns > 0 ? `<span class="compat-badge hostile">💥 Perturbé (${st.disruptedTurns}t)</span>` : (ls.blockedCount > 0 ? `<span class="compat-badge hostile">🚫 Blocus (${ls.blockedCount} ligne${ls.blockedCount > 1 ? 's' : ''})</span>` : '')}
      </div>
      <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">${typeLabel}${ls.owned ? ` · <strong style="color:${econColor}">${pibSign}${ls.monthlyPib.toFixed(2).replace('.', ',')} % PIB/m · ${budSign}${ls.monthlyBud.toFixed(2).replace('.', ',')} % Bud/m</strong>` : ''}</div>
    </div>
  </div>
  <div class="mil-kpi-grid">
    <div class="mil-kpi-card ${qTone}">
      <span class="mil-kpi-lbl">Qualité Infra</span>
      <strong class="mil-kpi-val tabular" style="color:${qInfo.color}">${ls.quality} %</strong>
      <span class="mil-kpi-sub">Voyages ${travelSign}${ls.travelImpactPct} %</span>
    </div>
    <div class="mil-kpi-card info">
      <span class="mil-kpi-lbl">Tonnage / Flux</span>
      <strong class="mil-kpi-val tabular" style="font-size:13px">${ls.throughputText}</strong>
      <span class="mil-kpi-sub">${st.freeZone ? `${zoneLabel} +22%` : `Capacité Niv. ${st.level}`}</span>
    </div>
    <div class="mil-kpi-card ${fluidTone}">
      <span class="mil-kpi-lbl">Fluidité</span>
      <strong class="mil-kpi-val tabular">${ls.fluidityPct} %</strong>
      <span class="mil-kpi-sub">${ls.reroutedCount > 0 ? `${ls.reroutedCount} déroutée(s)` : 'Flux nominal'}</span>
    </div>
    <div class="mil-kpi-card ${satTone}">
      <span class="mil-kpi-lbl">Saturation</span>
      <strong class="mil-kpi-val tabular">${ls.saturationPct} %</strong>
      <span class="mil-kpi-sub tabular">${ls.vesselCount}/${ls.berthCapacity} ${berthWord}</span>
    </div>
  </div>
  <div style="font-size:11.5px;color:#CBD5E1;display:flex;flex-direction:column;gap:2px">
    ${affCorps ? `<div>🏭 <strong>Entreprises impactées :</strong> <span style="color:${qInfo.color}">${affCorps}</span></div>` : ''}
    ${partnerLinks ? `<div>↔ <strong>${isSea ? 'Escales reliées' : isAir ? 'Liaisons aériennes' : 'Gares reliées'} :</strong> ${partnerLinks}${hub.partners.length > 6 ? '…' : ''}</div>` : ''}
    ${opLinks ? `<div>🏢 <strong>Opérateurs :</strong> <span style="color:#FDE68A">${opLinks}</span></div>` : ''}
    ${straitLinks ? `<div>⚓ <strong>Détroits empruntés :</strong> <span style="color:#93C5FD">${straitLinks}</span></div>` : ''}
  </div>
</div>`;
actEl.innerHTML = '';

if (ls.owned) {
// 0. Moderniser / Entretenir la qualité du port / aéroport / terminal
const maintCost = 4;
const isMaxQuality = st.quality >= 98;
const bMaint = document.createElement('button');
bMaint.className = 'btn-map-act';
bMaint.style.borderColor = st.quality < 50 ? 'rgba(248,113,113,0.75)' : isMaxQuality ? 'rgba(48,209,88,0.45)' : 'rgba(56,189,248,0.62)';
bMaint.textContent = isMaxQuality
? '✨ Qualité Optimale (100 %)'
: `🔧 Moderniser & Entretenir (+18 % Qualité · -${maintCost} % Bud)`;
bMaint.title = 'Améliore directement la qualité des infrastructures : accélère les voyages, dope les entreprises dépendantes et augmente le PIB et le Budget mensuels.';
bMaint.disabled = isMaxQuality || state.stats.bud < maintCost;
bMaint.onclick = () => {
if (st.quality >= 98 || state.stats.bud < maintCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - maintCost);
if (!state.portStatus) state.portStatus = {};
const nextQ = Math.min(100, (st.quality || 55) + 18);
state.portStatus[hub.id] = { ...st, quality: nextQ, lastMaintTurn: state.turn };
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#38BDF8', 85);
setTicker(`🔧 MODERNISATION : ${hub.name} passe à ${nextQ} % de qualité (voyages accélérés, entreprises et PIB renforcés) !`);
addChronicle(`🔧 Modernisation de ${hub.name} : qualité portée à ${nextQ} % (flux, entreprises & recettes PIB/Budget améliorés).`, 'good');
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bMaint);

// 1. Upgrade hub level (Niv. 1 -> 2 -> 3)
const nextLvl = st.level + 1;
const upgCost = st.level === 1 ? 7 : 12;
const upgMaxText = isSea
? '👑 Méga-Port Niv. 3 (Max)'
: isAir
? '👑 Méga-Hub Aérien Niv. 3 (Max)'
: '👑 Méga-Terminal Rail Niv. 3 (Max)';
const upgLvl2Text = isSea
? `🏗️ Agrandir Eau Profonde Niv. 2 (-${upgCost} % Bud)`
: isAir
? `✈️ Piste Long-Courrier & Cargo Niv. 2 (-${upgCost} % Bud)`
: `🚂 Terminal Intermodal Grande Capacité Niv. 2 (-${upgCost} % Bud)`;
const upgLvl3Text = isSea
? `👑 Méga-Port Automatisé Niv. 3 (-${upgCost} % Bud)`
: isAir
? `👑 Méga-Hub Aérien Automatisé Niv. 3 (-${upgCost} % Bud)`
: `👑 Méga-Terminal Ferroviaire Automatisé Niv. 3 (-${upgCost} % Bud)`;
const upgTierName = nextLvl === 3
? (isSea ? 'Méga-Port automatisé' : isAir ? 'Méga-Hub aérien automatisé' : 'Méga-Terminal ferroviaire automatisé')
: (isSea ? 'Terminal en eau profonde' : isAir ? 'Piste long-courrier & fret lourd' : 'Terminal intermodal grande capacité');
const bUpg = document.createElement('button');
bUpg.className = 'btn-map-act';
bUpg.style.borderColor = st.level >= 3 ? 'rgba(48,209,88,0.45)' : 'rgba(250,204,21,0.58)';
bUpg.textContent = st.level >= 3 ? upgMaxText : nextLvl === 2 ? upgLvl2Text : upgLvl3Text;
bUpg.title = isSea
? 'Augmente le nombre de quais, décongestionne le trafic, améliore la qualité (+15 %) et accroît les recettes mensuelles.'
: isAir
? 'Augmente le nombre de pistes cargo, améliore la qualité (+15 %), fluidifie les rotations aériennes et accroît les recettes mensuelles.'
: 'Augmente le nombre de voies de triage, améliore la qualité (+15 %), accélère le fret ferroviaire et accroît les recettes mensuelles.';
bUpg.disabled = st.level >= 3 || state.stats.bud < upgCost;
bUpg.onclick = () => {
if (st.level >= 3 || state.stats.bud < upgCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - upgCost);
if (!state.portStatus) state.portStatus = {};
const boostedQ = Math.min(100, (st.quality || 55) + (nextLvl === 3 ? 18 : 14));
state.portStatus[hub.id] = { ...st, level: nextLvl, quality: boostedQ };
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#FACC15', 95);
const extHead = isSea ? 'EXTENSION PORTUAIRE' : isAir ? 'EXTENSION AÉROPORTUAIRE' : 'EXTENSION FERROVIAIRE';
const extTail = isSea ? '+capacité, qualité & dividendes maritimes' : isAir ? '+pistes cargo, qualité & fret aérien' : '+voies intermodales, qualité & fret ferroviaire';
setTicker(`${extHead} : ${hub.name} modernisé au Niveau ${nextLvl} (${extTail}) !`);
addChronicle(`${icon} ${hub.name} porté au Niveau ${nextLvl} (${upgTierName}, qualité ${boostedQ} %).`, 'good');
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bUpg);

// 2. Free Trade / Cargo / Dry-Port Zone
const bZone = document.createElement('button');
bZone.className = 'btn-map-act';
bZone.style.borderColor = st.freeZone ? 'rgba(48,209,88,0.45)' : 'rgba(56,189,248,0.52)';
bZone.textContent = st.freeZone
? `🏛️ ${zoneLabel} Active ✓`
: isSea
? '🏛️ Créer Zone Franche (-5 % Bud)'
: isAir
? '🏛️ Créer Zone Cargo Franche (-5 % Bud)'
: '🏛️ Créer Port Sec & Zone Franche (-5 % Bud)';
bZone.title = `Exonération douanière ciblée : +22 % de tonnage traité, +6 % qualité, +3 ${berthWord} et +PIB/Budget mensuel.`;
bZone.disabled = st.freeZone || state.stats.bud < 5;
bZone.onclick = () => {
if (st.freeZone || state.stats.bud < 5) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 5);
if (!state.portStatus) state.portStatus = {};
state.portStatus[hub.id] = { ...st, freeZone: true, quality: Math.min(100, (st.quality || 55) + 6) };
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#38BDF8', 85);
const zoneHead = isSea ? 'ZONE FRANCHE PORTUAIRE' : isAir ? 'ZONE FRANCHE AÉROPORTUAIRE' : 'ZONE FRANCHE FERROVIAIRE';
setTicker(`${zoneHead} : ${hub.name} devient un hub douanier prioritaire (+22 % flux, +6 % qualité) !`);
addChronicle(`🏛️ ${zoneLabel} inaugurée à ${hub.name} (+22 % trafic & croissance commerciale).`, 'policy');
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bZone);

// 3. Hub Security Patrol
const bSec = document.createElement('button');
bSec.className = 'btn-map-act';
bSec.textContent = st.securedTurns > 0
? (isSea ? `🛡️ Garde-Côtes actifs (${st.securedTurns}t)` : isAir ? `🛡️ Défense aérienne active (${st.securedTurns}t)` : `🛡️ Sécurité ferroviaire active (${st.securedTurns}t)`)
: st.disruptedTurns > 0
? '🔧 Débloquer & Sécuriser (-4 % Bud)'
: isSea
? '🛡️ Garde-Côtes & Sécurité (-4 % Bud)'
: isAir
? '🛡️ Contrôle & Défense Aérienne (-4 % Bud)'
: '🛡️ Sécurité Ferroviaire & Douanes (-4 % Bud)';
bSec.title = isSea
? 'Sécurise le port pendant 6 tours, lève toute perturbation locale et améliore la fluidité (+6 %).'
: isAir
? 'Sécurise l’aéroport et l’espace aérien pendant 6 tours, lève toute perturbation locale et améliore la fluidité (+6 %).'
: 'Sécurise le terminal et les voies pendant 6 tours, lève toute perturbation locale et améliore la fluidité (+6 %).';
bSec.disabled = (st.securedTurns > 0 && st.disruptedTurns <= 0) || state.stats.bud < 4;
bSec.onclick = () => {
if ((st.securedTurns > 0 && st.disruptedTurns <= 0) || state.stats.bud < 4) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
if (!state.portStatus) state.portStatus = {};
state.portStatus[hub.id] = { ...st, securedTurns: 6, disruptedTurns: 0 };
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#30D158', 80);
const secHead = isSea ? 'SÉCURITÉ PORTUAIRE' : isAir ? 'SÉCURITÉ AÉROPORTUAIRE' : 'SÉCURITÉ FERROVIAIRE';
const secForce = isSea ? 'Garde-côtes déployés' : isAir ? 'Défense aérienne & contrôle renforcés' : 'Brigades ferroviaires déployées';
setTicker(`${secHead} : ${secForce} à ${hub.name} (6 tours · fluidité +6 %).`);
addChronicle(`🛡️ Sécurisation ${isSea ? 'maritime' : isAir ? 'aérienne' : 'ferroviaire'} déployée sur ${hub.name} pendant 6 tours.`, 'policy');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bSec);

// 4. Wartime Supply Bridge (when player is at war)
const activePlWar = Array.isArray(state.wars) ? state.wars.find(w => !w.isAIvsAI && (w.attacker === state.playerId || w.defender === state.playerId)) : null;
if (activePlWar) {
const usedThisTurn = st.lastSupplyTurn === state.turn;
const bWarSup = document.createElement('button');
bWarSup.className = 'btn-map-act';
bWarSup.style.borderColor = 'rgba(251,191,36,0.58)';
bWarSup.textContent = usedThisTurn
? (isAir ? '✈️ Pont aérien envoyé ce tour' : isSea ? '📦 Convoi maritime envoyé ce tour' : '🚂 Convoi ferroviaire envoyé ce tour')
: isAir
? '✈️ Pont Aérien Front (+15 % Ravit · -4 % Bud)'
: isSea
? '📦 Pont Maritime Front (+15 % Ravit · -4 % Bud)'
: '🚂 Train Logistique Front (+15 % Ravit · -4 % Bud)';
bWarSup.disabled = usedThisTurn || state.stats.bud < 4;
bWarSup.onclick = () => {
if (usedThisTurn || state.stats.bud < 4) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 4);
activePlWar.supply = clamp((activePlWar.supply ?? 80) + 15, 0, 100);
if (!state.portStatus) state.portStatus = {};
state.portStatus[hub.id] = { ...st, lastSupplyTurn: state.turn };
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#FBBF24', 90);
const supHead = isAir ? 'PONT AÉRIEN' : isSea ? 'PONT LOGISTIQUE' : 'CONVOI FERROVIAIRE';
setTicker(`${supHead} : ${hub.name} achemine un ravitaillement prioritaire (+15 % ravitaillement militaire) !`);
addChronicle(`${isAir ? '✈️' : isSea ? '📦' : '🚂'} Ravitaillement militaire expédié depuis ${hub.name} (+15 % ravitaillement du front).`, 'good');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bWarSup);
}
} else {
// Foreign Hub Actions
const targetNat = state.nations[hub.nationId];
const bBackCountry = document.createElement('button');
bBackCountry.className = 'btn-map-act';
bBackCountry.textContent = `← Fiche : ${ownerName}`;
bBackCountry.onclick = () => {
SFX.click();
state.inspectedHub = null;
state.inspectedId = hub.nationId;
state.inspTab = 'diplo';
renderInspector();
markMapDirty();
};
actEl.appendChild(bBackCountry);

const bDiplo = document.createElement('button');
bDiplo.className = 'btn-map-act';
bDiplo.textContent = `💸 Commerce & Douanes : ${ownerName}`;
bDiplo.onclick = () => {
SFX.click();
state.inspectedHub = null;
state.inspectedId = hub.nationId;
state.inspTab = 'econ';
renderInspector();
markMapDirty();
};
actEl.appendChild(bDiplo);

const inWarWithOwner = Array.isArray(state.wars) && state.wars.some(w => !w.isAIvsAI && (w.attacker === hub.nationId || w.defender === hub.nationId));
if (targetNat && !inWarWithOwner && !targetNat.tradeEmbargo) {
const bAccord = document.createElement('button');
bAccord.className = 'btn-map-act';
bAccord.style.borderColor = 'rgba(56,189,248,0.52)';
bAccord.textContent = targetNat.tradeWithPlayer
? (isSea ? '🏗️ Accord d’Escale Prioritaire (-4 % Bud)' : isAir ? '✈️ Accord de Créneaux Aériens (-4 % Bud)' : '🚂 Accord de Transit Ferroviaire (-4 % Bud)')
: (isSea ? '🤝 Ouvrir Ligne Portuaire (-4 % Bud)' : isAir ? '🤝 Ouvrir Corridor Aérien (-4 % Bud)' : '🤝 Ouvrir Corridor Ferroviaire (-4 % Bud)');
bAccord.title = isSea
? 'Améliore les relations (+8) et renforce les liaisons portuaires commerciales.'
: isAir
? 'Améliore les relations (+8) et renforce les liaisons cargo aériennes.'
: 'Améliore les relations (+8) et renforce les corridors de fret ferroviaire.';
bAccord.disabled = state.stats.bud < 4;
bAccord.onclick = () => {
if (state.stats.bud < 4) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
targetNat.relWithPlayer = clamp((targetNat.relWithPlayer ?? 50) + 8);
if (!targetNat.tradeWithPlayer) targetNat.tradeWithPlayer = true;
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#38BDF8', 85);
const accHead = isSea ? 'ACCORD PORTUAIRE' : isAir ? 'ACCORD AÉROPORTUAIRE' : 'ACCORD FERROVIAIRE';
const accDesc = isSea ? 'Escales prioritaires signées' : isAir ? 'Créneaux aériens prioritaires signés' : 'Droits de transit ferroviaire signés';
setTicker(`${accHead} : ${accDesc} avec ${hub.name} (${ownerName}) !`);
addChronicle(`${icon} Accord ${isSea ? 'portuaire' : isAir ? 'aéroportuaire' : 'ferroviaire'} signé avec ${hub.name} (${ownerName}) : relations +8.`, 'good');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bAccord);
}

if (targetNat && (inWarWithOwner || (targetNat.relWithPlayer ?? 50) < 40)) {
const bDisrupt = document.createElement('button');
bDisrupt.className = 'btn-map-act war';
bDisrupt.textContent = st.disruptedTurns > 0
? `💥 Logistique perturbée (${st.disruptedTurns}t)`
: '🕵️ Perturber la Logistique (-6 % Bud)';
bDisrupt.title = isSea
? 'Cyber-perturbation des grues et douanes pendant 4 tours : réduit la fluidité du port et l’économie ennemie.'
: isAir
? 'Cyber-perturbation des radars et du fret cargo pendant 4 tours : réduit la fluidité aérienne et l’économie ennemie.'
: 'Cyber-perturbation des aiguillages et du triage pendant 4 tours : réduit la fluidité ferroviaire et l’économie ennemie.';
bDisrupt.disabled = st.disruptedTurns > 0 || state.stats.bud < 6;
bDisrupt.onclick = () => {
if (st.disruptedTurns > 0 || state.stats.bud < 6) return;
SFX.cyber();
state.stats.bud = clamp(state.stats.bud - 6);
if (!state.portStatus) state.portStatus = {};
state.portStatus[hub.id] = { ...st, disruptedTurns: 4, securedTurns: 0 };
targetNat.economy = clamp((targetNat.economy ?? 50) - 5);
if (inWarWithOwner) {
const fw = state.wars.find(w => !w.isAIvsAI && (w.attacker === hub.nationId || w.defender === hub.nationId));
if (fw) fw.enemySupply = clamp((fw.enemySupply ?? 80) - 12, 0, 100);
}
if (typeof spawnShockwave === 'function') spawnShockwave([hub.x, hub.y], '#FF453A', 95);
const disHead = isSea ? 'PERTURBATION PORTUAIRE' : isAir ? 'PERTURBATION AÉROPORTUAIRE' : 'PERTURBATION FERROVIAIRE';
const disTarget = isSea ? 'Les quais' : isAir ? 'Les pistes cargo' : 'Les voies de triage';
setTicker(`${disHead} : ${disTarget} de ${hub.name} (${ownerName}) sont paralysés pendant 4 tours !`);
addChronicle(`💥 Cyber-perturbation logistique sur ${hub.name} (${ownerName}) pendant 4 tours.`, 'war');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(bDisrupt);
}
}
return;
}

if (contId && (!id || id === state.playerId)) {
const st = getContinentStatus(contId);
const cDef = st.def;
if (!cDef) return;
const council = CONTINENTAL_COUNCILS_MAP[cDef.councilId] || null;
const councilCd = council ? ((state.councilCooldowns && state.councilCooldowns[council.id]) || 0) : 0;
const councilAccess = council ? getNationCouncilAccess(state.playerId, council.id) : null;
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) tabsEl.style.display = 'none';
infoEl.innerHTML = `
<div style="width:44px;height:30px;border-radius:7px;background:rgba(10,132,255,0.2);border:1px solid rgba(100,210,255,0.4);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0">${council ? council.icon : '🌍'}</div>
<div>
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<span style="font-size:14.5px;font-weight:700">${cDef.name}</span>
<span class="compat-badge ${st.active ? 'compat-high' : 'compat-mid'}">${st.active ? 'Bonus Actif ✓' : st.progressText}</span>
                ${council ? `<span class="compat-badge ${councilAccess && councilAccess.unlocked ? 'compat-high' : 'compat-mid'}" style="border-color:${council.accent}66;color:${councilAccess && councilAccess.unlocked ? council.accent : '#94a3b8'}">${councilAccess && councilAccess.unlocked ? (councilAccess.reason === 'conquest' ? `⚔️ ${council.name}` : `🏛️ ${council.name}`) : `🔒 ${council.name}`}</span>` : ''}
</div>
<div style="font-size:12px;color:#ffd60a">${cDef.bonusTitle} : ${cDef.bonusDesc}</div>
<div style="font-size:11.5px;color:var(--text-muted)">Condition : ${cDef.unlockRule}${council ? ` · Siège : ${council.seat}` : ''}</div>
</div>
          `;
actEl.innerHTML = '';
if (council) {
const btnCouncil = document.createElement('button');
btnCouncil.className = 'btn-map-act';
if (councilAccess && councilAccess.unlocked) {
btnCouncil.textContent = councilCd > 0
? `🏛️ ${council.name} (${councilCd}t)`
: `🏛️ Sommet : ${council.name}`;
btnCouncil.onclick = () => openContinentalCouncilModal(council.id);
} else {
btnCouncil.textContent = `🔒 ${council.name} (Territoire requis)`;
btnCouncil.disabled = true;
btnCouncil.title = `Verrouillé : contrôlez ou vassalisez au moins un territoire en ${council.continentLabel} pour obtenir un siège à ${council.name}.`;
}
actEl.appendChild(btnCouncil);
}
if (cDef.clickDirect) {
const btnPact = document.createElement('button');
btnPact.className = 'btn-map-act';
btnPact.textContent = st.active ? '✓ Pacte Continental Signé' : `🤝 Signer le Pacte ${cDef.name} (-10 % Bud)`;
btnPact.disabled = st.active || state.stats.bud < 10;
btnPact.onclick = () => {
if (st.active || state.stats.bud < 10) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 10);
state.continentPacts[contId] = true;
state.softPower = clamp(state.softPower + 4);
spawnShockwave(cDef.labelXY, '#30D158', 120);
addChronicle(`PACTE CONTINENTAL : Accord stratégique signé avec ${cDef.name} (${cDef.bonusTitle}).`, 'diplomacy');
setTicker(`CONTINENT DÉBLOQUÉ : Bonus permanent « ${cDef.bonusTitle} » activé !`);
updateAllHUD();
};
actEl.appendChild(btnPact);
} else {
const btnDetail = document.createElement('button');
btnDetail.className = 'btn-map-act';
btnDetail.textContent = '🌍 Voir les 7 Zones & 5 Conseils';
btnDetail.onclick = () => {
openNationModal('continents');
};
actEl.appendChild(btnDetail);
}
return;
}
const n = state.nations[id];
if (!n) return;
const conquered = isNationConquered(n);
const isVassal = n.vassalOf === state.playerId;
const hasSatellites = state.completedProjects.includes('satellites');
const compat = getIdeologyCompatibility(n.ideology, n.id);
let relLabel = 'Relations neutres';
let flagId = n.id;
if (n.partition) {
const [o1, o2] = n.partition.owners;
relLabel = `Partagé (${state.nations[o1].name} ${Math.round(n.partition.shares[o1] * 100)}% / ${state.nations[o2].name} ${Math.round(n.partition.shares[o2] * 100)}%)`;
flagId = o1;
} else if (n.annexedBy) {
relLabel = `Annexé par ${state.nations[n.annexedBy].name}`;
flagId = n.annexedBy;
} else if (isVassal) {
const vLoy = Math.round(typeof n.vassalLoyalty === 'number' ? n.vassalLoyalty : 74);
const vPolObj = (typeof VASSAL_POLICIES === 'object' && VASSAL_POLICIES[n.vassalPolicy]) || { icon: '⚖️', label: 'Protectorat' };
relLabel = `État Vassal 👑 · ${vPolObj.icon} ${vPolObj.label} (Loyauté ${vLoy} %)`;
} else if (n.vassalOf && n.vassalOf !== state.playerId) {
const lordN = state.nations[n.vassalOf];
const vLoy = Math.round(typeof n.vassalLoyalty === 'number' ? n.vassalLoyalty : 74);
relLabel = `Vassal de ${lordN ? lordN.name : n.vassalOf} (Loyauté ${vLoy} %)`;
} else if (isAtWarWithPlayer(id)) {
relLabel = 'En guerre ouverte';
} else if (n.allyWithPlayer) {
relLabel = 'Allié stratégique';
} else if (n.tradeWithPlayer) {
relLabel = 'Pacte commercial';
} else if (n.hostileToPlayer) {
relLabel = 'Relations hostiles';
}
const estArm = hasSatellites
? `Éco ${Math.round(n.economy)}% · Arm ${Math.round(n.army)}% · Bud ${Math.round(n.budget ?? 50)}% · Stab ${Math.round(n.stability)}%`
: `Force : ${n.army > state.stats.arm + 10 ? 'Supérieure' : n.army < state.stats.arm - 10 ? 'Inférieure' : 'Équivalente'}${n.budget < 30 ? ' · ⚠️ Trésor critique' : ''}`;
const nationBloc = getNationBloc(n.id);
const nationCur = getNationCurrencyInfo(n.id);
const aiIntel = getNationAIIntelligence(n.id);
const aiStance = getNationAIStrategyStance(n.id, aiIntel);
const _curAnthem = (typeof IdeologyAudioManager !== 'undefined' && IdeologyAudioManager.getState().current) || null;
const _isInspAnthemPlaying = Boolean(_curAnthem && _curAnthem.countryId === n.id && _curAnthem.ideology === n.ideology);
const nationHubs = (!conquered && typeof getNationLogisticsHubs === 'function') ? getNationLogisticsHubs(n.id) : [];
const hubsStripHtml = nationHubs.length > 0
? `<div id="insp-nation-hubs" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:5px">` +
nationHubs.map((hb) => {
const pst = typeof getPortManagementStatus === 'function' ? getPortManagementStatus(hb.id, hb) : { level: 1, quality: 60, disruptedTurns: 0 };
const isDis = Boolean(hb.blocked || pst.disruptedTurns > 0);
const effQ = isDis ? Math.max(15, Math.round(pst.quality - 26)) : Math.round(pst.quality);
const ico = hb.kind === 'sea' ? '🏗️' : hb.kind === 'air' ? '✈️' : '🚂';
const kindShort = hb.kind === 'sea' ? 'Port' : hb.kind === 'air' ? 'Aéroport' : 'Terminal';
const bdr = isDis ? 'rgba(248,113,113,0.58)' : hb.kind === 'sea' ? 'rgba(56,189,248,0.45)' : hb.kind === 'air' ? 'rgba(192,132,252,0.45)' : 'rgba(52,211,153,0.45)';
const bg = isDis ? 'rgba(127,29,29,0.28)' : hb.kind === 'sea' ? 'rgba(14,116,144,0.20)' : hb.kind === 'air' ? 'rgba(107,33,168,0.20)' : 'rgba(6,95,70,0.20)';
const col = isDis ? '#FCA5A5' : hb.kind === 'sea' ? '#BAE6FD' : hb.kind === 'air' ? '#E9D5FF' : '#A7F3D0';
const rawShort = hb.shortName || hb.name || '';
const cleanLbl = escapeHTML(/^(Port|Aéroport|Terminal)\b/i.test(rawShort) ? rawShort : `${kindShort} ${rawShort}`);
return `<button type="button" class="btn-hud" data-insp-hub-id="${escapeHTML(hb.id)}" style="padding:2px 7px;font-size:10.5px;border-color:${bdr};background:${bg};color:${col}" title="${escapeHTML(hb.name)} · Qualité ${effQ} % (cliquer pour inspecter)">${ico} ${cleanLbl} <span style="opacity:0.8">${effQ}%</span></button>`;
}).join('') +
`</div>`
: '';
infoEl.innerHTML = `
<canvas id="insp-flag" class="flag-canvas-mini" width="76" height="50"></canvas>
<div>
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<span style="font-size:14.5px;font-weight:700">${escapeHTML(getNationDisplayName(n.id))}</span>
<span style="font-size:12px;color:var(--text-muted)">(${escapeHTML(n.capital)})</span>
              ${!conquered ? `<button type="button" class="btn-hud" id="btn-insp-compare" style="padding:2px 8px;font-size:10.5px" title="Comparer face-à-face avec votre nation">⚖️ Comparer</button>` : ''}
              ${!conquered ? `<button type="button" class="btn-hud${_isInspAnthemPlaying ? ' active' : ''}" id="btn-insp-anthem" data-country-id="${escapeHTML(n.id)}" data-ideology="${escapeHTML(n.ideology)}" style="padding:2px 8px;font-size:10.5px" title="Écouter le thème idéologique actuel de ce pays">${_isInspAnthemPlaying ? '⏸ Pause' : '🎵 Hymne'}</button>` : ''}
<span class="tier-badge ${n.tier}">${n.tierLabel}</span>
<span class="currency-badge ${nationCur.isCommon ? 'common' : ''}" title="Devise souveraine active">${nationCur.symbol} ${escapeHTML(nationCur.code)}</span>${n.swiftExcludedTurns > 0 ? `<span class="compat-badge hostile">🚫 SWIFT (${n.swiftExcludedTurns}t)</span>` : ''}
              ${conquered ? '' : `<span class="ai-intel-badge lv${aiIntel.level}" title="Niveau d'intelligence IA adaptatif selon la puissance (cadence 1/${aiIntel.cadence} tour) · Posture : ${aiStance.label}">${aiIntel.icon} ${aiIntel.label} · ${aiStance.icon} ${aiStance.label}</span>`}
              ${(!conquered && nationBloc) ? `<span class="compat-badge compat-mid" style="border-color:${nationBloc.color};color:#fff;background:${nationBloc.color}33">${nationBloc.icon || '🛡️'} ${nationBloc.name}</span>` : ''}
              ${conquered ? '' : `<span class="compat-badge ${compat.badgeClass}" title="${compat.reason}">${compat.label}</span>`}
              ${(!conquered && !isVassal && n.debtTrap > 0) ? `<span class="compat-badge compat-mid">Dette : ${n.debtTrap}%</span>` : ''}
</div>
<div style="font-size:12px;color:var(--text-muted)">${IDEOLOGY_INFO[n.ideology].short} · ${n.specialty} · ${relLabel}${conquered ? '' : ` · ${estArm}`}</div>
            ${hubsStripHtml}
            ${(!conquered && !isVassal && compat.tier === 'hostile') ? `<div style="font-size:11px;color:#fca5a5;margin-top:2px">⚠️ ${compat.reason}</div>` : ''}
</div>
        `;
const inspCanvas = document.getElementById('insp-flag');
if (inspCanvas) {
paintFlagToCanvas(inspCanvas, flagId);
const btnCmp = document.getElementById('btn-insp-compare');
if (btnCmp) btnCmp.onclick = () => openNationCompareModal(id);
const btnInspAnthem = document.getElementById('btn-insp-anthem');
if (btnInspAnthem) {
btnInspAnthem.onclick = () => {
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.toggleCountryIdeology(n.id, n.ideology, { crossfadeSec: 0.8 });
}
};
}
}
const hubsWrapEl = document.getElementById('insp-nation-hubs');
if (hubsWrapEl) {
hubsWrapEl.onclick = (ev) => {
const btn = ev.target && ev.target.closest ? ev.target.closest('[data-insp-hub-id]') : null;
if (!btn) return;
const targetHubId = btn.getAttribute('data-insp-hub-id');
if (!targetHubId) return;
const targetHub = typeof getTradeHubById === 'function' ? getTradeHubById(targetHubId) : null;
if (!targetHub) return;
SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
state.inspectedVehicle = null;
state.inspectedInfra = null;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspectedId = null;
state.inspectedHub = targetHub.id;
if (typeof spawnShockwave === 'function') {
const col = targetHub.kind === 'sea' ? '#38BDF8' : targetHub.kind === 'air' ? '#C084FC' : '#34D399';
spawnShockwave([targetHub.x, targetHub.y], col, 72);
}
if (typeof hideMapTooltip === 'function') hideMapTooltip();
renderInspector();
markMapDirty();
};
}
function renderNationMilitaryTab(targetEl, nation) {
const ms = ensureNationMilStats(nation.id) || createDefaultMilStats();
const activeWars = state.wars.filter(w => w.attacker === nation.id || w.defender === nation.id);
const pastWars = (state.warHistory || []).filter(h => h.attacker === nation.id || h.defender === nation.id);
const totalMil = ms.milCasualties || 0;
const totalCiv = ms.civCasualties || 0;
const totalCivilWar = ms.civilWarCasualties || 0;
const totalHuman = totalMil + totalCiv + totalCivilWar;
const totalInflicted = ms.enemyInflicted || 0;
const totalEquip = ms.equipmentLost || 0;
const kdRatio = totalMil > 0 ? (totalInflicted / totalMil).toFixed(2).replace('.', ',') : (totalInflicted > 0 ? '∞' : '—');
const totalEnded = (ms.victories || 0) + (ms.defeats || 0) + (ms.truces || 0);
const winRate = totalEnded > 0 ? `${Math.round(((ms.victories || 0) / totalEnded) * 100)} % victoires` : (activeWars.length > 0 ? `${activeWars.length} front(s) actif(s)` : 'Paix continue');
const milPct = totalHuman > 0 ? Math.round((totalMil / totalHuman) * 100) : 0;
const civPct = totalHuman > 0 ? Math.round((totalCiv / totalHuman) * 100) : 0;
const cwPct = totalHuman > 0 ? Math.max(0, 100 - milPct - civPct) : 0;
const activeHtml = activeWars.map(w => {
ensureWarTelemetry(w);
const isAtt = w.attacker === nation.id;
const oppId = isAtt ? w.defender : w.attacker;
const oppName = state.nations[oppId]?.name || getCountryDef(oppId)?.name || oppId;
const ownMil = isAtt ? w.attMilLoss : w.defMilLoss;
const ownCiv = isAtt ? w.attCivLoss : w.defCivLoss;
const ownMat = isAtt ? w.attMatLoss : w.defMatLoss;
const oppMil = isAtt ? w.defMilLoss : w.attMilLoss;
const dur = Math.max(1, (state.turn - (w.startedTurn || state.turn)) + 1);
return `
<div class="mil-war-row active-front">
<div class="mil-war-top">
<strong>⚔️ ${isAtt ? 'Offensive contre' : 'Défense face à'} ${oppName}</strong>
<span class="mil-outcome-tag live tabular">Front ${(() => { const pS = Math.round(isAtt ? (w.progress || 0) : -(w.progress || 0)); return pS > 0 ? `+${pS} %` : `${pS} %`; })()} · ${dur} mois</span>
</div>
<div class="mil-war-meta tabular">
<span>Mode : ${w.mode === 'amphibie' ? '🚢 Amphibie' : '⚔️ Terrestre'}</span>
<span>Pertes subies : <strong style="color:#FCA5A5">${formatCasualtyCount(ownMil)}</strong> mil. / ${formatCasualtyCount(ownCiv)} civ.</span>
<span>Infligées : <strong style="color:#6EE78F">${formatCasualtyCount(oppMil)}</strong></span>
<span>Matériel : ${formatCasualtyCount(ownMat)}</span>
</div>
</div>
            `;
}).join('');
const pastHtml = pastWars.map(h => {
const isAtt = h.attacker === nation.id;
const oppName = isAtt ? h.defenderName : h.attackerName;
const ownMil = isAtt ? h.attMilLoss : h.defMilLoss;
const ownCiv = isAtt ? h.attCivLoss : h.defCivLoss;
const ownMat = isAtt ? h.attMatLoss : h.defMatLoss;
const oppMil = isAtt ? h.defMilLoss : h.attMilLoss;
let tagCls = 'truce';
let tagTxt = '🕊️ Trêve';
if (h.outcome === 'nuke') {
tagCls = 'nuke';
tagTxt = h.winnerId === nation.id ? '☢️ Frappe Nucléaire' : '☢️ Frappé (Nucléaire)';
} else if (h.winnerId === nation.id) {
tagCls = 'win';
tagTxt = h.outcome === 'annexation' ? '👑 Annexion' : h.outcome === 'vassal' ? '🏛️ Vassalisation' : '✓ Victoire';
} else if (h.winnerId && h.winnerId !== nation.id) {
tagCls = 'loss';
tagTxt = h.outcome === 'annexation' ? '☠️ Annexé' : h.outcome === 'vassal' ? '⛓️ Vassalisé' : '✕ Défaite';
} else if (h.outcome === 'un_ceasefire') {
tagTxt = '🇺🇳 Paix ONU';
} else if (h.outcome === 'mediation') {
tagTxt = '⚖️ Médiation';
}
return `
<div class="mil-war-row">
<div class="mil-war-top">
<span><strong>${isAtt ? '↗ Offensif' : '🛡 Défensif'}</strong> · vs <strong>${escapeHTML(oppName)}</strong> <span style="color:var(--text-dim)">(${formatDate(h.startedTurn)} → ${formatDate(h.endedTurn)}, ${h.duration} mois)</span></span>
<span class="mil-outcome-tag ${tagCls}">${tagTxt}</span>
</div>
<div class="mil-war-meta tabular">
<span>Pertes : <strong style="color:#FCA5A5">${formatCasualtyCount(ownMil)}</strong> mil. / ${formatCasualtyCount(ownCiv)} civ.</span>
<span>Infligées : <strong style="color:#6EE78F">${formatCasualtyCount(oppMil)}</strong></span>
<span>Matériel : ${formatCasualtyCount(ownMat)}</span>
<span style="color:var(--text-dim)">${escapeHTML(h.summary)}</span>
</div>
</div>
            `;
}).join('');
const dossier = document.createElement('div');
dossier.className = 'mil-dossier';
dossier.innerHTML = `
<div class="mil-kpi-grid">
<div class="mil-kpi-card danger">
<span class="mil-kpi-lbl">⚔️ Pertes Militaires</span>
<span class="mil-kpi-val tabular">${formatCasualtyCount(totalMil)}</span>
<span class="mil-kpi-sub tabular">Matériel : ${formatCasualtyCount(totalEquip)} unités</span>
</div>
<div class="mil-kpi-card warn">
<span class="mil-kpi-lbl">🏙️ Pertes Civiles</span>
<span class="mil-kpi-val tabular">${formatCasualtyCount(totalCiv + totalCivilWar)}</span>
<span class="mil-kpi-sub tabular">${ms.nukeStrikesSuffered > 0 ? `☢️ ${ms.nukeStrikesSuffered} frappe(s) nucl.` : `Total humain : ${formatCasualtyCount(totalHuman)}`}</span>
</div>
<div class="mil-kpi-card good">
<span class="mil-kpi-lbl">🎯 Ennemis Neutralisés</span>
<span class="mil-kpi-val tabular">${formatCasualtyCount(totalInflicted)}</span>
<span class="mil-kpi-sub tabular">Ratio K/D : ${kdRatio}</span>
</div>
<div class="mil-kpi-card info">
<span class="mil-kpi-lbl">⚔️ Bilan des Guerres</span>
<span class="mil-kpi-val tabular">${ms.victories || 0}V · ${ms.defeats || 0}D · ${ms.truces || 0}T</span>
<span class="mil-kpi-sub">${winRate}</span>
</div>
</div>

<div class="mil-breakdown-box">
<div class="mil-legend-row tabular">
<span><span class="mil-dot" style="background:#FF453A"></span>Militaires (${milPct} %)</span>
<span><span class="mil-dot" style="background:#FF9F0A"></span>Civiles (${civPct} %)</span>
                ${totalCivilWar > 0 ? `<span><span class="mil-dot" style="background:#BF5AF2"></span>Guerre civile (${cwPct} %)</span>` : ''}
<span>Conflits : <strong>${Math.max(ms.warsFought || 0, activeWars.length + pastWars.length)}</strong> (dont ${ms.warsStarted || 0} initié(s))</span>
</div>
<div class="mil-bar-track" aria-label="Répartition des pertes">
<div class="mil-bar-seg mil" style="width:${totalHuman > 0 ? milPct : 0}%"></div>
<div class="mil-bar-seg civ" style="width:${totalHuman > 0 ? civPct : 0}%"></div>
<div class="mil-bar-seg civil" style="width:${totalHuman > 0 ? cwPct : 0}%"></div>
</div>
</div>

<div class="mil-section-title">
<span>📜 Historique des Engagements (${activeWars.length} actif${activeWars.length > 1 ? 's' : ''} · ${pastWars.length} archivé${pastWars.length > 1 ? 's' : ''})</span>
<span class="tabular">Armée act. : ${Math.round(nation.army ?? 0)} %</span>
</div>

            ${(activeWars.length > 0 || pastWars.length > 0)
? `<div class="mil-history-list">${activeHtml}${pastHtml}</div>`
: `<div class="mil-war-row" style="color:var(--text-muted)">🕊️ Aucun conflit armé enregistré pour <strong>${escapeHTML(nation.name)}</strong> depuis janvier 2026. Les pertes de guerre, fronts actifs et issues de traités s’afficheront ici en temps réel.</div>`
}
          `;
targetEl.appendChild(dossier);
}
actEl.innerHTML = '';
if (isVassal) {
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) {
tabsEl.style.display = 'flex';
if (state.inspTab !== 'diplo' && state.inspTab !== 'military') state.inspTab = 'diplo';
tabsEl.querySelectorAll('[data-insp-tab]').forEach(b => {
const allowed = b.dataset.inspTab === 'diplo' || b.dataset.inspTab === 'military';
b.style.display = allowed ? '' : 'none';
b.classList.toggle('active', b.dataset.inspTab === state.inspTab);
});
}
if (state.inspTab === 'military') {
renderNationMilitaryTab(actEl, n);
return;
}
if (typeof ensureVassalState === 'function') ensureVassalState(n);
const vLoy = Math.round(n.vassalLoyalty ?? 74);
const vPolId = n.vassalPolicy || 'standard';
const vDeltaObj = typeof computeVassalLoyaltyDelta === 'function' ? computeVassalLoyaltyDelta(n) : { delta: 0.5, reasons: [] };
const vDeltaStr = `${vDeltaObj.delta >= 0 ? '+' : ''}${vDeltaObj.delta.toFixed(1).replace('.', ',')} %/mois`;
const loyTone = vLoy >= 62 ? 'good' : vLoy >= 35 ? 'warn' : 'danger';
const loyColor = vLoy >= 62 ? '#34D399' : vLoy >= 35 ? '#FBBF24' : '#FB7185';
const panel = document.createElement('div');
panel.className = 'vassal-ctrl-card';
panel.innerHTML = `
<div class="vassal-ctrl-head">
  <span style="font-weight:700;color:${loyColor}">👑 Loyauté du Vassal : ${vLoy} % <small style="font-weight:500;opacity:0.85">(${vDeltaStr})</small></span>
  <span class="vassal-ctrl-status ${loyTone}">${vLoy < 25 ? '🔥 Risque Rébellion' : vLoy < 40 ? '⚠️ Agité' : '✓ Fidèle'}</span>
</div>
<div class="vassal-loy-bar"><div class="vassal-loy-fill ${loyTone}" style="width:${clamp(vLoy, 3, 100)}%"></div></div>
<div class="vassal-ctrl-reasons">${escapeHTML(vDeltaObj.reasons.slice(0, 3).join(' · ') || 'Stabilité impériale')}</div>
<div class="vassal-pol-grid" role="group" aria-label="Statut du vassal">
  ${['standard', 'march', 'tributary', 'autonomous'].map(pid => {
    const po = (typeof VASSAL_POLICIES === 'object' && VASSAL_POLICIES[pid]) || { icon: '⚖️', short: pid, desc: '' };
    return `<button type="button" class="vassal-pol-btn ${vPolId === pid ? 'active' : ''}" data-vpol="${pid}" title="${escapeHTML(po.desc)}">${po.icon} ${escapeHTML(po.short)}</button>`;
  }).join('')}
</div>`;
panel.querySelectorAll('[data-vpol]').forEach(pBtn => {
pBtn.onclick = () => {
const nextPol = pBtn.dataset.vpol;
if (!nextPol || nextPol === n.vassalPolicy) return;
SFX.click();
n.vassalPolicy = nextPol;
const po = VASSAL_POLICIES[nextPol];
setTicker(`STATUT VASSAL : ${n.name} passe sous statut « ${po.label} » (${po.icon}).`);
addChronicle(`Statut de l’État vassal ${n.name} modifié en ${po.label}.`, 'policy');
updateAllHUD();
renderInspector();
};
});
actEl.appendChild(panel);
const activePlayerWar = state.wars.find(w => !w.isAIvsAI && (w.attacker === state.playerId || w.defender === state.playerId));
if (activePlayerWar) {
const enemyId = activePlayerWar.attacker === state.playerId ? activePlayerWar.defender : activePlayerWar.attacker;
const enemyN = state.nations[enemyId];
const alreadyInWar = hasWarBetween(n.id, enemyId);
const vReach = canLaunchLandInvasion(n.id, enemyId);
const btnMob = document.createElement('button');
btnMob.className = 'btn-map-act war';
btnMob.textContent = alreadyInWar
? `⚔️ Déjà engagé contre ${enemyN ? enemyN.name : enemyId}`
: (vReach.allowed ? `⚔️ Mobiliser sur le front vs ${enemyN ? enemyN.name : enemyId} (-6 Loy.)` : `⚔️ Lever un Corps Expéditionnaire (+14 % Rav., -6 Loy.)`);
btnMob.disabled = alreadyInWar || vLoy < 38 || (n.vassalCooldown || 0) > 0;
btnMob.title = vLoy < 38 ? 'Loyauté ≥ 38 % requise pour mobiliser ce vassal.' : 'Force le vassal à ouvrir un front adjacent ou à renforcer immédiatement votre ravitaillement de guerre.';
btnMob.onclick = () => {
if (alreadyInWar || vLoy < 38 || (n.vassalCooldown || 0) > 0) return;
SFX.war();
n.vassalLoyalty = clamp(n.vassalLoyalty - 6, 0, 100);
n.vassalCooldown = 2;
n.vassalMobilized = true;
if (vReach.allowed) {
pushWarSafe({
id: `war_${state.turn}_vassal_${n.id}_${enemyId}`,
attacker: n.id,
defender: enemyId,
progress: 26,
playerDeployment: 0,
supply: 90,
supplyBlocked: false,
airliftCooldown: 0,
isAIvsAI: true,
warKind: 'vassal_call',
overlordId: state.playerId
});
pushMapAnimSafe({ type: 'arms', from: n.id, to: enemyId, icons: ['⚔️', '🛡️'], ttl: 240, maxTtl: 240 });
spawnShockwave(enemyId, '#38bdf8', 95);
const msg = `⚔️ MOBILISATION VASSALE : ${formatCountryWithArticle(n.name)} ouvre un front ${vReach.mode} contre ${formatCountryWithArticle(enemyN ? enemyN.name : enemyId, { capitalize: false })} !`;
setTicker(msg);
addChronicle(msg, 'war');
} else {
activePlayerWar.supply = clamp((activePlayerWar.supply ?? 80) + 14, 0, 100);
state.stats.arm = clamp(state.stats.arm + 3);
pushMapAnimSafe({ type: 'arms', from: n.id, to: state.playerId, icons: ['⚔️', '📦'], ttl: 240, maxTtl: 240 });
const msg = `⚔️ CORPS EXPÉDITIONNAIRE VASSAL : ${formatCountryWithArticle(n.name)} déploie ses brigades (+14 % Ravitaillement, +3 % Armée) !`;
setTicker(msg);
addChronicle(msg, 'war');
}
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnMob);
}
const btnPacify = document.createElement('button');
btnPacify.className = 'btn-map-act';
btnPacify.textContent = (n.vassalCooldown || 0) > 0
? `🤝 Subventionner (Délai ${n.vassalCooldown}t)`
: '🤝 Subventionner & Pacifier (-5 % Bud · +18 % Loyauté)';
btnPacify.disabled = state.stats.bud < 5 || (n.vassalCooldown || 0) > 0 || vLoy >= 98;
btnPacify.title = 'Investit dans les élites locales, augmente la loyauté (+18 %) et expulse les agents étrangers soutenant l’indépendance.';
btnPacify.onclick = () => {
if (state.stats.bud < 5 || (n.vassalCooldown || 0) > 0) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 5);
n.vassalLoyalty = clamp((n.vassalLoyalty ?? 70) + 18, 0, 100);
n.vassalCooldown = 2;
n.independenceSupporters = [];
n.economy = clamp((n.economy || 45) + 4, 10, 96);
spawnShockwave(id, '#34D399', 85);
setTicker(`PACIFICATION : La loyauté ${formatCountryWithArticle(n.name, { prep: 'de' })} remonte à ${Math.round(n.vassalLoyalty)} % !`);
addChronicle(`Subvention suzeraine versée ${formatCountryWithArticle(n.name, { prep: 'a' })} : loyauté portée à ${Math.round(n.vassalLoyalty)} %.`, 'good');
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnPacify);
const btnInt = document.createElement('button');
btnInt.className = 'btn-map-act btn-royal';
btnInt.textContent = vLoy < 50
? `🏛️ Intégrer le Vassal (Loyauté ≥ 50 % requise)`
: '🏛️ Intégrer le Vassal — Annexion Pacifique (-14 % Bud)';
btnInt.disabled = state.stats.bud < 14 || vLoy < 50;
btnInt.onclick = () => {
if (state.stats.bud < 14 || vLoy < 50) return;
const oldName = n.name;
state.stats.bud = clamp(state.stats.bud - 14);
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.pop = clamp(state.stats.pop + 3);
absorbNationCompletely(n, state.playerId);
SFX.victory();
spawnShockwave(id, '#E5B94C', 135);
addChronicle(`INTÉGRATION PACIFIQUE : L’État vassal de ${oldName} fusionne intégralement avec ${getPlayerDisplayName()} !`, 'good');
setTicker(`INTÉGRATION TOTALE : ${oldName} est absorbé pacifiquement dans ${getPlayerDisplayName()} !`);
updateAllHUD();
};
actEl.appendChild(btnInt);
const btnFree = document.createElement('button');
btnFree.className = 'btn-map-act';
btnFree.textContent = '🕊️ Accorder l’Indépendance (+4 Rayonnement, Allié)';
btnFree.title = 'Libère pacifiquement ce vassal en État souverain allié (+18 Relation, +4 Soft Power) et réduit la surextension impériale.';
btnFree.onclick = () => {
SFX.diplomacy();
n.vassalOf = null;
n.rebelFromOverlord = null;
n.vassalPolicy = 'standard';
n.independenceSupporters = [];
n.allyWithPlayer = true;
n.hostileToPlayer = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 72) + 18, 0, 100);
state.softPower = clamp((state.softPower || 40) + 4, 0, 100);
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
spawnShockwave(id, '#34D399', 100);
addChronicle(`ÉMANCIPATION PACIFIQUE : ${getPlayerDisplayName()} accorde la pleine indépendance ${formatCountryWithArticle(n.name, { prep: 'a' })}, qui demeure un allié fidèle.`, 'diplomacy');
setTicker(`INDÉPENDANCE ACCORDÉE : ${n.name} devient un État souverain allié !`);
if (typeof markMapDirty === 'function') markMapDirty();
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnFree);
return;
}
if (conquered) {
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) {
tabsEl.style.display = 'flex';
tabsEl.querySelectorAll('[data-insp-tab]').forEach(b => {
const isMil = b.dataset.inspTab === 'military';
b.style.display = isMil ? '' : 'none';
b.classList.toggle('active', isMil);
});
}
renderNationMilitaryTab(actEl, n);
return;
}
if (ctrlWrap) ctrlWrap.style.display = 'flex';
if (tabsEl) {
tabsEl.style.display = 'flex';
tabsEl.querySelectorAll('[data-insp-tab]').forEach(b => {
b.style.display = '';
b.classList.toggle('active', b.dataset.inspTab === state.inspTab);
});
}
if (state.inspTab === 'military') {
renderNationMilitaryTab(actEl, n);
return;
}
const atWar = isAtWarWithPlayer(id);
if (state.inspTab === 'econ') {
const curTariff = n.tariffTier || 'standard';
const tariffLblMap = { free: 'Libre-Échange (0 %)', standard: 'Standard (10 %)', high: 'Surtaxe (35 %)' };
const activeCorridors = cachedFrameTradeRoutes.filter(r => r.isPlayer && (r.a === id || r.b === id));
const corridorIcons = activeCorridors.length > 0
? activeCorridors.map(r => r.mode === 'air' ? '✈️ Air' : r.mode === 'rail' ? '🚂 Rail' : '🚢 Mer').join(' · ')
: (n.tradeEmbargo ? '🚫 Coupé (Embargo)' : atWar ? '⚔️ Coupé (Guerre)' : 'Aucun corridor actif');
const strip = document.createElement('div');
strip.className = 'econ-policy-strip';
strip.innerHTML =
`<span><strong>Flux actifs :</strong> ${escapeHTML(corridorIcons)}</span>` +
`<span class="transit-pill ${curTariff === 'free' ? 'good' : curTariff === 'high' ? 'warn' : ''}">Douanes : ${escapeHTML(tariffLblMap[curTariff])}</span>` +
`<span class="transit-pill ${n.airspaceClosed ? 'bad' : n.openSkies ? 'air' : ''}">${n.airspaceClosed ? '🚫✈️ Espace aérien fermé' : n.openSkies ? '✈️ Ciel Ouvert actif' : '✈️ Espace aérien standard'}</span>` +
(n.tradeEmbargo ? `<span class="transit-pill bad">🚫📦 Embargo Total</span>` : '');
actEl.appendChild(strip);
if (!atWar && !n.tradeEmbargo) {
const nextTariff = curTariff === 'standard' ? 'free' : curTariff === 'free' ? 'high' : 'standard';
const nextTariffHint = nextTariff === 'free'
? 'Passer à Libre-Échange 0 % (+PIB, +flux, +Rel)'
: nextTariff === 'high'
? 'Passer à Surtaxe 35 % (+Budget, -flux, -Rel)'
: 'Revenir à Tarif Standard 10 %';
const btnTariff = document.createElement('button');
btnTariff.className = 'btn-map-act';
btnTariff.textContent = `📦 ${nextTariffHint}`;
btnTariff.disabled = !n.tradeWithPlayer;
btnTariff.title = n.tradeWithPlayer
? 'Modifie directement la densité des cargos/trains/avions et les recettes douanières'
: 'Signez d’abord un Pacte Commercial dans l’onglet Diplomatie';
btnTariff.onclick = () => {
if (!n.tradeWithPlayer) return;
SFX.trade();
n.tariffTier = nextTariff;
if (nextTariff === 'free') {
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 6);
setTicker(`LIBRE-ÉCHANGE (0 %) : Les échanges maritimes, aériens et ferroviaires s’intensifient avec ${n.name}.`);
addChronicle(`Accord de Libre-Échange (0 %) conclu avec ${n.name} : accélération des corridors commerciaux.`, 'diplomacy');
} else if (nextTariff === 'high') {
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 9);
setTicker(`SURTAXE DOUANIÈRE (35 %) : Freinage des échanges et recettes protectionnistes face à ${n.name}.`);
addChronicle(`Droits de douane relevés à 35 % sur les marchandises de ${n.name}.`, 'policy');
} else {
setTicker(`TARIF STANDARD (10 %) : Normalisation douanière avec ${n.name}.`);
}
markMapDirty();
updateAllHUD();
};
actEl.appendChild(btnTariff);
}
if (!atWar && !n.tradeEmbargo) {
const btnAir = document.createElement('button');
btnAir.className = 'btn-map-act';
if (n.airspaceClosed) {
btnAir.textContent = '✅✈️ Rouvrir l’Espace Aérien';
btnAir.onclick = () => {
SFX.diplomacy();
n.airspaceClosed = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 7);
setTicker(`ESPACE AÉRIEN ROUVERT : Reprise des vols cargos entre notre pays et ${n.name}.`);
addChronicle(`Réouverture de l’espace aérien avec ${n.name}.`, 'diplomacy');
markMapDirty();
updateAllHUD();
};
} else if (!n.openSkies) {
const canOpenSkies = (n.relWithPlayer ?? 50) >= 52 && state.stats.bud >= 4;
btnAir.textContent = canOpenSkies
? '✈️ Accord Ciel Ouvert (-4 % Bud · +Ponts Aériens)'
: `✈️ Ciel Ouvert (Rel ≥ 52 %, act. ${Math.round(n.relWithPlayer ?? 50)}%)`;
btnAir.disabled = !canOpenSkies;
btnAir.onclick = () => {
if (!canOpenSkies) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 4);
n.openSkies = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 8);
state.mapAnimations.push({ type: 'trade', from: state.playerId, to: id, icons: ['✈️', '📦'], ttl: 220, maxTtl: 220 });
setTicker(`ACCORD CIEL OUVERT (✈️) : Ouverture de liaisons aériennes cargos avec ${n.name} !`);
addChronicle(`Accord Ciel Ouvert (✈️) signé avec ${n.name} : +PIB et +Rayonnement.`, 'diplomacy');
markMapDirty();
updateAllHUD();
};
} else {
btnAir.className = 'btn-map-act war';
btnAir.textContent = '🚫✈️ Fermer l’Espace Aérien';
btnAir.onclick = () => {
SFX.bad();
n.openSkies = false;
n.airspaceClosed = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 14);
adjustDefconTension(1);
setTicker(`ESPACE AÉRIEN FERMÉ (🚫✈️) : Tous les vols commerciaux sont suspendus avec ${n.name}.`);
addChronicle(`Fermeture de l’espace aérien imposée à ${n.name}.`, 'danger');
markMapDirty();
updateAllHUD();
};
}
actEl.appendChild(btnAir);
if (!n.airspaceClosed && !n.openSkies) {
const btnBanAir = document.createElement('button');
btnBanAir.className = 'btn-map-act war';
btnBanAir.textContent = '🚫✈️ Interdire Survol / Vols';
btnBanAir.onclick = () => {
SFX.bad();
n.airspaceClosed = true;
n.openSkies = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 12);
adjustDefconTension(1);
setTicker(`INTERDICTION DE SURVOL : Espace aérien fermé face à ${n.name}.`);
addChronicle(`Fermeture de l’espace aérien décrétée contre ${n.name}.`, 'danger');
markMapDirty();
updateAllHUD();
};
actEl.appendChild(btnBanAir);
}
}
if (!atWar) {
const btnEmb = document.createElement('button');
btnEmb.className = n.tradeEmbargo ? 'btn-map-act' : 'btn-map-act war';
btnEmb.textContent = n.tradeEmbargo ? '✅📦 Lever l’Embargo Commercial' : '🚫📦 Imposer Embargo Total';
btnEmb.onclick = () => {
if (n.tradeEmbargo) {
SFX.diplomacy();
n.tradeEmbargo = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 8);
setTicker(`EMBARGO LEVÉ : Normalisation commerciale possible avec ${n.name}.`);
addChronicle(`Levée de l’embargo commercial contre ${n.name}.`, 'diplomacy');
} else {
SFX.bad();
n.tradeEmbargo = true;
n.tradeWithPlayer = false;
n.openSkies = false;
n.tariffTier = 'high';
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 22);
if (n.relWithPlayer < 30) n.hostileToPlayer = true;
adjustDefconTension(2);
spawnShockwave(id, '#FF453A', 85);
setTicker(`EMBARGO COMMERCIAL TOTAL : Coupure des liaisons maritimes, aériennes et ferroviaires avec ${n.name} !`);
addChronicle(`Embargo commercial total décrété contre ${n.name} (tous les flux coupés).`, 'danger');
}
markMapDirty();
updateAllHUD();
};
actEl.appendChild(btnEmb);
}
const cd = n.econCooldown || 0;
const canLoan = !atWar && (n.budget ?? 50) < 30 && cd === 0 && state.stats.bud >= 8;
const btnDebt = document.createElement('button');
btnDebt.className = 'btn-map-act';
btnDebt.textContent = (n.budget ?? 50) >= 30
? `🏦 Prêt d'Urgence (Budget cible < 30 %, act. ${Math.round(n.budget ?? 50)}%)`
: cd > 0
? `🏦 Prêt d'Urgence / Dette (Délai ${cd}t)`
: `🏦 Prêt d'Urgence / Piège de la Dette (${n.debtTrap || 0}% → +50%)`;
btnDebt.disabled = !canLoan;
btnDebt.onclick = () => {
if (!canLoan) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 8);
n.econCooldown = 2;
n.budget = clamp((n.budget ?? 25) + 18);
n.debtTrap = Math.min(100, (n.debtTrap || 0) + 50);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 6);
state.mapAnimations.push({ type: 'trade', from: state.playerId, to: id, icons: ['🏦', '💶'], ttl: 240, maxTtl: 240 });
if (n.debtTrap >= 100) {
if (typeof initVassalRelation === 'function') {
initVassalRelation(n, state.playerId, { loyalty: 76, policy: 'standard' });
} else {
n.vassalOf = state.playerId;
n.annexedBy = null;
n.partition = null;
n.allyWithPlayer = true;
n.hostileToPlayer = false;
}
n.ideology = state.regime;
syncNationIdeologicalName(n.id, n.ideology);
if (typeof evaluateBlocIdeologicalExpulsion === 'function') {
evaluateBlocIdeologicalExpulsion(id, state.regime, { silentOnSurvive: true });
}
state.trophies.vassalsCreated++;
state.trophies.debtVassals++;
SFX.victory();
spawnShockwave(id, '#FFD60A', 120);
const msg = `PIÈGE DE LA DETTE COMPLÉTÉ : ${n.name} passe sous tutelle financière pacifique (État Vassal) !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
syncPlayerCouncilSeats(false);
} else {
spawnShockwave(id, '#FF9F0A', 80);
const msg = `PRÊT D'URGENCE : ${n.name} accepte notre ligne de crédit (dépendance financière : ${n.debtTrap} %).`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
}
updateAllHUD();
};
actEl.appendChild(btnDebt);
const canSpec = cd === 0 && state.stats.bud >= 7;
const btnSpec = document.createElement('button');
btnSpec.className = 'btn-map-act war';
btnSpec.textContent = cd > 0 ? `📉 Attaque Spéculative (Délai ${cd}t)` : '📉 Attaque Spéculative (-7 % Bud)';
btnSpec.disabled = !canSpec;
btnSpec.onclick = () => {
if (!canSpec) return;
SFX.bad();
state.stats.bud = clamp(state.stats.bud - 7);
state.stats.pib = clamp(state.stats.pib + 2);
n.econCooldown = 3;
n.economy = clamp(n.economy - 14);
n.budget = clamp((n.budget ?? 50) - 14);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 16);
if (Math.random() < 0.65) n.hostileToPlayer = true;
adjustDefconTension(2);
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['📉', '💸'], ttl: 240, maxTtl: 240 });
spawnShockwave(id, '#f97316', 90);
const msg = `ATTAQUE SPÉCULATIVE : Les marchés font chuter la devise et le trésor de ${n.name} !`;
setTicker(msg);
addChronicle(msg, 'policy');
updateAllHUD();
};
actEl.appendChild(btnSpec);

const swiftEligible = canUseSwiftExclusion();
const swiftCd = state.monetary ? (state.monetary.swiftCooldown || 0) : 0;
const btnSwift = document.createElement('button');
btnSwift.className = 'btn-map-act war';
btnSwift.textContent = n.swiftExcludedTurns > 0
? `🚫🏦 Exclu SWIFT (${n.swiftExcludedTurns}t)`
: swiftCd > 0
? `🚫🏦 Exclusion SWIFT (Délai ${swiftCd}t)`
: '🚫🏦 Exclusion Bancaire SWIFT (-8 % Bud)';
btnSwift.title = swiftEligible
? 'Exclut la cible du réseau bancaire international pendant 6 tours (chute PIB/Budget et coupure commerciale).'
: 'Requiert le statut Grande puissance/Superpuissance, une devise de réserve, un Bloc (≥3) ou PIB ≥ 72 %.';
btnSwift.disabled = !swiftEligible || n.swiftExcludedTurns > 0 || swiftCd > 0 || state.stats.bud < 8;
btnSwift.onclick = () => {
if (!swiftEligible || n.swiftExcludedTurns > 0 || swiftCd > 0 || state.stats.bud < 8) return;
SFX.war();
if (!state.monetary) state.monetary = createDefaultMonetaryState();
state.stats.bud = clamp(state.stats.bud - 8);
state.monetary.swiftCooldown = 4;
n.swiftExcludedTurns = 6;
n.tradeWithPlayer = false;
n.allyWithPlayer = false;
n.hostileToPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 26);
n.economy = clamp(n.economy - 10);
n.budget = clamp((n.budget ?? 50) - 10);
adjustDefconTension(3);
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['🏦', '🚫'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#FF453A', 105);
const msg = `🚫🏦 EXCLUSION SWIFT : Les banques de ${n.name} sont déconnectées du réseau financier international (6 tours) !`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle('GUERRE FINANCIÈRE', `${getPlayerDisplayName()} exclut ${n.name} du réseau bancaire SWIFT`, `Les transactions internationales de ${n.capital} sont gelées pour 6 mois, provoquant une crise de liquidités immédiate.`, true);
markMapDirty();
updateAllHUD();
};
actEl.appendChild(btnSwift);

const hasDirectCable = getAllInfraCorridors().some(c => c.custom && c.nations.includes(state.playerId) && c.nations.includes(id));
const btnLayCable = document.createElement('button');
btnLayCable.className = 'btn-map-act';
btnLayCable.style.borderColor = 'rgba(56,189,248,0.55)';
btnLayCable.textContent = hasDirectCable
? '🔌 Câble Souverain déjà posé ✓'
: '🔌 Poser un Câble Sous-Marin (-10 % Bud)';
btnLayCable.title = 'Pose une dorsale fibre optique directe vers cette nation (+dividende PIB mensuel, +relations, visible en temps réel sur la carte).';
btnLayCable.disabled = hasDirectCable || n.hostileToPlayer || isAtWarWithPlayer(id) || state.stats.bud < 10 || (state.customInfra && state.customInfra.length >= 12);
btnLayCable.onclick = () => {
if (btnLayCable.disabled) return;
const built = buildCustomInfraCorridor('cable', state.playerId, id);
if (!built) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 10);
if (!Array.isArray(state.customInfra)) state.customInfra = [];
state.customInfra.push(built);
state.showInfraLayer = true;
const btnLayer = document.getElementById('btn-infra-layer');
if (btnLayer) { btnLayer.classList.add('active'); btnLayer.setAttribute('aria-pressed', 'true'); }
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 10);
spawnShockwave(built.midXY, '#38BDF8', 110);
const msg = `🔌 CÂBLE SOUVERAIN POSÉ : ${built.name} (220 Tbps) relie désormais ${getPlayerDisplayName()} à ${n.name} !`;
setTicker(msg);
addChronicle(msg, 'good');
showToast('Nouveau câble sous-marin !', `${built.name} est opérationnel sur la carte.`, 'good', '🔌', 4000);
markMapDirty();
updateAllHUD();
};
actEl.appendChild(btnLayCable);

return;
}
if (state.inspTab === 'spy') {
const cd = n.spyCooldown || 0;
const sabProb = clamp(Math.round(62 + (state.stats.arm - n.army) * 0.3), 30, 88);
const destProb = clamp(Math.round(54 + (state.stats.pop - n.stability) * 0.35 + (state.softPower - 40) * 0.2), 25, 86);
const indProb = clamp(Math.round(66 + (state.stats.pib - n.economy) * 0.25), 35, 90);
const ops = [
{
label: `💣 Sabotage militaire (${sabProb}% · Risque ${100 - sabProb}%)`,
cost: 6,
run: () => {
state.stats.bud = clamp(state.stats.bud - 6);
n.spyCooldown = 3;
state.mapAnimations.push({ type: 'contagion', from: state.playerId, to: id, icons: ['🕵️', '💣'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < sabProb) {
SFX.good();
n.army = clamp(n.army - 15);
state.trophies.spyOpsWon++;
const pw = state.wars.find(w => !w.isAIvsAI && ((w.attacker === state.playerId && w.defender === id) || (w.defender === state.playerId && w.attacker === id)));
if (pw) {
const sabDelta = pw.attacker === state.playerId ? 18 : -18;
if (pw.tactical && Array.isArray(pw.tactical.sectors)) {
pw.tactical.sectors.forEach(sc => { sc.control = clamp((sc.control || 0) + sabDelta, -95, 95); });
if (typeof syncWarProgressFromSectors === 'function') syncWarProgressFromSectors(pw);
} else {
pw.progress = clamp((pw.progress || 0) + sabDelta, -95, 95);
}
}
spawnShockwave(id, '#f97316', 90);
const msg = `SABOTAGE RÉUSSI : Les dépôts militaires de ${n.name} explosent !`;
setTicker(msg);
addChronicle(msg, 'war');
} else {
SFX.bad();
n.hostileToPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 12);
spawnShockwave(id, '#f43f5e', 75);
addChronicle(`Agent démasqué lors d’une tentative de sabotage en ${n.name}.`, 'danger');
setTicker(`ESPIONNAGE ÉCHOUÉ : ${n.name} dénonce nos services secrets !`);
}
}
},
{
label: `🔥 Déstabilisation politique (${destProb}% · Risque ${100 - destProb}%)`,
cost: 8,
run: () => {
state.stats.bud = clamp(state.stats.bud - 8);
n.spyCooldown = 4;
state.mapAnimations.push({ type: 'contagion', from: state.playerId, to: id, icons: ['🕵️', '🔥'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < destProb) {
SFX.good();
n.stability = clamp(n.stability - 18);
state.trophies.spyOpsWon++;
if (n.stability < 48 || Math.random() < 0.55) {
const reb = REBEL_OPPOSITE_IDEOLOGY[n.ideology] || 'communiste';
n.civilWar = { active: true, turnsLeft: 6, rebelIdeology: reb, progress: 48 };
spawnShockwave(id, '#ef4444', 105);
const msg = `DÉSTABILISATION TOTALE : Une guerre civile (${IDEOLOGY_INFO[reb].short}) éclate en ${n.name} !`;
setTicker(msg);
addChronicle(msg, 'ideology');
} else {
spawnShockwave(id, '#a78bfa', 85);
setTicker(`DÉSTABILISATION : Crise politique majeure provoquée en ${n.name}.`);
addChronicle(`Opération de déstabilisation réussie contre ${n.name}.`, 'ideology');
}
} else {
SFX.bad();
n.hostileToPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 12);
addChronicle(`Réseau d’influence démantelé par le contre-espionnage de ${n.name}.`, 'danger');
setTicker(`INCIDENT DIPLOMATIQUE : Nos agents expulsés de ${n.capital}.`);
}
}
},
{
label: `💼 Espionnage industriel (${indProb}% · Risque ${100 - indProb}%)`,
cost: 5,
run: () => {
state.stats.bud = clamp(state.stats.bud - 5);
n.spyCooldown = 3;
state.mapAnimations.push({ type: 'trade', from: id, to: state.playerId, icons: ['🕵️', '💾'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < indProb) {
SFX.trade();
n.economy = clamp(n.economy - 10);
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.bud = clamp(state.stats.bud + 3);
state.trophies.spyOpsWon++;
if (!state.operatorEspionage) state.operatorEspionage = {};
const targetOpRoute = Array.isArray(cachedFrameTradeRoutes)
? cachedFrameTradeRoutes.find(r => r.operatorOwnerId === id || r.a === id)
: null;
const opMode = (targetOpRoute && targetOpRoute.mode) || (COUNTRIES_MAP[id] && COUNTRIES_MAP[id].isLandlocked ? 'air' : 'sea');
const opKey = `${id}|${opMode}`;
const prevOpSpy = state.operatorEspionage[opKey] ? { ...state.operatorEspionage[opKey] } : {};
prevOpSpy.infiltratedTurns = Math.max(prevOpSpy.infiltratedTurns || 0, 4);
state.operatorEspionage[opKey] = prevOpSpy;
if (typeof markMapDirty === 'function') markMapDirty();
spawnShockwave(state.playerId, '#0A84FF', 85);
const msg = `ESPIONNAGE INDUSTRIEL : Brevets stratégiques de ${n.name} captés et compagnie de fret infiltrée (4 mois) !`;
setTicker(msg);
addChronicle(msg, 'policy');
} else {
SFX.bad();
n.hostileToPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 10);
addChronicle(`Tentative d’espionnage industriel interceptée en ${n.name}.`, 'danger');
setTicker(`ESPIONNAGE ÉCHOUÉ : ${n.name} proteste contre le vol de données.`);
}
}
}
];

const cyberBonus = ((state.cyberDefense || 1) - 1) * 5;
const cyberProb = clamp(Math.round(58 + cyberBonus + (state.stats.pib - n.economy) * 0.2), 32, 92);
ops.push(
{
label: `💻 Cyberattaque boursière (${cyberProb}% · -6% Bud)`,
cost: 6,
run: () => {
state.stats.bud = clamp(state.stats.bud - 6);
n.spyCooldown = 3;
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['💻', '📉'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < cyberProb) {
SFX.cyber();
n.economy = clamp(n.economy - 13);
n.budget = clamp((n.budget ?? 50) - 9);
state.trophies.spyOpsWon++;
spawnShockwave(id, '#38BDF8', 95);
const attrib = Math.random() < Math.max(0.15, 0.45 - cyberBonus * 0.012);
if (attrib) { n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 14); n.hostileToPlayer = true; }
const msg = `💻 CYBERATTAQUE BOURSIÈRE : Les marchés financiers de ${n.name} s’effondrent${attrib ? ' (attribuée !)' : ' (non attribuée)'} !`;
setTicker(msg);
addChronicle(msg, 'war');
publishNewsArticle('CYBERGUERRE', `Krach éclair sur la bourse de ${n.name} après une cyberattaque`, `Une attaque coordonnée a paralysé les ordres boursiers à ${n.capital}.`, false);
} else {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 12);
n.hostileToPlayer = true;
setTicker(`CYBERATTAQUE BLOQUÉE : Le pare-feu de ${n.name} a neutralisé et tracé l’intrusion !`);
addChronicle(`Échec d’une cyberattaque boursière contre ${n.name}.`, 'danger');
}
}
},
{
label: `⚡ Sabotage énergétique & R&D (${cyberProb}% · -7% Bud)`,
cost: 7,
run: () => {
state.stats.bud = clamp(state.stats.bud - 7);
n.spyCooldown = 4;
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['💻', '⚡'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < cyberProb) {
SFX.cyber();
n.economy = clamp(n.economy - 10);
n.budget = clamp((n.budget ?? 50) - 11);
n.rndFreezeTurns = 2;
state.trophies.spyOpsWon++;
spawnShockwave(id, '#F59E0B', 95);
const msg = `⚡ SABOTAGE CYBER-ÉNERGÉTIQUE : Réseau électrique et R&D de ${n.name} paralysés (2 tours) !`;
setTicker(msg);
addChronicle(msg, 'war');
} else {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 14);
n.hostileToPlayer = true;
setTicker(`SABOTAGE DÉJOUÉ : ${n.name} attribue l’attaque énergétique à nos services !`);
addChronicle(`Tentative de sabotage cyber-énergétique échouée contre ${n.name}.`, 'danger');
}
}
},
{
label: `📡 Campagne de désinformation (${cyberProb}% · -5% Bud)`,
cost: 5,
run: () => {
state.stats.bud = clamp(state.stats.bud - 5);
n.spyCooldown = 3;
state.mapAnimations.push({ type: 'contagion', from: state.playerId, to: id, icons: ['📡', '🗣️'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < cyberProb) {
SFX.cyber();
n.stability = clamp(n.stability - 14);
state.softPower = clamp((state.softPower || 40) + 1);
state.trophies.spyOpsWon++;
spawnShockwave(id, '#A78BFA', 85);
const msg = `📡 DÉSINFORMATION : Polarisation massive et chute de popularité du pouvoir à ${n.capital} !`;
setTicker(msg);
addChronicle(msg, 'ideology');
} else {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 10);
setTicker(`INGÉRENCE DÉMASQUÉE : ${n.name} ferme nos fermes numériques.`);
addChronicle(`Campagne de désinformation exposée en ${n.name}.`, 'danger');
}
}
},
{
label: `🔌 Sabotage câble sous-marin (${cyberProb}% · -6% Bud)`,
cost: 6,
run: () => {
state.stats.bud = clamp(state.stats.bud - 6);
n.spyCooldown = 4;
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['🔌', '💥'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < cyberProb) {
SFX.cyber();
n.cableSabotagedTurns = 4;
const linked = getAllInfraCorridors().find(c => c.nations.includes(id));
if (linked) {
const prevSt = getInfraCorridorStatus(linked.id);
state.infraStatus[linked.id] = { ...prevSt, sabotagedTurns: prevSt.upgraded ? 2 : 4, securedTurns: 0, by: state.playerId };
}
state.trophies.spyOpsWon++;
spawnShockwave(linked ? linked.midXY : id, '#22D3EE', 100);
markMapDirty();
const msg = `🔌 CÂBLE SOUS-MARIN SECTIONNÉ : Les flux commerciaux et numériques de ${n.name} sont ralentis (4 tours) !`;
setTicker(msg);
addChronicle(msg, 'war');
} else {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 14);
n.hostileToPlayer = true;
setTicker(`OPÉRATION SOUS-MARINE INTERCEPTÉE : La marine de ${n.name} repousse nos plongeurs !`);
addChronicle(`Échec du sabotage de câble sous-marin contre ${n.name}.`, 'danger');
}
}
}
);

ops.forEach(op => {
const b = document.createElement('button');
b.className = 'btn-map-act';
b.textContent = cd > 0 ? `${op.label} (Délai ${cd}t)` : op.label;
b.disabled = cd > 0 || state.stats.bud < op.cost;
b.onclick = () => {
op.run();
updateAllHUD();
};
actEl.appendChild(b);
});
return;
}
const btnAlly = document.createElement('button');
btnAlly.className = 'btn-map-act';
const needsTrade = !n.tradeWithPlayer;
const allianceBlocked = n.tradeWithPlayer && !n.allyWithPlayer && !compat.canDirectAlly;
const stepCost = needsTrade ? compat.tradeCost : compat.allyCost;
const allyAcc = (!needsTrade && !n.allyWithPlayer && typeof computeDiplomaticAcceptance === 'function')
? computeDiplomaticAcceptance(id, 'alliance')
: null;
if (n.allyWithPlayer) {
btnAlly.textContent = '🕊️/💶 Pacte Actif';
} else if (allianceBlocked) {
btnAlly.textContent = '🔒 Alliance bloquée (Hostilité)';
} else if (n.tradeWithPlayer) {
const pctTag = allyAcc ? ` · ${allyAcc.pct} %` : '';
btnAlly.textContent = stepCost > 0 ? `🕊️ Sceller Alliance (-${stepCost}% Bud${pctTag})` : `🕊️ Sceller Alliance (${allyAcc ? allyAcc.pct + ' %' : ''})`;
if (allyAcc) {
btnAlly.title = formatAcceptanceTooltip(allyAcc);
btnAlly.dataset.accTier = allyAcc.tier;
}
} else {
const tradePct = Math.round((compat.successRate || 0.75) * 100);
btnAlly.textContent = stepCost > 0 ? `💶 Pacte Commercial (-${stepCost}% Bud · ${tradePct} %)` : `🕊️/💶 Alliance & Commerce (${tradePct} %)`;
btnAlly.title = `Probabilité d’accord commercial : ${tradePct} % (${compat.label})`;
}
btnAlly.disabled = atWar || n.allyWithPlayer || n.tradeCooldown > 0 || allianceBlocked || state.stats.bud < stepCost;
btnAlly.onclick = () => {
if (state.stats.bud < stepCost) {
SFX.bad();
setTicker('DIPLOMATIE : Budget insuffisant pour financer cette négociation.');
return;
}
if (needsTrade) {
if (stepCost > 0) state.stats.bud = clamp(state.stats.bud - stepCost);
n.tradeCooldown = 2;
if (Math.random() > compat.successRate) {
SFX.bad();
n.hostileToPlayer = true;
spawnShockwave(id, '#FF453A', 70);
setTicker(`REFUS IDÉOLOGIQUE : ${n.name} rejette l’accord commercial (${compat.label}).`);
addChronicle(`Échec du pacte commercial avec ${n.name} pour incompatibilité idéologique.`, 'danger');
updateAllHUD();
return;
}
SFX.trade();
n.tradeWithPlayer = true;
n.hostileToPlayer = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 14);
if (typeof syncSuperpowersFromNations === 'function') syncSuperpowersFromNations();
state.trophies.tradePacts++;
state.stats.pib = clamp(state.stats.pib + (compat.tier === 'high' ? 4 : 3));
state.stats.bud = clamp(state.stats.bud + (compat.tier === 'high' ? 3 : 2));
if (state.energyCrisis.active && n.specialty && n.specialty.includes('Énergie')) {
state.energyCrisis = { active: false, source: '', turnsLeft: 0 };
addChronicle(`Accord énergétique signé avec ${n.name} : fin de la pénurie !`, 'good');
}
state.mapAnimations.push({ type: 'trade', from: state.playerId, to: id, icons: ['💶', '📦'], ttl: 240, maxTtl: 240 });
spawnShockwave(id, '#FF9F0A', 75);
addChronicle(`Accord commercial signé avec ${n.name} (${compat.label}).`, 'diplomacy');
setTicker(`COMMERCE : Nouvel axe économique entre ${state.nations[state.playerId].name} et ${n.name}.`);
} else {
if (!compat.canDirectAlly) {
SFX.bad();
setTicker('ALLIANCE REFUSÉE : Utilisez d’abord la Contagion Idéologique (✊).');
return;
}
if (stepCost > 0) state.stats.bud = clamp(state.stats.bud - stepCost);
n.tradeCooldown = 2;
const accNow = typeof computeDiplomaticAcceptance === 'function' ? computeDiplomaticAcceptance(id, 'alliance') : { pct: 100, topBlocker: '' };
if (Math.random() * 100 > accNow.pct) {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 3, 0, 100);
if (typeof syncSuperpowersFromNations === 'function') syncSuperpowersFromNations();
spawnShockwave(id, '#FF9F0A', 70);
const reason = accNow.topBlocker ? ` (frein : ${accNow.topBlocker})` : '';
setTicker(`ALLIANCE DÉCLINÉE (${accNow.pct} %) : ${n.name} hésite encore à s’engager${reason}.`);
addChronicle(`Proposition d’alliance refusée par ${n.name} (chance ${accNow.pct} %${reason}).`, 'danger');
showToast(`${n.name} décline l’alliance (${accNow.pct} %)`, `Négociation ajournée${reason}. Renforcez vos relations ou votre Rayonnement.`, 'warn', '🕊️', 3800);
updateAllHUD();
return;
}
SFX.trade();
n.allyWithPlayer = true;
n.hostileToPlayer = false;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 18);
if (typeof syncSuperpowersFromNations === 'function') syncSuperpowersFromNations();
state.softPower = clamp(state.softPower + 2);
state.trophies.alliancesFormed++;
state.stats.pop = clamp(state.stats.pop + (compat.tier === 'high' ? 3 : 2));
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: id, icons: ['🕊️', '📜'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#30D158', 85);
addChronicle(`Alliance stratégique scellée avec ${n.name} (acceptation ${accNow.pct} %).`, 'diplomacy');
setTicker(`ALLIANCE : ${n.name} rejoint notre bloc stratégique mondial (${accNow.pct} %) !`);
}
updateAllHUD();
};
actEl.appendChild(btnAlly);
if (state.regime === 'monarchie' && !atWar && !n.vassalOf) {
if (!n.dynasticMarriage) {
const canMarry = (compat.canDirectAlly || n.allyWithPlayer) && state.stats.bud >= 5;
const btnMarry = document.createElement('button');
btnMarry.className = 'btn-map-act btn-royal';
btnMarry.textContent = '💍 Mariage Dynastique (-5 % Bud)';
btnMarry.disabled = !canMarry;
btnMarry.onclick = () => {
if (!canMarry) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 5);
state.stats.pop = clamp(state.stats.pop + 4);
state.softPower = clamp((state.softPower || 40) + 8, 0, 100);
n.dynasticMarriage = true;
n.tradeWithPlayer = true;
n.allyWithPlayer = true;
n.defensePactWithPlayer = true;
n.hostileToPlayer = false;
n.relWithPlayer = 95;
state.trophies.dynasticMarriages = (state.trophies.dynasticMarriages || 0) + 1;
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: id, icons: ['💍', '👑'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#E5B94C', 95);
addChronicle(`MARIAGE DYNASTIQUE : Union royale scellée entre ${getPlayerDisplayName()} et ${n.name} (Alliance + Défense mutuelle + Prestige) !`, 'diplomacy');
setTicker(`💍 MARIAGE DYNASTIQUE : Les couronnes de ${getPlayerDisplayName()} et ${n.name} sont unies !`);
updateAllHUD();
};
actEl.appendChild(btnMarry);
} else {
const canPU = state.stats.bud >= 12 && (state.softPower || 40) >= 50;
const btnPU = document.createElement('button');
btnPU.className = 'btn-map-act btn-royal';
btnPU.textContent = (state.softPower || 40) < 50
? '👑 Union Personnelle (Rayonnement ≥ 50 % requis)'
: '👑 Proclamer l’Union Personnelle → Vassal (-12 % Bud)';
btnPU.disabled = !canPU;
btnPU.onclick = () => {
if (!canPU) return;
SFX.victory();
state.stats.bud = clamp(state.stats.bud - 12);
if (typeof initVassalRelation === 'function') {
initVassalRelation(n, state.playerId, { loyalty: 84, policy: 'standard' });
} else {
n.vassalOf = state.playerId;
n.allyWithPlayer = true;
n.hostileToPlayer = false;
}
n.ideology = 'monarchie';
syncNationIdeologicalName(n.id, 'monarchie');
if (typeof evaluateBlocIdeologicalExpulsion === 'function') {
evaluateBlocIdeologicalExpulsion(id, 'monarchie', { silentOnSurvive: true });
}
state.trophies.vassalsCreated++;
spawnShockwave(id, '#E5B94C', 135);
addChronicle(`UNION PERSONNELLE : ${n.name} reconnaît la Couronne de ${getPlayerDisplayName()} et devient un État vassal pacifique !`, 'good');
setTicker(`👑 UNION PERSONNELLE : ${n.name} rejoint la Couronne comme État vassal !`);
syncPlayerCouncilSeats(false);
updateAllHUD();
};
actEl.appendChild(btnPU);
}
}
if (n.allyWithPlayer && !atWar) {
const defAcc = (!n.defensePactWithPlayer && typeof computeDiplomaticAcceptance === 'function')
? computeDiplomaticAcceptance(id, 'defense_pact')
: null;
const btnDefPact = document.createElement('button');
btnDefPact.className = 'btn-map-act btn-defense-pact';
btnDefPact.textContent = n.defensePactWithPlayer
? '🛡️ Pacte de Défense Actif'
: `🛡️ Pacte de Défense (-3 % Bud${defAcc ? ` · ${defAcc.pct} %` : ''})`;
btnDefPact.title = defAcc
? `Garantie militaire automatique (Article 5 bilatéral).\n${formatAcceptanceTooltip(defAcc)}`
: 'Garantie militaire automatique : en cas d’agression, cet allié entre immédiatement en guerre ou envoie des convois maritimes de ravitaillement.';
if (defAcc) btnDefPact.dataset.accTier = defAcc.tier;
btnDefPact.disabled = Boolean(n.defensePactWithPlayer) || (n.tradeCooldown || 0) > 0 || state.stats.bud < 3;
btnDefPact.onclick = () => {
if (n.defensePactWithPlayer || (n.tradeCooldown || 0) > 0 || state.stats.bud < 3) return;
state.stats.bud = clamp(state.stats.bud - 3);
n.tradeCooldown = 2;
const accNow = typeof computeDiplomaticAcceptance === 'function' ? computeDiplomaticAcceptance(id, 'defense_pact') : { pct: 100, topBlocker: '' };
if (Math.random() * 100 > accNow.pct) {
SFX.bad();
n.relWithPlayer = clamp((n.relWithPlayer ?? 60) - 3, 0, 100);
spawnShockwave(id, '#FF9F0A', 75);
const reason = accNow.topBlocker ? ` (frein : ${accNow.topBlocker})` : '';
const msg = `PACTE DÉFENSIF DÉCLINÉ (${accNow.pct} %) : ${n.name} refuse la garantie militaire automatique${reason}.`;
setTicker(msg);
addChronicle(`🛡️ Pacte de défense refusé par ${n.name} (chance ${accNow.pct} %${reason}).`, 'danger');
showToast(`${n.name} refuse le pacte (${accNow.pct} %)`, `Garantie défensive déclinée${reason}. Renforcez votre armée ou vos relations.`, 'warn', '🛡️', 3800);
updateAllHUD();
return;
}
SFX.diplomacy();
n.defensePactWithPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 70) + 12);
state.softPower = clamp(state.softPower + 2);
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: id, icons: ['🛡️', '📜'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#64D2FF', 95);
const msg = `PACTE DE DÉFENSE MUTUELLE (🛡️) : Garantie militaire automatique conclue avec ${n.name} (${accNow.pct} %) !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
updateAllHUD();
};
actEl.appendChild(btnDefPact);
}
const playerBlocForRes = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
const targetBlocForRes = typeof getNationBloc === 'function' ? getNationBloc(id) : null;
const sameBlocForRes = Boolean(playerBlocForRes && targetBlocForRes && playerBlocForRes.id === targetBlocForRes.id);
if ((n.allyWithPlayer || n.tradeWithPlayer || sameBlocForRes || isVassal) && !atWar) {
const btnResPact = document.createElement('button');
btnResPact.className = 'btn-map-act';
btnResPact.style.borderColor = n.researchPactWithPlayer ? 'rgba(168,85,247,0.62)' : 'rgba(168,85,247,0.42)';
btnResPact.style.color = n.researchPactWithPlayer ? '#e9d5ff' : '#d8b4fe';
btnResPact.textContent = n.researchPactWithPlayer
? '🔬 Accord de Recherche Actif'
: '🔬 Accord de Recherche (-3 % Bud)';
btnResPact.title = 'Coopération scientifique et technologique bilatérale : accélère vos programmes R&D actifs et renforce votre rayonnement.';
btnResPact.disabled = Boolean(n.researchPactWithPlayer) || (n.tradeCooldown || 0) > 0 || state.stats.bud < 3;
btnResPact.onclick = () => {
if (n.researchPactWithPlayer || (n.tradeCooldown || 0) > 0 || state.stats.bud < 3) return;
state.stats.bud = clamp(state.stats.bud - 3);
n.tradeCooldown = 2;
SFX.diplomacy();
n.researchPactWithPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 60) + 10);
state.softPower = clamp((state.softPower || 40) + 1.5, 0, 100);
let spedMsg = '';
if (state.research && state.research.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - 1);
spedMsg = ` (R&D active accélérée : ${state.research.active.monthsLeft}m restants)`;
}
state.mapAnimations.push({ type: 'alliance', from: state.playerId, to: id, icons: ['🔬', '⚛️'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#A855F7', 90);
const msg = `ACCORD DE RECHERCHE (🔬) : Coopération scientifique scellée avec ${n.name}${spedMsg} !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
updateAllHUD();
};
actEl.appendChild(btnResPact);
}
const playerBlocNow = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
const targetBlocNow = typeof getNationBloc === 'function' ? getNationBloc(id) : null;
if (playerBlocNow && !targetBlocNow && !atWar && !isVassal && typeof inviteNationToPlayerBloc === 'function') {
const invAcc = typeof computeDiplomaticAcceptance === 'function' ? computeDiplomaticAcceptance(id, 'bloc_invite', playerBlocNow) : { pct: 50, tier: 'mid' };
const btnInvBloc = document.createElement('button');
btnInvBloc.className = 'btn-map-act btn-defense-pact';
btnInvBloc.textContent = `🛡️ Inviter dans ${playerBlocNow.name.slice(0, 14)} (-4% · ${invAcc.pct} %)`;
btnInvBloc.title = `Inviter ${n.name} dans le bloc défensif « ${playerBlocNow.name} » (Article 5).\n${formatAcceptanceTooltip(invAcc)}`;
btnInvBloc.dataset.accTier = invAcc.tier;
btnInvBloc.disabled = (n.tradeCooldown || 0) > 0 || state.stats.bud < 4;
btnInvBloc.onclick = () => inviteNationToPlayerBloc(id);
actEl.appendChild(btnInvBloc);
}
const controlledStraitsForDiplo = getControlledStraits();
if (controlledStraitsForDiplo.length > 0 && !n.allyWithPlayer && !isVassal) {
const bestStrait = controlledStraitsForDiplo[0];
const alreadyBlocked = (n.straitBlockadedTurns || 0) > 0;
const btnStraitBlk = document.createElement('button');
btnStraitBlk.className = 'btn-map-act war';
btnStraitBlk.textContent = alreadyBlocked
? `⚓🚫 Sous Blocus (${n.straitBlockadedTurns}t)`
: `⚓🚫 Blocus ${bestStrait.short} (-5 % Bud)`;
btnStraitBlk.title = `Ferme le ${bestStrait.name} aux navires de ${n.name} pour couper son ravitaillement et son économie.`;
btnStraitBlk.disabled = alreadyBlocked || state.stats.bud < 5;
btnStraitBlk.onclick = () => imposeStraitBlockade(bestStrait.id, id);
actEl.appendChild(btnStraitBlk);
}
const softBonusPct = Math.round((state.softPower - 40) * 0.4);
const contagionChance = clamp(Math.round(52 + softBonusPct + (state.stats.pop - n.stability) * 0.35), 25, 92);
const btnContagion = document.createElement('button');
btnContagion.className = 'btn-map-act';
btnContagion.textContent = n.contagionCooldown > 0
? `✊ Contagion (Délai ${n.contagionCooldown}t)`
: `✊ Contagion Idéologique (${contagionChance}%)`;
btnContagion.disabled = atWar || n.ideology === state.regime || n.contagionCooldown > 0;
btnContagion.onclick = () => {
if (state.stats.bud < 10) {
SFX.bad();
setTicker('OPÉRATION IMPOSSIBLE : Budget insuffisant pour financer une opération d’influence.');
return;
}
state.stats.bud = clamp(state.stats.bud - 7);
n.contagionCooldown = 4;
state.mapAnimations.push({ type: 'contagion', from: state.playerId, to: id, icons: ['🕵️', '📜'], ttl: 240, maxTtl: 240 });
if (Math.random() * 100 < contagionChance) {
SFX.good();
const prevIdeo = n.ideology;
const oldContagionName = n.name;
n.ideology = state.regime;
syncNationIdeologicalName(n.id, n.ideology);
n.hostileToPlayer = false;
n.allyWithPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 22);
state.trophies.contagionWins++;
spawnShockwave(id, '#a78bfa', 95);
const renameCont = (n.name !== oldContagionName) ? ` (${oldContagionName} devient « ${n.name} »)` : '';
const msg = `CONTAGION RÉUSSIE : ${n.name} bascule vers notre modèle (${IDEOLOGY_INFO[state.regime].short})${renameCont} et s’allie à nous !`;
setTicker(msg);
addChronicle(msg, 'ideology');
triggerIdeologicalShockwave(id, prevIdeo, state.regime, false);
} else {
SFX.bad();
n.hostileToPlayer = true;
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 10);
spawnShockwave(id, '#f43f5e', 75);
const msg = `OPÉRATION DÉMASQUÉE : ${n.name} expulse nos agents d’influence et durcit sa position.`;
setTicker(msg);
addChronicle(msg, 'ideology');
}
updateAllHUD();
};
actEl.appendChild(btnContagion);
const reach = canLaunchLandInvasion(state.playerId, id);
if (atWar) {
const activeWar = state.wars.find(w => !w.isAIvsAI && ((w.attacker === state.playerId && w.defender === id) || (w.defender === state.playerId && w.attacker === id)));
if (activeWar) {
const tacInsp = typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(activeWar) : null;
const supNow = Math.round(activeWar.supply ?? 88);
const airNow = tacInsp ? Math.round(tacInsp.airSuperiority || 50) : 50;
const pcNow = tacInsp ? Math.round(tacInsp.commandPoints || 0) : 0;
const quickWrap = document.createElement('div');
quickWrap.className = 'insp-war-quick-strip';
quickWrap.innerHTML = `
<div class="insp-war-quick-head">
<span>Front actif · ${typeof formatPlayerFrontMeter === 'function' ? formatPlayerFrontMeter(activeWar.progress || 0, activeWar.attacker === state.playerId).text : `Front ${Math.round(activeWar.progress || 0)} %`}</span>
<span class="tabular">✈️ ${airNow} % · 📦 ${supNow} % · 🎖️ ${pcNow} PC</span>
</div>
<button type="button" class="btn-map-act war-hq-btn" id="btn-insp-warroom" style="width:100%">🎖️ Ouvrir la Salle d’Opérations (3 Secteurs & Interarmées)</button>
`;
const wrInspBtn = quickWrap.querySelector('#btn-insp-warroom');
if (wrInspBtn) wrInspBtn.onclick = () => { SFX.click(); openWarRoomModal(activeWar.id, false); };
actEl.appendChild(quickWrap);
}
const btnPeace = document.createElement('button');
btnPeace.className = 'btn-map-act';
btnPeace.style.borderColor = 'rgba(56, 189, 248, 0.55)';
btnPeace.textContent = '🕊️ Négocier la Paix';
btnPeace.onclick = () => openPeaceNegotiationModal(id);
actEl.appendChild(btnPeace);
} else {
const foreignWar = state.wars.find(w => w.isAIvsAI && (w.attacker === id || w.defender === id));
if (foreignWar) {
const oppId = foreignWar.attacker === id ? foreignWar.defender : foreignWar.attacker;
const oppN = state.nations[oppId];
const oppName = oppN ? oppN.name : oppId;
const proxyCd = n.proxyCooldown || 0;
const btnLendLease = document.createElement('button');
btnLendLease.className = 'btn-map-act';
btnLendLease.style.borderColor = 'rgba(251, 146, 60, 0.58)';
btnLendLease.textContent = proxyCd > 0
? `🎖️ Prêt-Bail (${proxyCd}t)`
: `🎖️ Prêt-Bail vs ${oppName} (-5 % Bud)`;
btnLendLease.title = `Envoyer des armes à ${n.name} dans sa guerre contre ${oppName} (+12 % front, +6 Armée, +12 Relation, -8 relation avec ${oppName}).`;
btnLendLease.disabled = proxyCd > 0 || state.stats.bud < 5;
btnLendLease.onclick = () => {
if (proxyCd > 0 || state.stats.bud < 5) return;
if (typeof SFX.proxyAid === 'function') SFX.proxyAid(); else SFX.trade();
state.stats.bud = clamp(state.stats.bud - 5);
n.proxyCooldown = 3;
n.army = clamp((n.army || 40) + 6, 10, 98);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 12);
n.hostileToPlayer = false;
if (oppN) oppN.relWithPlayer = clamp((oppN.relWithPlayer ?? 50) - 8);
const shift = foreignWar.attacker === id ? 12 : -12;
foreignWar.progress = clamp((foreignWar.progress || 50) + shift, 5, 95);
state.mapAnimations.push({ type: 'arms', from: state.playerId, to: id, icons: ['🎖️', '✈️'], ttl: 240, maxTtl: 240 });
spawnShockwave(id, '#FB923C', 95);
const msg = `PRÊT-BAIL MILITAIRE : Livraison d’armes stratégiques à ${n.name} face à ${oppName} !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
if (typeof showToast === 'function') showToast('Prêt-Bail expédié', `${n.name} renforce son front contre ${oppName} (+12 % Relation).`, 'info', '🎖️', 3600);
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnLendLease);

const btnMediate = document.createElement('button');
btnMediate.className = 'btn-map-act';
btnMediate.style.borderColor = 'rgba(52, 211, 153, 0.58)';
btnMediate.textContent = '🕊️ Médiation de Paix (-4 % Bud)';
btnMediate.title = `Imposer un cessez-le-feu diplomatique entre ${n.name} et ${oppName} (+8 Rayonnement, -8 tension DEFCON, +10 relations).`;
btnMediate.disabled = state.stats.bud < 4 || (state.softPower || 0) < 35;
btnMediate.onclick = () => {
if (state.stats.bud < 4 || (state.softPower || 0) < 35) return;
if (typeof SFX.treaty === 'function') SFX.treaty(); else SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
state.softPower = clamp((state.softPower || 40) + 8, 0, 100);
adjustDefconTension(-8);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 10);
if (oppN) oppN.relWithPlayer = clamp((oppN.relWithPlayer ?? 50) + 10);
const wIdx = state.wars.indexOf(foreignWar);
if (wIdx >= 0) {
const ended = state.wars.splice(wIdx, 1)[0];
recordWarConclusion(ended, 'mediation', null, `Cessez-le-feu négocié par ${getPlayerDisplayName()}`);
}
spawnShockwave(id, '#34D399', 110);
const msg = `MÉDIATION HISTORIQUE : ${getPlayerDisplayName()} obtient un cessez-le-feu entre ${n.name} et ${oppName} !`;
setTicker(msg);
addChronicle(msg, 'good');
if (typeof showToast === 'function') showToast('Cessez-le-feu signé !', `Paix négociée entre ${n.name} et ${oppName} (+8 Rayonnement, DEFCON apaisé).`, 'good', '🕊️', 4200);
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnMediate);
}
if (!atWar && n.vassalOf && n.vassalOf !== state.playerId) {
if (typeof ensureVassalState === 'function') ensureVassalState(n);
const lordN = state.nations[n.vassalOf];
const alreadySupporting = Array.isArray(n.independenceSupporters) && n.independenceSupporters.includes(state.playerId);
const btnSupInd = document.createElement('button');
btnSupInd.className = 'btn-map-act';
btnSupInd.style.borderColor = alreadySupporting ? 'rgba(251, 146, 60, 0.72)' : 'rgba(249, 115, 22, 0.55)';
btnSupInd.textContent = alreadySupporting
? `🔥 Soutien Indépendance Actif (Loy. ${Math.round(n.vassalLoyalty ?? 60)} % · Retirer)`
: `🔥 Soutenir l’Indépendance vs ${lordN ? lordN.name : n.vassalOf} (-6 % Bud)`;
btnSupInd.title = alreadySupporting
? `Vous financez les indépendantistes de ${n.name} (-3,2 % loyauté/mois). Cliquez pour stopper le soutien.`
: `Finance secrètement l’indépendance de ${n.name} (-14 % loyauté immédiat, -3,2 %/mois) pour provoquer une guerre d’indépendance contre ${lordN ? lordN.name : n.vassalOf} !`;
btnSupInd.disabled = !alreadySupporting && state.stats.bud < 6;
btnSupInd.onclick = () => {
if (alreadySupporting) {
SFX.click();
n.independenceSupporters = (n.independenceSupporters || []).filter(sid => sid !== state.playerId);
setTicker(`Soutien à l’indépendance de ${n.name} suspendu.`);
updateAllHUD();
renderInspector();
return;
}
if (state.stats.bud < 6) return;
SFX.cyber();
state.stats.bud = clamp(state.stats.bud - 6);
if (!Array.isArray(n.independenceSupporters)) n.independenceSupporters = [];
if (!n.independenceSupporters.includes(state.playerId)) n.independenceSupporters.push(state.playerId);
n.vassalLoyalty = clamp((n.vassalLoyalty ?? 65) - 14, 0, 100);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + 12, 0, 100);
if (lordN) lordN.relWithPlayer = clamp((lordN.relWithPlayer ?? 50) - 12, 0, 100);
pushMapAnimSafe({ type: 'contagion', from: state.playerId, to: id, icons: ['🔥', '🕵️'], ttl: 240, maxTtl: 240 });
spawnShockwave(id, '#F97316', 90);
const msg = `🔥 SOUTIEN À L’INDÉPENDANCE : Vos agents arment les indépendantistes ${formatCountryWithArticle(n.name, { prep: 'de' })} (Loyauté chute à ${Math.round(n.vassalLoyalty)} %) !`;
setTicker(msg);
addChronicle(msg, 'diplomacy');
if (n.vassalLoyalty <= 15 && typeof triggerVassalIndependenceWar === 'function') {
triggerVassalIndependenceWar(n);
}
updateAllHUD();
renderInspector();
};
actEl.appendChild(btnSupInd);
}
if (reach.allowed) {
const foreignLord = (n.vassalOf && n.vassalOf !== state.playerId) ? state.nations[n.vassalOf] : null;
const btnWar = document.createElement('button');
btnWar.className = 'btn-map-act war';
const modeLbl = reach.mode === 'amphibie' ? 'Amphibie' : 'Terrestre';
btnWar.textContent = state.stats.arm > 55
? (foreignLord ? `🚀 Offensive (${modeLbl} · ⚠️ Suzerain ${foreignLord.name})` : `🚀 Offensive (${modeLbl})`)
: '🚀 Offensive (Armée > 55 %)';
btnWar.title = foreignLord
? `${reach.reason}\n⚠️ ATTENTION : ${n.name} est vassal de ${foreignLord.name}, qui interviendra immédiatement en guerre pour le défendre !`
: reach.reason;
btnWar.disabled = state.stats.arm <= 55;
btnWar.onclick = () => {
if (state.stats.arm <= 55 || atWar) return;
const warObj = {
id: `pwar_${state.turn}_${id}`,
attacker: state.playerId,
defender: id,
progress: 12,
playerDeployment: 45,
supply: 90,
supplyBlocked: false,
enemySupply: 86,
enemySupplyBlocked: false,
interdictionTurns: 0,
enemyInterdictionTurns: 0,
airliftCooldown: 0,
isAIvsAI: false,
isNewOffensive: true,
warKind: foreignLord ? 'vs_vassal' : 'standard'
};
openDeploymentModal(warObj, true);
};
actEl.appendChild(btnWar);
} else {
const btnBlocked = document.createElement('button');
btnBlocked.className = 'btn-map-act';
btnBlocked.disabled = true;
btnBlocked.title = reach.reason;
btnBlocked.textContent = '🚫 Invasion hors portée';
actEl.appendChild(btnBlocked);
const rcd = n.remoteCooldown || 0;
const playerHasCoast = getControlledTerritories(state.playerId).some(tid => !getCountryDef(tid)?.isLandlocked);
const targetHasCoast = (typeof getEmpireDirectTerritories === 'function' ? getEmpireDirectTerritories(id) : [id]).some(tid => !getCountryDef(tid)?.isLandlocked);
const hasFleet = state.military?.corps?.includes('expeditionary');
const hasAero = state.military?.corps?.includes('aerospace');
if (playerHasCoast && targetHasCoast) {
const btnBlockade = document.createElement('button');
btnBlockade.className = 'btn-map-act war';
btnBlockade.textContent = rcd > 0
? `⚓ Blocus Naval (Délai ${rcd}t)`
: '⚓ Blocus Naval (-5 % Bud)';
btnBlockade.title = 'Étrangle le commerce maritime et le budget de cette nation à distance sans invasion terrestre.';
btnBlockade.disabled = rcd > 0 || state.stats.bud < 5 || state.stats.arm < 35;
btnBlockade.onclick = () => {
if (rcd > 0 || state.stats.bud < 5 || state.stats.arm < 35) return;
SFX.war();
state.stats.bud = clamp(state.stats.bud - 5);
n.remoteCooldown = 3;
const ecoHit = hasFleet ? 16 : 11;
const budHit = hasFleet ? 14 : 9;
n.economy = clamp(n.economy - ecoHit);
n.budget = clamp((n.budget ?? 50) - budHit);
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 18);
n.allyWithPlayer = false;
n.tradeWithPlayer = false;
n.hostileToPlayer = true;
adjustDefconTension(3);
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['⚓', '🚫'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#0A84FF', 95);
const msg = `BLOCUS NAVAL : Notre marine bloque les ports de ${n.name} (${hasFleet ? 'Flotte Expéditionnaire active' : 'asphyxie commerciale'}) !`;
setTicker(msg);
addChronicle(msg, 'war');
updateAllHUD();
};
actEl.appendChild(btnBlockade);
}
const btnStrike = document.createElement('button');
btnStrike.className = 'btn-map-act war';
btnStrike.textContent = rcd > 0
? `🚀 Missiles & Cyber (Délai ${rcd}t)`
: '🚀 Missiles & Cyber (-6 % Bud)';
btnStrike.title = 'Frappes de missiles longue portée et cyberguerre ciblant les infrastructures militaires et industrielles.';
btnStrike.disabled = rcd > 0 || state.stats.bud < 6 || state.stats.arm < 40;
btnStrike.onclick = () => {
if (rcd > 0 || state.stats.bud < 6 || state.stats.arm < 40) return;
SFX.war();
state.stats.bud = clamp(state.stats.bud - 6);
n.remoteCooldown = 3;
const armHit = hasAero ? 16 : 11;
const ecoHit = hasAero ? 10 : 7;
n.army = clamp(n.army - armHit);
n.economy = clamp(n.economy - ecoHit);
recordRemoteStrikeCasualties(state.playerId, id, armHit, ecoHit, 'Missiles & Cyber');
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 22);
n.allyWithPlayer = false;
n.tradeWithPlayer = false;
n.hostileToPlayer = true;
adjustDefconTension(4);
state.mapAnimations.push({ type: 'war', from: state.playerId, to: id, icons: ['🚀', '💻'], ttl: 260, maxTtl: 260 });
spawnShockwave(id, '#FF453A', 100);
const msg = `FRAPPES & CYBERGUERRE : Nos missiles et unités cyber paralysent les défenses de ${n.name}${hasAero ? ' (Force Aérospatiale +40 %)' : ''} !`;
setTicker(msg);
addChronicle(msg, 'war');
updateAllHUD();
};
actEl.appendChild(btnStrike);
}
}
}
function openDeploymentModal(warObj, isInitial) {
if (typeof openWarRoomModal === 'function') {
openWarRoomModal(warObj, Boolean(isInitial || (warObj && warObj.isNewOffensive)));
return;
}
}
function openCensureModal() {
SFX.revolution();
document.getElementById('censure-desc').textContent =
`Votre majorité parlementaire est tombée à ${state.parliamentMajority} % (< 30 %). L’opposition dépose une Motion de Censure contre le gouvernement !`;
const acts = document.getElementById('censure-actions');
acts.innerHTML = '';
const btnConcede = document.createElement('button');
btnConcede.className = 'choice-btn';
btnConcede.innerHTML = `
<strong style="display:block;font-size:14px">Négocier un Pacte de Législature avec l’Opposition</strong>
<span style="font-size:12px;color:var(--text-muted)">Cède une réforme budgétaire (-6 % Budget, +3 % Pouvoir d’achat) pour rétablir une majorité parlementaire à 46 %.</span>
        `;
btnConcede.onclick = () => {
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 6);
state.stats.pouv = clamp(state.stats.pouv + 3);
state.parliamentMajority = 46;
addChronicle('Motion de censure évitée grâce à un compromis parlementaire.', 'policy');
setTicker('PARLEMENT : Compromis trouvé avec l’opposition, le gouvernement tient.');
closeModal('modal-censure');
updateAllHUD();
};
acts.appendChild(btnConcede);
const btnDissolve = document.createElement('button');
btnDissolve.className = 'choice-btn';
btnDissolve.style.borderColor = 'rgba(244, 63, 94, 0.55)';
btnDissolve.innerHTML = `
<strong style="display:block;font-size:14px">Dissoudre l’Assemblée & Convoquer des Législatives Anticipées</strong>
<span style="font-size:12px;color:var(--text-muted)">Remet la majorité entre les mains des électeurs (succès proportionnel à Popularité + Pouvoir d’achat).</span>
        `;
btnDissolve.onclick = () => {
const score = state.stats.pop * 0.55 + state.stats.pouv * 0.35 + Math.random() * 16;
closeModal('modal-censure');
if (score >= 44) {
SFX.victory();
state.parliamentMajority = clamp(Math.round(score + 12), 51, 74);
state.stats.pop = clamp(state.stats.pop + 4);
spawnShockwave(state.playerId, '#10b981', 110);
addChronicle(`DISSOLUTION RÉUSSIE : Nouvelle majorité élue (${state.parliamentMajority} %).`, 'good');
setTicker(`LÉGISLATIVES : Le camp présidentiel obtient ${state.parliamentMajority} % des sièges !`);
updateAllHUD();
} else {
SFX.bad();
state.parliamentMajority = 42;
state.censureCooldown = 8;
state.stats.bud = clamp(state.stats.bud - 4);
state.stats.pop = clamp(state.stats.pop + 6);
const cohabMsg = `COHABITATION PARLEMENTAIRE (${Math.round(score)} %) : L’opposition remporte les législatives anticipées. Gouvernement de cohabitation formé (-4 % Bud, +6 % Pop) ; votre campagne continue.`;
addChronicle(cohabMsg, 'policy');
setTicker('COHABITATION : Nouveau gouvernement de compromis formé au Parlement.');
showToast('Cohabitation parlementaire', 'L’opposition entre au gouvernement mais votre mandat se poursuit.', 'warn', '🏛️', 4600);
updateAllHUD();
}
};
acts.appendChild(btnDissolve);
openModal('modal-censure');
}
function proclaimFederation() {
AntiCheat.auditRuntime('proclaim_federation');
const evalRes = evaluatePancontinentalEligibility();
if (!evalRes.eligible) {
SFX.bad();
setTicker(`UNION PANCONTINENTALE VERROUILLÉE : ${evalRes.missingReasons[0] || 'Conditions géopolitiques insuffisantes.'}`);
return false;
}
const bloc = evalRes.controlled;
const fedName = getFederationNameForBloc(bloc);
state.stats.bud = clamp(state.stats.bud - 25);
adjustDefconTension(12);
addThreatLevel(15, `proclamation de ${fedName}`);
state.federation = { name: fedName, members: [...bloc] };
state.trophies.federationsProclaimed++;
state.stats.pop = clamp(state.stats.pop + 6);
state.stats.pib = clamp(state.stats.pib + 5);
state.softPower = clamp(state.softPower + 8);
let rivalsAlarmed = 0;
for (const id in state.nations) {
const n = state.nations[id];
if (!n || id === state.playerId || isNationConquered(n) || n.allyWithPlayer || n.vassalOf === state.playerId) continue;
const def = COUNTRIES_MAP[id];
if (def && (def.tier === 'superpuissance' || def.tier === 'grande' || def.tier === 'majeure')) {
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) - 18);
n.hostileToPlayer = true;
rivalsAlarmed++;
}
}
SFX.victory();
spawnShockwave(state.playerId, '#fde047', 175);
const msg = `PROCLAMATION HISTORIQUE : ${fedName} unifie ${evalRes.fullSovereignCount} États souverains sur ${evalRes.solidContinents.length} continents (-25 % Bud, +12 Tension, ${rivalsAlarmed} grandes puissances alarmées) !`;
setTicker(msg);
addChronicle(msg, 'good');
publishNewsArticle(
'BOULEVERSEMENT PLANÉTAIRE',
`Proclamation historique de l’${fedName} par ${getPlayerDisplayName()}`,
`Réunissant ${evalRes.fullSovereignCount} États souverains (dont ${evalRes.majorPowerCount} grandes puissances) sur ${evalRes.solidContinents.length} continents, ${getPlayerDisplayName()} inaugure l’${fedName}. Les chancelleries rivales dénoncent une hégémonie sans précédent.`,
true
);
AntiCheat.syncShadow();
renderNationFormables();
renderNationSummaryStrip();
updateAllHUD();
return true;
}
const NATION_TAB_TO_GROUP = {
focus: 'gov', ideology: 'gov', formables: 'gov',
economy: 'econ', rnd: 'econ', projects: 'econ',
military: 'def', blocs: 'def', space: 'def',
ranking: 'world', continents: 'world'
};
const NATION_GROUP_LAST_TAB = {
gov: 'focus',
econ: 'economy',
def: 'military',
world: 'ranking'
};
let _activeNationTab = 'ranking';
const NATION_TAB_GUIDES = {
ranking: {
title: '🏆 Classement Mondial (249 Nations)',
desc: 'Comparez la puissance économique, militaire et territoriale de tous les pays. Cliquez sur une nation pour ouvrir sa fiche diplomatique.'
},
continents: {
title: '🌍 Continents, Marché & Détroits',
desc: 'Suivez les cours mondiaux (pétrole, puces, céréales, terres rares), vos pactes continentaux et le contrôle des 10 détroits stratégiques.'
},
focus: {
title: '🎯 Cap Stratégique & Objectifs',
desc: 'Choisissez une doctrine nationale pluriannuelle et validez vos missions pour gagner des bonus immédiats de budget, PIB et prestige.'
},
ideology: {
title: '🏛️ Régime, Parlement & Identité',
desc: 'Pilotez votre majorité parlementaire, ajustez votre orientation politique et personnalisez le nom ou les drapeaux de votre nation.'
},
formables: {
title: '👑 Nations Formables & Union Continentale',
desc: 'Unifiez des territoires historiques ou proclamez une fédération continentale pour débloquer des bonus permanents de puissance.'
},
economy: {
title: '📈 Bourse, Dette Souveraine & Fiscalité',
desc: 'Réglez votre pression fiscale, gérez votre dette et soutenez vos grandes entreprises nationales pour faire grimper votre PIB.'
},
rnd: {
title: '🔬 Recherche & Développement (30 Technologies)',
desc: 'Débloquez des percées en énergie, défense, cyber, industrie, société et espace pour obtenir un avantage décisif durable.'
},
projects: {
title: '🏗️ Grands Projets Nationaux',
desc: 'Financez des chantiers monumentaux afin de transformer durablement vos infrastructures, votre soft power et votre économie.'
},
military: {
title: '🎖️ État-Major, Corps & Doctrine',
desc: 'Nommez un chef d’état-major, sélectionnez votre doctrine de combat et renforcez vos divisions pour dominer les théâtres d’opérations.'
},
blocs: {
title: '🛡️ Blocs & Coalitions Internationales',
desc: 'Rejoignez ou fondez une alliance géopolitique pour sécuriser vos frontières, partager votre défense et peser face aux superpuissances.'
},
space: {
title: '🚀 Course à l’Espace',
desc: 'Assemblez et lancez vos programmes spatiaux (orbite, Lune, Mars, interstellaire) pour rayonner à l’échelle mondiale.'
}
};
function renderNationTabGuide(tab) {
const host = document.getElementById('nation-tab-guide');
if (!host) return;
const info = NATION_TAB_GUIDES[tab] || NATION_TAB_GUIDES.ranking;
let tipText = '';
let tipCls = '';
if (state.started) {
const readyMissions = (state.missions || []).filter(m => evaluateMissionProgress(m).done).length;
const readyForms = getReadyFormables().length;
const rndIdle = !state.research?.active && (state.research?.completed || []).length < RESEARCH_TECHS_DEF.length;
const debtPct = state.debt ? Math.round(state.debt.ratioPct) : 65;
if (tab === 'ranking') {
tipText = 'Astuce : cliquez sur un pays pour ouvrir la diplomatie';
} else if (tab === 'focus') {
if (readyMissions > 0) { tipText = `${readyMissions} mission(s) prête(s) à réclamer`; tipCls = 'ready'; }
else if (!state.nationalFocus) { tipText = 'Sélectionnez un Cap national gratuit ci-dessous'; tipCls = 'warn'; }
else { tipText = `Cap actif · ${state.nationalFocus.monthsLeft} mois restants`; }
} else if (tab === 'rnd') {
if (rndIdle) { tipText = 'Emplacement libre : lancez une technologie'; tipCls = 'warn'; }
else if (state.research?.active) { tipText = `En cours : ${state.research.active.name || 'Technologie'}`; tipCls = 'ready'; }
} else if (tab === 'economy') {
if (debtPct >= 140) { tipText = `Dette élevée (${debtPct}% PIB) : réduisez les dépenses`; tipCls = 'warn'; }
else { tipText = `Note souveraine : ${state.debt?.rating || 'A'} · Dette ${debtPct}%`; }
} else if (tab === 'formables') {
if (readyForms > 0) { tipText = `${readyForms} nation(s) formable(s) prête(s) !`; tipCls = 'ready'; }
else { tipText = 'Contrôlez les territoires requis pour proclamer une union'; }
} else if (tab === 'space') {
tipText = state.spaceProgram?.activeStage ? 'Programme spatial en cours de construction' : 'Démarrez une étape pour lancer votre fusée 3D';
if (state.spaceProgram?.activeStage) tipCls = 'ready';
} else if (tab === 'military') {
tipText = state.military?.doctrine ? 'Doctrine active · Ajustez vos corps d’armée' : 'Choisissez une doctrine militaire pour renforcer vos troupes';
if (!state.military?.doctrine) tipCls = 'warn';
} else if (tab === 'continents') {
tipText = 'Surveillez vos réserves stratégiques et la liberté des détroits';
}
}
host.innerHTML = `
<div class="nation-guide-copy">
<div class="nation-guide-title">${info.title}</div>
<div class="nation-guide-desc">${info.desc}</div>
</div>
${tipText ? `<div class="nation-guide-tip ${tipCls}">${escapeHTML(tipText)}</div>` : ''}
`;
}
function renderNationSummaryStrip() {
const host = document.getElementById('nation-summary-strip');
if (!host || !state.started || !state.playerId) return;
const ranking = getSortedRanking();
const rkIdx = ranking.findIndex(r => r.id === state.playerId);
const tierMeta = getPlayerTierMeta();
const ideoMeta = IDEOLOGY_INFO[state.regime] || IDEOLOGY_INFO.centre;
const isDemo = !ideoMeta.radical;
const debtPct = state.debt ? Math.round(state.debt.ratioPct) : 65;
const fp = FISCAL_POLICIES_DEF.find(x => x.id === state.fiscalPolicy) || FISCAL_POLICIES_DEF[1];
const activeFocus = getActiveNationalFocusDef();
const debtCls = debtPct >= 150 ? 'danger' : debtPct >= 105 ? 'warn' : '';
const parlCls = isDemo && state.parliamentMajority < 35 ? 'danger' : isDemo && state.parliamentMajority < 50 ? 'warn' : '';
host.innerHTML = `
<div class="nation-summary-left">
<canvas id="nation-sum-flag" width="52" height="34" style="width:34px;height:22px;border-radius:4px;border:1px solid rgba(255,255,255,0.24);flex-shrink:0"></canvas>
<div class="nation-summary-id">
<div class="nation-summary-name-row">
<strong class="nation-summary-name">${escapeHTML(getPlayerDisplayName())}</strong>
<span class="tier-badge ${tierMeta.id}">${escapeHTML(tierMeta.label)}</span>
</div>
<div class="nation-summary-meta">${escapeHTML(ideoMeta.label)} · ${escapeHTML(fp.icon)} ${escapeHTML(fp.name)}</div>
</div>
</div>
<div class="nation-summary-pills">
<button type="button" class="nation-sum-chip tabular" data-sum-jump="ranking" title="Voir le classement mondial">🏆 #${rkIdx >= 0 ? rkIdx + 1 : '—'}/${ranking.length}</button>
${isDemo ? `<button type="button" class="nation-sum-chip tabular ${parlCls}" data-sum-jump="ideology" title="Majorité parlementaire">🏛️ ${state.parliamentMajority}%</button>` : ''}
<button type="button" class="nation-sum-chip tabular ${debtCls}" data-sum-jump="economy" title="Gérer Bourse, Dette & Fiscalité">🏦 ${debtPct}%</button>
<button type="button" class="nation-sum-chip" data-sum-jump="focus" title="Cap stratégique & Objectifs">${activeFocus ? `${activeFocus.icon} ${escapeHTML(activeFocus.name)} (${state.nationalFocus.monthsLeft}m)` : '🎯 Choisir un Cap'}</button>
</div>
`;
const flagCv = document.getElementById('nation-sum-flag');
if (flagCv) {
paintFlagToCanvas(flagCv, state.playerId, state.regime);
}
host.querySelectorAll('[data-sum-jump]').forEach(btn => {
btn.onclick = () => {
SFX.click();
setActiveNationTab(btn.dataset.sumJump);
};
});
}
function updateNationPoleBadges() {
if (!state.started) return;
const readyMissions = (state.missions || []).filter(m => evaluateMissionProgress(m).done).length;
const readyForms = getReadyFormables().length;
const fedEval = evaluatePancontinentalEligibility();
const fedReady = !state.federation ? fedEval.eligible : (fedEval.controlled.length > state.federation.members.length && fedEval.eligible);
const govDot = document.getElementById('pole-dot-gov');
if (govDot) {
const hasGovAlert = readyMissions > 0 || readyForms > 0 || fedReady;
govDot.classList.toggle('show', hasGovAlert);
govDot.style.background = readyMissions > 0 ? '#30D158' : '#F5C451';
govDot.style.boxShadow = 'none';
}
const econDot = document.getElementById('pole-dot-econ');
const debtAlert = Boolean(state.debt && state.debt.ratioPct >= 140);
const rndIdle = !state.research?.active && (state.research?.completed || []).length < RESEARCH_TECHS_DEF.length && state.stats.bud >= 8;
if (econDot) {
econDot.classList.toggle('show', debtAlert || rndIdle);
econDot.style.background = debtAlert ? '#FF453A' : '#38BDF8';
econDot.style.boxShadow = 'none';
}
const defDot = document.getElementById('pole-dot-def');
if (defDot) {
const hasSpaceActive = Boolean(state.spaceProgram && state.spaceProgram.activeStage);
defDot.classList.toggle('show', hasSpaceActive);
defDot.style.background = '#FACC15';
defDot.style.boxShadow = 'none';
}
const tabFormBtn = document.getElementById('tab-btn-formables');
if (tabFormBtn) {
const totalFormReady = readyForms + (fedReady ? 1 : 0);
tabFormBtn.innerHTML = totalFormReady > 0
? `<span class="nation-nav-icon">👑</span><span class="nation-nav-text">Formables &amp; Union</span><span class="nation-nav-badge">${totalFormReady}</span>`
: `<span class="nation-nav-icon">👑</span><span class="nation-nav-text">Formables &amp; Union</span>`;
}
const tabFocusBtn = document.getElementById('tab-btn-focus');
if (tabFocusBtn) {
tabFocusBtn.innerHTML = readyMissions > 0
? `<span class="nation-nav-icon">🎯</span><span class="nation-nav-text">Cap &amp; Objectifs</span><span class="nation-nav-badge">${readyMissions}</span>`
: `<span class="nation-nav-icon">🎯</span><span class="nation-nav-text">Cap &amp; Objectifs</span>`;
}
const tabRndBtn = document.getElementById('tab-btn-rnd');
if (tabRndBtn) {
tabRndBtn.innerHTML = rndIdle
? `<span class="nation-nav-icon">🔬</span><span class="nation-nav-text">Recherche &amp; Dév.</span><span class="nation-nav-badge info">Libre</span>`
: `<span class="nation-nav-icon">🔬</span><span class="nation-nav-text">Recherche &amp; Dév.</span>`;
}
}
function renderSingleNationTab(tab) {
if (tab === 'ranking') renderNationLeaderboard();
else if (tab === 'focus') renderNationFocus();
else if (tab === 'economy') renderNationEconomy();
else if (tab === 'blocs') renderNationBlocs();
else if (tab === 'space') renderNationSpace();
else if (tab === 'formables') renderNationFormables();
else if (tab === 'rnd') renderNationRnd();
else if (tab === 'continents') renderNationContinents();
else if (tab === 'military') renderNationMilitary();
else if (tab === 'projects') renderNationProjects();
else if (tab === 'ideology') renderNationIdeologies();
}
const NATION_TAB_SHORT_LABELS = {
ranking: '🏆 Classement (249)',
continents: '🌍 Continents & Détroits',
focus: '🎯 Cap & Objectifs',
ideology: '🏛️ Régime & Parlement',
formables: '👑 Formables & Union',
economy: '📈 Bourse & Dette',
rnd: '🔬 Recherche & Dév.',
projects: '🏗️ Grands Projets',
military: '🎖️ État-Major',
blocs: '🛡️ Blocs & Coalitions',
space: '🚀 Course à l’Espace'
};
function setNationGroupCollapsed(group, collapsed) {
const grpEl = document.querySelector(`[data-nav-group="${group}"]`);
const poleBtn = document.querySelector(`[data-nation-group="${group}"]`);
if (grpEl) grpEl.classList.toggle('group-collapsed', Boolean(collapsed));
if (poleBtn) poleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
}
function toggleNationCategoryGroup(group) {
const grpEl = document.querySelector(`[data-nav-group="${group}"]`);
if (!grpEl) return;
const isCollapsed = grpEl.classList.contains('group-collapsed');
setNationGroupCollapsed(group, !isCollapsed);
}
function setNationMobileDrawerOpen(open) {
const sidebar = document.getElementById('nation-subtabs-bar');
const toggleBtn = document.getElementById('nation-mobile-nav-toggle');
if (sidebar) sidebar.classList.toggle('mobile-drawer-open', Boolean(open));
if (toggleBtn) {
toggleBtn.classList.toggle('open', Boolean(open));
toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}
}
function toggleNationMobileDrawer() {
const sidebar = document.getElementById('nation-subtabs-bar');
const isOpen = Boolean(sidebar && sidebar.classList.contains('mobile-drawer-open'));
setNationMobileDrawerOpen(!isOpen);
}
function setActiveNationTab(tab) {
if (!NATION_TAB_TO_GROUP[tab]) tab = 'ranking';
_activeNationTab = tab;
const group = NATION_TAB_TO_GROUP[tab];
NATION_GROUP_LAST_TAB[group] = tab;
setNationGroupCollapsed(group, false);
document.querySelectorAll('[data-nation-group]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.nationGroup === group);
});
document.querySelectorAll('[data-nav-group]').forEach(grpEl => {
grpEl.classList.toggle('group-active', grpEl.dataset.navGroup === group);
});
document.querySelectorAll('[data-nation-tab]').forEach(b => {
const inGroup = b.dataset.group === group;
const isMatch = b.dataset.nationTab === tab;
b.classList.toggle('hidden-subtab', !inGroup);
b.classList.toggle('active', isMatch);
});
const mobLabel = document.getElementById('nation-mobile-current-label');
if (mobLabel) mobLabel.textContent = NATION_TAB_SHORT_LABELS[tab] || '🏆 Classement (249)';
if (window.innerWidth <= 850) {
setNationMobileDrawerOpen(false);
}
['ranking','focus','economy','blocs','space','formables','rnd','continents','military','projects','ideology'].forEach(t => {
const el = document.getElementById(`nation-tab-${t}`);
if (el) el.style.display = t === tab ? 'block' : 'none';
});
renderNationSummaryStrip();
updateNationPoleBadges();
renderNationTabGuide(tab);
renderSingleNationTab(tab);
const pane = document.getElementById('nation-main-pane');
if (pane) pane.scrollTop = 0;
}
let _selectedBlocColor = BLOC_CUSTOM_COLORS[0];
function renderNationEconomy() {
const wrap = document.getElementById('nation-tab-economy');
if (!wrap) return;
if (!state.debt) state.debt = createDefaultDebtState(state.playerId);
if (!state.corporate) state.corporate = createDefaultCorporateState(state.playerId);
const { avgSize, giantCorps } = recomputeCorporateIndex();
const debt = state.debt;
const corp = state.corporate;
const inWar = state.wars.some(w => !w.isAIvsAI);
const rating = computeCreditRating(debt.ratioPct, state.stats.pib, inWar, avgSize);
debt.rating = rating.grade;
debt.interestRate = rating.rate;
const ideoMode = getCorporateIdeologyMode(state.regime);
const ideoLocks = typeof getCorporateIdeologyLocks === 'function'
? getCorporateIdeologyLocks(state.regime)
: { governsCompanies: false, lockedFiscalIds: [], lockedParts: [], fiscalReason: '', changeHint: '' };
const tierMeta = getPlayerTierMeta();
const lowDebtBonus = typeof getLowDebtBonus === 'function'
? getLowDebtBonus(debt.ratioPct, debt.crisisActive)
: { tier: 0, bud: 0, pib: 0, pouv: 0, confDelta: 0, corpIndexMult: 1, softPower: 0, scoreBonus: 0, nextThreshold: 60, nextLabel: 'Finances saines' };
const monthlyInterest = debt.ratioPct > 110
? Math.min(1.2, ((debt.ratioPct - 108) / 85) * ((debt.interestRate || rating.rate) / 5.0)).toFixed(1)
: '0.0';
const deltaSign = corp.lastDeltaPct >= 0 ? '+' : '';
const debtDeltaSign = (debt.lastDelta || 0) >= 0 ? '+' : '';
const debtCls = debt.ratioPct >= 140 ? 'debt-crit' : debt.ratioPct >= 95 ? 'debt-warn' : lowDebtBonus.tier > 0 ? 'debt-good' : '';
const canBond = (debt.bondCooldown || 0) === 0 && debt.ratioPct < 245;
const canRepay = state.stats.bud >= 8 && debt.ratioPct >= 6;
const canFmi = debt.ratioPct >= 140 && (debt.fmiCooldown || 0) === 0;
const lowDebtBonusChips = [];
if (lowDebtBonus.tier > 0) {
if (lowDebtBonus.bud > 0) lowDebtBonusChips.push(`+${lowDebtBonus.bud.toFixed(2).replace(/0$/, '').replace('.', ',')} % Bud/m`);
if (lowDebtBonus.pib > 0) lowDebtBonusChips.push(`+${lowDebtBonus.pib.toFixed(2).replace(/0$/, '').replace('.', ',')} % PIB/m`);
if (lowDebtBonus.pouv > 0) lowDebtBonusChips.push(`+${lowDebtBonus.pouv.toFixed(2).replace(/0$/, '').replace('.', ',')} % Pouv/m`);
if (lowDebtBonus.corpIndexMult > 1) lowDebtBonusChips.push(`+${Math.round((lowDebtBonus.corpIndexMult - 1) * 100)} % Bourse`);
if (lowDebtBonus.softPower > 0) lowDebtBonusChips.push(`+${lowDebtBonus.softPower.toFixed(1).replace('.', ',')} Soft Power/m`);
if (lowDebtBonus.scoreBonus > 0) lowDebtBonusChips.push(`+${lowDebtBonus.scoreBonus} Score`);
}
const peaceSurplus = (!inWar && state.stats.pib > 56) ? (state.stats.pib > 75 ? 0.45 : 0.2) : 0;
if (!state.monetary) state.monetary = createDefaultMonetaryState();
const mon = state.monetary;
const playerCur = getNationCurrencyInfo(state.playerId);
const commonGrp = getPlayerCommonCurrencyGroup();
wrap.innerHTML = `
<div class="fiscal-box">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
<strong style="font-size:13px;color:#f8fafc">💶 Politique Fiscale & Budget National</strong>
<span style="font-size:11.5px;color:${peaceSurplus > 0 ? '#6ee7b7' : 'var(--text-muted)'}">
                ${peaceSurplus > 0
? `Excédent de paix actif : +${String(peaceSurplus).replace('.', ',')} % Budget/mois (PIB ${state.stats.pib} %)`
: inWar
? 'Économie de guerre active (excédent de paix suspendu)'
: 'Montez le PIB au-dessus de 56 % en paix pour dégager un excédent budgétaire'}
</span>
</div>
<div class="fiscal-grid">
              ${FISCAL_POLICIES_DEF.map(fp => {
const isLocked = ideoLocks.lockedFiscalIds.includes(fp.id);
return `
<button type="button" class="fiscal-opt ${state.fiscalPolicy === fp.id ? 'active' : ''} ${isLocked ? 'ideo-locked' : ''}" data-fiscal-id="${fp.id}" ${isLocked ? `disabled title="${escapeHTML(ideoLocks.fiscalReason)}"` : ''}>
<strong>${isLocked ? '🔒' : fp.icon} ${fp.name} <span style="font-weight:500;color:${isLocked ? '#FCA5A5' : 'var(--accent-soft)'};font-size:11px">(${isLocked ? 'Verrouillé · Idéologie' : fp.tag})</span></strong>
<span>${isLocked ? 'Indisponible sous votre idéologie actuelle — changez d’idéologie pour débloquer.' : fp.desc}</span>
</button>
              `;
}).join('')}
</div>
${ideoLocks.lockedFiscalIds.length > 0 ? `
<div class="ideo-lock-banner">
<span>🔒 ${escapeHTML(ideoLocks.fiscalReason)}</span>
<button type="button" class="btn-hud" data-open-ideology-tab="1" style="padding:3px 9px;font-size:10.5px;min-height:24px;white-space:nowrap">🧭 Changer d’idéologie</button>
</div>` : ''}
</div>


<div class="monetary-box">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
<strong style="font-size:13.5px;color:#FFFFFF">💱 Souveraineté Monétaire & Banque Centrale</strong>
<span class="currency-badge ${playerCur.isCommon ? 'common' : ''}">${playerCur.symbol} ${escapeHTML(playerCur.code)} · ${escapeHTML(playerCur.name)}</span>
</div>
<span class="tabular" style="font-size:12px;font-weight:700;color:${mon.inflation >= 5 ? '#FCA5A5' : mon.inflation <= 2.8 ? '#86EFAC' : '#FDE047'}">Inflation : ${mon.inflation.toFixed(1).replace('.', ',')} % / an</span>
</div>
<div class="monetary-rate-grid">
${RATE_STANCES_DEF.map(rs => `
<button type="button" class="fiscal-opt ${mon.rateStance === rs.id ? 'active' : ''}" data-rate-stance="${rs.id}">
<strong>${rs.icon} ${rs.name}</strong>
<span>${rs.desc}</span>
</button>
`).join('')}
</div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
<span style="font-size:11.5px;color:#cbd5e1">${mon.commonCurrency
? `✓ Monnaie Commune active (${escapeHTML(mon.commonCurrency.name)}) : -1,2 % sur les intérêts de la dette, +0,45 % PIB & +0,35 % Budget / mois.`
: commonGrp
? `Éligible : fondez une Monnaie Commune avec ${escapeHTML(commonGrp.label)} (${commonGrp.members.length} nations) pour abaisser votre taux d’emprunt.`
: 'Intégrez un Bloc (≥2 membres) ou une Fédération pour débloquer la Monnaie Commune.'}</span>
<button type="button" class="btn-hud ${mon.commonCurrency ? '' : 'primary'}" id="btn-found-common-currency" ${mon.commonCurrency || !commonGrp || state.stats.bud < 12 ? 'disabled' : ''}>${mon.commonCurrency ? '✓ Monnaie Commune Active' : '💱 Fonder Monnaie Commune (-12 % Bud)'}</button>
</div>
</div>

<div class="econ-dual-grid">
<div class="econ-hero-card">
<div class="econ-hero-head">
<div>
<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#64D2FF">📈 Indice Boursier · ${escapeHTML(corp.indexName)}</div>
<div class="econ-big-val tabular">${corp.points.toLocaleString('fr-FR')} pts <span style="font-size:13px;color:${corp.lastDeltaPct >= 0 ? '#4ade80' : '#fca5a5'}">${deltaSign}${corp.lastDeltaPct}%</span></div>
</div>
<span class="bloc-ideo-tag">🧭 ${escapeHTML(ideoMode.label)}</span>
</div>
<div class="econ-kpi-strip">
<div class="econ-kpi-mini">
<small>Confiance</small>
<strong class="tabular" style="color:${corp.confidence >= 55 ? '#6ee78f' : corp.confidence >= 38 ? '#fde047' : '#fca5a5'}">${Math.round(corp.confidence)} %</strong>
</div>
<div class="econ-kpi-mini">
<small>Poids Lobby</small>
<strong class="tabular" style="color:${corp.lobbyingPower >= 50 ? '#fde047' : '#e2e8f0'}">${corp.lobbyingPower} / 100</strong>
</div>
<div class="econ-kpi-mini">
<small>Géants (≥62)</small>
<strong class="tabular">${giantCorps.length} / ${corp.companies.length}</strong>
</div>
</div>
<div class="sparkline-wrap" title="Évolution récente de l’indice boursier">
<canvas id="spark-corp-cv" class="sparkline-canvas"></canvas>
</div>
<div style="font-size:11.5px;color:#cbd5e1;line-height:1.4">
                ${escapeHTML(ideoMode.desc)}
                ${giantCorps.length > 0
? `<br><strong style="color:#fde68a">Influence active :</strong> ${giantCorps.length} grande(s) entreprise(s) influencent votre PIB, votre R&D et votre Parlement.`
: `<br><span style="color:var(--text-muted)">Faites grandir vos entreprises (≥ 62) pour débloquer leur puissance d’influence nationale.</span>`}
</div>
</div>

<div class="econ-hero-card ${debtCls}">
<div class="econ-hero-head">
<div>
<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#fde68a">🏦 Dette Publique Souveraine (2026)</div>
<div class="econ-big-val tabular">${debt.ratioPct.toFixed(1).replace('.', ',')} % <span style="font-size:12px;color:var(--text-muted)">du PIB (${debtDeltaSign}${(debt.lastDelta || 0).toFixed(1)}/m)</span></div>
</div>
<span class="rating-pill ${rating.cls}" title="${escapeHTML(rating.label)}">Note ${rating.grade}</span>
</div>
<div class="econ-kpi-strip">
<div class="econ-kpi-mini">
<small>Taux 10 ans</small>
<strong class="tabular">${rating.rate.toFixed(1).replace('.', ',')} %</strong>
</div>
<div class="econ-kpi-mini">
<small>${lowDebtBonus.tier > 0 ? 'Bonus / mois' : 'Charge / mois'}</small>
<strong class="tabular" style="color:${lowDebtBonus.tier > 0 ? '#4ade80' : Number(monthlyInterest) > 0 ? '#fca5a5' : '#6ee78f'}">${lowDebtBonus.tier > 0 ? `+${lowDebtBonus.bud.toFixed(2).replace(/0$/, '').replace('.', ',')} % Bud` : `-${monthlyInterest} % Bud`}</strong>
</div>
<div class="econ-kpi-mini">
<small>Statut Pays</small>
<strong>${escapeHTML(tierMeta.short)}</strong>
</div>
</div>
<div class="sparkline-wrap" title="Évolution récente de la dette publique (% PIB · lignes 100 % & 150 %)">
<canvas id="spark-debt-cv" class="sparkline-canvas"></canvas>
</div>
${lowDebtBonus.tier > 0 ? `
<div class="debt-bonus-banner">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
<strong style="color:#86efac">${escapeHTML(lowDebtBonus.badge)}</strong>
${lowDebtBonus.nextThreshold ? `<span style="font-size:10.5px;color:#a7f3d0;opacity:0.9">Palier suivant ≤ ${lowDebtBonus.nextThreshold} % (${escapeHTML(lowDebtBonus.nextLabel)})</span>` : `<span style="font-size:10.5px;color:#fde68a">Palier maximal atteint</span>`}
</div>
<div class="debt-bonus-chips">
${lowDebtBonusChips.map(ch => `<span class="debt-bonus-chip">${ch}</span>`).join('')}
</div>
</div>` : `
<div class="debt-bonus-banner is-inactive">
💡 Passez sous <strong>60 % du PIB</strong> pour activer les bonus de dette basse (Budget, PIB, Pouvoir d’achat, Bourse &amp; Score).
</div>`}
<div class="econ-actions-row">
<button type="button" class="btn-hud primary" id="btn-debt-bond" ${canBond ? '' : 'disabled'}>📜 Emprunter (+10 % Bud / +8 % Dette)</button>
<button type="button" class="btn-hud" id="btn-debt-repay" ${canRepay ? '' : 'disabled'}>💶 Rembourser (-8 % Bud / -9 % Dette)</button>
                ${debt.ratioPct >= 140 ? `<button type="button" class="btn-hud" id="btn-debt-fmi" ${canFmi ? '' : 'disabled'} style="border-color:rgba(255,69,58,0.55);color:#fca5a5">🏛️ Plan FMI (-28 % Dette)</button>` : ''}
</div>
</div>
</div>

<div class="macro-fund-bar">
<div style="min-width:0;flex:1">
<strong style="font-size:13px;color:#FFFFFF">🏛️ Fonds Souverain National · Niveau ${state.sovereignFundLevel || 0} / 3</strong>
<div style="font-size:11.5px;color:#cbd5e1">${(state.sovereignFundLevel || 0) > 0 ? `Dividendes actifs : +${((state.sovereignFundLevel || 0) * 0.9).toFixed(1)} % Budget et +${((state.sovereignFundLevel || 0) * 0.4).toFixed(1)} % PIB tous les 2 mois.` : 'Créez un fonds souverain d’investissement pour percevoir des dividendes perpétuels et renforcer vos entreprises.'}</div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap">
<button type="button" class="btn-hud primary" id="btn-sovereign-fund" ${((state.sovereignFundLevel || 0) >= 3 || state.stats.bud < 10) ? 'disabled' : ''}>${(state.sovereignFundLevel || 0) >= 3 ? '✓ Fonds Niveau Max' : `🏦 Capitaliser (-10 % Bud)`}</button>
<button type="button" class="btn-hud" id="btn-market-rally" ${(state.stats.bud < 6 || (corp.rallyCooldown || 0) > 0) ? 'disabled' : ''}>⚡ Relance Bourse${(corp.rallyCooldown || 0) > 0 ? ` (${corp.rallyCooldown}t)` : ' (-6 % Bud)'}</button>
<button type="button" class="btn-hud" id="btn-view-debt-map">🗺️ Carte Dette</button>
</div>
</div>

<div class="surplus-market-box" id="econ-surplus-market"></div>
<div class="econ-corridor-bar" id="econ-corridor-bar"></div>
<div class="infra-hub-box" id="econ-infra-hub"></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px">
<strong style="font-size:13.5px;color:#FFFFFF">🏢 Champions Nationaux (${escapeHTML(corp.indexName)}) — Concurrence, R&D & Idéologie</strong>
<span style="font-size:11.5px;color:var(--text-muted)">Gérez les phases de difficulté, la concurrence sectorielle, la R&D industrielle et la doctrine idéologique.</span>
</div>
<div class="corp-ideology-bar" id="corp-ideology-bar"></div>
<div class="corp-reach-summary" id="corp-reach-summary"></div>
<div class="corp-grid" id="corp-cards-grid"></div>
<div class="fleet-registry-box" id="econ-fleet-registry"></div>
        `;
const surplusBox = document.getElementById('econ-surplus-market');
if (surplusBox && typeof ensureMarketSurplusState === 'function' && typeof getSurplusSaleQuote === 'function') {
  const mkt = ensureMarketSurplusState();
  const matIds = ['oil', 'chips', 'grain', 'rareEarths'];
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (!noNukes) matIds.push('uranium');
  const allAutoOn = matIds.every(k => Boolean(mkt.autoSell && mkt.autoSell[k]));
  const someAutoOn = matIds.some(k => Boolean(mkt.autoSell && mkt.autoSell[k]));
  const defaultGlobalThr = typeof getAutoSellThreshold === 'function' ? getAutoSellThreshold('oil') : 60;
  const cardsHtml = matIds.map(mid => {
    const qLot = getSurplusSaleQuote(mid, 'lot');
    const qAll = getSurplusSaleQuote(mid, 'all');
    if (!qLot || !qAll) return '';
    const isUra = mid === 'uranium';
    const rate = isUra
      ? (typeof getPlayerDomesticMiningSummary === 'function' ? getPlayerDomesticMiningSummary().totalYield : 0)
      : (typeof computePlayerMaterialSurplusRate === 'function' ? computePlayerMaterialSurplusRate(mid) : 0);
    const idxColor = qLot.priceIdx >= 140 ? '#4ADE80' : qLot.priceIdx >= 112 ? '#38BDF8' : qLot.priceIdx < 85 ? '#FB923C' : '#E2E8F0';
    const maxCap = isUra ? 100 : 120;
    const pct = clamp(Math.round((qLot.stock / maxCap) * 100), 2, 100);
    const autoOn = Boolean(mkt.autoSell && mkt.autoSell[mid]);
    const thrVal = typeof getAutoSellThreshold === 'function' ? getAutoSellThreshold(mid) : (isUra ? 65 : 60);
    const thrPct = clamp(Math.round((thrVal / maxCap) * 100), 10, 96);
    const activeExp = Array.isArray(mkt.exportRoutes) ? mkt.exportRoutes.find(er => er && er.resId === mid && er.a === state.playerId) : null;
    const previewBuyer = !activeExp && typeof pickCoherentMaterialBuyer === 'function' ? pickCoherentMaterialBuyer(mid, true) : null;
    const previewTrans = previewBuyer && typeof pickCoherentTransportMode === 'function' ? pickCoherentTransportMode(state.playerId, previewBuyer.id, mid) : null;
    const concernedCorps = typeof getConcernedCompaniesForMaterial === 'function' ? getConcernedCompaniesForMaterial(mid) : [];
    const corpBoostHintHtml = concernedCorps.length > 0
      ? `<div style="font-size:10.5px;color:#86EFAC;margin-top:2px" title="Vendre ce matériau augmente le Budget du pays ainsi que la performance, la portée mondiale et la part de marché de ces entreprises.">🏢 Booste : <strong>${escapeHTML(concernedCorps.map(c => c.name).join(', '))}</strong> (+Perf. &amp; Export)</div>`
      : '';
    const routeHintHtml = activeExp
      ? `<div style="font-size:10.5px;color:#7DD3FC;margin-top:2px" title="${escapeHTML(activeExp.buyerReason || '')} — ${escapeHTML(activeExp.routeReason || '')}">${escapeHTML(activeExp.transportIcon || '🚚')} Route active ➔ <strong>${escapeHTML(activeExp.buyerName || activeExp.b)}</strong> (${activeExp.turnsLeft || 0}m)</div>`
      : (previewBuyer && previewTrans
        ? `<div style="font-size:10.5px;color:#94A3B8;margin-top:2px" title="${escapeHTML(previewBuyer.reason || '')} — ${escapeHTML(previewTrans.reason || '')}">${escapeHTML(previewTrans.icon)} Acheteur pressenti : <strong style="color:#CBD5E1">${escapeHTML(previewBuyer.name)}</strong> (${escapeHTML(previewTrans.label)})</div>`
        : '');
    return `
      <div class="surplus-card ${qLot.canSell ? 'ready' : ''}">
        <div class="surplus-card-top">
          <strong>${qLot.icon} ${escapeHTML(qLot.name)}</strong>
          <span class="tabular" style="color:${idxColor};font-weight:800">Cours ${qLot.priceIdx}</span>
        </div>
        <div class="surplus-card-meta tabular">
          <span>Stock : <strong style="color:#F8FAFC">${qLot.stock.toFixed(1)} u.</strong>${isUra ? ' (réserve 10 u.)' : ''}</span>
          <span style="color:#86EFAC">+${rate.toFixed(1)}/m</span>
        </div>
        <div class="gauge-track" style="height:5px;position:relative;overflow:visible">
          <div class="gauge-fill" style="width:${pct}%;background:${idxColor}"></div>
          <div title="Seuil d’auto-vente : ${thrVal} u." style="position:absolute;top:-2px;bottom:-2px;left:${thrPct}%;width:2px;background:${autoOn ? '#FACC15' : 'rgba(226,232,240,0.45)'};border-radius:1px;pointer-events:none"></div>
        </div>
        ${corpBoostHintHtml}
        ${routeHintHtml}
        <div class="surplus-card-actions" style="flex-wrap:wrap">
          <button type="button" class="corp-btn" data-sell-mat="${mid}" data-sell-mode="lot" ${qLot.canSell ? '' : 'disabled'} title="Vendre ${qLot.qty.toFixed(0)} u. au cours mondial (${qLot.priceIdx}) — augmente le Budget, booste les entreprises du secteur et ouvre une liaison train/avion/bateau">
            💰 Vendre (${qLot.canSell ? `+${qLot.budGain.toFixed(1)}% Bud` : `min ${qLot.minQty}u`})
          </button>
          <button type="button" class="corp-btn expand" data-sell-mat="${mid}" data-sell-mode="all" ${qAll.canSell ? '' : 'disabled'} title="Tout vendre (${qAll.qty.toFixed(1)} u. → +${qAll.budGain.toFixed(1)} % Bud, +${qAll.pibGain.toFixed(1)} % PIB et boost des entreprises concernées)">
            📦 Tout (${qAll.canSell ? `+${qAll.budGain.toFixed(1)}%` : '0'})
          </button>
          <div style="display:flex;align-items:center;gap:4px;width:100%;margin-top:2px">
            <button type="button" class="corp-btn ${autoOn ? 'bailout' : ''}" data-autosell-mat="${mid}" style="flex:1" title="Vend automatiquement un lot chaque mois dès que le surplus atteint ${thrVal} u.">
              ${autoOn ? `🤖 Auto ≥${thrVal}u ✓` : `🤖 Auto ≥${thrVal}u`}
            </button>
            <button type="button" class="corp-btn" data-thr-step="${mid}" data-thr-delta="-10" style="padding:4px 7px;min-width:26px" title="Abaisser le seuil de vente automatique (-10 u.)">−</button>
            <button type="button" class="corp-btn" data-thr-step="${mid}" data-thr-delta="10" style="padding:4px 7px;min-width:26px" title="Relever le seuil de vente automatique (+10 u.)">+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
  const activeExportCount = Array.isArray(mkt.exportRoutes) ? mkt.exportRoutes.length : 0;
  const presets = [25, 40, 60, 80, 100];
  surplusBox.innerHTML = `
    <div class="surplus-market-head" style="gap:8px;flex-wrap:wrap">
      <div>
        <strong style="font-size:13px;color:#FFFFFF">📦 Vente de Matériaux en Surplus &amp; Auto-Vente par Seuil</strong>
        <div style="font-size:11px;color:#94A3B8">Activez la vente automatique à votre seuil (trait jaune sur la jauge) : chaque vente augmente le Budget, booste les entreprises du secteur et ouvre une liaison 🚂/🚢/✈️.</div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn-hud ${allAutoOn ? 'primary' : ''}" id="btn-autosell-master" style="padding:4px 10px;font-size:11px;min-height:28px;${someAutoOn && !allAutoOn ? 'border-color:rgba(250,204,21,0.55);color:#FDE047' : ''}" title="Active ou désactive la vente automatique sur toutes les ressources selon les seuils choisis">
          🤖 ${allAutoOn ? 'Auto-Vente Globale : ON ✓' : someAutoOn ? 'Auto-Vente : Partielle (Tout activer)' : 'Auto-Vente Globale : OFF'}
        </button>
        <select id="sel-autosell-global-thr" class="rank-select" style="padding:3px 8px;font-size:11px;min-height:28px" title="Définir le seuil de déclenchement de vente automatique pour toutes les ressources">
          ${presets.map(p => `<option value="${p}" ${Math.abs(defaultGlobalThr - p) <= 5 ? 'selected' : ''}>Seuil global : ${p} u.</option>`).join('')}
        </select>
        ${activeExportCount > 0 ? `<span class="corp-reach-pill tabular" style="border-color:rgba(56,189,248,0.45);color:#7DD3FC">🚚 ${activeExportCount} liaison${activeExportCount > 1 ? 's' : ''}</span>` : ''}
        <span class="corp-reach-pill tabular">💰 Vendu : +${(mkt.totalSoldBud || 0).toFixed(1)} % Bud</span>
      </div>
    </div>
    <div class="surplus-grid">${cardsHtml}</div>
  `;
  const masterBtn = document.getElementById('btn-autosell-master');
  if (masterBtn) masterBtn.onclick = () => {
    if (typeof toggleAllAutoSell === 'function') toggleAllAutoSell();
  };
  const globalThrSel = document.getElementById('sel-autosell-global-thr');
  if (globalThrSel) globalThrSel.onchange = () => {
    if (typeof setGlobalAutoSellThreshold === 'function') setGlobalAutoSellThreshold(Number(globalThrSel.value));
  };
  surplusBox.querySelectorAll('[data-sell-mat]').forEach(btn => {
    btn.onclick = () => {
      if (typeof sellSurplusMaterial === 'function') {
        sellSurplusMaterial(btn.dataset.sellMat, btn.dataset.sellMode || 'lot', false);
      }
    };
  });
  surplusBox.querySelectorAll('[data-autosell-mat]').forEach(btn => {
    btn.onclick = () => {
      if (typeof toggleAutoSellMaterial === 'function') {
        toggleAutoSellMaterial(btn.dataset.autosellMat);
      }
    };
  });
  surplusBox.querySelectorAll('[data-thr-step]').forEach(btn => {
    btn.onclick = () => {
      const mat = btn.dataset.thrStep;
      const delta = Number(btn.dataset.thrDelta) || 0;
      if (typeof getAutoSellThreshold === 'function' && typeof setAutoSellThreshold === 'function') {
        setAutoSellThreshold(mat, getAutoSellThreshold(mat) + delta);
      }
    };
  });
}
wrap.querySelectorAll('[data-fiscal-id]').forEach(btn => {
btn.onclick = () => {
const fid = btn.dataset.fiscalId;
if (ideoLocks.lockedFiscalIds.includes(fid)) {
showToast('Verrouillé par l’idéologie', ideoLocks.fiscalReason, 'warn', '🔒', 3800);
return;
}
if (state.fiscalPolicy === fid) return;
const fp = FISCAL_POLICIES_DEF.find(x => x.id === fid);
if (!fp) return;
SFX.click();
state.fiscalPolicy = fid;
addChronicle(`POLITIQUE FISCALE : Cap fixé sur « ${fp.name} » (${fp.desc}).`, 'policy');
setTicker(`BUDGET & FISCALITÉ : Politique « ${fp.name} » activée immédiatement.`);
renderNationEconomy();
renderNationSummaryStrip();
updateAllHUD();
};
});
wrap.querySelectorAll('[data-open-ideology-tab]').forEach(btn => {
btn.onclick = () => {
SFX.click();
if (typeof setActiveNationTab === 'function') setActiveNationTab('ideology');
};
});
wrap.querySelectorAll('[data-rate-stance]').forEach(btn => {
btn.onclick = () => {
const sid = btn.dataset.rateStance;
if (mon.rateStance === sid) return;
const rd = RATE_STANCES_DEF.find(x => x.id === sid);
if (!rd) return;
SFX.click();
mon.rateStance = sid;
addChronicle(`BANQUE CENTRALE : Taux directeur ajusté sur « ${rd.name} ».`, 'policy');
setTicker(`POLITIQUE MONÉTAIRE : ${rd.name} activé (Inflation ${mon.inflation.toFixed(1)} %).`);
renderNationEconomy();
updateAllHUD();
};
});
const ccBtn = document.getElementById('btn-found-common-currency');
if (ccBtn) ccBtn.onclick = foundCommonCurrency;
const bondBtn = document.getElementById('btn-debt-bond');
if (bondBtn) bondBtn.onclick = () => {
if (!canBond) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud + 10);
debt.ratioPct = clamp(Math.round((debt.ratioPct + 8) * 10) / 10, 0, 295);
debt.bondCooldown = 3;
addChronicle(`📜 ÉMISSION D’OBLIGATIONS : +10 % Budget levés sur les marchés (Dette : ${debt.ratioPct.toFixed(1)} % PIB).`, 'policy');
setTicker(`OBLIGATIONS SOUVERAINES : +10 % Budget (Dette : ${debt.ratioPct.toFixed(1)} % du PIB).`);
recomputeCorporateIndex();
renderNationEconomy();
updateAllHUD();
};
const repayBtn = document.getElementById('btn-debt-repay');
if (repayBtn) repayBtn.onclick = () => {
if (!canRepay) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 8);
debt.ratioPct = clamp(Math.round((debt.ratioPct - 9) * 10) / 10, 0, 295);
corp.confidence = clamp(corp.confidence + 4, 10, 100);
addChronicle(`💶 DÉSENDETTEMENT : Remboursement anticipé de la dette publique (${debt.ratioPct.toFixed(1)} % PIB).`, 'good');
setTicker(`DÉSENDETTEMENT : Dette ramenée à ${debt.ratioPct.toFixed(1)} % du PIB (confiance marchés en hausse).`);
recomputeCorporateIndex();
renderNationEconomy();
updateAllHUD();
};
const fmiBtn = document.getElementById('btn-debt-fmi');
if (fmiBtn) fmiBtn.onclick = () => {
if (!canFmi) return;
SFX.bad();
debt.ratioPct = clamp(Math.round((debt.ratioPct - 28) * 10) / 10, 0, 295);
debt.fmiCooldown = 12;
debt.crisisActive = false;
state.stats.bud = clamp(state.stats.bud + 6);
state.stats.pop = clamp(state.stats.pop - 8);
state.stats.pouv = clamp(state.stats.pouv - 6);
state.softPower = clamp((state.softPower || 40) - 4);
addChronicle(`🏛️ PLAN FMI & RESTRUCTURATION : Dette allégée à ${debt.ratioPct.toFixed(1)} % PIB en échange de réformes d’austérité.`, 'danger');
setTicker(`PLAN FMI : Restructuration actée (Dette ${debt.ratioPct.toFixed(1)} % PIB, austérité sévère).`);
recomputeCorporateIndex();
renderNationEconomy();
updateAllHUD();
};
const sfBtn = document.getElementById('btn-sovereign-fund');
if (sfBtn) sfBtn.onclick = () => {
if ((state.sovereignFundLevel || 0) >= 3 || state.stats.bud < 10) return;
SFX.victory();
state.stats.bud = clamp(state.stats.bud - 10);
state.stats.pib = clamp(state.stats.pib + 3);
state.sovereignFundLevel = (state.sovereignFundLevel || 0) + 1;
adjustCorporateSectors({ all: 4 }, 6);
addChronicle(`🏛️ FONDS SOUVERAIN (Niv. ${state.sovereignFundLevel}) : Capitalisation stratégique (-10 % Budget, dividendes permanents renforcés).`, 'good');
setTicker(`FONDS SOUVERAIN : Niveau ${state.sovereignFundLevel}/3 atteint (+3 % PIB, dividendes permanents).`);
renderNationEconomy();
updateAllHUD();
};
const rallyBtn = document.getElementById('btn-market-rally');
if (rallyBtn) rallyBtn.onclick = () => {
if (state.stats.bud < 6 || (corp.rallyCooldown || 0) > 0) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 6);
state.stats.pib = clamp(state.stats.pib + 2);
debt.ratioPct = clamp(Math.round((debt.ratioPct + 4) * 10) / 10, 0, 295);
corp.rallyCooldown = 6;
adjustCorporateSectors({ all: 4 }, 10);
addChronicle(`⚡ PLAN DE RELANCE ${corp.indexName} : Injection de liquidités et soutien aux champions (+10 Confiance, +2 % PIB).`, 'policy');
setTicker(`RELANCE BOURSIÈRE : ${corp.indexName} bondit (${corp.points.toLocaleString('fr-FR')} pts) !`);
renderNationEconomy();
updateAllHUD();
};
const debtMapBtn = document.getElementById('btn-view-debt-map');
if (debtMapBtn) debtMapBtn.onclick = () => { setMapMode('debt'); closeModal('modal-nation'); };
const corpSeries = (state.corpHistory && state.corpHistory.length >= 2) ? state.corpHistory : [corp.basePoints, corp.points];
const debtSeries = (state.debtHistory && state.debtHistory.length >= 2) ? state.debtHistory : [getInitialDebtForNation(state.playerId), debt.ratioPct];
requestAnimationFrame(() => {
drawMiniSparkline('spark-corp-cv', corpSeries, corp.lastDeltaPct >= 0 ? '#30D158' : '#FF453A', corp.lastDeltaPct >= 0 ? 'rgba(48,209,88,0.28)' : 'rgba(255,69,58,0.26)');
drawMiniSparkline('spark-debt-cv', debtSeries, debt.ratioPct >= 140 ? '#FF453A' : debt.ratioPct >= 95 ? '#FF9F0A' : '#64D2FF', debt.ratioPct >= 140 ? 'rgba(255,69,58,0.28)' : 'rgba(100,210,255,0.22)', [{ val: 100, color: 'rgba(255,159,10,0.45)' }, { val: 150, color: 'rgba(255,69,58,0.5)' }]);
});
const corrBar = document.getElementById('econ-corridor-bar');
if (corrBar) {
const ep = computeEconCorridorProfile(state.playerId);
const hq = typeof getHubQualitySummaryForNation === 'function' ? getHubQualitySummaryForNation(state.playerId) : { sea: 60, air: 60, rail: 60, overall: 60, hubCount: 0, degradedCount: 0 };
const pb = typeof getPlayerPortMonthlyBonus === 'function' ? getPlayerPortMonthlyBonus() : { pib: 0, bud: 0, avgQuality: 60 };
const fmtPct = m => { const p = Math.round((m - 1) * 100); return (p >= 0 ? '+' : '') + p + ' %'; };
const clsOf = m => m >= 1.07 ? 'good' : m <= 0.90 ? 'bad' : '';
const qCol = q => q >= 74 ? '#4ADE80' : q >= 52 ? '#7DD3FC' : q >= 38 ? '#FBBF24' : '#FCA5A5';
const pbPibSign = pb.pib >= 0 ? '+' : '';
const pbBudSign = pb.bud >= 0 ? '+' : '';
const canModernizeAll = hq.overall < 94 && state.stats.bud >= 8;
corrBar.innerHTML = `
<div class="econ-corridor-chip ${clsOf(ep.airMult)}">
<strong style="color:#fff">✈️ Aéroports &amp; Ciel : <span class="tabular">${fmtPct(ep.airMult)}</span> · <span class="tabular" style="color:${qCol(hq.air)}">Qualité ${hq.air}%</span></strong>
<span style="color:#cbd5e1">${ep.airContracted ? 'Vols lointains suspendus (Krach/PIB bas)' : hq.air < 46 ? 'Aéroports dégradés : vols & tech/luxe ralentis' : hq.air >= 76 ? 'Hubs aériens modernes : fret express dopé' : 'Liaisons aériennes standard'}</span>
</div>
<div class="econ-corridor-chip ${clsOf(ep.seaMult)}">
<strong style="color:#fff">🏗️ Ports &amp; Maritime : <span class="tabular">${fmtPct(ep.seaMult)}</span> · <span class="tabular" style="color:${qCol(hq.sea)}">Qualité ${hq.sea}%</span></strong>
<span style="color:#cbd5e1">${hq.sea < 46 ? 'Ports encombrés/vétustes : cargos & énergie freinés' : hq.sea >= 76 ? 'Ports modernes : cargos rapides & dividendes' : 'Trafic maritime régulier'}</span>
</div>
<div class="econ-corridor-chip ${clsOf(ep.railMult)}">
<strong style="color:#fff">🚂 Terminaux Rail : <span class="tabular">${fmtPct(ep.railMult)}</span> · <span class="tabular" style="color:${qCol(hq.rail)}">Qualité ${hq.rail}%</span></strong>
<span style="color:#cbd5e1">Impact Hubs : <strong class="tabular" style="color:${(pb.pib + pb.bud) >= 0 ? '#6EE78F' : '#FCA5A5'}">${pbPibSign}${pb.pib.toFixed(2)}% PIB · ${pbBudSign}${pb.bud.toFixed(2)}% Bud/m</strong></span>
</div>
<div style="grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:6px 10px;border-radius:9px;background:rgba(15,23,42,0.55);border:1px solid ${hq.degradedCount > 0 ? 'rgba(248,113,113,0.45)' : 'rgba(56,189,248,0.28)'}">
<span style="font-size:11px;color:#CBD5E1">🏗️ <strong>Qualité Moyenne des Ports, Aéroports &amp; Terminaux : <span class="tabular" style="color:${qCol(hq.overall)}">${hq.overall} %</span></strong> — influence la vitesse des voyages, les entreprises dépendantes, le PIB et le Budget.${hq.degradedCount > 0 ? ` <strong style="color:#FCA5A5">(${hq.degradedCount} hub${hq.degradedCount > 1 ? 's' : ''} dégradé${hq.degradedCount > 1 ? 's' : ''})</strong>` : ''}</span>
<button type="button" class="btn-hud ${hq.overall < 55 ? 'primary' : ''}" id="btn-modernize-all-hubs" ${canModernizeAll ? '' : 'disabled'} style="padding:3px 10px;font-size:11px;min-height:26px" title="Plan national d’entretien et de modernisation de tous vos ports, aéroports et terminaux ferroviaires (+14 % qualité globale, -8 % Budget)">
🔧 Plan Modernisation Hubs (+14 % Qualité · -8 % Bud)
</button>
</div>
`;
const modAllBtn = document.getElementById('btn-modernize-all-hubs');
if (modAllBtn) modAllBtn.onclick = () => {
if (state.stats.bud < 8 || !Array.isArray(cachedTradeHubs)) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 8);
if (!state.portStatus) state.portStatus = {};
let updatedCnt = 0;
for (let hi = 0; hi < cachedTradeHubs.length; hi++) {
const h = cachedTradeHubs[hi];
if (!h || typeof isHubOwnedByPlayer !== 'function' || !isHubOwnedByPlayer(h)) continue;
const st = getPortManagementStatus(h.id, h);
state.portStatus[h.id] = { ...st, quality: Math.min(100, (st.quality || 55) + 14), lastMaintTurn: state.turn };
updatedCnt++;
}
setTicker(`🔧 PLAN NATIONAL HUBS : ${updatedCnt} ports, aéroports et terminaux modernisés (+14 % qualité · voyages, entreprises et PIB renforcés) !`);
addChronicle(`🔧 Plan national de modernisation logistique : ${updatedCnt} ports, aéroports et terminaux modernisés (+14 % qualité).`, 'good');
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
}
const infraHub = document.getElementById('econ-infra-hub');
if (infraHub) {
const infraFilter = state._infraHubFilter || 'mine';
const allInfra = getAllInfraCorridors();
const sum = getPlayerInfraSummary();
const partnerOptions = Object.values(state.nations)
.filter(n => n && n.id !== state.playerId && !isNationConquered(n) && !n.hostileToPlayer && !isAtWarWithPlayer(n.id))
.sort((a, b) => ((b.allyWithPlayer ? 100 : 0) + (b.tradeWithPlayer ? 50 : 0) + (b.economy || 0)) - ((a.allyWithPlayer ? 100 : 0) + (a.tradeWithPlayer ? 50 : 0) + (a.economy || 0)))
.slice(0, 65);
const filteredInfra = allInfra.filter(c => {
const st = getInfraCorridorStatus(c.id);
if (infraFilter === 'mine') return c.nations.includes(state.playerId) || (st.tappedTurns > 0 && st.tappedBy === state.playerId);
if (infraFilter === 'cable') return c.kind === 'cable' || c.kind === 'quantum';
if (infraFilter === 'energy') return c.kind === 'pipeline' || c.kind === 'grid';
if (infraFilter === 'sabotaged') return st.sabotagedTurns > 0;
return true;
});
const canBuildCustom = (state.customInfra || []).length < 12;
const repairCost = (state.completedProjects && state.completedProjects.includes('cable_hub')) ? 3 : 6;
const alliedCableTargets = typeof getPlayerAlliedCableTargets === 'function' ? getPlayerAlliedCableTargets() : [];
const existingAlliedCable = (state.customInfra || []).find(c => c && c.allAllies && c.kind === 'cable');
const computeAlliedCableCost = (kindVal) => {
const baseMap = { cable: 10, grid: 11, pipeline: 12, quantum: 15 };
const baseC = baseMap[kindVal] || 10;
const extra = Math.min(14, Math.max(0, alliedCableTargets.length - 1) * 2);
return baseC + extra;
};
const initialAlliedCost = computeAlliedCableCost('cable');
const hasAlliesForCable = alliedCableTargets.length > 0;
const canBuildAlliedSlot = canBuildCustom || Boolean((state.customInfra || []).some(c => c && c.allAllies));
infraHub.innerHTML = `
<div class="infra-hub-head">
<div>
<strong style="font-size:13.5px;color:#FFFFFF">🌐 Centre Mondial des Câbles Sous-Marins & Infrastructures (${sum.totalCorridors} dorsales)</strong>
<div style="font-size:11px;color:var(--text-muted)">Posez vos propres câbles fibre, HVDC, pipelines ou liaisons quantiques, ou déployez une dorsale unique reliant tous vos alliés.</div>
</div>
<button type="button" class="btn-hud" id="btn-hub-toggle-layer">🔌 ${state.showInfraLayer ? 'Calque Actif ✓' : 'Afficher sur la Carte'}</button>
</div>
<div class="infra-hub-kpis">
<div class="econ-kpi-mini"><small>Mes liaisons actives</small><strong class="tabular" style="color:#38BDF8">${sum.activeCount} / ${sum.linkedCount}</strong></div>
<div class="econ-kpi-mini"><small>Bande passante</small><strong class="tabular" style="color:#67E8F9">${sum.totalTbps} Tbps</strong></div>
<div class="econ-kpi-mini"><small>Dividendes / mois</small><strong class="tabular" style="color:#6EE78F">+${sum.monthlyPib}% PIB · +${sum.monthlyBud}% Bud</strong></div>
<div class="econ-kpi-mini"><small>Souverains / Niv.2</small><strong class="tabular" style="color:#FDE68A">${sum.customCount} posés · ${sum.upgradedCount} ⭐</strong></div>
</div>
<div class="infra-builder-row">
<select id="infra-build-kind" class="rank-select" style="flex:1 1 170px">
<option value="cable">🔌 Câble Fibre Sous-Marin (-10 % Bud · 220 Tbps)</option>
<option value="grid">⚡ Interconnexion HVDC (-11 % Bud · 10 GW)</option>
<option value="pipeline">🛢️ Pipeline / GNL Souverain (-12 % Bud)</option>
<option value="quantum">🌌 Dorsale Quantique Q-Net (-15 % Bud · 340 Tbps)</option>
</select>
<select id="infra-build-target" class="rank-select" style="flex:1 1 170px">
${partnerOptions.map(n => `<option value="${n.id}">${escapeHTML(n.name)}${n.allyWithPlayer ? ' (Allié)' : n.tradeWithPlayer ? ' (Commerce)' : ''}</option>`).join('')}
</select>
<button type="button" class="btn-hud primary" id="btn-infra-build-go" ${canBuildCustom && partnerOptions.length > 0 ? '' : 'disabled'}>➕ Poser le Câble</button>
<button type="button" class="btn-hud" id="btn-infra-build-allies" ${hasAlliesForCable && canBuildAlliedSlot ? '' : 'disabled'} style="border-color:rgba(56,189,248,0.55);color:#BAE6FD;background:rgba(14,165,233,0.16)" title="${hasAlliesForCable ? `Trace une dorsale continue passant par tous vos alliés (${alliedCableTargets.map(id => getNationDisplayName(id)).join(', ')})` : 'Signez au moins une alliance pour déployer un câble passant par tous vos alliés.'}">
${existingAlliedCable ? `🔄 Étendre Câble Alliés (${alliedCableTargets.length}) (-${initialAlliedCost}%)` : `🌐 Câble Tous les Alliés (${alliedCableTargets.length}) (-${initialAlliedCost}%)`}
</button>
</div>
<div class="infra-filter-pills">
<button type="button" class="insp-tab-btn ${infraFilter === 'mine' ? 'active' : ''}" data-infra-filter="mine">Mes liaisons (${sum.linkedCount})</button>
<button type="button" class="insp-tab-btn ${infraFilter === 'all' ? 'active' : ''}" data-infra-filter="all">Réseau mondial (${allInfra.length})</button>
<button type="button" class="insp-tab-btn ${infraFilter === 'cable' ? 'active' : ''}" data-infra-filter="cable">🔌 Fibre & Quantique</button>
<button type="button" class="insp-tab-btn ${infraFilter === 'energy' ? 'active' : ''}" data-infra-filter="energy">⚡ HVDC & Pipelines</button>
<button type="button" class="insp-tab-btn ${infraFilter === 'sabotaged' ? 'active' : ''}" data-infra-filter="sabotaged">💥 Alertes (${allInfra.filter(x => getInfraCorridorStatus(x.id).sabotagedTurns > 0).length})</button>
</div>
<div class="infra-card-grid">
${filteredInfra.length === 0 ? `<div style="font-size:12px;color:var(--text-muted);padding:8px 2px">Aucun corridor dans ce filtre. Posez votre premier câble souverain ci-dessus ou basculez sur « Réseau mondial ».</div>` : filteredInfra.map(c => {
const st = getInfraCorridorStatus(c.id);
const isSab = st.sabotagedTurns > 0;
const isSec = st.securedTurns > 0;
const isTap = st.tappedTurns > 0 && st.tappedBy === state.playerId;
const capDisp = c.capacityTbps ? `${Math.round(c.capacityTbps * (st.upgraded ? 2 : 1))} Tbps` : (c.capacityLabel || '');
return `
<div class="infra-card ${isSab ? 'is-sab' : st.upgraded ? 'is-upg' : ''}">
<div class="infra-card-top">
<strong style="font-size:12.5px;color:#F8FAFC">${c.icon} ${escapeHTML(c.name)}</strong>
<span class="compat-badge ${isSab ? 'hostile' : isSec ? 'high' : 'neutral'}">${isSab ? `💥 ${st.sabotagedTurns}t` : isSec ? `🛡️ ${st.securedTurns}t` : st.upgraded ? '⭐ Niv.2' : '✓ Actif'}</span>
</div>
<div style="font-size:11px;color:#94A3B8;display:flex;flex-wrap:wrap;gap:6px">
<span>${escapeHTML(capDisp)}</span>
<span>·</span>
<span>${escapeHTML(c.nations.slice(0, 5).map(nid => getNationDisplayName(nid)).join(', ') + (c.nations.length > 5 ? ` (+${c.nations.length - 5})` : ''))}</span>
${isTap ? '<span style="color:#E9D5FF">· 🕵️ SIGINT</span>' : ''}
</div>
<div class="infra-card-acts">
<button type="button" class="btn-hud" data-infra-loc="${c.id}" style="padding:3px 8px;font-size:10.5px;min-height:26px">📍 Voir</button>
${isSab
? `<button type="button" class="btn-hud primary" data-infra-rep="${c.id}" ${state.stats.bud < repairCost ? 'disabled' : ''} style="padding:3px 8px;font-size:10.5px;min-height:26px">🔧 Réparer (-${repairCost}%)</button>`
: `${!st.upgraded ? `<button type="button" class="btn-hud" data-infra-upg="${c.id}" ${state.stats.bud < 9 ? 'disabled' : ''} style="padding:3px 8px;font-size:10.5px;min-height:26px">⚡ Niv.2 (-9%)</button>` : ''}
${!isSec ? `<button type="button" class="btn-hud" data-infra-sec="${c.id}" ${state.stats.bud < 5 ? 'disabled' : ''} style="padding:3px 8px;font-size:10.5px;min-height:26px">🛡️ Blindage (-5%)</button>` : ''}`}
</div>
</div>`;
}).join('')}
</div>
`;
const btnLayerHub = document.getElementById('btn-hub-toggle-layer');
if (btnLayerHub) btnLayerHub.onclick = () => {
if (typeof toggleInfraLayer === 'function') toggleInfraLayer();
closeModal('modal-nation');
};
const btnBuildGo = document.getElementById('btn-infra-build-go');
if (btnBuildGo) btnBuildGo.onclick = () => {
const kindSel = document.getElementById('infra-build-kind');
const targetSel = document.getElementById('infra-build-target');
const kind = kindSel ? kindSel.value : 'cable';
const targetId = targetSel ? targetSel.value : null;
const costs = { cable: 10, grid: 11, pipeline: 12, quantum: 15 };
const cost = costs[kind] || 10;
if (!targetId) return;
if (state.stats.bud < cost) {
showToast('Budget insuffisant', `Il faut au moins ${cost} % de Budget pour poser cette infrastructure.`, 'warn', '💶', 3200);
return;
}
if ((state.customInfra || []).length >= 12) {
showToast('Limite atteinte', 'Maximum 12 corridors souverains actifs simultanément.', 'warn', '🔌', 3200);
return;
}
const built = buildCustomInfraCorridor(kind, state.playerId, targetId);
if (!built) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - cost);
if (!Array.isArray(state.customInfra)) state.customInfra = [];
state.customInfra.push(built);
state.showInfraLayer = true;
const bLayer = document.getElementById('btn-infra-layer');
if (bLayer) { bLayer.classList.add('active'); bLayer.setAttribute('aria-pressed', 'true'); }
const tn = state.nations[targetId];
if (tn) tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) + 10);
spawnShockwave(built.midXY, built.color, 115);
const msg = `${built.icon} CORRIDOR SOUVERAIN POSÉ : ${built.name} (${built.capacityLabel}) est opérationnel !`;
setTicker(msg);
addChronicle(msg, 'good');
showToast('Corridor souverain déployé !', `${built.name} est désormais actif sur la carte.`, 'good', built.icon, 4000);
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
const kindSelEl = document.getElementById('infra-build-kind');
const btnBuildAllies = document.getElementById('btn-infra-build-allies');
if (kindSelEl && btnBuildAllies) {
kindSelEl.onchange = () => {
const k = kindSelEl.value || 'cable';
const c = computeAlliedCableCost(k);
const hasEx = Boolean((state.customInfra || []).find(x => x && x.allAllies && x.kind === k));
btnBuildAllies.textContent = hasEx
? `🔄 Étendre Câble Alliés (${alliedCableTargets.length}) (-${c}%)`
: `🌐 Câble Tous les Alliés (${alliedCableTargets.length}) (-${c}%)`;
};
}
if (btnBuildAllies) btnBuildAllies.onclick = () => {
if (typeof buildAlliedNetworkCableCorridor !== 'function') return;
const kindSel = document.getElementById('infra-build-kind');
const kind = kindSel ? kindSel.value : 'cable';
const targets = typeof getPlayerAlliedCableTargets === 'function' ? getPlayerAlliedCableTargets() : [];
if (targets.length === 0) {
showToast('Aucun allié actif', 'Signez d’abord une alliance ou un pacte de défense pour relier tous vos alliés par un câble.', 'warn', '🌐', 3600);
return;
}
const cost = computeAlliedCableCost(kind);
if (state.stats.bud < cost) {
showToast('Budget insuffisant', `Il faut au moins ${cost} % de Budget pour poser cette dorsale multi-alliés (${targets.length} allié${targets.length > 1 ? 's' : ''}).`, 'warn', '💶', 3600);
return;
}
if (!Array.isArray(state.customInfra)) state.customInfra = [];
const existingIdx = state.customInfra.findIndex(c => c && c.allAllies && c.kind === kind);
if (existingIdx < 0 && state.customInfra.length >= 12) {
showToast('Limite atteinte', 'Maximum 12 corridors souverains actifs simultanément.', 'warn', '🔌', 3200);
return;
}
const built = buildAlliedNetworkCableCorridor(kind);
if (!built) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - cost);
if (existingIdx >= 0) {
state.customInfra[existingIdx] = built;
} else {
state.customInfra.push(built);
}
if (typeof rebuildInfraGeometry === 'function') rebuildInfraGeometry();
state.showInfraLayer = true;
const bLayer = document.getElementById('btn-infra-layer');
if (bLayer) { bLayer.classList.add('active'); bLayer.setAttribute('aria-pressed', 'true'); }
for (let ai = 0; ai < targets.length; ai++) {
const tn = state.nations[targets[ai]];
if (tn) tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) + 6);
}
spawnShockwave(built.midXY, built.color, 145);
const routeChainNames = built.nations.slice(1).map(nid => getNationDisplayName(nid)).join(' → ');
const msg = `${built.icon} DORSALE ALLIÉE DÉPLOYÉE : ${built.name} (${built.capacityLabel}) relie ${getNationDisplayName(state.playerId)} → ${routeChainNames} !`;
setTicker(msg);
addChronicle(msg, 'good');
showToast('Câble Multi-Alliés opérationnel !', `${built.name} traverse désormais tous vos alliés (+6 Relations avec chacun).`, 'good', built.icon, 4600);
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
infraHub.querySelectorAll('[data-infra-filter]').forEach(btn => {
btn.onclick = () => {
SFX.click();
state._infraHubFilter = btn.dataset.infraFilter;
renderNationEconomy();
};
});
infraHub.querySelectorAll('[data-infra-loc]').forEach(btn => {
btn.onclick = () => {
const cid = btn.dataset.infraLoc;
const c = getInfraCorridorById(cid);
if (!c) return;
SFX.click();
state.showInfraLayer = true;
const bLayer = document.getElementById('btn-infra-layer');
if (bLayer) { bLayer.classList.add('active'); bLayer.setAttribute('aria-pressed', 'true'); }
closeModal('modal-nation');
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedVehicle = null;
state.inspectedInfra = cid;
if (c.midXY && typeof focusMapOnPoint === 'function') focusMapOnPoint(c.midXY[0], c.midXY[1], 2.15);
markMapDirty();
renderInspector();
};
});
infraHub.querySelectorAll('[data-infra-upg]').forEach(btn => {
btn.onclick = () => {
const cid = btn.dataset.infraUpg;
const c = getInfraCorridorById(cid);
if (!c || state.stats.bud < 9) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 9);
const cur = getInfraCorridorStatus(cid);
state.infraStatus[cid] = { ...cur, upgraded: true };
addChronicle(`⚡ MODERNISATION : ${c.icon} ${c.name} porté au Niveau 2 Térabit.`, 'good');
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
});
infraHub.querySelectorAll('[data-infra-sec]').forEach(btn => {
btn.onclick = () => {
const cid = btn.dataset.infraSec;
const c = getInfraCorridorById(cid);
if (!c || state.stats.bud < 5) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 5);
const cur = getInfraCorridorStatus(cid);
state.infraStatus[cid] = { ...cur, sabotagedTurns: 0, securedTurns: 6, by: state.playerId };
addChronicle(`🛡️ Patrouille & blindage déployés sur ${c.name} (6 tours).`, 'policy');
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
});
infraHub.querySelectorAll('[data-infra-rep]').forEach(btn => {
btn.onclick = () => {
const cid = btn.dataset.infraRep;
const c = getInfraCorridorById(cid);
if (!c || state.stats.bud < repairCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - repairCost);
const cur = getInfraCorridorStatus(cid);
state.infraStatus[cid] = { ...cur, sabotagedTurns: 0, securedTurns: 3, by: null };
addChronicle(`🔧 Réparation d’urgence achevée sur ${c.name}.`, 'good');
markMapDirty();
renderNationEconomy();
updateAllHUD();
};
});
}
const fleetReg = document.getElementById('econ-fleet-registry');
if (fleetReg) {
if (typeof syncFrameStateCache === 'function') syncFrameStateCache();
const myRoutes = (cachedFrameTradeRoutes || []).filter(r => r.isPlayer);
fleetReg.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
<div>
<strong style="font-size:13.5px;color:#FFFFFF">🚚 Registre Live des Compagnies & Corridors (${myRoutes.length})</strong>
<div style="font-size:11px;color:var(--text-muted)">Suivez en direct vos avions, porte-conteneurs et trains de fret sur la carte</div>
</div>
<button type="button" class="btn-hud" id="btn-fleet-open-logistics">⚓ Filtre Logistique</button>
</div>
${myRoutes.length > 0 ? `<div class="fleet-registry-list">${myRoutes.map((r, ri) => {
const targetId = r.a === state.playerId ? r.b : r.a;
const targetName = getNationDisplayName(targetId);
const ico = r.mode === 'air' ? '✈️' : r.mode === 'rail' ? '🚂' : '🚢';
const cargo = r.cargoOverride || getCargoManifestForRoute(r.a, r.b, r.mode);
const statusCol = r.blockedByStrait ? '#FCA5A5' : r.rerouted ? '#FDE047' : '#86EFAC';
return `
<div class="fleet-row-card">
<div class="fleet-row-head">
<strong style="color:#FDE68A;font-size:12px">${ico} ${escapeHTML(r.operatorName || r.callsign)}${r.isSurplusExport ? ' <span style="color:#7DD3FC;font-weight:700">· Export Surplus</span>' : ''}</strong>
<button type="button" class="btn-hud" data-follow-fleet="${ri}" style="padding:3px 9px;font-size:10.5px">🎥 Suivre</button>
</div>
<div class="fleet-row-meta">
<span style="color:#F8FAFC;font-weight:600">➔ ${escapeHTML(targetName)}</span>
<span>· ${escapeHTML(cargo.icon)} ${escapeHTML(cargo.label)}</span>
${r.buyerReason ? `<span style="color:#CBD5E1">· ${escapeHTML(r.buyerReason)}</span>` : ''}
${r.charterChampion ? `<span style="color:${r.championCrashed ? '#FCA5A5' : '#93C5FD'}">· 🏢 ${escapeHTML(r.charterChampion)}</span>` : ''}
<span style="color:${statusCol}">· ${escapeHTML(r.statusLabel || 'Actif')}</span>
</div>
</div>`;
}).join('')}</div>` : `<div style="font-size:12px;color:var(--text-muted)">Aucun corridor commercial actif pour le moment : cliquez sur une nation étrangère pour signer un <strong>Pacte Commercial</strong> ou un accord <strong>Ciel Ouvert</strong>.</div>`}
`;
const btnLogMap = document.getElementById('btn-fleet-open-logistics');
if (btnLogMap) btnLogMap.onclick = () => { SFX.click(); setMapMode('logistics'); closeModal('modal-nation'); };
fleetReg.querySelectorAll('[data-follow-fleet]').forEach(btn => {
btn.onclick = () => {
const r = myRoutes[Number(btn.dataset.followFleet)];
if (!r) return;
SFX.click();
closeModal('modal-nation');
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
const startPhase = getRouteCurrentPhase(r, true);
state.inspectedVehicle = {
a: r.a, b: r.b, mode: r.mode, vi: 0, outbound: true,
callsign: (r.callsigns && r.callsigns[0]) || r.callsign,
progress: startPhase,
lastRawT: startPhase,
arrived: false,
routeInterrupted: false,
showCompanyPage: false,
operatorOwnerId: r.operatorOwnerId || (r.isPlayer ? state.playerId : r.a),
operatorKey: r.operatorKey || `${r.operatorOwnerId || (r.isPlayer ? state.playerId : r.a)}|${r.mode}`,
baseOperatorName: r.baseOperatorName || r.operatorName || '',
operatorName: r.operatorName || '',
charterChampion: r.charterChampion || '',
valueLabel: r.valueLabel || '',
follow: true
};
if (state.mapZoom < 2.2) state.mapZoom = 2.4;
wakeMapLoop();
renderInspector();
showToast(`Suivi caméra : ${r.operatorName || r.callsign}`, `${getNationDisplayName(r.a)} ➔ ${getNationDisplayName(r.b)}`, 'info', '🎥', 2600);
};
});
}
const ideoBar = document.getElementById('corp-ideology-bar');
if (ideoBar) {
if (typeof syncDynamicCorporateIdeologyState === 'function') syncDynamicCorporateIdeologyState(true);
const decCd = corp.decreeCooldown || 0;
const decCost = ideoMode.decreeCost || 0;
const canDecree = decCd === 0 && (decCost === 0 || state.stats.bud >= decCost);
const strainedNb = corp.companies.filter(x => !x.crashed && x.distress && x.distress.level === 'strain').length;
const crashedNb = corp.companies.filter(x => x.crashed).length;
const alertTxt = crashedNb > 0
? `💥 ${crashedNb} en crise majeure`
: strainedNb > 0
? `⚠️ ${strainedNb} en difficulté`
: '✓ Tissu industriel stable';
const avgProd = typeof corp.avgProductivityPct === 'number' ? corp.avgProductivityPct : 0;
const avgTax = typeof corp.avgTaxRatePct === 'number' ? corp.avgTaxRatePct : (ideoMode.taxRatePct || 25);
const modChips = Array.isArray(ideoMode.modifiers) ? ideoMode.modifiers : [];
const lockedParts = Array.isArray(ideoLocks.lockedParts) ? ideoLocks.lockedParts : [];
ideoBar.innerHTML = `
<div style="min-width:0;flex:1">
<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap">
<strong style="font-size:12.5px;color:#F8FAFC">${ideoMode.ownershipIcon || '🧭'} Transformation Idéologique : ${escapeHTML(ideoMode.label)}</strong>
<span class="corp-tag ${crashedNb > 0 ? 'crash' : strainedNb > 0 ? 'strain' : ''}">${alertTxt}</span>
</div>
<div style="font-size:11px;color:#CBD5E1;margin-top:2px">Productivité moy. : <strong style="color:${avgProd >= 10 ? '#86EFAC' : avgProd < 0 ? '#FCA5A5' : '#E2E8F0'}">${avgProd >= 0 ? '+' : ''}${avgProd} %</strong> · Taux fiscal effectif : <strong style="color:${avgTax <= 20 ? '#86EFAC' : avgTax >= 36 ? '#FDE68A' : '#7DD3FC'}">${avgTax} %</strong> · R&D : <strong style="color:#7DD3FC">×${(ideoMode.techMult || 1).toFixed(2).replace('.', ',')}</strong> · Pression rivale : <strong style="color:${(ideoMode.rivalPressureMult || 1) <= 0.8 ? '#86EFAC' : '#FDE68A'}">${Math.round((ideoMode.rivalPressureMult || 1) * 100)} %</strong></div>
${modChips.length > 0 ? `<div class="corp-ideo-chips">${modChips.map(m => `<span class="corp-ideo-chip">${escapeHTML(m)}</span>`).join('')}</div>` : ''}
${lockedParts.length > 0 ? `
<div class="corp-ideo-locks-row">
${lockedParts.map(lp => `<span class="corp-ideo-lock-chip">${escapeHTML(lp)}</span>`).join('')}
<span class="corp-ideo-lock-hint">Verrouillé par votre idéologie — changez d’idéologie pour modifier ces parties.</span>
</div>` : ''}
</div>
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<button type="button" class="btn-hud primary" id="btn-corp-ideo-decree" ${canDecree ? '' : 'disabled'}>${ideoMode.decreeIcon || '📜'} ${escapeHTML(ideoMode.decreeTitle || 'Décret Économique')}${decCd > 0 ? ` (${decCd}t)` : (decCost > 0 ? ` (-${decCost}% Bud)` : ' (Gratuit)')}</button>
${lockedParts.length > 0 ? `<button type="button" class="btn-hud" id="btn-corp-open-ideology" title="Ouvrir l’onglet Idéologie pour changer de régime et déverrouiller les paramètres contrôlés par l’idéologie">🧭 Changer d’idéologie</button>` : ''}
</div>
`;
const decBtn = document.getElementById('btn-corp-ideo-decree');
if (decBtn) decBtn.onclick = () => {
if (typeof executeIdeologyCorporateDecree === 'function') executeIdeologyCorporateDecree();
};
const openIdeoBtn = document.getElementById('btn-corp-open-ideology');
if (openIdeoBtn) openIdeoBtn.onclick = () => {
SFX.click();
if (typeof setActiveNationTab === 'function') setActiveNationTab('ideology');
};
}
const reachBox = document.getElementById('corp-reach-summary');
const reachSum = typeof getCorporateGlobalReachSummary === 'function' ? getCorporateGlobalReachSummary(corp, state.playerId) : null;
if (reachBox && reachSum) {
const spTxt = reachSum.softPowerPerMonth > 0 ? `+${reachSum.softPowerPerMonth.toFixed(1).replace('.', ',')} / mois` : '0 / mois';
const pibTxt = reachSum.pibBonus > 0 ? ` · +${reachSum.pibBonus.toFixed(2).replace('.', ',')} % PIB` : '';
reachBox.innerHTML = `
<div class="corp-reach-sum-left">
<span class="corp-reach-tier ${reachSum.tier.cls}">${reachSum.tier.icon} ${reachSum.tier.label}</span>
<div>
<strong style="font-size:12.5px;color:#F8FAFC">Rayonnement Mondial (${escapeHTML(corp.indexName)}) : <span class="tabular" style="color:${reachSum.tier.color}">${reachSum.avgReach}/100</span></strong>
<div style="font-size:11px;color:#94A3B8">${reachSum.totalHubs} marchés internationaux · ${reachSum.globalGiants.length} leader(s) mondial(aux)${reachSum.flagship ? ` · Porte-drapeau : ${reachSum.flagship.icon} ${escapeHTML(reachSum.flagship.name)}` : ''}</div>
</div>
</div>
<div class="corp-reach-sum-kpis">
<span class="corp-reach-pill">✨ Soft Power ${spTxt}${pibTxt}</span>
</div>
`;
}
const grid = document.getElementById('corp-cards-grid');
corp.companies.forEach((c, idx) => {
if (typeof ensureChampionExtendedFields === 'function') ensureChampionExtendedFields(c, state.playerId, corp.companies);
const tf = typeof computeCompanyIdeologyTransform === 'function'
? computeCompanyIdeologyTransform(c, state.regime)
: { displayName: c.name, productivityPct: 0, taxRatePct: 25, taxDeltaLabel: 'std', fundCost: 4, rndCost: 4, expandCost: 3, badgeText: '', badgeTone: 'neutral', isSynergized: false };
c.ideologyTransform = tf;
const reachVal = typeof ensureChampionGlobalReach === 'function' ? Math.round(ensureChampionGlobalReach(c, state.playerId)) : 35;
const reachTier = typeof getChampionReachTier === 'function' ? getChampionReachTier(reachVal) : { icon: '🗺️', label: 'Régional', cls: 'regional', hubs: 4, color: '#34D399' };
const ownBadge = typeof getCorporateOwnershipBadge === 'function' ? getCorporateOwnershipBadge(c, state.regime) : { icon: c.stateOwned ? '🏛️' : '💼', label: c.stateOwned ? 'Public / État' : 'Privé', color: '#CBD5E1' };
const rDelta = c.lastReachDelta || 0;
const rDeltaTxt = rDelta !== 0 ? ` (${rDelta > 0 ? '+' : ''}${rDelta.toFixed(1)}/m)` : '';
const isCrashed = Boolean(c.crashed);
const isStrained = !isCrashed && Boolean(c.distress && c.distress.level === 'strain');
const isGiant = c.size >= 62 && !isCrashed && !isStrained;
const isDeclining = !isCrashed && !isStrained && ((c.lastDelta || 0) <= -0.8 || c.size < 36);
const card = document.createElement('div');
card.className = `corp-card ${isCrashed ? 'crashed' : isStrained ? 'strained' : isGiant ? 'influential' : isDeclining ? 'declining' : ''} ${c.stateOwned ? 'state-owned' : ''}`;
const cdTxt = c.cooldown > 0 ? ` (${c.cooldown}t)` : '';
const dVal = c.lastDelta || 0;
const dTxt = dVal !== 0 ? ` (${dVal > 0 ? '+' : ''}${dVal.toFixed(1)}/m)` : '';
const tagCls = isCrashed ? 'crash' : isStrained ? 'strain' : isGiant ? 'giant' : isDeclining ? 'down' : '';
const immuneBadge = (!isCrashed && !isStrained && (c.crashImmunityTurns || 0) > 0) ? ` · 🛡️ ${c.crashImmunityTurns}t` : '';
const tagLbl = isCrashed
? `💥 CRISE (auto ${c.crashTurns || 1}t)`
: isStrained
? `⚠️ DIFFICULTÉ (${c.distress.turns || 1}t)`
: isGiant ? `⭐ Influent${immuneBadge}` : isDeclining ? `📉 En recul${immuneBadge}` : `Croissance${immuneBadge}`;
const fillGrad = isCrashed
? 'linear-gradient(90deg,#FF453A,#FF6961)'
: isStrained
? 'linear-gradient(90deg,#F59E0B,#FB923C)'
: isGiant ? 'linear-gradient(90deg,#FF9F0A,#FFD60A)' : isDeclining ? 'linear-gradient(90deg,#F59E0B,#F97316)' : 'linear-gradient(90deg,#0A84FF,#64D2FF)';
const reachGrad = reachVal >= 85 ? 'linear-gradient(90deg,#F59E0B,#FACC15)' : reachVal >= 65 ? 'linear-gradient(90deg,#0EA5E9,#38BDF8)' : 'linear-gradient(90deg,#6366F1,#38BDF8)';
const rival = c.rival || null;
const rInt = rival ? (rival.intensity || 'duel') : 'duel';
const rivalBadge = rInt === 'guerre_prix'
? { txt: '🔥 Guerre des prix', col: '#FCA5A5' }
: rInt === 'pression'
? { txt: '⚠️ Sous pression', col: '#FDE047' }
: rInt === 'avantage'
? { txt: '🏆 Avantage', col: '#6EE7B7' }
: { txt: '⚔️ Duel serré', col: '#93C5FD' };
const natCost = typeof ideoMode.natCost === 'number' ? ideoMode.natCost : 6;
const privGain = typeof ideoMode.privGain === 'number' ? ideoMode.privGain : 6;
const cLocks = tf.locks || { toggle: null, fund: null, expand: null, rnd_compete: null, lockedTags: [], lockedCount: 0 };
let ownershipBtnHTML = '';
if (state.regime === 'communiste') {
ownershipBtnHTML = `<button type="button" class="corp-btn" data-corp-act="quota" data-cidx="${idx}" ${(c.cooldown > 0 || isCrashed) ? 'disabled' : ''} title="Directive du Plan : +${tf.productivityPct >= 20 ? 5 : 4} % Budget, +4 Perf., -5 Alignement">🚩 Plan Quinqu.</button><button type="button" class="corp-btn ideo-locked" disabled title="${escapeHTML(cLocks.toggle?.reason || 'Propriété verrouillée par l’idéologie')}">${escapeHTML(cLocks.toggle?.shortLabel || '🔒 Propriété : Combinat')}</button>`;
} else if (state.regime === 'anarchiste') {
ownershipBtnHTML = `<button type="button" class="corp-btn" data-corp-act="coop_share" data-cidx="${idx}" ${(c.cooldown > 0 || isCrashed) ? 'disabled' : ''} title="Redistribution coopérative : +3 % Pouvoir d’achat, +2 % Pop, +6 Alignement">✊ Autogestion</button><button type="button" class="corp-btn ideo-locked" disabled title="${escapeHTML(cLocks.toggle?.reason || 'Propriété verrouillée par l’idéologie')}">${escapeHTML(cLocks.toggle?.shortLabel || '🔒 Propriété : SCOP')}</button>`;
} else if (cLocks.toggle && cLocks.toggle.locked) {
ownershipBtnHTML = `<button type="button" class="corp-btn ideo-locked" disabled title="${escapeHTML(cLocks.toggle.reason)}">${escapeHTML(cLocks.toggle.shortLabel)}</button>`;
} else if (c.stateOwned) {
ownershipBtnHTML = `<button type="button" class="corp-btn" data-corp-act="toggle" data-cidx="${idx}" ${(c.cooldown > 0) ? 'disabled' : ''} title="Privatiser (+${privGain} % Budget, +6 Confiance marchés)">🔓 Privatiser (+${privGain}%)</button>`;
} else {
ownershipBtnHTML = `<button type="button" class="corp-btn" data-corp-act="toggle" data-cidx="${idx}" ${(c.cooldown > 0 || state.stats.bud < natCost) ? 'disabled' : ''} title="Nationaliser (-${natCost} % Budget, réduit le lobbying privé)">🏛️ National. (-${natCost}%)</button>`;
}
const fundBtnHTML = (cLocks.fund && cLocks.fund.locked)
? `<button type="button" class="corp-btn ideo-locked" disabled title="${escapeHTML(cLocks.fund.reason)}">${escapeHTML(cLocks.fund.shortLabel)}</button>`
: `<button type="button" class="corp-btn" data-corp-act="fund" data-cidx="${idx}" ${(c.cooldown > 0 || state.stats.bud < tf.fundCost) ? 'disabled' : ''} title="Investir -${tf.fundCost} % Budget (ajusté par idéologie) : +8 Taille, +10 Alignement, +1 % PIB">💶 Financer (-${tf.fundCost}%)${cdTxt}</button>`;
const expandBtnHTML = (cLocks.expand && cLocks.expand.locked)
? `<button type="button" class="corp-btn ideo-locked" disabled title="${escapeHTML(cLocks.expand.reason)}">${escapeHTML(cLocks.expand.shortLabel)}</button>`
: `<button type="button" class="corp-btn" data-corp-act="expand" data-cidx="${idx}" ${(c.cooldown > 0 || state.stats.bud < tf.expandCost || reachVal >= 100 || isCrashed) ? 'disabled' : ''} title="Implantation internationale (-${tf.expandCost} % Budget · ajusté par idéologie) : +14 Rayonnement mondial, +2 Soft Power, +3 Perf.">${reachVal >= 100 ? '👑 Max' : `🌍 Exporter (-${tf.expandCost}%)${cdTxt}`}</button>`;
const prodSign = tf.productivityPct >= 0 ? '+' : '';
const ty = c.lastTurnYield || null;
const matNameMap = { oil: 'Pétrole', chips: 'Puces', grain: 'Céréales', rareEarths: 'Terres Rares' };
const yieldParts = [];
if (ty && ty.turn > 0) {
  if (ty.bud) yieldParts.push(`${ty.bud > 0 ? '+' : ''}${ty.bud.toFixed(2)}% Bud`);
  if (ty.pib) yieldParts.push(`${ty.pib > 0 ? '+' : ''}${ty.pib.toFixed(2)}% PIB`);
  if (ty.arm > 0) yieldParts.push(`+${ty.arm.toFixed(2)}% Arm`);
  if (ty.pouv > 0) yieldParts.push(`+${ty.pouv.toFixed(2)}% Pouv`);
  if (ty.softPower > 0) yieldParts.push(`+${ty.softPower.toFixed(2)} Ray.`);
  if (ty.surplusMat && ty.surplusAmt > 0) yieldParts.push(`+${ty.surplusAmt.toFixed(1)}u ${matNameMap[ty.surplusMat] || ty.surplusMat}`);
}
const natHealthObj = c.stateOwned && typeof computeNationalHealthScore === 'function'
  ? computeNationalHealthScore(inWar, debt.ratioPct)
  : null;
const healthLinkHTML = c.stateOwned
  ? `<div class="corp-health-link is-linked" title="Entreprise nationalisée : sa performance, ses risques et son rendement mensuel dépendent directement de la santé du pays.">🏛️ Santé du pays (${natHealthObj ? `${natHealthObj.score} % · ${natHealthObj.label}` : 'Couplée'}) : <strong>influence active</strong></div>`
  : `<div class="corp-health-link is-private" title="Entreprise privée : totalement isolée de la santé du pays, elle dépend uniquement du marché et de ses concurrents.">💼 Privée : <strong>indépendante de la santé du pays</strong></div>`;
const hubDepInfo = typeof getCompanyHubDependence === 'function' ? getCompanyHubDependence(c) : (c.lastHubQuality || null);
const hubImpactSign = hubDepInfo && hubDepInfo.impactPct >= 0 ? '+' : '';
const hubLinkHTML = hubDepInfo
  ? `<div class="corp-health-link ${hubDepInfo.tone === 'good' ? 'is-linked' : hubDepInfo.tone === 'bad' ? 'is-private' : ''}" style="border-color:${hubDepInfo.tone === 'good' ? 'rgba(74,222,128,0.38)' : hubDepInfo.tone === 'bad' ? 'rgba(248,113,113,0.45)' : 'rgba(148,163,184,0.28)'};color:${hubDepInfo.tone === 'good' ? '#86EFAC' : hubDepInfo.tone === 'bad' ? '#FCA5A5' : '#CBD5E1'}" title="La qualité de vos ports, aéroports et terminaux ferroviaires affecte directement le rendement, la portée mondiale et la stabilité de cette entreprise.">${hubDepInfo.icon} ${escapeHTML(hubDepInfo.modesLabel)} (${hubDepInfo.score} % · ${hubDepInfo.tierLabel}) : <strong>${hubImpactSign}${hubDepInfo.impactPct} % rend.</strong></div>`
  : '';
const turnYieldHTML = ty && ty.turn > 0
  ? `<div class="corp-yield-strip tone-${ty.moodTone || 'neutral'}">
       <span>${ty.moodIcon || '📊'} <strong>Rendu T${ty.turn} :</strong> ${escapeHTML(ty.moodLabel || 'Bilan')}</span>
       <span class="tabular">${yieldParts.length > 0 ? escapeHTML(yieldParts.join(' · ')) : 'Neutre'}</span>
     </div>`
  : `<div class="corp-yield-strip tone-neutral"><span>📊 Rendu du tour : calculé au prochain mois (variable selon le cycle de l’entreprise)</span></div>`;
card.innerHTML = `
<div class="corp-head">
<div>
<strong style="font-size:13.5px;color:#fff">${c.icon} ${escapeHTML(tf.displayName)}</strong>
<div style="font-size:11px;color:var(--text-muted)">${escapeHTML(c.sector)} · <span style="color:${ownBadge.color}">${ownBadge.icon} ${escapeHTML(ownBadge.label)}</span>${c.protectionTurns > 0 ? ` · <span style="color:#A5B4FC">🛡️ ${c.protectionTurns}t</span>` : ''}${(c.exportBoostTurns || 0) > 0 ? ` · <span style="color:#86EFAC">📦 Boost Export ${c.exportBoostTurns}m</span>` : ''}</div>
</div>
<span class="corp-tag ${tagCls}">${tagLbl}</span>
</div>
<div class="corp-ideo-mini-strip tone-${tf.badgeTone}">
<span>${escapeHTML(tf.badgeText || ownBadge.label)}</span>
<span class="tabular">Prod. ${prodSign}${tf.productivityPct}% · Taxes ${tf.taxRatePct}% (${tf.taxDeltaLabel})</span>
</div>
${healthLinkHTML}
${hubLinkHTML}
${turnYieldHTML}
${cLocks.lockedCount > 0 ? `<div class="corp-ideo-card-lock" title="Les parties gérées par l’idéologie ne peuvent être modifiées qu’en changeant d’idéologie.">🔒 Verrouillé par idéologie : ${escapeHTML(cLocks.lockedTags.map(t => t.replace(/^🔒\s*/, '')).join(' · '))}</div>` : ''}
${isCrashed ? `<div class="corp-distress-alert crisis">💥 Crise majeure : ${escapeHTML(c.crashReason || 'turbulence de marché')} · Auto-redressement dans ${c.crashTurns || 1} tour(s)</div>` : ''}
${isStrained ? `<div class="corp-distress-alert strain">⚠️ Phase de difficulté : ${escapeHTML(c.distress.reason || 'tension sectorielle')} · Redressez avant aggravation (${c.distress.turns || 1}t)</div>` : ''}
<div>
<div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px">
<span style="color:#cbd5e1">Perf. : <strong class="tabular">${Math.round(c.size)}/100</strong><span class="tabular" style="color:${dVal > 0 ? '#6ee78f' : dVal < 0 ? '#fca5a5' : 'var(--text-muted)'}">${dTxt}</span></span>
<span style="color:${c.loyalty >= 55 ? '#6ee78f' : c.loyalty >= 40 ? '#fde047' : '#fca5a5'}">Alignement : <strong class="tabular">${Math.round(c.loyalty)}%</strong></span>
</div>
<div class="gauge-track" style="height:5px"><div class="gauge-fill" style="width:${Math.round(c.size)}%;background:${fillGrad}"></div></div>
</div>
<div class="corp-tech-rival-box">
<div class="corp-tr-row">
<span style="color:#BAE6FD;font-weight:600">🔬 Tech Niv.${c.techLevel || 1}/5</span>
<span class="tabular" style="color:#94A3B8">${(c.techLevel || 1) >= 5 ? 'Max atteint' : `${c.techProgress || 0}% vers Niv.${(c.techLevel || 1) + 1}`}</span>
</div>
<div style="font-size:10.5px;color:#E2E8F0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escapeHTML(c.latestTech || '')}">${escapeHTML(c.latestTech || 'R&D en cours')}</div>
<div class="gauge-track" style="height:3px;margin:2px 0 4px"><div class="gauge-fill" style="width:${(c.techLevel || 1) >= 5 ? 100 : (c.techProgress || 0)}%;background:linear-gradient(90deg,#38BDF8,#A78BFA)"></div></div>
<div class="corp-tr-row">
<span style="color:#CBD5E1">🎯 Part : <strong class="tabular" style="color:#F8FAFC">${Math.round(c.marketShare || 25)}%</strong></span>
<span style="color:${rivalBadge.col};font-weight:700">${rivalBadge.txt}</span>
</div>
${rival ? `<div style="font-size:10.5px;color:#94A3B8">⚔️ Rival : <strong style="color:#E2E8F0">${escapeHTML(rival.name)}</strong> (${escapeHTML(rival.nationName)} · Tech ${rival.techLevel || 1})${c.domesticRivalName && ideoMode.domesticRivalry ? ` · + ${escapeHTML(c.domesticRivalName)}` : ''}</div>` : ''}
</div>
<div class="corp-reach-box">
<div class="corp-reach-row">
<span class="corp-reach-lbl">🌍 Rayonnement : <strong class="tabular" style="color:${reachTier.color}">${reachVal}/100</strong><span class="tabular" style="color:${rDelta > 0 ? '#6ee78f' : rDelta < 0 ? '#fca5a5' : 'var(--text-muted)'}">${rDeltaTxt}</span></span>
<span class="corp-reach-tier ${reachTier.cls}">${reachTier.icon} ${reachTier.label} · ${reachTier.hubs} hubs</span>
</div>
<div class="gauge-track" style="height:4px"><div class="gauge-fill" style="width:${reachVal}%;background:${reachGrad}"></div></div>
</div>
<div class="corp-btn-row">
${isCrashed
? `<button type="button" class="corp-btn" data-corp-act="restructure" data-cidx="${idx}" ${(c.cooldown > 0) ? 'disabled' : ''} title="Plan de restructuration gratuit : -2 tours de crise, +6 Perf., +5 Confiance (0 % Budget)">🛠️ Restructurer</button><button type="button" class="corp-btn bailout" data-corp-act="bailout" data-cidx="${idx}" ${(state.stats.bud < 4) ? 'disabled' : ''} title="Sauvetage express (-4 % Budget) : redressement immédiat, +14 Perf., +10 Confiance & 8 tours de protection">🚑 Express (-4)</button>`
: isStrained
? `<button type="button" class="corp-btn bailout" data-corp-act="turnaround" data-cidx="${idx}" ${(state.stats.bud < 2) ? 'disabled' : ''} title="Plan de redressement (-2 % Budget) : met fin immédiatement à la phase de difficulté, +6 Perf., +3 % Part de marché & 5 tours d’immunité">🛠️ Redresser (-2)</button><button type="button" class="corp-btn expand" data-corp-act="rnd_compete" data-cidx="${idx}" ${(c.cooldown > 0 || state.stats.bud < tf.rndCost) ? 'disabled' : ''} title="Offensive R&D & Concurrence (-${tf.rndCost} % Budget · ajusté par idéologie) : +42 % progrès Tech, +5 % Part de marché, contre le rival">🔬 R&D (-${tf.rndCost}%)${cdTxt}</button>`
: `${fundBtnHTML}<button type="button" class="corp-btn expand" data-corp-act="rnd_compete" data-cidx="${idx}" ${(c.cooldown > 0 || state.stats.bud < tf.rndCost) ? 'disabled' : ''} title="Offensive R&D & Concurrence (-${tf.rndCost} % Budget · ajusté par idéologie) : +45 % progrès Tech, +5 % Part de marché face au rival">🔬 R&D (-${tf.rndCost}%)${cdTxt}</button>`}
${expandBtnHTML}
${ownershipBtnHTML}
</div>
`;
grid.appendChild(card);
});
grid.querySelectorAll('[data-corp-act]').forEach(btn => {
btn.onclick = () => {
const c = corp.companies[Number(btn.dataset.cidx)];
const act = btn.dataset.corpAct;
if (!c || (act !== 'bailout' && act !== 'turnaround' && c.cooldown > 0)) return;
if (typeof ensureChampionExtendedFields === 'function') ensureChampionExtendedFields(c, state.playerId, corp.companies);
const tf = typeof computeCompanyIdeologyTransform === 'function'
? computeCompanyIdeologyTransform(c, state.regime)
: { fundCost: 4, rndCost: 4, expandCost: 3, productivityPct: 0, displayName: c.name, locks: null };
if (tf.locks && tf.locks[act] && tf.locks[act].locked) {
showToast('Verrouillé par l’idéologie', tf.locks[act].reason, 'warn', '🔒', 3800);
return;
}
const prevPts = corp.points;
if (act === 'turnaround') {
if (state.stats.bud < 2) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 2);
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
c.size = clamp(Math.round((c.size + 6) * 10) / 10, 18, 100);
c.lastDelta = 6;
c.marketShare = clamp(Math.round((c.marketShare + 3) * 10) / 10, 8, 68);
c.crashImmunityTurns = 5;
corp.confidence = clamp(corp.confidence + 5, 12, 100);
c.cooldown = 2;
addChronicle(`🛠️ REDRESSEMENT ${corp.indexName} : ${tf.displayName} sort de sa phase de difficulté (-2 % Bud, +6 Perf., protégé 5 mois).`, 'good');
setTicker(`REDRESSEMENT : ${tf.displayName} surmonte ses difficultés et repart en croissance !`);
} else if (act === 'rnd_compete') {
const rndCost = tf.rndCost || 4;
if (state.stats.bud < rndCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - rndCost);
c.size = clamp(Math.round((c.size + 4) * 10) / 10, 15, 100);
c.marketShare = clamp(Math.round((c.marketShare + 5) * 10) / 10, 8, 68);
c.protectionTurns = Math.max(c.protectionTurns || 0, 3);
c.cooldown = 3;
if (c.rival) {
c.rival.size = clamp(Math.round((c.rival.size - 2) * 10) / 10, 30, 98);
}
const boost = c.techLevel < 5 ? Math.round(45 * (ideoMode.techMult || 1)) : 0;
c.techProgress = clamp((c.techProgress || 0) + boost, 0, 100);
if (c.techLevel < 5 && c.techProgress >= 100) {
c.techLevel = clamp(c.techLevel + 1, 1, 5);
c.techProgress = 12;
const usedTechTitles = Array.isArray(corp.companies)
? corp.companies.filter(other => other && other.id !== c.id && other.latestTech).map(other => other.latestTech)
: [];
const compSeed = typeof computeCorporateCompanySeed === 'function'
? computeCorporateCompanySeed(c, state.playerId)
: String(c.id || c.name || '1').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
const ms = getCorporateTechMilestone(c.sectorKey, c.techLevel, usedTechTitles, compSeed);
c.latestTech = ms.title;
c.latestTechDesc = ms.desc || '';
c.latestTechIcon = ms.icon || c.icon || '🔬';
c.size = clamp(Math.round((c.size + 4) * 10) / 10, 15, 100);
c.globalReach = clamp(Math.round((c.globalReach + 5) * 10) / 10, 5, 100);
state.stats.pib = clamp(state.stats.pib + 1);
if (typeof recordCorporateTechFeed === 'function') {
recordCorporateTechFeed({
company: tf.displayName, nationId: state.playerId, nationName: getPlayerDisplayName(),
sectorKey: c.sectorKey, icon: c.latestTechIcon, title: c.latestTech, desc: c.latestTechDesc, isPlayer: true, level: c.techLevel
});
}
addChronicle(`🔬 PERCÉE TECH ${tf.displayName} (Niv.${c.techLevel}) : ${c.latestTech} — avantage pris sur ${c.rival ? c.rival.name : 'la concurrence'} !`, 'good');
publishNewsArticle(
'TECH & ENTREPRISES',
`${tf.displayName} lance une innovation majeure : ${c.latestTech}`,
`${c.latestTechDesc} Financée par ${getPlayerDisplayName()}, cette rupture technologique (Niv. ${c.techLevel}/5) fait bondir la part de marché de ${tf.displayName} à ${Math.round(c.marketShare)} % face à ${c.rival ? `${c.rival.name} (${c.rival.nationName})` : 'ses rivaux'}.`,
c.techLevel >= 4
);
showToast(`${c.latestTechIcon} Percée : ${tf.displayName}`, `${c.latestTech} publié dans Le Journal (+5 % part de marché).`, 'good', c.latestTechIcon, 4200);
setTicker(`INNOVATION ${corp.indexName.toUpperCase()} : ${tf.displayName} dévoile « ${c.latestTech} » !`);
} else {
addChronicle(`⚔️ OFFENSIVE R&D ${corp.indexName} : ${tf.displayName} accélère sa R&D (${c.techProgress} %) et reprend +5 % de part de marché face à ${c.rival ? c.rival.name : 'ses rivaux'}.`, 'policy');
setTicker(`CONCURRENCE : ${tf.displayName} contre ${c.rival ? c.rival.name : 'ses rivaux'} (+5 % part de marché, R&D ${c.techProgress} %).`);
}
} else if (act === 'quota') {
SFX.election();
const prodBonusBud = tf.productivityPct >= 20 ? 5 : 4;
state.stats.bud = clamp(state.stats.bud + prodBonusBud);
c.size = clamp(c.size + 4, 15, 100);
c.loyalty = clamp(c.loyalty - 5, 15, 100);
c.cooldown = 3;
addChronicle(`🚩 DIRECTIVE DU PLAN : ${tf.displayName} dépasse ses objectifs (+${prodBonusBud} % Budget, +4 Perf.).`, 'policy');
setTicker(`PLAN QUINQUENNAL : ${tf.displayName} verse +${prodBonusBud} % de Budget à l’État.`);
} else if (act === 'coop_share') {
SFX.good();
state.stats.pouv = clamp(state.stats.pouv + 3);
state.stats.pop = clamp(state.stats.pop + 2);
c.loyalty = clamp(c.loyalty + 6, 15, 100);
c.cooldown = 3;
addChronicle(`✊ ASSEMBLÉE COOPÉRATIVE : ${tf.displayName} redistribue ses excédents aux travailleurs (+3 % Pouvoir d’achat, +2 % Pop).`, 'good');
setTicker(`AUTOGESTION : ${tf.displayName} dope le pouvoir d’achat (+3 %).`);
} else if (act === 'restructure') {
SFX.good();
c.crashTurns = Math.max(0, (c.crashTurns || 1) - 2);
c.size = clamp(c.size + 6, 20, 100);
c.lastDelta = 6;
c.loyalty = clamp(c.loyalty + 6, 15, 100);
corp.confidence = clamp(corp.confidence + 5, 12, 100);
c.cooldown = 2;
if (c.crashTurns <= 0) {
c.crashed = false;
c.crashReason = '';
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
c.crashImmunityTurns = 6;
addChronicle(`🛠️ RESTRUCTURATION RÉUSSIE ${corp.indexName} : ${tf.displayName} sort de crise sans coût budgétaire (protégé 6 mois).`, 'good');
setTicker(`RESTRUCTURATION : ${tf.displayName} redressé gratuitement (+6 Perf., protégé 6 tours) !`);
} else {
c.distress = { active: true, level: 'crisis', turns: c.crashTurns, reason: c.crashReason || 'crise de marché' };
addChronicle(`🛠️ RESTRUCTURATION ${corp.indexName} : Plan interne activé pour ${tf.displayName} (sortie de crise dans ${c.crashTurns} mois).`, 'policy');
setTicker(`RESTRUCTURATION : ${tf.displayName} accélère son redressement (${c.crashTurns}t restant).`);
}
if (typeof markMapDirty === 'function') markMapDirty();
} else if (act === 'bailout') {
if (state.stats.bud < 4) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - 4);
state.stats.pib = clamp(state.stats.pib + 2);
c.crashed = false;
c.crashTurns = 0;
c.crashReason = '';
c.distress = { active: false, level: 'none', turns: 0, reason: '' };
c.crashImmunityTurns = 8;
c.size = clamp(c.size + 14, 28, 100);
c.lastDelta = 14;
c.loyalty = clamp(c.loyalty + 12, 15, 100);
corp.confidence = clamp(corp.confidence + 10, 12, 100);
c.cooldown = 3;
addChronicle(`🚑 SAUVETAGE EXPRESS ${corp.indexName} : L’État recapitalise ${tf.displayName} (-4 % Budget, protégé 8 mois, corridors rétablis).`, 'good');
setTicker(`SAUVETAGE ${corp.indexName} : ${tf.displayName} redressé (+14 Perf., protégé 8 tours) !`);
if (typeof markMapDirty === 'function') markMapDirty();
} else if (act === 'expand') {
const expCost = tf.expandCost || 3;
const prevR = typeof ensureChampionGlobalReach === 'function' ? ensureChampionGlobalReach(c, state.playerId) : 35;
if (state.stats.bud < expCost || prevR >= 100) return;
const oldTier = typeof getChampionReachTier === 'function' ? getChampionReachTier(prevR) : null;
SFX.good();
state.stats.bud = clamp(state.stats.bud - expCost);
c.globalReach = clamp(Math.round((prevR + 14) * 10) / 10, 5, 100);
c.lastReachDelta = Math.round((c.globalReach - prevR) * 10) / 10;
c.exportBoostTurns = 3;
c.size = clamp(c.size + 3, 15, 100);
corp.confidence = clamp(corp.confidence + 3, 10, 100);
state.softPower = clamp((state.softPower || 40) + 2, 0, 100);
c.cooldown = 3;
const newTier = typeof getChampionReachTier === 'function' ? getChampionReachTier(c.globalReach) : null;
if (oldTier && newTier && oldTier.id !== newTier.id) {
addChronicle(`🌍 RAYONNEMENT MONDIAL ${corp.indexName} : ${tf.displayName} franchit le palier ${newTier.icon} ${newTier.label} (${Math.round(c.globalReach)}/100 · ${newTier.hubs} marchés).`, 'good');
showToast(`${tf.displayName} · Statut ${newTier.label}`, `Nouvelle implantation internationale (+14 Rayonnement, +2 Soft Power, ${newTier.hubs} marchés).`, 'good', newTier.icon, 4200);
} else {
addChronicle(`🌍 EXPANSION INTERNATIONALE ${corp.indexName} : ${tf.displayName} ouvre de nouveaux marchés (${Math.round(c.globalReach)}/100, -${expCost} % Bud).`, 'policy');
}
setTicker(`RAYONNEMENT ${corp.indexName.toUpperCase()} : ${tf.displayName} s’implante à l’international (${Math.round(c.globalReach)}/100 · +2 Soft Power).`);
} else if (act === 'fund') {
const fCost = tf.fundCost || 4;
if (state.stats.bud < fCost) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - fCost);
state.stats.pib = clamp(state.stats.pib + 1);
const prodBoost = tf.productivityPct >= 15 ? 9 : 8;
c.size = clamp(c.size + prodBoost, 15, 100);
c.loyalty = clamp(c.loyalty + 10, 10, 100);
corp.confidence = clamp(corp.confidence + 4, 10, 100);
c.cooldown = 3;
if (c.sectorKey === 'defense') state.stats.arm = clamp(state.stats.arm + 2);
if (c.sectorKey === 'tech' && state.research?.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft--;
}
addChronicle(`🏢 FINANCEMENT ${corp.indexName} : Plan de soutien accordé à ${tf.displayName} (-${fCost} % Budget, +${prodBoost} Perf.).`, 'policy');
setTicker(`${corp.indexName.toUpperCase()} : ${tf.displayName} financé (-${fCost} % Budget, +1 % PIB).`);
} else if (act === 'toggle') {
const nCost = typeof ideoMode.natCost === 'number' ? ideoMode.natCost : 6;
const pGain = typeof ideoMode.privGain === 'number' ? ideoMode.privGain : 6;
if (c.stateOwned) {
if (ideoMode.allowPrivatize === false) return;
SFX.trade();
c.stateOwned = false;
c.ownershipForm = ideoMode.ownershipForm === 'public' ? 'prive' : (ideoMode.ownershipForm || 'prive');
state.stats.bud = clamp(state.stats.bud + pGain);
corp.confidence = clamp(corp.confidence + 6, 10, 100);
c.size = clamp(c.size + 4, 15, 100);
c.cooldown = 5;
addChronicle(`🔓 PRIVATISATION : ${c.name} est ouvert aux capitaux privés (+${pGain} % Budget, confiance en hausse).`, 'policy');
setTicker(`PRIVATISATION : ${c.name} entre pleinement dans le ${corp.indexName} (+${pGain} % Budget).`);
} else {
if (state.stats.bud < nCost) return;
SFX.election();
c.stateOwned = true;
c.ownershipForm = state.regime === 'fasciste' ? 'cartel_guerre' : 'public';
state.stats.bud = clamp(state.stats.bud - nCost);
c.loyalty = clamp(c.loyalty + 15, 10, 100);
corp.confidence = clamp(corp.confidence - 6, 10, 100);
c.cooldown = 5;
addChronicle(`🏛️ NATIONALISATION : L’État prend le contrôle de ${c.name} (-${nCost} % Budget).`, 'policy');
setTicker(`NATIONALISATION : ${c.name} passe sous contrôle public (-${nCost} % Budget).`);
}
}
recomputeCorporateIndex(prevPts);
if (typeof markMapDirty === 'function') markMapDirty();
renderNationEconomy();
updateAllHUD();
};
});
}
function renderNationBlocs() {
const wrap = document.getElementById('nation-tab-blocs');
if (!wrap) return;
const playerBloc = getNationBloc(state.playerId);
const blocs = state.blocs || [];
const safePlayerBlocName = playerBloc ? escapeHTML(playerBloc.name) : '';
const safePlayerBlocColor = playerBloc && /^#[0-9a-fA-F]{3,8}$/.test(String(playerBloc.color || '')) ? playerBloc.color : '#0A84FF';
const foundElig = evaluateFoundBlocEligibility();
const playerRift = (playerBloc && typeof computeBlocExpulsionRisk === 'function')
? computeBlocExpulsionRisk(state.playerId, state.regime, playerBloc)
: null;
const playerLeaveRep = (playerBloc && typeof computeLeaveBlocRepercussions === 'function')
? computeLeaveBlocRepercussions(playerBloc)
: null;
const summitExpelPct = (playerRift && playerRift.incompatible) ? Math.max(5, Math.round(playerRift.chance * 0.28)) : 0;
const riftBannerHtml = (playerBloc && playerRift && playerRift.incompatible && playerLeaveRep) ? `
<div style="margin-bottom:12px;padding:12px 14px;border-radius:14px;background:rgba(244,63,94,0.12);border:1px solid rgba(251,113,133,0.42);display:flex;flex-direction:column;gap:8px">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
    <strong style="font-size:13px;color:#FECDD3">⚠️ Rupture idéologique avec « ${safePlayerBlocName} » (${escapeHTML(playerLeaveRep.blocProfileLabel)}) · Risque d’expulsion ~${summitExpelPct} % / sommet</strong>
    <button type="button" class="btn-hud danger" id="btn-leave-bloc-rift">🚪 Quitter ${safePlayerBlocName} (avec répercussions)</button>
  </div>
  <div style="font-size:12px;color:#E2E8F0;line-height:1.45">
    Votre régime actuel (${escapeHTML(IDEOLOGY_INFO[state.regime]?.short || state.regime)}) s’oppose à l’idéologie commune (${escapeHTML(playerRift.reason)}). Vous risquez une expulsion lors des sommets (tous les 6 mois), mais vous pouvez aussi quitter la faction à tout moment avec ces répercussions :
    <span style="color:#FDE68A">${playerLeaveRep.pibDelta} % PIB · ${playerLeaveRep.budDelta} % Budget · ${playerLeaveRep.softPowerDelta} Rayonnement · ${playerLeaveRep.relPenalty} relations membres · +${playerLeaveRep.defconDelta} DEFCON</span>.
  </div>
</div>` : '';
wrap.innerHTML = `
${riftBannerHtml}
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
<p style="font-size:13px;color:#cbd5e1;margin:0">
              ${playerBloc
? `Votre coalition active : <strong style="color:${safePlayerBlocColor}">${escapeHTML(playerBloc.icon || '🛡️')} ${safePlayerBlocName}</strong> (${playerBloc.members.length} membres · <strong>+15 % défense mutuelle</strong> & <strong>Article 5</strong> actif).`
: `Statut actuel : <strong style="color:#94a3b8">Non-Aligné</strong>. Remplissez les critères géopolitiques d’un bloc pour y adhérer ou fondez votre propre coalition mondiale.`}
</p>
<div style="display:flex;gap:8px;flex-wrap:wrap">
<button type="button" class="btn-hud" id="btn-view-blocs-map">🗺️ Voir le filtre Blocs</button>
              ${playerBloc ? `<button type="button" class="btn-hud danger" id="btn-leave-bloc">${playerRift && playerRift.incompatible ? `🚪 Quitter ${safePlayerBlocName} (répercussions)` : `Quitter ${safePlayerBlocName}`}</button>` : ''}
</div>
</div>
<div class="bloc-found-box">
<strong style="font-size:12.5px;color:#64D2FF;width:100%">🛡️ Fonder votre propre Bloc Militaire Permanent (${foundElig.inviteCount > 0 ? `+${foundElig.inviteCount} allié(s)/vassal(aux) prêt(s) à rejoindre` : 'invite vos alliés & vassaux non-alignés'})</strong>
<div class="bloc-found-reqs">
              ${foundElig.checks.map(c => `<span class="bloc-req-chip ${c.ok ? 'ok' : 'fail'}">${c.ok ? '✓' : '✕'} ${escapeHTML(c.label)}</span>`).join('')}
</div>
<input type="text" class="bloc-found-input" id="input-new-bloc-name" maxlength="32" placeholder="Nom de votre bloc (ex. Pacte Européen, Ligue du Pacifique…)" />
<div class="bloc-color-picker" id="bloc-color-picker">
              ${BLOC_CUSTOM_COLORS.map(c => `<button type="button" class="bloc-color-dot ${_selectedBlocColor === c ? 'active' : ''}" data-bloc-col="${c}" style="background:${c}" title="Couleur ${c}"></button>`).join('')}
</div>
<button type="button" class="btn-hud primary" id="btn-found-bloc" ${!foundElig.eligible ? `disabled title="Critère manquant : ${escapeHTML(foundElig.blockingReason)}"` : 'title="Fonder une nouvelle coalition permanente (-8 % Budget)"'}>🛡️ Fonder le Bloc (-8 % Bud)</button>
</div>
<div class="blocs-grid" id="blocs-cards-grid"></div>
        `;
const mapBtn = document.getElementById('btn-view-blocs-map');
if (mapBtn) mapBtn.onclick = () => { setMapMode('blocs'); closeModal('modal-nation'); };
const leaveHandler = () => {
if (typeof promptLeaveBlocWithRepercussions === 'function') promptLeaveBlocWithRepercussions(playerBloc);
else leaveBloc();
};
const leaveBtn = document.getElementById('btn-leave-bloc');
if (leaveBtn && playerBloc) leaveBtn.onclick = leaveHandler;
const leaveRiftBtn = document.getElementById('btn-leave-bloc-rift');
if (leaveRiftBtn && playerBloc) leaveRiftBtn.onclick = leaveHandler;
wrap.querySelectorAll('[data-bloc-col]').forEach(dot => {
dot.onclick = () => {
_selectedBlocColor = dot.dataset.blocCol;
wrap.querySelectorAll('[data-bloc-col]').forEach(d => d.classList.toggle('active', d.dataset.blocCol === _selectedBlocColor));
};
});
const foundBtn = document.getElementById('btn-found-bloc');
if (foundBtn) {
foundBtn.onclick = () => {
const inp = document.getElementById('input-new-bloc-name');
foundPlayerBloc(inp ? inp.value : '', _selectedBlocColor);
};
}
const grid = document.getElementById('blocs-cards-grid');
if (blocs.length === 0) {
grid.innerHTML = `<div style="color:var(--text-muted);font-size:13px;padding:14px">Aucun bloc actif pour le moment (scénario Monde Fragmenté). Soyez la première puissance à fonder une coalition !</div>`;
return;
}
blocs.forEach(b => {
const livingMembers = (b.members || []).filter(mid => state.nations[mid] && !isNationConquered(state.nations[mid]));
const isMember = livingMembers.includes(state.playerId);
const elig = isMember ? null : evaluateBlocEligibility(state.playerId, b);
const leaderName = escapeHTML(state.nations[b.leaderId]?.name || COUNTRIES_MAP[b.leaderId]?.name || b.leaderId);
const totalPower = livingMembers.reduce((acc, mid) => acc + getPowerScore(mid), 0);
const safeBName = escapeHTML(b.name);
const safeBDesc = escapeHTML(b.desc || 'Pacte de défense collective (Article 5).');
const safeBIcon = escapeHTML(b.icon || '🛡️');
const safeBCol = /^#[0-9a-fA-F]{3,8}$/.test(String(b.color || '')) ? b.color : '#0A84FF';
const joinAcc = (!isMember && elig && elig.eligible && typeof computeDiplomaticAcceptance === 'function')
? computeDiplomaticAcceptance(state.playerId, 'bloc_join', b)
: null;
const joinCd = Math.max(0, (b.joinCooldownTurn || 0) - state.turn);
const statusBadgeClass = isMember ? 'compat-high' : (elig.eligible ? (joinAcc && joinAcc.tier === 'low' ? 'compat-mid' : 'compat-high') : 'compat-low');
const statusBadgeText = isMember
? 'Membre ✓'
: (elig.eligible ? `✓ Éligible · ${joinAcc ? joinAcc.pct + ' %' : livingMembers.length}` : `🔒 ${elig.metCount}/${elig.totalCount} critères`);
const card = document.createElement('div');
card.className = 'bloc-card';
card.style.borderColor = isMember ? safeBCol : (elig && elig.eligible ? `${safeBCol}99` : `${safeBCol}44`);
card.innerHTML = `
<div class="bloc-card-head">
<div style="display:flex;align-items:center;gap:8px">
<span class="bloc-swatch" style="background:${safeBCol};color:${safeBCol}"></span>
<strong style="font-size:14px;color:#fff">${safeBIcon} ${safeBName}</strong>
</div>
<span class="compat-badge ${statusBadgeClass}" ${joinAcc ? `title="${escapeHTML(formatAcceptanceTooltip(joinAcc))}"` : ''}>${statusBadgeText}</span>
</div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:11.5px;color:#94a3b8">
<span>Leader : <strong style="color:#e2e8f0">${leaderName}</strong> · ${livingMembers.length} membres · <strong class="tabular" style="color:#64D2FF">${totalPower.toLocaleString('fr-FR')} pts</strong></span>
<span class="bloc-ideo-tag">🧭 ${escapeHTML(getBlocIdeologicalProfile(b).label)}</span>
</div>
            ${(() => {
if (!isMember || typeof computeBlocExpulsionRisk !== 'function') return '';
const r = computeBlocExpulsionRisk(state.playerId, state.regime, b);
const summitPct = (r && r.incompatible) ? Math.max(5, Math.round(r.chance * 0.28)) : 0;
return (r && r.incompatible)
? `<div class="bloc-expel-risk-pill ${r.chance >= 58 ? 'high' : 'moderate'}" style="margin:2px 0">⚠️ Opposé à l’idéologie commune : ~${summitPct} % de risque d’expulsion par sommet (${r.chance} % global) · retrait libre possible (avec répercussions)</div>`
: '';
})()}
<p style="font-size:12px;color:#cbd5e1;margin:0">${safeBDesc}</p>
            ${!isMember && elig && elig.checks.length > 0 ? `
<div class="bloc-criteria-list">
<div class="bloc-criteria-title">Critères d’adhésion (${elig.metCount}/${elig.totalCount})${joinAcc ? ` · Vote estimé : <strong style="color:${joinAcc.tier === 'high' ? '#4ADE80' : joinAcc.tier === 'mid' ? '#FACC15' : '#FCA5A5'}">${joinAcc.pct} % (${joinAcc.label})</strong>` : ''}</div>
                ${elig.checks.map(c => `
<div class="bloc-crit-row ${c.ok ? 'ok' : 'fail'}">
<span>${c.ok ? '✓' : '✕'} ${escapeHTML(c.label)}</span>
<span class="bloc-crit-detail">${escapeHTML(c.detail)}</span>
</div>
                `).join('')}
</div>
            ` : ''}
<div class="bloc-members-list">
              ${livingMembers.slice(0, 8).map(mid => `<span class="bloc-member-chip">${escapeHTML(state.nations[mid]?.name || mid)}</span>`).join('')}
              ${livingMembers.length > 8 ? `<span class="bloc-member-chip">+${livingMembers.length - 8} autres</span>` : ''}
</div>
<div style="margin-top:auto;padding-top:4px">
              ${isMember
? `<button type="button" class="btn-hud" style="width:100%" disabled title="Vous êtes déjà membre de cette coalition">✓ Membre actif (+15 % Défense & Article 5)</button>`
: elig.eligible
? `<button type="button" class="btn-hud primary" style="width:100%" data-join-bloc="${escapeHTML(b.id)}" ${joinCd > 0 ? 'disabled' : ''} title="${joinAcc ? escapeHTML(formatAcceptanceTooltip(joinAcc)) : ''}">${joinCd > 0 ? `⏳ Nouvelle candidature (${joinCd}t)` : `🛡️ Rejoindre ${safeBName}${joinAcc ? ` (${joinAcc.pct} %)` : ''}`}</button>`
: `<button type="button" class="btn-hud" style="width:100%;opacity:0.62" disabled title="Conditions non remplies : ${escapeHTML(elig.blockingReason)}">🔒 Conditions non remplies (${elig.metCount}/${elig.totalCount})</button>`}
</div>
          `;
const jBtn = card.querySelector('[data-join-bloc]');
if (jBtn) jBtn.onclick = () => joinBloc(b.id);
grid.appendChild(card);
});
}
let _rndFilterPillar = 'all';
function renderNationSpace() {
const wrap = document.getElementById('nation-tab-space');
if (!wrap) return;
const sp = typeof ensureSpaceProgram === 'function' ? ensureSpaceProgram() : (state.spaceProgram || createDefaultSpaceProgram());
const done = sp.completedStages || [];
const bonuses = typeof getSpaceProgramBonuses === 'function' ? getSpaceProgramBonuses() : { costMult: 1, monthsSaved: 0, labels: [] };
const finalStage = typeof getFinalSpaceMilestone === 'function' ? getFinalSpaceMilestone() : SPACE_MILESTONES_DEF[SPACE_MILESTONES_DEF.length - 1];
const finalDone = finalStage ? done.includes(finalStage.id) : false;
const playerRocketLaunched = Boolean(sp.rocketLaunchedBy && sp.rocketLaunchedBy[state.playerId]);
const wfFinalId = sp.worldFirstFinalWinner || null;
const wfFinalName = wfFinalId ? (wfFinalId === state.playerId ? getPlayerDisplayName() : (state.nations[wfFinalId]?.name || COUNTRIES_MAP[wfFinalId]?.name || wfFinalId)) : null;
const activeDef = sp.activeStage ? SPACE_MILESTONES_DEF.find(s => s.id === sp.activeStage.id) : null;
const activePct = sp.activeStage ? Math.max(8, Math.min(96, Math.round(((sp.activeStage.totalMonths - sp.activeStage.monthsLeft) / Math.max(1, sp.activeStage.totalMonths)) * 100))) : 0;

// 1. World First Grand Bonus Banner
const wfBonusHtml = wfFinalId
? (wfFinalId === state.playerId
  ? `<div class="space-wf-banner is-won">🏆 <strong>GRAND BONUS PREMIER MONDIAL REMPORTÉ !</strong> Vous êtes la première civilisation à avoir achevé « ${escapeHTML(finalStage.name)} » (+10 % toutes jauges · +25 Rayonnement · +500 pts · +1,5 % PIB/m &amp; +1,2 % Bud/m permanents).</div>`
  : `<div class="space-wf-banner is-taken">🏁 <strong>Premier Mondial Finale attribué à ${escapeHTML(wfFinalName)}</strong> — Vous pouvez toujours achever « ${escapeHTML(finalStage.name)} » pour déclencher votre décollage 3D unique et obtenir les bonus de mission.</div>`)
: `<div class="space-wf-banner is-open">🏆 <strong>GRAND BONUS PREMIER MONDIAL EN JEU :</strong> Le 1er pays à achever l’étape finale « ${escapeHTML(finalStage.name)} » remporte <strong>+10 % toutes jauges, +25 Rayonnement, +500 pts Puissance</strong> et <strong>+1,5 % PIB/m &amp; +1,2 % Bud/m</strong> permanents !</div>`;

// 2. Active Mission Bar + Funding Mode Toggle
const activeMissionHtml = sp.activeStage && activeDef
? `
<div class="space-active-card">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
    <div>
      <strong style="font-size:13.5px;color:#FFD60A">${activeDef.icon} Mission en cours : ${escapeHTML(activeDef.name)}</strong>
      <div style="font-size:12px;color:#cbd5e1;margin-top:2px">Achèvement dans <strong>${sp.activeStage.monthsLeft} mois</strong> · ${escapeHTML(activeDef.fxText)}</div>
    </div>
    <button type="button" class="btn-hud primary" id="btn-space-accel" ${state.stats.bud < 7 || sp.activeStage.monthsLeft <= 1 ? 'disabled' : ''} title="${sp.activeStage.monthsLeft <= 1 ? 'Achèvement imminent le mois prochain' : state.stats.bud < 7 ? '7 % de Budget requis' : 'Investir 7 % de Budget pour gagner 2 mois'}">
      ⚡ Accélérer (-7 % Bud · -2 mois)
    </button>
  </div>
  <div class="rnd-prog-track"><div class="rnd-prog-fill" style="width:${activePct}%;background:linear-gradient(90deg,#f59e0b,#fde047)"></div></div>
</div>`
: '';

// 3. Dedicated 3D Rocket Launchpad Banner (strict one-time launch per finishing country)
let rocketBannerHtml = '';
if (finalDone && !playerRocketLaunched) {
rocketBannerHtml = `
<div class="space-rocket-banner is-ready">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
    <div>
      <strong style="font-size:14px;color:#fef08a">🚀 PAS DE TIR 3D PRÊT — DERNIÈRE MISSION SPATIALE ACHEVÉE !</strong>
      <div style="font-size:12px;color:#e2e8f0;margin-top:3px">
        Votre fusée finale « ${escapeHTML(finalStage.name)} » attend votre ordre d’allumage. <strong>Attention : ce lancement 3D ne peut être déclenché qu’une seule fois par pays.</strong>
      </div>
    </div>
    <button type="button" class="btn-hud primary" id="btn-launch-rocket-3d" style="background:linear-gradient(135deg,#f59e0b,#ea580c);color:#0f172a;font-weight:800;border-color:#fde047">
      🔥 Lancer la Fusée 3D (Tir Unique)
    </button>
  </div>
</div>`;
} else if (finalDone && playerRocketLaunched) {
rocketBannerHtml = `
<div class="space-rocket-banner is-launched">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
    <div>
      <strong style="font-size:13.5px;color:#86efac">✅ FUSÉE 3D LANCÉE VERS L’ESPACE PROFOND</strong>
      <div style="font-size:12px;color:#cbd5e1;margin-top:2px">
        ${escapeHTML(getPlayerDisplayName())} a déjà effectué son tir unique final pour « ${escapeHTML(finalStage.name)} ». Le pas de tir est désormais commémoratif.
      </div>
    </div>
    <button type="button" class="btn-hud" disabled title="La fusée 3D ne peut être lancée qu’une seule fois par pays">
      🔒 Tir Unique Déjà Effectué
    </button>
  </div>
</div>`;
} else {
rocketBannerHtml = `
<div class="space-rocket-banner is-locked">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
    <div>
      <strong style="font-size:13px;color:#bae6fd">🚀 Décollage 3D de la Fusée Interstellaire (Tir Unique)</strong>
      <div style="font-size:11.5px;color:#94a3b8;margin-top:2px">
        Achevez l’étape ${finalStage.step} « ${escapeHTML(finalStage.name)} » pour débloquer le lancement unique en 3D de votre fusée vers l’espace.
      </div>
    </div>
    <span class="compat-badge">Étape ${done.length} / ${SPACE_MILESTONES_DEF.length}</span>
  </div>
</div>`;
}

// 4. Bonus chips strip
const bonusChipsHtml = bonuses.labels.length > 0
? bonuses.labels.map(lbl => `<span class="rnd-pill">${escapeHTML(lbl)}</span>`).join('')
: `<span class="rnd-pill" style="opacity:0.75">Astuce : recherchez le pilier R&amp;D « 🚀 Aérospatial » ou contrôlez un Port Spatial (GF/US/CN/RU/IN/KZ) pour réduire coût et durée.</span>`;

wrap.innerHTML = `
<div class="space-hero-bar">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
    <div>
      <strong style="font-size:14px;color:#f8fafc">🌌 Agence Spatiale Nationale — Suprématie Orbitale</strong>
      <div style="font-size:12px;color:#cbd5e1;margin-top:2px">
        Progression : <strong style="color:#64D2FF">${done.length} / ${SPACE_MILESTONES_DEF.length} missions</strong> · Constellations : <strong style="color:#86efac">${(sp.satellites || []).length} / ${SPACE_SATELLITES_DEF.length}</strong> · Budget dispo : <strong>${state.stats.bud} %</strong>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
      <button type="button" class="btn-hud ${sp.fundingMode === 'standard' ? 'primary' : ''}" id="btn-space-fund-std" title="Financement standard sans surcoût mensuel">
        Standard
      </button>
      <button type="button" class="btn-hud ${sp.fundingMode === 'priority' ? 'primary' : ''}" id="btn-space-fund-prio" title="-1,5 % Budget/mois durant une mission active, +1 mois bonus tous les 3 tours">
        ⚡ Priorité Nationale (-1,5 % Bud/m)
      </button>
      <button type="button" class="btn-hud" id="btn-space-goto-rnd" title="Ouvrir le pilier R&D Aérospatial & Propulsion">
        🔬 R&amp;D Aérospatial
      </button>
    </div>
  </div>
  <div class="rnd-summary-pills" style="margin-top:8px">${bonusChipsHtml}</div>
</div>
${wfBonusHtml}
${rocketBannerHtml}
${activeMissionHtml}

<div class="space-section-title">🚀 Étapes de la Course à l’Espace (${done.length} / ${SPACE_MILESTONES_DEF.length})</div>
<div class="space-stage-grid" id="space-stages-grid"></div>

<div class="space-section-title" style="margin-top:16px">🛰️ Constellations &amp; Programmes Orbitaux (${(sp.satellites || []).length} / ${SPACE_SATELLITES_DEF.length})</div>
<div class="space-sat-grid" id="space-sat-grid"></div>

<div class="space-rivals-box">
  <strong style="font-size:12.5px;color:#fde68a;display:block;margin-bottom:8px">🏆 Classement &amp; Suivi des Agences Spatiales Rivales</strong>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px" id="space-rivals-list"></div>
</div>
`;

const fundStdBtn = document.getElementById('btn-space-fund-std');
if (fundStdBtn) fundStdBtn.onclick = () => setSpaceFundingMode('standard');
const fundPrioBtn = document.getElementById('btn-space-fund-prio');
if (fundPrioBtn) fundPrioBtn.onclick = () => setSpaceFundingMode('priority');
const accelSpaceBtn = document.getElementById('btn-space-accel');
if (accelSpaceBtn) accelSpaceBtn.onclick = () => accelerateSpaceStage();
const launch3dBtn = document.getElementById('btn-launch-rocket-3d');
if (launch3dBtn) launch3dBtn.onclick = () => launchFinalSpaceRocket3D(state.playerId, false);
const gotoRndBtn = document.getElementById('btn-space-goto-rnd');
if (gotoRndBtn) gotoRndBtn.onclick = () => {
_rndFilterPillar = 'aerospace';
const rndTabBtn = document.getElementById('tab-btn-rnd');
if (rndTabBtn) rndTabBtn.click();
};

// Render 6 space milestones
const grid = document.getElementById('space-stages-grid');
SPACE_MILESTONES_DEF.forEach((stage, idx) => {
const isDone = done.includes(stage.id);
const isActive = sp.activeStage && sp.activeStage.id === stage.id;
const prevDone = idx === 0 || done.includes(SPACE_MILESTONES_DEF[idx - 1].id);
const effCost = getSpaceStageCost(stage);
const effMonths = typeof getSpaceStageMonths === 'function' ? getSpaceStageMonths(stage) : stage.months;
const wfId = sp.worldFirsts ? sp.worldFirsts[stage.id] : null;
const wfName = wfId ? (wfId === state.playerId ? getPlayerDisplayName() : (state.nations[wfId]?.name || COUNTRIES_MAP[wfId]?.name || wfId)) : null;
const card = document.createElement('div');
card.className = `space-card ${isDone ? 'done' : isActive ? 'active-prog' : ''} ${stage.isFinal ? 'is-final-stage' : ''}`;
const pct = isActive ? Math.round(((sp.activeStage.totalMonths - sp.activeStage.monthsLeft) / Math.max(1, sp.activeStage.totalMonths)) * 100) : (isDone ? 100 : 0);
const spaceDisabledReason = isDone
? 'Programme déjà opérationnel'
: isActive
? `Construction en cours (${sp.activeStage.monthsLeft} mois restants)`
: !prevDone
? `Complétez d’abord l’étape ${stage.step - 1}`
: sp.activeStage
? 'Une autre mission spatiale est déjà en cours'
: state.stats.bud < effCost
? `Budget insuffisant : ${effCost} % requis (actuel : ${state.stats.bud} %)`
: `Lancer le programme (${effCost} % Budget · ${effMonths} mois)`;
card.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
  <strong style="font-size:13.5px;color:#fff">${stage.icon} ${stage.step}. ${escapeHTML(stage.name)}</strong>
  <span class="compat-badge ${isDone ? 'compat-high' : isActive ? 'compat-mid' : ''}">${isDone ? 'Achevé ✓' : isActive ? `${sp.activeStage.monthsLeft}m` : `${effCost} % Bud`}</span>
</div>
${stage.isFinal ? `<div style="font-size:10.5px;font-weight:700;color:#fde047;letter-spacing:0.03em">⭐ DERNIÈRE MISSION SPATIALE · FUSÉE 3D UNIQUE</div>` : ''}
<p style="font-size:12px;color:#cbd5e1;margin:0">${escapeHTML(stage.desc)}</p>
<div style="font-size:11.5px;color:#6ee7b7">${escapeHTML(stage.fxText)}</div>
${wfName ? `<div style="font-size:11px;color:#fde68a">🏆 Première mondiale : <strong>${escapeHTML(wfName)}</strong></div>` : `<div style="font-size:11px;color:#64D2FF">🏆 Première mondiale encore disponible !</div>`}
${isActive ? `<div class="gauge-track" style="height:6px"><div class="gauge-fill" style="width:${pct}%;background:#FFD60A"></div></div>` : ''}
<button type="button" class="btn-hud ${(!isDone && !isActive && prevDone && !sp.activeStage && state.stats.bud >= effCost) ? 'primary' : ''}" style="width:100%;margin-top:auto" title="${escapeHTML(spaceDisabledReason)}" ${isDone || isActive || !prevDone || Boolean(sp.activeStage) || state.stats.bud < effCost ? 'disabled' : ''}>
  ${isDone ? '✓ Programme opérationnel' : isActive ? `En construction (${sp.activeStage.monthsLeft} mois restants)` : !prevDone ? `Étape ${stage.step - 1} requise` : sp.activeStage ? 'Autre mission en cours' : `🚀 Lancer (${effCost} % Bud · ${effMonths} mois)`}
</button>
`;
const btn = card.querySelector('button');
if (!isDone && !isActive && prevDone && !sp.activeStage && state.stats.bud >= effCost) {
btn.onclick = () => startSpaceStage(stage.id);
}
grid.appendChild(card);
});

// Render 4 deployable orbital constellations
const satGrid = document.getElementById('space-sat-grid');
if (satGrid) {
SPACE_SATELLITES_DEF.forEach(sat => {
const deployed = (sp.satellites || []).includes(sat.id);
const reqMet = done.includes(sat.reqStage);
const reqDef = SPACE_MILESTONES_DEF.find(s => s.id === sat.reqStage);
const effCost = Math.max(5, Math.round(sat.costBud * bonuses.costMult));
const canDeploy = !deployed && reqMet && state.stats.bud >= effCost;
const card = document.createElement('div');
card.className = `space-sat-card ${deployed ? 'is-deployed' : !reqMet ? 'is-locked' : ''}`;
card.innerHTML = `
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
  <strong style="font-size:12.5px;color:#f8fafc">${sat.icon} ${escapeHTML(sat.name)}</strong>
  <span class="rnd-tier-badge">${deployed ? 'En orbite ✓' : `${effCost} % Bud`}</span>
</div>
<div style="font-size:11.5px;color:#94a3b8;line-height:1.35">${escapeHTML(sat.desc)}</div>
<div style="font-size:11px;color:#6ee7b7;font-weight:600">${escapeHTML(sat.fxText)}</div>
<button type="button" class="btn-hud ${canDeploy ? 'primary' : ''}" style="width:100%;margin-top:auto" ${canDeploy ? '' : 'disabled'}>
  ${deployed ? '✅ Constellation opérationnelle' : !reqMet ? `🔒 Requiert : ${reqDef ? reqDef.name : sat.reqStage}` : state.stats.bud < effCost ? `Budget insuffisant (${effCost} % requis)` : `🛰️ Mettre en orbite (-${effCost} % Bud)`}
</button>
`;
const btn = card.querySelector('button');
if (canDeploy && btn) btn.onclick = () => deploySpaceSatellite(sat.id);
satGrid.appendChild(card);
});
}

// Render Rival Space Agencies (plus Player Agency) with progress bars
const rivalsEl = document.getElementById('space-rivals-list');
if (rivalsEl && sp.rivals) {
const playerNat = state.nations[state.playerId];
const pCompleted = Array.isArray(sp.completedStages) ? sp.completedStages : [];
const pStageIdx = Math.min(SPACE_MILESTONES_DEF.length - 1, pCompleted.length);
const pCurDef = SPACE_MILESTONES_DEF[pStageIdx];
const pActivePct = (sp.activeStage && pCurDef && sp.activeStage.id === pCurDef.id && sp.activeStage.totalMonths > 0)
  ? Math.max(0, Math.min(99, Math.round(((sp.activeStage.totalMonths - sp.activeStage.monthsLeft) / sp.activeStage.totalMonths) * 100)))
  : 0;
const rivalRows = Object.entries(sp.rivals)
.map(([rid, rv]) => ({ rid, rv, rn: state.nations[rid], isPlayer: false }))
.filter(item => item.rn && !isNationConquered(item.rn));
if (playerNat) {
  rivalRows.push({
    rid: state.playerId,
    rn: playerNat,
    isPlayer: true,
    rv: { stageIdx: pStageIdx, progress: pActivePct, completed: pCompleted }
  });
}
rivalRows.sort((a, b) => (b.rv.completed.length * 100 + b.rv.progress) - (a.rv.completed.length * 100 + a.rv.progress));

rivalsEl.innerHTML = rivalRows.map(({ rid, rv, rn, isPlayer }) => {
const curStage = SPACE_MILESTONES_DEF[rv.stageIdx];
const finishedAll = rv.completed.length >= SPACE_MILESTONES_DEF.length;
const totalPct = Math.min(100, Math.round(((rv.completed.length + (finishedAll ? 0 : rv.progress / 100)) / SPACE_MILESTONES_DEF.length) * 100));
const launched = Boolean(sp.rocketLaunchedBy && sp.rocketLaunchedBy[rid]);
const isWinner = sp.worldFirstFinalWinner === rid;
return `
<div class="space-rival-card ${isWinner ? 'is-winner' : ''} ${isPlayer ? 'is-player' : ''}" ${isPlayer ? 'style="border-color:rgba(56,189,248,0.55);background:rgba(14,165,233,0.12)"' : ''}>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
    <span style="font-size:12px;font-weight:700;color:${isPlayer ? '#38bdf8' : '#fff'}">${isPlayer ? '★ ' : ''}${escapeHTML(isPlayer ? getPlayerDisplayName() : rn.name)}</span>
    <span style="font-size:10.5px;font-weight:700;color:${finishedAll ? '#fde047' : isPlayer ? '#34d399' : '#64D2FF'}">${rv.completed.length}/${SPACE_MILESTONES_DEF.length}</span>
  </div>
  <div class="gauge-track" style="height:5px;margin:5px 0"><div class="gauge-fill" style="width:${totalPct}%;background:${isWinner ? '#f59e0b' : isPlayer ? '#10b981' : '#38bdf8'}"></div></div>
  <div style="font-size:11px;color:#94a3b8">
    ${isWinner ? '🏆 1er Mondial Finale · 🚀 Fusée lancée' : finishedAll ? (launched ? '🚀 Fusée 3D lancée' : '🌌 Arche achevée') : `${curStage ? `${curStage.icon} ${curStage.name} (${Math.min(99, rv.progress)} %)` : ''}`}
  </div>
</div>
`;
}).join('') || `<div style="font-size:12px;color:var(--text-muted)">Course spatiale ouverte (Monde Fragmenté).</div>`;
}
}
function renderNationRnd() {
  if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
    __BRIDGE__.notifyStateUpdated();
  }
}
function renderNationFormables() {
const wrap = document.getElementById('nation-tab-formables');
if (!wrap) return;
const pDef = getCountryDef(state.playerId);
const eligibleList = [];
const historicalOtherList = [];
FORMABLE_NATIONS_DEF.forEach(f => {
const ev = evaluateFormable(f);
if (ev.isEligible || ev.alreadyFormed) eligibleList.push({ f, ev });
else historicalOtherList.push({ f, ev });
});
eligibleList.sort((a, b) => {
const sa = (a.ev.alreadyFormed ? 4 : 0) + (a.ev.canForm ? 3 : 0) + (a.f.eligible ? 1 : 0);
const sb = (b.ev.alreadyFormed ? 4 : 0) + (b.ev.canForm ? 3 : 0) + (b.f.eligible ? 1 : 0);
return sb - sa;
});
const histCount = eligibleList.filter(x => Array.isArray(x.f.eligible)).length;
const fedEval = evaluatePancontinentalEligibility();
const canExpandFed = Boolean(state.federation && fedEval.controlled.length > state.federation.members.length && fedEval.eligible);
const canProclaimOrExpandFed = !state.federation ? fedEval.eligible : canExpandFed;
let fedHtml = '';
if (fedEval.controlled.length >= 2 || state.federation) {
const suggested = getFederationNameForBloc(fedEval.controlled);
const fedTip = canProclaimOrExpandFed
? 'Proclamer l’Union Pancontinentale (-25 % Budget, +12 Tension mondiale)'
: `Conditions manquantes : ${fedEval.missingReasons.join(' · ')}`;
fedHtml = `
<div class="fed-box">
<div class="fed-box-head">
<div>
<strong style="font-size:13.5px;color:#fde68a">👑 ${escapeHTML(state.federation ? state.federation.name : 'Projet d’Union Pancontinentale')}</strong>
<div style="font-size:12px;color:#cbd5e1;margin-top:2px">
                    ${state.federation
? `Super-État actif (${state.federation.members.length} territoires unifiés sans révolte) — +6 % Pop, +5 % PIB, +8 % Rayonnement.`
: `Accomplissez l’ensemble des critères géopolitiques majeurs ci-dessous pour proclamer l’${escapeHTML(suggested)} (les micro-États & dépendances comptent pour 0,25 pt).`}
</div>
</div>
<button type="button" class="btn-hud primary" id="btn-proclaim-fed" ${canProclaimOrExpandFed ? '' : 'disabled'} title="${escapeHTML(fedTip)}">
                  ${state.federation ? '👑 Étendre l’Union (-25 % Bud)' : `👑 Proclamer l’${escapeHTML(suggested)}`}
</button>
</div>
<div class="fed-checklist">
                ${fedEval.checks.map(ch => `
<div class="fed-check-chip ${ch.ok ? 'ok' : 'pending'}">
<span aria-hidden="true">${ch.ok ? '✅' : '⏳'}</span>
<span><strong>${escapeHTML(ch.label)}</strong>${ch.detail ? ` <span style="opacity:0.78">${escapeHTML(ch.detail)}</span>` : ''}</span>
</div>
                `).join('')}
</div>
</div>
          `;
}
wrap.innerHTML = `
          ${fedHtml}
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
<div style="font-size:13px;color:#cbd5e1;line-height:1.45">
              ${state.formedNation
? `Nation proclamée : <strong style="color:#FDE047">👑 ${escapeHTML(state.formedNation.name)}</strong> · <span>${escapeHTML(state.formedNation.bonusDesc)}</span>`
: `Seules les nations formables ayant un <strong>lien historique direct avec ${escapeHTML(pDef ? pDef.name : 'votre État')}</strong> (${histCount} historique${histCount > 1 ? 's' : ''} + Hégémonie planétaire) sont accessibles.`}
</div>
<span class="compat-badge ${getReadyFormables().length > 0 ? 'compat-high' : 'compat-mid'}">
              ${getReadyFormables().length > 0 ? `✨ ${getReadyFormables().length} prête(s) à proclamer` : `Territoires contrôlés : ${getControlledTerritories(state.playerId).length}`}
</span>
</div>
<div class="formables-grid" id="formables-cards-grid"></div>
          ${historicalOtherList.length > 0 ? `
<details style="margin-top:16px;padding:10px 14px;border-radius:14px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.10)">
<summary style="cursor:pointer;font-size:12.5px;color:#94a3b8;font-weight:600;user-select:none">
                📜 Consulter les ${historicalOtherList.length} autres nations formables historiques (exclusivement réservées à leurs États fondateurs)
</summary>
<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;margin-top:10px">
                ${historicalOtherList.map(({ f }) => {
const founderNames = (f.eligible || []).map(cid => getCountryDef(cid)?.name || cid).join(', ');
return `<div style="padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);font-size:11.5px">
<div style="font-weight:700;color:#e2e8f0">🔒 ${f.name}</div>
<div style="color:#94a3b8;margin-top:2px">${f.histFounders || ('Fondateurs : ' + founderNames)}</div>
</div>`;
}).join('')}
</div>
</details>
          ` : ''}
        `;
const grid = document.getElementById('formables-cards-grid');
eligibleList.forEach(({ f, ev }) => {
const el = document.createElement('div');
el.className = `formable-card ${ev.alreadyFormed ? 'formed' : ev.canForm ? 'ready' : ''}`;
const chips = [];
if (f.histFounders) {
chips.push(`<span class="formable-req-chip ok">🏛️ ${f.histFounders}</span>`);
}
(f.reqAll || []).forEach(cid => {
const ok = ev.controlled.has(cid);
const cName = getCountryDef(cid)?.name || cid;
chips.push(`<span class="formable-req-chip ${ok ? 'ok' : ''}">${ok ? '✅' : '⬜'} ${cName}</span>`);
});
if (f.reqAnyCount > 0 && f.reqAny && f.reqAny.length > 0) {
const okAny = ev.ownedAny.length >= f.reqAnyCount;
const listNames = f.reqAny.map(cid => `${ev.controlled.has(cid) ? '✓' : ''}${getCountryDef(cid)?.name || cid}`).join(', ');
chips.push(`<span class="formable-req-chip ${okAny ? 'ok' : ''}">${okAny ? '✅' : '⬜'} +${ev.ownedAny.length}/${f.reqAnyCount} parmi : ${listNames}</span>`);
}
if (f.reqMinOwned) {
chips.push(`<span class="formable-req-chip ${ev.meetsMinOwned ? 'ok' : ''}">${ev.meetsMinOwned ? '✅' : '⬜'} Territoires : ${ev.ownedTotal} / ${f.reqMinOwned}</span>`);
}
if (f.reqMinConts) {
chips.push(`<span class="formable-req-chip ${ev.meetsMinConts ? 'ok' : ''}">${ev.meetsMinConts ? '✅' : '⬜'} Continents actifs : ${ev.activeConts} / ${f.reqMinConts}</span>`);
}
el.innerHTML = `
<div class="formable-head">
<canvas class="formable-flag-mini" data-form-flag="${f.id}" width="92" height="60"></canvas>
<div>
<h3>${f.name}</h3>
<div style="font-size:11px;color:#FDE047;margin-top:2px">👑 ${f.title} · ${f.capital}</div>
</div>
</div>
<p>${f.desc}</p>
<div class="formable-reqs">${chips.join('')}</div>
<div style="font-size:11.5px;color:#6ee7b7;margin-top:auto">✨ ${f.bonusDesc}</div>
<button type="button" class="btn-hud ${ev.canForm ? 'btn-royal' : ''}" style="width:100%;margin-top:4px" ${ev.canForm ? '' : 'disabled'}>
              ${ev.alreadyFormed ? '👑 Nation Actuellement Proclamée' : ev.canForm ? `👑 Proclamer ${f.name}` : 'Conditions territoriales incomplètes'}
</button>
          `;
const btn = el.querySelector('button');
if (ev.canForm) {
btn.onclick = () => proclaimFormableNation(f.id);
}
grid.appendChild(el);
});
const fedBtn = document.getElementById('btn-proclaim-fed');
if (fedBtn) fedBtn.onclick = proclaimFederation;
wrap.querySelectorAll('canvas[data-form-flag]').forEach(cv => {
const ctx = cv.getContext('2d');
paintFlagToCanvas(cv, cv.dataset.formFlag);
});
}
function openNationModal(initialTab = 'ranking') {
SFX.click();
refreshDynamicNationTiers(false);
openModal('modal-nation');
setActiveNationTab(initialTab);
}
function renderNationLeaderboard() {
const ranking = getSortedRanking();
const wrap = document.getElementById('nation-tab-ranking');
if (!wrap) return;
const hasSatellites = state.completedProjects.includes('satellites');
const playerAlliesCount = Object.values(state.nations).filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
const playerRankIdx = ranking.findIndex(r => r.id === state.playerId);
const playerRankEntry = playerRankIdx >= 0 ? ranking[playerRankIdx] : null;
if (!state._rankFilter) state._rankFilter = { q: '', cont: 'ALL', status: 'ALL', sort: 'power', limit: 35 };
if (!state._rankFilter.sort) state._rankFilter.sort = 'power';
if (!state._rankFilter.limit) state._rankFilter.limit = 35;
const rf = state._rankFilter;
const getNationTradeCount = id => {
const n = state.nations[id];
if (!n || isNationConquered(n)) return 0;
if (id === state.playerId) {
let c = 0;
for (const k in state.nations) {
const o = state.nations[k];
if (o && o.tradeWithPlayer && !isNationConquered(o)) c++;
}
return c;
}
let c = n.tradeWithPlayer ? 1 : 0;
if (Array.isArray(n.aiTradePacts)) {
for (let i = 0; i < n.aiTradePacts.length; i++) {
const o = state.nations[n.aiTradePacts[i]];
if (o && !isNationConquered(o)) c++;
}
}
return c;
};
const getRankDeltaMeta = (id, curRank) => {
const prev = state.prevRankMap && state.prevRankMap[id];
if (!prev || prev === curRank) return { cls: 'flat', txt: '•' };
const diff = prev - curRank;
return diff > 0
? { cls: 'up', txt: `▲ +${diff}` }
: { cls: 'down', txt: `▼ ${diff}` };
};
let gapHtml = '';
if (playerRankEntry) {
if (playerRankIdx === 0) {
const runnerUp = ranking[1];
const lead = runnerUp ? Math.max(0, playerRankEntry.score - runnerUp.score) : 0;
gapHtml = `<span class="lb-gap-pill leader tabular">👑 N°1 Mondial (+${lead} pts)</span>`;
} else {
const above = ranking[playerRankIdx - 1];
const gap = Math.max(1, above.score - playerRankEntry.score);
gapHtml = `<span class="lb-gap-pill tabular">⬆️ -${gap} pts de #${playerRankIdx} (${escapeHTML(above.name)})</span>`;
}
}
const playerDelta = playerRankEntry ? getRankDeltaMeta(state.playerId, playerRankIdx + 1) : { cls: 'flat', txt: '•' };
const playerTradeCount = getNationTradeCount(state.playerId);
const pBd = playerRankEntry ? playerRankEntry.breakdown : null;
const totalWorldWarheads = ranking.reduce((acc, r) => acc + ((r.breakdown && r.breakdown.warheadsReal) || 0), 0);
wrap.innerHTML = `
<div class="lb-shell">
            ${playerRankEntry ? `
<div class="lb-player-card">
<div class="lb-player-left">
<div class="lb-player-rank-badge tabular">
<strong>#${playerRankIdx + 1}</strong>
<small>/ ${ranking.length} <span class="lb-delta ${playerDelta.cls}">${playerDelta.txt}</span></small>
</div>
<canvas class="lb-flag" id="lb-player-flag" width="44" height="30"></canvas>
<div style="min-width:0;flex:1">
<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<strong style="font-size:14px;color:#FFFFFF">${escapeHTML(playerRankEntry.name)}</strong>
<span class="tier-badge ${getPlayerTierMeta().id}">${escapeHTML(getPlayerTierMeta().label)}</span>
                      ${pBd && pBd.isNuclear ? `<span class="lb-status-chip" style="border-color:rgba(255,159,10,0.55);color:#FDE047" title="Arsenal nucléaire estimé (réf. SIPRI/FAS) : ${pBd.warheadsReal.toLocaleString('fr-FR')} ogives · +${pBd.nukePts} pts au classement">☢️ ${pBd.warheadsReal.toLocaleString('fr-FR')} og. (+${pBd.nukePts})</span>` : ''}
</div>
<div class="tabular" style="font-size:11.5px;color:#CBD5E1;margin-top:2px">
                      Puissance <strong style="color:#64D2FF">${playerRankEntry.score}</strong>
                      ${pBd ? `<span style="color:var(--text-muted)"> (Éco ${pBd.ecoPts} · Mil ${pBd.milPts}${pBd.nukePts > 0 ? ` · ☢️ ${pBd.nukePts}` : ''} · Terr ${pBd.terrPts} · Diplo ${pBd.diploPts})</span>` : ''}
</div>
<div class="tabular" style="font-size:11px;color:var(--text-muted);margin-top:1px">
                      🗺️ ${formatAreaKm2(playerRankEntry.areaKm2)} · 🤝 ${playerAlliesCount} allié${playerAlliesCount > 1 ? 's' : ''} · 🚢 ${playerTradeCount} route${playerTradeCount > 1 ? 's' : ''}
</div>
</div>
</div>
<div class="lb-player-right">
                  ${gapHtml}
<button type="button" class="btn-hud" id="btn-lb-jump-player" style="padding:6px 12px;font-size:11.5px">📍 Mon rang</button>
</div>
</div>
            ` : ''}

<div class="lb-formula-note">
<span>⚖️ <strong>Indice de Puissance Mondial :</strong> Économie & Commerce + Armée conv. + Puissance Nucléaire ☢️ (ogives SIPRI/FAS) + Territoire + Diplomatie</span>
<span class="tabular">${totalWorldWarheads > 0 ? `☢️ ${totalWorldWarheads.toLocaleString('fr-FR')} ogives · ` : ''}🌍 ${ranking.length} nations</span>
</div>

<div id="lb-podium-host"></div>

<div class="lb-controls">
<div class="lb-sort-pills" id="lb-sort-pills" role="tablist" aria-label="Critère de classement">
<button type="button" class="lb-sort-pill ${rf.sort === 'power' ? 'active' : ''}" data-lb-sort="power">🏆 Puissance</button>
<button type="button" class="lb-sort-pill ${rf.sort === 'nuke' ? 'active' : ''}" data-lb-sort="nuke">☢️ Nucléaire</button>
<button type="button" class="lb-sort-pill ${rf.sort === 'eco' ? 'active' : ''}" data-lb-sort="eco">📈 Économie</button>
<button type="button" class="lb-sort-pill ${rf.sort === 'arm' ? 'active' : ''}" data-lb-sort="arm">⚔️ Armée</button>
<button type="button" class="lb-sort-pill ${rf.sort === 'area' ? 'active' : ''}" data-lb-sort="area">🗺️ Superficie</button>
<button type="button" class="lb-sort-pill ${rf.sort === 'trade' ? 'active' : ''}" data-lb-sort="trade">🚢 Commerce</button>
</div>
<div class="lb-controls-row">
<input type="search" id="rank-search-input" class="rank-search-input" placeholder="🔍 Rechercher un État, territoire ou capitale…" value="${escapeHTML(rf.q || '')}" autocomplete="off" />
<select id="rank-cont-filter" class="rank-select" aria-label="Filtrer par continent">
<option value="ALL" ${rf.cont === 'ALL' ? 'selected' : ''}>🌍 Tous continents (${ranking.length})</option>
<option value="EU" ${rf.cont === 'EU' ? 'selected' : ''}>🇪🇺 Europe</option>
<option value="NA" ${rf.cont === 'NA' ? 'selected' : ''}>🌎 Amérique du Nord</option>
<option value="SA" ${rf.cont === 'SA' ? 'selected' : ''}>🌎 Amérique du Sud</option>
<option value="AF" ${rf.cont === 'AF' ? 'selected' : ''}>🌍 Afrique</option>
<option value="ME" ${rf.cont === 'ME' ? 'selected' : ''}>🕌 Moyen-Orient</option>
<option value="AS" ${rf.cont === 'AS' ? 'selected' : ''}>🌏 Asie</option>
<option value="OC" ${rf.cont === 'OC' ? 'selected' : ''}>🌊 Océanie</option>
</select>
<select id="rank-status-filter" class="rank-select" aria-label="Filtrer par statut">
<option value="ALL" ${rf.status === 'ALL' ? 'selected' : ''}>Tous statuts</option>
<option value="major" ${rf.status === 'major' ? 'selected' : ''}>⭐ Superpuissances & Grandes</option>
<option value="nuclear" ${rf.status === 'nuclear' ? 'selected' : ''}>☢️ Puissances nucléaires</option>
<option value="allies" ${rf.status === 'allies' ? 'selected' : ''}>🤝 Alliés & Vassaux</option>
<option value="trade" ${rf.status === 'trade' ? 'selected' : ''}>🚢 Partenaires commerciaux</option>
<option value="war" ${rf.status === 'war' ? 'selected' : ''}>⚔️ En guerre</option>
</select>
</div>
</div>

<div id="rank-table-host"></div>
</div>
        `;
const pFlagCv = document.getElementById('lb-player-flag');
if (pFlagCv && state.playerId) {
paintFlagToCanvas(pFlagCv, state.playerId, state.regime);
}
let rankFlagBatchToken = 0;
const paintRankTable = (scrollToPlayer = false) => {
rankFlagBatchToken++;
const myToken = rankFlagBatchToken;
const qNorm = (rf.q || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const enriched = ranking.map(r => {
const isP = r.id === state.playerId;
const n = r.nation;
return {
...r,
ecoVal: isP ? Math.round(state.stats.pib) : Math.round(n ? n.economy : 0),
armVal: isP ? Math.round(state.stats.arm) : Math.round(n ? n.army : 0),
tradeCount: getNationTradeCount(r.id)
};
});
if (rf.sort === 'area') enriched.sort((a, b) => (b.areaKm2 || 0) - (a.areaKm2 || 0) || b.score - a.score);
else if (rf.sort === 'nuke') enriched.sort((a, b) => ((b.breakdown.warheadsReal || 0) - (a.breakdown.warheadsReal || 0)) || ((b.breakdown.nukePts || 0) - (a.breakdown.nukePts || 0)) || b.score - a.score);
else if (rf.sort === 'eco') enriched.sort((a, b) => (b.breakdown.ecoPts - a.breakdown.ecoPts) || b.ecoVal - a.ecoVal);
else if (rf.sort === 'arm') enriched.sort((a, b) => (b.breakdown.milPts - a.breakdown.milPts) || b.armVal - a.armVal);
else if (rf.sort === 'trade') enriched.sort((a, b) => b.tradeCount - a.tradeCount || b.score - a.score);
const topScoreRef = Math.max(1, enriched[0] ? (
rf.sort === 'area' ? (enriched[0].areaKm2 || 1)
: rf.sort === 'nuke' ? Math.max(1, enriched[0].breakdown.warheadsReal || 1)
: rf.sort === 'eco' ? Math.max(1, enriched[0].breakdown.ecoPts)
: rf.sort === 'arm' ? Math.max(1, enriched[0].breakdown.milPts)
: rf.sort === 'trade' ? Math.max(1, enriched[0].tradeCount)
: enriched[0].score
) : 1);
const filtered = [];
for (let idx = 0; idx < enriched.length; idx++) {
const r = enriched[idx];
const n = r.nation;
const def = COUNTRIES_MAP[r.id];
if (rf.cont !== 'ALL') {
const cCode = def ? def.continent : '';
if (cCode !== rf.cont) continue;
}
if (rf.status === 'major') {
const tId = (computeDynamicNationTier(r.id)).id;
if (tId !== 'superpuissance' && tId !== 'grande') continue;
} else if (rf.status === 'nuclear') {
if (!r.breakdown || !r.breakdown.isNuclear) continue;
} else if (rf.status === 'allies') {
if (!(n.allyWithPlayer || n.vassalOf === state.playerId || r.id === state.playerId)) continue;
} else if (rf.status === 'trade') {
if (!(n.tradeWithPlayer || r.id === state.playerId)) continue;
} else if (rf.status === 'war') {
if (!isAtWarWithPlayer(r.id)) continue;
}
if (qNorm) {
const hay = `${r.name} ${def ? def.capital : ''} ${r.id}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
if (!hay.includes(qNorm)) continue;
}
filtered.push({ r, rankNum: idx + 1 });
}
const podHost = document.getElementById('lb-podium-host');
if (podHost) {
if (!qNorm && filtered.length >= 3) {
const medals = [
{ cls: 'gold', ico: '🥇 #1' },
{ cls: 'silver', ico: '🥈 #2' },
{ cls: 'bronze', ico: '🥉 #3' }
];
const metricLabel = item => {
if (rf.sort === 'area') return formatAreaKm2(item.areaKm2);
if (rf.sort === 'nuke') return (item.breakdown.warheadsReal || 0) > 0 ? `☢️ ${item.breakdown.warheadsReal.toLocaleString('fr-FR')} og.` : '0 og.';
if (rf.sort === 'eco') return `Éco ${item.breakdown.ecoPts}`;
if (rf.sort === 'arm') return `Mil ${item.breakdown.milPts}`;
if (rf.sort === 'trade') return `🚢 ${item.tradeCount} route${item.tradeCount > 1 ? 's' : ''}`;
return `${item.score} pts`;
};
podHost.innerHTML = `
<div class="lb-podium">
                  ${filtered.slice(0, 3).map(({ r }, pi) => {
const m = medals[pi];
const isP = r.id === state.playerId;
const tMeta = computeDynamicNationTier(r.id);
const nWh = r.breakdown.warheadsReal || 0;
const nPts = r.breakdown.nukePts || 0;
return `
<button type="button" class="lb-pod-card ${m.cls} ${isP ? 'is-player' : ''}" data-jump-id="${r.id}" title="Centrer la carte sur ${escapeHTML(r.name)} · Éco ${r.breakdown.ecoPts} / Mil ${r.breakdown.milPts}${nPts > 0 ? ` / ☢️ ${nPts} (${nWh.toLocaleString('fr-FR')} og.)` : ''} / Terr ${r.breakdown.terrPts}">
<div class="lb-pod-top">
<span class="lb-pod-medal">${m.ico}${r.breakdown.isNuclear ? ' ☢️' : ''}</span>
<span class="lb-pod-score tabular">${metricLabel(r)}</span>
</div>
<div class="lb-pod-nation">
<canvas class="lb-flag rank-flag" data-fid="${r.id}" width="44" height="30"></canvas>
<div style="min-width:0;flex:1">
<div class="lb-pod-name">${escapeHTML(r.name)}</div>
<div style="font-size:10.5px;color:var(--text-muted)">${escapeHTML(IDEOLOGY_INFO[r.nation.ideology]?.short || '')} · ${escapeHTML(tMeta.short)}</div>
</div>
</div>
<div class="lb-pod-meta tabular">
<span>${rf.sort === 'nuke' ? `Dissuasion +${nPts} pts` : `Éco ${r.breakdown.ecoPts} · Mil ${r.breakdown.milPts}${nPts > 0 ? ` · ☢️ ${nPts}` : ''}`}</span>
<span>${nWh > 0 && rf.sort !== 'nuke' ? `☢️ ${nWh.toLocaleString('fr-FR')}` : `🚢 ${r.tradeCount}`}</span>
</div>
</button>
                    `;
}).join('')}
</div>
              `;
podHost.querySelectorAll('[data-jump-id]').forEach(el => {
el.onclick = () => {
SFX.click();
closeModal('modal-nation');
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(el.dataset.jumpId, true);
};
});
} else {
podHost.innerHTML = '';
}
}
if (scrollToPlayer) {
const pPos = filtered.findIndex(item => item.r.id === state.playerId);
if (pPos >= 0 && pPos + 5 > rf.limit) {
rf.limit = Math.min(filtered.length, Math.ceil((pPos + 10) / 50) * 50);
}
}
const visibleSlice = filtered.slice(0, rf.limit);
const metricHeadLbl = rf.sort === 'area' ? 'Superficie' : rf.sort === 'nuke' ? 'Ogives ☢️' : rf.sort === 'eco' ? 'Indice Éco' : rf.sort === 'arm' ? 'Indice Mil' : rf.sort === 'trade' ? 'Commerce' : 'Puissance';
const rowsHtml = visibleSlice.map(({ r, rankNum }) => {
const n = r.nation;
const isP = r.id === state.playerId;
const tMeta = computeDynamicNationTier(r.id);
const delta = rf.sort === 'power' ? getRankDeltaMeta(r.id, rankNum) : { cls: 'flat', txt: '' };
const bloc = typeof getNationBloc === 'function' ? getNationBloc(r.id) : null;
const bd = r.breakdown;
const nWh = bd.warheadsReal || 0;
const nPts = bd.nukePts || 0;
const badges = [];
if (isP) {
badges.push(`<span class="lb-status-chip player">${escapeHTML(state.federation ? state.federation.name : 'Votre Nation')}</span>`);
} else if (isAtWarWithPlayer(r.id)) {
badges.push(`<span class="lb-status-chip war">⚔️ En Guerre</span>`);
} else if (n.vassalOf) {
badges.push(`<span class="lb-status-chip vassal">👑 Vassal (${escapeHTML(state.nations[n.vassalOf]?.name || n.vassalOf)})</span>`);
} else if (n.allyWithPlayer) {
badges.push(`<span class="lb-status-chip ally">🤝 Allié</span>`);
}
if (!isP && n.tradeWithPlayer) {
badges.push(`<span class="lb-status-chip trade">🚢 Commerce</span>`);
}
if (bloc) {
badges.push(`<span class="lb-status-chip" style="border-color:${bloc.color}66;color:${bloc.color}">🛡️ ${escapeHTML(bloc.shortName || bloc.name)}</span>`);
}
const showExact = isP || hasSatellites;
const ecoDisp = showExact ? `${r.ecoVal}%` : `~${Math.round(r.ecoVal / 5) * 5}%`;
const armDisp = showExact ? `${r.armVal}%` : `~${Math.round(r.armVal / 5) * 5}%`;
const alliesNum = isP
? playerAlliesCount
: (n.aiAllies ? n.aiAllies.filter(aid => state.nations[aid] && !isNationConquered(state.nations[aid])).length : 0);
const curMetricVal = rf.sort === 'area' ? (r.areaKm2 || 0)
: rf.sort === 'nuke' ? nWh
: rf.sort === 'eco' ? bd.ecoPts
: rf.sort === 'arm' ? bd.milPts
: rf.sort === 'trade' ? r.tradeCount
: r.score;
const pctWidth = curMetricVal <= 0 ? 0 : Math.max(4, Math.min(100, Math.round((curMetricVal / topScoreRef) * 100)));
const mainScoreTxt = rf.sort === 'area' ? formatAreaKm2(r.areaKm2)
: rf.sort === 'nuke' ? (nWh > 0 ? `☢️ ${nWh.toLocaleString('fr-FR')}` : '—')
: rf.sort === 'eco' ? `${bd.ecoPts} pts`
: rf.sort === 'arm' ? `${bd.milPts} pts`
: rf.sort === 'trade' ? `🚢 ${r.tradeCount}`
: `${r.score}`;
const subBreakdownTxt = rf.sort === 'nuke'
? (nPts > 0 ? `Dissuasion +${nPts} pts · Mil ${bd.milPts}` : `Non nucléaire · Mil ${bd.milPts}`)
: `Éco ${bd.ecoPts} · Mil ${bd.milPts}${nPts > 0 ? ` · ☢️ ${nPts}` : ''}`;
const tipDetail = `Cliquer pour centrer sur ${r.name} · Puissance ${r.score} (Éco ${bd.ecoPts} | Mil ${bd.milPts}${nPts > 0 ? ` | ☢️ ${nPts} (${nWh.toLocaleString('fr-FR')} ogives)` : ''} | Terr ${bd.terrPts} | Diplo ${bd.diploPts})`;
const rkCls = rankNum === 1 ? 'r1' : rankNum === 2 ? 'r2' : rankNum === 3 ? 'r3' : '';
return `
<div class="lb-row ${isP ? 'is-player' : ''} ${rankNum <= 3 ? 'is-top3' : ''}" data-jump-id="${r.id}" ${isP ? 'id="lb-row-player"' : ''} title="${escapeHTML(tipDetail)}">
<div class="lb-rank-cell tabular">
<span class="lb-rank-num ${rkCls}">#${rankNum}</span>
                  ${delta.txt ? `<span class="lb-delta ${delta.cls}">${delta.txt}</span>` : ''}
</div>
<div class="lb-nation-cell">
<canvas class="lb-flag rank-flag" data-fid="${r.id}" width="44" height="30"></canvas>
<div class="lb-nation-info">
<div class="lb-nation-title">
<span>${escapeHTML(r.name)}</span>
<span class="tier-badge ${tMeta.id}" style="font-size:9.5px;padding:1px 6px" title="${escapeHTML(tMeta.label)}">${escapeHTML(tMeta.short)}</span>
                      ${bd.isNuclear ? `<span title="Arsenal nucléaire estimé : ${nWh.toLocaleString('fr-FR')} ogives (+${nPts} pts au classement mondial)" style="font-size:10.5px;color:#FDE047;font-weight:700">☢️ ${nWh.toLocaleString('fr-FR')}</span>` : ''}
                      ${r.owned > 1 ? `<span style="font-size:10.5px;color:#FDE047">· ${Math.round(r.owned)} terr.</span>` : ''}
</div>
<div class="lb-nation-sub">
<span>${escapeHTML(IDEOLOGY_INFO[n.ideology]?.short || '')}</span>
                      ${badges.join('')}
</div>
</div>
</div>
<div class="lb-bars-cell">
<div class="lb-mini-bar-row">
<span class="lbl" title="Santé Économique (PIB)">📈</span>
<div class="lb-mini-track"><div class="lb-mini-fill eco" style="width:${Math.max(4, Math.min(100, r.ecoVal))}%"></div></div>
<span class="lb-mini-val tabular">${ecoDisp}</span>
</div>
<div class="lb-mini-bar-row">
<span class="lbl" title="Capacité Militaire">⚔️</span>
<div class="lb-mini-track"><div class="lb-mini-fill arm" style="width:${Math.max(4, Math.min(100, r.armVal))}%"></div></div>
<span class="lb-mini-val tabular">${armDisp}</span>
</div>
</div>
<div class="lb-geo-cell tabular">
<span class="lb-geo-area">${formatAreaKm2(r.areaKm2)}</span>
<span class="lb-geo-links">🤝 ${alliesNum} · 🚢 ${r.tradeCount}</span>
</div>
<div class="lb-score-cell tabular">
<span class="lb-score-main">${mainScoreTxt}</span>
<div class="lb-power-track"><div class="lb-power-fill" style="width:${pctWidth}%"></div></div>
<span class="lb-score-sub">${subBreakdownTxt}</span>
</div>
</div>
            `;
}).join('');
const host = document.getElementById('rank-table-host');
if (!host) return;
const remaining = filtered.length - visibleSlice.length;
host.innerHTML = filtered.length === 0
? `<div style="padding:24px;text-align:center;font-size:12.5px;color:var(--text-muted);background:rgba(255,255,255,0.03);border-radius:14px">Aucune nation ne correspond à ce filtre.</div>`
: `
<div class="lb-head-row">
<span>Rang</span>
<span>Nation & Statut (${filtered.length})</span>
<span>Santé Éco / Arm</span>
<span>Superficie & Liens</span>
<span style="text-align:right">${metricHeadLbl}</span>
</div>
<div class="lb-list">${rowsHtml}</div>
              ${remaining > 0 ? `
<div class="lb-more-bar">
<span class="tabular">Affichage ${visibleSlice.length} / ${filtered.length} nations actives</span>
<div style="display:flex;gap:8px;flex-wrap:wrap">
<button type="button" class="btn-hud" id="btn-lb-more-35">Afficher +35</button>
<button type="button" class="btn-hud" id="btn-lb-more-all">Tout afficher (${filtered.length})</button>
</div>
</div>
              ` : `
<div class="lb-more-bar">
<span class="tabular">Toutes les ${filtered.length} nations filtrées sont affichées</span>
</div>
              `}
            `;
host.querySelectorAll('.lb-row[data-jump-id]').forEach(row => {
row.onclick = () => {
SFX.click();
const tid = row.dataset.jumpId;
closeModal('modal-nation');
if (typeof focusMapOnCountry === 'function') focusMapOnCountry(tid, true);
};
});
const btnMore35 = document.getElementById('btn-lb-more-35');
if (btnMore35) btnMore35.onclick = () => { SFX.click(); rf.limit += 35; paintRankTable(); };
const btnMoreAll = document.getElementById('btn-lb-more-all');
if (btnMoreAll) btnMoreAll.onclick = () => { SFX.click(); rf.limit = filtered.length; paintRankTable(); };
if (scrollToPlayer) {
const pRow = document.getElementById('lb-row-player');
if (pRow && typeof pRow.scrollIntoView === 'function') {
try { pRow.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
}
}
const canvases = Array.from(wrap.querySelectorAll('.rank-flag'));
let cursor = 0;
const paintChunk = () => {
if (myToken !== rankFlagBatchToken) return;
const end = Math.min(cursor + 28, canvases.length);
for (let i = cursor; i < end; i++) {
const cv = canvases[i];
const n = state.nations[cv.dataset.fid];
const ctx = cv.getContext('2d');
if (n && n.partition) {
const [o1, o2] = n.partition.owners;
drawFlagSprite(ctx, o1, 0, 0, cv.width / 2, cv.height);
drawFlagSprite(ctx, o2, cv.width / 2, 0, cv.width / 2, cv.height);
} else {
drawFlagSprite(ctx, cv.dataset.fid, 0, 0, cv.width, cv.height);
}
}
cursor = end;
if (cursor < canvases.length) requestAnimationFrame(paintChunk);
};
paintChunk();
};
const searchEl = document.getElementById('rank-search-input');
const contEl = document.getElementById('rank-cont-filter');
const statusEl = document.getElementById('rank-status-filter');
if (searchEl) searchEl.oninput = () => { rf.q = searchEl.value; rf.limit = 35; paintRankTable(); };
if (contEl) contEl.onchange = () => { rf.cont = contEl.value; rf.limit = 35; paintRankTable(); };
if (statusEl) statusEl.onchange = () => { rf.status = statusEl.value; rf.limit = 35; paintRankTable(); };
wrap.querySelectorAll('[data-lb-sort]').forEach(btn => {
btn.onclick = () => {
SFX.click();
rf.sort = btn.dataset.lbSort;
rf.limit = 35;
wrap.querySelectorAll('[data-lb-sort]').forEach(b => b.classList.toggle('active', b.dataset.lbSort === rf.sort));
paintRankTable();
};
});
const jumpPlayerBtn = document.getElementById('btn-lb-jump-player');
if (jumpPlayerBtn) {
jumpPlayerBtn.onclick = () => {
SFX.click();
rf.q = '';
rf.cont = 'ALL';
rf.status = 'ALL';
if (searchEl) searchEl.value = '';
if (contEl) contEl.value = 'ALL';
if (statusEl) statusEl.value = 'ALL';
paintRankTable(true);
};
}
paintRankTable();
}
function renderNationMilitary() {
const wrap = document.getElementById('nation-tab-military');
if (!wrap) return;
const mil = state.military || { chief: null, corps: [], doctrine: null, doctrineCooldown: 0 };
const chiefDef = MILITARY_CHIEFS_DEF.find(c => c.id === mil.chief);
const docDef = MILITARY_DOCTRINES_DEF.find(d => d.id === mil.doctrine);
wrap.innerHTML = `
<div class="cyber-def-card">
<div style="min-width:0;flex:1">
<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
<strong style="font-size:14px;color:#FFFFFF">🛡️ Commandement Cyber-Défense · Niveau ${state.cyberDefense || 1} / 5</strong>
${state.rndFreezeTurns > 0 ? `<span class="compat-badge hostile">⚡ R&D gelée (${state.rndFreezeTurns}t)</span>` : ''}
</div>
<div style="font-size:12px;color:#cbd5e1;margin-top:3px">Protège votre Bourse, vos câbles sous-marins et votre R&D contre les cyberattaques IA (taux d’interception : ${Math.min(82, 18 + ((state.cyberDefense || 1) - 1) * 16)} %) et augmente la réussite de vos cyberopérations (+${((state.cyberDefense || 1) - 1) * 5} %).</div>
</div>
<button type="button" class="btn-hud primary" id="btn-upgrade-cyberdef" ${(state.cyberDefense || 1) >= 5 || state.stats.bud < (6 + (state.cyberDefense || 1) * 2) ? 'disabled' : ''}>
${(state.cyberDefense || 1) >= 5 ? '✓ Cyber-Défense Max (Niv. 5)' : `💻 Améliorer Niv. ${(state.cyberDefense || 1) + 1} (-${6 + (state.cyberDefense || 1) * 2} % Bud)`}
</button>
</div>
<div class="mil-section">
<div class="mil-section-head">
<h3>🎖️ Chef d’État-Major des Armées</h3>
<span style="font-size:12px;color:${chiefDef ? '#6ee7b7' : 'var(--text-muted)'}">
                ${chiefDef ? `En poste : ${chiefDef.icon} ${chiefDef.name}` : 'Aucun chef nommé'}
</span>
</div>
<div class="mil-grid-3" id="mil-chiefs-grid"></div>
</div>

<div class="mil-section">
<div class="mil-section-head">
<h3>🎖️ Corps d’Armée Spécialisés</h3>
<span class="tabular" style="font-size:12px;color:var(--accent-soft)">${mil.corps.length} / 3 formés</span>
</div>
<div class="mil-grid-3" id="mil-corps-grid"></div>
</div>

<div class="mil-section">
<div class="mil-section-head">
<h3>📜 Doctrine Militaire de l’Armée</h3>
<span style="font-size:12px;color:${mil.doctrineCooldown > 0 ? '#ffd60a' : '#6ee7b7'}">
                ${mil.doctrineCooldown > 0
? `🔒 Verrouillée (${mil.doctrineCooldown} mois restants)`
: docDef
? `Active : ${docDef.icon} ${docDef.name} (modifiable)`
: 'Sélection immédiate · Modifiable tous les 24 mois'}
</span>
</div>
<div class="mil-grid-2" id="mil-doctrines-grid"></div>
</div>
        `;
const btnCyberUp = document.getElementById('btn-upgrade-cyberdef');
if (btnCyberUp) {
btnCyberUp.onclick = () => {
const curLv = state.cyberDefense || 1;
const cost = 6 + curLv * 2;
if (curLv >= 5 || state.stats.bud < cost) return;
SFX.cyber();
state.stats.bud = clamp(state.stats.bud - cost);
state.cyberDefense = curLv + 1;
spawnShockwave(state.playerId, '#38BDF8', 95);
addChronicle(`🛡️ CYBER-DÉFENSE : Déploiement du bouclier informatique Niveau ${state.cyberDefense}/5 (-${cost} % Budget).`, 'good');
setTicker(`CYBER-DÉFENSE NIV. ${state.cyberDefense} : Protection nationale et capacités offensives accrues !`);
renderNationMilitary();
updateAllHUD();
};
}
const chiefsGrid = document.getElementById('mil-chiefs-grid');
MILITARY_CHIEFS_DEF.forEach(c => {
const isAct = mil.chief === c.id;
const card = document.createElement('div');
card.className = `mil-card ${isAct ? 'active' : ''}`;
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
<h4>${c.icon} ${c.name}</h4>
                ${isAct ? '<span class="compat-badge compat-high">En poste ✓</span>' : ''}
</div>
<div style="font-size:11px;color:var(--accent-soft);margin-top:2px">${c.role}</div>
<p style="margin-top:6px">${c.bonusDesc}</p>
</div>
<button class="btn-hud ${isAct ? '' : 'primary'}" style="width:100%" ${isAct || state.stats.bud < c.costBud ? 'disabled' : ''}>
              ${isAct ? '✓ Chef d’État-Major Actuel' : `Nommer (-${c.costBud} % Bud)`}
</button>
          `;
const btn = card.querySelector('button');
btn.onclick = () => {
if (isAct || state.stats.bud < c.costBud) return;
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - c.costBud);
state.military.chief = c.id;
spawnShockwave(state.playerId, '#0A84FF', 90);
addChronicle(`ÉTAT-MAJOR : Nomination du ${c.name} (${c.role}).`, 'policy');
setTicker(`ÉTAT-MAJOR : ${c.name} prend le commandement opérationnel !`);
renderNationMilitary();
updateAllHUD();
};
chiefsGrid.appendChild(card);
});
const corpsGrid = document.getElementById('mil-corps-grid');
const corpsTechBonuses = typeof getPlayerTechBonuses === 'function' ? getPlayerTechBonuses() : null;
const corpsDiscPct = corpsTechBonuses && Number.isFinite(corpsTechBonuses.corpsCostDiscountPct)
  ? Math.min(0.45, Math.max(0, corpsTechBonuses.corpsCostDiscountPct))
  : 0;
MILITARY_CORPS_DEF.forEach(co => {
const owned = mil.corps.includes(co.id);
const effCostBud = Math.max(3, Math.round(co.costBud * (1 - corpsDiscPct)));
const canBuy = !owned && mil.corps.length < 3 && state.stats.bud >= effCostBud && state.stats.arm >= 35;
const card = document.createElement('div');
card.className = `mil-card ${owned ? 'active' : ''}`;
const discSuffix = effCostBud < co.costBud ? ` · R&D -${Math.round(corpsDiscPct * 100)}%` : '';
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
<h4>${co.icon} ${co.name}</h4>
<span class="compat-badge ${owned ? 'compat-high' : 'compat-mid'}">${owned ? 'Déployé ✓' : co.badge}</span>
</div>
<p style="margin-top:6px">${co.desc}</p>
</div>
<button class="btn-hud ${owned ? '' : 'primary'}" style="width:100%" ${!canBuy ? 'disabled' : ''}>
              ${owned ? '✓ Corps Opérationnel' : `Former (-${effCostBud} % Bud · +${co.costArm} % Arm${discSuffix})`}
</button>
          `;
const btn = card.querySelector('button');
btn.onclick = () => {
if (!canBuy) return;
SFX.good();
state.stats.bud = clamp(state.stats.bud - effCostBud);
state.stats.arm = clamp(state.stats.arm + co.costArm);
state.military.corps.push(co.id);
spawnShockwave(state.playerId, '#30D158', 100);
addChronicle(`CORPS D’ARMÉE : Formation opérationnelle de la ${co.name} (${state.military.corps.length}/3).`, 'war');
setTicker(`ARMÉES : ${co.name} intégrée à l’ordre de bataille national !`);
renderNationMilitary();
updateAllHUD();
};
corpsGrid.appendChild(card);
});
const docGrid = document.getElementById('mil-doctrines-grid');
MILITARY_DOCTRINES_DEF.forEach(doc => {
const isAct = mil.doctrine === doc.id;
const locked = !isAct && mil.doctrineCooldown > 0;
const card = document.createElement('div');
card.className = `mil-card ${isAct ? 'active' : ''}`;
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
<h4>${doc.icon} ${doc.name}</h4>
                ${isAct ? '<span class="compat-badge compat-high">Active ✓</span>' : ''}
</div>
<p style="margin-top:6px">${doc.desc}</p>
</div>
<button class="btn-hud ${isAct ? '' : 'primary'}" style="width:100%" ${isAct || locked ? 'disabled' : ''}>
              ${isAct ? '✓ Doctrine en Vigueur' : locked ? `🔒 Verrouillée (${mil.doctrineCooldown} mois)` : 'Adopter cette Doctrine (24 mois)'}
</button>
          `;
const btn = card.querySelector('button');
btn.onclick = () => {
if (isAct || locked) return;
SFX.election();
state.military.doctrine = doc.id;
state.military.doctrineCooldown = 24;
spawnShockwave(state.playerId, '#FF9F0A', 105);
addChronicle(`DOCTRINE MILITAIRE : Adoption de « ${doc.name} » pour les 24 prochains mois.`, 'policy');
setTicker(`DOCTRINE : Les forces armées adoptent « ${doc.name} » !`);
renderNationMilitary();
updateAllHUD();
};
docGrid.appendChild(card);
});
}
function renderNationContinents() {
const wrap = document.getElementById('nation-tab-continents');
if (!wrap) return;
const activeCount = getActiveContinents().length;
const controlledStraits = getControlledStraits();
const playerDef = getCountryDef(state.playerId);
wrap.innerHTML = `
<p style="font-size:13px;color:#cbd5e1;margin-bottom:10px">
            Zones stratégiques contrôlées : <strong style="color:var(--accent)">${activeCount} / ${CONTINENTS_DEF.length}</strong> · Détroits sécurisés : <strong style="color:#64D2FF">${controlledStraits.length} / ${STRAITS_DEF.length} (+${(controlledStraits.length * 1.5).toFixed(1).replace('.0', '')} % Bud/mois)</strong> · Contrôlez 4 continents (ou 18 nations) pour l’Hégémonie Planétaire.
</p>
<h3 style="font-size:14.5px;margin:4px 0 8px;color:#FF9F0A">📊 Marché Mondial des Ressources (Base 100 · Alerte > 135)</h3>
          ${buildMarketStripHTML()}
<h3 style="font-size:14.5px;margin:10px 0 10px;color:#64D2FF">🏛️ Conseils Continentaux (${CONTINENTAL_COUNCILS.length})</h3>
<div class="projects-grid" id="councils-grid" style="margin-bottom:18px"></div>
<h3 style="font-size:14.5px;margin:14px 0 10px;color:#ffd60a">🌍 Zones Stratégiques (${CONTINENTS_DEF.length})</h3>
<div class="projects-grid" id="continents-grid"></div>
<h3 style="font-size:14.5px;margin:18px 0 10px;color:#64D2FF">⚓ Détroits Stratégiques Mondiaux (${STRAITS_DEF.length})</h3>
<div class="projects-grid" id="straits-grid"></div>
        `;
const cGrid = document.getElementById('councils-grid');
const accessOrder = (cid) => {
const acc = getNationCouncilAccess(state.playerId, cid);
return acc.reason === 'native' ? 0 : (acc.unlocked ? 1 : 2);
};
const orderedCouncils = [...CONTINENTAL_COUNCILS].sort((a, b) => accessOrder(a.id) - accessOrder(b.id));
orderedCouncils.forEach(council => {
const members = getCouncilMembers(council.id);
const access = getNationCouncilAccess(state.playerId, council.id);
const cd = (state.councilCooldowns && state.councilCooldowns[council.id]) || 0;
const card = document.createElement('div');
card.className = 'project-card';
if (access.unlocked) {
card.style.borderColor = access.reason === 'native' ? `${council.accent}99` : 'rgba(255, 214, 10, 0.62)';
} else {
card.style.opacity = '0.68';
card.style.borderStyle = 'dashed';
card.style.borderColor = 'rgba(255, 255, 255, 0.2)';
}
const badgeHtml = access.reason === 'native'
? `<span class="compat-badge compat-high">Membre de droit ✓</span>`
: access.reason === 'conquest'
? `<span class="compat-badge compat-mid" style="border-color:rgba(255,214,10,0.55);color:#fde68a">⚔️ Présence</span>`
: `<span class="compat-badge compat-mid" style="color:#94a3b8">🔒 Verrouillé</span>`;
const presenceNote = access.reason === 'conquest'
? `<div style="font-size:11px;color:#fde68a;margin-top:4px">⚔️ Via : ${access.territories.slice(0, 3).map(tid => state.nations[tid]?.name || COUNTRIES_MAP[tid]?.name || tid).join(', ')}</div>`
: (!access.unlocked ? `<div style="font-size:11px;color:#94a3b8;margin-top:4px">🔒 Contrôlez ou vassalisez au moins un territoire en ${council.continentLabel} pour y siéger.</div>` : '');
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
<h3>${council.icon} ${council.name}</h3>
                ${badgeHtml}
</div>
<div style="font-size:11.5px;color:${council.accent};margin-top:4px;font-weight:600">${council.continentLabel} · Siège : ${council.seat} · ${members.length} États membres</div>
<p style="margin-top:5px">${council.motto}</p>
              ${presenceNote}
</div>
<div>
<button class="btn-hud ${access.unlocked && cd === 0 ? 'primary' : ''}" style="width:100%" ${!access.unlocked ? 'disabled' : ''}>${!access.unlocked ? `🔒 Territoire requis en ${council.continentLabel}` : (cd > 0 ? `⏳ Session dans ${cd} tour(s)` : `🏛️ Convoquer : ${council.name}`)}</button>
</div>
          `;
const btn = card.querySelector('button');
if (btn && access.unlocked) {
btn.onclick = () => {
closeModal('modal-nation');
openContinentalCouncilModal(council.id);
};
}
cGrid.appendChild(card);
});
const grid = document.getElementById('continents-grid');
CONTINENTS_DEF.forEach(c => {
const st = getContinentStatus(c.id);
const council = CONTINENTAL_COUNCILS_MAP[c.councilId] || null;
const card = document.createElement('div');
card.className = 'project-card';
if (st.active) card.style.borderColor = 'rgba(48, 209, 88, 0.55)';
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
<h3>🌍 ${c.name}</h3>
<span class="compat-badge ${st.active ? 'compat-high' : 'compat-mid'}">${st.active ? 'Actif ✓' : st.progressText}</span>
</div>
              ${council ? `<div style="font-size:11px;color:${council.accent};margin-top:3px;font-weight:600">🏛️ Conseil : ${council.name} (${council.seat})</div>` : ''}
<div style="font-size:12px;color:#ffd60a;margin-top:4px">${c.bonusTitle}</div>
<p style="margin-top:5px">${c.bonusDesc}</p>
</div>
<div>
<div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px">Condition : ${c.unlockRule}</div>
              ${c.clickDirect
? `<button class="btn-hud ${!st.active && state.stats.bud >= 10 ? 'primary' : ''}" style="width:100%" ${st.active || state.stats.bud < 10 ? 'disabled' : ''}>${st.active ? '✓ Pacte Continental Actif' : '🤝 Signer le Pacte (-10 % Budget)'}</button>`
: `<div style="font-size:11.5px;color:${st.active ? '#6ee78f' : '#94a3b8'};font-weight:600">${st.active ? 'Bonus continental appliqué automatiquement.' : 'Alliez, vassalisez ou contrôlez les puissances de la zone.'}</div>`
}
</div>
          `;
const btn = card.querySelector('button');
if (btn && c.clickDirect) {
btn.onclick = () => {
if (st.active || state.stats.bud < 10) return;
SFX.trade();
state.stats.bud = clamp(state.stats.bud - 10);
state.continentPacts[c.id] = true;
state.softPower = clamp(state.softPower + 4);
spawnShockwave(c.labelXY, '#30D158', 120);
addChronicle(`PACTE CONTINENTAL : Accord signé avec ${c.name} (${c.bonusTitle}).`, 'diplomacy');
setTicker(`CONTINENT DÉBLOQUÉ : Bonus permanent « ${c.bonusTitle} » activé !`);
renderNationContinents();
updateAllHUD();
};
}
grid.appendChild(card);
});
const sGrid = document.getElementById('straits-grid');
STRAITS_DEF.forEach(s => {
const st = getStraitStatus(s.id);
const ripNames = s.riparians.map(rid => state.nations[rid]?.name || rid).join(', ');
const blkName = st.blockade ? (state.nations[st.blockade.targetId]?.name || '') : '';
const card = document.createElement('div');
card.className = 'project-card';
if (st.controlled) card.style.borderColor = 'rgba(50, 173, 230, 0.58)';
card.innerHTML = `
<div>
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
<h3>⚓ ${s.name}</h3>
<span class="compat-badge ${st.controlled ? 'compat-high' : 'compat-mid'}">${st.controlled ? '+1,5 % Bud/mois' : 'Neutre'}</span>
</div>
<p style="margin-top:6px">${s.desc}</p>
</div>
<div style="font-size:11.5px;color:var(--text-muted)">
              Riverains : <strong style="color:#e2e8f0">${ripNames}</strong>
              ${blkName ? `<div style="color:#ff8a84;margin-top:4px;font-weight:600">🚫 Blocus actif contre ${blkName} (${st.blockade.turnsLeft} mois)</div>` : ''}
</div>
          `;
sGrid.appendChild(card);
});
}
function renderNationProjects() {
const wrap = document.getElementById('nation-tab-projects');
if (!wrap) return;
const active = state.activeProject;
const currentYear = 2026 + Math.floor((state.turn - 1) / 12);
const lockedByYear = state.lastProjectYear !== null && currentYear <= state.lastProjectYear;
const nextYear = (state.lastProjectYear || currentYear) + 1;
const monthsToNextJan = 12 - ((state.turn - 1) % 12);
const hasAfrica = getContinentStatus('AF').active;
const activeInfo = active
? `<div class="parl-box" style="border-color:rgba(10,132,255,0.45)">
<div style="display:flex;justify-content:space-between;align-items:center">
<strong>Chantier en cours : ${GRAND_PROJECTS_DEF.find(p => p.id === active.id)?.icon || ''} ${GRAND_PROJECTS_DEF.find(p => p.id === active.id)?.name || ''}</strong>
<span class="tabular" style="color:var(--accent)">${active.monthsLeft} mois restants</span>
</div>
<div class="gauge-track" style="height:6px;margin-top:6px"><div class="gauge-fill" style="width:${Math.round(((active.total - active.monthsLeft) / active.total) * 100)}%;background:var(--accent)"></div></div>
</div>`
: lockedByYear
? `<div class="parl-box" style="border-color:rgba(255,159,10,0.45)">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
<strong style="color:#ffd60a">Quota annuel atteint (${currentYear}) — 1 Grand Projet / an maximum</strong>
<span class="tabular" style="color:var(--amber);font-size:12px">Disponible en Janvier ${nextYear} (${monthsToNextJan} mois)</span>
</div>
</div>`
: `<p style="font-size:12.5px;color:var(--text-muted);margin-bottom:10px">Limite stricte : 1 seul Grand Projet lancé par année civile (quota ${currentYear} disponible).${hasAfrica ? ' <strong style="color:#6ee78f">Bonus Afrique actif : -25 % sur le coût !</strong>' : ''}</p>`;
wrap.innerHTML = `${activeInfo}<div class="projects-grid" id="projects-grid"></div>`;
const grid = document.getElementById('projects-grid');
const pTierNow = getPlayerTierMeta();
if (pTierNow.rank < 2) {
wrap.insertAdjacentHTML('afterbegin', `
<div class="parl-box" style="border-color:rgba(255,159,10,0.48);background:rgba(255,159,10,0.10)">
<strong style="font-size:13px;color:#fde68a">🔒 Envergure nationale insuffisante (${escapeHTML(pTierNow.label)} · ${formatAreaKm2(getNationTotalAreaKm2(state.playerId))})</strong>
<span style="font-size:12px;color:#cbd5e1">Les Micro-États et Petites puissances doivent d’abord grandir (conquêtes, vassaux ou forte croissance économique) pour atteindre le rang de <strong>Puissance moyenne</strong> ou <strong>Puissance régionale</strong> et débloquer les Grands Projets.</span>
</div>
          `);
}
GRAND_PROJECTS_DEF.forEach(p => {
const isDone = state.completedProjects.includes(p.id);
const isActive = active && active.id === p.id;
const actualCost = getGrandProjectCost(p.costBud);
const projElig = evaluateGrandProjectEligibility(p);
const canStart = !isDone && !active && !lockedByYear && projElig.eligible && state.stats.bud >= actualCost;
const card = document.createElement('div');
card.className = `project-card ${isDone ? 'completed' : isActive ? 'in-progress' : !projElig.eligible ? 'locked-size' : ''}`;
card.innerHTML = `
<div>
<h3>${p.icon} ${p.name}</h3>
<p style="margin-top:6px">${p.desc}</p>
              ${!isDone ? `
<div class="proj-req-strip">
                  ${projElig.checks.map(c => `<span class="proj-req-chip ${c.ok ? 'ok' : 'fail'}">${c.ok ? '✓' : '🔒'} ${escapeHTML(c.label)} (${escapeHTML(c.detail)})</span>`).join('')}
</div>
              ` : ''}
</div>
<div>
<div style="font-size:11.5px;color:#ffd60a;margin-bottom:8px">Coût : -${actualCost} % Budget${hasAfrica ? ' (-25 % Afrique)' : ''} · Durée : ${p.duration} mois</div>
<button class="btn-hud ${canStart ? 'primary' : ''}" style="width:100%" ${(!canStart) ? 'disabled' : ''}>
                ${isDone ? '✓ Projet Opérationnel' : isActive ? `En construction (${active.monthsLeft} mois)` : !projElig.eligible ? `🔒 Agrandissez votre pays (${p.minTierName} requis)` : active ? 'Chantier déjà actif' : lockedByYear ? `Disponible en Janvier ${nextYear}` : state.stats.bud < actualCost ? 'Budget insuffisant' : 'Lancer le Grand Projet'}
</button>
</div>
          `;
card.querySelector('button').onclick = () => {
if (!canStart) return;
SFX.election();
state.stats.bud = clamp(state.stats.bud - actualCost);
state.activeProject = { id: p.id, monthsLeft: p.duration, total: p.duration };
state.lastProjectYear = currentYear;
spawnShockwave(state.playerId, '#0A84FF', 110);
addChronicle(`GRAND PROJET LANCÉ (${currentYear}) : ${p.icon} ${p.name} (${p.duration} mois).`, 'policy');
setTicker(`CHANTIER STRATÉGIQUE : Lancement de « ${p.name} » !`);
renderNationProjects();
updateAllHUD();
};
grid.appendChild(card);
});
}
function renderNationIdeologies() {
const wrap = document.getElementById('nation-tab-ideology');
const regimeCards = [
{
id: 'monarchie',
title: '👑 Monarchie Souveraine',
desc: 'Restaure la Couronne : Jubilé Royal tous les 4 ans, +0,8 % Popularité et +1 % Rayonnement/mois, tribut royal sur les vassaux (+0,5 % Budget/vassal) et diplomatie dynastique exclusive (💍 Mariage Dynastique & 👑 Union Personnelle pacifique).',
cost: 'Coût : Budget & Sacre royal (immunité Motions de Censure)'
},
{
id: 'fasciste',
title: 'Régime Fasciste',
desc: 'Supprime les élections tous les 4 ans, confère +40 % de vitesse d’invasion et de puissance militaire, mais déclenche une onde de choc mondiale et l’hostilité des démocraties.',
cost: 'Coût : Popularité & Rupture diplomatique'
},
{
id: 'communiste',
title: 'Régime Communiste',
desc: 'Remplace les élections par un Comité Central, réduit de 50 % les pertes de Pouvoir d’achat, ralentit le PIB, mais renforce les liens avec les blocs collectivistes.',
cost: 'Coût : Budget & Popularité modérée'
},
{
id: 'anarchiste',
title: 'Régime Anarchiste',
desc: 'Remplace les élections par des Assemblées Populaires, immunise contre les révolutions internes (< 10 % Popularité) et réduit les coûts budgétaires, mais réduit de 30 % l’efficacité offensive.',
cost: 'Coût : Budget & Réorganisation'
}
];
const demoCards = [
{ id: 'extreme_gauche', title: 'Démocratie · Extrême gauche', desc: 'Redistribution radicale, planification sociale, services publics renforcés et pluralisme démocratique.' },
{ id: 'gauche', title: 'Démocratie · Gauche', desc: 'Orientation sociale, protection du pouvoir d’achat et cycle électoral pluraliste.' },
{ id: 'centre', title: 'Démocratie · Centre', desc: 'Équilibre institutionnel, ouverture diplomatique et drapeau républicain classique.' },
{ id: 'droite', title: 'Démocratie · Droite', desc: 'Rigueur budgétaire, compétitivité et modernisation de la défense.' },
{ id: 'souverainiste', title: 'Démocratie · Souverainiste', desc: 'Indépendance stratégique, posture militaire affirmée et souveraineté nationale.' }
];
const isDemocratic = !IDEOLOGY_INFO[state.regime].radical;
const m = state.parliamentMajority;
const mColor = m < 35 ? '#f43f5e' : m < 50 ? '#fbbf24' : '#10b981';
const parlHtml = isDemocratic ? `
<div class="parl-box">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
<strong style="font-size:13px;color:#f8fafc">🏛️ Majorité Parlementaire</strong>
<span class="tabular" style="font-weight:700;color:${mColor}">${m}% ${m < 30 ? '· Risque Motion de Censure !' : m < 50 ? '· Majorité relative' : '· Majorité stable'}</span>
</div>
<div class="gauge-track" style="height:7px"><div class="gauge-fill" style="width:${m}%;background:${mColor}"></div></div>
</div>
        ` : '';
const curPlayerBloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
const curBlocRift = (curPlayerBloc && typeof computeBlocExpulsionRisk === 'function')
? computeBlocExpulsionRisk(state.playerId, state.regime, curPlayerBloc)
: null;
const curSummitPct = (curBlocRift && curBlocRift.incompatible) ? Math.max(5, Math.round(curBlocRift.chance * 0.28)) : 0;
const curBlocRiftHtml = (curPlayerBloc && curBlocRift && curBlocRift.incompatible) ? `
<div style="margin-bottom:14px;padding:11px 14px;border-radius:14px;background:rgba(244,63,94,0.12);border:1px solid rgba(251,113,133,0.42);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
  <div style="font-size:12.2px;color:#FECDD3;line-height:1.45;flex:1 1 240px">
    <strong>⚠️ Rupture idéologique avec « ${escapeHTML(curPlayerBloc.name)} »</strong> : votre régime s’oppose à la ligne commune (${escapeHTML(curBlocRift.blocProfileLabel || 'du bloc')}). Vous risquez une expulsion (~${curSummitPct} % tous les 6 mois) mais pouvez aussi quitter la faction quand vous voulez (avec répercussions).
  </div>
  <button type="button" class="btn-hud danger" id="btn-ideo-leave-bloc">🚪 Quitter ${escapeHTML(curPlayerBloc.name)}</button>
</div>` : '';
wrap.innerHTML = `
          ${parlHtml}
          ${curBlocRiftHtml}
<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,0.045);border:1px solid rgba(255,255,255,0.12);flex-wrap:wrap">
<canvas id="ideo-current-flag" width="84" height="56" style="border-radius:7px;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,0.38)"></canvas>
<div style="font-size:13px;color:#cbd5e1;line-height:1.4;flex:1;min-width:210px">
              État officiel : <strong style="color:#FFFFFF">${escapeHTML(getPlayerDisplayName())}</strong> · <strong style="color:var(--accent)">${IDEOLOGY_INFO[state.regime].label}</strong> · Titre : <strong>${escapeHTML(getLeaderTitle())}</strong><br>
<span style="font-size:11.5px;color:var(--text-muted)">Gauche, Centre et Droite conservent le drapeau national d’origine ; les autres régimes le transforment de façon cohérente (et l’Atelier Drapeau permet de tout personnaliser).</span>
<div class="rename-nation-bar">
<input type="text" class="rename-nation-input" id="input-custom-nation-name" maxlength="46" value="${escapeHTML(state.customNationName || '')}" placeholder="Nom personnalisé (ex. Empire Fédéral, Commune Libre…)" aria-label="Personnaliser le nom officiel de votre nation" />
<button type="button" class="btn-hud primary" id="btn-save-custom-name">✏️ Renommer</button>
<button type="button" class="btn-hud" id="btn-reset-custom-name" ${state.customNationName ? '' : 'disabled'} title="Revenir au nom idéologique automatique">↺ Auto</button>
<button type="button" class="btn-hud" id="btn-toggle-flag-studio" aria-expanded="false">🎨 Atelier Drapeau</button>
<button type="button" class="btn-hud" id="btn-open-anthem-studio-ideo" title="Tester et personnaliser les hymnes des 249 pays par idéologie">🎼 Atelier Hymnes</button>
</div>
</div>
</div>
<div class="flag-studio-panel" id="ideo-flag-studio" hidden>
<div class="flag-studio-head">
<div>
<strong style="font-size:13.5px;color:#FFFFFF">🎨 Atelier du Drapeau Idéologique</strong>
<div style="font-size:11.5px;color:var(--text-muted)">Modifiez totalement la disposition, l’emblème et les couleurs pour chaque idéologie (sauvegardé par régime).</div>
</div>
<select id="flag-studio-ideo" class="flag-studio-select" aria-label="Idéologie cible du drapeau">
${Object.entries(IDEOLOGY_INFO).map(([k, v]) => `<option value="${escapeHTML(k)}"${k === state.regime ? ' selected' : ''}>${escapeHTML(v.label)}${state.customFlagsByIdeology && state.customFlagsByIdeology[k] ? ' ★' : ''}</option>`).join('')}
</select>
</div>
<div class="flag-studio-body">
<div class="flag-studio-preview-col">
<canvas id="flag-studio-preview" width="168" height="112" class="flag-studio-canvas"></canvas>
<div id="flag-studio-status" class="flag-studio-status">Mode : Auto idéologique</div>
</div>
<div class="flag-studio-controls">
<div class="flag-studio-row">
<label>Disposition
<select id="flag-studio-layout" class="flag-studio-select">
${(typeof FLAG_STUDIO_LAYOUTS !== 'undefined' ? FLAG_STUDIO_LAYOUTS : []).map(l => `<option value="${escapeHTML(l.id)}">${escapeHTML(l.label)}</option>`).join('')}
</select>
</label>
<label>Emblème
<select id="flag-studio-emblem" class="flag-studio-select">
${(typeof FLAG_STUDIO_EMBLEMS !== 'undefined' ? FLAG_STUDIO_EMBLEMS : []).map(e => `<option value="${escapeHTML(e.id)}">${escapeHTML(e.label)}</option>`).join('')}
</select>
</label>
<label>Bordure
<select id="flag-studio-border" class="flag-studio-select">
<option value="none">Aucune</option>
<option value="gold">Cadre Doré</option>
<option value="double">Double Liseré</option>
</select>
</label>
</div>
<div class="flag-studio-colors">
<label>Fond <input type="color" id="flag-studio-c1" value="#002F87" /></label>
<label>Secondaire <input type="color" id="flag-studio-c2" value="#FFFFFF" /></label>
<label>Emblème / Accent <input type="color" id="flag-studio-c3" value="#FACC15" /></label>
</div>
<div class="flag-studio-actions">
<button type="button" class="btn-hud primary" id="btn-flag-studio-apply">✓ Appliquer au régime</button>
<button type="button" class="btn-hud" id="btn-flag-studio-random">🎲 Variante</button>
<button type="button" class="btn-hud" id="btn-flag-studio-reset">↺ Auto idéologique</button>
</div>
</div>
</div>
</div>
<div style="font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#94a3b8;margin-bottom:8px">Orientations Démocratiques</div>
<div class="ideology-grid" id="ideo-demo-grid" style="margin-bottom:16px"></div>
<div style="font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#94a3b8;margin-bottom:8px">Régimes Souverains & Alternatifs</div>
<div class="ideology-grid" id="ideo-cards-grid"></div>
<div class="regime-radar-box" id="ideo-world-radar"></div>
        `;
const btnIdeoLeave = document.getElementById('btn-ideo-leave-bloc');
if (btnIdeoLeave && curPlayerBloc) {
btnIdeoLeave.onclick = () => {
if (typeof promptLeaveBlocWithRepercussions === 'function') promptLeaveBlocWithRepercussions(curPlayerBloc);
else leaveBloc();
};
}
const curFlagCv = document.getElementById('ideo-current-flag');
if (curFlagCv) {
paintFlagToCanvas(curFlagCv, state.playerId, state.regime);
}
// Wire Atelier Hymnes (à côté de l'Atelier Drapeau)
const btnAnthemIdeo = document.getElementById('btn-open-anthem-studio-ideo');
if (btnAnthemIdeo) {
btnAnthemIdeo.onclick = () => {
SFX.click();
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.openAnthemStudio(state.playerId, state.regime);
}
};
}
// Wire Atelier du Drapeau Idéologique
const btnToggleStudio = document.getElementById('btn-toggle-flag-studio');
const studioPanel = document.getElementById('ideo-flag-studio');
if (btnToggleStudio && studioPanel) {
const selIdeo = document.getElementById('flag-studio-ideo');
const selLayout = document.getElementById('flag-studio-layout');
const selEmblem = document.getElementById('flag-studio-emblem');
const selBorder = document.getElementById('flag-studio-border');
const inpC1 = document.getElementById('flag-studio-c1');
const inpC2 = document.getElementById('flag-studio-c2');
const inpC3 = document.getElementById('flag-studio-c3');
const prevCv = document.getElementById('flag-studio-preview');
const stLbl = document.getElementById('flag-studio-status');
const readDraft = () => ({
layout: selLayout.value,
emblem: selEmblem.value,
border: selBorder.value,
c1: inpC1.value,
c2: inpC2.value,
c3: inpC3.value
});
const paintDraftPreview = (useAuto = false) => {
if (!prevCv) return;
const pctx = prevCv.getContext('2d');
if (!pctx) return;
pctx.clearRect(0, 0, prevCv.width, prevCv.height);
if (useAuto) {
drawFlag(pctx, state.playerId, 0, 0, prevCv.width, prevCv.height, selIdeo.value);
} else if (typeof drawCustomIdeologyFlag === 'function') {
pctx.save();
drawCustomIdeologyFlag(pctx, 0, 0, prevCv.width, prevCv.height, readDraft());
pctx.strokeStyle = 'rgba(255,255,255,0.42)';
pctx.lineWidth = 1;
pctx.strokeRect(0.5, 0.5, prevCv.width - 1, prevCv.height - 1);
pctx.restore();
}
};
const loadStudioForIdeology = (targetIdeo) => {
const existing = state.customFlagsByIdeology && state.customFlagsByIdeology[targetIdeo];
const pal = typeof getCountryHeraldicPalette === 'function'
? getCountryHeraldicPalette(state.playerId)
: { p: '#0055A4', s: '#FFFFFF', a: '#EF4135' };
const isBaseIdeo = targetIdeo === 'centre' || targetIdeo === 'gauche' || targetIdeo === 'droite';
const defPreset = isBaseIdeo
? { layout: 'v3', emblem: 'none', border: 'none', c1: pal.p, c2: pal.s, c3: pal.a }
: ((typeof FLAG_IDEOLOGY_STUDIO_DEFAULTS !== 'undefined' && FLAG_IDEOLOGY_STUDIO_DEFAULTS[targetIdeo])
|| { layout: 'v3', emblem: 'none', border: 'none', c1: pal.p, c2: pal.s, c3: pal.a });
const src = existing || defPreset;
selLayout.value = src.layout || 'solid';
selEmblem.value = src.emblem || 'none';
selBorder.value = src.border || 'none';
inpC1.value = src.c1 || pal.p;
inpC2.value = src.c2 || pal.s;
inpC3.value = src.c3 || pal.a;
if (stLbl) stLbl.textContent = existing ? '★ Drapeau personnalisé actif' : (isBaseIdeo ? 'Mode : Drapeau national d’origine' : 'Mode : Auto idéologique cohérent');
paintDraftPreview(!existing);
};
btnToggleStudio.onclick = () => {
SFX.click();
const willShow = studioPanel.hidden;
studioPanel.hidden = !willShow;
btnToggleStudio.setAttribute('aria-expanded', willShow ? 'true' : 'false');
if (willShow) loadStudioForIdeology(selIdeo.value || state.regime);
};
selIdeo.onchange = () => {
SFX.click();
loadStudioForIdeology(selIdeo.value);
};
[selLayout, selEmblem, selBorder, inpC1, inpC2, inpC3].forEach(ctrl => {
ctrl.addEventListener('input', () => {
if (stLbl) stLbl.textContent = 'Aperçu non enregistré — cliquez Appliquer';
paintDraftPreview(false);
});
});
document.getElementById('btn-flag-studio-random').onclick = () => {
SFX.click();
const layouts = (typeof FLAG_STUDIO_LAYOUTS !== 'undefined' ? FLAG_STUDIO_LAYOUTS : [{ id: 'v3' }]);
const emblems = (typeof FLAG_STUDIO_EMBLEMS !== 'undefined' ? FLAG_STUDIO_EMBLEMS : [{ id: 'none' }]);
const pal = typeof getCountryHeraldicPalette === 'function' ? getCountryHeraldicPalette(state.playerId) : { p: '#0F2A5F', s: '#FFFFFF', a: '#D91E2A' };
const extraCols = [pal.p, pal.s, pal.a, '#B91C1C', '#0B2466', '#111111', '#FACC15', '#15803D', '#6D28D9', '#F8FAFC'];
selLayout.value = layouts[Math.floor(Math.random() * layouts.length)].id;
selEmblem.value = emblems[Math.floor(Math.random() * emblems.length)].id;
selBorder.value = ['none', 'gold', 'double'][Math.floor(Math.random() * 3)];
inpC1.value = extraCols[Math.floor(Math.random() * extraCols.length)];
inpC2.value = extraCols[Math.floor(Math.random() * extraCols.length)];
inpC3.value = extraCols[Math.floor(Math.random() * extraCols.length)];
if (stLbl) stLbl.textContent = 'Variante générée — cliquez Appliquer';
paintDraftPreview(false);
};
document.getElementById('btn-flag-studio-apply').onclick = () => {
const targetIdeo = selIdeo.value || state.regime;
if (!state.customFlagsByIdeology || typeof state.customFlagsByIdeology !== 'object') state.customFlagsByIdeology = {};
state.customFlagsByIdeology[targetIdeo] = readDraft();
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
if (typeof markMapDirty === 'function') markMapDirty();
SFX.good();
const lbl = IDEOLOGY_INFO[targetIdeo]?.short || targetIdeo;
addChronicle(`🎨 ÉTENDARD MODIFIÉ : Nouveau drapeau national adopté pour le régime « ${lbl} ».`, 'ideology');
showToast('Drapeau idéologique appliqué !', `Votre drapeau « ${lbl} » a été mis à jour sur toute la carte et l’interface.`, 'good', '🎨', 3400);
renderNationIdeologies();
if (typeof renderNationSummaryStrip === 'function') renderNationSummaryStrip();
updateAllHUD();
};
document.getElementById('btn-flag-studio-reset').onclick = () => {
const targetIdeo = selIdeo.value || state.regime;
if (state.customFlagsByIdeology && state.customFlagsByIdeology[targetIdeo]) {
delete state.customFlagsByIdeology[targetIdeo];
}
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
if (typeof markMapDirty === 'function') markMapDirty();
SFX.click();
showToast('Drapeau auto rétabli', `Le drapeau idéologique automatique de « ${IDEOLOGY_INFO[targetIdeo]?.short || targetIdeo} » est actif.`, 'info', '↺', 2800);
renderNationIdeologies();
if (typeof renderNationSummaryStrip === 'function') renderNationSummaryStrip();
updateAllHUD();
};
}
const demoGrid = document.getElementById('ideo-demo-grid');
const fromRadical = Boolean(IDEOLOGY_INFO[state.regime]?.radical);
demoCards.forEach(c => {
const isCurrent = state.regime === c.id;
const demoRift = (!isCurrent && curPlayerBloc && typeof computeBlocExpulsionRisk === 'function')
? computeBlocExpulsionRisk(state.playerId, c.id, curPlayerBloc)
: null;
const demoRiftHtml = (demoRift && demoRift.incompatible)
? `<div class="bloc-expel-risk-pill ${demoRift.chance >= 58 ? 'high' : 'moderate'}">⚠️ Risque d’expulsion de « ${escapeHTML(curPlayerBloc.name)} » : ${demoRift.chance} % · retrait libre possible (avec répercussions)</div>`
: '';
const el = document.createElement('div');
el.className = 'ideology-card';
if (isCurrent) el.style.borderColor = 'rgba(10, 132, 255, 0.55)';
el.innerHTML = `
<div>
<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
<canvas class="ideo-flag-preview" data-ideo-flag="${c.id}" width="48" height="32" style="border-radius:5px;flex-shrink:0"></canvas>
<div>
<h3 style="margin:0;font-size:14px">${c.title}</h3>
                  ${!state.formedNation ? `<div style="font-size:11px;color:#93C5FD;margin-top:2px">🏷️ ${escapeHTML(getIdeologicalCountryName(state.playerId, c.id))}</div>` : ''}
</div>
</div>
<p style="margin-top:4px;font-size:12px">${c.desc}</p>
</div>
<div>
              ${demoRiftHtml}
<div style="font-size:11px;color:var(--text-muted);margin-bottom:8px">${fromRadical ? 'Coût : Transition démocratique (-10 % Budget)' : 'Coût : Réorientation politique (-4 % Budget)'}</div>
<button class="btn-hud primary" style="width:100%" ${isCurrent ? 'disabled' : ''}>
                ${isCurrent ? 'Orientation en vigueur' : fromRadical ? 'Rétablir cette démocratie' : 'Adopter cette orientation'}
</button>
</div>
          `;
el.querySelector('button').onclick = () => shiftPlayerRegime(c.id);
demoGrid.appendChild(el);
});
const grid = document.getElementById('ideo-cards-grid');
regimeCards.forEach(c => {
const isCurrent = state.regime === c.id;
const expRisk = (!isCurrent && curPlayerBloc && typeof computeBlocExpulsionRisk === 'function')
? computeBlocExpulsionRisk(state.playerId, c.id, curPlayerBloc)
: null;
const riskPillHtml = (expRisk && expRisk.incompatible)
? `<div class="bloc-expel-risk-pill ${expRisk.chance >= 58 ? 'high' : 'moderate'}">⚠️ Risque d’expulsion de « ${escapeHTML(curPlayerBloc.name)} » : ${expRisk.chance} % · retrait libre possible (avec répercussions)</div>`
: '';
const el = document.createElement('div');
el.className = 'ideology-card';
if (c.id === 'monarchie') el.style.borderColor = 'rgba(229, 185, 76, 0.45)';
el.innerHTML = `
<div>
<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
<canvas class="ideo-flag-preview" data-ideo-flag="${c.id}" width="48" height="32" style="border-radius:5px;flex-shrink:0"></canvas>
<div>
<h3 style="margin:0;font-size:14px">${c.title}</h3>
                  ${!state.formedNation ? `<div style="font-size:11px;color:#FDE68A;font-weight:600;margin-top:2px">🏷️ ${escapeHTML(getIdeologicalCountryName(state.playerId, c.id))}</div>` : ''}
</div>
</div>
<p style="margin-top:4px">${c.desc}</p>
</div>
<div>
              ${riskPillHtml}
<div style="font-size:11.5px;color:var(--text-muted);margin-bottom:8px">${c.cost}</div>
<button class="btn-hud ${c.id === 'monarchie' ? 'btn-royal' : 'primary'}" style="width:100%" ${isCurrent ? 'disabled' : ''}>
                ${isCurrent ? 'Régime en vigueur' : 'Proclamer ce régime'}
</button>
</div>
          `;
el.querySelector('button').onclick = () => shiftPlayerRegime(c.id);
grid.appendChild(el);
});
wrap.querySelectorAll('canvas[data-ideo-flag]').forEach(cv => {
paintFlagToCanvas(cv, state.playerId, cv.dataset.ideoFlag);
});
const btnSaveName = document.getElementById('btn-save-custom-name');
const btnResetName = document.getElementById('btn-reset-custom-name');
const inpName = document.getElementById('input-custom-nation-name');
if (btnSaveName && inpName) {
btnSaveName.onclick = () => {
const v = inpName.value.trim().slice(0, 46);
if (!v) return;
SFX.good();
state.customNationName = v;
syncNationIdeologicalName(state.playerId);
addChronicle(`🏷️ PROCLAMATION : Votre nation porte désormais le nom officiel de « ${v} ».`, 'ideology');
showToast('Nom officiel modifié', `Votre État s’appelle désormais « ${v} ».`, 'good', '🏷️', 3000);
renderNationIdeologies();
updateAllHUD();
};
}
if (btnResetName) {
btnResetName.onclick = () => {
SFX.click();
state.customNationName = '';
syncNationIdeologicalName(state.playerId);
showToast('Nom automatique rétabli', `Nom idéologique actif : « ${getPlayerDisplayName()} ».`, 'info', '↺', 2600);
renderNationIdeologies();
updateAllHUD();
};
}
const radarBox = document.getElementById('ideo-world-radar');
if (radarBox) {
const mutated = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
if (d.id === state.playerId) continue;
const nd = state.nations[d.id];
if (!nd || isNationConquered(nd)) continue;
const dynName = getNationDisplayName(d.id);
if (dynName !== d.name) mutated.push({ id: d.id, base: d.name, dynName, ideo: nd.ideology });
}
radarBox.innerHTML = `
<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
<strong style="font-size:12.5px;color:#E9D5FF">📡 Radar des Régimes Transformés (${mutated.length})</strong>
<span style="font-size:11px;color:var(--text-muted)">Cliquez une nation pour la localiser sur l’atlas</span>
</div>
${mutated.length > 0 ? `<div class="regime-radar-list">${mutated.slice(0, 24).map(m => `<button type="button" class="regime-radar-chip" data-radar-jump="${escapeHTML(m.id)}" title="${escapeHTML(m.base)} → ${escapeHTML(m.dynName)} (${escapeHTML(IDEOLOGY_INFO[m.ideo]?.short || m.ideo)})"><span>${escapeHTML(m.dynName)}</span><span style="font-size:10px;color:${IDEOLOGY_INFO[m.ideo]?.color || '#93C5FD'}">${escapeHTML(IDEOLOGY_INFO[m.ideo]?.short || '')}</span></button>`).join('')}</div>` : `<div style="font-size:12px;color:var(--text-muted)">Aucune bascule de régime étrangère détectée pour le moment.</div>`}
`;
radarBox.querySelectorAll('[data-radar-jump]').forEach(b => {
b.onclick = () => {
SFX.click();
closeModal('modal-nation');
focusMapOnCountry(b.dataset.radarJump, true);
};
});
}
}
function shiftPlayerRegime(newRegime) {
if (state.regime === newRegime) return;
const prevRegime = state.regime;
const prevWasRadical = Boolean(IDEOLOGY_INFO[prevRegime]?.radical);
const nextIsRadical = Boolean(IDEOLOGY_INFO[newRegime]?.radical);
state.regime = newRegime;
state.orientation = newRegime;
const prevDisplayName = getPlayerDisplayName();
state.nations[state.playerId].ideology = newRegime;
syncNationIdeologicalName(state.playerId, newRegime);
if (typeof invalidateFlagCache === 'function') invalidateFlagCache();
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof syncPlayerStateConsistency === 'function') syncPlayerStateConsistency();
state.trophies.regimeSwitches++;
applyRegimeTheme();
if (newRegime === 'monarchie') {
SFX.election();
state.stats.bud = clamp(state.stats.bud - 8);
state.stats.pop = clamp(state.stats.pop + 8);
state.stats.arm = clamp(state.stats.arm + 5);
state.softPower = clamp((state.softPower || 40) + 10, 0, 100);
spawnShockwave(state.playerId, '#E5B94C', 145);
publishNewsArticle(
'RESTAURATION ROYALE',
`Sacre solennel : ${getPlayerDisplayName()} devient une Monarchie Souveraine`,
`Sous les acclamations et le faste de la Couronne, ${getLeaderTitle()} accède au trône et hisse le nouvel étendard royal. Les chancelleries s’adaptent à une diplomatie dynastique renouvelée.`,
true,
{ anthemCountryId: state.playerId, anthemIdeology: newRegime }
);
} else if (newRegime === 'fasciste') {
SFX.war();
state.stats.pop = clamp(state.stats.pop - 12);
state.stats.arm = clamp(state.stats.arm + 12);
applyDiplomaticMapFX({ US: -35 });
adjustDefconTension(8);
spawnShockwave(state.playerId, '#ef4444', 115);
} else if (newRegime === 'communiste') {
SFX.election();
state.stats.pop = clamp(state.stats.pop - 8);
state.stats.bud = clamp(state.stats.bud - 10);
state.stats.pouv = clamp(state.stats.pouv + 6);
applyDiplomaticMapFX({ CN: 20, RU: 16, US: -18 });
adjustDefconTension(4);
spawnShockwave(state.playerId, '#f97316', 115);
} else if (newRegime === 'anarchiste') {
SFX.diplomacy();
state.stats.pop = clamp(state.stats.pop - 6);
state.stats.bud = clamp(state.stats.bud - 8);
state.revolution.active = false;
adjustDefconTension(3);
spawnShockwave(state.playerId, '#eab308', 115);
} else if (prevWasRadical) {
SFX.good();
state.stats.bud = clamp(state.stats.bud - 10);
state.stats.pop = clamp(state.stats.pop + 5);
state.parliamentMajority = 54;
applyDiplomaticMapFX({ US: 18 });
adjustDefconTension(-4);
spawnShockwave(state.playerId, '#38bdf8', 115);
} else {
SFX.diplomacy();
state.stats.bud = clamp(state.stats.bud - 4);
state.stats.pop = clamp(state.stats.pop + 2);
state.parliamentMajority = 52;
spawnShockwave(state.playerId, IDEOLOGY_INFO[newRegime]?.color || '#38bdf8', 95);
}
const newDisplayName = getPlayerDisplayName();
const renameTxt = (newDisplayName !== prevDisplayName) ? ` (${prevDisplayName} devient « ${newDisplayName} »)` : '';
const msg = `MUTATION DU RÉGIME : ${newDisplayName} adopte le modèle ${IDEOLOGY_INFO[newRegime].label}${renameTxt} — nouveau drapeau national hissé !`;
setTicker(msg);
addChronicle(msg, 'ideology');
if (typeof recomputeCorporateIndex === 'function') {
const prevPts = state.corporate?.points;
if (state.corporate) {
const m = getCorporateIdeologyMode(newRegime);
state.corporate.confidence = clamp((state.corporate.confidence || 60) + m.confDelta * 4, 15, 100);
if (typeof applyIdeologyToCorporations === 'function') {
applyIdeologyToCorporations(newRegime, false);
} else if (newRegime === 'communiste') {
state.corporate.companies.forEach(c => { c.stateOwned = true; });
}
}
recomputeCorporateIndex(prevPts);
}
closeModal('modal-nation');
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.onPlayerRegimeChange(state.playerId, prevRegime, newRegime, 'Bascule de régime');
}
triggerIdeologicalShockwave(state.playerId, prevRegime, newRegime, prevWasRadical || nextIsRadical);
updateAllHUD();
}
function areIdeologiesAntagonistic(idA, idB) {
if (idA === idB) return false;
if (idA === 'monarchie' || idB === 'monarchie') {
const other = idA === 'monarchie' ? idB : idA;
return ['communiste', 'anarchiste', 'fasciste'].includes(other);
}
const radA = Boolean(IDEOLOGY_INFO[idA]?.radical);
const radB = Boolean(IDEOLOGY_INFO[idB]?.radical);
if (radA !== radB) {
if (((idA === 'gauche' || idA === 'extreme_gauche') && (idB === 'communiste' || idB === 'anarchiste')) ||
((idB === 'gauche' || idB === 'extreme_gauche') && (idA === 'communiste' || idA === 'anarchiste'))) return false;
if ((idA === 'souverainiste' && idB === 'fasciste') || (idB === 'souverainiste' && idA === 'fasciste')) return false;
return true;
}
if (radA && radB) return true;
return ((idA === 'gauche' || idA === 'extreme_gauche') && idB === 'souverainiste') ||
((idB === 'gauche' || idB === 'extreme_gauche') && idA === 'souverainiste') ||
(idA === 'extreme_gauche' && idB === 'droite') || (idB === 'extreme_gauche' && idA === 'droite');
}
function triggerIdeologicalShockwave(sourceId, oldIdeology, newIdeology, forceModal = false) {
const srcNation = state.nations[sourceId];
const srcDef = getCountryDef(sourceId);
if (!srcNation || !srcDef) return;
const isRadicalShift = Boolean(IDEOLOGY_INFO[newIdeology]?.radical);
const effects = [];
let playerBlocRiftRes = null;
if (isRadicalShift) {
adjustDefconTension(sourceId === state.playerId ? 6 : 4);
} else {
adjustDefconTension(-2);
}
if (typeof evaluateBlocIdeologicalExpulsion === 'function') {
const expRes = evaluateBlocIdeologicalExpulsion(sourceId, newIdeology);
if (expRes && expRes.effectObj) effects.unshift(expRes.effectObj);
if (sourceId === state.playerId && expRes && expRes.playerCanLeave) playerBlocRiftRes = expRes;
}
COUNTRIES_DEF.forEach(tDef => {
if (tDef.id === sourceId) return;
const tn = state.nations[tDef.id];
if (!tn || isNationConquered(tn)) return;
const isNeighbor = (srcDef.neighbors || []).includes(tDef.id);
const ant = areIdeologiesAntagonistic(newIdeology, tn.ideology);
const aligned = newIdeology === tn.ideology;
if (sourceId === state.playerId) {
if (ant) {
tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) - (isNeighbor ? 18 : 11));
if (tn.allyWithPlayer && !tn.vassalOf && (isRadicalShift || tn.relWithPlayer < 45)) {
tn.allyWithPlayer = false;
tn.hostileToPlayer = true;
effects.push({ icon: '💔', text: `${tn.name} rompt son alliance avec nous par incompatibilité idéologique.` });
}
} else if (aligned) {
tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) + 16);
tn.hostileToPlayer = false;
if (isNeighbor && !tn.allyWithPlayer && tn.relWithPlayer >= 72) {
tn.allyWithPlayer = true;
effects.push({ icon: '🤝', text: `${tn.name} s’aligne et rejoint spontanément notre axe diplomatique.` });
}
}
} else {
if (ant && srcNation.aiAllies && srcNation.aiAllies.includes(tDef.id)) {
srcNation.aiAllies = srcNation.aiAllies.filter(a => a !== tDef.id);
tn.aiAllies = (tn.aiAllies || []).filter(a => a !== sourceId);
effects.push({ icon: '⛓️‍💥', text: `Rupture de pacte : ${tn.name} quitte son alliance avec ${srcNation.name}.` });
} else if (aligned && tDef.id !== state.playerId && (!srcNation.aiAllies || !srcNation.aiAllies.includes(tDef.id)) && Math.random() < 0.35) {
if (!srcNation.aiAllies) srcNation.aiAllies = [];
srcNation.aiAllies.push(tDef.id);
if (!tn.aiAllies) tn.aiAllies = [];
if (!tn.aiAllies.includes(sourceId)) tn.aiAllies.push(sourceId);
effects.push({ icon: '🛡️', text: `Axe idéologique : ${tn.name} se rapproche de ${srcNation.name}.` });
}
}
if (isNeighbor && tDef.id !== state.playerId && !tn.vassalOf && isRadicalShift) {
tn.stability = clamp(tn.stability - 6);
if (tn.stability < 48 && tn.ideology !== newIdeology && Math.random() < 0.22) {
tn.ideology = newIdeology;
effects.push({ icon: '🌊', text: `Contagion frontalière : ${tn.name} bascule également vers le modèle ${IDEOLOGY_INFO[newIdeology].short} !` });
spawnShockwave(tDef.id, '#FF9F0A', 80);
if (typeof evaluateBlocIdeologicalExpulsion === 'function') {
const cExp = evaluateBlocIdeologicalExpulsion(tDef.id, newIdeology, { silentOnSurvive: true });
if (cExp && cExp.expelled && cExp.effectObj) effects.push(cExp.effectObj);
}
}
}
});
const waveColor = newIdeology === 'fasciste' ? '#FF453A' : newIdeology === 'communiste' ? '#FF9F0A' : newIdeology === 'anarchiste' ? '#FFD60A' : '#0A84FF';
spawnShockwave(sourceId, waveColor, 130);
const isMajor = forceModal || sourceId === state.playerId || srcDef.tier === 'superpuissance' || srcDef.tier === 'grande' || effects.length >= 2;
if (effects.length === 0) {
effects.push({ icon: '🌐', text: `L’équilibre des blocs mondiaux se reconfigure (DEFCON ${state.defcon}).` });
}
const headline = `ONDE DE CHOC (${srcNation.name}) : Bascule vers le régime ${IDEOLOGY_INFO[newIdeology].label} !`;
addChronicle(headline, 'ideology');
const isPlayerNeighbor = Boolean(srcDef && Array.isArray(srcDef.neighbors) && srcDef.neighbors.includes(state.playerId));
const isAiNotable = sourceId !== state.playerId && (
isMajor ||
srcNation.allyWithPlayer ||
srcNation.vassalOf === state.playerId ||
isPlayerNeighbor ||
(typeof isAtWarWithPlayer === 'function' && isAtWarWithPlayer(sourceId))
);
if (isAiNotable && state.started && !state.ended) {
publishNewsArticle(
'BASCULE IDÉOLOGIQUE',
`Changement de régime : ${srcNation.name} adopte le modèle ${IDEOLOGY_INFO[newIdeology].label}`,
`${srcNation.name} abandonne le régime ${IDEOLOGY_INFO[oldIdeology]?.label || oldIdeology} et hisse le drapeau ${IDEOLOGY_INFO[newIdeology].short}. ${effects[0] ? effects[0].text : 'Les chancelleries mondiales ajustent leur posture.'}`,
isMajor,
{ anthemCountryId: sourceId, anthemIdeology: newIdeology }
);
if (typeof IdeologyAudioManager !== 'undefined') {
IdeologyAudioManager.onAiRegimeChange(sourceId, oldIdeology, newIdeology);
}
}
if (isMajor && state.started && !state.ended) {
state.trophies.shockwavesSurvived++;
document.getElementById('shockwave-title').textContent = `🌐 Onde de Choc · ${srcNation.name}`;
document.getElementById('shockwave-desc').textContent =
`${srcNation.name} abandonne le modèle ${IDEOLOGY_INFO[oldIdeology]?.label || oldIdeology} et adopte le régime ${IDEOLOGY_INFO[newIdeology].label}. Les chancelleries mondiales réagissent immédiatement :`;
const listEl = document.getElementById('shockwave-effects');
const shockLeaveHtml = (playerBlocRiftRes && playerBlocRiftRes.blocName) ? `
<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:11px 13px;border-radius:14px;background:rgba(244,63,94,0.14);border:1px solid rgba(251,113,133,0.45);font-size:12.5px">
  <span style="color:#FECDD3">Sursis dans <strong>« ${escapeHTML(playerBlocRiftRes.blocName)} »</strong> (risque d’expulsion ${playerBlocRiftRes.chance} % — vote possible aux prochains sommets). Vous pouvez quitter la faction dès maintenant (avec répercussions) ou plus tard dans Blocs &amp; Coalitions.</span>
  <button type="button" class="btn-hud danger" id="btn-shockwave-leave-bloc">🚪 Quitter ${escapeHTML(playerBlocRiftRes.blocName)}</button>
</div>` : '';
listEl.innerHTML = shockLeaveHtml + effects.slice(0, 6).map(ef => `
<div style="display:flex;align-items:center;gap:10px;padding:10px 13px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);font-size:13px">
<span style="font-size:17px">${ef.icon}</span>
<span>${ef.text}</span>
</div>
          `).join('');
const swLeaveBtn = document.getElementById('btn-shockwave-leave-bloc');
if (swLeaveBtn) {
swLeaveBtn.onclick = () => {
closeModal('modal-shockwave');
if (typeof promptLeaveBlocWithRepercussions === 'function') promptLeaveBlocWithRepercussions();
};
}
openModal('modal-shockwave');
}
}
function renderCouncilSwitcherBar(activeId) {
const bar = document.getElementById('un-council-switcher');
if (!bar) return;
bar.innerHTML = '';
const makeTab = (id, htmlLabel, opts = {}) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'council-tab-btn' + (activeId === id ? ' active' : '') + (opts.locked ? ' locked' : '');
if (opts.title) b.title = opts.title;
if (opts.locked) b.setAttribute('aria-disabled', 'true');
b.innerHTML = `${htmlLabel}${opts.cd > 0 ? `<span class="council-tab-cd">(${opts.cd}t)</span>` : ''}`;
b.onclick = opts.onClick;
bar.appendChild(b);
};
makeTab('un', '<span>🏛️ ONU</span>', {
cd: state.unCooldown || 0,
onClick: () => openUNModal(true)
});
const unlockedList = [];
const lockedList = [];
CONTINENTAL_COUNCILS.forEach(c => {
const access = getNationCouncilAccess(state.playerId, c.id);
if (access.unlocked) unlockedList.push({ council: c, access });
else lockedList.push({ council: c, access });
});
unlockedList.sort((a, b) => (a.access.reason === 'native' ? 0 : 1) - (b.access.reason === 'native' ? 0 : 1));
unlockedList.forEach(({ council: c, access }) => {
const cd = (state.councilCooldowns && state.councilCooldowns[c.id]) || 0;
const pInf = computeCouncilTerritorialInfluence(state.playerId, c.id);
const presenceBadge = access.reason === 'conquest'
? `<span class="council-presence-badge">⚔️ Présence</span>`
: '';
const weightBadge = pInf.voteWeight > 1
? `<span class="council-tab-weight tabular" title="Votre poids territorial : ${pInf.voteWeight} voix (${pInf.zoneOwned} territoires)">×${pInf.voteWeight}</span>`
: '';
const terrNames = access.territories.slice(0, 3).map(tid => state.nations[tid]?.name || COUNTRIES_MAP[tid]?.name || tid).join(', ');
makeTab(c.id, `<span>${c.icon} ${c.shortName}</span>${weightBadge}${presenceBadge}`, {
cd,
title: access.reason === 'conquest'
? `Siège par présence territoriale (${terrNames}) · ${pInf.zoneOwned} terr. · ${pInf.voteWeight} voix`
: `Membre de droit (${c.continentLabel}) · ${pInf.zoneOwned} terr. · ${pInf.voteWeight} voix`,
onClick: () => openContinentalCouncilModal(c.id, true)
});
});
lockedList.forEach(({ council: c }) => {
const lockTip = `Verrouillé : contrôlez ou vassalisez au moins un territoire en ${c.continentLabel} pour obtenir un siège à ${c.name}.`;
makeTab(c.id, `<span>🔒 ${c.shortName}</span>`, {
locked: true,
title: lockTip,
onClick: () => {
SFX.bad();
setTicker(`🔒 ${lockTip}`);
renderCouncilSwitcherBar(c.id);
const members = getCouncilMembers(c.id);
const titleEl = document.getElementById('un-modal-title');
const descEl = document.getElementById('un-modal-desc');
const bodyEl = document.getElementById('un-modal-body');
if (titleEl) titleEl.textContent = `🔒 ${c.name} — Siège verrouillé`;
if (descEl) {
descEl.innerHTML =
`<strong style="color:${c.accent}">${c.continentLabel}</strong> · Siège : <strong>${c.seat}</strong> · ` +
`<strong>${members.length} États membres</strong> siègent actuellement.<br>` +
`<span style="font-size:12.5px;color:var(--text-muted)">${c.motto}</span>`;
}
if (bodyEl) {
bodyEl.innerHTML = `
<div style="padding:16px;border-radius:16px;background:rgba(255,255,255,0.05);border:1px dashed rgba(255,255,255,0.26);display:flex;flex-direction:column;gap:10px">
<div style="font-size:14px;font-weight:700;color:#f8fafc">🔒 Accès réservé aux puissances présentes en ${c.continentLabel}</div>
<p style="font-size:13px;color:#cbd5e1;line-height:1.5;margin:0">
                      ${getPlayerDisplayName()} ne contrôle actuellement aucun territoire en <strong>${c.continentLabel}</strong>.
                      Pour obtenir un siège et voter au sein de <strong>${c.name}</strong>, annexez, vassalisez ou partagez au moins un territoire de ce continent.
</p>
<div style="font-size:12px;color:#fde68a">
                      ⚔️ Si vous obtenez un siège par conquête ou vassalisation, vous le conserverez tant que vous garderez au moins un territoire sur ce continent.
</div>
</div>
<button type="button" class="btn-launch" id="btn-locked-back-un">🏛️ Retour à l’Assemblée Générale de l’ONU</button>
                `;
const backBtn = document.getElementById('btn-locked-back-un');
if (backBtn) backBtn.onclick = () => openUNModal(true);
}
}
});
});
}
function openUNModal(fromTabSwitch = false) {
if (!state.started || state.ended) return;
if (!fromTabSwitch) SFX.diplomacy();
else SFX.click();
renderCouncilSwitcherBar('un');
const rivals = getSortedRanking().filter(r =>
r.id !== state.playerId &&
!isNationConquered(r.nation) &&
!r.nation.allyWithPlayer &&
r.nation.vassalOf !== state.playerId
);
const topRival = rivals[0] || null;
const playerVassals = Object.values(state.nations).filter(n => n.vassalOf === state.playerId).length;
const playerAllies = Object.values(state.nations).filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
const livingTotal = Object.values(state.nations).filter(n => !isNationConquered(n)).length;
document.getElementById('un-modal-title').textContent = `🏛️ Assemblée Générale de l’ONU (${livingTotal} États)`;
document.getElementById('un-modal-desc').innerHTML =
`Rayonnement Culturel : <strong style="color:#64D2FF">${Math.round(state.softPower)}%</strong> · ` +
`Alliés : <strong>${playerAllies}</strong> · Vassaux : <strong>${playerVassals}</strong>. ` +
`Soumettez une résolution mondiale au vote souverain des États actifs, ou sélectionnez un Conseil Continental ci-dessus.`;
const body = document.getElementById('un-modal-body');
body.innerHTML = '';
if (state.unCooldown > 0) {
body.innerHTML = `
<div style="padding:14px;border-radius:14px;background:rgba(255,159,10,0.12);border:1px solid rgba(255,159,10,0.42);font-size:13px;color:#fde68a">
              ⏳ La prochaine session de l’Assemblée Générale de l’ONU sera disponible dans <strong>${state.unCooldown} tour(s)</strong>.
              Vous pouvez néanmoins convoquer l’un des <strong>5 Conseils Continentaux</strong> disponibles via les onglets ci-dessus.
</div>
          `;
openModal('modal-un');
return;
}
const resolutions = [
{
id: 'embargo',
title: topRival ? `🚫 Résolution d’Embargo Mondial contre ${topRival.name}` : '🚫 Résolution d’Embargo Commercial Ciblé',
desc: topRival
? `Isole économiquement ${topRival.name} (-14 % Économie & Budget cible, +2 Tension DEFCON) si la majorité vote Pour.`
: 'Aucune puissance rivale majeure disponible pour un embargo.',
disabled: !topRival || state.stats.bud < 4,
costBud: 4,
diffMod: -4,
applySuccess: () => {
if (!topRival) return;
const tn = state.nations[topRival.id];
tn.economy = clamp(tn.economy - 14);
tn.budget = clamp(tn.budget - 12);
tn.relWithPlayer = clamp((tn.relWithPlayer ?? 50) - 14);
tn.hostileToPlayer = true;
adjustDefconTension(4);
state.mapAnimations.push({ type: 'war', from: state.playerId, to: topRival.id, icons: ['🚫', '📜'], ttl: 240, maxTtl: 240 });
spawnShockwave(topRival.id, '#FF9F0A', 95);
addChronicle(`ONU : Embargo mondial adopté contre ${topRival.name} !`, 'diplomacy');
setTicker(`ONU : Résolution d’embargo adoptée contre ${topRival.name} !`);
}
},
{
id: 'peacekeepers',
title: '🕊️ Casques Bleus & Traité de Désescalade Mondiale',
desc: 'Réduit fortement la tension DEFCON, pacifie un conflit actif et renforce votre Rayonnement (+4 %). Coût : -4 % Budget.',
disabled: state.stats.bud < 4,
costBud: 4,
diffMod: 6,
applySuccess: () => {
adjustDefconTension(-18);
state.softPower = clamp(state.softPower + 4);
const aiWarIdx = state.wars.findIndex(w => w.isAIvsAI);
if (aiWarIdx >= 0) {
const ended = state.wars.splice(aiWarIdx, 1)[0];
recordWarConclusion(ended, 'un_ceasefire', null, 'Cessez-le-feu imposé par les Casques Bleus de l’ONU');
addChronicle(`ONU : Les Casques Bleus imposent un cessez-le-feu entre ${state.nations[ended.attacker].name} et ${state.nations[ended.defender].name}.`, 'diplomacy');
} else {
const defWar = state.wars.find(w => !w.isAIvsAI && w.defender === state.playerId);
if (defWar) {
if (defWar.tactical && Array.isArray(defWar.tactical.sectors)) {
defWar.tactical.sectors.forEach(sc => { sc.control = clamp((sc.control || 0) - 22, -95, 95); });
if (typeof syncWarProgressFromSectors === 'function') syncWarProgressFromSectors(defWar);
} else {
defWar.progress = Math.max(-95, (defWar.progress || 0) - 22);
}
}
addChronicle('ONU : Traité de désescalade adopté — forte baisse des tensions mondiales.', 'diplomacy');
}
spawnShockwave(state.playerId, '#30D158', 110);
setTicker('ONU : Résolution de paix et Casques Bleus adoptée à la majorité !');
}
},
{
id: 'stimulus',
title: '💶 Fonds Mondial de Relance Économique & Commerciale',
desc: 'Stimule les échanges mondiaux (+5 % PIB, +5 % Pouvoir d’achat, +3 % Rayonnement) contre -6 % Budget initial.',
disabled: state.stats.bud < 6,
costBud: 6,
diffMod: 4,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.pouv = clamp(state.stats.pouv + 5);
state.softPower = clamp(state.softPower + 3);
state.stats.pop = clamp(state.stats.pop + 2);
spawnShockwave(state.playerId, '#0A84FF', 100);
addChronicle('ONU : Plan de relance mondial adopté (+PIB, +Pouvoir d’achat).', 'good');
setTicker('ONU : Fonds de relance adopté — croissance mondiale stimulée !');
}
}
];
resolutions.forEach(res => {
const btn = document.createElement('button');
btn.className = 'choice-btn';
btn.disabled = res.disabled;
if (res.disabled) btn.style.opacity = '0.45';
btn.innerHTML = `<strong style="display:block;font-size:14px">${res.title}</strong><span style="font-size:12px;color:var(--text-muted)">${res.desc}</span>`;
btn.onclick = () => {
if (res.disabled) return;
state.stats.bud = clamp(state.stats.bud - res.costBud);
state.unCooldown = 6;
let votesFor = 0;
let votesAgainst = 0;
let abst = 0;
const voteItems = [];
COUNTRIES_DEF.forEach(d => {
const n = state.nations[d.id];
if (!n || isNationConquered(n)) return;
let vote = 'abst';
if (d.id === state.playerId || n.vassalOf === state.playerId || n.allyWithPlayer) {
vote = 'pour';
} else if (res.id === 'embargo' && topRival && d.id === topRival.id) {
vote = 'contre';
} else if (isAtWarWithPlayer(d.id) || n.hostileToPlayer) {
vote = 'contre';
} else {
const compat = getIdeologyCompatibility(n.ideology, d.id);
const rel = n.relWithPlayer ?? 50;
const unTraitBonus = (hasTrait('nz_pacific') ? 10 : hasTrait('fr_quai') ? 9 : (hasTrait('be_hub') || hasTrait('at_danube')) ? 6 : 0) + (state.spaceProgram?.completedStages?.includes('lunar') ? 15 : 0);
const score = (rel - 50) * 0.65 + (state.softPower - 45) * 0.5 + res.diffMod + unTraitBonus + (compat.tier === 'high' ? 14 : compat.tier === 'hostile' ? -18 : 0);
if (score >= 8) vote = 'pour';
else if (score <= -10) vote = 'contre';
}
if (vote === 'pour') votesFor++;
else if (vote === 'contre') votesAgainst++;
else abst++;
voteItems.push({ id: d.id, name: n.name, vote });
});
const passed = votesFor > votesAgainst;
if (passed) {
SFX.victory();
state.trophies.unResolutionsPassed++;
res.applySuccess();
} else {
SFX.bad();
addChronicle(`ONU : Résolution rejetée (${votesFor} Pour / ${votesAgainst} Contre).`, 'danger');
setTicker(`ONU : Échec diplomatique — votre résolution est repoussée (${votesFor} vs ${votesAgainst}).`);
}
renderCouncilSwitcherBar('un');
body.innerHTML = `
<div style="padding:14px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid ${passed ? 'rgba(48,209,88,0.55)' : 'rgba(255,69,58,0.55)'}">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
<strong style="font-size:15px;color:${passed ? '#6ee78f' : '#ff6961'}">${passed ? '✓ RÉSOLUTION ADOPTÉE' : '✕ RÉSOLUTION REJETÉE'}</strong>
<span class="tabular" style="font-size:13px;font-weight:700">Pour : ${votesFor} · Contre : ${votesAgainst} · Abst. : ${abst}</span>
</div>
<div class="un-votes-grid" style="margin-top:8px">
                  ${voteItems.map(v => {
const col = v.vote === 'pour' ? '#30D158' : v.vote === 'contre' ? '#FF453A' : '#94a3b8';
const lbl = v.vote === 'pour' ? 'Pour' : v.vote === 'contre' ? 'Contre' : 'Abst.';
return `<span style="font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(15,23,42,0.75);border:1px solid ${col}66;color:${col}">${v.name} · ${lbl}</span>`;
}).join('')}
</div>
</div>
<button class="btn-launch" id="btn-un-done">Retour au Planisphère</button>
            `;
document.getElementById('btn-un-done').onclick = () => {
closeModal('modal-un');
updateAllHUD();
};
updateAllHUD();
};
body.appendChild(btn);
});
openModal('modal-un');
}
function buildContinentalCouncilResolutions(council, members) {
const boostMembersRel = (delta) => {
members.forEach(d => {
if (d.id === state.playerId) return;
const n = state.nations[d.id];
if (n && !isNationConquered(n)) {
n.relWithPlayer = clamp((n.relWithPlayer ?? 50) + delta, 0, 100);
}
});
};
const pacifyRegionalWar = (label) => {
const memberSet = new Set(members.map(d => d.id));
const idx = state.wars.findIndex(w => w.isAIvsAI && (memberSet.has(w.attacker) || memberSet.has(w.defender)));
if (idx >= 0) {
const ended = state.wars.splice(idx, 1)[0];
recordWarConclusion(ended, 'un_ceasefire', null, `Cessez-le-feu négocié par ${label}`);
return `Cessez-le-feu imposé entre ${state.nations[ended.attacker]?.name || ended.attacker} et ${state.nations[ended.defender]?.name || ended.defender}`;
}
return null;
};
const boostActiveResearch = () => {
if (state.research && state.research.active && state.research.active.monthsLeft > 1) {
state.research.active.monthsLeft = Math.max(1, state.research.active.monthsLeft - 1);
showToast('Coopération R&D', `Recherche active accélérée (-1 mois · ${state.research.active.monthsLeft}m restants).`, 'good', '🔬');
return true;
}
return false;
};
if (council.id === 'union_africaine') {
return [
{
id: 'ua_zlecaf',
title: '🚂 Corridor Transafricain & Marché ZLECAf',
desc: 'Accélère le libre-échange continental (+4 % PIB, +3 % Pouvoir d’achat, +3 % Rayonnement, +6 relations Afrique). Coût : -4 % Budget.',
costBud: 4,
diffMod: 6,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 4);
state.stats.pouv = clamp(state.stats.pouv + 3);
state.softPower = clamp(state.softPower + 3);
boostMembersRel(6);
spawnShockwave(council.shockXY, council.accent, 115);
addChronicle('Union africaine : Corridor ZLECAf adopté à Addis-Abeba (+PIB, +relations africaines).', 'diplomacy');
setTicker('UNION AFRICAINE : Accord commercial ZLECAf adopté à la majorité !');
}
},
{
id: 'ua_peace',
title: '🛡️ Force Africaine en Attente (Paix & Stabilité)',
desc: 'Pacifie un conflit africain actif (ou -12 tension DEFCON), +3 % Armée et +5 relations avec les États africains. Coût : -4 % Budget.',
costBud: 4,
diffMod: 5,
applySuccess: () => {
const msg = pacifyRegionalWar("l'Union africaine");
adjustDefconTension(-12);
state.stats.arm = clamp(state.stats.arm + 3);
boostMembersRel(5);
spawnShockwave(council.shockXY, '#30D158', 110);
addChronicle(`Union africaine : ${msg || 'Déploiement de stabilisation continentale approuvé (-DEFCON, +Armée)'}.`, 'diplomacy');
setTicker('UNION AFRICAINE : Force Africaine en Attente mobilisée pour la paix !');
}
},
{
id: 'ua_minerals',
title: '⛏️ Charte Africaine des Minerais Stratégiques',
desc: 'Valorise terres rares, cobalt et énergie africaine (+6 % Budget net, +3 % PIB, +2 % Rayonnement). Coût : -5 % Budget initial.',
costBud: 5,
diffMod: 1,
applySuccess: () => {
state.stats.bud = clamp(state.stats.bud + 11);
state.stats.pib = clamp(state.stats.pib + 3);
state.softPower = clamp(state.softPower + 2);
boostMembersRel(4);
spawnShockwave(council.shockXY, '#FFD60A', 110);
addChronicle('Union africaine : Charte des minerais stratégiques votée (+Budget, +PIB).', 'good');
setTicker('UNION AFRICAINE : Pacte des minerais stratégiques adopté !');
}
}
];
}
if (council.id === 'conseil_europe') {
return [
{
id: 'coe_strasbourg',
title: '⚖️ Charte de Strasbourg & Rayonnement Démocratique',
desc: 'Renforce la légitimité et l’influence culturelle (+5 % Rayonnement, +4 % Popularité, +6 relations Europe). Coût : -3 % Budget.',
costBud: 3,
diffMod: 6,
applySuccess: () => {
state.softPower = clamp(state.softPower + 5);
state.stats.pop = clamp(state.stats.pop + 4);
boostMembersRel(6);
spawnShockwave(council.shockXY, council.accent, 110);
addChronicle("Conseil de l'Europe : Charte de Strasbourg adoptée (+Rayonnement, +Popularité, +relations Europe).", 'diplomacy');
setTicker("CONSEIL DE L'EUROPE : Charte de Strasbourg adoptée à la majorité !");
}
},
{
id: 'coe_industry',
title: '🔬 Pacte Industriel & Souveraineté Technologique',
desc: 'Coopération industrielle européenne (+5 % PIB, +3 % Pouvoir d’achat, -1 tour sur la R&D en cours). Coût : -5 % Budget.',
costBud: 5,
diffMod: 3,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.pouv = clamp(state.stats.pouv + 3);
const sped = boostActiveResearch();
boostMembersRel(4);
spawnShockwave(council.shockXY, '#64D2FF', 110);
addChronicle(`Conseil de l'Europe : Pacte industriel européen voté (+PIB${sped ? ', R&D accélérée' : ''}).`, 'good');
setTicker("CONSEIL DE L'EUROPE : Pacte de souveraineté technologique adopté !");
}
},
{
id: 'coe_security',
title: '🛡️ Architecture Européenne de Sécurité Collective',
desc: 'Coordonne la dissuasion continentale (+5 % Armée, -10 tension DEFCON, +4 relations Europe). Coût : -5 % Budget.',
costBud: 5,
diffMod: 1,
applySuccess: () => {
const msg = pacifyRegionalWar("le Conseil de l'Europe");
state.stats.arm = clamp(state.stats.arm + 5);
adjustDefconTension(-10);
boostMembersRel(4);
spawnShockwave(council.shockXY, '#0A84FF', 115);
addChronicle(`Conseil de l'Europe : ${msg || 'Bouclier de sécurité collective adopté (+Armée, -DEFCON)'}.`, 'diplomacy');
setTicker("CONSEIL DE L'EUROPE : Pacte de sécurité collective adopté !");
}
}
];
}
if (council.id === 'oea') {
return [
{
id: 'oea_trade',
title: '🚢 Sommet Panaméricain de Libre-Échange',
desc: 'Relie Amérique du Nord, Caraïbes et Amérique du Sud (+4 % PIB, +4 % Pouvoir d’achat, +6 relations Amérique). Coût : -4 % Budget.',
costBud: 4,
diffMod: 5,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 4);
state.stats.pouv = clamp(state.stats.pouv + 4);
boostMembersRel(6);
spawnShockwave(council.shockXY, council.accent, 115);
addChronicle('OEA : Sommet panaméricain de libre-échange adopté à Washington (+PIB, +Pouvoir d’achat).', 'good');
setTicker('OEA : Accord commercial panaméricain adopté à la majorité !');
}
},
{
id: 'oea_tiar',
title: '🕊️ Traité Interaméricain de Stabilité (TIAR)',
desc: 'Pacifie un conflit américain actif (ou -12 tension DEFCON), +4 % Armée et +3 % Popularité. Coût : -4 % Budget.',
costBud: 4,
diffMod: 5,
applySuccess: () => {
const msg = pacifyRegionalWar("l'Organisation des États américains");
adjustDefconTension(-12);
state.stats.arm = clamp(state.stats.arm + 4);
state.stats.pop = clamp(state.stats.pop + 3);
boostMembersRel(5);
spawnShockwave(council.shockXY, '#30D158', 110);
addChronicle(`OEA : ${msg || 'Traité Interaméricain de stabilité voté (-DEFCON, +Armée)'}.`, 'diplomacy');
setTicker('OEA : Traité Interaméricain de stabilité adopté !');
}
},
{
id: 'oea_energy',
title: '🌿 Pacte Hémisphérique Énergie & Amazonie',
desc: 'Sécurise énergie et matières premières (+4 % Budget net, +4 % Rayonnement, met fin à une crise énergétique). Coût : -4 % Budget.',
costBud: 4,
diffMod: 4,
applySuccess: () => {
state.stats.bud = clamp(state.stats.bud + 8);
state.softPower = clamp(state.softPower + 4);
if (state.energyCrisis && state.energyCrisis.active) {
state.energyCrisis.active = false;
state.energyCrisis.turnsLeft = 0;
}
boostMembersRel(5);
spawnShockwave(council.shockXY, '#30D158', 110);
addChronicle('OEA : Pacte énergétique et écologique hémisphérique adopté (+Budget, +Rayonnement).', 'good');
setTicker('OEA : Pacte Hémisphérique Énergie & Amazonie adopté !');
}
}
];
}
if (council.id === 'dialogue_asiatique') {
return [
{
id: 'acd_corridor',
title: '⚡ Corridor Énergétique & Routes Commerciales d’Asie',
desc: 'Connecte pôles asiatiques et Moyen-Orient (+5 % PIB, +4 % Budget net, +6 relations Asie & Moyen-Orient). Coût : -5 % Budget.',
costBud: 5,
diffMod: 4,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 5);
state.stats.bud = clamp(state.stats.bud + 9);
boostMembersRel(6);
spawnShockwave(council.shockXY, council.accent, 120);
addChronicle('Dialogue de coopération asiatique : Corridor économique & énergétique adopté (+PIB, +Budget).', 'good');
setTicker('DIALOGUE ASIATIQUE : Corridor énergétique panasiatique adopté !');
}
},
{
id: 'acd_tech',
title: '💻 Alliance Asiatique Semi-Conducteurs & IA',
desc: 'Stimule l’innovation manufacturière (+4 % PIB, +4 % Pouvoir d’achat, +3 % Rayonnement, -1 tour R&D). Coût : -5 % Budget.',
costBud: 5,
diffMod: 3,
applySuccess: () => {
state.stats.pib = clamp(state.stats.pib + 4);
state.stats.pouv = clamp(state.stats.pouv + 4);
state.softPower = clamp(state.softPower + 3);
const sped = boostActiveResearch();
boostMembersRel(4);
spawnShockwave(council.shockXY, '#64D2FF', 115);
addChronicle(`Dialogue de coopération asiatique : Alliance Semi-Conducteurs & IA votée${sped ? ' (R&D accélérée)' : ''}.`, 'good');
setTicker('DIALOGUE ASIATIQUE : Alliance Semi-Conducteurs & IA adoptée !');
}
},
{
id: 'acd_security',
title: '🕊️ Forum de Sécurité Panasiatique & Détroits',
desc: 'Pacifie un conflit asiatique actif (ou -14 tension DEFCON), +4 % Armée et +5 relations régionales. Coût : -4 % Budget.',
costBud: 4,
diffMod: 4,
applySuccess: () => {
const msg = pacifyRegionalWar('le Dialogue de coopération asiatique');
adjustDefconTension(-14);
state.stats.arm = clamp(state.stats.arm + 4);
boostMembersRel(5);
spawnShockwave(council.shockXY, '#30D158', 115);
addChronicle(`Dialogue de coopération asiatique : ${msg || 'Accord de désescalade panasiatique adopté (-DEFCON, +Armée)'}.`, 'diplomacy');
setTicker('DIALOGUE ASIATIQUE : Forum de sécurité panasiatique adopté !');
}
}
];
}
return [
{
id: 'pif_blue',
title: '🌊 Pacte Bleu & Souveraineté Maritime du Pacifique',
desc: 'Sécurise les zones économiques maritimes (+4 % Budget net, +4 % Rayonnement, +8 relations Océanie). Coût : -3 % Budget.',
costBud: 3,
diffMod: 6,
applySuccess: () => {
state.stats.bud = clamp(state.stats.bud + 7);
state.softPower = clamp(state.softPower + 4);
boostMembersRel(8);
spawnShockwave(council.shockXY, council.accent, 115);
addChronicle('Forum des îles du Pacifique : Pacte Bleu maritime adopté à Suva (+Budget, +Rayonnement, +relations Océanie).', 'diplomacy');
setTicker('FORUM DU PACIFIQUE : Pacte Bleu maritime adopté à la majorité !');
}
},
{
id: 'pif_patrol',
title: '⚓ Patrouilles Conjointes & Sécurité Indo-Pacifique',
desc: 'Renforce la projection navale (+5 % Armée, -10 tension DEFCON, +5 relations Océanie). Coût : -4 % Budget.',
costBud: 4,
diffMod: 4,
applySuccess: () => {
const msg = pacifyRegionalWar('le Forum des îles du Pacifique');
state.stats.arm = clamp(state.stats.arm + 5);
adjustDefconTension(-10);
boostMembersRel(5);
spawnShockwave(council.shockXY, '#0A84FF', 110);
addChronicle(`Forum des îles du Pacifique : ${msg || 'Patrouilles navales conjointes approuvées (+Armée, -DEFCON)'}.`, 'diplomacy');
setTicker('FORUM DU PACIFIQUE : Pacte de sécurité indo-pacifique adopté !');
}
},
{
id: 'pif_climate',
title: '☀️ Fonds Climatique & Résilience des Archipels',
desc: 'Solidarité insulaire face à la montée des eaux (+5 % Popularité, +4 % Pouvoir d’achat, +4 % Rayonnement). Coût : -3 % Budget.',
costBud: 3,
diffMod: 7,
applySuccess: () => {
state.stats.pop = clamp(state.stats.pop + 5);
state.stats.pouv = clamp(state.stats.pouv + 4);
state.softPower = clamp(state.softPower + 4);
boostMembersRel(7);
spawnShockwave(council.shockXY, '#30D158', 110);
addChronicle('Forum des îles du Pacifique : Fonds climatique adopté (+Popularité, +Pouvoir d’achat, +Rayonnement).', 'good');
setTicker('FORUM DU PACIFIQUE : Fonds de résilience des archipels adopté !');
}
}
];
}
function openContinentalCouncilModal(councilId, fromTabSwitch = false) {
if (!state.started || state.ended) return;
const council = CONTINENTAL_COUNCILS_MAP[councilId];
if (!council) return;
const access = getNationCouncilAccess(state.playerId, council.id);
if (!access.unlocked) {
SFX.bad();
setTicker(`🔒 ${council.name} verrouillé : contrôlez ou vassalisez au moins un territoire en ${council.continentLabel} pour y siéger.`);
openUNModal(true);
return;
}
if (!fromTabSwitch) SFX.diplomacy();
else SFX.click();
renderCouncilSwitcherBar(council.id);
const members = getCouncilMembers(council.id);
const cd = (state.councilCooldowns && state.councilCooldowns[council.id]) || 0;
const alliedInCouncil = members.filter(d => {
const n = state.nations[d.id];
return d.id !== state.playerId && n && (n.allyWithPlayer || n.vassalOf === state.playerId);
}).length;
const terrNamesList = access.territories
.slice(0, 3)
.map(tid => state.nations[tid]?.name || COUNTRIES_MAP[tid]?.name || tid)
.join(', ') + (access.territories.length > 3 ? ` (+${access.territories.length - 3})` : '');
const infRank = getCouncilInfluenceRanking(council.id, members);
const playerEntry = infRank.byId[state.playerId];
const pInf = playerEntry ? playerEntry.inf : computeCouncilTerritorialInfluence(state.playerId, council.id);
const pRankNum = playerEntry ? playerEntry.rank : members.length;
const pVoteShare = playerEntry ? playerEntry.voteSharePct : 0;
const totalModSign = pInf.influenceMod >= 0 ? `+${pInf.influenceMod}` : `${pInf.influenceMod}`;
const top3Html = infRank.list.slice(0, 3).map((e, i) =>
`<strong style="color:${e.id === state.playerId ? '#64D2FF' : '#e2e8f0'}">#${i + 1} ${escapeHTML(e.name)}</strong> (${e.inf.zoneOwned} terr. · ${e.inf.voteWeight}v)`
).join(' · ');
const influenceCardHtml = `
<div class="council-influence-card">
<div class="council-inf-top">
<span class="council-inf-badge" style="color:${pInf.tierColor};border-color:${pInf.tierColor}66;background:${pInf.tierColor}1a">${pInf.tierLabel} · Rang #${pRankNum} / ${infRank.list.length}</span>
<span style="font-size:11px;color:var(--text-muted)">Influence liée à votre contrôle territorial en ${council.continentLabel}</span>
</div>
<div class="council-inf-metrics">
<div class="council-inf-stat">
<small>Territoires détenus</small>
<strong class="tabular">${pInf.zoneOwned} / ${pInf.totalZoneTerritories} <span style="font-size:11px;color:#93c5fd">(${pInf.sharePct}%)</span></strong>
</div>
<div class="council-inf-stat">
<small>Poids de vote</small>
<strong class="tabular" style="color:#64D2FF">${pInf.voteWeight} voix <span style="font-size:11px;color:#cbd5e1">/ ${infRank.totalVotes} (${pVoteShare}%)</span></strong>
</div>
<div class="council-inf-stat">
<small>Persuasion diplo.</small>
<strong class="tabular" style="color:${pInf.influenceMod >= 0 ? '#6ee78f' : '#fca5a5'}">${totalModSign} pts${access.reason === 'conquest' && pInf.conquestPenalty < 0 ? ` <span style="font-size:10.5px;color:#fde68a">(${pInf.conquestPenalty} méfiance)</span>` : ''}</strong>
</div>
</div>
<div class="council-inf-bar-track">
<div class="council-inf-bar-fill" style="width:${Math.max(4, Math.min(100, Math.round(pVoteShare * 2.2)))}%;background:linear-gradient(90deg, ${council.accent}, ${pInf.tierColor})"></div>
</div>
<div class="council-inf-leaders">
<span>Puissances territoriales : ${top3Html}</span>
</div>
</div>
        `;
document.getElementById('un-modal-title').textContent = `${council.icon} ${council.name} (${members.length} États · ${infRank.totalVotes} voix)`;
if (access.reason === 'native') {
document.getElementById('un-modal-desc').innerHTML =
`<strong style="color:#6ee78f">Membre de droit (${council.continentLabel})</strong> · <strong>${members.length} États membres</strong> · ` +
`Siège : <strong>${council.seat}</strong> · Alliés/Vassaux : <strong>${alliedInCouncil}</strong>.<br>` +
`<span style="font-size:12.5px;color:var(--text-muted)">${council.motto}</span>` +
influenceCardHtml;
} else {
document.getElementById('un-modal-desc').innerHTML =
`<strong style="color:${council.accent}">${council.continentLabel}</strong> · Siège : <strong>${council.seat}</strong> · ` +
`<strong>${members.length} États membres</strong> · Alliés/Vassaux : <strong>${alliedInCouncil}</strong>.` +
`<div class="council-conquest-banner">⚔️ Siège obtenu par présence territoriale (<strong>${terrNamesList}</strong>). Plus vous contrôlez de territoires en ${council.continentLabel}, plus vos voix augmentent et la méfiance locale recule (${pInf.conquestPenalty === 0 ? 'méfiance levée ✓' : `méfiance actuelle : ${pInf.conquestPenalty}`}).</div>` +
influenceCardHtml;
}
const body = document.getElementById('un-modal-body');
body.innerHTML = '';
if (cd > 0) {
body.innerHTML = `
<div style="padding:14px;border-radius:14px;background:rgba(255,159,10,0.12);border:1px solid rgba(255,159,10,0.42);font-size:13px;color:#fde68a">
              ⏳ Le prochain sommet de <strong>${council.name}</strong> ouvrira dans <strong>${cd} tour(s)</strong>.
              Sélectionnez une autre assemblée disponible dans la barre ci-dessus.
</div>
          `;
openModal('modal-un');
return;
}
if (members.length === 0) {
body.innerHTML = `
<div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);font-size:13px;color:#cbd5e1">
              Aucun État souverain actif ne siège actuellement dans ce conseil.
</div>
          `;
openModal('modal-un');
return;
}
const resolutions = buildContinentalCouncilResolutions(council, members);
resolutions.forEach(res => {
const disabled = state.stats.bud < res.costBud;
const btn = document.createElement('button');
btn.className = 'choice-btn';
btn.disabled = disabled;
if (disabled) btn.style.opacity = '0.45';
btn.innerHTML = `<strong style="display:block;font-size:14px">${res.title}</strong><span style="font-size:12px;color:var(--text-muted)">${res.desc}</span>`;
btn.onclick = () => {
if (disabled) return;
state.stats.bud = clamp(state.stats.bud - res.costBud);
if (!state.councilCooldowns) state.councilCooldowns = {};
state.councilCooldowns[council.id] = 5;
let votesFor = 0;
let votesAgainst = 0;
let abst = 0;
const voteItems = [];
members.forEach(d => {
const n = state.nations[d.id];
if (!n || isNationConquered(n)) return;
const voterInf = infRank.byId[d.id]?.inf || computeCouncilTerritorialInfluence(d.id, council.id);
const weight = Math.max(1, voterInf.voteWeight || 1);
let vote = 'abst';
if (d.id === state.playerId || n.vassalOf === state.playerId || n.allyWithPlayer) {
vote = 'pour';
} else if (isAtWarWithPlayer(d.id) || n.hostileToPlayer) {
vote = 'contre';
} else {
const compat = getIdeologyCompatibility(n.ideology, d.id);
const rel = n.relWithPlayer ?? 50;
const isVoterNative = Boolean(COUNTRIES_MAP[d.id] && council.continents.includes(COUNTRIES_MAP[d.id].continent));
const memberBonus = access.reason === 'native'
? 6
: (isVoterNative ? pInf.conquestPenalty : 0);
const terrInfluenceBonus = pInf.influenceMod;
const rivalPushback = voterInf.zoneOwned > pInf.zoneOwned + 2 ? -5 : 0;
const traitBonus = hasTrait('nz_pacific') ? 10 : hasTrait('fr_quai') ? 8 : (hasTrait('be_hub') || hasTrait('at_danube')) ? 6 : 0;
const score = (rel - 50) * 0.65 + (state.softPower - 44) * 0.45 + res.diffMod + memberBonus + terrInfluenceBonus + rivalPushback + traitBonus + (compat.tier === 'high' ? 14 : compat.tier === 'hostile' ? -16 : 0);
if (score >= 6) vote = 'pour';
else if (score <= -10) vote = 'contre';
}
if (vote === 'pour') votesFor += weight;
else if (vote === 'contre') votesAgainst += weight;
else abst += weight;
voteItems.push({ id: d.id, name: d.id === state.playerId ? getPlayerDisplayName() : n.name, vote, weight });
});
const passed = votesFor > votesAgainst;
if (passed) {
SFX.victory();
state.trophies.unResolutionsPassed++;
res.applySuccess();
} else {
SFX.bad();
addChronicle(`${council.name} : Résolution rejetée (${votesFor} Pour / ${votesAgainst} Contre).`, 'danger');
setTicker(`${council.name.toUpperCase()} : Résolution repoussée (${votesFor} Pour / ${votesAgainst} Contre).`);
}
renderCouncilSwitcherBar(council.id);
body.innerHTML = `
<div style="padding:14px;border-radius:16px;background:rgba(255,255,255,0.06);border:1px solid ${passed ? 'rgba(48,209,88,0.55)' : 'rgba(255,69,58,0.55)'}">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
<strong style="font-size:15px;color:${passed ? '#6ee78f' : '#ff6961'}">${passed ? `✓ ADOPTÉE PAR ${council.name.toUpperCase()}` : `✕ REJETÉE PAR ${council.name.toUpperCase()}`}</strong>
<span class="tabular" style="font-size:13px;font-weight:700">Voix Pour : ${votesFor} · Contre : ${votesAgainst} · Abst. : ${abst}</span>
</div>
<div style="font-size:11.5px;color:#cbd5e1;margin-bottom:6px">Votre poids territorial dans ce vote : <strong style="color:#64D2FF">${pInf.voteWeight} voix</strong> (${pInf.zoneOwned} terr. en ${council.continentLabel}) · Influence diplo. : <strong>${totalModSign}</strong></div>
<div class="un-votes-grid" style="margin-top:8px">
                  ${voteItems.map(v => {
const col = v.vote === 'pour' ? '#30D158' : v.vote === 'contre' ? '#FF453A' : '#94a3b8';
const lbl = v.vote === 'pour' ? 'Pour' : v.vote === 'contre' ? 'Contre' : 'Abst.';
const wTag = v.weight > 1 ? ` (×${v.weight})` : '';
return `<span style="font-size:11px;padding:4px 9px;border-radius:999px;background:rgba(15,23,42,0.75);border:1px solid ${col}66;color:${col}">${escapeHTML(v.name)}${wTag} · ${lbl}</span>`;
}).join('')}
</div>
</div>
<button class="btn-launch" id="btn-un-done">Retour au Planisphère</button>
            `;
document.getElementById('btn-un-done').onclick = () => {
closeModal('modal-un');
updateAllHUD();
};
updateAllHUD();
};
body.appendChild(btn);
});
openModal('modal-un');
}
function openNuclearCrisisModal() {
if (typeof openDefconNuclearCrisisModal === 'function') {
return openDefconNuclearCrisisModal();
}
}
function triggerFourYearCycle() {
if (state.regime === 'fasciste') {
addChronicle('Échéance des 4 ans : le Régime Fasciste maintient la suppression de toute consultation électorale.', 'ideology');
setTicker('RÉGIME : Les élections quadriennales sont suspendues par décret du Guide Suprême.');
drawNextCard();
return;
}
SFX.election();
const isMonarch = state.regime === 'monarchie';
const isComm = state.regime === 'communiste';
const isAnarch = state.regime === 'anarchiste';
const title = isMonarch
? '👑 Jubilé Royal & Pacte Dynastique — Bilan de 4 Ans'
: isComm
? 'Congrès du Comité Central — Renouvellement'
: isAnarch
? 'Congrès des Assemblées Populaires'
: 'Soirée Électorale Nationale — Bilan de 4 Ans';
document.getElementById('el-title').textContent = title;
document.getElementById('el-desc').textContent = isMonarch
? 'Les États Généraux et la nation célèbrent le Jubilé de la Couronne. Le prestige dynastique et la prospérité scellent la fidélité du royaume.'
: isComm
? 'Le Comité Central évalue la stabilité ouvrière, le pouvoir d’achat et la puissance de l’État.'
: isAnarch
? 'Les Assemblées Populaires débattent du maintien du mandat fédératif.'
: 'Les bureaux de vote ouvrent dans tout le pays. Un score supérieur à 50 % est requis pour conserver le pouvoir.';
const resBox = document.getElementById('el-result-box');
resBox.style.display = 'none';
const choicesEl = document.getElementById('el-choices');
choicesEl.innerHTML = '';
const pitches = isMonarch
? [
{ text: 'Proclamer une Charte Royale des libertés et du mécénat', bonus: (state.stats.pop + (state.softPower || 40)) * 0.05 },
{ text: 'Déployer la Garde Royale et célébrer la grandeur de l’Empire', bonus: (state.stats.arm + state.stats.pib) * 0.05 },
{ text: 'Accorder une remise fiscale exceptionnelle pour le Jubilé', bonus: 6 }
]
: [
{ text: 'Défendre le bilan économique et la souveraineté nationale', bonus: (state.stats.pib + state.stats.arm) * 0.04 },
{ text: 'Promettre un grand pacte social et la protection du pouvoir d’achat', bonus: (state.stats.pouv + state.stats.pop) * 0.04 },
{ text: 'Appeler à l’unité nationale face aux bouleversements mondiaux', bonus: 4 }
];
pitches.forEach(p => {
const btn = document.createElement('button');
btn.className = 'choice-btn';
btn.textContent = p.text;
btn.onclick = () => {
choicesEl.innerHTML = '';
resBox.style.display = 'block';
const rawScore = isMonarch
? 22 + state.stats.pop * 0.34 + (state.softPower || 40) * 0.26 + state.stats.pib * 0.16 + p.bonus
: isAnarch
? 26 + state.stats.pop * 0.36 + state.stats.pouv * 0.24 + p.bonus
: isComm
? 18 + state.stats.pouv * 0.38 + state.stats.arm * 0.24 + state.stats.pop * 0.18 + p.bonus
: state.stats.pop * 0.56 + state.stats.pouv * 0.24 + state.stats.pib * 0.16 + p.bonus;
const finalPct = Math.max(18, Math.min(88, Math.round(rawScore)));
let cur = 0;
if (window._electionScoreTimer) {
clearInterval(window._electionScoreTimer);
window._electionScoreTimer = null;
}
window._electionScoreTimer = setInterval(() => {
cur = Math.min(finalPct, cur + 3);
document.getElementById('el-result-score').textContent = `${cur}%`;
document.getElementById('el-result-bar').style.width = `${cur}%`;
if (cur >= finalPct) {
clearInterval(window._electionScoreTimer);
window._electionScoreTimer = null;
const won = finalPct > 50;
const verdictEl = document.getElementById('el-result-verdict');
const contBtn = document.createElement('button');
contBtn.className = 'btn-launch';
contBtn.style.marginTop = '12px';
if (won) {
SFX.victory();
state.trophies.electionsWon++;
spawnShockwave(state.playerId, '#10b981', 105);
verdictEl.textContent = `Victoire (${finalPct} %) ! Votre légitimité est reconduite (+4 % Popularité, +2 Soft Power) pour un nouveau cycle de 4 ans.`;
verdictEl.style.color = '#6ee7b7';
contBtn.textContent = 'Poursuivre le Mandat';
contBtn.onclick = () => {
closeModal('modal-election');
if (!IDEOLOGY_INFO[state.regime]?.radical) {
state.parliamentMajority = clamp(Math.max(state.parliamentMajority || 50, finalPct), 52, 82);
}
state.stats.pop = clamp(state.stats.pop + 4);
state.softPower = clamp((state.softPower || 40) + 2, 0, 100);
addChronicle(`Mandat reconduit à l’issue du scrutin (${finalPct} %) : élan de légitimité (+4 % Pop, +2 Soft Power).`, 'good');
drawNextCard();
updateAllHUD();
};
} else {
SFX.bad();
verdictEl.textContent = `Revers électoral (${finalPct} %). L’opposition impose une coalition d’alternance : vous poursuivez la campagne en cohabitation.`;
verdictEl.style.color = '#fde047';
contBtn.textContent = 'Poursuivre en Cohabitation';
contBtn.onclick = () => {
closeModal('modal-election');
state.parliamentMajority = 45;
state.stats.pop = clamp(state.stats.pop + 12);
state.stats.pouv = clamp(state.stats.pouv + 4);
state.stats.bud = clamp(state.stats.bud - 4);
addChronicle(`Alternance politique (${finalPct} %) : un gouvernement de coalition est formé pour un nouveau cycle de 4 ans.`, 'policy');
setTicker(`ALTERNANCE : Gouvernement de coalition formé (${finalPct} %), la campagne se poursuit.`);
drawNextCard();
updateAllHUD();
};
}
choicesEl.appendChild(contBtn);
}
}, 25);
};
choicesEl.appendChild(btn);
});
openModal('modal-election');
}
function computeRegimeEpithet(victory, pRank, owned) {
const contCount = getActiveContinents().length;
if (owned >= 8 || contCount >= 4) return 'Maître de l’Ordre Mondial';
if (state.nukeUsed) return 'Docteur Folamour Planétaire';
if (victory && state.stats.pib >= 72 && state.stats.bud >= 65) return 'Mozart de la Géopolitique';
if (victory) return 'Architecte du Destin Mondial';
if (state.stats.pib >= 70 && state.stats.pop < 30) return 'Bulle Spéculative';
if (state.regime === 'fasciste') return 'Crépuscule de Fer';
if (state.regime === 'communiste') return 'Dernier Secrétaire Général';
if (state.regime === 'anarchiste') return 'Utopie Dissoute';
if (state.stats.pop < 12) return 'Chute sur les Barricades';
if (pRank === 1) return 'Colosse aux Pieds d’Argile';
if (state.turn >= 96) return 'Bâtisseur au Long Cours';
return 'Éphémère Locataire du Palais';
}
function computeUnlockedTrophies(victory, pRank, owned) {
if (state.integrityCompromised) {
return [{
icon: '⚠️',
name: 'Partie Modifiée (Non Classée)',
desc: 'Trophées officiels désactivés en mode Sandbox / session altérée'
}];
}
const list = [];
const alliesCount = Object.values(state.nations).filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
const contCount = getActiveContinents().length;
if (owned >= 8 || contCount >= 4) list.push({ icon: '👑', name: 'Hégémonie Planétaire', desc: `${owned.toFixed ? owned.toFixed(1).replace('.0', '') : owned} territoires · ${contCount} continents contrôlés` });
else if (owned >= 3) list.push({ icon: '🦅', name: 'Expansionniste', desc: `${owned.toFixed ? owned.toFixed(1).replace('.0', '') : owned} territoires contrôlés` });
if (pRank === 1) list.push({ icon: '🥇', name: 'Numéro 1 Mondial', desc: `Premier au classement des ${COUNTRIES_DEF.length} puissances` });
if (contCount >= 2) list.push({ icon: '🌍', name: 'Puissance Transcontinentale', desc: `${contCount} bonus continentaux activés` });
if (alliesCount >= 3 || state.trophies.alliancesFormed >= 2) list.push({ icon: '🕊️', name: 'Bâtisseur de Coalitions', desc: `${Math.max(alliesCount, state.trophies.alliancesFormed)} alliances stratégiques` });
if (state.trophies.tradePacts >= 2) list.push({ icon: '💶', name: 'Puissance Marchande', desc: `${state.trophies.tradePacts} corridors commerciaux signés` });
if (state.trophies.unResolutionsPassed >= 1) list.push({ icon: '🏛️', name: 'Architecte de l’ONU', desc: `${state.trophies.unResolutionsPassed} résolution(s) adoptée(s) à l’ONU` });
if (state.trophies.debtVassals >= 1) list.push({ icon: '🏦', name: 'Piège de la Dette', desc: `${state.trophies.debtVassals} État(s) vassalisé(s) par créance` });
if (state.trophies.contagionWins >= 1) list.push({ icon: '🕵️', name: 'Maître de l’Influence', desc: `${state.trophies.contagionWins} bascule(s) idéologique(s)` });
if (state.trophies.vassalsCreated >= 1) list.push({ icon: '👑', name: 'Suzerain', desc: `${state.trophies.vassalsCreated} État(s) vassal(aux) instauré(s)` });
if (state.trophies.federationsProclaimed >= 1) list.push({ icon: '🌐', name: 'Père de la Fédération', desc: `${state.federation ? state.federation.name : 'Super-État proclamé'}` });
if (state.trophies.projectsCompleted >= 1) list.push({ icon: '🛰️', name: 'Visionnaire Stratégique', desc: `${state.trophies.projectsCompleted} Grand(s) Projet(s) achevé(s)` });
if (state.trophies.spyOpsWon >= 1) list.push({ icon: '🕵️', name: 'Guerre de l’Ombre', desc: `${state.trophies.spyOpsWon} opération(s) clandestine(s) réussie(s)` });
if (state.trophies.electionsWon >= 1) list.push({ icon: '🗳️', name: 'Légitimité Renouvelée', desc: `${state.trophies.electionsWon} scrutin(s) quadriennal(aux) remporté(s)` });
if (state.trophies.revolutionsSurvived >= 1) list.push({ icon: '🔥', name: 'Dompteur de Tempêtes', desc: 'Insurrection populaire maîtrisée' });
if (state.trophies.civilWarsWon >= 1) list.push({ icon: '⚔️', name: 'Survivant de la Guerre Civile', desc: `${state.trophies.civilWarsWon} guerre(s) civile(s) surmontée(s)` });
if (state.trophies.partitionsWon >= 1) list.push({ icon: '🗺️', name: 'Architecte de Partage', desc: `${state.trophies.partitionsWon} territoire(s) partagé(s) en co-belligérance` });
if (state.trophies.worldCrisesHandled >= 1) list.push({ icon: '🌐', name: 'Diplomate Mondial', desc: `${state.trophies.worldCrisesHandled} crise(s) internationale(s) gérée(s)` });
if (state.trophies.regimeSwitches >= 1) list.push({ icon: '🏛️', name: 'Rupture Constitutionnelle', desc: 'Bascule idéologique proclamée' });
if (state.nukeUsed) list.push({ icon: '☢️', name: 'Bouton Rouge', desc: 'Ultimatum nucléaire déclenché' });
if (state.stats.arm >= 80) list.push({ icon: '🛡️', name: 'Bouclier d’Acier', desc: 'Force armée supérieure à 80 %' });
if (state.trophies.easterVaticanRome) list.push({ icon: '⛪', name: 'Habemus Imperium', desc: 'Le Vatican a encerclé et annexé toute l’Italie' });
if (state.trophies.easterMonacoFrance) list.push({ icon: '🏎️', name: 'Rachat de l’Hexagone', desc: 'Monaco a racheté la France au mètre carré' });
if (state.trophies.easterLiechtenstein81) list.push({ icon: '🥾', name: 'L’Armée des 81', desc: 'Le Liechtenstein a conquis un voisin alpin' });
if (state.trophies.easterDavidGoliath) list.push({ icon: '🪨', name: 'David contre Goliath', desc: 'Une petite nation a fait tomber une puissance majeure' });
if (state.trophies.firstInterstellar) list.push({ icon: '🌌', name: 'Pionnier Interstellaire (#1 Mondial)', desc: 'Première civilisation à achever la dernière mission spatiale et à lancer sa fusée 3D' });
else if (state.spaceProgram?.completedStages?.includes('deep_space_ark')) list.push({ icon: '🌌', name: 'Civilisation Interstellaire', desc: 'Arche Interstellaire achevée et fusée finale lancée' });
if (state.trophies.firstOnMars) list.push({ icon: '🪐', name: 'Premier sur Mars', desc: 'Première nation humaine à réussir une mission habitée vers Mars' });
else if (state.spaceProgram?.completedStages?.includes('mars')) list.push({ icon: '🚀', name: 'Puissance Interplanétaire', desc: 'Mission habitée vers Mars accomplie' });
if (state.trophies.easterEggFound) list.push({ icon: '✨', name: 'Chronique Secrète', desc: 'Un événement secret de micro-État a été découvert' });
if (state.campaignRules && state.campaignRules.ironman) list.push({ icon: '🛡️', name: 'Volonté de Fer (Ironman)', desc: 'Campagne menée sans filet en Mode Ironman (sauvegarde unique)' });
if (state.turn >= 48) list.push({ icon: '⏳', name: 'Endurance Politique', desc: `${state.turn} mois à la tête de l’État` });
if (list.length === 0) {
list.push({ icon: '📜', name: 'Premier Chapitre', desc: `${state.turn} mois inscrits dans les archives mondiales` });
}
return list;
}
function formatCampaignDuration(turns) {
const totalMonths = Math.max(1, Math.round(Number(turns) || 1));
const years = Math.floor(totalMonths / 12);
const months = totalMonths % 12;
if (years <= 0) return `${months} mois`;
if (months === 0) return `${years} ${years > 1 ? 'ans' : 'an'}`;
return `${years} ${years > 1 ? 'ans' : 'an'} ${months} mois`;
}
function computeHistoricalGrade(victory, pRank, owned, avgStats) {
if (state.integrityCompromised) {
return { letter: '—', label: 'Non classé', tone: 'neutral' };
}
let pts = 0;
if (victory) pts += 38;
if (pRank === 1) pts += 24;
else if (pRank <= 3) pts += 18;
else if (pRank <= 10) pts += 12;
else if (pRank <= 25) pts += 6;
pts += Math.min(20, Math.round((avgStats || 50) * 0.25));
pts += Math.min(14, Math.round(Math.max(0, (owned || 1) - 1) * 2.2));
if (state.campaignRules && state.campaignRules.ironman && victory) pts += 8;
if (state.difficulty === 'hard' && victory) pts += 6;
if (pts >= 92) return { letter: 'S+', label: 'Légende Mondiale', tone: 'gold' };
if (pts >= 80) return { letter: 'S', label: 'Âge d’Or', tone: 'gold' };
if (pts >= 66) return { letter: 'A', label: 'Grande Puissance', tone: 'good' };
if (pts >= 50) return { letter: 'B', label: 'Bilan Solide', tone: 'info' };
if (pts >= 34) return { letter: 'C', label: 'Mandat Contrasté', tone: 'warn' };
return { letter: 'D', label: 'Crépuscule Politique', tone: 'danger' };
}
let _endChartMode = 'gauges';
let _endChronFilter = 'all';
let _endChartHoverIdx = -1;
let _endChartHoverBound = false;
let _endMapMode = 'territory';

function switchEndModalTab(tabId) {
const modal = document.getElementById('modal-end');
if (!modal) return;
modal.querySelectorAll('[data-end-tab]').forEach(btn => {
const active = btn.dataset.endTab === tabId;
btn.classList.toggle('active', active);
btn.setAttribute('aria-selected', active ? 'true' : 'false');
});
modal.querySelectorAll('[data-end-panel]').forEach(panel => {
panel.classList.toggle('active', panel.dataset.endPanel === tabId);
});
if (tabId === 'overview') {
requestAnimationFrame(() => drawEndCountryMap(_endMapMode));
} else if (tabId === 'charts') {
requestAnimationFrame(() => drawEndChart(_endChartMode));
} else if (tabId === 'timelapse') {
requestAnimationFrame(() => {
if (typeof drawTimelapseFrame === 'function') drawTimelapseFrame(_timelapseIdx || 0);
});
}
}
function renderEndChronicleList(filter = 'all') {
const endChron = document.getElementById('end-chronicle');
if (!endChron) return;
_endChronFilter = filter;
document.querySelectorAll('[data-chron-filter]').forEach(b => {
b.classList.toggle('active', b.dataset.chronFilter === filter);
});
const allItems = Array.isArray(state.chronicle) ? state.chronicle : [];
const filtered = filter === 'all'
? allItems
: allItems.filter(item => {
const k = item.kind || 'policy';
if (filter === 'good') return k === 'good' || /VICTOIRE|ANNEX|FÉDÉRATION|ESPACE|MARS|INTERSTELLAIRE/i.test(item.text || '');
if (filter === 'danger') return k === 'danger' || /GUERRE|CRISE|DÉFAITE|NUCLÉAIRE|INSURRECTION|RÉVOLUTION/i.test(item.text || '');
return k === 'policy' || k === 'info' || (!/danger|good/.test(k));
});
if (filtered.length === 0) {
endChron.innerHTML = `<div class="chronicle-empty">Aucun événement archivé dans cette catégorie pour cette campagne.</div>`;
return;
}
endChron.innerHTML = filtered.map(item => {
const kindCls = item.kind === 'good' ? 'is-good' : item.kind === 'danger' ? 'is-danger' : 'is-neutral';
return `<div class="chronicle-item ${kindCls}"><span class="chronicle-date tabular">${escapeHTML(item.date || '')}</span><span>${escapeHTML(item.text || '')}</span></div>`;
}).join('');
}
function drawEndFlagBanner() {
const fcv = document.getElementById('end-flag-canvas');
if (!fcv) return;
const fctx = fcv.getContext('2d');
if (!fctx) return;
fctx.clearRect(0, 0, fcv.width, fcv.height);
if (typeof drawFlag === 'function' && state.playerId) {
drawFlag(fctx, state.playerId, 0, 0, fcv.width, fcv.height, state.regime);
}
}
function drawEndCountryMap(mode = _endMapMode) {
_endMapMode = mode === 'world' ? 'world' : 'territory';
const cv = document.getElementById('end-country-map-canvas');
if (!cv || !state || !state.playerId) return;

document.querySelectorAll('[data-end-map-mode]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.endMapMode === _endMapMode);
});

const pId = state.playerId;
const pDef = (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP[pId])
? COUNTRIES_MAP[pId]
: COUNTRIES_DEF.find(d => d.id === pId);
const pNat = state.nations && state.nations[pId];
const pDisplayName = typeof getPlayerDisplayName === 'function' ? getPlayerDisplayName() : (pNat?.name || pDef?.name || pId);

// Classify nations for rendering and legend counts
const annexedDefs = [];
const partitionedDefs = [];
const vassalDefs = [];
const allyDefs = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
const n = state.nations && state.nations[def.id];
if (!n || def.id === pId) continue;
if (n.annexedBy === pId) {
annexedDefs.push(def);
} else if (n.partition && Array.isArray(n.partition.owners) && n.partition.owners.includes(pId)) {
partitionedDefs.push(def);
} else if (n.vassalOf === pId && !isNationConquered(n)) {
vassalDefs.push(def);
} else if ((n.allyWithPlayer || n.defensePactWithPlayer) && !isNationConquered(n)) {
allyDefs.push(def);
}
}

const titleEl = document.getElementById('end-country-map-title');
const subEl = document.getElementById('end-country-map-sub');
const legendEl = document.getElementById('end-country-map-legend');
const totalOwnedCount = Math.round(getOwnedCount(pId) * 10) / 10;
if (titleEl) {
titleEl.textContent = annexedDefs.length > 0
? `Carte de l’Empire — ${pDisplayName}`
: `Carte du Pays — ${pDisplayName}`;
}
if (subEl) {
const capTxt = pDef?.capital ? `Capitale : ${pDef.capital}` : '';
const parts = [
`${totalOwnedCount} territoire${totalOwnedCount > 1 ? 's' : ''} contrôlé${totalOwnedCount > 1 ? 's' : ''}`,
vassalDefs.length > 0 ? `${vassalDefs.length} vassal${vassalDefs.length > 1 ? 'aux' : ''}` : '',
allyDefs.length > 0 ? `${allyDefs.length} allié${allyDefs.length > 1 ? 's' : ''}` : '',
capTxt
].filter(Boolean);
subEl.textContent = parts.join(' · ');
}
if (legendEl) {
const items = [
`<div class="legend-item"><span class="legend-swatch" style="background:#2563EB;box-shadow:0 0 0 1px #FBBF24"></span>Patrie (${escapeHTML(pDef?.name || pId)})</div>`
];
if (annexedDefs.length > 0) {
items.push(`<div class="legend-item"><span class="legend-swatch" style="background:#3B82F6"></span>Territoires annexés (${annexedDefs.length})</div>`);
}
if (partitionedDefs.length > 0) {
items.push(`<div class="legend-item"><span class="legend-swatch" style="background:#60A5FA;box-shadow:0 0 0 1px #FBBF24"></span>Zones partagées (${partitionedDefs.length})</div>`);
}
if (vassalDefs.length > 0) {
items.push(`<div class="legend-item"><span class="legend-swatch" style="background:#0284C7"></span>Vassaux (${vassalDefs.length})</div>`);
}
if (allyDefs.length > 0) {
items.push(`<div class="legend-item"><span class="legend-swatch" style="background:#0F766E"></span>Alliés (${allyDefs.length})</div>`);
}
if (pDef?.capital) {
items.push(`<div class="legend-item"><span style="color:#FBBF24;font-weight:800;line-height:1">★</span>${escapeHTML(pDef.capital)}</div>`);
}
legendEl.innerHTML = items.join('');
}

const dpr = Math.min(2, window.devicePixelRatio || 1);
const cssW = cv.clientWidth || 860;
const cssH = cv.clientHeight || 270;
const targetW = Math.max(320, Math.round(cssW * dpr));
const targetH = Math.max(160, Math.round(cssH * dpr));
if (cv.width !== targetW || cv.height !== targetH) {
cv.width = targetW;
cv.height = targetH;
}
const ctx = cv.getContext('2d');
if (!ctx) return;

ctx.save();
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const W = cssW;
const H = cssH;
const worldW = (typeof LOGICAL_W === 'number' && LOGICAL_W > 0) ? LOGICAL_W : 1400;
const worldH = (typeof LOGICAL_H === 'number' && LOGICAL_H > 0) ? LOGICAL_H : 720;

// Ocean backdrop gradient
const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.44, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
bgGrad.addColorStop(0, '#0E1F3F');
bgGrad.addColorStop(0.58, '#08142B');
bgGrad.addColorStop(1, '#040916');
ctx.fillStyle = bgGrad;
ctx.fillRect(0, 0, W, H);

// Compute camera view transform (scale, offX, offY) in logical world coords
let scale = Math.min(W / worldW, H / worldH);
let offX = (W - worldW * scale) * 0.5;
let offY = (H - worldH * scale) * 0.5;
let isZoomed = false;

if (_endMapMode === 'territory' && pDef) {
const pMain = pDef._mainBounds || pDef._bounds || (pDef.polys && pDef.polys.length ? getPolyBounds(pDef.polys) : null);
const anchorX = pMain ? (pMain.minX + pMain.maxX) * 0.5 : (pDef.capXY ? pDef.capXY[0] : worldW * 0.5);
const anchorY = pMain ? (pMain.minY + pMain.maxY) * 0.5 : (pDef.capXY ? pDef.capXY[1] : worldH * 0.5);

let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
const expandWithDef = (def) => {
const mb = def._mainBounds || def._bounds || (def.polys && def.polys.length ? getPolyBounds(def.polys) : null);
if (!mb) return;
const mbCx = (mb.minX + mb.maxX) * 0.5;
const mbCy = (mb.minY + mb.maxY) * 0.5;
const polys = def.polys || [];
const pBoundsArr = def._polyBounds || null;
const includeBounds = (b) => {
if (!b || !Number.isFinite(b.minX)) return;
const bCx = (b.minX + b.maxX) * 0.5;
const shiftedCx = anchorX + shortestWrappedDeltaX(anchorX, bCx);
const halfW = Math.max(0.5, (b.maxX - b.minX) * 0.5);
minX = Math.min(minX, shiftedCx - halfW);
maxX = Math.max(maxX, shiftedCx + halfW);
minY = Math.min(minY, b.minY);
maxY = Math.max(maxY, b.maxY);
};
includeBounds(mb);
// Include nearby homeland islands/provinces (e.g. Corsica, Sicily, Hokkaido, UK, Indonesia) while ignoring remote overseas exclaves
for (let pi = 0; pi < polys.length; pi++) {
const pb = (pBoundsArr && pBoundsArr[pi]) ? pBoundsArr[pi] : getPolyBounds([polys[pi]]);
if (!pb || !Number.isFinite(pb.minX)) continue;
const cx = (pb.minX + pb.maxX) * 0.5;
const cy = (pb.minY + pb.maxY) * 0.5;
const distToMain = Math.hypot(shortestWrappedDeltaX(mbCx, cx), cy - mbCy);
if (distToMain <= 135) {
includeBounds(pb);
}
}
};

expandWithDef(pDef);
for (let i = 0; i < annexedDefs.length; i++) expandWithDef(annexedDefs[i]);
for (let i = 0; i < partitionedDefs.length; i++) expandWithDef(partitionedDefs[i]);

if (Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY)) {
let spanW = Math.max(1, maxX - minX);
let spanH = Math.max(1, maxY - minY);
// If empire spans nearly the entire globe, fall back cleanly to full-world framing
if (spanW < worldW * 0.78 && spanH < worldH * 0.85) {
const padX = Math.max(26, spanW * 0.34);
const padY = Math.max(18, spanH * 0.34);
const minBoxW = 118;
const minBoxH = 56;
const boxW = Math.min(worldW, Math.max(minBoxW, spanW + padX * 2));
const boxH = Math.min(worldH, Math.max(minBoxH, spanH + padY * 2));
const cx = (minX + maxX) * 0.5;
let cy = (minY + maxY) * 0.5;
scale = Math.min(W / boxW, H / boxH);
const visH = H / scale;
const halfVisH = visH * 0.5;
if (visH < worldH) {
cy = Math.max(halfVisH - 8, Math.min(worldH - halfVisH + 8, cy));
} else {
cy = worldH * 0.5;
}
offX = W * 0.5 - cx * scale;
offY = H * 0.5 - cy * scale;
isZoomed = true;
}
}
}

// Seamless horizontal wrap when zoomed in territory mode (keeps Pacific/edge empires unbroken)
const wrapShifts = isZoomed ? [-worldW, 0, worldW] : [0];

// Seamless Equal Earth pelagic ocean band & curved lat/lon graticule grid
ctx.save();
ctx.translate(offX, offY);
ctx.scale(scale, scale);
const endTopY = typeof EE_BAND_TOP_Y === 'number' ? EE_BAND_TOP_Y : 6;
const endBotY = typeof EE_BAND_BOT_Y === 'number' ? EE_BAND_BOT_Y : (worldH - 6);
const endOceanGrad = ctx.createLinearGradient(0, endTopY, 0, endBotY);
endOceanGrad.addColorStop(0, '#071426');
endOceanGrad.addColorStop(0.5, '#0c2342');
endOceanGrad.addColorStop(1, '#061122');
ctx.fillStyle = endOceanGrad;
for (let si = 0; si < wrapShifts.length; si++) {
ctx.fillRect(wrapShifts[si], 0, worldW, worldH);
}
ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
ctx.lineWidth = 1 / scale;
if (typeof projectLonLat === 'function') {
const lonStep = isZoomed && scale > 1.8 ? 15 : 30;
const latStep = isZoomed && scale > 1.8 ? 15 : 30;
const latMin = typeof EE_OUTLINE_LAT_MIN === 'number' ? EE_OUTLINE_LAT_MIN : -60;
const latMax = typeof EE_OUTLINE_LAT_MAX === 'number' ? EE_OUTLINE_LAT_MAX : 84;
for (let si = 0; si < wrapShifts.length; si++) {
const wx = wrapShifts[si];
for (let lon = -150; lon <= 150; lon += lonStep) {
ctx.beginPath();
for (let lat = latMin; lat <= latMax; lat += 6) {
const [gx, gy] = projectLonLat(lon, lat);
if (lat === latMin) ctx.moveTo(gx + wx, gy);
else ctx.lineTo(gx + wx, gy);
}
ctx.stroke();
}
for (let lat = -45; lat <= 75; lat += latStep) {
const [, gy] = projectLonLat(0, lat);
ctx.beginPath();
ctx.moveTo(wx, gy);
ctx.lineTo(wx + worldW, gy);
ctx.stroke();
}
}
}
ctx.restore();

// Helper to trace all polygons of a country def
const traceDefPolys = (def) => {
const polys = def.polys || [];
ctx.beginPath();
for (let p = 0; p < polys.length; p++) {
const ring = polys[p];
if (!ring || ring.length < 3) continue;
ctx.moveTo(ring[0][0], ring[0][1]);
for (let k = 1; k < ring.length; k++) ctx.lineTo(ring[k][0], ring[k][1]);
ctx.closePath();
}
};

// Pre-render tiny crisp flag pattern canvas for subtle homeland inlay
let flagCanvas = null;
if (typeof drawFlag === 'function') {
try {
flagCanvas = document.createElement('canvas');
flagCanvas.width = 180;
flagCanvas.height = 120;
const fctx = flagCanvas.getContext('2d');
if (fctx) drawFlag(fctx, pId, 0, 0, 180, 120, state.regime);
} catch (_) {
flagCanvas = null;
}
}

// Pass 1: Non-owned countries (neutral, allies, vassals)
const viewMinX = -offX / scale;
const viewMaxX = (W - offX) / scale;
for (let si = 0; si < wrapShifts.length; si++) {
const wxOff = wrapShifts[si];
ctx.save();
ctx.translate(offX + wxOff * scale, offY);
ctx.scale(scale, scale);

for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
if (def.id === pId) continue;
const n = state.nations && state.nations[def.id];
if (n && (n.annexedBy === pId || (n.partition && Array.isArray(n.partition.owners) && n.partition.owners.includes(pId)))) {
continue;
}
const b = def._bounds;
if (b && (b.maxX + wxOff < viewMinX - 8 || b.minX + wxOff > viewMaxX + 8)) continue;

let fill = '#1B2740';
let stroke = 'rgba(148, 163, 184, 0.22)';
let lw = 0.65 / scale;
if (n && !isNationConquered(n)) {
if (n.vassalOf === pId) {
fill = '#0C4A6E';
stroke = 'rgba(56, 189, 248, 0.72)';
lw = 0.95 / scale;
} else if (n.allyWithPlayer || n.defensePactWithPlayer) {
fill = '#124143';
stroke = 'rgba(52, 211, 153, 0.45)';
lw = 0.8 / scale;
}
}
traceDefPolys(def);
ctx.fillStyle = fill;
ctx.fill();
ctx.strokeStyle = stroke;
ctx.lineWidth = lw;
ctx.stroke();
}

// Pass 2: Partitioned territories (player share)
for (let i = 0; i < partitionedDefs.length; i++) {
const def = partitionedDefs[i];
const b = def._bounds;
if (b && (b.maxX + wxOff < viewMinX - 8 || b.minX + wxOff > viewMaxX + 8)) continue;
traceDefPolys(def);
ctx.fillStyle = '#1E40AF';
ctx.fill();
ctx.save();
ctx.clip();
if (b) {
ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
ctx.lineWidth = 1.6 / scale;
const step = 8 / scale;
for (let hx = b.minX - b.h; hx <= b.maxX + b.h; hx += step) {
ctx.beginPath();
ctx.moveTo(hx, b.minY);
ctx.lineTo(hx + b.h, b.maxY);
ctx.stroke();
}
}
ctx.restore();
traceDefPolys(def);
ctx.strokeStyle = '#93C5FD';
ctx.lineWidth = 1.25 / scale;
ctx.stroke();
}

// Pass 3: Annexed territories
for (let i = 0; i < annexedDefs.length; i++) {
const def = annexedDefs[i];
const b = def._bounds;
if (b && (b.maxX + wxOff < viewMinX - 8 || b.minX + wxOff > viewMaxX + 8)) continue;
ctx.save();
traceDefPolys(def);
ctx.shadowColor = 'rgba(59, 130, 246, 0.42)';
ctx.shadowBlur = 8;
ctx.fillStyle = '#2563EB';
ctx.fill();
ctx.restore();
traceDefPolys(def);
ctx.strokeStyle = '#93C5FD';
ctx.lineWidth = 1.2 / scale;
ctx.stroke();
}

// Pass 4: Player Homeland (Patrie) with subtle flag inlay & golden imperial border
if (pDef) {
const pb = pDef._bounds;
if (!pb || !(pb.maxX + wxOff < viewMinX - 10 || pb.minX + wxOff > viewMaxX + 10)) {
ctx.save();
traceDefPolys(pDef);
ctx.shadowColor = 'rgba(251, 191, 36, 0.48)';
ctx.shadowBlur = 12;
ctx.fillStyle = '#1D64E8';
ctx.fill();
ctx.restore();

// Subtle national flag texture clipped cleanly inside the homeland main polygon(s)
if (flagCanvas) {
const mb = pDef._mainBounds || pDef._bounds;
if (mb && mb.w > 0 && mb.h > 0) {
ctx.save();
traceDefPolys(pDef);
ctx.clip();
ctx.globalAlpha = 0.34;
ctx.drawImage(flagCanvas, mb.minX, mb.minY, Math.max(6, mb.w), Math.max(6, mb.h));
ctx.restore();
}
}

traceDefPolys(pDef);
ctx.strokeStyle = '#FBBF24';
ctx.lineWidth = Math.max(1.3, Math.min(2.4, 1.85)) / scale;
ctx.lineJoin = 'round';
ctx.stroke();
}
}

ctx.restore();
}

// Pass 5: Crisp screen-space labels (neighbors, annexed highlights, and capital star)
const placedLabels = [];
const canPlaceLabel = (x, y, w, h) => {
if (x - w * 0.5 < 8 || x + w * 0.5 > W - 8 || y - h * 0.5 < 10 || y + h * 0.5 > H - 8) return false;
for (let i = 0; i < placedLabels.length; i++) {
const o = placedLabels[i];
if (Math.abs(x - o.x) < (w + o.w) * 0.5 + 6 && Math.abs(y - o.y) < (h + o.h) * 0.5 + 4) return false;
}
placedLabels.push({ x, y, w, h });
return true;
};

const toBestScreenXY = (lx, ly) => {
let bestX = offX + lx * scale;
let bestDist = Math.abs(bestX - W * 0.5);
for (let si = 0; si < wrapShifts.length; si++) {
const candX = offX + (lx + wrapShifts[si]) * scale;
const d = Math.abs(candX - W * 0.5);
if (d < bestDist) {
bestDist = d;
bestX = candX;
}
}
return [bestX, offY + ly * scale];
};

// Priority 1: Player Capital star & name
if (pDef && pDef.capXY) {
const [capSx, capSy] = toBestScreenXY(pDef.capXY[0], pDef.capXY[1]);
if (capSx >= 8 && capSx <= W - 8 && capSy >= 8 && capSy <= H - 8) {
ctx.save();
// Halo ring
ctx.beginPath();
ctx.arc(capSx, capSy, 7.5, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
ctx.fill();
// Inner pin
ctx.beginPath();
ctx.arc(capSx, capSy, 3.6, 0, Math.PI * 2);
ctx.fillStyle = '#FBBF24';
ctx.fill();
ctx.strokeStyle = '#0F172A';
ctx.lineWidth = 1.4;
ctx.stroke();

const capLabel = `★ ${pDef.capital || pDisplayName}`;
ctx.font = '700 12px "DM Sans", system-ui, sans-serif';
const tw = ctx.measureText(capLabel).width;
const labelX = Math.max(tw * 0.5 + 10, Math.min(W - tw * 0.5 - 10, capSx));
const labelY = capSy > 28 ? capSy - 12 : capSy + 18;
placedLabels.push({ x: labelX, y: labelY, w: tw + 8, h: 16 });
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.lineWidth = 3.5;
ctx.strokeStyle = 'rgba(4, 9, 22, 0.92)';
ctx.strokeText(capLabel, labelX, labelY);
ctx.fillStyle = '#FEF3C7';
ctx.fillText(capLabel, labelX, labelY);
ctx.restore();
}
}

// Priority 2: Largest annexed territories & vassals labels (when zoomed or reasonably sized)
if (isZoomed || annexedDefs.length <= 8) {
const ownedSorted = [...annexedDefs].sort((a, b) => ((b._mainBounds?.w || 0) * (b._mainBounds?.h || 0)) - ((a._mainBounds?.w || 0) * (a._mainBounds?.h || 0)));
ctx.save();
ctx.font = '600 10.5px "DM Sans", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
for (let i = 0; i < Math.min(10, ownedSorted.length); i++) {
const def = ownedSorted[i];
const mb = def._mainBounds || def._bounds;
const lx = mb ? (mb.minX + mb.maxX) * 0.5 : (def.capXY ? def.capXY[0] : 0);
const ly = mb ? (mb.minY + mb.maxY) * 0.5 : (def.capXY ? def.capXY[1] : 0);
const [sx, sy] = toBestScreenXY(lx, ly);
const lbl = def.name || def.id;
const tw = ctx.measureText(lbl).width;
if (!canPlaceLabel(sx, sy, tw, 13)) continue;
ctx.lineWidth = 3;
ctx.strokeStyle = 'rgba(4, 9, 22, 0.88)';
ctx.strokeText(lbl, sx, sy);
ctx.fillStyle = '#DBEAFE';
ctx.fillText(lbl, sx, sy);
}
ctx.restore();
}

// Priority 3: Subtle neighboring country labels in zoomed view for geographic context
if (isZoomed && scale >= 1.2) {
const neighborCandidates = COUNTRIES_DEF.filter(def => {
if (def.id === pId) return false;
const n = state.nations && state.nations[def.id];
if (n && n.annexedBy === pId) return false;
const mb = def._mainBounds || def._bounds;
return Boolean(mb && mb.w * scale >= 16 && mb.h * scale >= 10);
}).sort((a, b) => ((b._mainBounds?.w || 0) * (b._mainBounds?.h || 0)) - ((a._mainBounds?.w || 0) * (a._mainBounds?.h || 0)));

ctx.save();
ctx.font = '500 10px "DM Sans", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
let placedNeighbors = 0;
for (let i = 0; i < neighborCandidates.length && placedNeighbors < 12; i++) {
const def = neighborCandidates[i];
const mb = def._mainBounds || def._bounds;
const lx = (mb.minX + mb.maxX) * 0.5;
const ly = (mb.minY + mb.maxY) * 0.5;
const [sx, sy] = toBestScreenXY(lx, ly);
const lbl = def.name || def.id;
const tw = ctx.measureText(lbl).width;
if (!canPlaceLabel(sx, sy, tw + 4, 13)) continue;
placedNeighbors++;
const n = state.nations && state.nations[def.id];
const isAlly = Boolean(n && !isNationConquered(n) && (n.allyWithPlayer || n.defensePactWithPlayer));
const isVassal = Boolean(n && !isNationConquered(n) && n.vassalOf === pId);
ctx.lineWidth = 2.6;
ctx.strokeStyle = 'rgba(4, 9, 22, 0.85)';
ctx.strokeText(lbl, sx, sy);
ctx.fillStyle = isVassal ? '#7DD3FC' : isAlly ? '#6EE7B7' : 'rgba(148, 163, 184, 0.72)';
ctx.fillText(lbl, sx, sy);
}
ctx.restore();
}

ctx.restore();
}
function buildCampaignNarrativeRecap(victory, ctxData) {
const pId = state.playerId;
const pDef = (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP[pId])
? COUNTRIES_MAP[pId]
: COUNTRIES_DEF.find(d => d.id === pId);
const pDisplayName = ctxData.pDisplayName || getPlayerDisplayName();
const regimeShort = ctxData.regimeShort || (IDEOLOGY_INFO[state.regime]?.short || state.regime);
const durationLabel = ctxData.durationLabel || formatCampaignDuration(state.turn);
const pRank = ctxData.pRank || 1;
const owned = ctxData.owned || 1;
const contCount = ctxData.contCount || 1;
const voluntary = Boolean(ctxData.voluntary);
const ranking = Array.isArray(ctxData.ranking) ? ctxData.ranking : [];
const hist = Array.isArray(state.history) && state.history.length > 0 ? state.history : [{ turn: 1, ...state.stats }];
const firstPt = hist[0] || state.stats;
const nationsList = Object.values(state.nations || {});
const lines = [];

const joinNames = (arr, max = 3) => {
const clean = arr.filter(Boolean);
if (clean.length === 0) return '';
const shown = clean.slice(0, max);
const rest = clean.length - shown.length;
const base = shown.length === 1 ? shown[0] : `${shown.slice(0, -1).join(', ')} et ${shown[shown.length - 1]}`;
return rest > 0 ? `${base} (+${rest} autre${rest > 1 ? 's' : ''})` : base;
};

// 1. Mandate arc, capital, formed nation & constitutional evolution
const capStr = pDef?.capital ? ` depuis ${pDef.capital}` : '';
if (state.formedNation && state.formedNation.name) {
lines.push({
icon: '👑',
text: `Fait majeur de votre mandat (${durationLabel}${capStr}) : la proclamation historique de ${state.formedNation.name}, qui a redessiné l’identité de votre nation sous une gouvernance ${regimeShort}.`
});
} else if ((state.trophies?.regimeSwitches || 0) > 0) {
const sw = state.trophies.regimeSwitches;
lines.push({
icon: '🏛️',
text: `En ${durationLabel}${capStr}, ${pDisplayName} a traversé ${sw} virage${sw > 1 ? 's' : ''} constitutionnel${sw > 1 ? 's' : ''} majeur${sw > 1 ? 's' : ''} avant de conclure cette ère en régime ${regimeShort} (${formatDate(state.turn)}).`
});
} else if (state.turn <= 10) {
lines.push({
icon: '⏳',
text: `Un mandat éclair de ${durationLabel} à la tête de ${pDisplayName} (${regimeShort}), conclu en ${formatDate(state.turn)} avant que l’ordre mondial n’ait eu le temps de se figer.`
});
} else {
lines.push({
icon: '🏛️',
text: `Pendant ${durationLabel} de gouvernance${capStr}, votre régime (${regimeShort}) a façonné la trajectoire de ${pDisplayName} jusqu’en ${formatDate(state.turn)}.`
});
}

// 2. Territorial conquests, military campaigns, civil wars & pacifism
const annexedNames = nationsList
.filter(n => n && n.id !== pId && n.annexedBy === pId)
.map(n => n.name || n.id);
const playerWarWins = (Array.isArray(state.warHistory) ? state.warHistory : []).filter(
h => h && (h.winnerId === pId || h.winner === pId) && (h.attacker === pId || h.defender === pId)
);
const warsWon = Math.max(state.trophies?.warsWon || 0, playerWarWins.length);
const pockets = state.trophies?.pocketsLiquidated || 0;
const notableFoeId = playerWarWins.length > 0
? (playerWarWins[0].attacker === pId ? playerWarWins[0].defender : playerWarWins[0].attacker)
: null;
const notableFoeName = notableFoeId ? (state.nations?.[notableFoeId]?.name || notableFoeId) : '';

if (state.trophies?.easterVaticanRome) {
lines.push({
icon: '⛪',
text: `Les chroniqueurs n’en reviennent toujours pas : depuis le Vatican, vous avez rétabli la souveraineté sur Rome et stupéfié toute l’Europe.`
});
} else if (state.trophies?.easterMonacoFrance) {
lines.push({
icon: '🎲',
text: `Exploit légendaire : la principauté de Monaco a renversé l’histoire en absorbant la France entière, portant votre domaine à ${owned} territoires.`
});
} else if (annexedNames.length > 0) {
const pocketNote = pockets > 0 ? `, en liquidant ${pockets} poche${pockets > 1 ? 's' : ''} d’encerclement` : '';
const warNote = warsWon > 0 ? ` au fil de ${warsWon} guerre${warsWon > 1 ? 's' : ''} remportée${warsWon > 1 ? 's' : ''}` : '';
lines.push({
icon: '⚔️',
text: `Vos frontières se sont étendues avec l’intégration de ${joinNames(annexedNames, 3)}${warNote}${pocketNote}, portant votre souveraineté à ${owned} territoires sur ${contCount} continent${contCount > 1 ? 's' : ''}.`
});
} else if (warsWon > 0) {
const foeClause = notableFoeName ? ` — notamment face à ${notableFoeName}` : '';
lines.push({
icon: '🛡️',
text: `Votre armée a tenu bon sur le terrain en remportant ${warsWon} conflit${warsWon > 1 ? 's' : ''}${foeClause}, préservant l’intégrité de votre territoire.`
});
} else if (state.turn >= 10) {
lines.push({
icon: '🕊️',
text: `Fait remarquable dans un XXIᵉ siècle sous tension : ${pDisplayName} a achevé sa campagne sans jamais conquérir de voisin par les armes, misant sur la stabilité et l’influence.`
});
}

if ((state.trophies?.civilWarsWon || 0) > 0 || (state.trophies?.revolutionsSurvived || 0) > 0) {
const cw = state.trophies?.civilWarsWon || 0;
const rev = state.trophies?.revolutionsSurvived || 0;
const turmoilParts = [];
if (cw > 0) turmoilParts.push(`${cw} guerre${cw > 1 ? 's' : ''} civile${cw > 1 ? 's' : ''}`);
if (rev > 0) turmoilParts.push(`${rev} tentative${rev > 1 ? 's' : ''} de révolution`);
lines.push({
icon: '🔥',
text: `Sur le front intérieur, le pouvoir a survécu à ${turmoilParts.join(' et ')}, laissant une cicatrice durable dans la mémoire politique nationale.`
});
}

// 3. Economy, star national company, surplus exports & hub quality
const corp = state.corporate || null;
const companies = Array.isArray(corp?.companies) ? corp.companies.filter(c => c && !c.crashed) : [];
const starCorp = companies.length > 0
? [...companies].sort((a, b) => (b.performance || 0) - (a.performance || 0))[0]
: null;
const corpDeltaPct = ctxData.corpDeltaPct ?? 0;
const debtPct = ctxData.debtPct ?? 0;
const debtRating = ctxData.debtRating || '—';
const salesHist = Array.isArray(state.market?.salesHistory) ? state.market.salesHistory : [];
const hubSummary = typeof getHubQualitySummaryForNation === 'function'
? getHubQualitySummaryForNation(pId)
: null;
const pibStart = Math.round(Number(firstPt.pib ?? state.stats.pib ?? 55));
const pibNow = Math.round(Number(state.stats.pib ?? 55));
const pibDelta = pibNow - pibStart;

if (starCorp && (pibNow >= 62 || corpDeltaPct >= 8 || pibDelta >= 12)) {
const natTag = starCorp.nationalized ? ' (nationalisée)' : '';
const extraBits = [];
if (salesHist.length >= 2) extraBits.push(`${salesHist.length} ventes de surplus stratégiques`);
if (hubSummary && hubSummary.hubCount > 0 && hubSummary.overall >= 74) {
extraBits.push(`des hubs logistiques modernisés (${hubSummary.overall} %)`);
}
const extraClause = extraBits.length > 0 ? `, appuyée par ${extraBits.join(' et ')}` : '';
lines.push({
icon: '📈',
text: `La dynamique économique a été tirée par ${starCorp.name}${natTag} et un indice ${corp?.indexName || 'boursier'} à ${corpDeltaPct >= 0 ? '+' : ''}${corpDeltaPct} %${extraClause} (PIB final : ${pibNow} %, dette : ${debtPct} % · ${debtRating}).`
});
} else if (pibNow < 42 || debtPct > 125 || corpDeltaPct <= -15) {
const hubWarn = (hubSummary && hubSummary.hubCount > 0 && hubSummary.overall < 46)
? ` et des infrastructures logistiques vieillissantes (${hubSummary.overall} %)`
: '';
lines.push({
icon: '📉',
text: `La fin de mandat aura été marquée par de fortes contraintes financières (PIB à ${pibNow} %, dette publique à ${debtPct} % notée ${debtRating}${hubWarn}), obligeant l’État à gouverner dans l’urgence.`
});
} else {
const exportClause = salesHist.length > 0
? ` ainsi que ${salesHist.length} exportation${salesHist.length > 1 ? 's' : ''} de ressources en surplus`
: '';
const corpClause = starCorp ? `, avec ${starCorp.name} comme fleuron national` : '';
lines.push({
icon: '💶',
text: `L’économie termine sur un équilibre mesuré (PIB ${pibNow} %, dette ${debtPct} % · ${debtRating}${corpClause}${exportClause}).`
});
}

// 4. Diplomacy, allies, vassals, allied cables & UN / espionage
const allyNames = nationsList
.filter(n => n && n.id !== pId && (n.allyWithPlayer || n.defensePactWithPlayer) && !isNationConquered(n))
.sort((a, b) => (b.economy || 0) - (a.economy || 0))
.map(n => n.name || n.id);
const vassalNames = nationsList
.filter(n => n && n.id !== pId && n.vassalOf === pId && !isNationConquered(n))
.map(n => n.name || n.id);
const customCablesCnt = Array.isArray(state.customInfra) ? state.customInfra.length : 0;
const spyOps = state.trophies?.spyOpsWon || 0;
const unPassed = state.trophies?.unResolutionsPassed || 0;

if (allyNames.length > 0 || vassalNames.length > 0) {
const diploBits = [];
if (allyNames.length > 0) diploBits.push(`une coalition portée par ${joinNames(allyNames, 3)}`);
if (vassalNames.length > 0) diploBits.push(`${vassalNames.length} État${vassalNames.length > 1 ? 's' : ''} vassal${vassalNames.length > 1 ? 'aux' : ''} (${joinNames(vassalNames, 2)})`);
if (customCablesCnt > 0) diploBits.push(`${customCablesCnt} câble${customCablesCnt > 1 ? 's' : ''} stratégique${customCablesCnt > 1 ? 's' : ''} reliant vos alliés`);
if (unPassed >= 2) diploBits.push(`${unPassed} résolutions adoptées à l’ONU`);
lines.push({
icon: '🤝',
text: `Votre rayonnement diplomatique s’est appuyé sur ${diploBits.join(', ')}.`
});
} else if (spyOps >= 3) {
lines.push({
icon: '🕵️',
text: `Plutôt que les grandes alliances officielles, votre régime a privilégié l’ombre avec ${spyOps} opérations clandestines réussies à l’étranger.`
});
} else if (state.turn >= 8) {
lines.push({
icon: '🧭',
text: `Ayant choisi une ligne de souveraineté solitaire, sans alliance formelle à la clôture, ${pDisplayName} a dû défendre seul ses intérêts face aux grands blocs.`
});
}

// 5. Space, R&D, Grand Projects, DEFCON, or dramatic historical turning point
const doneSpace = ctxData.doneSpace || 0;
const doneTechs = ctxData.doneTechs || 0;
const totalTechs = ctxData.totalTechs || 19;
const doneProjects = ctxData.doneProjects || 0;
const defconLv = ctxData.defconLevel || 5;
const warheads = ctxData.warheads || 0;
let minPopPt = hist[0];
let maxPopPt = hist[0];
for (let i = 0; i < hist.length; i++) {
if ((hist[i].pop ?? 50) < (minPopPt.pop ?? 50)) minPopPt = hist[i];
if ((hist[i].pop ?? 50) > (maxPopPt.pop ?? 50)) maxPopPt = hist[i];
}
const curPop = Math.round(Number(state.stats.pop ?? 50));

if (state.trophies?.firstInterstellar || state.trophies?.firstOnMars || doneSpace >= 3) {
const spaceFeat = state.trophies?.firstInterstellar
? 'devenue la première puissance interstellaire de l’humanité'
: state.trophies?.firstOnMars
? 'première nation à avoir planté son drapeau sur Mars'
: `ayant franchi ${doneSpace} jalons spatiaux majeurs`;
lines.push({
icon: '🚀',
text: `Votre héritage scientifique dépasse désormais la Terre : ${pDisplayName} est ${spaceFeat}, avec ${doneTechs}/${totalTechs} technologies maîtrisées.`
});
} else if (defconLv <= 2 || warheads >= 15) {
lines.push({
icon: '☢️',
text: `L’ombre nucléaire a plané sur cette campagne (niveau final DEFCON ${defconLv}${warheads > 0 ? `, arsenal de ${warheads} ogives` : ''}), faisant de la dissuasion la clé de voûte de votre sécurité.`
});
} else if (hist.length >= 6 && (minPopPt.pop ?? 50) <= 30 && curPop >= 56) {
lines.push({
icon: '📊',
text: `Les historiens retiendront votre spectaculaire remontée politique : tombée à un creux critique de ${Math.round(minPopPt.pop)} % de popularité au tour ${minPopPt.turn || 1}, votre gouvernance s’achève à ${curPop} %.`
});
} else if (doneProjects >= 2 || doneTechs >= 6) {
lines.push({
icon: '🔬',
text: `La modernisation du pays s’est incarnée par ${doneTechs}/${totalTechs} technologies R&D${doneProjects > 0 ? ` et ${doneProjects} Grand${doneProjects > 1 ? 's' : ''} Projet${doneProjects > 1 ? 's' : ''} achevé${doneProjects > 1 ? 's' : ''}` : ''}.`
});
}

// 6. Final Historical Verdict referencing top rival & how the campaign ended
const top1 = ranking[0] || null;
const top1Name = top1 ? (top1.id === pId ? pDisplayName : (state.nations?.[top1.id]?.name || top1.name || top1.id)) : '';
let verdictText = '';
const activePeersCount = Math.max(0, (Array.isArray(ranking) && ranking.length > 0 ? ranking.length : COUNTRIES_DEF.length) - 1);
if (pRank === 1) {
verdictText = voluntary
? `Vous quittez volontairement la scène au sommet absolu : #1 mondial devant ${activePeersCount} nations, un héritage incontesté.`
: victory
? `Consécration totale : ${pDisplayName} domine l’ordre mondial au rang #1 et inscrit durablement son siècle dans l’Histoire.`
: `Malgré une sortie brutale, ${pDisplayName} occupait la 1re place mondiale au moment où le rideau est tombé.`;
} else if (voluntary) {
const rivalNote = top1Name ? ` — seul ${top1Name} (#1) reste devant vous au palmarès planétaire` : '';
verdictText = victory
? `Vous choisissez de clôturer ce mandat la tête haute au rang #${pRank} mondial${rivalNote}, libre de reprendre la campagne à tout moment.`
: `Vous mettez un terme volontaire à cette campagne au rang #${pRank} mondial${rivalNote} : un chapitre achevé qui pourra toujours être prolongé ou rejoué.`;
} else if (victory) {
verdictText = `Mission accomplie au rang #${pRank} mondial${top1Name ? ` dans un monde disputé à ${top1Name}` : ''} — les livres d’histoire salueront votre maîtrise stratégique.`;
} else {
verdictText = `Le mandat s’achève dans l’adversité au rang #${pRank} mondial${top1Name ? `, laissant ${top1Name} dicter le tempo du nouvel ordre mondial` : ''}.`;
}
lines.push({ icon: '🏁', text: verdictText, isVerdict: true });

return lines;
}
function finishGameVoluntarily() {
if (!state || !state.started || state.ended) return;
const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const owned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const statKeys = ['pop', 'pib', 'pouv', 'bud', 'arm'];
const avgStats = Math.round(statKeys.reduce((acc, k) => acc + (Number(state.stats[k]) || 0), 0) / statKeys.length);
const pDisplayName = getPlayerDisplayName();
const durationLabel = formatCampaignDuration(state.turn);
const isSuccess = Boolean(
state.endlessMode ||
(pRank > 0 && pRank <= 5) ||
owned >= 3 ||
avgStats >= 60 ||
Boolean(state.formedNation)
);
const summaryText = isSuccess
? `Clôture volontaire du mandat : vous décidez d’achever votre gouvernance à la tête de ${pDisplayName} après ${durationLabel} sur un bilan accompli.`
: `Clôture volontaire du mandat : vous mettez un terme à votre campagne à la tête de ${pDisplayName} après ${durationLabel} pour dresser le bilan historique.`;
endGame(isSuccess, summaryText, { voluntary: true });
}
function openConfirmEndGameModal() {
SFX.click();
if (!state || !state.started || state.ended) {
showToast('Aucune partie active', 'Lancez d’abord une campagne pour pouvoir la terminer et voir son bilan.', 'info', '🏁', 2600);
return;
}
const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const owned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const pDisplayName = getPlayerDisplayName();
const titleEl = document.getElementById('confirm-title');
const descEl = document.getElementById('confirm-desc');
const acts = document.getElementById('confirm-actions');
if (!acts) return;
if (titleEl) titleEl.textContent = 'Terminer la Partie & Ouvrir le Bilan';
if (descEl) {
descEl.textContent = `Clôturer votre mandat avec ${pDisplayName} au tour ${state.turn} (${formatDate(state.turn)} · Rang #${pRank || '—'} · ${owned} territoire${owned > 1 ? 's' : ''}) ? Vous accéderez au bilan complet, à la carte de votre pays et au récit de votre partie — et vous pourrez toujours cliquer sur « Continuer la Campagne » si vous changez d’avis.`;
}
acts.innerHTML = '';

const btnConfirmEnd = document.createElement('button');
btnConfirmEnd.className = 'choice-btn';
btnConfirmEnd.style.borderColor = 'rgba(251, 191, 36, 0.6)';
btnConfirmEnd.innerHTML = '<strong>🏁 Terminer maintenant &amp; Voir le Bilan</strong><span>Affiche la note finale, la carte du pays et le récit personnalisé de la partie</span>';
btnConfirmEnd.onclick = () => {
closeModal('modal-confirm');
finishGameVoluntarily();
};
acts.appendChild(btnConfirmEnd);

const btnSaveFirst = document.createElement('button');
btnSaveFirst.className = 'choice-btn';
btnSaveFirst.innerHTML = '<strong>💾 Sauvegarder avant de terminer</strong><span>Conserver un point de reprise dans vos sauvegardes</span>';
btnSaveFirst.onclick = () => {
closeModal('modal-confirm');
openSavesModal('save');
};
acts.appendChild(btnSaveFirst);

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
function endGame(victory, summaryText, options = {}) {
const isVoluntary = Boolean(options && options.voluntary);
AntiCheat.auditRuntime('end');
state.ended = true;
if (typeof setActiveSessionFlag === 'function') setActiveSessionFlag(false);
if (victory) SFX.victory(); else SFX.defeat();
addChronicle(summaryText, victory ? 'good' : (isVoluntary ? 'info' : 'danger'));
const endIntBanner = document.getElementById('end-integrity-banner');
if (endIntBanner) endIntBanner.style.display = state.integrityCompromised ? 'block' : 'none';

const ranking = getSortedRanking();
const pRank = ranking.findIndex(r => r.id === state.playerId) + 1;
const owned = Math.round(getOwnedCount(state.playerId) * 10) / 10;
const contCount = getActiveContinents().length;
const epithet = computeRegimeEpithet(victory, pRank, owned);
const finalScore = Math.round(getPowerScore(state.playerId));
const durationLabel = formatCampaignDuration(state.turn);
const statKeys = ['pop', 'pib', 'pouv', 'bud', 'arm'];
const avgStats = Math.round(statKeys.reduce((acc, k) => acc + (Number(state.stats[k]) || 0), 0) / statKeys.length);
const grade = computeHistoricalGrade(victory, pRank, owned, avgStats);

const pDisplayName = getPlayerDisplayName();
const regimeShort = IDEOLOGY_INFO[state.regime]?.short || state.regime;
const diffLabel = state.difficulty === 'hard' ? 'Hégémonie' : state.difficulty === 'easy' ? 'Découverte' : 'Stratège';

const titleEl = document.getElementById('end-title');
if (titleEl) {
titleEl.textContent = isVoluntary
? `Bilan de Fin de Mandat — ${pDisplayName}`
: victory
? `Bilan Historique — Victoire (${pDisplayName})`
: `Bilan Historique — ${pDisplayName}`;
}
const heroBanner = document.getElementById('end-hero-banner');
if (heroBanner) {
heroBanner.classList.toggle('is-victory', Boolean(victory));
heroBanner.classList.toggle('is-defeat', !victory);
}
const kickerEl = document.getElementById('end-outcome-kicker');
if (kickerEl) {
kickerEl.textContent = isVoluntary
? (victory ? 'Clôture volontaire · Retrait triomphal' : 'Clôture volontaire du mandat')
: (victory ? 'Victoire stratégique accomplie' : 'Fin de mandat historique');
kickerEl.className = `end-hero-kicker ${victory ? 'is-victory' : 'is-defeat'}`;
}
document.getElementById('end-epithet').textContent = `« ${epithet} »`;
const metaParts = [
pDisplayName,
regimeShort,
`${durationLabel} (Tour ${state.turn} · ${formatDate(state.turn)})`,
diffLabel
];
if (state.campaignRules && state.campaignRules.ironman) metaParts.push('Mode Ironman');
if (state.activeChallenge) metaParts.push(`Défi : ${state.activeChallenge.name}`);
const heroMetaEl = document.getElementById('end-hero-meta');
if (heroMetaEl) heroMetaEl.textContent = metaParts.join(' · ');

const gradeBlock = document.getElementById('end-grade-block');
if (gradeBlock) gradeBlock.dataset.tone = grade.tone;
const gradeLetterEl = document.getElementById('end-grade-letter');
if (gradeLetterEl) gradeLetterEl.textContent = grade.letter;
const gradeLabelEl = document.getElementById('end-grade-label');
if (gradeLabelEl) gradeLabelEl.textContent = grade.label;
const activeNationsCount = Math.max(1, ranking.length || COUNTRIES_DEF.length);
const gradeRankEl = document.getElementById('end-grade-rank');
if (gradeRankEl) gradeRankEl.textContent = `#${pRank || '—'} / ${activeNationsCount}`;
const gradeScoreEl = document.getElementById('end-grade-score');
if (gradeScoreEl) gradeScoreEl.textContent = `${finalScore.toLocaleString('fr-FR')} pts`;

document.getElementById('end-summary').textContent = `${summaryText} Classement mondial : #${pRank} sur ${activeNationsCount} nations au tour ${state.turn} (${formatDate(state.turn)}).`;
drawEndFlagBanner();

// Compute deltas & peaks from state.history
const hist = Array.isArray(state.history) && state.history.length > 0 ? state.history : [{ turn: 1, ...state.stats }];
const firstPt = hist[0] || state.stats;
const statDefs = [
['pop', 'Popularité'],
['pib', 'PIB'],
['pouv', 'Pouvoir d’achat'],
['bud', 'Budget'],
['arm', 'Armée']
];
document.getElementById('end-stats-row').innerHTML = statDefs.map(([k, lbl]) => {
const cur = Math.round(Number(state.stats[k]) || 0);
const startVal = Math.round(Number(firstPt[k] ?? cur));
const delta = cur - startVal;
const peak = Math.max(cur, ...hist.map(pt => Math.round(Number(pt[k]) || 0)));
const deltaStr = delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : 'Stable';
const deltaCls = delta > 0 ? 'pos' : delta < 0 ? 'neg' : 'flat';
return `
<div class="end-stat-badge">
  <div class="end-stat-head">
    <span>${lbl}</span>
    <span class="end-stat-delta tabular ${deltaCls}">${deltaStr}</span>
  </div>
  <strong class="tabular" style="color:${GAUGE_HEX[k]}">${cur}%</strong>
  <div class="end-stat-bar"><div class="end-stat-fill" style="width:${Math.max(4, Math.min(100, cur))}%;background:${GAUGE_HEX[k]}"></div></div>
  <div class="end-stat-sub tabular">Départ ${startVal}% · Pic ${peak}%</div>
</div>`;
}).join('');

// 4-Domain Strategic Breakdown
const nationsList = Object.values(state.nations || {});
const alliesCount = nationsList.filter(n => n.allyWithPlayer && !isNationConquered(n)).length;
const vassalsCount = nationsList.filter(n => n.vassalOf === state.playerId && !isNationConquered(n)).length;
const tradePactsCount = nationsList.filter(n => n.tradeWithPlayer && !isNationConquered(n)).length;
const playerWarWinsEnd = (Array.isArray(state.warHistory) ? state.warHistory : []).filter(
h => h && (h.winnerId === state.playerId || h.winner === state.playerId) && (h.attacker === state.playerId || h.defender === state.playerId)
).length;
const finalWarsWon = Math.max(state.trophies?.warsWon || 0, playerWarWinsEnd);
const corp = state.corporate || null;
const corpPts = corp ? Math.round(corp.points || corp.basePoints || 0) : 0;
const corpBase = corp ? Math.round(corp.basePoints || corpPts || 1) : 1;
const corpDeltaPct = corp ? Math.round(((corpPts - corpBase) / Math.max(1, corpBase)) * 1000) / 10 : 0;
const debtPct = Math.round((state.debt?.ratioPct ?? 0) * 10) / 10;
const debtRating = state.debt?.rating || '—';
const lastMacro = Array.isArray(state.macroHistory) && state.macroHistory.length > 0 ? state.macroHistory[state.macroHistory.length - 1] : null;
const finalInflation = lastMacro && Number.isFinite(lastMacro.playerInflation) ? lastMacro.playerInflation : 2.1;
const totalTechs = typeof RESEARCH_TECHS_DEF !== 'undefined' ? RESEARCH_TECHS_DEF.length : 19;
const doneTechs = state.research?.completed?.length || 0;
const totalSpace = typeof SPACE_MILESTONES_DEF !== 'undefined' ? SPACE_MILESTONES_DEF.length : 6;
const doneSpace = state.spaceProgram?.completedStages?.length || 0;
const doneProjects = Array.isArray(state.completedProjects)
? state.completedProjects.length
: (state.trophies?.projectsCompleted || 0);
const ds = state.defconSystem || null;
const defconLv = typeof state.defcon === 'number' && Number.isFinite(state.defcon) ? state.defcon : 5;
const nukeProfileEnd = typeof getNationNuclearPowerProfile === 'function' ? getNationNuclearPowerProfile(state.playerId) : null;
const warheads = nukeProfileEnd && nukeProfileEnd.isNuclear
? (nukeProfileEnd.warheadsReal || nukeProfileEnd.tacticalWarheads || 0)
: (ds && typeof ds.warheads === 'number' ? Math.max(0, Math.round(ds.warheads)) : 0);
const hasNuke = Boolean((nukeProfileEnd && nukeProfileEnd.isNuclear) || (ds && (ds.programStage >= 3 || (ds.warheads || 0) > 0)));

const domainsEl = document.getElementById('end-domains-grid');
if (domainsEl) {
const corpSign = corpDeltaPct > 0 ? '+' : '';
domainsEl.innerHTML = `
<div class="end-domain-block">
  <h4>Empire &amp; Puissance Militaire</h4>
  <div class="end-domain-rows">
    <div class="end-domain-row"><span>Territoires contrôlés</span><strong class="tabular">${owned}</strong></div>
    <div class="end-domain-row"><span>Continents actifs</span><strong class="tabular">${contCount} / 6</strong></div>
    <div class="end-domain-row"><span>Guerres remportées</span><strong class="tabular">${finalWarsWon}</strong></div>
    <div class="end-domain-row"><span>Poches d’encerclement liquidées</span><strong class="tabular">${state.trophies?.pocketsLiquidated || 0}</strong></div>
    <div class="end-domain-row"><span>États vassaux</span><strong class="tabular">${vassalsCount}</strong></div>
  </div>
</div>
<div class="end-domain-block">
  <h4>Économie, Bourse &amp; Finances</h4>
  <div class="end-domain-rows">
    <div class="end-domain-row"><span>${escapeHTML(corp?.indexName || 'Indice boursier')}</span><strong class="tabular">${corpPts.toLocaleString('fr-FR')} pts (${corpSign}${corpDeltaPct}%)</strong></div>
    <div class="end-domain-row"><span>Dette publique &amp; Note</span><strong class="tabular">${debtPct}% PIB · ${escapeHTML(debtRating)}</strong></div>
    <div class="end-domain-row"><span>Inflation finale</span><strong class="tabular">${Number(finalInflation).toFixed(1)}%</strong></div>
    <div class="end-domain-row"><span>Grands Projets achevés</span><strong class="tabular">${doneProjects}</strong></div>
    <div class="end-domain-row"><span>Moyenne des indicateurs</span><strong class="tabular">${avgStats}%</strong></div>
  </div>
</div>
<div class="end-domain-block">
  <h4>Science, Espace &amp; Dissuasion</h4>
  <div class="end-domain-rows">
    <div class="end-domain-row"><span>Technologies R&amp;D</span><strong class="tabular">${doneTechs} / ${totalTechs}</strong></div>
    <div class="end-domain-row"><span>Jalons spatiaux</span><strong class="tabular">${doneSpace} / ${totalSpace}</strong></div>
    <div class="end-domain-row"><span>Dissuasion nucléaire</span><strong class="tabular">${hasNuke ? `${warheads} ogives` : 'Non nucléaire'}</strong></div>
    <div class="end-domain-row"><span>Niveau DEFCON final</span><strong class="tabular">DEFCON ${defconLv}</strong></div>
    <div class="end-domain-row"><span>Opérations clandestines</span><strong class="tabular">${state.trophies?.spyOpsWon || 0}</strong></div>
  </div>
</div>
<div class="end-domain-block">
  <h4>Diplomatie &amp; Stabilité</h4>
  <div class="end-domain-rows">
    <div class="end-domain-row"><span>Alliances actives</span><strong class="tabular">${alliesCount}</strong></div>
    <div class="end-domain-row"><span>Pactes commerciaux</span><strong class="tabular">${tradePactsCount}</strong></div>
    <div class="end-domain-row"><span>Résolutions ONU adoptées</span><strong class="tabular">${state.trophies?.unResolutionsPassed || 0}</strong></div>
    <div class="end-domain-row"><span>Scrutins remportés</span><strong class="tabular">${state.trophies?.electionsWon || 0}</strong></div>
    <div class="end-domain-row"><span>Crises mondiales gérées</span><strong class="tabular">${state.trophies?.worldCrisesHandled || 0}</strong></div>
  </div>
</div>`;
}

// Final World Order Top 5 (+ player row if outside top 5)
const worldOrderEl = document.getElementById('end-world-order');
if (worldOrderEl) {
const topRows = ranking.slice(0, 5).map((r, idx) => ({ ...r, rank: idx + 1 }));
const playerInTop = topRows.some(r => r.id === state.playerId);
if (!playerInTop && pRank > 0 && ranking[pRank - 1]) {
topRows.push({ ...ranking[pRank - 1], rank: pRank, isGap: true });
}
worldOrderEl.innerHTML = `
<div class="end-section-head-row">
  <h3 class="end-section-title">Ordre Mondial Final</h3>
  <span class="end-section-meta tabular">Top 5 sur ${activeNationsCount} nations · ${formatDate(state.turn)}</span>
</div>
<div class="end-rank-table" role="table" aria-label="Classement mondial final">
  <div class="end-rank-row is-head" role="row">
    <span>Rang</span><span>Nation</span><span>Régime</span><span class="text-right">Territoires</span><span class="text-right">Score</span>
  </div>
  ${topRows.map(row => {
    const isMe = row.id === state.playerId;
    const nat = state.nations[row.id];
    const rName = isMe ? pDisplayName : (nat?.name || row.name || row.id);
    const rIdeo = isMe ? regimeShort : (IDEOLOGY_INFO[nat?.ideology || 'centre']?.short || '—');
    const rTerr = Math.round(getOwnedCount(row.id) * 10) / 10;
    const rScore = Math.round(row.score || getPowerScore(row.id));
    return `${row.isGap ? '<div class="end-rank-gap">···</div>' : ''}
    <div class="end-rank-row ${isMe ? 'is-player' : ''}" role="row">
      <span class="tabular end-rank-num">#${row.rank}</span>
      <span class="end-rank-name">${escapeHTML(rName)}${isMe ? ' <em class="end-you-tag">(Vous)</em>' : ''}</span>
      <span class="end-rank-ideo">${escapeHTML(rIdeo)}</span>
      <span class="tabular text-right">${rTerr}</span>
      <span class="tabular text-right end-rank-score">${rScore.toLocaleString('fr-FR')}</span>
    </div>`;
  }).join('')}
</div>`;
}

const trophies = computeUnlockedTrophies(victory, pRank, owned);
const trophiesCntEl = document.getElementById('end-trophies-count');
if (trophiesCntEl) {
trophiesCntEl.textContent = `${trophies.length} ${trophies.length > 1 ? 'distinctions' : 'distinction'}`;
}
state.lastEndSummary = {
victory: Boolean(victory),
countryId: state.playerId,
countryName: pDisplayName,
epithet,
summaryText: String(summaryText || ''),
rank: pRank,
totalNations: activeNationsCount,
turn: state.turn,
dateLabel: formatDate(state.turn),
durationLabel,
grade: grade.letter,
gradeLabel: grade.label,
owned,
contCount,
score: finalScore,
regime: regimeShort,
warsWon: finalWarsWon,
pocketsLiquidated: state.trophies?.pocketsLiquidated || 0,
alliesCount,
vassalsCount,
debtPct,
debtRating,
corpDeltaPct,
defconLevel: defconLv,
techs: doneTechs,
totalTechs,
spaceStages: doneSpace,
totalSpaceStages: totalSpace,
stats: {
pop: Math.round(state.stats.pop || 0),
pib: Math.round(state.stats.pib || 0),
pouv: Math.round(state.stats.pouv || 0),
bud: Math.round(state.stats.bud || 0),
arm: Math.round(state.stats.arm || 0)
},
trophies: trophies.map(t => `${t.icon} ${t.name}`),
trophiesCount: trophies.length,
ironman: Boolean(state.campaignRules && state.campaignRules.ironman),
sandbox: Boolean(state.integrityCompromised),
challenge: state.activeChallenge ? {
name: state.activeChallenge.name,
medal: state.activeChallenge.completedMedal || null
} : null
};
document.getElementById('end-trophies').innerHTML = trophies.map(t => `
<div class="trophy-item">
<span style="font-size:20px">${t.icon}</span>
<div>
<strong style="display:block;font-size:12.5px;color:#f8fafc">${escapeHTML(t.name)}</strong>
<span style="font-size:11.5px;color:var(--text-muted)">${escapeHTML(t.desc)}</span>
</div>
</div>
`).join('');
renderEndChronicleList('all');
recordPantheonRun(victory, getPowerScore(state.playerId), owned, state.activeChallenge ? state.activeChallenge.completedMedal : null);

// Bind interactive tabs, chart mode buttons, and chronicle filters
const modalEl = document.getElementById('modal-end');
if (modalEl) {
modalEl.querySelectorAll('[data-end-tab]').forEach(btn => {
btn.onclick = () => {
SFX.click();
switchEndModalTab(btn.dataset.endTab);
};
});
modalEl.querySelectorAll('[data-end-chart-mode]').forEach(btn => {
btn.onclick = () => {
SFX.click();
_endChartHoverIdx = -1;
drawEndChart(btn.dataset.endChartMode);
};
});
modalEl.querySelectorAll('[data-end-map-mode]').forEach(btn => {
btn.onclick = () => {
SFX.click();
drawEndCountryMap(btn.dataset.endMapMode);
};
});
modalEl.querySelectorAll('[data-chron-filter]').forEach(btn => {
btn.onclick = () => {
SFX.click();
renderEndChronicleList(btn.dataset.chronFilter);
};
});
}

const narrativeRecapLines = buildCampaignNarrativeRecap(victory, {
pDisplayName,
regimeShort,
durationLabel,
pRank,
owned,
contCount,
voluntary: isVoluntary,
ranking,
corpDeltaPct,
debtPct,
debtRating,
doneSpace,
doneTechs,
totalTechs,
doneProjects,
defconLevel: defconLv,
warheads
});
const narrativeEl = document.getElementById('end-narrative-recap');
if (narrativeEl) {
narrativeEl.innerHTML = `
<div class="end-narrative-head">
  <h3 class="end-section-title">Ce que l’Histoire retiendra de votre partie</h3>
  <span class="end-section-meta tabular">${escapeHTML(pDisplayName)} · 2026 – ${escapeHTML(formatDate(state.turn))}</span>
</div>
<div class="end-narrative-list">
  ${narrativeRecapLines.map(item => `
  <div class="end-narrative-item ${item.isVerdict ? 'is-verdict' : ''}">
    <span class="end-narrative-ico" aria-hidden="true">${item.icon}</span>
    <span>${escapeHTML(item.text)}</span>
  </div>`).join('')}
</div>`;
}
if (state.lastEndSummary) {
state.lastEndSummary.voluntary = isVoluntary;
state.lastEndSummary.narrativeLines = narrativeRecapLines.map(item => item.text);
}

const contEndBtn = document.getElementById('btn-end-continue');
if (contEndBtn) {
if (victory || isVoluntary) {
contEndBtn.style.display = 'inline-flex';
contEndBtn.onclick = () => {
state.ended = false;
if (victory && !isVoluntary) state.endlessMode = true;
if (typeof setActiveSessionFlag === 'function') setActiveSessionFlag(true);
if (typeof performAutoSave === 'function') performAutoSave(isVoluntary ? 'Reprise mandat' : 'Mode infini', true);
closeModal('modal-end');
addChronicle(
isVoluntary
? '▶ REPRISE DU MANDAT : Vous revenez aux commandes pour poursuivre votre campagne !'
: '♾️ MODE CAMPAGNE LONGUE : Vous poursuivez la gouvernance au-delà de la victoire !',
'good'
);
setTicker(isVoluntary ? 'MANDAT REPRIS : Votre gouvernance continue !' : 'CAMPAGNE PROLONGÉE : La partie continue sans limite de temps !');
if (!state.currentCard || !state.currentCard.card) {
drawNextCard();
}
updateAllHUD();
};
} else {
contEndBtn.style.display = 'none';
contEndBtn.onclick = null;
}
}
switchEndModalTab('overview');
openModal('modal-end');
_endMapMode = 'territory';
drawEndCountryMap('territory');
requestAnimationFrame(() => drawEndCountryMap(_endMapMode));
_endChartMode = 'gauges';
_endChartHoverIdx = -1;
drawEndChart('gauges');
initEndTimelapse();
}

function renderEndChartKeyMoments(mode) {
const el = document.getElementById('end-key-moments');
if (!el) return;
const hist = Array.isArray(state.history) && state.history.length > 0 ? state.history : [{ turn: 1, ...state.stats }];
if (mode === 'finance') {
const corpH = Array.isArray(state.corpHistory) && state.corpHistory.length > 0 ? state.corpHistory : [Math.round(state.corporate?.points || 7500)];
const debtH = Array.isArray(state.debtHistory) && state.debtHistory.length > 0 ? state.debtHistory : [Math.round(state.debt?.ratioPct || 80)];
const maxCorp = Math.max(...corpH);
const minDebt = Math.min(...debtH);
const maxDebt = Math.max(...debtH);
const curCorp = corpH[corpH.length - 1];
el.innerHTML = `
<div class="end-moment-item"><span>Sommet boursier</span><strong class="tabular">${Math.round(maxCorp).toLocaleString('fr-FR')} pts</strong></div>
<div class="end-moment-item"><span>Clôture boursière</span><strong class="tabular">${Math.round(curCorp).toLocaleString('fr-FR')} pts</strong></div>
<div class="end-moment-item"><span>Dette minimale</span><strong class="tabular">${Number(minDebt).toFixed(1)}% PIB</strong></div>
<div class="end-moment-item"><span>Pic d’endettement</span><strong class="tabular">${Number(maxDebt).toFixed(1)}% PIB</strong></div>`;
return;
}
if (mode === 'inflation') {
const macroH = Array.isArray(state.macroHistory) && state.macroHistory.length > 0 ? state.macroHistory : [{ turn: 1, playerInflation: 2.1, worldInflation: 2.4 }];
const pVals = macroH.map(m => Number(m.playerInflation ?? 2.1));
const wVals = macroH.map(m => Number(m.worldInflation ?? 2.4));
const avgP = (pVals.reduce((a, b) => a + b, 0) / pVals.length).toFixed(1);
const maxP = Math.max(...pVals).toFixed(1);
const minP = Math.min(...pVals).toFixed(1);
const lastW = wVals[wVals.length - 1].toFixed(1);
el.innerHTML = `
<div class="end-moment-item"><span>Inflation moyenne</span><strong class="tabular">${avgP}%</strong></div>
<div class="end-moment-item"><span>Pic inflationniste</span><strong class="tabular">${maxP}%</strong></div>
<div class="end-moment-item"><span>Plancher inflation</span><strong class="tabular">${minP}%</strong></div>
<div class="end-moment-item"><span>Moyenne mondiale finale</span><strong class="tabular">${lastW}%</strong></div>`;
return;
}
let bestPib = hist[0], bestPop = hist[0], worstPop = hist[0];
hist.forEach(pt => {
if ((pt.pib || 0) > (bestPib.pib || 0)) bestPib = pt;
if ((pt.pop || 0) > (bestPop.pop || 0)) bestPop = pt;
if ((pt.pop || 0) < (worstPop.pop || 0)) worstPop = pt;
});
el.innerHTML = `
<div class="end-moment-item"><span>Pic de PIB</span><strong class="tabular">${Math.round(bestPib.pib || 0)}% (T${bestPib.turn || 1})</strong></div>
<div class="end-moment-item"><span>Apogée Popularité</span><strong class="tabular">${Math.round(bestPop.pop || 0)}% (T${bestPop.turn || 1})</strong></div>
<div class="end-moment-item"><span>Plus bas Popularité</span><strong class="tabular">${Math.round(worstPop.pop || 0)}% (T${worstPop.turn || 1})</strong></div>
<div class="end-moment-item"><span>Durée archivée</span><strong class="tabular">${formatCampaignDuration(state.turn)}</strong></div>`;
}

function bindEndChartHover(cv) {
if (!cv || _endChartHoverBound) return;
_endChartHoverBound = true;
const updateHoverFromClientX = clientX => {
const rect = cv.getBoundingClientRect();
if (!rect || rect.width <= 0) return;
const padL = 46, padR = 20;
const plotW = Math.max(40, rect.width - padL - padR);
const relX = clientX - rect.left - padL;
const seriesLen = getEndChartPointCount(_endChartMode);
if (seriesLen < 2) return;
const ratio = Math.max(0, Math.min(1, relX / plotW));
const idx = Math.round(ratio * (seriesLen - 1));
if (idx !== _endChartHoverIdx) {
_endChartHoverIdx = idx;
drawEndChart(_endChartMode);
}
};
cv.addEventListener('mousemove', evt => updateHoverFromClientX(evt.clientX));
cv.addEventListener('mouseleave', () => {
if (_endChartHoverIdx !== -1) {
_endChartHoverIdx = -1;
drawEndChart(_endChartMode);
}
const tip = document.getElementById('end-chart-tooltip');
if (tip) tip.style.display = 'none';
});
cv.addEventListener('click', evt => updateHoverFromClientX(evt.clientX));
}
function getEndChartPointCount(mode) {
if (mode === 'finance') {
return Math.max((state.corpHistory || []).length, (state.debtHistory || []).length, 1);
}
if (mode === 'inflation') {
return Math.max((state.macroHistory || []).length, 1);
}
return Math.max((state.history || []).length, 1);
}
function drawEndChart(mode = _endChartMode) {
_endChartMode = mode || 'gauges';
const cv = document.getElementById('hc');
if (!cv) return;
bindEndChartHover(cv);
document.querySelectorAll('[data-end-chart-mode]').forEach(b => {
b.classList.toggle('active', b.dataset.endChartMode === _endChartMode);
});
const titleEl = document.getElementById('end-chart-title');
const legendEl = document.getElementById('end-chart-legend');
const tipEl = document.getElementById('end-chart-tooltip');

const dpr = Math.min(2, window.devicePixelRatio || 1);
const cssW = cv.clientWidth || 820;
const cssH = cv.clientHeight || 260;
if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
cv.width = Math.round(cssW * dpr);
cv.height = Math.round(cssH * dpr);
}
const ctx = cv.getContext('2d');
ctx.save();
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
const W = cssW;
const H = cssH;
ctx.clearRect(0, 0, W, H);
const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
bgGrad.addColorStop(0, '#0D1732');
bgGrad.addColorStop(1, '#060B1A');
ctx.fillStyle = bgGrad;
ctx.fillRect(0, 0, W, H);
const padL = 46, padR = 20, padT = 28, padB = 28;
const plotW = Math.max(40, W - padL - padR);
const plotH = Math.max(40, H - padT - padB);

const drawGridY = (labels) => {
ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
ctx.lineWidth = 1;
ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
ctx.fillStyle = '#94a3b8';
labels.forEach(([frac, text]) => {
const y = padT + plotH - frac * plotH;
ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
ctx.fillText(text, 6, y + 3.5);
});
};

const drawPolyline = (vals, minV, maxV, color, withFill = true) => {
if (!vals || vals.length === 0) return;
const span = Math.max(0.001, maxV - minV);
ctx.save();
ctx.strokeStyle = color;
ctx.lineWidth = 2.2;
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
ctx.beginPath();
let lastX = padL, lastY = padT + plotH;
vals.forEach((v, i) => {
const x = vals.length > 1 ? padL + (i / (vals.length - 1)) * plotW : padL + plotW / 2;
const frac = Math.max(0, Math.min(1, (v - minV) / span));
const y = padT + plotH - frac * plotH;
if (i === 0) ctx.moveTo(x, y);
else ctx.lineTo(x, y);
lastX = x; lastY = y;
});
if (vals.length > 1) ctx.stroke();
if (withFill && vals.length > 1) {
ctx.lineTo(lastX, padT + plotH);
ctx.lineTo(padL, padT + plotH);
ctx.closePath();
const aGrad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
aGrad.addColorStop(0, `${color}24`);
aGrad.addColorStop(1, `${color}00`);
ctx.fillStyle = aGrad;
ctx.fill();
}
ctx.beginPath();
ctx.arc(lastX, lastY, 3.4, 0, Math.PI * 2);
ctx.fillStyle = color;
ctx.fill();
ctx.restore();
};

const drawHoverLine = (idx, count, tooltipLines, turnNum) => {
if (idx < 0 || idx >= count || count < 2) {
if (tipEl) tipEl.style.display = 'none';
return;
}
const hx = padL + (idx / (count - 1)) * plotW;
ctx.save();
ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
ctx.setLineDash([4, 4]);
ctx.lineWidth = 1;
ctx.beginPath();
ctx.moveTo(hx, padT);
ctx.lineTo(hx, padT + plotH);
ctx.stroke();
ctx.restore();
if (tipEl) {
tipEl.style.display = 'block';
const leftPct = Math.min(72, Math.max(4, (hx / W) * 100));
tipEl.style.left = `${leftPct}%`;
tipEl.innerHTML = `<div class="end-tip-head tabular">Tour ${turnNum} · ${escapeHTML(formatDate(turnNum))}</div>${tooltipLines.join('')}`;
}
};

if (_endChartMode === 'finance') {
if (titleEl) titleEl.textContent = `Trajectoire Boursière (${state.corporate?.indexName || 'Indice'}) & Dette Publique`;
const corpH = Array.isArray(state.corpHistory) && state.corpHistory.length > 0 ? state.corpHistory.map(Number) : [Math.round(state.corporate?.points || 7500)];
const debtH = Array.isArray(state.debtHistory) && state.debtHistory.length > 0 ? state.debtHistory.map(Number) : [Number(state.debt?.ratioPct || 80)];
const n = Math.max(corpH.length, debtH.length);
const cBase = corpH[0] || 1;
const corpIdxPct = corpH.map(v => Math.round((v / cBase) * 100));
const minY = Math.max(0, Math.floor(Math.min(...corpIdxPct, ...debtH) / 20) * 20 - 10);
const maxY = Math.ceil(Math.max(140, ...corpIdxPct, ...debtH) / 20) * 20;
drawGridY([
[0, `${minY}`],
[0.5, `${Math.round((minY + maxY) / 2)}`],
[1, `${maxY}`]
]);
drawPolyline(corpIdxPct, minY, maxY, '#38BDF8', true);
drawPolyline(debtH, minY, maxY, '#F59E0B', false);
if (legendEl) {
legendEl.innerHTML = `
<div class="legend-item"><span class="legend-swatch" style="background:#38BDF8"></span>${escapeHTML(state.corporate?.indexName || 'Bourse')} (Base 100)</div>
<div class="legend-item"><span class="legend-swatch" style="background:#F59E0B"></span>Dette publique (% PIB)</div>`;
}
ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
ctx.fillStyle = '#cbd5e1';
ctx.fillText('Tour 1', padL, H - 8);
ctx.fillText(`Tour ${state.turn}`, W - padR - 58, H - 8);
if (_endChartHoverIdx >= 0 && n >= 2) {
const hi = Math.min(n - 1, _endChartHoverIdx);
const cVal = corpH[Math.min(hi, corpH.length - 1)];
const dVal = debtH[Math.min(hi, debtH.length - 1)];
const tEst = Math.max(1, Math.round(1 + (hi / Math.max(1, n - 1)) * Math.max(0, state.turn - 1)));
drawHoverLine(hi, n, [
`<div class="end-tip-row"><span style="color:#38BDF8">Bourse</span><strong class="tabular">${Math.round(cVal).toLocaleString('fr-FR')} pts</strong></div>`,
`<div class="end-tip-row"><span style="color:#F59E0B">Dette</span><strong class="tabular">${Number(dVal).toFixed(1)}% PIB</strong></div>`
], tEst);
}
} else if (_endChartMode === 'inflation') {
if (titleEl) titleEl.textContent = 'Inflation Nationale vs Moyenne Mondiale';
const macroH = Array.isArray(state.macroHistory) && state.macroHistory.length > 0
? state.macroHistory
: [{ turn: 1, playerInflation: 2.1, worldInflation: 2.4 }];
const pInf = macroH.map(m => Number(m.playerInflation ?? 2.1));
const wInf = macroH.map(m => Number(m.worldInflation ?? 2.4));
const minY = Math.min(0, Math.floor(Math.min(...pInf, ...wInf)));
const maxY = Math.max(6, Math.ceil(Math.max(...pInf, ...wInf) + 1));
drawGridY([
[0, `${minY}%`],
[0.5, `${((minY + maxY) / 2).toFixed(1)}%`],
[1, `${maxY}%`]
]);
drawPolyline(wInf, minY, maxY, '#94A3B8', false);
drawPolyline(pInf, minY, maxY, '#FB7185', true);
if (legendEl) {
legendEl.innerHTML = `
<div class="legend-item"><span class="legend-swatch" style="background:#FB7185"></span>Inflation nationale (%)</div>
<div class="legend-item"><span class="legend-swatch" style="background:#94A3B8"></span>Moyenne mondiale (%)</div>`;
}
ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
ctx.fillStyle = '#cbd5e1';
ctx.fillText(`Tour ${macroH[0].turn || 1}`, padL, H - 8);
ctx.fillText(`Tour ${macroH[macroH.length - 1].turn || state.turn}`, W - padR - 58, H - 8);
if (_endChartHoverIdx >= 0 && macroH.length >= 2) {
const hi = Math.min(macroH.length - 1, _endChartHoverIdx);
const pt = macroH[hi];
drawHoverLine(hi, macroH.length, [
`<div class="end-tip-row"><span style="color:#FB7185">Nationale</span><strong class="tabular">${Number(pt.playerInflation ?? 0).toFixed(1)}%</strong></div>`,
`<div class="end-tip-row"><span style="color:#94A3B8">Mondiale</span><strong class="tabular">${Number(pt.worldInflation ?? 0).toFixed(1)}%</strong></div>`
], pt.turn || hi + 1);
}
} else {
if (titleEl) titleEl.textContent = 'Trajectoire des indicateurs du régime';
drawGridY([[0, '0%'], [0.25, '25%'], [0.5, '50%'], [0.75, '75%'], [1, '100%']]);
const series = [
['pop', GAUGE_HEX.pop, 'Popularité'],
['pib', GAUGE_HEX.pib, 'PIB'],
['pouv', GAUGE_HEX.pouv, 'Pouvoir d’achat'],
['bud', GAUGE_HEX.bud, 'Budget'],
['arm', GAUGE_HEX.arm, 'Armée']
];
let lx = padL;
ctx.font = '600 10.5px "DM Sans", sans-serif';
series.forEach(([, color, lbl]) => {
ctx.fillStyle = color;
ctx.fillRect(lx, 10, 10, 3);
ctx.fillStyle = '#e2e8f0';
const shortLbl = lbl === 'Pouvoir d’achat' ? 'Pouv' : lbl === 'Popularité' ? 'Pop' : lbl === 'Budget' ? 'Bud' : lbl === 'Armée' ? 'Arm' : lbl;
ctx.fillText(shortLbl, lx + 14, 15);
lx += 54;
});
const hist = state.history || [];
if (hist.length >= 2) {
series.forEach(([key, color]) => {
drawPolyline(hist.map(pt => Number(pt[key]) || 0), 0, 100, color, true);
});
ctx.font = '10.5px "JetBrains Mono", ui-monospace, monospace';
ctx.fillStyle = '#cbd5e1';
ctx.fillText(`Tour ${hist[0].turn || 1}`, padL, H - 8);
ctx.fillText(`Tour ${hist[hist.length - 1].turn || state.turn}`, W - padR - 58, H - 8);
if (_endChartHoverIdx >= 0) {
const hi = Math.min(hist.length - 1, _endChartHoverIdx);
const pt = hist[hi];
drawHoverLine(hi, hist.length, series.map(([key, color, lbl]) =>
`<div class="end-tip-row"><span style="color:${color}">${lbl}</span><strong class="tabular">${Math.round(pt[key] || 0)}%</strong></div>`
), pt.turn || hi + 1);
}
}
if (legendEl) {
legendEl.innerHTML = series.map(([, color, lbl]) =>
`<div class="legend-item"><span class="legend-swatch" style="background:${color}"></span>${lbl}</div>`
).join('');
}
}
ctx.restore();
renderEndChartKeyMoments(_endChartMode);
}
const mapCanvas = document.getElementById('c');
const mapCtx = mapCanvas.getContext('2d', { alpha: false });
const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", sans-serif';
let cachedMapW = 900;
let cachedMapH = 480;
let cachedMapDpr = 1;
let cachedMapPadX = 180;
let cachedMapPadY = 100;
let cachedCanvasRect = { left: 0, top: 0, width: 900, height: 480 };
let cachedSeaGrad = null;
let cachedSeaGradKey = '';
let hasOpenModal = false;
let lastModalRenderTs = 0;
function refreshCachedCanvasRect() {
const r = mapCanvas.getBoundingClientRect();
if (r && r.width > 0 && r.height > 0) {
cachedCanvasRect = { left: r.left, top: r.top, width: r.width, height: r.height };
}
return cachedCanvasRect;
}
function getCachedCanvasRect() {
if (!cachedCanvasRect || cachedCanvasRect.width <= 0 || cachedCanvasRect.height <= 0) {
return refreshCachedCanvasRect();
}
return cachedCanvasRect;
}
const baseMapCanvas = document.createElement('canvas');
const baseMapCtx = baseMapCanvas.getContext('2d', { alpha: false });
var mapStateVersion = 1;
var lastBaseMapKey = '';
var baseSnap = {
valid: false,
cw: 0, ch: 0, dpr: 1,
padX: 0, padY: 0,
totalScale: 1, offsetX: 0, offsetY: 0, mapW: 1600,
stateSig: ''
};
let lastMotionTs = 0;
let lastLoopTs = 0;
let cachedFrameStateVer = -1;
let cachedFrameContStatus = Object.create(null);
let cachedFrameOwnerGroups = Object.create(null);
let cachedFramePlayerWarSet = new Set();
let cachedFramePower = null;
let cachedFramePowerMode = false;
let cachedFrameStraitStatus = Object.create(null);
let cachedHasStraitBlockade = false;
const _drawnDefZonesSet = new Set();
let cachedFrameCrisisActors = null;
let cachedFrameDynNations = [];
