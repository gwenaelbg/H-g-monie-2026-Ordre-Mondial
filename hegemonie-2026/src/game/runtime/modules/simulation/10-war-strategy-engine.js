// Module : 12-war-strategy-engine.js
// Domaine : Système de Guerre Stratégique Interarmées (3 secteurs, armes combinées, météo, renseignement, encerclement, PC & Salle d'Opérations)

const WAR_TERRAINS = {
  plains: {
    id: 'plains',
    name: 'Plaines & Corridor',
    icon: '🌾',
    armorMult: 1.32,
    infMult: 0.96,
    airMult: 1.15,
    defBonus: 0.96,
    supplyMult: 1.0,
    summary: 'Blindés +32 % · Air +15 % · Défense exposée'
  },
  urban: {
    id: 'urban',
    name: 'Métropole & Nœud',
    icon: '🏙️',
    armorMult: 0.76,
    infMult: 1.26,
    airMult: 0.92,
    defBonus: 1.24,
    supplyMult: 0.94,
    summary: 'Infanterie +26 % · Défense +24 % · Blindés -24 %'
  },
  mountain: {
    id: 'mountain',
    name: 'Relief & Cols',
    icon: '⛰️',
    armorMult: 0.70,
    infMult: 1.28,
    airMult: 0.88,
    defBonus: 1.32,
    supplyMult: 0.85,
    summary: 'Défense +32 % · Infanterie +28 % · Blindés -30 %'
  },
  coastal: {
    id: 'coastal',
    name: 'Littoral & Ports',
    icon: '⚓',
    armorMult: 0.95,
    infMult: 1.06,
    airMult: 1.10,
    defBonus: 1.10,
    supplyMult: 1.08,
    summary: 'Marine & Amphibie décisifs · Logistique +8 %'
  },
  desert: {
    id: 'desert',
    name: 'Désert & Steppes',
    icon: '🏜️',
    armorMult: 1.28,
    infMult: 0.90,
    airMult: 1.20,
    defBonus: 0.92,
    supplyMult: 0.84,
    summary: 'Blindés +28 % · Air +20 % · Logistique tendue'
  },
  forest: {
    id: 'forest',
    name: 'Forêts & Bocage',
    icon: '🌲',
    armorMult: 0.84,
    infMult: 1.18,
    airMult: 0.86,
    defBonus: 1.16,
    supplyMult: 0.96,
    summary: 'Infanterie +18 % · Défense +16 % · Air -14 %'
  }
};

const SECTOR_ORDERS = {
  assault: {
    id: 'assault',
    label: 'Assaut',
    icon: '⚡',
    attMult: 1.32,
    defMult: 0.82,
    orgDrain: 10,
    supplyDrain: 6,
    fortDmg: 0.18,
    desc: 'Percée frontale (+32 % attaque, -18 % défense, forte usure).'
  },
  hold: {
    id: 'hold',
    label: 'Tenir',
    icon: '🛡️',
    attMult: 0.42,
    defMult: 1.36,
    orgDrain: -14,
    supplyDrain: 1,
    fortDmg: 0,
    desc: 'Retranchement (+36 % défense, +14 % cohésion, économise le ravitaillement).'
  },
  pin: {
    id: 'pin',
    label: 'Pilonnage',
    icon: '🎯',
    attMult: 0.92,
    defMult: 1.08,
    orgDrain: 4,
    supplyDrain: 4,
    fortDmg: 0.58,
    desc: 'Détruit forts & retranchements, fixe les réserves adverses.'
  },
  exploit: {
    id: 'exploit',
    label: 'Déborder',
    icon: '↪️',
    attMult: 1.14,
    defMult: 0.88,
    orgDrain: 7,
    supplyDrain: 5,
    fortDmg: 0.12,
    desc: 'Manœuvre d’encerclement : coupe le ravitaillement adverse et ouvre une poche.'
  }
};

const WAR_AI_DOCTRINES = {
  blitzkrieg: { id: 'blitzkrieg', name: 'Guerre Éclair', focus: 'flanks', arms: { armor: 42, infantry: 28, air: 20, naval: 10 } },
  deep_defense: { id: 'deep_defense', name: 'Défense en Profondeur', focus: 'center', arms: { armor: 22, infantry: 48, air: 18, naval: 12 } },
  air_superiority: { id: 'air_superiority', name: 'Maîtrise Aérienne', focus: 'balanced', arms: { armor: 24, infantry: 30, air: 34, naval: 12 } },
  attrition: { id: 'attrition', name: 'Guerre d’Usure', focus: 'weakest', arms: { armor: 20, infantry: 50, air: 18, naval: 12 } },
  maritime: { id: 'maritime', name: 'Projection Navale', focus: 'logistics', arms: { armor: 20, infantry: 32, air: 24, naval: 24 } }
};

const WAR_OP_ACTIONS = [
  {
    id: 'artillery',
    icon: '💣',
    name: 'Barrage d’artillerie',
    pcCost: 2,
    budCost: 2,
    needsSector: true,
    desc: 'Détruit 1 niveau de fort, brise -38 % de retranchement et secoue la cohésion ennemie sur le secteur ciblé.'
  },
  {
    id: 'sead',
    icon: '✈️',
    name: 'Frappe SEAD (Ciel)',
    pcCost: 2,
    budCost: 2,
    needsSector: false,
    desc: 'Neutralise la DCA ennemie : +22 % Supériorité Aérienne immédiate et -10 % ravitaillement ennemi.'
  },
  {
    id: 'airborne',
    icon: '🪂',
    name: 'Parachutage tactique',
    pcCost: 3,
    budCost: 3,
    needsSector: true,
    desc: 'Forces spéciales derrière les lignes du secteur ciblé : +12 % contrôle, -22 % logistique ennemie, -16 % cohésion.'
  },
  {
    id: 'recon',
    icon: '🛰️',
    name: 'Recon & Guerre Élec.',
    pcCost: 1,
    budCost: 1,
    needsSector: false,
    desc: 'Renseignement à 96 % (lève le brouillard de guerre), révèle la cible IA et réduit la coordination ennemie (-12 %).'
  },
  {
    id: 'airlift',
    icon: '📦',
    name: 'Pont aérien massif',
    pcCost: 2,
    budCost: 3,
    needsSector: false,
    desc: 'Parachute +36 % de ravitaillement sur le théâtre et lève l’état de coupure logistique.'
  },
  {
    id: 'rotate',
    icon: '🪖',
    name: 'Relève & Réserves',
    pcCost: 2,
    budCost: 2,
    needsSector: false,
    desc: 'Fait tourner les brigades fraîches : +24 % Cohésion/Organisation et +12 % retranchement sur les secteurs en défense.'
  },
  {
    id: 'pincer_drive',
    icon: '↪️',
    name: 'Manœuvre de Tenaille',
    pcCost: 2,
    budCost: 2,
    needsSector: true,
    encirclementOp: 'pincer',
    desc: 'Poussée coordonnée des flancs (+6 % sur les ailes adjacentes) pour refermer une poche sur le secteur ciblé (-4 % seuil de fermeture pendant 2 tours).'
  },
  {
    id: 'crush_pocket',
    icon: '💥',
    name: 'Liquidation de Poche',
    pcCost: 2,
    budCost: 2,
    needsSector: true,
    encirclementOp: 'crush',
    desc: 'Concentré d’artillerie et blindés sur une poche ennemie : -55 % intégrité, -40 % ravitaillement de poche et liquidation immédiate si affaiblie.'
  },
  {
    id: 'breakout',
    icon: '🛡️',
    name: 'Percée de Dégagement',
    pcCost: 2,
    budCost: 2,
    needsSector: true,
    encirclementOp: 'breakout',
    desc: 'Ouvre un corridor blindé pour sauver un secteur allié encerclé (+35 % ravitaillement de poche, +40 % intégrité, poussée +9 % sur l’aile de secours).'
  }
];

function computeTheaterWeather(targetId, turnNum) {
  const def = typeof getCountryDef === 'function' ? getCountryDef(targetId) : COUNTRIES_MAP[targetId];
  const monthIdx = ((Math.max(1, turnNum || state.turn || 1) - 1) % 12); // 0=Jan ... 11=Dec
  const lat = def && Array.isArray(def.capitalLL) ? def.capitalLL[1] : 35;
  const cont = def ? def.cont : 'EU';
  const absLat = Math.abs(lat);
  const isNorthWinter = (lat >= 28 && (monthIdx <= 1 || monthIdx === 11));
  const isSouthWinter = (lat <= -28 && (monthIdx >= 5 && monthIdx <= 7));
  const isMudSpring = (absLat >= 38 && ((lat > 0 && (monthIdx === 2 || monthIdx === 3 || monthIdx === 9)) || (lat < 0 && (monthIdx === 8 || monthIdx === 9))));
  const isMonsoon = ((cont === 'AS' || cont === 'AF') && absLat < 28 && (monthIdx >= 5 && monthIdx <= 8));
  const isSandHeat = ((cont === 'ME' || (cont === 'AF' && lat > 12)) && (monthIdx >= 4 && monthIdx <= 8));

  if (isNorthWinter || isSouthWinter) {
    return {
      id: 'winter',
      label: 'Hiver & Gel sévère',
      icon: '❄️',
      armorMult: 0.82,
      airMult: 0.86,
      defMult: 1.18,
      supplyDrainMult: 1.22,
      tip: 'Blindés -18 % · Air -14 % · Défense +18 % · Usure logistique +22 %'
    };
  }
  if (isMudSpring || isMonsoon) {
    return {
      id: 'mud',
      label: isMonsoon ? 'Mousson tropicale' : 'Boue & Pluies',
      icon: '🌧️',
      armorMult: 0.78,
      airMult: 0.80,
      defMult: 1.12,
      supplyDrainMult: 1.15,
      tip: 'Blindés -22 % · Air -20 % · Défense +12 % · Progression freinée'
    };
  }
  if (isSandHeat) {
    return {
      id: 'heat',
      label: 'Tempête de sable & Chaleur',
      icon: '🌪️',
      armorMult: 0.94,
      airMult: 0.85,
      defMult: 1.0,
      supplyDrainMult: 1.24,
      tip: 'Air -15 % · Ravitaillement consommé +24 %'
    };
  }
  return {
    id: 'clear',
    label: 'Ciel dégagé',
    icon: '☀️',
    armorMult: 1.08,
    airMult: 1.14,
    defMult: 1.0,
    supplyDrainMult: 0.95,
    tip: 'Conditions optimales : Aviation +14 % · Blindés +8 %'
  };
}

function pickTerrainProfileForNation(targetId, isAmphibious) {
  const def = COUNTRIES_MAP[targetId];
  const cont = def ? def.cont : 'EU';
  const id = targetId || '';
  const mountainIds = new Set(['CH', 'AT', 'NP', 'BT', 'AF', 'TJ', 'KG', 'AM', 'GE', 'AZ', 'PE', 'BO', 'CL', 'EC', 'CO', 'ET', 'IR', 'TR', 'NO', 'JP', 'KR', 'KP', 'AL', 'ME', 'BA', 'SI', 'AD', 'LS']);
  const desertIds = new Set(['SA', 'AE', 'QA', 'OM', 'YE', 'KW', 'IQ', 'JO', 'EG', 'LY', 'DZ', 'TN', 'MA', 'MR', 'ML', 'NE', 'TD', 'SD', 'SO', 'KZ', 'UZ', 'TM', 'MN', 'NA', 'BW', 'AU', 'EH']);
  const forestIds = new Set(['BR', 'CD', 'CG', 'GA', 'CM', 'FI', 'SE', 'CA', 'RU', 'BY', 'UA', 'VN', 'LA', 'KH', 'MM', 'MY', 'ID', 'PG', 'GY', 'SR', 'VE', 'DE', 'PL', 'LV', 'EE', 'LT']);

  let flankA = 'plains';
  let center = 'urban';
  let flankC = isAmphibious ? 'coastal' : 'plains';

  if (mountainIds.has(id)) {
    flankA = 'mountain';
    center = 'urban';
    flankC = isAmphibious ? 'coastal' : 'mountain';
  } else if (desertIds.has(id)) {
    flankA = 'desert';
    center = 'urban';
    flankC = isAmphibious ? 'coastal' : 'desert';
  } else if (forestIds.has(id)) {
    flankA = 'forest';
    center = 'urban';
    flankC = isAmphibious ? 'coastal' : 'forest';
  } else if (def && !def.isLandlocked) {
    flankA = isAmphibious ? 'coastal' : (cont === 'EU' ? 'plains' : 'forest');
    center = 'urban';
    flankC = 'coastal';
  } else {
    flankA = 'plains';
    center = 'urban';
    flankC = cont === 'AF' || cont === 'SA' ? 'forest' : 'plains';
  }

  return [flankA, center, flankC];
}

function chooseAIDoctrineForNation(nationId) {
  const n = state.nations[nationId];
  const def = COUNTRIES_MAP[nationId];
  if (!n) return WAR_AI_DOCTRINES.deep_defense;
  if (n.ideology === 'fasciste' || n.army >= 76) return WAR_AI_DOCTRINES.blitzkrieg;
  if (def && !def.isLandlocked && (nationId === 'US' || nationId === 'GB' || nationId === 'JP' || nationId === 'AU' || nationId === 'FR' || nationId === 'IT')) {
    return WAR_AI_DOCTRINES.maritime;
  }
  if ((n.economy || 50) >= 68) return WAR_AI_DOCTRINES.air_superiority;
  if (n.tier === 'petite' || n.tier === 'moyenne') return WAR_AI_DOCTRINES.deep_defense;
  return WAR_AI_DOCTRINES.attrition;
}

function computeCombinedArmsSynergy(arms, isCoastal) {
  const a = arms || { armor: 30, infantry: 35, air: 25, naval: 10 };
  const armor = a.armor || 0;
  const inf = a.infantry || 0;
  const air = a.air || 0;
  const naval = a.naval || 0;
  let score = 0;
  if (armor >= 15 && armor <= 45) score++;
  if (inf >= 20 && inf <= 50) score++;
  if (air >= 15 && air <= 40) score++;
  if (!isCoastal || naval >= 10) score++;

  if (score === 4) return { mult: 1.15, label: 'Synergie Interarmées Optimale (+15 %)', tier: 'optimal' };
  if (score === 3) return { mult: 1.07, label: 'Coordination Interarmées (+7 %)', tier: 'good' };
  if (inf < 10) return { mult: 0.88, label: 'Manque d’infanterie d’accompagnement (-12 %)', tier: 'warn' };
  if (air < 5) return { mult: 0.92, label: 'Couverture aérienne absente (-8 %)', tier: 'warn' };
  return { mult: 1.0, label: 'Composition spécialisée (0 %)', tier: 'neutral' };
}

function normalizePercentBucket(arr, lockedIdx, delta) {
  const out = arr.map(v => Math.max(0, Math.round(v)));
  const n = out.length;
  const cur = out[lockedIdx];
  const next = Math.max(0, Math.min(100, cur + delta));
  let diff = next - cur;
  if (diff === 0) return out;
  out[lockedIdx] = next;
  // Redistribute -diff across other indices proportionally
  let remaining = -diff;
  const others = [];
  for (let i = 0; i < n; i++) if (i !== lockedIdx) others.push(i);
  let safety = 0;
  while (remaining !== 0 && safety < 200) {
    safety++;
    let moved = false;
    for (let oi = 0; oi < others.length && remaining !== 0; oi++) {
      const idx = others[oi];
      const step = remaining > 0 ? Math.min(remaining, 5) : Math.max(remaining, -5);
      if (out[idx] + step >= 0 && out[idx] + step <= 100) {
        out[idx] += step;
        remaining -= step;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const sum = out.reduce((s, v) => s + v, 0);
  if (sum !== 100) {
    out[lockedIdx] = Math.max(0, Math.min(100, out[lockedIdx] + (100 - sum)));
  }
  return out;
}

function getWarEmpireSummary(nationId) {
  const allIds = typeof getEmpireDirectTerritories === 'function'
    ? getEmpireDirectTerritories(nationId)
    : (nationId ? [nationId] : []);
  const annexedIds = allIds.filter(id => id !== nationId);
  const annexedNames = annexedIds.map(id => (state.nations[id]?.name || COUNTRIES_MAP[id]?.name || id));
  return {
    coreId: nationId,
    allIds,
    annexedIds,
    annexedNames,
    totalCount: Math.max(1, allIds.length)
  };
}

function computeSectorSoldiersK(nationId, deployPct, allocPct, isPlayer) {
  const emp = getWarEmpireSummary(nationId);
  const arm = isPlayer ? (state.stats.arm || 50) : (state.nations[nationId]?.army || 45);
  const empMult = 1 + Math.min(0.85, emp.annexedIds.length * 0.14);
  const baseTheaterK = Math.max(18, arm * 2.6 * ((deployPct || 45) / 45) * empMult);
  return Math.max(0, Math.round(baseTheaterK * ((allocPct || 0) / 100)));
}

function ensureWarTacticalState(w) {
  if (!w) return null;
  const isPlayerAtt = w.attacker === state.playerId;
  const targetId = isPlayerAtt ? w.defender : w.attacker;
  const defenderId = w.defender;
  const enemyId = isPlayerAtt ? w.defender : w.attacker;
  const defNation = COUNTRIES_MAP[defenderId];
  const enemyNation = state.nations[enemyId];
  const reach = typeof canLaunchLandInvasion === 'function'
    ? canLaunchLandInvasion(w.attacker, w.defender)
    : { mode: 'terrestre' };
  const isAmphibious = reach.mode === 'amphibie';
  const defEmpire = getWarEmpireSummary(defenderId);
  const defHasCoast = defEmpire.allIds.some(tid => !COUNTRIES_MAP[tid]?.isLandlocked);
  const isCoastal = isAmphibious || defHasCoast;

  if (!w.tactical || !Array.isArray(w.tactical.sectors) || w.tactical.sectors.length !== 3) {
    const baseProg = typeof w.progress === 'number' ? clamp(Math.round(w.progress), -95, 95) : 12;
    const entryTerrId = (reach && reach.entryTargetId && COUNTRIES_MAP[reach.entryTargetId]) ? reach.entryTargetId : defenderId;
    const terrains = pickTerrainProfileForNation(entryTerrId, isAmphibious);
    const capName = defNation && defNation.capital ? defNation.capital : 'Capitale';
    const defArmy = state.nations[defenderId] ? (state.nations[defenderId].army || 50) : 50;
    const baseCenterFort = defArmy >= 70 ? 3 : defArmy >= 48 ? 2 : 1;
    const baseFlankFort = defArmy >= 65 ? 2 : 1;
    const doc = chooseAIDoctrineForNation(enemyId);

    // Name outer flanks after actual annexed border territories if defender is an expanded empire
    const annex0 = defEmpire.annexedIds[0] ? (state.nations[defEmpire.annexedIds[0]]?.name || COUNTRIES_MAP[defEmpire.annexedIds[0]]?.name) : null;
    const annex1 = defEmpire.annexedIds[1] ? (state.nations[defEmpire.annexedIds[1]]?.name || COUNTRIES_MAP[defEmpire.annexedIds[1]]?.name) : null;
    const northName = annex0
      ? `Flanc Nord · ${annex0}`
      : (isAmphibious ? 'Tête de pont Nord' : 'Flanc Nord · Corridor');
    const southName = annex1
      ? `Flanc Sud · ${annex1}`
      : (isCoastal ? 'Flanc Littoral & Ports' : 'Flanc Sud · Logistique');

    const defInitOrder = isPlayerAtt ? 'assault' : 'hold';
    const defaultArms = isCoastal
      ? { armor: 25, infantry: 35, air: 25, naval: 15 }
      : { armor: 35, infantry: 40, air: 25, naval: 0 };

    // Bidirectional sector control from ATTACKER perspective:
    // +1..+100 = Attacker inside Defender territory | 0 = Border | -1..-100 = Defender counter-invading Attacker territory!
    w.tactical = {
      isAmphibious,
      isCoastal,
      arms: defaultArms,
      enemyArms: { ...doc.arms },
      aiDoctrine: doc.id,
      airSuperiority: clamp(Math.round(50 + ((state.stats.arm || 50) - (enemyNation ? enemyNation.army : 50)) * 0.25), 22, 78),
      intel: clamp(Math.round(48 + (state.cyberDefense || 0) * 10 + (state.military?.corps?.includes('aerospace') ? 14 : 0)), 28, 92),
      playerOrg: 86,
      enemyOrg: 84,
      commandPoints: 4,
      maxCommandPoints: 8,
      momentum: 0,
      encirclementActive: false,
      playerEncircled: false,
      counterInvasionActive: baseProg < 0,
      homelandInvadedPct: isPlayerAtt ? Math.max(0, -baseProg) : Math.max(0, baseProg),
      enemyTargetSector: 1,
      selectedSectorIdx: 1,
      ewPenaltyTurns: 0,
      opsUsedThisTurn: {},
      sectors: [
        {
          id: 'north',
          code: 'A',
          name: northName,
          role: 'flank',
          weight: 0.30,
          terrain: terrains[0],
          fort: baseFlankFort,
          maxFort: 3,
          entrenchment: isPlayerAtt ? 38 : 48,
          control: clamp(baseProg + 2, -92, 92),
          playerAlloc: 35,
          enemyAlloc: 30,
          playerOrder: defInitOrder,
          enemyOrder: isPlayerAtt ? 'hold' : 'assault',
          encircled: false,
          playerEncircled: false,
          encircledBy: null,
          pocketTurns: 0,
          pocketSupply: 100,
          pocketIntegrity: 100,
          pocketTrappedK: 0,
          pocketResupplyMode: 'none',
          closurePct: 0,
          formingBy: null,
          pincerBoostTurns: 0,
          breached: false,
          lastDelta: 0
        },
        {
          id: 'center',
          code: 'B',
          name: `Axe Central · ${capName}`,
          role: 'capital',
          weight: 0.45,
          terrain: terrains[1],
          fort: baseCenterFort,
          maxFort: 3,
          entrenchment: isPlayerAtt ? 55 : 58,
          control: clamp(baseProg - 3, -92, 92),
          playerAlloc: 35,
          enemyAlloc: 45,
          playerOrder: isPlayerAtt ? 'pin' : 'hold',
          enemyOrder: isPlayerAtt ? 'hold' : 'assault',
          encircled: false,
          playerEncircled: false,
          encircledBy: null,
          pocketTurns: 0,
          pocketSupply: 100,
          pocketIntegrity: 100,
          pocketTrappedK: 0,
          pocketResupplyMode: 'none',
          closurePct: 0,
          formingBy: null,
          pincerBoostTurns: 0,
          breached: false,
          lastDelta: 0
        },
        {
          id: 'south',
          code: 'C',
          name: southName,
          role: 'logistics',
          weight: 0.25,
          terrain: terrains[2],
          fort: baseFlankFort,
          maxFort: 3,
          entrenchment: isPlayerAtt ? 32 : 44,
          control: clamp(baseProg + 2, -92, 92),
          playerAlloc: 30,
          enemyAlloc: 25,
          playerOrder: isPlayerAtt ? 'exploit' : 'hold',
          enemyOrder: isPlayerAtt ? 'hold' : 'exploit',
          encircled: false,
          playerEncircled: false,
          encircledBy: null,
          pocketTurns: 0,
          pocketSupply: 100,
          pocketIntegrity: 100,
          pocketTrappedK: 0,
          pocketResupplyMode: 'none',
          closurePct: 0,
          formingBy: null,
          pincerBoostTurns: 0,
          breached: false,
          lastDelta: 0
        }
      ],
      battleLog: [
        {
          turn: state.turn || 1,
          headline: isPlayerAtt
            ? `Plan d’opérations ouvert contre ${enemyNation ? enemyNation.name : targetId}`
            : `État-major mobilisé face à l’invasion de ${enemyNation ? enemyNation.name : targetId}`,
          details: [
            `Théâtre ${isAmphibious ? 'amphibie/maritime' : 'terrestre'}${defEmpire.annexedIds.length > 0 ? ` couvrant ${defEmpire.totalCount} territoires (annexés inclus)` : ''} divisé en 3 secteurs tactiques.`,
            `Encerclement dynamique actif : déborde un secteur pour fermer une poche, coupe ses ponts aériens/navals et liquide-la pour capturer matériel et PC !`
          ],
          tone: 'info'
        }
      ]
    };
  } else {
    if (typeof w.tactical.momentum !== 'number') w.tactical.momentum = 0;
    if (typeof w.tactical.playerEncircled !== 'boolean') w.tactical.playerEncircled = false;
    if (typeof w.tactical.counterInvasionActive !== 'boolean') w.tactical.counterInvasionActive = false;
    if (typeof w.tactical.homelandInvadedPct !== 'number') w.tactical.homelandInvadedPct = 0;
    for (let i = 0; i < w.tactical.sectors.length; i++) {
      const sc = w.tactical.sectors[i];
      if (typeof sc.pocketTurns !== 'number') sc.pocketTurns = 0;
      if (typeof sc.playerEncircled !== 'boolean') sc.playerEncircled = false;
      if (!('encircledBy' in sc)) sc.encircledBy = null;
      if (typeof sc.pocketSupply !== 'number') sc.pocketSupply = (sc.encircled || sc.playerEncircled) ? 58 : 100;
      if (typeof sc.pocketIntegrity !== 'number') sc.pocketIntegrity = (sc.encircled || sc.playerEncircled) ? (sc.pocketTurns >= 1 ? 48 : 84) : 100;
      if (typeof sc.pocketTrappedK !== 'number') sc.pocketTrappedK = 0;
      if (!sc.pocketResupplyMode) sc.pocketResupplyMode = 'none';
      if (typeof sc.closurePct !== 'number') sc.closurePct = (sc.encircled || sc.playerEncircled) ? 100 : 0;
      if (!('formingBy' in sc)) sc.formingBy = null;
      if (typeof sc.pincerBoostTurns !== 'number') sc.pincerBoostTurns = 0;
    }
    w.tactical.isAmphibious = isAmphibious;
    w.tactical.isCoastal = isCoastal;
  }
  w.tactical.weather = computeTheaterWeather(defenderId, state.turn || 1);
  return w.tactical;
}

function formatPlayerFrontMeter(control, isAtt) {
  const pSigned = Math.round(isAtt ? (control || 0) : -(control || 0));
  const absVal = Math.min(100, Math.abs(pSigned));
  const halfW = absVal * 0.5;
  const onPlayerSoil = pSigned < 0;
  const leftPct = onPlayerSoil ? (50 - halfW) : 50;
  const widthPct = halfW;
  const text = pSigned > 0 ? `+${pSigned} %` : pSigned < 0 ? `${pSigned} %` : '0 % (Front.)';
  const shortText = pSigned > 0 ? `+${pSigned}%` : `${pSigned}%`;
  const zoneLabel = onPlayerSoil ? 'Sol envahi' : (pSigned > 0 ? 'Sol ennemi' : 'Frontière');
  const fillClass = onPlayerSoil ? 'enemy' : 'player';
  const color = onPlayerSoil ? '#FB7185' : (pSigned > 0 ? '#38BDF8' : '#CBD5E1');
  return { pSigned, absVal, leftPct, widthPct, text, shortText, zoneLabel, fillClass, color, onPlayerSoil };
}

function computePocketResupplyMode(w, tac, sec, isEnemyPocket) {
  if (!sec || (!sec.encircled && !sec.playerEncircled)) return 'none';
  const airSup = tac.airSuperiority ?? 50;
  const isCoastalSec = sec.terrain === 'coastal' || (tac.isCoastal && sec.id === 'south');
  let hasAir = false;
  let hasSea = false;
  if (isEnemyPocket) {
    // Enemy pocket can keep a partial air bridge if enemy holds the skies (< 42% player air sup)
    hasAir = airSup <= 42 && (w.interdictionTurns || 0) === 0;
    // Coastal enemy pocket can get sea resupply unless player commits naval blockade (>= 20% naval) or enemy is blockaded
    const enemy = state.nations[w.attacker === state.playerId ? w.defender : w.attacker];
    const enemyBlockaded = Boolean((enemy && (enemy.straitBlockadedTurns || 0) > 0) || (tac.arms?.naval || 0) >= 20);
    hasSea = isCoastalSec && !enemyBlockaded && (tac.enemyArms?.naval || 0) >= 10;
  } else {
    // Player pocket benefits from player Air Superiority (>= 58%) or coastal naval control (>= 15% naval)
    hasAir = airSup >= 58;
    const playerBlockaded = (state.playerBlockadedTurns || 0) > 0;
    hasSea = isCoastalSec && !playerBlockaded && (tac.arms?.naval || 0) >= 15;
  }
  if (hasAir && hasSea) return 'air_sea';
  if (hasSea) return 'sea';
  if (hasAir) return 'air';
  return 'none';
}

function liquidateEnemyPocketImmediate(w, tac, secIdx, enemy, playerIsAttacker, minControlAllowed, reasonLabel) {
  const sec = tac.sectors[secIdx];
  if (!sec) return null;
  const trappedK = Math.max(8, Math.round(sec.pocketTrappedK || computeSectorSoldiersK(enemy.id, 50, sec.enemyAlloc, false)));
  const collapseSurge = playerIsAttacker ? 24 : -24;
  sec.control = clamp(Math.round(sec.control + collapseSurge), minControlAllowed, 100);
  sec.fort = 0;
  sec.entrenchment = 0;
  sec.pocketTurns = 0;
  sec.pocketSupply = 100;
  sec.pocketIntegrity = 100;
  sec.pocketTrappedK = 0;
  sec.pocketResupplyMode = 'none';
  sec.encircled = false;
  sec.encircledBy = null;
  sec.closurePct = 0;
  sec.formingBy = null;

  // Scaled casualties + real materiel/depot capture rewards + adjacent-sector shockwave!
  const armyHit = clamp(Math.round(4 + trappedK / 18), 5, 10);
  enemy.army = clamp((enemy.army || 40) - armyHit, 10, 98);
  tac.enemyOrg = clamp((tac.enemyOrg || 70) - 14, 10, 100);
  w.supply = clamp((w.supply ?? 75) + 12, 0, 100);
  tac.commandPoints = Math.min(tac.maxCommandPoints || 8, (tac.commandPoints || 0) + 1);
  tac.momentum = Math.min(3, (tac.momentum || 0) + 1);
  // Panic shockwave weakens entrenchment on adjacent sectors
  for (let ni = 0; ni < 3; ni++) {
    if (ni !== secIdx && Math.abs(ni - secIdx) === 1 && tac.sectors[ni]) {
      tac.sectors[ni].entrenchment = Math.max(0, Math.round((tac.sectors[ni].entrenchment || 0) - 18));
    }
  }
  return {
    trappedK,
    armyHit,
    detail: `💥 ${reasonLabel} (${sec.code} · ~${trappedK}k capturés/neutralisés) : +24 % front, -${armyHit} Armée ennemie, +12 % ravitaillement capturé, +1 PC et choc sur les ailes voisines !`
  };
}

function syncWarProgressFromSectors(w) {
  const tac = ensureWarTacticalState(w);
  if (!tac) return;
  const s = tac.sectors;
  const isPlayerAtt = w.attacker === state.playerId;
  const enemyId = isPlayerAtt ? w.defender : w.attacker;
  let weighted = s[0].control * s[0].weight + s[1].control * s[1].weight + s[2].control * s[2].weight;

  // =========================================================================
  // 100% AUTOMATIC GEOMETRIC ENCIRCLEMENT DETECTION + CLOSURE TELEMETRY
  // Positive control = Attacker advancing inside Defender; Negative = Defender counter-invading Attacker!
  // Active `pincerBoostTurns` lowers encirclement closure threshold by 4% for player!
  // =========================================================================
  const cA = s[0].control;
  const cB = s[1].control;
  const cC = s[2].control;

  const boostAtt = [0, 1, 2].map(i => (isPlayerAtt && (s[i].pincerBoostTurns || 0) > 0) ? 4 : 0);
  const boostDef = [0, 1, 2].map(i => (!isPlayerAtt && (s[i].pincerBoostTurns || 0) > 0) ? 4 : 0);

  const gBAtt = 16 - boostAtt[1];
  const gAAtt1 = 25 - boostAtt[0], gAAtt2 = 18 - boostAtt[0];
  const gCAtt1 = 25 - boostAtt[2], gCAtt2 = 18 - boostAtt[2];

  const gBDef = 16 - boostDef[1];
  const gADef1 = 25 - boostDef[0], gADef2 = 18 - boostDef[0];
  const gCDef1 = 25 - boostDef[2], gCDef2 = 18 - boostDef[2];

  // Attacker automatically pockets a Defender sector when flanking sectors surge deeply past it:
  const attPocketsB = (
    (cA >= cB + gBAtt && cC >= cB + gBAtt && cA >= 10 && cC >= 10) ||
    (cA >= (60 - boostAtt[1]) && cC >= (60 - boostAtt[1])) ||
    (cC >= (74 - boostAtt[1]) && cB < 86 && (cC - cB) >= 14)
  ) && cB < 94;

  // Defender automatically pockets an Attacker salient when Defender pushes deeply past it on BOTH flanks:
  const defPocketsB = !attPocketsB && (
    (cB - cA >= gBDef && cB - cC >= gBDef && ((cA <= -8 && cC <= -8) || (cB - cA >= gBDef + 6 && cB - cC >= gBDef + 6))) ||
    (cA <= (-12 + boostDef[1]) && cC <= (-12 + boostDef[1]) && cB >= 6) ||
    (cA <= (-58 + boostDef[1]) && cC <= (-58 + boostDef[1]))
  ) && cB > -94;

  // Flank encirclements NEVER contradict an active opposing center double-envelopment:
  // If A & C are enveloping B (attPocketsB), B cannot simultaneously encircle A and C!
  const attPocketsA = !defPocketsB && cA < 86 && (
    (cB >= cA + gAAtt1 && cB >= 20 && cC >= cA + 8) ||
    (cB >= cA + gAAtt2 && cC >= cA + gAAtt2 && cB >= 16)
  );
  const attPocketsC = !defPocketsB && cC < 86 && (
    (cB >= cC + gCAtt1 && cB >= 20 && cA >= cC + 8) ||
    (cB >= cC + gCAtt2 && cA >= cC + gCAtt2 && cB >= 16)
  );

  const defPocketsA = !attPocketsB && cA > -86 && (
    (cB <= -12 && cA - cB >= gADef1 && cC <= cA - 8) ||
    (cB <= 4 && cA - cB >= gADef2 && cA - cC >= gADef2 && cA >= 16)
  );
  const defPocketsC = !attPocketsB && cC > -86 && (
    (cB <= -12 && cC - cB >= gCDef1 && cA <= cC - 8) ||
    (cB <= 4 && cC - cB >= gCDef2 && cC - cA >= gCDef2 && cC >= 16)
  );

  const attFormRatio = [
    !defPocketsB && cB >= 10 && cA < 86 && cC >= cA + 4
      ? Math.max((cB - cA) / Math.max(8, gAAtt1), Math.min((cB - cA) / Math.max(8, gAAtt2), (cC - cA) / Math.max(8, gAAtt2)))
      : 0,
    !defPocketsB && cB < 94
      ? Math.max(
          (cA >= 4 && cC >= 4) ? Math.min((cA - cB) / Math.max(8, gBAtt), (cC - cB) / Math.max(8, gBAtt)) : 0,
          Math.min(cA / Math.max(30, 60 - boostAtt[1]), cC / Math.max(30, 60 - boostAtt[1])),
          (cC >= 52 && cB < 86 && cC > cB) ? Math.min((cC - 26) / Math.max(24, 48 - boostAtt[1]), (cC - cB) / 14) : 0
        )
      : 0,
    !defPocketsB && cB >= 10 && cC < 86 && cA >= cC + 4
      ? Math.max((cB - cC) / Math.max(8, gCAtt1), Math.min((cB - cC) / Math.max(8, gCAtt2), (cA - cC) / Math.max(8, gCAtt2)))
      : 0
  ];
  const defFormRatio = [
    !attPocketsB && cA > -86 && cB <= 8 && cC <= cA - 4
      ? Math.max(
          cB <= -4 ? (cA - cB) / Math.max(8, gADef1) : 0,
          cA >= 10 ? Math.min((cA - cB) / Math.max(8, gADef2), (cA - cC) / Math.max(8, gADef2)) : 0
        )
      : 0,
    !attPocketsB && cB > -94
      ? Math.max(
          (cA <= -2 && cC <= -2) ? Math.min((cB - cA) / Math.max(8, gBDef), (cB - cC) / Math.max(8, gBDef)) : Math.min((cB - cA) / Math.max(10, gBDef + 6), (cB - cC) / Math.max(10, gBDef + 6)),
          (cA <= -6 && cC <= -6 && cB >= 4) ? Math.min(-cA / 12, -cC / 12) : 0
        )
      : 0,
    !attPocketsB && cC > -86 && cB <= 8 && cA <= cC - 4
      ? Math.max(
          cB <= -4 ? (cC - cB) / Math.max(8, gCDef1) : 0,
          cC >= 10 ? Math.min((cC - cB) / Math.max(8, gCDef2), (cC - cA) / Math.max(8, gCDef2)) : 0
        )
      : 0
  ];

  const attPocketArr = [attPocketsA, attPocketsB, attPocketsC];
  const defPocketArr = [defPocketsA, defPocketsB, defPocketsC];

  for (let i = 0; i < 3; i++) {
    const prevSealed = Boolean(s[i].encircled || s[i].playerEncircled);
    const prevBy = s[i].encircledBy;
    const byAtt = attPocketArr[i];
    const byDef = defPocketArr[i];
    if (byAtt && !byDef) {
      s[i].encircledBy = 'attacker';
    } else if (byDef && !byAtt) {
      s[i].encircledBy = 'defender';
    } else {
      s[i].encircledBy = null;
    }
    // Map to player-centric flags:
    // sec.encircled = ENEMY forces trapped by PLAYER!
    // sec.playerEncircled = PLAYER forces trapped by ENEMY!
    s[i].encircled = isPlayerAtt ? (s[i].encircledBy === 'attacker') : (s[i].encircledBy === 'defender');
    s[i].playerEncircled = isPlayerAtt ? (s[i].encircledBy === 'defender') : (s[i].encircledBy === 'attacker');

    if (s[i].encircled || s[i].playerEncircled) {
      s[i].closurePct = 100;
      s[i].formingBy = s[i].encircled ? 'player' : 'enemy';
      if (!prevSealed || prevBy !== s[i].encircledBy) {
        const baseSup = s[i].encircled ? (w.enemySupply ?? 75) : (w.supply ?? 75);
        s[i].pocketSupply = clamp(Math.round(baseSup * 0.82), 45, 84);
        s[i].pocketIntegrity = 100;
        s[i].pocketTurns = 0;
      }
      s[i].pocketTrappedK = s[i].encircled
        ? computeSectorSoldiersK(enemyId, 50, s[i].enemyAlloc, false)
        : computeSectorSoldiersK(state.playerId, w.playerDeployment || 45, s[i].playerAlloc, true);
      s[i].pocketResupplyMode = computePocketResupplyMode(w, tac, s[i], s[i].encircled);
    } else {
      s[i].pocketTurns = 0;
      s[i].pocketSupply = 100;
      s[i].pocketIntegrity = 100;
      s[i].pocketTrappedK = 0;
      s[i].pocketResupplyMode = 'none';
      const aPct = Math.round(clamp((attFormRatio[i] || 0) * 100, 0, 99));
      const dPct = Math.round(clamp((defFormRatio[i] || 0) * 100, 0, 99));
      const pPct = isPlayerAtt ? aPct : dPct;
      const ePct = isPlayerAtt ? dPct : aPct;
      if (pPct >= 40 && pPct >= ePct) {
        s[i].closurePct = pPct;
        s[i].formingBy = 'player';
      } else if (ePct >= 40 && ePct > pPct) {
        s[i].closurePct = ePct;
        s[i].formingBy = 'enemy';
      } else {
        s[i].closurePct = Math.max(pPct, ePct);
        s[i].formingBy = null;
      }
    }
  }

  // Detect breached / invaded player sectors (crossing < 0% when attacking means enemy is ON YOUR SOIL!)
  if (isPlayerAtt) {
    s[0].breached = cA < 0 || (cA <= 16 && (cB - cA) >= 16) || (cA <= 10 && s[0].playerAlloc < s[0].enemyAlloc);
    s[2].breached = cC < 0 || (cC <= 16 && (cB - cC) >= 16) || (cC <= 10 && s[2].playerAlloc < s[2].enemyAlloc);
    s[1].breached = cB < 0 || (cB <= 8 && s[1].playerAlloc < s[1].enemyAlloc);
  } else {
    s[0].breached = (cA >= 68 && (cA - cB) >= 14) || cA >= 78 || (cA >= 20 && s[0].playerAlloc < s[0].enemyAlloc && s[0].lastDelta >= 5);
    s[2].breached = (cC >= 68 && (cC - cB) >= 14) || cC >= 78 || (cC >= 20 && s[2].playerAlloc < s[2].enemyAlloc && s[2].lastDelta >= 5);
    s[1].breached = cB >= 80;
  }

  tac.encirclementActive = Boolean(s[0].encircled || s[1].encircled || s[2].encircled);
  tac.playerEncircled = Boolean(s[0].playerEncircled || s[1].playerEncircled || s[2].playerEncircled);
  tac.counterInvasionActive = Boolean(cA < 0 || cB < 0 || cC < 0);
  tac.homelandInvadedPct = Math.round(
    isPlayerAtt
      ? (Math.max(0, -cA) * s[0].weight + Math.max(0, -cB) * s[1].weight + Math.max(0, -cC) * s[2].weight)
      : (Math.max(0, cA) * s[0].weight + Math.max(0, cB) * s[1].weight + Math.max(0, cC) * s[2].weight)
  );

  // If center (capital) falls to +100% or -100%, accelerate theater collapse cleanly
  if (cB >= 98) weighted = Math.max(weighted, 100);
  if (cB <= -98) weighted = Math.min(weighted, -100);
  if (cA <= -98 && cB <= -95 && cC <= -98) weighted = -100;
  if (cA >= 98 && cB >= 95 && cC >= 98) weighted = 100;
  w.progress = Math.max(-100, Math.min(100, weighted));
}

function getEffectiveOrderProfile(orderId) {
  return SECTOR_ORDERS[orderId] || SECTOR_ORDERS.hold;
}

function computePlayerTheaterBasePower(w, enemy, reach) {
  const isPlayerAtt = w.attacker === state.playerId;
  const deployFactor = (w.playerDeployment || 45) / 45;
  const mil = state.military || { chief: null, corps: [], doctrine: null };
  const hasOC = typeof getContinentStatus === 'function' ? getContinentStatus('OC').active : false;
  let power = (state.stats.arm || 50) * deployFactor;
  // Annexed territories contribute real strategic manpower/depth, balanced by garrison load if unstable
  const pEmp = getWarEmpireSummary(state.playerId);
  if (pEmp.annexedIds.length > 0) {
    const empireManpowerBonus = 1 + Math.min(0.28, pEmp.annexedIds.length * 0.045);
    const garrisonDrag = (state.stats.pop < 45 && pEmp.annexedIds.length >= 2) ? 0.90 : 1.0;
    power *= empireManpowerBonus * garrisonDrag;
  }
  if (state.regime === 'fasciste') power *= 1.32;
  if (state.regime === 'anarchiste' && isPlayerAtt) power *= 0.72;
  if (hasOC) power *= 1.12;
  if (mil.corps.includes('armored')) power *= (reach.mode === 'terrestre' ? 1.16 : 1.08);
  if (mil.corps.includes('aerospace')) power *= (hasTrait('kr_shipyards') ? 1.22 : 1.14);
  if (mil.corps.includes('expeditionary')) power *= ((reach.mode === 'amphibie' ? 1.16 : 1.06) * (hasTrait('kr_shipyards') ? 1.08 : 1.0));
  if (mil.doctrine === 'tech_air') power *= (1 + ((state.stats.pib || 50) / 100) * 0.24);
  if (!isPlayerAtt && typeof getNationBloc === 'function' && getNationBloc(state.playerId)) power *= 1.14;
  if (!isPlayerAtt) {
    if (hasTrait('fi_boreal')) power *= 1.26;
    if (hasTrait('et_highlands') || hasTrait('af_hindu') || hasTrait('np_himal')) power *= 1.22;
    if (hasTrait('ua_resilience') || hasTrait('vn_resilience') || hasTrait('kp_fort') || hasTrait('tw_chips')) power *= 1.18;
  }
  // Allied & loyalty-scaled Vassal theater support
  let allyBonus = 0;
  for (const nid in state.nations) {
    const sn = state.nations[nid];
    if (!sn || isNationConquered(sn) || nid === enemy.id || nid === state.playerId) continue;
    if (sn.vassalOf === state.playerId) continue; // handled with loyalty & policy scaling below
    if (sn.defensePactWithPlayer) allyBonus += 8;
    else if (sn.allyWithPlayer) allyBonus += 5;
  }
  const pVasSup = typeof computeVassalMilitarySupport === 'function'
    ? computeVassalMilitarySupport(state.playerId, enemy.id)
    : { powerBonus: 0 };
  power += Math.min(26, allyBonus) + (pVasSup.powerBonus || 0);
  return Math.max(12, power);
}

function computeEnemyTheaterBasePower(w, enemy) {
  const isPlayerAtt = w.attacker === state.playerId;
  const enemyDiff = state.difficulty === 'easy' ? 0.90 : state.difficulty === 'hard' ? 1.30 : 1.12;
  const enemyCivilPenalty = (enemy.civilWar && enemy.civilWar.active) ? 0.78 : 1.0;
  const enemyBlockadePenalty = (enemy.straitBlockadedTurns || 0) > 0 ? 0.82 : 1.0;
  const eSup = typeof w.enemySupply === 'number' ? w.enemySupply : 85;
  const enemySupplyMult = eSup < 25 ? 0.68 : eSup < 50 ? 0.85 : 1.0;
  const enemyIntel = typeof getNationAIIntelligence === 'function' ? getNationAIIntelligence(enemy.id) : { combatMult: 1.0 };
  // Résistance patriotique sur sol national quand le joueur envahit
  const homelandResolve = isPlayerAtt ? 1.14 : 1.06;
  const enemyTacticalMult = Math.max(1.06, enemyIntel.combatMult * homelandResolve);
  // Enemy empire depth from annexed territories & loyal vassal contingents
  const eEmp = getWarEmpireSummary(enemy.id);
  const eEmpireBonus = eEmp.annexedIds.length > 0 ? (1 + Math.min(0.36, eEmp.annexedIds.length * 0.06)) : 1.0;
  const eVasSup = typeof computeVassalMilitarySupport === 'function'
    ? computeVassalMilitarySupport(enemy.id, state.playerId)
    : { powerBonus: 0 };
  return Math.max(18, (enemy.army || 45) * enemyDiff * enemyCivilPenalty * enemyBlockadePenalty * enemySupplyMult * enemyTacticalMult * eEmpireBonus + (eVasSup.powerBonus || 0) * 0.95);
}

function computeSectorCombatEstimate(w, sectorIdx) {
  const tac = ensureWarTacticalState(w);
  const sec = tac.sectors[sectorIdx];
  const isPlayerAtt = w.attacker === state.playerId;
  const enemy = state.nations[isPlayerAtt ? w.defender : w.attacker];
  if (!enemy || !sec) {
    return { expectedDelta: 0, playerFavorDelta: 0, playerEff: 1, enemyEff: 1, verdict: 'Équilibré', tone: 'neutral', factors: [] };
  }
  const reach = typeof canLaunchLandInvasion === 'function'
    ? canLaunchLandInvasion(w.attacker, w.defender)
    : { mode: 'terrestre' };
  const terrain = WAR_TERRAINS[sec.terrain] || WAR_TERRAINS.plains;
  const weather = tac.weather || computeTheaterWeather(w.defender, state.turn || 1);
  const pOrder = getEffectiveOrderProfile(sec.playerOrder);
  const eOrder = getEffectiveOrderProfile(sec.enemyOrder);
  const pSyn = computeCombinedArmsSynergy(tac.arms, tac.isCoastal);

  const pBase = computePlayerTheaterBasePower(w, enemy, reach);
  const eBase = computeEnemyTheaterBasePower(w, enemy);

  // Arms effectiveness on this terrain
  const pArmorShare = (tac.arms.armor || 0) / 100;
  const pInfShare = (tac.arms.infantry || 0) / 100;
  const pAirShare = (tac.arms.air || 0) / 100;
  const pNavShare = (tac.arms.naval || 0) / 100;

  const pTerrainArmMult =
    pArmorShare * terrain.armorMult * weather.armorMult +
    pInfShare * terrain.infMult +
    pAirShare * terrain.airMult * weather.airMult +
    pNavShare * (sec.terrain === 'coastal' ? 1.38 : 0.95);

  const eArms = tac.enemyArms || { armor: 25, infantry: 40, air: 20, naval: 15 };
  const eTerrainArmMult =
    (eArms.armor / 100) * terrain.armorMult * weather.armorMult +
    (eArms.infantry / 100) * terrain.infMult +
    (eArms.air / 100) * terrain.airMult * weather.airMult +
    (eArms.naval / 100) * (sec.terrain === 'coastal' ? 1.32 : 0.95);

  // True proportional soldier presence on the wing (stripping a wing exposes it directly!)
  const pAlloc = Math.max(0, sec.playerAlloc ?? 33);
  const eAlloc = Math.max(0, sec.enemyAlloc ?? 33);
  const pAllocFactor = Math.max(0.03, pAlloc / 33.3);
  const eAllocFactor = Math.max(0.03, eAlloc / 33.3);

  const pSup = typeof w.supply === 'number' ? w.supply : 88;
  const pSupplyMult = pSup < 25 ? 0.56 : pSup < 50 ? 0.78 : pSup >= 75 ? 1.12 : 1.0;
  const pOrgMult = 0.55 + 0.55 * (clamp(tac.playerOrg, 10, 100) / 100);
  const eOrgMult = 0.55 + 0.55 * (clamp(tac.enemyOrg, 10, 100) / 100);

  // Air superiority CAS bonus (-16% to +22%)
  const airDelta = (tac.airSuperiority - 50) / 50;
  const pAirBonus = 1 + Math.max(-0.16, Math.min(0.22, airDelta * 0.22 * weather.airMult));
  const eAirBonus = 1 + Math.max(-0.16, Math.min(0.22, -airDelta * 0.20 * weather.airMult));

  // Intel, EW & Operational Momentum
  const intelBonus = tac.intel >= 75 ? 1.08 : tac.intel < 35 ? 0.94 : 1.0;
  const ewPenalty = (tac.ewPenaltyTurns || 0) > 0 ? 0.88 : 1.0;
  const momVal = clamp(tac.momentum || 0, -3, 3);
  const momentumMult = 1 + momVal * 0.04;

  // Fortification & Entrenchment apply to whoever is currently defending their own soil on this sector!
  const fightingOnAttackerSoil = (sec.control || 0) < 0;
  const fortBonus = 1 + (sec.fort || 0) * 0.19 + ((sec.entrenchment || 0) / 100) * 0.25;
  const terrainDefBonus = terrain.defBonus * weather.defMult;

  // Dynamic encirclement penalties scaled directly by pocketSupply & pocketIntegrity!
  const pockSupFrac = clamp((sec.pocketSupply ?? 65) / 100, 0, 1);
  const pockIntFrac = clamp((sec.pocketIntegrity ?? 80) / 100, 0, 1);
  const enemyEncMult = sec.encircled ? clamp(0.45 + 0.22 * (pockSupFrac * 0.6 + pockIntFrac * 0.4), 0.45, 0.68) : 1.0;
  const playerEncMult = sec.playerEncircled ? clamp(0.42 + 0.22 * (pockSupFrac * 0.6 + pockIntFrac * 0.4), 0.42, 0.66) : 1.0;

  // Amphibious naval support realism (harder amphibious assaults without strong naval escort)
  let amphibMult = 1.0;
  if (tac.isAmphibious && isPlayerAtt && !fightingOnAttackerSoil) {
    if ((tac.arms.naval || 0) < 20) amphibMult = 0.72;
    else if ((tac.arms.naval || 0) >= 28 && sec.terrain === 'coastal') amphibMult = 1.08;
  }

  // Frontline gap vulnerability: stripping a wing to <=15% leaves wide gaps enemy exploits easily
  let undermannedPenalty = 1.0;
  if (pAlloc === 0) undermannedPenalty = 0.10;
  else if (pAlloc <= 10 && eAlloc >= 18) undermannedPenalty = 0.42;
  else if (pAlloc <= 18 && eAlloc >= 24) undermannedPenalty = 0.68;

  // Counter-flanking penalty on player's center if either player wing is breached!
  let breachedFlankPenalty = 1.0;
  let breachedWings = 0;
  if (sec.role === 'capital') {
    if (tac.sectors[0]?.breached) breachedWings++;
    if (tac.sectors[2]?.breached) breachedWings++;
    if (breachedWings === 1) breachedFlankPenalty = 0.80;
    else if (breachedWings >= 2) breachedFlankPenalty = 0.62;
  }

  let playerEff = pBase * pAllocFactor * Math.max(0.65, pTerrainArmMult) * pSyn.mult * pSupplyMult * pOrgMult * pAirBonus * intelBonus * momentumMult * amphibMult * undermannedPenalty * breachedFlankPenalty * playerEncMult;
  let enemyEff = eBase * eAllocFactor * Math.max(0.65, eTerrainArmMult) * eOrgMult * eAirBonus * ewPenalty * enemyEncMult;

  const enemyCounterPushing = isPlayerAtt && (fightingOnAttackerSoil || ((sec.enemyOrder === 'assault' || sec.enemyOrder === 'exploit') && (eAlloc > pAlloc)));

  if (isPlayerAtt) {
    if (fightingOnAttackerSoil) {
      // Enemy has crossed into YOUR territory on this wing: you are defending your homeland, enemy is invading!
      playerEff *= Math.max(pOrder.defMult, pOrder.attMult * 0.90) * terrainDefBonus * (1 + ((sec.entrenchment || 0) / 100) * 0.12);
      enemyEff *= Math.max(eOrder.attMult, 1.12) * (1 + Math.min(0.32, Math.max(0, eAlloc - pAlloc) * 0.009));
      if (state.military?.chief === 'strategist') playerEff *= 1.14;
      if (state.military?.doctrine === 'deep_defense') playerEff *= 1.18;
    } else {
      playerEff *= pOrder.attMult;
      // Défense urbaine acharnée autour de la capitale adverse
      const capitalSiegeBonus = (sec.role === 'capital' && sec.control >= 55)
        ? (sec.control >= 78 ? 1.28 : 1.16)
        : 1.0;
      if (enemyCounterPushing) {
        enemyEff *= Math.max(eOrder.attMult, eOrder.defMult) * (1 + Math.min(0.32, (eAlloc - pAlloc) * 0.009)) * capitalSiegeBonus;
      } else {
        enemyEff *= eOrder.defMult * fortBonus * terrainDefBonus * capitalSiegeBonus;
      }
      if (state.military?.chief === 'offensive' && sec.playerOrder === 'assault') playerEff *= 1.15;
      if (state.military?.doctrine === 'blitzkrieg' && sec.playerOrder === 'exploit') playerEff *= 1.15;
    }
    // Flanking synergy: pushing center when either flank is deep ahead grants +12% per flank
    if (sec.role === 'capital') {
      if (tac.sectors[0].control >= sec.control + 16 && tac.sectors[0].control >= 30) playerEff *= 1.12;
      if (tac.sectors[2].control >= sec.control + 16 && tac.sectors[2].control >= 30) playerEff *= 1.12;
    }
  } else {
    if (fightingOnAttackerSoil) {
      // You repelled the invader and are now counter-invading THEIR territory on this wing!
      playerEff *= Math.max(pOrder.attMult, 1.02);
      enemyEff *= eOrder.defMult * terrainDefBonus * (1 + ((sec.entrenchment || 0) / 100) * 0.14);
      if (state.military?.chief === 'offensive' && sec.playerOrder === 'assault') playerEff *= 1.16;
      if (state.military?.doctrine === 'blitzkrieg' && sec.playerOrder === 'exploit') playerEff *= 1.16;
    } else {
      // Player is defending homeland & annexed territories!
      playerEff *= pOrder.defMult * fortBonus * terrainDefBonus;
      enemyEff *= eOrder.attMult;
      if (pAlloc + 10 < eAlloc) {
        enemyEff *= 1 + Math.min(0.26, (eAlloc - pAlloc) * 0.007);
      }
      if (state.military?.chief === 'strategist') playerEff *= 1.18;
      if (state.military?.doctrine === 'deep_defense') playerEff *= 1.24;
      if (state.completedProjects && state.completedProjects.includes('shield')) playerEff *= 1.18;
    }
  }

  // Symmetric bidirectional combat balance so being outnumbered 2:1 pushes back just as hard as outnumbering 2:1 pushes forward!
  const attEff = isPlayerAtt ? playerEff : enemyEff;
  const defEff = isPlayerAtt ? enemyEff : playerEff;
  const safeAtt = Math.max(3, attEff);
  const safeDef = Math.max(3, defEff);
  let balance = safeAtt >= safeDef
    ? ((safeAtt / safeDef) - 1.0)
    : -((safeDef / safeAtt) - 1.0);
  balance = Math.max(-2.3, Math.min(2.3, balance));

  let rawDelta = balance * 9.8;
  if (isPlayerAtt) {
    if (pSup < 30) rawDelta = Math.min(-4.8, rawDelta - 6.2);
    if (sec.playerOrder === 'hold' && rawDelta > 0 && !fightingOnAttackerSoil) rawDelta *= 0.20;
    if (sec.encircled && rawDelta > 0) rawDelta += 4.5;
    if (sec.playerEncircled && rawDelta < 0) rawDelta -= 5.8;
    if (sec.playerOrder === 'exploit' && sec.role !== 'capital' && rawDelta > 0) rawDelta *= 1.12;
    // Guaranteed pushback (and border crossing!) if player left wing stripped vs active enemy garrison
    if (pAlloc <= 12 && eAlloc >= 18 && rawDelta > -7) {
      rawDelta = Math.min(rawDelta - 6.5, -7.8);
    }
    if (tac.isAmphibious && fightingOnAttackerSoil && rawDelta < 0) rawDelta *= 0.78;
  } else {
    if (pSup < 30) rawDelta += 6.2;
    if (sec.playerOrder === 'assault' && rawDelta < 0) rawDelta *= 1.22;
    if (sec.encircled && rawDelta < 0) rawDelta -= 4.5;
    if (sec.playerEncircled && rawDelta > 0) rawDelta += 5.8;
    if (pAlloc <= 12 && eAlloc >= 18 && rawDelta < 8) {
      rawDelta = Math.max(rawDelta + 6.5, 8.8);
    }
    if (tac.isAmphibious && fightingOnAttackerSoil && rawDelta < 0) rawDelta *= 0.80;
  }

  const expectedDelta = Math.max(-20, Math.min(18, Math.round(rawDelta * 10) / 10));
  const playerFavorDelta = isPlayerAtt ? expectedDelta : -expectedDelta;
  let verdict = 'Front disputé';
  let tone = 'warn';
  if (isPlayerAtt && fightingOnAttackerSoil && playerFavorDelta <= -2) { verdict = 'Invasion sur votre sol'; tone = 'danger'; }
  else if (!isPlayerAtt && fightingOnAttackerSoil && playerFavorDelta >= 2) { verdict = 'Contre-invasion alliée'; tone = 'good'; }
  else if (playerFavorDelta >= 7) { verdict = 'Percée décisive'; tone = 'good'; }
  else if (playerFavorDelta >= 2) { verdict = 'Avantage tactique'; tone = 'good'; }
  else if (playerFavorDelta <= -8) { verdict = 'Aile enfoncée'; tone = 'danger'; }
  else if (playerFavorDelta <= -4.5) { verdict = 'Refoulement ennemi'; tone = 'danger'; }
  else if (playerFavorDelta <= -1.8) { verdict = 'Pression ennemie'; tone = 'danger'; }

  const factors = [];
  if (isPlayerAtt && fightingOnAttackerSoil) factors.push('Contre-invasion ennemie sur votre territoire');
  if (!isPlayerAtt && fightingOnAttackerSoil) factors.push('Contre-offensive sur sol ennemi');
  if (pAlloc <= 15 && eAlloc >= 20) factors.push('Aile dégarnie (vulnérable)');
  if (breachedWings === 1) factors.push('Flanc enfoncé (-16 %)');
  if (breachedWings >= 2) factors.push('Flancs percés (-32 %)');
  if (sec.encircled) factors.push(`Poche ennemie (-${Math.round((1 - enemyEncMult) * 100)} % · rav. ${Math.round(sec.pocketSupply ?? 55)} %)`);
  if (sec.playerEncircled) factors.push(`Secteur encerclé (-${Math.round((1 - playerEncMult) * 100)} % · rav. ${Math.round(sec.pocketSupply ?? 55)} %)`);
  if (sec.fort > 0 && !fightingOnAttackerSoil) factors.push(`Fortifications Niv.${sec.fort}`);
  if (amphibMult < 1) factors.push('Soutien naval insuffisant (-20 %)');
  if (Math.abs(airDelta) >= 0.2) factors.push(airDelta > 0 ? `Appui aérien +${Math.round(airDelta * 22)} %` : `Domination air ennemie`);
  if (pSyn.tier === 'optimal') factors.push('Synergie Interarmées +15 %');
  if (pSup < 45) factors.push(`Logistique critique (${Math.round(pSup)} %)`);

  return {
    expectedDelta,
    playerFavorDelta,
    playerEff: Math.round(playerEff),
    enemyEff: Math.round(enemyEff),
    verdict,
    tone,
    factors
  };
}

function runEnemyGeneralAI(w, enemy, isPlayerAtt) {
  const tac = ensureWarTacticalState(w);
  const s = tac.sectors;
  // Adaptive AI spots stripped wings and shifts brigades to crush exposed flanks!
  const threatScores = s.map((sec, idx) => {
    let score = 20;
    const weakness = Math.max(0, 35 - (sec.playerAlloc ?? 33));
    if (isPlayerAtt) {
      // Defender AI defends threatened sectors AND opportunistically masses against undermanned player wings!
      score += sec.control * 0.55;
      if (sec.role === 'capital') score += 20;
      if (sec.playerOrder === 'assault' || sec.playerOrder === 'exploit') score += sec.playerAlloc * 0.35;
      if (sec.encircled) score += 18;
      // Spot exposed player flank -> mass counter-attack force there!
      if ((sec.playerAlloc ?? 33) <= 20) score += weakness * 1.15;
    } else {
      // Attacker AI aggressively targets player's weakest flank to Schwerpunkt!
      score += weakness * 1.35 + (sec.fort === 0 ? 18 : -sec.fort * 5);
      if (sec.role === 'capital' && sec.control > 55) score += 26;
    }
    return { idx, score: Math.max(10, score) };
  });

  const totalScore = threatScores.reduce((a, b) => a + b.score, 0) || 1;
  let a0 = Math.max(15, Math.round((threatScores[0].score / totalScore) * 100));
  let a1 = Math.max(20, Math.round((threatScores[1].score / totalScore) * 100));
  let a2 = Math.max(15, 100 - a0 - a1);
  const diff = 100 - (a0 + a1 + a2);
  a1 += diff;

  // Responsive shift (up to 18 pts/turn so AI actively punishes stripped wings)
  const targets = [a0, a1, a2];
  for (let i = 0; i < 3; i++) {
    const step = Math.max(-18, Math.min(18, targets[i] - s[i].enemyAlloc));
    s[i].enemyAlloc = Math.max(10, Math.min(70, Math.round(s[i].enemyAlloc + step)));
  }
  const sumE = s[0].enemyAlloc + s[1].enemyAlloc + s[2].enemyAlloc;
  if (sumE !== 100) s[1].enemyAlloc = Math.max(10, s[1].enemyAlloc + (100 - sumE));

  // Pick primary enemy target sector (weakest player wing if clearly exposed)
  let highestThreatIdx = 1;
  let bestT = -1;
  for (let i = 0; i < 3; i++) {
    const expoBoost = (s[i].playerAlloc ?? 33) <= 15 ? 25 : 0;
    if (threatScores[i].score + expoBoost > bestT) {
      bestT = threatScores[i].score + expoBoost;
      highestThreatIdx = i;
    }
  }
  tac.enemyTargetSector = highestThreatIdx;

  for (let i = 0; i < 3; i++) {
    const pAll = s[i].playerAlloc ?? 33;
    const outnumbersPlayer = s[i].enemyAlloc >= pAll + 10;
    if (isPlayerAtt) {
      // AI is defending: aggressively counter-attack any wing where player left too few troops!
      if ((pAll <= 20 || outnumbersPlayer) && tac.enemyOrg >= 35) {
        s[i].enemyOrder = (i !== 1 && s[i].control <= 35) ? 'exploit' : 'assault';
      } else if (s[i].control >= 60) {
        s[i].enemyOrder = 'hold';
      } else {
        s[i].enemyOrder = (i === highestThreatIdx && tac.enemyOrg >= 60) ? 'pin' : 'hold';
      }
    } else {
      // AI is attacking player: smash weakest/undermanned wing hard!
      if (i === highestThreatIdx || pAll <= 15) s[i].enemyOrder = tac.enemyOrg >= 35 ? 'assault' : 'pin';
      else if (i === 2 && s[2].control >= 50) s[2].enemyOrder = 'exploit';
      else s[i].enemyOrder = tac.enemyOrg < 35 ? 'hold' : 'pin';
    }
  }
}

function executeWarOpAction(warId, actionId, sectorIdx) {
  const w = state.wars.find(x => x.id === warId && !x.isAIvsAI);
  if (!w) return false;
  const tac = ensureWarTacticalState(w);
  const act = WAR_OP_ACTIONS.find(a => a.id === actionId);
  if (!act) return false;
  if ((tac.commandPoints || 0) < act.pcCost) {
    showToast('Points de Commandement insuffisants', `Il faut ${act.pcCost} PC pour lancer « ${act.name} ».`, 'warn', '🎖️');
    return false;
  }
  if (state.stats.bud < act.budCost) {
    showToast('Budget insuffisant', `Cette opération coûte -${act.budCost} % Budget.`, 'warn', '💶');
    return false;
  }
  if (tac.opsUsedThisTurn && tac.opsUsedThisTurn[actionId]) {
    showToast('Déjà exécutée ce tour', `« ${act.name} » sera de nouveau disponible au prochain tour.`, 'info', '⏱️');
    return false;
  }

  const isPlayerAtt = w.attacker === state.playerId;
  const enemyId = isPlayerAtt ? w.defender : w.attacker;
  const enemy = state.nations[enemyId];
  let sIdx = typeof sectorIdx === 'number' ? clamp(sectorIdx, 0, 2) : (tac.selectedSectorIdx ?? 1);
  if (actionId === 'crush_pocket') {
    if (!tac.sectors[sIdx]?.encircled) {
      const found = tac.sectors.findIndex(sc => sc.encircled);
      if (found === -1) {
        showToast('Aucune poche ennemie active', 'Débordez d’abord un secteur adverse (ou lancez une Manœuvre de Tenaille) pour sceller une poche.', 'info', '↪️');
        return false;
      }
      sIdx = found;
    }
  } else if (actionId === 'breakout') {
    if (!tac.sectors[sIdx]?.playerEncircled) {
      const found = tac.sectors.findIndex(sc => sc.playerEncircled);
      if (found === -1) {
        showToast('Aucun secteur allié encerclé', 'Vos unités ne sont pas encerclées sur ce théâtre.', 'info', '🛡️');
        return false;
      }
      sIdx = found;
    }
  }
  const sec = tac.sectors[sIdx];

  tac.commandPoints = Math.max(0, tac.commandPoints - act.pcCost);
  state.stats.bud = clamp(state.stats.bud - act.budCost);
  if (!tac.opsUsedThisTurn) tac.opsUsedThisTurn = {};
  tac.opsUsedThisTurn[actionId] = true;

  const reverseReachOp = typeof canLaunchLandInvasion === 'function'
    ? canLaunchLandInvasion(w.defender, w.attacker)
    : { allowed: true };
  const minControlOp = reverseReachOp.allowed ? -100 : 0;

  let logMsg = '';
  if (actionId === 'artillery' && sec) {
    SFX.war();
    const oldFort = sec.fort;
    if (sec.fort > 0) sec.fort = Math.max(0, sec.fort - 1);
    sec.entrenchment = Math.max(0, Math.round(sec.entrenchment - 38));
    tac.enemyOrg = clamp(tac.enemyOrg - 12, 10, 100);
    if (sec.encircled) {
      sec.pocketIntegrity = clamp(Math.round((sec.pocketIntegrity ?? 80) - 22), 0, 100);
    }
    pushMapAnimSafe({ type: 'interdiction', warId: w.id, from: state.playerId, to: enemyId, ttl: 200, maxTtl: 200 });
    spawnShockwave(enemyId, '#F97316', 92);
    logMsg = `Barrage d’artillerie sur ${sec.name} : ${oldFort > sec.fort ? `Fort Niv.${oldFort} → Niv.${sec.fort}` : 'défenses pulvérisées'}, retranchement -38 %, cohésion ennemie -12 %${sec.encircled ? ', intégrité de poche -22 %' : ''}.`;
  } else if (actionId === 'sead') {
    SFX.war();
    tac.airSuperiority = clamp(tac.airSuperiority + 22, 5, 98);
    w.enemySupply = clamp((w.enemySupply ?? 82) - 10, 5, 100);
    w.interdictionTurns = Math.max(w.interdictionTurns || 0, 2);
    syncWarProgressFromSectors(w);
    pushMapAnimSafe({ type: 'interdiction', warId: w.id, from: state.playerId, to: enemyId, ttl: 210, maxTtl: 210 });
    spawnShockwave(enemyId, '#38BDF8', 95);
    logMsg = `Frappe SEAD réussie : Supériorité Aérienne portée à ${Math.round(tac.airSuperiority)} %, logistique adverse et ponts aériens perturbés.`;
  } else if (actionId === 'airborne' && sec) {
    SFX.war();
    const ctrlDelta = isPlayerAtt ? 12 : -12;
    sec.control = clamp(Math.round(sec.control + ctrlDelta), minControlOp, 100);
    w.enemySupply = clamp((w.enemySupply ?? 82) - 22, 5, 100);
    tac.enemyOrg = clamp(tac.enemyOrg - 16, 10, 100);
    w.interdictionTurns = Math.max(w.interdictionTurns || 0, 2);
    syncWarProgressFromSectors(w);
    pushMapAnimSafe({ type: 'arms', from: state.playerId, to: enemyId, icons: ['🪂', '⚡'], ttl: 220, maxTtl: 220 });
    spawnShockwave(enemyId, '#FBBF24', 100);
    logMsg = `Parachutage tactique derrière ${sec.name} : +12 % avance, logistique ennemie -22 %, cohésion -16 %.`;
  } else if (actionId === 'recon') {
    SFX.cyber();
    tac.intel = 96;
    tac.ewPenaltyTurns = 2;
    logMsg = `Reconnaissance satellite & Guerre Électronique : Renseignement à 96 %, brouillard levé, coordination ennemie -12 % (2 tours).`;
  } else if (actionId === 'airlift') {
    SFX.trade();
    w.supply = clamp((w.supply ?? 65) + 36, 0, 100);
    w.supplyBlocked = false;
    w.airliftCooldown = 1;
    let rescuedPockets = 0;
    tac.sectors.forEach(sc => {
      if (sc.playerEncircled) {
        sc.pocketSupply = clamp(Math.round((sc.pocketSupply ?? 45) + 32), 0, 100);
        sc.pocketIntegrity = clamp(Math.round((sc.pocketIntegrity ?? 55) + 20), 0, 100);
        rescuedPockets++;
      }
    });
    pushMapAnimSafe({ type: 'arms', from: state.playerId, to: enemyId, icons: ['✈️', '📦'], ttl: 220, maxTtl: 220 });
    spawnShockwave(enemyId, '#32ADE6', 88);
    logMsg = `Pont aérien logistique déployé : Ravitaillement porté à ${Math.round(w.supply)} %${rescuedPockets > 0 ? ' (+32 % rav. dans votre poche encerclée)' : ''}.`;
  } else if (actionId === 'rotate') {
    SFX.good();
    tac.playerOrg = clamp(tac.playerOrg + 24, 15, 100);
    tac.sectors.forEach(sc => {
      if (sc.playerOrder === 'hold') sc.entrenchment = clamp(sc.entrenchment + 14, 0, 100);
    });
    logMsg = `Relève & Réserves engagées : Cohésion/Organisation restaurée à ${Math.round(tac.playerOrg)} %.`;
  } else if (actionId === 'pincer_drive' && sec) {
    SFX.war();
    const flankIndices = sIdx === 1 ? [0, 2] : [1];
    const dirStep = isPlayerAtt ? 6 : -6;
    flankIndices.forEach(fi => {
      const fSec = tac.sectors[fi];
      if (!fSec) return;
      fSec.control = clamp(Math.round(fSec.control + dirStep), minControlOp, 100);
      if (fSec.playerOrder === 'hold') fSec.playerOrder = 'exploit';
    });
    sec.pincerBoostTurns = Math.max(sec.pincerBoostTurns || 0, 2);
    w.enemySupply = clamp((w.enemySupply ?? 80) - 8, 5, 100);
    syncWarProgressFromSectors(w);
    pushMapAnimSafe({ type: 'arms', from: state.playerId, to: enemyId, icons: ['↪️', '⚡'], ttl: 220, maxTtl: 220 });
    spawnShockwave(enemyId, '#FBBF24', 102);
    if (sec.encircled) {
      if (typeof SFX.encircle === 'function') SFX.encircle();
      logMsg = `Manœuvre de Tenaille réussie ! Les mâchoires se referment sur ${sec.name} : POCHE SCELLÉE (~${sec.pocketTrappedK || 25}k soldats ennemis encerclés) !`;
    } else {
      logMsg = `Manœuvre de Tenaille lancée autour de ${sec.name} : ailes poussées (+6 %), fermeture portée à ${sec.closurePct || 0} % (-4 % seuil pendant 2 tours).`;
    }
  } else if (actionId === 'crush_pocket' && sec) {
    sec.pocketIntegrity = clamp(Math.round((sec.pocketIntegrity ?? 80) - 55), 0, 100);
    sec.pocketSupply = clamp(Math.round((sec.pocketSupply ?? 65) - 40), 0, 100);
    if (sec.pocketIntegrity <= 35 || sec.pocketSupply <= 25) {
      const liq = liquidateEnemyPocketImmediate(w, tac, sIdx, enemy, isPlayerAtt, minControlOp, 'LIQUIDATION TACTIQUE DE POCHE');
      if (typeof SFX.encircle === 'function') SFX.encircle(); else SFX.good();
      if (state.trophies) state.trophies.pocketsLiquidated = (state.trophies.pocketsLiquidated || 0) + 1;
      syncWarProgressFromSectors(w);
      spawnShockwave(enemyId, '#FBBF24', 120);
      logMsg = liq ? liq.detail : `Poche ennemie ${sec.code} liquidée !`;
      if (typeof showToast === 'function') showToast('💥 Poche liquidée !', `~${liq ? liq.trappedK : 30}k soldats adverses neutralisés, matériel et +1 PC capturés.`, 'good', '↪️', 4600);
    } else {
      SFX.war();
      const squeezeDelta = isPlayerAtt ? 10 : -10;
      sec.control = clamp(Math.round(sec.control + squeezeDelta), minControlOp, 100);
      enemy.army = clamp((enemy.army || 40) - 3, 10, 98);
      tac.enemyOrg = clamp((tac.enemyOrg || 70) - 10, 10, 100);
      syncWarProgressFromSectors(w);
      spawnShockwave(enemyId, '#F59E0B', 98);
      logMsg = `Assaut de compression sur la poche ${sec.code} : intégrité réduite à ${sec.pocketIntegrity} %, ravitaillement ${sec.pocketSupply} % (+10 % front, -3 Armée ennemie).`;
    }
  } else if (actionId === 'breakout' && sec) {
    SFX.good();
    sec.pocketSupply = clamp(Math.round((sec.pocketSupply ?? 40) + 35), 0, 100);
    sec.pocketIntegrity = clamp(Math.round((sec.pocketIntegrity ?? 45) + 40), 0, 100);
    sec.pocketTurns = 0;
    const reliefIndices = sIdx === 1 ? [0, 2] : [1];
    const reliefStep = isPlayerAtt ? 9 : -9;
    reliefIndices.forEach(ri => {
      if (tac.sectors[ri]) {
        tac.sectors[ri].control = clamp(Math.round(tac.sectors[ri].control + reliefStep), minControlOp, 100);
      }
    });
    tac.playerOrg = clamp((tac.playerOrg || 65) + 10, 15, 100);
    syncWarProgressFromSectors(w);
    spawnShockwave(state.playerId, '#38BDF8', 102);
    if (!sec.playerEncircled) {
      logMsg = `Percée de Dégagement réussie sur ${sec.name} ! L’étau ennemi est brisé et le corridor logistique est rouvert (+10 % cohésion).`;
    } else {
      logMsg = `Corridor de secours poussé vers ${sec.name} : ravitaillement de poche ${sec.pocketSupply} %, intégrité ${sec.pocketIntegrity} %, compte à rebours réinitialisé.`;
    }
  }

  tac.battleLog.unshift({
    turn: state.turn || 1,
    headline: `${act.icon} Opération : ${act.name}`,
    details: [logMsg],
    tone: 'op'
  });
  if (tac.battleLog.length > 14) tac.battleLog.length = 14;

  setTicker(`ÉTAT-MAJOR (${enemy ? enemy.name : 'Front'}) : ${logMsg}`);
  addChronicle(`OPÉRATION TACTIQUE (${enemy ? enemy.name : 'Front'}) : ${logMsg}`, 'war');
  markMapDirty();
  updateAllHUD();
  if (typeof renderWarRoomModal === 'function') renderWarRoomModal();
  if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
  if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
  return true;
}

function resolvePlayerWarTurnStrategic(w, ctx) {
  const tac = ensureWarTacticalState(w);
  const playerIsAttacker = w.attacker === state.playerId;
  const enemy = playerIsAttacker ? state.nations[w.defender] : state.nations[w.attacker];
  if (!enemy || isNationConquered(enemy)) return { status: 'skip' };

  const reach = canLaunchLandInvasion(w.attacker, w.defender);
  const mil = state.military || { chief: null, corps: [], doctrine: null };
  const logi = computeWarLogistics(state.playerId, enemy.id);
  const enemyLogi = computeWarLogistics(enemy.id, state.playerId);
  const weather = computeTheaterWeather(w.defender, state.turn || 1);
  tac.weather = weather;
  tac.opsUsedThisTurn = {};

  // 1. Supply update (player & enemy)
  const playerEnergyImmune = ctx.hasME || hasTrait('ir_hormuz') || hasTrait('dz_gas') || hasTrait('no_oil') || hasTrait('sa_oil') || hasTrait('ve_orinoco') || hasTrait('is_geo') || hasTrait('py_hydro') || hasTrait('ly_oil') || hasTrait('ao_oil') || hasTrait('om_ormuz') || hasTrait('kw_fund') || hasTrait('az_casp') || hasTrait('tt_lng') || hasTrait('dm_geo') || hasTrait('ne_uran') || hasTrait('ga_oil') || hasTrait('gq_lng') || hasTrait('na_h2') || hasTrait('qa_lng') || hasTrait('bh_bank') || hasTrait('la_hydro') || hasTrait('bn_oil') || hasTrait('tm_gas') || hasTrait('tj_pamir');
  const isSupplyCut = (state.playerBlockadedTurns > 0) || (state.energyCrisis.active && !playerEnergyImmune) || (state.stats.bud < 10);

  const avgOrderSupplyDrain = tac.sectors.reduce((acc, sc) => acc + getEffectiveOrderProfile(sc.playerOrder).supplyDrain * (sc.playerAlloc / 100), 0);
  const armorFuelDrain = (tac.arms.armor || 0) * 0.055;
  const overstretchDrain = playerIsAttacker && w.progress > 44 ? Math.round((w.progress - 42) * 0.22) : 0;

  // Enemy air/interdiction raid chance reduced by player Air Superiority
  const enemyRaidChance = tac.airSuperiority < 50 && enemy.army >= 38 ? 0.44 : (enemy.army >= 56 && tac.airSuperiority < 72 ? 0.24 : 0);
  let enemyRaidedSupply = false;
  if (enemyRaidChance > 0 && Math.random() < enemyRaidChance) {
    enemyRaidedSupply = true;
    w.enemyInterdictionTurns = 2;
    w.supply = clamp(w.supply - (13 + Math.round(enemy.army * 0.08)));
    pushMapAnimSafe({ type: 'interdiction', warId: w.id, from: enemy.id, to: state.playerId, ttl: 200, maxTtl: 200 });
  }

  // Breached flanks let enemy raiders harass player supply lines!
  const breachedFlankCount = (tac.sectors[0]?.breached ? 1 : 0) + (tac.sectors[2]?.breached ? 1 : 0);
  const breachSupplyDrain = breachedFlankCount * 10;

  if (isSupplyCut) {
    w.supplyBlocked = true;
    w.supply = clamp(w.supply - Math.round((20 + overstretchDrain + breachSupplyDrain) * weather.supplyDrainMult));
  } else {
    w.supplyBlocked = (w.enemyInterdictionTurns > 0 || breachedFlankCount >= 2) && w.supply < 46;
    const targetSup = clamp(
      Math.round(
        logi.efficiency +
        (mil.chief === 'logistician' ? 12 : 0) +
        (mil.corps.includes('expeditionary') ? 8 : 0) +
        (ctx.preHasDefensePact ? 5 : 0) -
        overstretchDrain -
        breachSupplyDrain -
        (w.enemyInterdictionTurns > 0 ? 14 : 0)
      ),
      16,
      100
    );
    const totalDrain = Math.round((avgOrderSupplyDrain + armorFuelDrain + breachSupplyDrain * 0.55) * weather.supplyDrainMult);
    if (w.supply < targetSup && !enemyRaidedSupply) {
      w.supply = clamp(w.supply + Math.min(9, targetSup - w.supply) - Math.max(0, totalDrain - 3));
    } else {
      w.supply = clamp(w.supply - Math.max(2, totalDrain));
    }
  }

  // Enemy supply & encirclement choke
  const enemyIsBlockaded = (enemy.straitBlockadedTurns || 0) > 0 || (enemy.budget ?? 50) < 18 || (tac.isCoastal && (tac.arms.naval || 0) >= 22);
  const logisticsFlankCut = playerIsAttacker && tac.sectors[2].control >= 72;
  const airInterdictBonus = tac.airSuperiority >= 65 ? 7 : 0;
  if (enemyIsBlockaded || tac.encirclementActive || logisticsFlankCut) {
    const choke = (enemyIsBlockaded ? 9 : 0) + (tac.encirclementActive ? 14 : 0) + (logisticsFlankCut ? 8 : 0) + airInterdictBonus;
    w.enemySupply = clamp((w.enemySupply ?? 82) - choke, 8, 100);
    w.enemySupplyBlocked = w.enemySupply < 40;
  } else {
    const eTargetSup = clamp(Math.round(enemyLogi.efficiency - (w.interdictionTurns > 0 ? 14 : 0) - airInterdictBonus), 22, 98);
    w.enemySupply = w.enemySupply < eTargetSup ? clamp(w.enemySupply + Math.min(10, eTargetSup - w.enemySupply)) : clamp(w.enemySupply - 1);
    w.enemySupplyBlocked = w.interdictionTurns > 0 && w.enemySupply < 38;
  }

  // 2. Air Superiority clash
  const pAirPower = (tac.arms.air || 10) * (state.stats.arm / 50) * (mil.corps.includes('aerospace') ? 1.32 : 1.0) * (hasTech('mil_hyper') ? 1.15 : 1.0) * weather.airMult;
  const eAirPower = ((tac.enemyArms?.air || 20) * (enemy.army / 50)) * weather.airMult;
  const airShift = clamp(Math.round(((pAirPower - eAirPower) / Math.max(10, pAirPower + eAirPower)) * 22 + (Math.random() - 0.5) * 4), -14, 14);
  tac.airSuperiority = clamp(Math.round(tac.airSuperiority + airShift), 5, 98);

  // 3. Intel natural drift
  const naturalIntel = clamp(Math.round(36 + (tac.airSuperiority * 0.35) + (state.cyberDefense || 0) * 8 + (mil.corps.includes('aerospace') ? 10 : 0)), 22, 92);
  tac.intel = tac.intel > naturalIntel ? Math.max(naturalIntel, tac.intel - 10) : Math.min(naturalIntel, tac.intel + 6);
  if ((tac.ewPenaltyTurns || 0) > 0) tac.ewPenaltyTurns--;

  // 4. Adaptive Enemy General
  runEnemyGeneralAI(w, enemy, playerIsAttacker);

  // 5. Upkeep & casualties
  const assaultShare = tac.sectors.reduce((acc, sc) => acc + (sc.playerOrder === 'assault' ? sc.playerAlloc : 0), 0) / 100;
  const holdShare = tac.sectors.reduce((acc, sc) => acc + (sc.playerOrder === 'hold' ? sc.playerAlloc : 0), 0) / 100;
  const derivedPosture = assaultShare >= 0.55 ? 'blitz' : holdShare >= 0.60 ? 'attrition' : (tac.airSuperiority >= 68 ? 'strikes' : 'balanced');
  w.posture = derivedPosture;

  const upkeep = computePlayerWarUpkeep(w.playerDeployment || 45, Math.min(4, ctx.playerFronts), derivedPosture);
  const supplyWearMult = w.supply >= 70 ? 0.85 : w.supply >= 50 ? 1.08 : w.supply >= 25 ? 1.38 : 1.78;
  const fortAssaultExtraWear = tac.sectors.some(sc => playerIsAttacker && sc.playerOrder === 'assault' && sc.fort >= 2 && (sc.terrain === 'mountain' || sc.terrain === 'urban')) ? 1.65 : 0;
  const budStep = Math.max(0, Math.min(upkeep.budCost, 8.5 - ctx.accBudDrain));
  const pibStep = Math.max(0, Math.min(upkeep.pibCost, 6.8 - ctx.accPibDrain));
  const armStep = Math.max(0, Math.min(upkeep.armWear * supplyWearMult + fortAssaultExtraWear, 9.2 - ctx.accArmWear));
  ctx.accBudDrain += budStep;
  ctx.accPibDrain += pibStep;
  ctx.accArmWear += armStep;
  if (budStep > 0) addStatFloat('bud', -budStep);
  if (pibStep > 0) addStatFloat('pib', -pibStep);
  if (armStep > 0) addStatFloat('arm', -armStep);

  // Usure de Guerre (War Exhaustion) : plafonnée sur multi-fronts et allégée en guerre défensive
  const warMonths = (w.turnsActive || 0) + 1;
  if (warMonths >= 4) {
    const regimeWearScale = (state.regime === 'fasciste' || state.regime === 'communiste') ? 0.65 : 1.0;
    const defensiveScale = playerIsAttacker ? 1.0 : 0.65;
    const blitzMult = derivedPosture === 'blitz' ? 1.35 : 1.0;
    const rawPopWear = Math.min(2.2, (0.45 + (warMonths - 3) * 0.16) * regimeWearScale * defensiveScale * blitzMult);
    const rawPouvWear = Math.min(1.5, (0.30 + (warMonths - 3) * 0.10) * defensiveScale * blitzMult);
    const prevPopWear = typeof ctx.accPopWear === 'number' ? ctx.accPopWear : 0;
    const prevPouvWear = typeof ctx.accPouvWear === 'number' ? ctx.accPouvWear : 0;
    const popWear = Math.max(0, Math.min(rawPopWear, 2.6 - prevPopWear));
    const pouvWear = Math.max(0, Math.min(rawPouvWear, 1.8 - prevPouvWear));
    ctx.accPopWear = prevPopWear + popWear;
    ctx.accPouvWear = prevPouvWear + pouvWear;
    if (popWear > 0) addStatFloat('pop', -popWear);
    if (pouvWear > 0) addStatFloat('pouv', -pouvWear);
  }

  // Energy shock risk if fighting energy superpower
  if (!playerEnergyImmune && !state.energyCrisis.active && enemy.specialty && enemy.specialty.includes('Énergie') && Math.random() < 0.24) {
    state.energyCrisis = { active: true, source: `Rupture ${enemy.name}`, turnsLeft: 6 };
    setTicker(`PÉNURIE ÉNERGÉTIQUE (⚡) : La guerre contre ${enemy.name} coupe nos approvisionnements !`);
    addChronicle(`Pénurie énergétique (⚡) provoquée par le conflit avec ${enemy.name}.`, 'danger');
  }

  // 6. Resolve each of the 3 tactical sectors (bidirectional: -100..+100 across the border!)
  const reverseReach = typeof canLaunchLandInvasion === 'function'
    ? canLaunchLandInvasion(w.defender, w.attacker)
    : { allowed: true };
  const minControlAllowed = reverseReach.allowed ? -100 : 0;

  const turnDetails = [];
  let totalPlayerEff = 0;
  let totalEnemyEff = 0;
  let netPlayerOrgDelta = 0;
  let netEnemyOrgDelta = 0;
  let autoCollapsedEnemyPockets = 0;
  let autoCollapsedPlayerPockets = 0;

  for (let i = 0; i < 3; i++) {
    const sec = tac.sectors[i];
    const est = computeSectorCombatEstimate(w, i);
    totalPlayerEff += est.playerEff;
    totalEnemyEff += est.enemyEff;

    // Controlled tactical variance (±2.0) so troop allocation & orders dominate luck
    const jitter = (Math.random() - 0.5) * 4.0;
    let delta = est.expectedDelta + jitter;
    if (playerIsAttacker && delta > 0) {
      delta *= logi.multiplier * getTerritorialResistanceMultiplier(enemy.id);
    } else if (!playerIsAttacker && delta > 0) {
      delta *= enemyLogi.multiplier * getTerritorialResistanceMultiplier(state.playerId);
    } else if (playerIsAttacker && delta < 0 && sec.control <= 0) {
      // Enemy counter-invading player soil faces player homeland resistance & enemy logistics
      delta *= enemyLogi.multiplier * getTerritorialResistanceMultiplier(state.playerId);
    } else if (!playerIsAttacker && delta < 0 && sec.control <= 0) {
      // Player counter-invading enemy soil faces enemy resistance & player logistics
      delta *= logi.multiplier * getTerritorialResistanceMultiplier(enemy.id);
    }
    // Résistance de la Capitale : la poussée finale au-delà de 70 % rencontre une défense acharnée
    if (delta > 0 && sec.control >= 70) {
      delta *= 0.70;
    } else if (delta < 0 && sec.control <= -70) {
      delta *= 0.74;
    }
    delta = Math.max(-18, Math.min(14, Math.round(delta * 10) / 10));

    const prevSecCtrl = sec.control;
    sec.control = clamp(Math.round(sec.control + delta), minControlAllowed, 100);
    sec.lastDelta = Math.round(delta);

    // Notify the moment the enemy crosses the border into player territory during a player offensive!
    if (playerIsAttacker && prevSecCtrl >= 0 && sec.control < 0) {
      turnDetails.push(`🚨 FRONTIÈRE PERCÉE (${sec.code}) : ${enemy.name} franchit la frontière et envahit votre territoire (${sec.control} %) !`);
    } else if (!playerIsAttacker && prevSecCtrl >= 0 && sec.control < 0) {
      turnDetails.push(`⚡ CONTRE-INVASION (${sec.code}) : Vos forces franchissent la frontière et pénètrent en territoire de ${enemy.name} (${Math.abs(sec.control)} %) !`);
    }

    // Fortification & entrenchment evolution
    const pOrd = getEffectiveOrderProfile(sec.playerOrder);
    const eOrd = getEffectiveOrderProfile(sec.enemyOrder);
    if (playerIsAttacker) {
      if (pOrd.fortDmg > 0 && sec.fort > 0 && sec.control >= 0 && Math.random() < pOrd.fortDmg) {
        sec.fort = Math.max(0, sec.fort - 1);
        turnDetails.push(`${sec.code} (${sec.name}) : Fortification adverse réduite au Niv.${sec.fort}.`);
      }
      if (delta >= 5) sec.entrenchment = Math.max(0, sec.entrenchment - 22);
      else if (sec.enemyOrder === 'hold' && !sec.encircled) sec.entrenchment = clamp(sec.entrenchment + 10, 0, 100);
      if (sec.playerOrder === 'assault' && sec.fort >= 2 && sec.control >= 0 && (sec.terrain === 'mountain' || sec.terrain === 'urban')) {
        netPlayerOrgDelta -= 9;
      }
    } else {
      if (sec.playerOrder === 'hold' && !sec.playerEncircled) sec.entrenchment = clamp(sec.entrenchment + 14, 0, 100);
      else if (delta >= 5) sec.entrenchment = Math.max(0, sec.entrenchment - 18);
      if (eOrd.fortDmg > 0 && sec.fort > 0 && sec.control >= 0 && Math.random() < eOrd.fortDmg * 0.65) {
        sec.fort = Math.max(0, sec.fort - 1);
      }
    }

    // Dynamic pocket strangulation, coastal/air resupply bridges & liquidation!
    if ((sec.pincerBoostTurns || 0) > 0) sec.pincerBoostTurns--;
    if (sec.encircled) {
      sec.pocketTurns = (sec.pocketTurns || 0) + 1;
      sec.entrenchment = Math.max(0, sec.entrenchment - 22);
      const resMode = computePocketResupplyMode(w, tac, sec, true);
      sec.pocketResupplyMode = resMode;
      const airBlockBonus = tac.airSuperiority >= 60 ? 12 : 0;
      const interdictBonus = (w.interdictionTurns || 0) > 0 ? 10 : 0;
      const seaBlockBonus = (sec.terrain === 'coastal' && (tac.arms?.naval || 0) >= 20) ? 10 : 0;
      const bridgeRelief = resMode === 'air_sea' ? 20 : resMode === 'sea' ? 12 : resMode === 'air' ? 10 : 0;
      const supDrain = Math.max(14, 34 + airBlockBonus + interdictBonus + seaBlockBonus - bridgeRelief);
      sec.pocketSupply = clamp(Math.round((sec.pocketSupply ?? 65) - supDrain), 0, 100);
      const pressBonus = (sec.playerOrder === 'assault' || sec.playerOrder === 'pin') ? 14 : 6;
      const intDrain = Math.max(18, 32 + pressBonus + (sec.pocketSupply <= 25 ? 24 : 0) - Math.round(bridgeRelief * 0.7));
      sec.pocketIntegrity = clamp(Math.round((sec.pocketIntegrity ?? 85) - intDrain), 0, 100);

      const shouldLiquidate = sec.pocketIntegrity <= 0 || sec.pocketSupply <= 10 || (sec.pocketTurns >= 2 && resMode === 'none') || (sec.pocketTurns >= 3) || (w.enemySupply < 28 && sec.pocketTurns >= 1) || tac.enemyOrg < 36;
      if (shouldLiquidate) {
        const liq = liquidateEnemyPocketImmediate(w, tac, i, enemy, playerIsAttacker, minControlAllowed, 'POCHE ENNEMIE LIQUIDÉE');
        autoCollapsedEnemyPockets++;
        if (liq) turnDetails.push(liq.detail);
      } else if (resMode !== 'none') {
        const bTxt = resMode === 'air_sea' ? 'pont aéro-naval' : resMode === 'sea' ? 'ravitaillement côtier (engagez ≥20 % Marine)' : 'pont aérien ennemi (frappez SEAD)';
        turnDetails.push(`↪️ Poche ${sec.code} (~${sec.pocketTrappedK || 20}k) ralentie par un ${bTxt} — rav. ${sec.pocketSupply} %, intégrité ${sec.pocketIntegrity} %.`);
      }
    } else if (sec.playerEncircled) {
      sec.pocketTurns = (sec.pocketTurns || 0) + 1;
      const resMode = computePocketResupplyMode(w, tac, sec, false);
      sec.pocketResupplyMode = resMode;
      const bridgeRelief = resMode === 'air_sea' ? 22 : resMode === 'sea' ? 13 : resMode === 'air' ? 11 : 0;
      const supDrain = Math.max(12, 32 - bridgeRelief);
      sec.pocketSupply = clamp(Math.round((sec.pocketSupply ?? 65) - supDrain), 0, 100);
      const intDrain = Math.max(16, 34 + (sec.pocketSupply <= 25 ? 22 : 0) - Math.round(bridgeRelief * 0.8));
      sec.pocketIntegrity = clamp(Math.round((sec.pocketIntegrity ?? 85) - intDrain), 0, 100);

      if (sec.pocketIntegrity <= 0 || sec.pocketSupply <= 10 || (sec.pocketTurns >= 2 && resMode === 'none') || sec.pocketTurns >= 3 || w.supply < 26 || tac.playerOrg < 34) {
        const collapseHit = playerIsAttacker ? -18 : 18;
        sec.control = clamp(Math.round(sec.control + collapseHit), minControlAllowed, 100);
        sec.pocketTurns = 0;
        sec.pocketSupply = 100;
        sec.pocketIntegrity = 100;
        autoCollapsedPlayerPockets++;
        addStatFloat('arm', -3.5);
        tac.playerOrg = clamp(tac.playerOrg - 10, 10, 100);
        turnDetails.push(`🚨 POCHE ALLIÉE ANÉANTIE (${sec.code}) : Vos unités coupées du front succombent (-18 % secteur, -3.5 Armée) !`);
      }
    } else {
      sec.pocketTurns = 0;
    }

    // Org evolution weighted by sector allocation
    netPlayerOrgDelta -= pOrd.orgDrain * (sec.playerAlloc / 100);
    netEnemyOrgDelta -= eOrd.orgDrain * (sec.enemyAlloc / 100);

    const fm = formatPlayerFrontMeter(sec.control, playerIsAttacker);
    const playerMove = playerIsAttacker ? sec.lastDelta : -sec.lastDelta;
    const signStr = playerMove > 0 ? `+${playerMove} %` : `${playerMove} %`;
    const weakPushWarn = (playerMove <= -6 && sec.playerAlloc < sec.enemyAlloc)
      ? ' [AILE ENFONCÉE]'
      : '';
    const encWarn = sec.encircled
      ? ` [POCHE ~${sec.pocketTrappedK || 20}k · rav.${sec.pocketSupply}%]`
      : sec.playerEncircled
      ? ` [VOS FORCES ENCERCLÉES · rav.${sec.pocketSupply}%]`
      : '';
    turnDetails.push(`${sec.code} · ${sec.name} (${pOrd.label}) : ${signStr} → ${fm.text} (${fm.zoneLabel})${encWarn}${weakPushWarn}.`);
  }

  if (autoCollapsedEnemyPockets > 0) {
    if (typeof SFX.encircle === 'function') SFX.encircle(); else SFX.good();
    if (state.trophies) state.trophies.pocketsLiquidated = (state.trophies.pocketsLiquidated || 0) + autoCollapsedEnemyPockets;
    spawnShockwave(enemy.id, '#FBBF24', 115);
    const pMsg = autoCollapsedEnemyPockets === 1
      ? `ENCERCLEMENT RÉUSSI : 1 poche adverse liquidée contre ${enemy.name} (matériel & +1 PC capturés) !`
      : `ENCERCLEMENT RÉUSSI : ${autoCollapsedEnemyPockets} poches adverses liquidées contre ${enemy.name} (matériel & PC capturés) !`;
    setTicker(pMsg);
    addChronicle(pMsg, 'war');
    if (typeof showToast === 'function') showToast('💥 Poche ennemie liquidée !', `Vos manœuvres ont encerclé et détruit les divisions de ${enemy.name} (+12 % ravitaillement, +1 PC).`, 'good', '↪️', 4600);
  }
  if (autoCollapsedPlayerPockets > 0) {
    if (typeof SFX.homelandAlert === 'function') SFX.homelandAlert(); else SFX.bad();
    spawnShockwave(state.playerId, '#EF4444', 115);
    const dMsg = autoCollapsedPlayerPockets === 1
      ? `CONTRE-ENCERCLEMENT : 1 poche alliée détruite par ${enemy.name} !`
      : `CONTRE-ENCERCLEMENT : ${autoCollapsedPlayerPockets} poches alliées détruites par ${enemy.name} !`;
    setTicker(dMsg);
    addChronicle(dMsg, 'danger');
    if (typeof showToast === 'function') showToast('🚨 Poche alliée détruite !', `Utilisez Percée de Dégagement ou Pont aérien au QG pour sauver vos unités encerclées.`, 'danger', '🚨', 4800);
  }

  // Mobilisation Générale ennemie (une fois par conflit quand sa capitale est menacée)
  if (playerIsAttacker && !w.enemyLastStandUsed && (w.progress >= 62 || (tac.sectors[1] && tac.sectors[1].control >= 66)) && (enemy.army < 62 || tac.enemyOrg < 58)) {
    w.enemyLastStandUsed = true;
    enemy.army = clamp((enemy.army || 40) + 12, 22, 98);
    tac.enemyOrg = clamp((tac.enemyOrg || 50) + 24, 25, 100);
    w.enemySupply = clamp((w.enemySupply ?? 65) + 18, 25, 100);
    if (tac.sectors[1] && tac.sectors[1].fort < 3) tac.sectors[1].fort = Math.min(3, (tac.sectors[1].fort || 0) + 1);
    spawnShockwave(enemy.id, '#EF4444', 105);
    const mobMsg = `🛡️ MOBILISATION GÉNÉRALE ENNEMIE : ${enemy.name} lève ses réserves devant ${enemy.capital} (+12 Armée, +24 Cohésion, fortifications renforcées) !`;
    turnDetails.push(mobMsg);
    addChronicle(mobMsg, 'war');
  }

  // Contre-opérations tactiques proactives de l'état-major ennemi (tous les 2 tours max)
  const curTurn = state.turn || 1;
  const enemyCanCounterOp = enemy.army >= 34 && tac.enemyOrg >= 36 && (curTurn - (tac.lastEnemyOpTurn || -9)) >= 2;
  if (enemyCanCounterOp && Math.random() < (state.difficulty === 'hard' ? 0.65 : state.difficulty === 'easy' ? 0.30 : 0.48)) {
    tac.lastEnemyOpTurn = curTurn;
    const weakestWingIdx = [0, 1, 2].sort((a, b) => (tac.sectors[a].playerAlloc ?? 33) - (tac.sectors[b].playerAlloc ?? 33))[0];
    const weakSec = tac.sectors[weakestWingIdx];
    if (weakSec && (weakSec.playerAlloc ?? 33) <= 24) {
      const pushDir = playerIsAttacker ? -6 : 6;
      weakSec.control = clamp(Math.round(weakSec.control + pushDir), minControlAllowed, 100);
      w.supply = clamp((w.supply ?? 75) - 8, 5, 100);
      turnDetails.push(`⚡ CONTRE-ATTAQUE BLINDÉE ADVERSE (${weakSec.code}) : ${enemy.name} frappe votre secteur dégarni (-6 % front, -8 % ravitaillement) !`);
    } else if (w.supply >= 55 && tac.airSuperiority < 74) {
      w.supply = clamp((w.supply ?? 75) - 14, 5, 100);
      w.enemyInterdictionTurns = Math.max(w.enemyInterdictionTurns || 0, 2);
      turnDetails.push(`🚀 FRAPPE ANTI-LOGISTIQUE ENNEMIE : Les missiles et drones de ${enemy.name} frappent vos dépôts (-14 % ravitaillement) !`);
    } else {
      const capSec = tac.sectors[1] || tac.sectors[0];
      if (capSec) capSec.entrenchment = Math.max(0, Math.round((capSec.entrenchment || 0) - 20));
      tac.playerOrg = clamp((tac.playerOrg || 70) - 8, 12, 100);
      addStatFloat('arm', -1.2);
      turnDetails.push(`💥 CONTRE-BARRAGE D’ARTILLERIE ENNEMI : ${enemy.name} pilonne vos lignes (-8 Cohésion, -1,2 Armée) !`);
    }
  }

  // Enemy attrition from combat, automatic encirclement, low supply (less fragile AI army)
  const enemyArmyLoss = Math.min(6, Math.max(1, Math.round(1.0 + (tac.encirclementActive ? 2.5 : 0) + (w.enemySupply < 30 ? 1.5 : 0) + (tac.airSuperiority >= 70 ? 1.0 : 0))));
  enemy.army = clamp(enemy.army - enemyArmyLoss, 12, 98);
  if (tac.airSuperiority >= 70 || logisticsFlankCut) {
    enemy.economy = clamp(enemy.economy - 1.5, 10, 98);
  }

  // Update Force Ratio, Org, Command Points, Momentum, and overall bidirectional progress
  w.forceRatio = Math.max(0.12, Math.min(0.88, totalPlayerEff / Math.max(1, totalPlayerEff + totalEnemyEff)));
  tac.playerOrg = clamp(Math.round(tac.playerOrg + netPlayerOrgDelta + (w.supply >= 70 ? 3 : w.supply < 35 ? -11 : -1) - (tac.playerEncircled ? 12 : 0)), 12, 100);
  tac.enemyOrg = clamp(Math.round(tac.enemyOrg + netEnemyOrgDelta + (w.enemySupply >= 65 ? 5 : w.enemySupply < 30 ? -9 : 1) - (tac.encirclementActive ? 10 : 0)), 14, 100);

  const pcGain = 2 + (mil.chief ? 1 : 0) + (tac.intel >= 75 ? 1 : 0);
  tac.commandPoints = Math.min(tac.maxCommandPoints || 8, (tac.commandPoints || 0) + pcGain);

  const prevProg = Math.round(w.progress || 0);
  const prevHomelandInvaded = tac.homelandInvadedPct || 0;
  syncWarProgressFromSectors(w);
  const newProg = Math.round(w.progress || 0);

  // Real homeland damage if an attacker gets counter-invaded on their own soil!
  if (playerIsAttacker && tac.homelandInvadedPct > 0) {
    const invToll = Math.min(2.6, Math.max(0.5, tac.homelandInvadedPct * 0.04));
    addStatFloat('pib', -invToll);
    addStatFloat('pop', -invToll * 0.9);
    turnDetails.push(`🚨 CONTRE-INVASION SUR VOTRE SOL (${tac.homelandInvadedPct} % occupé) : -${invToll.toFixed(1)} PIB / -${(invToll * 0.9).toFixed(1)} Pop !`);
    if (prevHomelandInvaded === 0) {
      if (typeof SFX.homelandAlert === 'function') SFX.homelandAlert();
      spawnShockwave(state.playerId, '#F43F5E', 110);
      if (typeof showToast === 'function') showToast('🚨 Frontière percée !', `${enemy.name} contre-attaque et envahit votre territoire (${tac.homelandInvadedPct} %).`, 'danger', '🚨', 5000);
    }
  }

  const progDiff = newProg - prevProg;
  const playerProgGain = playerIsAttacker ? progDiff : -progDiff;
  if (playerProgGain >= 3) tac.momentum = Math.min(3, (tac.momentum || 0) + 1);
  else if (playerProgGain <= -3) tac.momentum = Math.max(-3, (tac.momentum || 0) - 1);
  else if (tac.momentum > 0) tac.momentum--;
  else if (tac.momentum < 0) tac.momentum++;

  recordWarTurnCasualties(w, { deployMult: Math.max(0.55, (w.playerDeployment || 45) / 45), posture: derivedPosture, supplyLow: w.supply < 35 });

  // Build After-Action Battle Report entry
  const frontSummary = formatPlayerFrontMeter(newProg, playerIsAttacker);
  let headline = playerProgGain >= 4
    ? `Avancée stratégique (+${playerProgGain} %) · Front ${frontSummary.text}`
    : playerProgGain <= -4
    ? `Pression adverse (${playerProgGain} %) · Front ${frontSummary.text}`
    : `Combats de position · Front ${frontSummary.text}`;
  if (playerIsAttacker && tac.homelandInvadedPct > 0) headline = `🚨 SOL NATIONAL ENVAHI (${tac.homelandInvadedPct} %) · ${headline}`;
  else if (tac.playerEncircled) headline = `🚨 CONTRE-ENCERCLEMENT ADVERSE · ${headline}`;
  else if (tac.encirclementActive) headline = `🔥 ENCERCLEMENT AUTO ACTIF · ${headline}`;
  else if (tac.sectors[0]?.breached || tac.sectors[2]?.breached) headline = `⚠️ AILE ENFONCÉE · ${headline}`;

  if (tac.sectors[0]?.breached || tac.sectors[2]?.breached) {
    turnDetails.push(`⚠️ Flanc enfoncé : l’ennemi déborde votre Axe Central (-16 % par aile percée) et menace d’envahir votre territoire.`);
  }
  if (tac.airSuperiority >= 65) turnDetails.push(`✈️ Maîtrise du ciel (${Math.round(tac.airSuperiority)} %) : appui CAS et harcèlement des convois.`);
  if (w.supply < 30) turnDetails.push(`⚠️ Rupture logistique (${Math.round(w.supply)} %) : utilisez un Pont aérien au QG !`);

  tac.battleLog.unshift({
    turn: state.turn || 1,
    headline,
    details: turnDetails,
    tone: (tac.playerEncircled || (playerIsAttacker && tac.homelandInvadedPct > 0)) ? 'danger' : (playerProgGain >= 2 ? 'good' : playerProgGain <= -3 ? 'danger' : 'info')
  });
  if (tac.battleLog.length > 14) tac.battleLog.length = 14;

  // Check bidirectional victory / counter-invasion defeat thresholds!
  if (playerIsAttacker) {
    if (w.progress >= 100) return { status: 'attacker_wins', enemy };
    if (w.progress <= -100) return { status: 'attacker_invaded', enemy };
    if (!reverseReach.allowed && w.progress <= 0) return { status: 'attacker_repelled', enemy };
  } else {
    if (w.progress >= 100) return { status: 'defender_breached', enemy };
    if (w.progress <= -100) return { status: 'defender_counter_wins', enemy };
    if (!reverseReach.allowed && w.progress <= 0) return { status: 'defender_wins', enemy };
  }
  return { status: 'ongoing', enemy };
}

// ============================================================
// SALLE D'OPÉRATIONS STRATÉGIQUE (WAR ROOM MODAL UI)
// ============================================================
let _warRoomActiveId = null;
let _warRoomDraftWar = null; // Non-null when configuring a brand-new offensive!

function openWarRoomModal(warIdOrObj, isNewDraft = false) {
  if (isNewDraft && warIdOrObj && typeof warIdOrObj === 'object') {
    _warRoomDraftWar = warIdOrObj;
    _warRoomActiveId = warIdOrObj.id;
    ensureWarTacticalState(_warRoomDraftWar);
  } else {
    _warRoomDraftWar = null;
    const targetId = typeof warIdOrObj === 'string' ? warIdOrObj : (warIdOrObj && warIdOrObj.id);
    const live = state.wars.find(w => !w.isAIvsAI && w.id === targetId) || state.wars.find(w => !w.isAIvsAI);
    if (!live) {
      showToast('Aucun conflit actif', 'Déclarez une offensive depuis l’inspecteur d’une nation pour ouvrir le Quartier Général.', 'info', '🎖️');
      return;
    }
    _warRoomActiveId = live.id;
    ensureWarTacticalState(live);
    state.selectedWarId = live.id;
  }
  renderWarRoomModal();
  openModal('modal-war-room');
  if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
}

function closeWarRoomModal() {
  _warRoomDraftWar = null;
  closeModal('modal-war-room');
}

function applyWarRoomTacticalPreset(w, presetId) {
  const tac = ensureWarTacticalState(w);
  const isAtt = w.attacker === state.playerId;
  if (presetId === 'pincer') {
    tac.sectors[0].playerAlloc = 45; tac.sectors[0].playerOrder = 'exploit';
    tac.sectors[1].playerAlloc = 15; tac.sectors[1].playerOrder = 'pin';
    tac.sectors[2].playerAlloc = 40; tac.sectors[2].playerOrder = 'exploit';
  } else if (presetId === 'schwerpunkt') {
    tac.sectors[0].playerAlloc = 60; tac.sectors[0].playerOrder = 'assault';
    tac.sectors[1].playerAlloc = 20; tac.sectors[1].playerOrder = 'pin';
    tac.sectors[2].playerAlloc = 20; tac.sectors[2].playerOrder = 'hold';
  } else if (presetId === 'siege') {
    tac.sectors[0].playerAlloc = 25; tac.sectors[0].playerOrder = 'pin';
    tac.sectors[1].playerAlloc = 50; tac.sectors[1].playerOrder = 'pin';
    tac.sectors[2].playerAlloc = 25; tac.sectors[2].playerOrder = 'exploit';
  } else if (presetId === 'defense') {
    tac.sectors[0].playerAlloc = 30; tac.sectors[0].playerOrder = 'hold';
    tac.sectors[1].playerAlloc = 40; tac.sectors[1].playerOrder = 'hold';
    tac.sectors[2].playerAlloc = 30; tac.sectors[2].playerOrder = isAtt ? 'hold' : 'pin';
  }
  SFX.click();
  markMapDirty();
  renderWarRoomModal();
  if (!_warRoomDraftWar) {
    renderCrisesSlot();
    if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
    if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
  }
}

function renderWarRoomModal() {
  const body = document.getElementById('war-room-body');
  const titleEl = document.getElementById('war-room-title');
  if (!body) return;

  const isDraft = Boolean(_warRoomDraftWar);
  const playerWars = state.wars.filter(w => !w.isAIvsAI && state.nations[w.attacker] && state.nations[w.defender]);
  const w = isDraft ? _warRoomDraftWar : (playerWars.find(x => x.id === _warRoomActiveId) || playerWars[0]);

  if (!w) {
    closeWarRoomModal();
    return;
  }
  _warRoomActiveId = w.id;
  const tac = ensureWarTacticalState(w);
  const isAtt = w.attacker === state.playerId;
  const enemyId = isAtt ? w.defender : w.attacker;
  const enemy = state.nations[enemyId];
  if (!enemy) {
    closeWarRoomModal();
    return;
  }

  if (titleEl) {
    titleEl.textContent = isDraft
      ? `Plan d’Opération Initial — Offensive contre ${enemy.name}`
      : `Quartier Général — Théâtre ${enemy.name}`;
  }

  const weather = tac.weather || computeTheaterWeather(w.defender, state.turn || 1);
  const synergy = computeCombinedArmsSynergy(tac.arms, tac.isCoastal);
  const sup = Math.round(typeof w.supply === 'number' ? w.supply : 88);
  const eSup = Math.round(typeof w.enemySupply === 'number' ? w.enemySupply : 84);
  const airSup = Math.round(tac.airSuperiority || 50);
  const intel = Math.round(tac.intel || 50);
  const pOrg = Math.round(tac.playerOrg || 85);
  const eOrg = Math.round(tac.enemyOrg || 84);
  const pc = Math.round(tac.commandPoints || 0);
  const maxPc = tac.maxCommandPoints || 8;
  const projectedFronts = Math.max(1, playerWars.length + (isDraft ? 1 : 0));
  const upkeep = computePlayerWarUpkeep(w.playerDeployment || 45, Math.min(4, projectedFronts), w.posture || 'balanced');
  const selSecIdx = clamp(tac.selectedSectorIdx ?? 1, 0, 2);

  // Theater tabs if multiple active wars
  const tabsHtml = (!isDraft && playerWars.length > 1)
    ? `<div class="wr-theater-tabs" role="tablist">${playerWars.map(pw => {
        const eid = pw.attacker === state.playerId ? pw.defender : pw.attacker;
        const en = state.nations[eid];
        const act = pw.id === w.id;
        const pwFm = formatPlayerFrontMeter(pw.progress || 0, pw.attacker === state.playerId);
        return `<button type="button" class="wr-tab-btn ${act ? 'active' : ''}" data-wr-switch="${pw.id}">${pw.attacker === state.playerId ? '⚔️' : '🛡️'} ${escapeHTML(en ? en.name : eid)} · <span class="tabular" style="color:${pwFm.color}">${pwFm.shortText}</span></button>`;
      }).join('')}</div>`
    : '';

  const airLabel = airSup >= 65 ? 'Maîtrise alliée' : airSup <= 35 ? 'Domination ennemie' : 'Ciel contesté';
  const airColor = airSup >= 65 ? '#38BDF8' : airSup <= 35 ? '#F43F5E' : '#FBBF24';
  const supColor = sup >= 70 ? '#34D399' : sup >= 35 ? '#FBBF24' : '#F43F5E';
  const orgColor = pOrg >= 65 ? '#34D399' : pOrg >= 35 ? '#FBBF24' : '#F43F5E';
  const showExactEnemy = intel >= 55;
  const docObj = WAR_AI_DOCTRINES[tac.aiDoctrine] || WAR_AI_DOCTRINES.deep_defense;

  const pEmpire = getWarEmpireSummary(state.playerId);
  const eEmpire = getWarEmpireSummary(enemyId);
  const pVasSup = typeof computeVassalMilitarySupport === 'function' ? computeVassalMilitarySupport(state.playerId, enemyId) : { powerBonus: 0, supplyBonus: 0, activeVassals: [], refusedVassals: [] };
  const eVasSup = typeof computeVassalMilitarySupport === 'function' ? computeVassalMilitarySupport(enemyId, state.playerId) : { powerBonus: 0, supplyBonus: 0, activeVassals: [], refusedVassals: [] };
  const enemyLord = (enemy.vassalOf && enemy.vassalOf !== state.playerId) ? state.nations[enemy.vassalOf] : null;
  const warKindBadge = w.warKind === 'independence'
    ? `<span class="wr-vassal-badge is-rebel">🔥 Guerre d’Indépendance</span>`
    : w.warKind === 'vassal_defense'
    ? `<span class="wr-vassal-badge is-def">🛡️ Défense de Vassal</span>`
    : w.warKind === 'overlord_defense'
    ? `<span class="wr-vassal-badge is-rebel">👑 Riposte du Suzerain</span>`
    : (enemyLord ? `<span class="wr-vassal-badge is-warn">⚠️ Vassal de ${escapeHTML(enemyLord.name)} — Suzerain interviendra !</span>` : '');
  const hasVassalInfo = Boolean(warKindBadge || pVasSup.activeVassals.length > 0 || pVasSup.refusedVassals.length > 0 || eVasSup.activeVassals.length > 0);
  const hasEmpireTerritories = pEmpire.annexedIds.length > 0 || eEmpire.annexedIds.length > 0 || hasVassalInfo;
  const empireStripHtml = hasEmpireTerritories
    ? `<div class="wr-empire-strip">
         ${warKindBadge}
         ${(pEmpire.annexedIds.length > 0 || eEmpire.annexedIds.length > 0) ? `<span>🗺️ <strong>Empire :</strong> Vous ${pEmpire.annexedIds.length > 0 ? `+${pEmpire.annexedIds.length} annexé${pEmpire.annexedIds.length > 1 ? 's' : ''}` : 'métropole'} · Adversaire ${eEmpire.annexedIds.length > 0 ? `+${eEmpire.annexedIds.length} annexé${eEmpire.annexedIds.length > 1 ? 's' : ''}` : 'métropole'}</span>` : ''}
         ${pVasSup.activeVassals.length > 0 ? `<span style="color:#67E8F9">👑 <strong>Vos contingents vassaux (${pVasSup.activeVassals.length}) :</strong> +${pVasSup.powerBonus} puiss. · +${pVasSup.supplyBonus} % rav. (${escapeHTML(pVasSup.activeVassals.slice(0, 3).map(v => `${v.policyIcon}${v.name}`).join(', '))})</span>` : ''}
         ${pVasSup.refusedVassals.length > 0 ? `<span style="color:#FDA4AF">⚠️ ${pVasSup.refusedVassals.length} vassal(aux) déloyal(aux) refusent le combat</span>` : ''}
         ${eVasSup.activeVassals.length > 0 ? `<span style="color:#FBBF24">⚔️ Vassaux ennemis (${eVasSup.activeVassals.length}) : +${Math.round(eVasSup.powerBonus * 0.85)} puiss.</span>` : ''}
       </div>`
    : '';

  // Ensure live encirclement telemetry is fresh before rendering War HQ
  if (!isDraft) syncWarProgressFromSectors(w);

  // Build Encirclement Tactical Status Banner (sealed enemy pocket, player emergency, or active forming pincer)
  let encirclementBannerHtml = '';
  const sealedEnemyIdx = tac.sectors.findIndex(sc => sc.encircled);
  const sealedPlayerIdx = tac.sectors.findIndex(sc => sc.playerEncircled);
  const formingIdx = tac.sectors.findIndex(sc => !sc.encircled && !sc.playerEncircled && (sc.closurePct || 0) >= 48 && sc.formingBy);

  if (!isDraft && sealedPlayerIdx !== -1) {
    const ps = tac.sectors[sealedPlayerIdx];
    const canBreak = pc >= 2 && state.stats.bud >= 2 && !(tac.opsUsedThisTurn && tac.opsUsedThisTurn.breakout);
    const resLbl = ps.pocketResupplyMode === 'air_sea' ? 'Pont aéro-naval actif' : ps.pocketResupplyMode === 'sea' ? 'Ravitaillement naval actif' : ps.pocketResupplyMode === 'air' ? 'Pont aérien actif' : 'Blocus total';
    encirclementBannerHtml = `
      <div class="wr-enc-banner is-danger">
        <div class="wr-enc-info">
          <strong>🚨 ALERTE CONTRE-ENCERCLEMENT — Secteur ${ps.code} (${escapeHTML(ps.name)})</strong>
          <span>~${ps.pocketTrappedK || 20}k soldats alliés coupés du front · Rav. poche <strong>${Math.round(ps.pocketSupply ?? 50)} %</strong> · Intégrité <strong>${Math.round(ps.pocketIntegrity ?? 60)} %</strong> · ${resLbl}</span>
        </div>
        <button type="button" class="wr-enc-cta danger" data-wr-op="breakout" data-wr-op-sector="${sealedPlayerIdx}" ${canBreak ? '' : 'disabled'}>🛡️ Percée de Dégagement (2 PC)</button>
      </div>`;
  } else if (!isDraft && sealedEnemyIdx !== -1) {
    const es = tac.sectors[sealedEnemyIdx];
    const canCrush = pc >= 2 && state.stats.bud >= 2 && !(tac.opsUsedThisTurn && tac.opsUsedThisTurn.crush_pocket);
    const resLbl = es.pocketResupplyMode === 'air_sea' ? '⚠️ Pont aéro-naval ennemi' : es.pocketResupplyMode === 'sea' ? '⚓ Pont naval ennemi (blocus ≥20 % Marine)' : es.pocketResupplyMode === 'air' ? '✈️ Pont aérien ennemi (frappez SEAD)' : '🔒 Blocus hermétique';
    encirclementBannerHtml = `
      <div class="wr-enc-banner is-win">
        <div class="wr-enc-info">
          <strong>🔥 POCHE ENNEMIE SCELLÉE — Secteur ${es.code} (${escapeHTML(es.name)})</strong>
          <span>~${es.pocketTrappedK || 25}k soldats adverses piégés · Rav. poche <strong>${Math.round(es.pocketSupply ?? 55)} %</strong> · Intégrité <strong>${Math.round(es.pocketIntegrity ?? 75)} %</strong> · ${resLbl}</span>
        </div>
        <button type="button" class="wr-enc-cta win" data-wr-op="crush_pocket" data-wr-op-sector="${sealedEnemyIdx}" ${canCrush ? '' : 'disabled'}>💥 Liquider la poche (2 PC)</button>
      </div>`;
  } else if (!isDraft && formingIdx !== -1) {
    const fs = tac.sectors[formingIdx];
    const isPlayerForming = fs.formingBy === 'player';
    const canPincer = isPlayerForming && pc >= 2 && state.stats.bud >= 2 && !(tac.opsUsedThisTurn && tac.opsUsedThisTurn.pincer_drive);
    encirclementBannerHtml = `
      <div class="wr-enc-banner ${isPlayerForming ? 'is-forming' : 'is-danger'}">
        <div class="wr-enc-info">
          <strong>${isPlayerForming ? '↪️ TENAILLE EN FORMATION' : '⚠️ MENACE D’ENCERCLEMENT'} — Secteur ${fs.code} (${escapeHTML(fs.name)}) · ${fs.closurePct} %</strong>
          <span>${isPlayerForming ? 'Vos flancs débordent le secteur adverse. Poussez vos ailes ou déclenchez une Manœuvre de Tenaille pour refermer le chaudron !' : 'L’ennemi déborde ce secteur ! Renforcez vos ailes ou basculez en défense avant fermeture de la poche.'}</span>
        </div>
        ${isPlayerForming ? `<button type="button" class="wr-enc-cta win" data-wr-op="pincer_drive" data-wr-op-sector="${formingIdx}" ${canPincer ? '' : 'disabled'}>↪️ Fermer la Tenaille (2 PC)</button>` : ''}
      </div>`;
  }

  // Build 3 sector tactical cards
  const sectorsHtml = tac.sectors.map((sec, idx) => {
    const terr = WAR_TERRAINS[sec.terrain] || WAR_TERRAINS.plains;
    const est = computeSectorCombatEstimate(w, idx);
    const fm = formatPlayerFrontMeter(sec.control, isAtt);
    const isSelTarget = selSecIdx === idx;
    const fortStr = (sec.fort > 0 && sec.control >= 0) ? `🏰 Fort Niv.${sec.fort}` : (fm.onPlayerSoil ? '🚨 Combat sur votre sol' : 'Terrain ouvert');
    const pSoldiersK = computeSectorSoldiersK(state.playerId, w.playerDeployment || 45, sec.playerAlloc, true);
    const eSoldiersK = computeSectorSoldiersK(enemyId, 50, sec.enemyAlloc, false);
    const enemyAllocText = showExactEnemy
      ? `${sec.enemyAlloc} % (~${eSoldiersK}k) · ${(SECTOR_ORDERS[sec.enemyOrder]?.label || 'Tenir')}`
      : `~${Math.round(sec.enemyAlloc / 10) * 10} % · Rens. insuffisant`;
    const isAiTarget = intel >= 72 && tac.enemyTargetSector === idx;
    const isUndermanned = sec.playerAlloc <= 15 && sec.enemyAlloc >= 20;
    const deltaSign = est.playerFavorDelta > 0 ? `+${est.playerFavorDelta}` : `${est.playerFavorDelta}`;
    const toneColor = est.tone === 'good' ? '#34D399' : est.tone === 'danger' ? '#FB7185' : '#FBBF24';

    // Sector-level encirclement telemetry meter (sealed pocket or forming pincer)
    let pocketStripHtml = '';
    if (sec.encircled || sec.playerEncircled) {
      const pSup = Math.round(sec.pocketSupply ?? 55);
      const pInt = Math.round(sec.pocketIntegrity ?? 75);
      const bridgeTxt = sec.pocketResupplyMode === 'air_sea' ? '✈️⚓ Pont aéro-naval' : sec.pocketResupplyMode === 'sea' ? '⚓ Pont naval' : sec.pocketResupplyMode === 'air' ? '✈️ Pont aérien' : '🔒 Blocus total';
      const toneCls = sec.encircled ? 'win' : 'danger';
      pocketStripHtml = `
        <div class="wr-pocket-meter ${toneCls}">
          <div class="wr-pocket-meter-head">
            <span>${sec.encircled ? `↪️ Poche ennemie (~${sec.pocketTrappedK || eSoldiersK}k)` : `🚨 Vos forces encerclées (~${sec.pocketTrappedK || pSoldiersK}k)`}</span>
            <span class="tabular">Rav. ${pSup} % · Int. ${pInt} %</span>
          </div>
          <div class="wr-pocket-bar"><div class="wr-pocket-fill ${toneCls}" style="width:${Math.max(4, pInt)}%"></div></div>
          <div class="wr-pocket-sub">${bridgeTxt}${sec.pincerBoostTurns > 0 ? ' · Tenaille active' : ''}</div>
        </div>`;
    } else if ((sec.closurePct || 0) >= 40 && sec.formingBy) {
      const isPlForm = sec.formingBy === 'player';
      pocketStripHtml = `
        <div class="wr-pocket-meter ${isPlForm ? 'forming' : 'danger'}">
          <div class="wr-pocket-meter-head">
            <span>${isPlForm ? '↪️ Fermeture tenaille' : '⚠️ Risque d’encerclement'}</span>
            <span class="tabular">${sec.closurePct} %</span>
          </div>
          <div class="wr-pocket-bar"><div class="wr-pocket-fill ${isPlForm ? 'win' : 'danger'}" style="width:${sec.closurePct}%"></div></div>
        </div>`;
    }

    return `
      <div class="wr-sector-card ${isSelTarget ? 'is-target' : ''} ${sec.encircled ? 'is-encircled' : ''} ${(sec.breached || sec.playerEncircled || fm.onPlayerSoil) ? 'is-breached' : ''}" data-wr-select-sector="${idx}">
        <div class="wr-sec-head">
          <div class="wr-sec-title-block">
            <div class="wr-sec-kicker">Secteur ${sec.code} · ${terr.icon} ${escapeHTML(terr.name)}</div>
            <h4 class="wr-sec-name">${escapeHTML(sec.name)}</h4>
          </div>
          <div class="wr-sec-ctrl tabular" style="color:${fm.color}">${fm.text}</div>
        </div>

        <div class="wr-sec-meta">
          <span>${fortStr}</span>
          <span aria-hidden="true">·</span>
          <span>Retranchement ${Math.round(sec.entrenchment)} %</span>
          ${fm.onPlayerSoil ? `<span aria-hidden="true">·</span><strong style="color:#FB7185">🚨 TERRITOIRE ENVAHI</strong>` : (sec.breached ? `<span aria-hidden="true">·</span><strong style="color:#FB7185">⚠️ AILE ENFONCÉE</strong>` : '')}
          ${sec.pincerBoostTurns > 0 ? `<span aria-hidden="true">·</span><strong style="color:#FBBF24">↪️ Tenaille (-4% seuil)</strong>` : ''}
        </div>
        <div class="wr-sec-terrain-tip">${escapeHTML(terr.summary)}</div>
        ${pocketStripHtml}

        <div class="wr-ctrl-track" title="Ligne de front (gauche : votre territoire | centre : frontière 0% | droite : sol ennemi) : ${fm.text}">
          <div class="wr-ctrl-fill ${fm.fillClass}" style="left:${fm.leftPct.toFixed(1)}%;width:${fm.widthPct.toFixed(1)}%"></div>
          <div class="wr-ctrl-midline" title="Frontière internationale (0 %)"></div>
        </div>

        <div class="wr-forecast-row">
          <span class="wr-forecast-label" style="color:${toneColor}">${escapeHTML(est.verdict)}</span>
          <span class="wr-forecast-val tabular" style="color:${toneColor}">${deltaSign} % / tour</span>
        </div>

        <div class="wr-alloc-row">
          <span class="wr-alloc-label">Effectifs <strong class="tabular" style="color:${isUndermanned ? '#FB7185' : '#E2E8F0'}">${pSoldiersK}k</strong></span>
          <div class="wr-stepper">
            <button type="button" class="wr-step-btn" data-wr-sec-alloc="${idx}" data-delta="-5" ${sec.playerAlloc <= 0 ? 'disabled' : ''} aria-label="Retirer 5% des brigades">−</button>
            <strong class="wr-step-val tabular">${sec.playerAlloc} %</strong>
            <button type="button" class="wr-step-btn" data-wr-sec-alloc="${idx}" data-delta="5" ${sec.playerAlloc >= 90 ? 'disabled' : ''} aria-label="Ajouter 5% de brigades">+</button>
          </div>
        </div>

        <div class="wr-enemy-intel">
          <span>Ennemi : <strong>${escapeHTML(enemyAllocText)}</strong></span>
          ${isUndermanned ? `<span class="wr-ai-warn">⚠️ Aile dégarnie</span>` : (isAiTarget ? `<span class="wr-ai-warn">⚠️ Cible IA</span>` : '')}
        </div>

        <div class="wr-order-grid" role="group" aria-label="Ordre tactique du secteur ${sec.code}">
          ${Object.values(SECTOR_ORDERS).map(ord => `
            <button type="button"
              class="wr-order-btn ${sec.playerOrder === ord.id ? 'active' : ''}"
              data-wr-sec-order="${idx}"
              data-order="${ord.id}"
              title="${escapeHTML(ord.desc)}">
              <span>${ord.icon}</span>
              <span>${ord.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  // 4 Arms rows
  const armMeta = [
    { key: 'armor', icon: '🛡️', label: 'Blindés & Méca.', tip: 'Percée en plaines/désert · gourmand en carburant' },
    { key: 'infantry', icon: '🪖', label: 'Infanterie & Artillerie', tip: 'Solide en ville/montagne · détruit les forts' },
    { key: 'air', icon: '✈️', label: 'Aviation & Drones', tip: 'Supériorité aérienne, appui CAS et coupure des ponts aériens' },
    { key: 'naval', icon: '⚓', label: tac.isCoastal ? 'Marine & Amphibie' : 'Missiles & Cyber', tip: tac.isCoastal ? 'Contrôle littoral, blocus des poches côtières et débarquements' : 'Frappes de précision longue portée' }
  ];

  const armsHtml = armMeta.map(am => {
    const val = tac.arms[am.key] || 0;
    return `
      <div class="wr-arm-row" title="${escapeHTML(am.tip)}">
        <div class="wr-arm-info">
          <span class="wr-arm-name">${am.icon} ${am.label}</span>
          <span class="wr-arm-sub">${escapeHTML(am.tip)}</span>
        </div>
        <div class="wr-stepper">
          <button type="button" class="wr-step-btn" data-wr-arm="${am.key}" data-delta="-5" ${val <= 0 ? 'disabled' : ''}>−</button>
          <strong class="wr-step-val tabular">${val} %</strong>
          <button type="button" class="wr-step-btn" data-wr-arm="${am.key}" data-delta="5" ${val >= 80 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    `;
  }).join('');

  const deployTiers = [
    { pct: 20, label: 'Corps léger (20 %)' },
    { pct: 45, label: 'Armée blindée (45 %)' },
    { pct: 75, label: 'Mobilisation (75 %)' }
  ];

  const opsHtml = isDraft
    ? `<div class="wr-draft-note">
         <strong>Opérations Spéciales (PC)</strong>
         <p>Une fois l’offensive lancée, votre QG génère 2 à 4 Points de Commandement (PC) par tour pour déclencher barrages d’artillerie, frappes SEAD, manœuvres de tenaille, liquidation de poches, percées de dégagement et ponts aériens.</p>
         <p class="wr-draft-doctrine">Doctrine ennemie anticipée : <strong>${escapeHTML(docObj.name)}</strong> · Météo actuelle : <strong>${weather.icon} ${escapeHTML(weather.label)}</strong></p>
       </div>`
    : `<div class="wr-ops-head">
         <span>Opérations Spéciales de Théâtre</span>
         <span class="tabular" style="color:#FBBF24;font-weight:700">PC : ${pc} / ${maxPc} · Cible : Secteur ${tac.sectors[selSecIdx].code}</span>
       </div>
       <div class="wr-ops-grid">
         ${WAR_OP_ACTIONS.map(op => {
           const used = Boolean(tac.opsUsedThisTurn && tac.opsUsedThisTurn[op.id]);
           const needsEnemyPocket = op.encirclementOp === 'crush' && !tac.encirclementActive;
           const needsPlayerPocket = op.encirclementOp === 'breakout' && !tac.playerEncircled;
           const disabled = used || needsEnemyPocket || needsPlayerPocket || pc < op.pcCost || state.stats.bud < op.budCost;
           const highlightCls = (op.encirclementOp === 'crush' && tac.encirclementActive)
             ? 'is-op-highlight-win'
             : (op.encirclementOp === 'breakout' && tac.playerEncircled)
             ? 'is-op-highlight-danger'
             : '';
           const statusLabel = used
             ? 'Utilisé'
             : needsEnemyPocket
             ? 'Poche requise'
             : needsPlayerPocket
             ? 'Si encerclé'
             : `${op.pcCost} PC · -${op.budCost} Bud`;
           return `
             <button type="button" class="wr-op-btn ${highlightCls}" data-wr-op="${op.id}" ${disabled ? 'disabled' : ''} title="${escapeHTML(op.desc)}">
               <div class="wr-op-top">
                 <strong>${op.icon} ${escapeHTML(op.name)}</strong>
                 <span class="tabular wr-op-cost">${statusLabel}</span>
               </div>
               <span class="wr-op-desc">${escapeHTML(op.desc)}</span>
             </button>
           `;
         }).join('')}
       </div>`;

  const logHtml = (tac.battleLog || []).slice(0, 5).map(entry => `
    <div class="wr-log-entry tone-${entry.tone || 'info'}">
      <div class="wr-log-head">
        <strong>${escapeHTML(entry.headline)}</strong>
        <span class="tabular">Tour ${entry.turn}</span>
      </div>
      <ul>${(entry.details || []).map(d => `<li>${escapeHTML(d)}</li>`).join('')}</ul>
    </div>
  `).join('');

  const kpiFront = formatPlayerFrontMeter(w.progress || 0, isAtt);
  body.innerHTML = `
    ${tabsHtml}
    ${empireStripHtml}

    <div class="wr-top-ribbon">
      <div class="wr-kpi">
        <span class="wr-kpi-label">${kpiFront.onPlayerSoil ? '🚨 Invasion sur votre sol' : 'Ligne de front globale'}</span>
        <strong class="wr-kpi-val tabular" style="color:${kpiFront.color}">${kpiFront.text}</strong>
        <span class="wr-kpi-sub">${tac.homelandInvadedPct > 0 && isAtt ? `🚨 ${tac.homelandInvadedPct} % de votre sol envahi` : tac.playerEncircled ? '🚨 Contre-encerclement' : tac.encirclementActive ? '🔥 Poche ennemie active' : (tac.isAmphibious ? 'Opération amphibie' : 'Front terrestre')}${tac.momentum ? ` · Élan ${tac.momentum > 0 ? `+${tac.momentum}` : tac.momentum}` : ''}</span>
      </div>
      <div class="wr-kpi">
        <span class="wr-kpi-label">Supériorité aérienne</span>
        <strong class="wr-kpi-val tabular" style="color:${airColor}">${airSup} %</strong>
        <span class="wr-kpi-sub">${airLabel}</span>
      </div>
      <div class="wr-kpi">
        <span class="wr-kpi-label">Logistique (Vous / Enn.)</span>
        <strong class="wr-kpi-val tabular" style="color:${supColor}">${sup} % <span style="color:var(--text-muted);font-weight:500">/ ${eSup} %</span></strong>
        <span class="wr-kpi-sub">${w.supplyBlocked ? 'Ligne coupée' : 'Ravitaillement actif'}</span>
      </div>
      <div class="wr-kpi">
        <span class="wr-kpi-label">Cohésion (Vous / Enn.)</span>
        <strong class="wr-kpi-val tabular" style="color:${orgColor}">${pOrg} % <span style="color:var(--text-muted);font-weight:500">/ ${eOrg} %</span></strong>
        <span class="wr-kpi-sub">Rens. ${intel} % · ${intel >= 55 ? 'Clair' : 'Brouillard'}</span>
      </div>
      <div class="wr-kpi" title="${escapeHTML(weather.tip)}">
        <span class="wr-kpi-label">Météo du théâtre</span>
        <strong class="wr-kpi-val">${weather.icon} ${escapeHTML(weather.label)}</strong>
        <span class="wr-kpi-sub">${escapeHTML(weather.tip)}</span>
      </div>
    </div>

    ${encirclementBannerHtml}

    <div class="wr-preset-bar">
      <span class="wr-preset-title">Plans tactiques rapides :</span>
      <button type="button" class="wr-preset-btn" data-wr-preset="pincer">↪️ Double Enveloppement (Encerclement)</button>
      <button type="button" class="wr-preset-btn" data-wr-preset="schwerpunkt">⚡ Percée Flanc Nord</button>
      <button type="button" class="wr-preset-btn" data-wr-preset="siege">💣 Siège & Pilonnage</button>
      <button type="button" class="wr-preset-btn" data-wr-preset="defense">🛡️ Défense Retranchée</button>
    </div>

    <div class="wr-sectors-grid">
      ${sectorsHtml}
    </div>

    <div class="wr-bottom-split">
      <div class="wr-panel">
        <div class="wr-panel-head">
          <h4>Composition Interarmées & Engagement</h4>
          <span class="wr-synergy-tag tier-${synergy.tier}">${escapeHTML(synergy.label)}</span>
        </div>
        <div class="wr-deploy-row" role="group" aria-label="Volume d'engagement">
          ${deployTiers.map(dt => `
            <button type="button" class="wr-deploy-btn ${(w.playerDeployment || 45) === dt.pct ? 'active' : ''}" data-wr-deploy="${dt.pct}">${dt.label}</button>
          `).join('')}
        </div>
        <div class="wr-upkeep-line tabular">
          Entretien estimé : <strong>−${upkeep.budCost} Bud</strong> · <strong>−${upkeep.pibCost} PIB</strong> · <strong>−${upkeep.armWear} Arm</strong> / tour${projectedFronts > 1 ? ` (${projectedFronts} fronts)` : ''}
        </div>
        <div class="wr-arms-list">
          ${armsHtml}
        </div>
      </div>

      <div class="wr-panel">
        ${opsHtml}
        ${!isDraft ? `
          <div class="wr-log-wrap">
            <div class="wr-panel-head" style="margin-top:12px">
              <h4>Rapport de Bataille du Théâtre</h4>
              <span class="wr-kpi-sub">Doctrine adverse : ${escapeHTML(docObj.name)}</span>
            </div>
            <div class="wr-log-list">${logHtml}</div>
          </div>
        ` : ''}
      </div>
    </div>

    <div class="wr-footer">
      ${isDraft ? `
        <button type="button" class="btn-map-act" id="wr-cancel-draft">Annuler</button>
        <button type="button" class="btn-launch wr-launch-cta" id="wr-confirm-launch">⚔️ Lancer l’Offensive selon ce Plan (${w.playerDeployment || 45} %)</button>
      ` : `
        <div class="wr-footer-left">
          <button type="button" class="btn-map-act" id="wr-focus-map">🗺️ Centrer sur le front</button>
          <button type="button" class="btn-map-act" id="wr-open-peace">🕊️ Négocier la Paix</button>
        </div>
        <button type="button" class="btn-launch wr-launch-cta" id="wr-done-btn">Valider les ordres du front</button>
      `}
    </div>
  `;

  // Wire listeners
  body.querySelectorAll('[data-wr-switch]').forEach(btn => {
    btn.onclick = () => {
      SFX.click();
      _warRoomActiveId = btn.dataset.wrSwitch;
      state.selectedWarId = _warRoomActiveId;
      renderWarRoomModal();
      if (!isDraft && typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
      markMapDirty();
    };
  });

  body.querySelectorAll('[data-wr-preset]').forEach(btn => {
    btn.onclick = () => applyWarRoomTacticalPreset(w, btn.dataset.wrPreset);
  });

  body.querySelectorAll('[data-wr-select-sector]').forEach(card => {
    card.onclick = (e) => {
      if (e.target && e.target.closest('button')) return;
      tac.selectedSectorIdx = Number(card.dataset.wrSelectSector) || 0;
      SFX.click();
      renderWarRoomModal();
      if (!isDraft && typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
    };
  });

  body.querySelectorAll('[data-wr-sec-alloc]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.wrSecAlloc);
      const delta = Number(btn.dataset.delta);
      const next = normalizePercentBucket(tac.sectors.map(sc => sc.playerAlloc), idx, delta);
      for (let i = 0; i < 3; i++) tac.sectors[i].playerAlloc = next[i];
      SFX.click();
      markMapDirty();
      renderWarRoomModal();
      if (!isDraft && typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
    };
  });

  body.querySelectorAll('[data-wr-sec-order]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.wrSecOrder);
      const ord = btn.dataset.order;
      if (tac.sectors[idx] && SECTOR_ORDERS[ord]) {
        tac.sectors[idx].playerOrder = ord;
        tac.selectedSectorIdx = idx;
        SFX.click();
        markMapDirty();
        renderWarRoomModal();
        if (!isDraft) {
          renderCrisesSlot();
          if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
          if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
        }
      }
    };
  });

  body.querySelectorAll('[data-wr-deploy]').forEach(btn => {
    btn.onclick = () => {
      w.playerDeployment = Number(btn.dataset.wrDeploy) || 45;
      SFX.click();
      renderWarRoomModal();
      if (!isDraft) {
        renderCrisesSlot();
        if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
        if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
      }
    };
  });

  body.querySelectorAll('[data-wr-arm]').forEach(btn => {
    btn.onclick = () => {
      const key = btn.dataset.wrArm;
      const delta = Number(btn.dataset.delta);
      const keys = ['armor', 'infantry', 'air', 'naval'];
      const idx = keys.indexOf(key);
      if (idx === -1) return;
      const vals = keys.map(k => tac.arms[k] || 0);
      const next = normalizePercentBucket(vals, idx, delta);
      keys.forEach((k, i) => { tac.arms[k] = next[i]; });
      SFX.click();
      renderWarRoomModal();
      if (!isDraft && typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
    };
  });

  body.querySelectorAll('[data-wr-op]').forEach(btn => {
    btn.onclick = () => {
      const opSec = btn.dataset.wrOpSector !== undefined ? Number(btn.dataset.wrOpSector) : (tac.selectedSectorIdx ?? 1);
      executeWarOpAction(w.id, btn.dataset.wrOp, opSec);
    };
  });

  const cancelDraft = body.querySelector('#wr-cancel-draft');
  if (cancelDraft) cancelDraft.onclick = () => { SFX.click(); closeWarRoomModal(); };

  const launchBtn = body.querySelector('#wr-confirm-launch');
  if (launchBtn) {
    launchBtn.onclick = () => {
      delete w.isNewOffensive;
      enemy.allyWithPlayer = false;
      enemy.tradeWithPlayer = false;
      enemy.hostileToPlayer = true;
      enemy.relWithPlayer = clamp((enemy.relWithPlayer ?? 50) - 35);
      state.warsDeclared = (state.warsDeclared || 0) + 1;
      syncWarProgressFromSectors(w);
      pushWarSafe(w, true);
      state.selectedWarId = w.id;
      applyDiplomaticMapFX({ US: -8 });
      adjustDefconTension(4);
      SFX.war();
      spawnShockwave(enemy.id, '#ef4444', 108);
      const msg = `GUERRE OUVERTE : ${state.nations[state.playerId].name} déclenche son plan d’opération (${w.playerDeployment} %) contre ${enemy.name} !`;
      setTicker(msg);
      addChronicle(msg, 'war');
      triggerAllySolidarityOnWar(state.playerId, enemy.id, true);
      _warRoomDraftWar = null;
      closeModal('modal-war-room');
      updateAllHUD();
    };
  }

  const focusBtn = body.querySelector('#wr-focus-map');
  if (focusBtn) {
    focusBtn.onclick = () => {
      SFX.click();
      closeWarRoomModal();
      if (typeof focusMapOnCountry === 'function') focusMapOnCountry(enemyId, 4.4);
    };
  }

  const peaceBtn = body.querySelector('#wr-open-peace');
  if (peaceBtn) {
    peaceBtn.onclick = () => {
      SFX.click();
      closeWarRoomModal();
      openPeaceNegotiationModal(enemyId);
    };
  }

  const doneBtn = body.querySelector('#wr-done-btn');
  if (doneBtn) {
    doneBtn.onclick = () => {
      SFX.click();
      closeWarRoomModal();
      markMapDirty();
      renderCrisesSlot();
      if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
      if (typeof refreshWarQuickMenu === 'function') refreshWarQuickMenu();
    };
  }
}

// ============================================================
// DOCK DE COMMANDEMENT TACTIQUE SUR LA CARTE (DÉSACTIVÉ)
// ============================================================
function renderTheaterCommandDock() {
  document.body.classList.remove('theater-dock-open');
  const playerWars = (state.started && !state.ended && Array.isArray(state.wars))
    ? state.wars.filter(w => !w.isAIvsAI && state.nations[w.attacker] && state.nations[w.defender])
    : [];
  if (playerWars.length === 0) return;
  const activeWar = playerWars.find(w => w.id === state.selectedWarId) || playerWars[0];
  if (activeWar && state.selectedWarId !== activeWar.id) {
    state.selectedWarId = activeWar.id;
  }
}

