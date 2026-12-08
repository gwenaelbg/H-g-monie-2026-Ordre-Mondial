// ============================================================================
// 11-defcon-strategic.js — Système Nucléaire Réaliste, DEFCON, Course à l'Armement,
// Chaîne Fissile, Triade, Dissuasion, Parapluie Nucléaire & Consortium Industriel
// ============================================================================

const DEFCON_DOCTRINES = {
  no_first_use: {
    id: 'no_first_use',
    label: 'Non-emploi en premier',
    short: 'Non-emploi',
    badge: '🕊️ Retenue',
    desc: 'Apaise la tension (-0,6/m), réduit la pression AIEA et renforce le Rayonnement, mais réduit légèrement l’effet dissuasif (-6 pts).'
  },
  deterrence: {
    id: 'deterrence',
    label: 'Dissuasion classique',
    short: 'Dissuasion',
    badge: '🛡️ Équilibré',
    desc: 'Posture standard de riposte graduée (+5 pts dissuasion). Équilibre optimal entre crédibilité stratégique et stabilité mondiale.'
  },
  launch_on_warning: {
    id: 'launch_on_warning',
    label: 'Alerte immédiate',
    short: 'Alerte max.',
    badge: '☢️ Hair-Trigger',
    desc: 'Défense territoriale (+14 %) et dissuasion maximale (+11 pts), mais alimente la course à l’armement et génère +0,4 Tension/mois.'
  }
};

const NUCLEAR_PROGRAM_STAGES = [
  {
    stage: 0,
    label: 'Conventionnel',
    short: 'Conventionnel',
    costBud: 0,
    risk: 0,
    minEnrich: 0,
    minFissile: 0,
    desc: 'Aucun programme nucléaire militaire.'
  },
  {
    stage: 1,
    label: 'Enrichissement civil',
    short: 'Étape 1/3 · Enrich.',
    costBud: 12,
    risk: 0.20,
    minEnrich: 0,
    minFissile: 0,
    desc: 'Lancement des réacteurs de recherche & premières cascades (débloque Centrifugeuses Niv. 1, +4 Tension, risque détection 20 %).'
  },
  {
    stage: 2,
    label: 'Programme secret',
    short: 'Étape 2/3 · Secret',
    costBud: 16,
    risk: 0.48,
    minEnrich: 40,
    minFissile: 0,
    desc: 'Miniaturisation d’ogives & vecteurs balistiques (requiert enrichissement ≥ 40 %, +7 Tension, risque sanctions 48 %).'
  },
  {
    stage: 3,
    label: 'Arsenal opérationnel',
    short: 'Étape 3/3 · Essai ☢️',
    costBud: 20,
    risk: 0.85,
    minEnrich: 85,
    minFissile: 2,
    desc: 'Essai souterrain & entrée au Club Nucléaire (requiert enrichissement ≥ 85 % et 2 unités fissiles, +11 Tension, 2 ogives + 1 Silo ICBM).'
  }
];

const URANIUM_PRODUCER_YIELD = {
  KZ: 9.0, CA: 7.5, AU: 7.2, NA: 6.4, NE: 5.5, RU: 5.8, UZ: 5.2,
  CN: 4.8, ZA: 4.5, BR: 4.2, US: 4.0, IN: 3.6, UA: 3.8, PK: 2.6,
  IR: 2.8, MN: 3.2, AR: 2.5, FR: 1.8, CZ: 2.0, SE: 2.2, FI: 2.0,
  KP: 2.4, DZ: 2.2, TZ: 2.4, MW: 2.2, MA: 2.0
};

const URANIUM_EXPORTER_IDS = ['KZ', 'CA', 'AU', 'NA', 'NE', 'UZ', 'ZA', 'BR'];

const URANIUM_MINE_LEVELS = [
  { level: 0, label: 'Gisement non exploité', short: 'Aucune mine', yieldMult: 0, depleteRate: 0, costBud: 0, desc: 'Posez une mine pour démarrer l’extraction locale.' },
  { level: 1, label: 'Mine à Ciel Ouvert', short: 'Niv. 1', yieldMult: 1.0, depleteRate: 1.15, costBud: 6, desc: 'Extraction de surface fiable. Usure modérée de la densité du filon.' },
  { level: 2, label: 'Complexe d’Extraction', short: 'Niv. 2', yieldMult: 1.65, depleteRate: 1.95, costBud: 9, desc: 'Galeries mécanisées et lixiviation industrielle. Haut rendement, usure accrue.' },
  { level: 3, label: 'Extraction In-Situ Profonde', short: 'Niv. 3', yieldMult: 2.35, depleteRate: 2.75, costBud: 12, desc: 'Production maximale sur filon profond. Nécessite des forages pour maintenir la densité.' }
];

const URANIUM_TOP_INITIAL_MINERS = new Set(['KZ', 'CA', 'AU', 'NA', 'NE', 'RU', 'UZ', 'CN', 'US', 'ZA', 'IN', 'FR']);

const URANIUM_DEPOSITS_CATALOG = {
  KZ: [
    { key: 'inkai', name: 'Bassin d’Inkai', density: 92, baseYield: 4.6 },
    { key: 'tortkuduk', name: 'Gisement de Tortkuduk', density: 84, baseYield: 3.8 }
  ],
  CA: [
    { key: 'cigar_lake', name: 'Cigar Lake (Athabasca)', density: 95, baseYield: 4.8 },
    { key: 'mcarthur', name: 'McArthur River', density: 86, baseYield: 3.7 }
  ],
  AU: [
    { key: 'olympic_dam', name: 'Olympic Dam', density: 88, baseYield: 4.3 },
    { key: 'four_mile', name: 'Four Mile / Beverley', density: 76, baseYield: 3.4 }
  ],
  NA: [
    { key: 'husab', name: 'Désert de Husab', density: 82, baseYield: 3.9 },
    { key: 'rossing', name: 'Canyon de Rössing', density: 72, baseYield: 3.1 }
  ],
  NE: [
    { key: 'arlit', name: 'Arlit (Somaïr)', density: 81, baseYield: 3.6 },
    { key: 'imouraren', name: 'Bassin d’Imouraren', density: 75, baseYield: 3.2 }
  ],
  RU: [
    { key: 'krasnokamensk', name: 'Krasnokamensk (Transbaïkalie)', density: 78, baseYield: 3.5 },
    { key: 'dalmatovskoye', name: 'Dalmatovskoye (Oural)', density: 68, baseYield: 2.8 }
  ],
  UZ: [
    { key: 'uchkuduk', name: 'Kyzylkoum (Uchkuduk)', density: 80, baseYield: 3.5 },
    { key: 'bukinai', name: 'Navoï / Bukinai', density: 70, baseYield: 2.7 }
  ],
  CN: [
    { key: 'yining', name: 'Bassin d’Yining (Xinjiang)', density: 74, baseYield: 3.1 },
    { key: 'bayan_ula', name: 'Bayan Ula (Mongolie-Int.)', density: 67, baseYield: 2.6 }
  ],
  ZA: [
    { key: 'witwatersrand', name: 'Bassin du Witwatersrand', density: 73, baseYield: 3.0 },
    { key: 'karoo', name: 'Plateau du Karoo', density: 64, baseYield: 2.5 }
  ],
  BR: [
    { key: 'caetite', name: 'Lagoa Real (Caetité)', density: 74, baseYield: 2.9 },
    { key: 'santa_quiteria', name: 'Santa Quitéria', density: 65, baseYield: 2.5 }
  ],
  US: [
    { key: 'wyoming', name: 'Bassin du Wyoming', density: 70, baseYield: 2.8 },
    { key: 'white_mesa', name: 'Plateau du Colorado', density: 62, baseYield: 2.4 }
  ],
  IN: [
    { key: 'tummalapalle', name: 'Tummalapalle (Andhra)', density: 72, baseYield: 2.8 },
    { key: 'jaduguda', name: 'Jaduguda (Jharkhand)', density: 58, baseYield: 2.2 }
  ],
  UA: [{ key: 'novokostiantynivka', name: 'Novokostiantynivka (Kirovohrad)', density: 74, baseYield: 3.2 }],
  PK: [{ key: 'dera_ghazi', name: 'Dera Ghazi Khan', density: 62, baseYield: 2.4 }],
  IR: [{ key: 'saghand', name: 'Gisement de Saghand (Yazd)', density: 64, baseYield: 2.6 }],
  MN: [{ key: 'zuuvch_ovoo', name: 'Zuuvch-Ovoo (Dornogovi)', density: 76, baseYield: 3.1 }],
  AR: [{ key: 'cerro_solo', name: 'Cerro Solo (Patagonie)', density: 64, baseYield: 2.4 }],
  FR: [
    { key: 'limousin', name: 'Massif Central (Limousin)', density: 54, baseYield: 2.1 },
    { key: 'lodeve', name: 'Bassin de Lodève', density: 48, baseYield: 1.8 }
  ],
  CZ: [{ key: 'rozna', name: 'Rožná / Bohême', density: 56, baseYield: 2.1 }],
  SE: [{ key: 'viken', name: 'Schistes de Viken', density: 66, baseYield: 2.4 }],
  FI: [{ key: 'talvivaara', name: 'Complexe de Sotkamo', density: 58, baseYield: 2.1 }],
  KP: [{ key: 'pyongsan', name: 'Gisement de Pyongsan', density: 62, baseYield: 2.3 }],
  DZ: [{ key: 'hoggar', name: 'Massif du Hoggar', density: 66, baseYield: 2.4 }],
  TZ: [{ key: 'mkuju', name: 'Mkuju River (Selous)', density: 70, baseYield: 2.6 }],
  MW: [{ key: 'kayelekera', name: 'Kayelekera (Karonga)', density: 65, baseYield: 2.4 }],
  MA: [{ key: 'khouribga', name: 'Phosphates de Khouribga', density: 62, baseYield: 2.3 }],
  ES: [{ key: 'salamanca', name: 'Retortillo (Salamanque)', density: 58, baseYield: 2.1 }],
  DE: [{ key: 'erzgebirge', name: 'Monts Métallifères (Saxe)', density: 50, baseYield: 1.9 }],
  PT: [{ key: 'nisa', name: 'Filon de Nisa', density: 54, baseYield: 1.9 }],
  TR: [{ key: 'temrezli', name: 'Bassin de Temrezli (Anatolie)', density: 60, baseYield: 2.2 }],
  EG: [{ key: 'eastern_desert', name: 'Désert Oriental', density: 56, baseYield: 2.0 }],
  JO: [{ key: 'central_jordan', name: 'Plateau Central Jordanien', density: 61, baseYield: 2.2 }],
  PE: [{ key: 'macusani', name: 'Plateau de Macusani (Andes)', density: 68, baseYield: 2.5 }],
  CL: [{ key: 'atacama', name: 'Salars d’Atacama', density: 58, baseYield: 2.1 }],
  MX: [{ key: 'chihuahua', name: 'Sierra de Chihuahua', density: 56, baseYield: 2.0 }],
  ID: [{ key: 'kalan', name: 'Bassin de Kalan (Bornéo)', density: 58, baseYield: 2.1 }],
  VN: [{ key: 'nong_son', name: 'Bassin de Nông Sơn', density: 54, baseYield: 2.0 }],
  NG: [{ key: 'sokoto', name: 'Bassin de Sokoto', density: 55, baseYield: 2.0 }],
  CD: [{ key: 'shinkolobwe', name: 'Shinkolobwe (Katanga)', density: 84, baseYield: 3.5 }],
  GA: [{ key: 'mounana', name: 'Bassin d’Oklo / Mounana', density: 70, baseYield: 2.6 }],
  ZM: [{ key: 'mutanga', name: 'Mutanga / Kariba', density: 64, baseYield: 2.4 }],
  BW: [{ key: 'letlhakane', name: 'Letlhakane (Kalahari)', density: 66, baseYield: 2.5 }],
  SO: [{ key: 'mudug', name: 'Bassin du Mudug', density: 56, baseYield: 2.1 }],
  GL: [{ key: 'kvanefjeld', name: 'Kvanefjeld (Kuannersuit)', density: 78, baseYield: 3.0 }],
  SA: [{ key: 'arabian_shield', name: 'Bouclier Arabique', density: 62, baseYield: 2.3 }],
  PL: [{ key: 'sudetes', name: 'Sudètes (Basse-Silésie)', density: 50, baseYield: 1.9 }],
  RO: [{ key: 'crucea', name: 'Carpates Orientales (Crucea)', density: 52, baseYield: 1.9 }],
  IT: [{ key: 'novazza', name: 'Val Seriana (Alpes)', density: 46, baseYield: 1.8 }],
  JP: [{ key: 'ningyo', name: 'Col de Ningyō-tōge', density: 44, baseYield: 1.7 }],
  KR: [{ key: 'okcheon', name: 'Ceinture d’Okcheon', density: 48, baseYield: 1.8 }],
  UK: [{ key: 'cornwall', name: 'Granite de Cornouailles', density: 46, baseYield: 1.8 }]
};

const URANIUM_PROSPECT_SITE_NAMES = [
  'Veine de Pechblende Nord',
  'Bassin Sédimentaire Profond',
  'Massif Granitique Est',
  'Faille Cristalline Sud',
  'Plateau Uranifère Ouest',
  'Gisement Alluvial Central',
  'Socle Métamorphique Profond',
  'Cuvette Hydrothermale'
];

function getUraniumDensityMeta(density) {
  const d = clamp(Number(density) || 0, 0, 100);
  if (d >= 80) return { tier: 'very_high', label: 'Très haute', icon: '💎', color: '#22C55E', mult: 1.55 };
  if (d >= 60) return { tier: 'high', label: 'Haute', icon: '🟢', color: '#38BDF8', mult: 1.20 };
  if (d >= 35) return { tier: 'medium', label: 'Moyenne', icon: '🟡', color: '#FACC15', mult: 0.90 };
  if (d >= 15) return { tier: 'low', label: 'Faible', icon: '🟠', color: '#FB923C', mult: 0.55 };
  return { tier: 'depleted', label: 'Épuisée', icon: '🔴', color: '#F87171', mult: 0.15 };
}

function hashNationCode(str) {
  let h = 2166136261;
  const s = String(str || 'XX');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0);
}

function getNationInitialUraniumDeposits(nationId, isPlayerHome) {
  const nid = nationId || state.playerId || 'FR';
  const catalog = URANIUM_DEPOSITS_CATALOG[nid];
  const allowStarterMine = Boolean(isPlayerHome && URANIUM_TOP_INITIAL_MINERS.has(nid));
  if (catalog && catalog.length > 0) {
    return catalog.map((item, idx) => ({
      id: `${nid}_${item.key}`,
      nationId: nid,
      name: item.name,
      density: item.density,
      baseYield: item.baseYield,
      mineLevel: (allowStarterMine && idx === 0) ? 1 : 0,
      active: Boolean(allowStarterMine && idx === 0),
      drillsUsed: 0,
      lastDelta: 0,
      prospected: false
    }));
  }

  const def = typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP ? COUNTRIES_MAP[nid] : null;
  const h = hashNationCode(nid);
  const tier = def ? def.tier : 'moyenne';
  const hasNaturalDeposit =
    tier === 'superpuissance' || tier === 'grande' || tier === 'regionale'
      ? true
      : (h % 100) < 55;
  if (!hasNaturalDeposit) return [];

  const baseDensity = tier === 'superpuissance' ? 62 : tier === 'grande' ? 54 : tier === 'regionale' ? 48 : 38;
  const density = clamp(baseDensity + (h % 21) - 6, 30, 72);
  const baseYield = Math.round(((tier === 'superpuissance' ? 2.6 : tier === 'grande' ? 2.2 : 1.75) + ((h >>> 4) % 9) * 0.1) * 10) / 10;
  const siteTitle = URANIUM_PROSPECT_SITE_NAMES[h % URANIUM_PROSPECT_SITE_NAMES.length];
  return [{
    id: `${nid}_nat_1`,
    nationId: nid,
    name: `${siteTitle}${def ? ` (${def.name})` : ''}`,
    density,
    baseYield,
    mineLevel: 0,
    active: false,
    drillsUsed: 0,
    lastDelta: 0,
    prospected: false
  }];
}

function getControlledDepositTerritories(playerId) {
  const pid = playerId || state.playerId || 'FR';
  const res = [{ id: pid, role: 'home' }];
  if (!state.nations) return res;
  for (const nid in state.nations) {
    if (nid === pid) continue;
    const n = state.nations[nid];
    if (!n) continue;
    if (n.annexedBy === pid) res.push({ id: nid, role: 'annexed' });
    else if (n.vassalOf === pid && !n.annexedBy) res.push({ id: nid, role: 'vassal' });
  }
  return res;
}

function syncPlayerUraniumDeposits(ds) {
  if (!ds || !ds.materials) return [];
  const pid = state.playerId || 'FR';
  const controlled = getControlledDepositTerritories(pid);
  const roleByNation = {};
  for (let i = 0; i < controlled.length; i++) roleByNation[controlled[i].id] = controlled[i].role;

  const existing = Array.isArray(ds.materials.deposits) ? ds.materials.deposits : [];
  const kept = [];
  const seenIds = new Set();
  const seenNations = new Set();

  for (let i = 0; i < existing.length; i++) {
    const dep = existing[i];
    if (!dep || !dep.nationId || !roleByNation[dep.nationId]) continue;
    seenIds.add(dep.id);
    seenNations.add(dep.nationId);
    kept.push(dep);
  }

  for (let i = 0; i < controlled.length; i++) {
    const t = controlled[i];
    if (seenNations.has(t.id)) continue;
    const initDeps = getNationInitialUraniumDeposits(t.id, t.role === 'home');
    for (let j = 0; j < initDeps.length; j++) {
      if (!seenIds.has(initDeps[j].id)) {
        seenIds.add(initDeps[j].id);
        kept.push(initDeps[j]);
      }
    }
  }

  ds.materials.deposits = kept;
  return kept;
}

function computeDepositMonthlyYield(dep, ignoreActiveFlag) {
  if (!dep) return 0;
  const lv = clamp(Math.round(Number(dep.mineLevel) || 0), 0, 3);
  if (lv < 1) return 0;
  if (!ignoreActiveFlag && !dep.active) return 0;
  const lvlCfg = URANIUM_MINE_LEVELS[lv] || URANIUM_MINE_LEVELS[1];
  const dMeta = getUraniumDensityMeta(dep.density);
  let terrMult = 1.0;
  if (dep.nationId && dep.nationId !== state.playerId && state.nations && state.nations[dep.nationId]) {
    const n = state.nations[dep.nationId];
    if (n.vassalOf === state.playerId && !n.annexedBy) terrMult = 0.75;
  }
  return Math.round(Math.max(0.2, (Number(dep.baseYield) || 1.8) * lvlCfg.yieldMult * dMeta.mult * terrMult) * 10) / 10;
}

function getPlayerDomesticMiningSummary(ds) {
  const sys = ds || ensureDefconSystem();
  const deposits = syncPlayerUraniumDeposits(sys);
  let builtMines = 0;
  let activeMines = 0;
  let unminedCount = 0;
  let totalYield = 0;
  let densitySum = 0;

  for (let i = 0; i < deposits.length; i++) {
    const d = deposits[i];
    densitySum += clamp(Number(d.density) || 0, 0, 100);
    if ((d.mineLevel || 0) >= 1) {
      builtMines++;
      if (d.active) {
        activeMines++;
        totalYield += computeDepositMonthlyYield(d, false);
      }
    } else {
      unminedCount++;
    }
  }

  return {
    deposits,
    totalDeposits: deposits.length,
    builtMines,
    activeMines,
    unminedCount,
    totalYield: Math.round(totalYield * 10) / 10,
    avgDensity: deposits.length > 0 ? Math.round(densitySum / deposits.length) : 0
  };
}

const CENTRIFUGE_LEVELS = [
  { level: 0, label: 'Aucune cascade', maxEnrich: 0, rate: 0, fissilePerTurn: 0, costBud: 0, iaeaDelta: 0, desc: 'Aucune capacité d’enrichissement installée.' },
  { level: 1, label: 'Cascades civiles (20 %)', maxEnrich: 20, rate: 5, fissilePerTurn: 0, costBud: 8, iaeaDelta: 0, desc: 'Enrichissement U-235 civil jusqu’à 20 %. Légal sous contrôle AIEA.' },
  { level: 2, label: 'Cascades avancées (60 %)', maxEnrich: 60, rate: 7, fissilePerTurn: 0.25, costBud: 13, iaeaDelta: 2, desc: 'Uranium hautement enrichi (60 %). Alerte l’AIEA et prépare le seuil militaire.' },
  { level: 3, label: 'IR-9 / Laser militaire (90 %)', maxEnrich: 90, rate: 10, fissilePerTurn: 0.9, costBud: 18, iaeaDelta: 3, desc: 'Qualité militaire U-235 (90 %). Génère rapidement du stock fissile pour les ogives.' }
];

const TRIAD_SPECS = {
  silo: {
    id: 'silo',
    key: 'landSilos',
    max: 5,
    capPerUnit: 3,
    costBud: 10,
    deterrencePts: 4,
    label: 'Silo ICBM (Terre)',
    icon: '🚀',
    desc: '+3 capacité d’ogives, +4 pts dissuasion. Déploiement rapide mais vulnérable à une première frappe.'
  },
  ssbn: {
    id: 'ssbn',
    key: 'ssbnSubs',
    max: 4,
    capPerUnit: 4,
    costBud: 16,
    deterrencePts: 8,
    label: 'SNLE Sous-marin Nucléaire (Mer)',
    icon: '🌊',
    desc: '+4 capacité d’ogives, garantit la Seconde Frappe invulnérable (+14 pts bonus dès le 1er SNLE).'
  },
  bomber: {
    id: 'bomber',
    key: 'airBombers',
    max: 4,
    capPerUnit: 2,
    costBud: 11,
    deterrencePts: 4,
    label: 'Escadrille Stratégique (Air)',
    icon: '✈️',
    desc: '+2 capacité d’ogives, projection souple et renforcement des exercices de dissuasion.'
  },
  hypersonic: {
    id: 'hypersonic',
    key: 'hypersonicGlide',
    max: 1,
    capPerUnit: 0,
    costBud: 20,
    deterrencePts: 10,
    label: 'Planeurs Hypersoniques MIRV',
    icon: '⚡',
    desc: 'Perce les boucliers antimissiles adverses (-25 % interception ennemie) et +10 pts de dissuasion.'
  }
};

const NUCLEAR_POWER_PROFILES = {
  US: { warheads: 12, landSilos: 4, ssbnSubs: 3, airBombers: 3, hypersonicGlide: true, centrifugeLevel: 3, plutoniumPlant: true },
  RU: { warheads: 12, landSilos: 4, ssbnSubs: 3, airBombers: 3, hypersonicGlide: true, centrifugeLevel: 3, plutoniumPlant: true },
  CN: { warheads: 8, landSilos: 3, ssbnSubs: 2, airBombers: 2, hypersonicGlide: true, centrifugeLevel: 3, plutoniumPlant: true },
  FR: { warheads: 6, landSilos: 0, ssbnSubs: 2, airBombers: 2, hypersonicGlide: false, centrifugeLevel: 3, plutoniumPlant: true },
  UK: { warheads: 5, landSilos: 0, ssbnSubs: 2, airBombers: 0, hypersonicGlide: false, centrifugeLevel: 3, plutoniumPlant: true },
  IN: { warheads: 5, landSilos: 2, ssbnSubs: 1, airBombers: 1, hypersonicGlide: false, centrifugeLevel: 3, plutoniumPlant: true },
  PK: { warheads: 4, landSilos: 2, ssbnSubs: 0, airBombers: 1, hypersonicGlide: false, centrifugeLevel: 3, plutoniumPlant: false },
  IL: { warheads: 4, landSilos: 1, ssbnSubs: 1, airBombers: 1, hypersonicGlide: false, centrifugeLevel: 3, plutoniumPlant: true },
  KP: { warheads: 3, landSilos: 2, ssbnSubs: 0, airBombers: 0, hypersonicGlide: false, centrifugeLevel: 2, plutoniumPlant: false }
};

const NUCLEAR_PROLIFERATION_CANDIDATES = ['IR', 'JP', 'KR', 'SA', 'TR', 'DE', 'BR', 'AU', 'EG', 'PL', 'TW', 'UA'];

const NUCLEAR_CONTRACTOR_ROLES = {
  energy: {
    role: 'Cycle du combustible & Enrichissement',
    badge: '⚛️ +30 % enrichissement · -15 % coût fissile',
    enrichMult: 0.30,
    fissileDiscount: 0.15,
    triadDiscount: 0,
    shieldBonus: 0,
    antiSabotage: 0.05,
    buildSpeedup: 0
  },
  defense: {
    role: 'Ogives, Silos ICBM & Sous-marins SNLE',
    badge: '🚀 -18 % coût triade/ogives · -1 tour assemblage',
    enrichMult: 0,
    fissileDiscount: 0,
    triadDiscount: 0.18,
    shieldBonus: 4,
    antiSabotage: 0.05,
    buildSpeedup: 1
  },
  tech: {
    role: 'Guidage balistique, Radar & Cyberdéfense',
    badge: '🛡️ +8 % bouclier · +25 % anti-sabotage · +15 % enrich.',
    enrichMult: 0.15,
    fissileDiscount: 0.05,
    triadDiscount: 0.05,
    shieldBonus: 8,
    antiSabotage: 0.25,
    buildSpeedup: 0
  },
  industry: {
    role: 'Centrifugeuses lourdes & Usines en série',
    badge: '🏭 -14 % coûts globaux · +15 % prod. fissile',
    enrichMult: 0.15,
    fissileDiscount: 0.14,
    triadDiscount: 0.12,
    shieldBonus: 0,
    antiSabotage: 0.05,
    buildSpeedup: 0
  }
};

function getInitialWarheadCount(nationId, programStage) {
  if (state.campaignRules && state.campaignRules.noNukes) return 0;
  if (NUCLEAR_POWER_PROFILES[nationId]) return NUCLEAR_POWER_PROFILES[nationId].warheads;
  const base = (typeof NUCLEAR_DETERRENCE_BASE !== 'undefined' && NUCLEAR_DETERRENCE_BASE[nationId]) ? NUCLEAR_DETERRENCE_BASE[nationId] : 0;
  if (base >= 115) return 12;
  if (base >= 95) return 8;
  if (base >= 60) return 5;
  if (base > 0) return 4;
  if (programStage >= 3) return 2;
  return 0;
}

function getDomesticUraniumYield(nationId) {
  const pid = nationId || state.playerId || 'FR';
  if (URANIUM_PRODUCER_YIELD[pid] !== undefined) return URANIUM_PRODUCER_YIELD[pid];
  const def = COUNTRIES_MAP && COUNTRIES_MAP[pid];
  if (!def) return 0.8;
  if (def.tier === 'superpuissance') return 3.2;
  if (def.tier === 'grande') return 1.8;
  if (def.tier === 'regionale') return 1.4;
  return 0.7;
}

function createInitialAiArsenals(playerId) {
  const map = {};
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return map;
  for (const nid in NUCLEAR_POWER_PROFILES) {
    if (nid === playerId) continue;
    const p = NUCLEAR_POWER_PROFILES[nid];
    const triadLegs = (p.landSilos > 0 ? 1 : 0) + (p.ssbnSubs > 0 ? 1 : 0) + (p.airBombers > 0 ? 1 : 0);
    map[nid] = {
      warheads: p.warheads,
      stage: 3,
      triadTier: Math.max(1, triadLegs),
      hypersonic: Boolean(p.hypersonicGlide),
      posture: nid === 'KP' ? 'aggressive' : (nid === 'US' || nid === 'RU' || nid === 'CN') ? 'deterrence' : 'defensive',
      proliferator: false,
      progress: 100,
      freezeTurns: 0,
      lastBuildTurn: 0
    };
  }
  return map;
}

function createDefaultDefconSystem(playerId, initialTension) {
  const pid = playerId || state.playerId || 'FR';
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  const t0 = typeof initialTension === 'number'
    ? clamp(Math.round(initialTension), 0, noNukes ? 76 : 100)
    : clamp(Math.round(state.defconTension || 14), 0, noNukes ? 76 : 100);
  const prof = !noNukes ? NUCLEAR_POWER_PROFILES[pid] : null;
  const warheads = prof ? prof.warheads : 0;
  const domYield = getDomesticUraniumYield(pid);
  const initDeposits = getNationInitialUraniumDeposits(pid, true);
  const starterYield = initDeposits.reduce((sum, d) => sum + computeDepositMonthlyYield(d, false), 0);
  const defaultSource = starterYield >= 1.5 ? 'domestic' : 'trade';

  return {
    doctrine: 'deterrence',
    programStage: prof ? 3 : 0,
    programDetected: false,
    warheads,
    warheadQueue: [],
    readiness: t0 >= 85 ? 'hair_trigger' : t0 >= 45 ? 'elevated' : 'normal',
    crisisCountdown: t0 >= 85 && !noNukes ? 3 : 0,
    falloutZones: [],
    nuclearStrikesCount: 0,
    nuclearWinterTurns: 0,
    treatyActiveTurns: 0,
    deterrenceDrillTurns: 0,
    hotlineCooldown: 0,
    treatyCooldown: 0,
    drillCooldown: 0,
    programCooldown: 0,
    sabotageCooldown: 0,
    intimidateCooldown: 0,
    inspectionCooldown: 0,
    tensionFrac: 0,
    history: [t0],
    materials: {
      uranium: prof ? 48 : Math.round(clamp(domYield * 6, 8, 36)),
      enrichedPct: prof ? 90 : 0,
      fissileStock: prof ? 4 : 0,
      fissileFrac: 0,
      sourceMode: defaultSource,
      centrifugeLevel: prof ? prof.centrifugeLevel : 0,
      plutoniumPlant: prof ? Boolean(prof.plutoniumPlant) : false,
      deposits: initDeposits,
      prospectCooldown: 0
    },
    triad: {
      landSilos: prof ? prof.landSilos : 0,
      ssbnSubs: prof ? prof.ssbnSubs : 0,
      airBombers: prof ? prof.airBombers : 0,
      hypersonicGlide: prof ? Boolean(prof.hypersonicGlide) : false
    },
    armsRace: {
      intensity: t0 >= 45 ? 32 : 16,
      iaeaPressure: 0,
      aiArsenals: createInitialAiArsenals(pid),
      rivalTargetId: null,
      lastEventTurn: 0
    },
    umbrella: {
      active: false
    },
    contractors: {
      activeIds: []
    },
    espionage: {
      intelPoints: 26,
      heat: 0,
      cells: {},
      stolenPatents: [],
      opsLog: [],
      selectedTargetId: null,
      opCooldown: 0
    },
    _uiTab: 'overview'
  };
}

function hydrateDefconSystem(raw, playerId) {
  const pid = playerId || state.playerId || 'FR';
  const base = createDefaultDefconSystem(pid, state.defconTension);
  if (!raw || typeof raw !== 'object') return base;
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  const doctrine = DEFCON_DOCTRINES[raw.doctrine] ? raw.doctrine : base.doctrine;
  const isNative = Boolean(NUCLEAR_POWER_PROFILES[pid]);
  const rawStage = clamp(Math.round(Number(raw.programStage) || 0), 0, 3);
  const programStage = noNukes ? 0 : (isNative ? 3 : rawStage);
  const defaultWh = getInitialWarheadCount(pid, programStage);
  const warheads = noNukes
    ? 0
    : (typeof raw.warheads === 'number' && Number.isFinite(raw.warheads) ? Math.max(0, Math.round(raw.warheads)) : defaultWh);

  const falloutZones = Array.isArray(raw.falloutZones)
    ? raw.falloutZones
      .filter(z => z && typeof z.nationId === 'string' && Number(z.turnsLeft) > 0)
      .map(z => ({
        nationId: z.nationId,
        turnsLeft: clamp(Math.round(Number(z.turnsLeft) || 1), 1, 24),
        severity: clamp(Number(z.severity) || 1, 0.4, 2)
      }))
    : [];
  const history = Array.isArray(raw.history) && raw.history.length > 0
    ? raw.history.slice(-24).map(v => clamp(Math.round(Number(v) || 0), 0, 100))
    : [clamp(Math.round(state.defconTension || 14), 0, 100)];

  const rawMat = raw.materials && typeof raw.materials === 'object' ? raw.materials : null;
  const hydratedDeposits = rawMat && Array.isArray(rawMat.deposits)
    ? rawMat.deposits
      .filter(d => d && typeof d.id === 'string' && typeof d.nationId === 'string')
      .map(d => ({
        id: d.id,
        nationId: d.nationId,
        name: typeof d.name === 'string' && d.name.trim() ? d.name.slice(0, 64) : 'Gisement d’Uranium',
        density: Math.round(clamp(Number(d.density) || 0, 5, 100) * 10) / 10,
        baseYield: Math.round(clamp(Number(d.baseYield) || 2.0, 0.8, 8.0) * 10) / 10,
        mineLevel: clamp(Math.round(Number(d.mineLevel) || 0), 0, 3),
        active: Boolean(d.active && (Number(d.mineLevel) || 0) >= 1),
        drillsUsed: clamp(Math.round(Number(d.drillsUsed) || 0), 0, 4),
        lastDelta: Math.round(clamp(Number(d.lastDelta) || 0, -40, 40) * 10) / 10,
        prospected: Boolean(d.prospected)
      }))
    : base.materials.deposits;
  const materials = {
    uranium: rawMat && Number.isFinite(Number(rawMat.uranium)) ? clamp(Number(rawMat.uranium), 0, 100) : base.materials.uranium,
    enrichedPct: rawMat && Number.isFinite(Number(rawMat.enrichedPct))
      ? clamp(Number(rawMat.enrichedPct), 0, 90)
      : (programStage >= 3 ? 90 : programStage === 2 ? 55 : programStage === 1 ? 20 : base.materials.enrichedPct),
    fissileStock: rawMat && Number.isFinite(Number(rawMat.fissileStock)) ? clamp(Number(rawMat.fissileStock), 0, 30) : base.materials.fissileStock,
    fissileFrac: rawMat && Number.isFinite(Number(rawMat.fissileFrac)) ? clamp(Number(rawMat.fissileFrac), 0, 1) : 0,
    sourceMode: rawMat && (rawMat.sourceMode === 'domestic' || rawMat.sourceMode === 'trade' || rawMat.sourceMode === 'black_market')
      ? rawMat.sourceMode
      : base.materials.sourceMode,
    centrifugeLevel: rawMat && Number.isFinite(Number(rawMat.centrifugeLevel))
      ? clamp(Math.round(Number(rawMat.centrifugeLevel)), 0, 3)
      : (programStage >= 3 ? 3 : programStage === 2 ? 2 : programStage === 1 ? 1 : base.materials.centrifugeLevel),
    plutoniumPlant: rawMat ? Boolean(rawMat.plutoniumPlant) : base.materials.plutoniumPlant,
    deposits: hydratedDeposits,
    prospectCooldown: rawMat && Number.isFinite(Number(rawMat.prospectCooldown)) ? clamp(Math.round(Number(rawMat.prospectCooldown)), 0, 12) : 0
  };

  const rawTriad = raw.triad && typeof raw.triad === 'object' ? raw.triad : null;
  const triad = {
    landSilos: rawTriad && Number.isFinite(Number(rawTriad.landSilos))
      ? clamp(Math.round(Number(rawTriad.landSilos)), 0, 5)
      : (programStage >= 3 && !isNative ? Math.max(1, base.triad.landSilos) : base.triad.landSilos),
    ssbnSubs: rawTriad && Number.isFinite(Number(rawTriad.ssbnSubs))
      ? clamp(Math.round(Number(rawTriad.ssbnSubs)), 0, 4)
      : base.triad.ssbnSubs,
    airBombers: rawTriad && Number.isFinite(Number(rawTriad.airBombers))
      ? clamp(Math.round(Number(rawTriad.airBombers)), 0, 4)
      : base.triad.airBombers,
    hypersonicGlide: rawTriad ? Boolean(rawTriad.hypersonicGlide) : base.triad.hypersonicGlide
  };

  const rawRace = raw.armsRace && typeof raw.armsRace === 'object' ? raw.armsRace : null;
  const aiArsenals = createInitialAiArsenals(pid);
  if (rawRace && rawRace.aiArsenals && typeof rawRace.aiArsenals === 'object') {
    for (const k in rawRace.aiArsenals) {
      if (k === pid) continue;
      const entry = rawRace.aiArsenals[k];
      if (!entry || typeof entry !== 'object') continue;
      aiArsenals[k] = {
        warheads: Math.max(0, Math.round(Number(entry.warheads) || 0)),
        stage: clamp(Math.round(Number(entry.stage) || 0), 0, 3),
        triadTier: clamp(Math.round(Number(entry.triadTier) || 1), 1, 3),
        hypersonic: Boolean(entry.hypersonic),
        posture: typeof entry.posture === 'string' ? entry.posture : 'deterrence',
        proliferator: Boolean(entry.proliferator),
        progress: clamp(Math.round(Number(entry.progress) || 0), 0, 100),
        freezeTurns: Math.max(0, Math.round(Number(entry.freezeTurns) || 0)),
        lastBuildTurn: Math.max(0, Math.round(Number(entry.lastBuildTurn) || 0))
      };
    }
  }

  const armsRace = {
    intensity: rawRace && Number.isFinite(Number(rawRace.intensity)) ? clamp(Math.round(Number(rawRace.intensity)), 0, 100) : base.armsRace.intensity,
    iaeaPressure: rawRace && Number.isFinite(Number(rawRace.iaeaPressure)) ? clamp(Math.round(Number(rawRace.iaeaPressure)), 0, 100) : 0,
    aiArsenals,
    rivalTargetId: rawRace && typeof rawRace.rivalTargetId === 'string' && rawRace.rivalTargetId !== pid ? rawRace.rivalTargetId : null,
    lastEventTurn: rawRace ? Math.max(0, Math.round(Number(rawRace.lastEventTurn) || 0)) : 0
  };

  const rawUmbrella = raw.umbrella && typeof raw.umbrella === 'object' ? raw.umbrella : null;
  const rawContractors = raw.contractors && typeof raw.contractors === 'object' ? raw.contractors : null;
  const activeIds = rawContractors && Array.isArray(rawContractors.activeIds)
    ? rawContractors.activeIds.filter(id => typeof id === 'string').slice(0, 3)
    : [];

  const warheadQueue = Array.isArray(raw.warheadQueue)
    ? raw.warheadQueue
      .filter(q => q && Number(q.turnsLeft) > 0)
      .map(q => ({ turnsLeft: clamp(Math.round(Number(q.turnsLeft) || 1), 1, 6) }))
      .slice(0, 6)
    : [];

  const rawEsp = raw.espionage && typeof raw.espionage === 'object' ? raw.espionage : null;
  const espCells = {};
  if (rawEsp && rawEsp.cells && typeof rawEsp.cells === 'object') {
    for (const k in rawEsp.cells) {
      if (k === pid) continue;
      const cell = rawEsp.cells[k];
      if (!cell || typeof cell !== 'object') continue;
      espCells[k] = {
        level: clamp(Math.round(Number(cell.level) || 1), 1, 3),
        cover: clamp(Math.round(Number(cell.cover) || 75), 10, 100),
        plantedTurn: Math.max(0, Math.round(Number(cell.plantedTurn) || 0))
      };
    }
  }
  const stolenPatents = rawEsp && Array.isArray(rawEsp.stolenPatents)
    ? rawEsp.stolenPatents.filter(p => p && typeof p.name === 'string').slice(0, 24)
    : [];
  const opsLog = rawEsp && Array.isArray(rawEsp.opsLog)
    ? rawEsp.opsLog.filter(o => o && typeof o.summary === 'string').slice(0, 14)
    : [];
  const espionage = {
    intelPoints: rawEsp && Number.isFinite(Number(rawEsp.intelPoints)) ? clamp(Math.round(Number(rawEsp.intelPoints)), 0, 100) : 26,
    heat: rawEsp && Number.isFinite(Number(rawEsp.heat)) ? clamp(Math.round(Number(rawEsp.heat)), 0, 100) : 0,
    cells: espCells,
    stolenPatents,
    opsLog,
    selectedTargetId: rawEsp && typeof rawEsp.selectedTargetId === 'string' && rawEsp.selectedTargetId !== pid ? rawEsp.selectedTargetId : null,
    opCooldown: rawEsp ? Math.max(0, Math.round(Number(rawEsp.opCooldown) || 0)) : 0
  };

  return {
    doctrine,
    programStage,
    programDetected: Boolean(raw.programDetected),
    warheads,
    warheadQueue,
    readiness: (raw.readiness === 'normal' || raw.readiness === 'elevated' || raw.readiness === 'hair_trigger')
      ? raw.readiness
      : (state.defcon <= 1 ? 'hair_trigger' : state.defcon <= 3 ? 'elevated' : 'normal'),
    crisisCountdown: noNukes ? 0 : clamp(Math.round(Number(raw.crisisCountdown) || 0), 0, 4),
    falloutZones,
    nuclearStrikesCount: Math.max(0, Math.round(Number(raw.nuclearStrikesCount) || (state.nukeUsed ? 1 : 0))),
    nuclearWinterTurns: Math.max(0, Math.round(Number(raw.nuclearWinterTurns) || 0)),
    treatyActiveTurns: Math.max(0, Math.round(Number(raw.treatyActiveTurns) || 0)),
    deterrenceDrillTurns: Math.max(0, Math.round(Number(raw.deterrenceDrillTurns) || 0)),
    hotlineCooldown: Math.max(0, Math.round(Number(raw.hotlineCooldown) || 0)),
    treatyCooldown: Math.max(0, Math.round(Number(raw.treatyCooldown) || 0)),
    drillCooldown: Math.max(0, Math.round(Number(raw.drillCooldown) || 0)),
    programCooldown: Math.max(0, Math.round(Number(raw.programCooldown) || 0)),
    sabotageCooldown: Math.max(0, Math.round(Number(raw.sabotageCooldown) || 0)),
    intimidateCooldown: Math.max(0, Math.round(Number(raw.intimidateCooldown) || 0)),
    inspectionCooldown: Math.max(0, Math.round(Number(raw.inspectionCooldown) || 0)),
    tensionFrac: typeof raw.tensionFrac === 'number' && Number.isFinite(raw.tensionFrac) ? raw.tensionFrac : 0,
    history,
    materials,
    triad,
    armsRace,
    umbrella: { active: Boolean(rawUmbrella && rawUmbrella.active) && !noNukes },
    contractors: { activeIds },
    espionage,
    _uiTab: (raw._uiTab === 'materials' || raw._uiTab === 'arms_race' || raw._uiTab === 'contractors' || raw._uiTab === 'espionage') ? raw._uiTab : 'overview'
  };
}

function ensureDefconSystem() {
  if (!state.defconSystem || typeof state.defconSystem !== 'object') {
    state.defconSystem = createDefaultDefconSystem(state.playerId, state.defconTension);
  }
  const ds = state.defconSystem;
  if (!Array.isArray(ds.falloutZones)) ds.falloutZones = [];
  if (!Array.isArray(ds.history) || ds.history.length === 0) ds.history = [Math.round(state.defconTension || 14)];
  if (!Array.isArray(ds.warheadQueue)) ds.warheadQueue = [];
  if (!DEFCON_DOCTRINES[ds.doctrine]) ds.doctrine = 'deterrence';
  if (!ds.materials || !ds.triad || !ds.armsRace || !ds.umbrella || !ds.contractors || !ds.espionage) {
    state.defconSystem = hydrateDefconSystem(ds, state.playerId);
    return state.defconSystem;
  }
  if (state.defcon <= 1 || (ds.doctrine === 'launch_on_warning' && state.defcon <= 2)) {
    ds.readiness = 'hair_trigger';
  } else if (state.defcon <= 3 || ds.doctrine === 'launch_on_warning') {
    ds.readiness = 'elevated';
  } else {
    ds.readiness = 'normal';
  }
  return ds;
}

// ============================================================================
// Consortium Industriel (Lien direct avec state.corporate.companies)
// ============================================================================

function getEligibleNuclearCompanies() {
  const companies = state.corporate && Array.isArray(state.corporate.companies) ? state.corporate.companies : [];
  return companies.filter(c => c && NUCLEAR_CONTRACTOR_ROLES[c.sectorKey]);
}

function computeNuclearContractorBonuses() {
  const ds = ensureDefconSystem();
  const eligible = getEligibleNuclearCompanies();
  const activeSet = new Set(ds.contractors.activeIds || []);
  const activeCompanies = eligible.filter(c => activeSet.has(c.id) && !c.crashed);
  // Nettoie les IDs obsolètes ou en faillite
  if (activeCompanies.length !== ds.contractors.activeIds.length) {
    ds.contractors.activeIds = activeCompanies.map(c => c.id);
  }

  let enrichMult = 1.0;
  let fissileDiscount = 0;
  let triadDiscount = 0;
  let shieldBonus = 0;
  let antiSabotage = 0;
  let buildSpeedup = 0;
  let privateCount = 0;

  for (let i = 0; i < activeCompanies.length; i++) {
    const c = activeCompanies[i];
    const role = NUCLEAR_CONTRACTOR_ROLES[c.sectorKey];
    if (!role) continue;
    const sizeScale = 0.8 + clamp((c.size || 50) / 100, 0.3, 1.1) * 0.4;
    enrichMult += role.enrichMult * sizeScale;
    fissileDiscount += role.fissileDiscount;
    triadDiscount += role.triadDiscount;
    shieldBonus += role.shieldBonus;
    antiSabotage += role.antiSabotage;
    buildSpeedup = Math.max(buildSpeedup, role.buildSpeedup);
    if (!c.stateOwned) privateCount++;
  }

  return {
    activeCompanies,
    count: activeCompanies.length,
    privateCount,
    enrichMult: Math.min(2.0, Math.round(enrichMult * 100) / 100),
    fissileDiscount: Math.min(0.40, fissileDiscount),
    triadDiscount: Math.min(0.38, triadDiscount),
    shieldBonus: Math.min(18, shieldBonus),
    antiSabotage: Math.min(0.55, antiSabotage),
    buildSpeedup: Math.min(1, buildSpeedup)
  };
}

function getDiscountedNuclearCost(baseCost, kind) {
  const cb = computeNuclearContractorBonuses();
  const disc = kind === 'fissile' ? cb.fissileDiscount : cb.triadDiscount;
  return Math.max(2, Math.round(baseCost * (1 - disc)));
}

function toggleNuclearContractor(companyId) {
  const ds = ensureDefconSystem();
  const eligible = getEligibleNuclearCompanies();
  const comp = eligible.find(c => c.id === companyId);
  if (!comp) return;
  if (comp.crashed) {
    showToast('Entreprise en crise', `${comp.name} est actuellement en restructuration et ne peut pas rejoindre le consortium.`, 'warn', '🏢');
    return;
  }
  const idx = ds.contractors.activeIds.indexOf(companyId);
  SFX.click();
  if (idx >= 0) {
    ds.contractors.activeIds.splice(idx, 1);
    setTicker(`CONSORTIUM NUCLÉAIRE : ${comp.name} se retire du programme stratégique.`);
    addChronicle(`🏢 Consortium nucléaire : contrat révoqué avec ${comp.name}.`, 'policy');
  } else {
    if (ds.contractors.activeIds.length >= 3) {
      showToast('Consortium complet (3/3)', 'Retirez un champion avant d’intégrer une nouvelle entreprise au consortium nucléaire.', 'info', '🏢');
      return;
    }
    ds.contractors.activeIds.push(companyId);
    if (!comp.stateOwned && state.corporate) {
      state.corporate.lobbyingPower = clamp((state.corporate.lobbyingPower || 30) + 4, 0, 100);
    }
    setTicker(`CONSORTIUM NUCLÉAIRE : ${comp.name} décroche un contrat souverain (${NUCLEAR_CONTRACTOR_ROLES[comp.sectorKey].role}).`);
    addChronicle(`🏢 Consortium nucléaire : ${comp.name} rejoint le complexe militaro-nucléaire national.`, 'policy');
  }
  updateAllHUD();
  renderDefconHubModal();
}

// ============================================================================
// Dissuasion Nucléaire, Parapluie & Capacités
// ============================================================================

function getPlayerTriadCapacity(dsOverride) {
  const ds = dsOverride || ensureDefconSystem();
  const t = ds.triad || {};
  return (t.landSilos || 0) * TRIAD_SPECS.silo.capPerUnit
    + (t.ssbnSubs || 0) * TRIAD_SPECS.ssbn.capPerUnit
    + (t.airBombers || 0) * TRIAD_SPECS.bomber.capPerUnit;
}

function getNuclearUmbrellaProtectedIds() {
  const ds = ensureDefconSystem();
  if (!ds.umbrella || !ds.umbrella.active) return [];
  const pBloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
  const ids = [];
  for (const nid in state.nations) {
    if (nid === state.playerId) continue;
    const n = state.nations[nid];
    if (!n || isNationConquered(n)) continue;
    const inBloc = Boolean(pBloc && Array.isArray(pBloc.members) && pBloc.members.includes(nid));
    if (n.defensePactWithPlayer || n.vassalOf === state.playerId || inBloc) {
      ids.push(nid);
    }
  }
  return ids;
}

function isNationUnderPlayerUmbrella(nationId) {
  if (!nationId || nationId === state.playerId) return false;
  const ds = state.defconSystem;
  if (!ds || !ds.umbrella || !ds.umbrella.active) return false;
  if (!getPlayerNuclearStatus().hasDeterrence) return false;
  const n = state.nations && state.nations[nationId];
  if (!n || isNationConquered(n)) return false;
  if (n.defensePactWithPlayer || n.vassalOf === state.playerId) return true;
  const pBloc = typeof getNationBloc === 'function' ? getNationBloc(state.playerId) : null;
  return Boolean(pBloc && Array.isArray(pBloc.members) && pBloc.members.includes(nationId));
}

function computePlayerDeterrenceProfile() {
  const ds = ensureDefconSystem();
  const pNuke = getPlayerNuclearStatus();
  const capacity = getPlayerTriadCapacity(ds);
  const t = ds.triad || {};
  const secondStrikeReady = Boolean(pNuke.hasDeterrence && (t.ssbnSubs || 0) >= 1 && pNuke.warheads >= 1);
  const triadLegs = (t.landSilos > 0 ? 1 : 0) + (t.ssbnSubs > 0 ? 1 : 0) + (t.airBombers > 0 ? 1 : 0);

  if (!pNuke.hasDeterrence || pNuke.noNukes) {
    return {
      score: 0,
      tierLabel: pNuke.noNukes ? 'Dénucléarisé' : 'Aucune dissuasion',
      tone: 'muted',
      warheadPts: 0,
      triadPts: 0,
      doctrinePts: 0,
      techPts: 0,
      capacity,
      secondStrikeReady: false,
      triadLegs,
      umbrellaActive: false,
      umbrellaProtectedCount: 0
    };
  }

  const effectiveWh = Math.min(pNuke.warheads, Math.max(2, capacity));
  const warheadPts = Math.min(34, Math.round(effectiveWh * 2.8 + Math.min(6, Math.max(0, pNuke.warheads - effectiveWh)) * 0.8));
  let triadPts = (t.landSilos || 0) * TRIAD_SPECS.silo.deterrencePts
    + (t.ssbnSubs || 0) * TRIAD_SPECS.ssbn.deterrencePts
    + (t.airBombers || 0) * TRIAD_SPECS.bomber.deterrencePts;
  if (secondStrikeReady) triadPts += 14;
  if (triadLegs === 3) triadPts += 6;
  if (t.hypersonicGlide) triadPts += TRIAD_SPECS.hypersonic.deterrencePts;
  triadPts = Math.min(42, triadPts);

  let doctrinePts = ds.doctrine === 'launch_on_warning' ? 11 : ds.doctrine === 'deterrence' ? 5 : -6;
  if (ds.deterrenceDrillTurns > 0) doctrinePts += 8;

  const shieldPct = computePlayerInterceptionChance();
  const techPts = Math.min(14, Math.round(shieldPct * 0.16));

  const score = clamp(Math.round(warheadPts + triadPts + doctrinePts + techPts), 0, 100);
  const tierLabel = score >= 82 ? 'Superpuissance Stratégique'
    : score >= 62 ? 'Dissuasion Crédible (2de Frappe)'
    : score >= 40 ? 'Dissuasion Régionale'
    : 'Capacité Minimale';
  const tone = score >= 70 ? 'good' : score >= 40 ? 'warn' : 'crit';
  const umbrellaProtected = ds.umbrella && ds.umbrella.active ? getNuclearUmbrellaProtectedIds() : [];

  return {
    score,
    tierLabel,
    tone,
    warheadPts,
    triadPts,
    doctrinePts,
    techPts,
    capacity,
    secondStrikeReady,
    triadLegs,
    umbrellaActive: Boolean(ds.umbrella && ds.umbrella.active),
    umbrellaProtectedCount: umbrellaProtected.length
  };
}

function getPlayerNuclearStatus() {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  const pid = state.playerId;
  const isNativePower = Boolean(pid && typeof NUCLEAR_DETERRENCE_BASE !== 'undefined' && NUCLEAR_DETERRENCE_BASE[pid]);
  const hasDeterrence = !noNukes && (isNativePower || ds.programStage >= 3);
  if (hasDeterrence && ds.warheads <= 0 && !state.nukeUsed && ds.warheadQueue.length === 0) {
    ds.warheads = getInitialWarheadCount(pid, ds.programStage);
  }
  const stageMeta = NUCLEAR_PROGRAM_STAGES[ds.programStage] || NUCLEAR_PROGRAM_STAGES[0];
  let shortLabel = 'Conventionnel';
  let badgeTone = '';
  if (noNukes) {
    shortLabel = 'Dénucléarisé 🕊️';
    badgeTone = 'good';
  } else if (hasDeterrence) {
    shortLabel = ds.warheads > 0 ? `Actif (${ds.warheads} og.) ☢️` : 'Arsenal épuisé';
    badgeTone = ds.warheads > 0 ? 'warn' : 'bad';
  } else if (ds.programStage > 0) {
    shortLabel = `Prog. ${ds.programStage}/3 (${Math.round(ds.materials.enrichedPct)}%)`;
    badgeTone = 'warn';
  }
  return {
    noNukes,
    isNativePower,
    hasDeterrence,
    stage: isNativePower ? 3 : ds.programStage,
    stageLabel: isNativePower ? 'Puissance nucléaire établie' : stageMeta.label,
    warheads: noNukes ? 0 : (hasDeterrence ? ds.warheads : 0),
    readiness: ds.readiness,
    doctrine: ds.doctrine,
    shortLabel,
    badgeTone
  };
}

function canPlayerLaunchNuclearStrike() {
  const st = getPlayerNuclearStatus();
  return !st.noNukes && st.hasDeterrence && st.warheads > 0;
}

function computePlayerInterceptionChance() {
  const doneProj = state.completedProjects || [];
  const doneRnd = (state.research && state.research.completed) || [];
  const cb = computeNuclearContractorBonuses();
  if (!doneProj.includes('shield') && cb.shieldBonus <= 0) return 0;
  let pct = doneProj.includes('shield') ? 45 : 10;
  if (doneRnd.includes('hypersonic') || doneRnd.includes('mil_hyper')) pct += 15;
  if (doneRnd.includes('space_cmd') || doneRnd.includes('mil_cyber') || doneProj.includes('orbital_solar')) pct += 15;
  pct += cb.shieldBonus;
  return clamp(pct, 0, 84);
}

function isNationInFallout(nationId) {
  const ds = state.defconSystem;
  if (!ds || !Array.isArray(ds.falloutZones) || ds.falloutZones.length === 0) return null;
  for (let i = 0; i < ds.falloutZones.length; i++) {
    if (ds.falloutZones[i].nationId === nationId && ds.falloutZones[i].turnsLeft > 0) {
      return ds.falloutZones[i];
    }
  }
  return null;
}

function addFalloutZone(nationId, turns = 12, severity = 1.0) {
  if (!nationId) return;
  const ds = ensureDefconSystem();
  const existing = ds.falloutZones.find(z => z.nationId === nationId);
  if (existing) {
    existing.turnsLeft = Math.max(existing.turnsLeft, turns);
    existing.severity = clamp(existing.severity + 0.35, 0.6, 2.0);
  } else {
    ds.falloutZones.push({ nationId, turnsLeft: turns, severity });
  }
  const n = state.nations && state.nations[nationId];
  if (n && nationId !== state.playerId) {
    n.economy = clamp((n.economy || 40) - 22, 8, 98);
    n.army = clamp((n.army || 40) - 18, 10, 98);
  }
}

function getNuclearClubSnapshot() {
  const ds = ensureDefconSystem();
  const idSet = new Set(Object.keys(NUCLEAR_DETERRENCE_BASE || {}));
  if (state.playerId && (ds.programStage >= 1 || NUCLEAR_DETERRENCE_BASE[state.playerId])) {
    idSet.add(state.playerId);
  }
  const aiMap = (ds.armsRace && ds.armsRace.aiArsenals) || {};
  for (const aid in aiMap) {
    if (aiMap[aid] && (aiMap[aid].stage >= 1 || aiMap[aid].warheads > 0)) {
      idSet.add(aid);
    }
  }

  const rows = [];
  const pDet = computePlayerDeterrenceProfile();
  idSet.forEach(id => {
    const n = state.nations && state.nations[id];
    const def = COUNTRIES_MAP && COUNTRIES_MAP[id];
    if (!n || !def || isNationConquered(n)) return;
    const isPlayer = id === state.playerId;
    const ai = !isPlayer ? aiMap[id] : null;
    const stage = isPlayer ? getPlayerNuclearStatus().stage : (ai ? ai.stage : (NUCLEAR_DETERRENCE_BASE[id] ? 3 : 0));
    const warheads = isPlayer ? getPlayerNuclearStatus().warheads : (ai ? ai.warheads : getInitialWarheadCount(id, stage));
    const triadTier = isPlayer ? Math.max(1, pDet.triadLegs) : (ai ? ai.triadTier : 2);
    const hypersonic = isPlayer ? Boolean(ds.triad.hypersonicGlide) : Boolean(ai && ai.hypersonic);

    const relatedWars = (state.wars || []).filter(w => w.attacker === id || w.defender === id);
    const defendingWorst = relatedWars.reduce((mx, w) => {
      const p = Number(w.progress) || 0;
      if (w.defender === id) return Math.max(mx, p);
      if (w.attacker === id && p < 0) return Math.max(mx, -p);
      return mx;
    }, 0);
    const inFallout = Boolean(isNationInFallout(id));
    let status = 'peace';
    let statusLabel = stage < 3 ? `Prolif. ${stage}/3` : 'Opérationnel';
    let tone = stage < 3 ? 'warn' : 'good';
    if (inFallout) {
      status = 'fallout';
      statusLabel = 'Irradié ☢️';
      tone = 'crit';
    } else if (defendingWorst >= 60) {
      status = 'cornered';
      statusLabel = `Acculée (${Math.round(defendingWorst)}%) ⚠️`;
      tone = 'crit';
    } else if (relatedWars.length > 0) {
      status = 'war';
      statusLabel = `En guerre (${relatedWars.length})`;
      tone = 'warn';
    } else if (ai && ai.freezeTurns > 0) {
      statusLabel = `Moratoire (${ai.freezeTurns}m)`;
      tone = 'good';
    }

    const rel = isPlayer ? 100 : (n.relWithPlayer ?? 50);
    const isRival = !isPlayer && (Boolean(n.hostileToPlayer) || rel < 40 || (ds.armsRace.rivalTargetId === id));
    const deterrenceEst = isPlayer
      ? pDet.score
      : clamp(Math.round((stage >= 3 ? 25 : 0) + warheads * 3.8 + triadTier * 10 + (hypersonic ? 10 : 0)), 0, 100);

    const nukeProf = typeof getNationNuclearPowerProfile === 'function'
      ? getNationNuclearPowerProfile(id)
      : { warheadsReal: 0, nukePts: 0 };

    rows.push({
      id,
      name: isPlayer ? getPlayerDisplayName() : (n.name || def.name),
      isPlayer,
      stage,
      warheads,
      warheadsReal: nukeProf.warheadsReal || 0,
      nukePts: nukeProf.nukePts || 0,
      triadTier,
      hypersonic,
      deterrenceEst,
      status,
      statusLabel,
      tone,
      rel,
      isRival,
      proliferator: Boolean(ai && ai.proliferator),
      freezeTurns: ai ? (ai.freezeTurns || 0) : 0,
      defendingWorst,
      warsCount: relatedWars.length,
      baseScore: (NUCLEAR_DETERRENCE_BASE[id] || 36) + warheads * 5
    });
  });

  rows.sort((a, b) => {
    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    if ((b.stage >= 3) !== (a.stage >= 3)) return b.stage >= 3 ? 1 : -1;
    return (b.warheadsReal - a.warheadsReal) || (b.warheads - a.warheads) || (b.deterrenceEst - a.deterrenceEst);
  });
  return rows;
}

// ============================================================================
// Décomposition Mensuelle DEFCON
// ============================================================================

function computeDefconMonthlyBreakdown() {
  const ds = ensureDefconSystem();
  const factors = [];
  const wars = state.wars || [];
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);

  let aiConvWars = 0;
  let playerConvWars = 0;
  let aiNukeWars = 0;
  let playerNukeWars = 0;
  let playerCorneredNukes = 0;
  let aiCorneredNukes = 0;
  for (let i = 0; i < wars.length; i++) {
    const w = wars[i];
    const isPlayerWar = !w.isAIvsAI;
    const attNuke = !noNukes && hasNationNuclearDeterrence(w.attacker);
    const defNuke = !noNukes && hasNationNuclearDeterrence(w.defender);
    if (attNuke || defNuke) {
      if (isPlayerWar) playerNukeWars++;
      else aiNukeWars++;
      const wp = Number(w.progress) || 0;
      if ((defNuke && wp >= 60) || (attNuke && wp <= -60)) {
        if (isPlayerWar) playerCorneredNukes++;
        else aiCorneredNukes++;
      }
    } else {
      if (isPlayerWar) playerConvWars++;
      else aiConvWars++;
    }
  }
  const nukeWars = aiNukeWars + playerNukeWars;
  if (aiConvWars > 0) {
    const d = Math.min(0.7, Math.round(aiConvWars * 0.18 * 10) / 10);
    factors.push({ label: `${formatPluralFr(aiConvWars, 'conflit régional', 'conflits régionaux')} (IA)`, delta: d, tone: 'bad' });
  }
  if (playerConvWars > 0) {
    const d = Math.min(1.4, Math.round(playerConvWars * 0.55 * 10) / 10);
    factors.push({ label: formatPluralFr(playerConvWars, 'front conventionnel actif', 'fronts conventionnels actifs'), delta: d, tone: 'bad' });
  }
  if (aiNukeWars > 0) {
    const d = Math.min(1.1, Math.round(aiNukeWars * 0.4 * 10) / 10);
    factors.push({ label: `Tensions nucléaires tierces (${aiNukeWars})`, delta: d, tone: 'bad' });
  }
  if (playerNukeWars > 0) {
    const d = Math.min(2.4, Math.round(playerNukeWars * 1.2 * 10) / 10);
    factors.push({ label: `Guerre nucléaire directe (${playerNukeWars})`, delta: d, tone: 'bad' });
  }
  if (playerCorneredNukes > 0) {
    const d = Math.min(3.2, Math.round(playerCorneredNukes * 1.8 * 10) / 10);
    factors.push({ label: `Puissance nucléaire acculée ≥60 % (${playerCorneredNukes})`, delta: d, tone: 'bad' });
  } else if (aiCorneredNukes > 0) {
    const d = Math.min(1.0, Math.round(aiCorneredNukes * 0.65 * 10) / 10);
    factors.push({ label: `Puissance nucléaire tierce sous pression (${aiCorneredNukes})`, delta: d, tone: 'bad' });
  }
  const activeCrises = (state.worldCrises || []).length;
  if (activeCrises > 0) {
    factors.push({ label: formatPluralFr(activeCrises, 'crise mondiale active', 'crises mondiales actives'), delta: Math.min(1.2, Math.round(activeCrises * 0.45 * 10) / 10), tone: 'bad' });
  }
  let sabCount = 0;
  if (state.infraStatus) {
    for (const k in state.infraStatus) {
      if (state.infraStatus[k] && state.infraStatus[k].sabotagedTurns > 0) sabCount++;
    }
  }
  if (sabCount > 0) {
    factors.push({ label: `${formatPluralFr(sabCount, 'sabotage', 'sabotages')} câbles/pipelines`, delta: Math.min(1.0, Math.round(sabCount * 0.4 * 10) / 10), tone: 'bad' });
  }
  const blockCount = state.straitBlockades ? Object.keys(state.straitBlockades).length : 0;
  if (blockCount > 0) {
    factors.push({ label: `Blocus de ${formatPluralFr(blockCount, 'détroit', 'détroits')}`, delta: Math.min(1.0, Math.round(blockCount * 0.4 * 10) / 10), tone: 'bad' });
  }
  if ((state.threatLevel || 0) >= 65) {
    const td = state.threatLevel >= 80 ? 1.1 : 0.5;
    factors.push({ label: `Menace mondiale élevée (${Math.round(state.threatLevel)} %)`, delta: td, tone: 'bad' });
  }
  if (!noNukes && ds.programStage === 2) {
    factors.push({ label: ds.programDetected ? 'Programme nucléaire clandestin détecté' : 'Programme nucléaire secret en cours', delta: ds.programDetected ? 1.4 : 0.8, tone: 'bad' });
  }
  if (!noNukes && ds.armsRace && ds.armsRace.intensity >= 55) {
    const ard = ds.armsRace.intensity >= 80 ? 1.0 : 0.5;
    factors.push({ label: `Course à l’armement active (${ds.armsRace.intensity} %)`, delta: ard, tone: 'bad' });
  }
  if (!noNukes && ds.doctrine === 'launch_on_warning') {
    factors.push({ label: 'Doctrine : Alerte immédiate', delta: 0.4, tone: 'bad' });
  }

  // Facteurs de désescalade
  const curTension = Number(state.defconTension || 0);
  if (wars.length === 0) {
    factors.push({ label: 'Paix mondiale (aucun front actif)', delta: -2.5, tone: 'good' });
  } else if (playerNukeWars === 0 && playerCorneredNukes === 0) {
    if (curTension > 72) {
      factors.push({ label: 'Sommet d’urgence nucléaire (désescalade)', delta: -2.6, tone: 'good' });
    } else if (curTension > 56) {
      factors.push({ label: 'Canaux de crise diplomatiques (désescalade)', delta: -1.9, tone: 'good' });
    } else if (curTension > 34) {
      factors.push({ label: 'Containment diplomatique international', delta: -1.1, tone: 'good' });
    } else if (nukeWars === 0 && wars.length <= 3) {
      factors.push({ label: 'Containment diplomatique (conflits localisés)', delta: -0.6, tone: 'good' });
    }
  }
  if (ds.treatyActiveTurns > 0) {
    factors.push({ label: `Traité START actif (${ds.treatyActiveTurns} m.)`, delta: -2.5, tone: 'good' });
  }
  if ((state.completedProjects || []).includes('shield')) {
    factors.push({ label: 'Bouclier antimissile stabilisateur', delta: -0.6, tone: 'good' });
  }
  if (ds.doctrine === 'no_first_use') {
    factors.push({ label: 'Doctrine : Non-emploi en premier', delta: -0.6, tone: 'good' });
  }
  if ((state.softPower || 0) >= 70) {
    factors.push({ label: `Fort Rayonnement diplomatique (${Math.round(state.softPower)} %)`, delta: -1.1, tone: 'good' });
  }

  const rawSum = factors.reduce((s, f) => s + f.delta, 0);
  const cappedSum = Math.min(3.8, rawSum);
  const totalDelta = Math.round(cappedSum * 10) / 10;
  return { totalDelta, factors };
}

function getDefconTradeMultiplier(aId, bId) {
  if (isNationInFallout(aId) || isNationInFallout(bId)) {
    return { mult: 0.28, suspended: true, label: '☢️ Zone irradiée : trafic suspendu' };
  }
  const ds = state.defconSystem;
  let mult = 1.0;
  let label = '';
  if (state.defcon === 5) {
    mult *= 1.05;
  } else if (state.defcon === 3) {
    mult *= 0.93;
    label = '⚠️ DEFCON 3 (-7 % flux)';
  } else if (state.defcon === 2) {
    mult *= 0.85;
    label = '☢️ DEFCON 2 (-15 % flux)';
  } else if (state.defcon === 1) {
    mult *= 0.72;
    label = '☢️ DEFCON 1 (-28 % flux)';
  }
  if (ds && ds.nuclearWinterTurns > 0) {
    mult *= 0.78;
    label = `❄️ Hiver nucléaire (${ds.nuclearWinterTurns}m)`;
  }
  return { mult, suspended: false, label };
}

function triggerNuclearWinterIfNeeded(sourceLabel) {
  const ds = ensureDefconSystem();
  if (ds.nuclearStrikesCount >= 2 && ds.nuclearWinterTurns < 8) {
    const newlyTriggered = ds.nuclearWinterTurns === 0;
    ds.nuclearWinterTurns = Math.min(10, Math.max(8, ds.nuclearWinterTurns + 4));
    if (state.market) {
      state.market.grain = clamp((state.market.grain || 100) + 34, 40, 260);
      state.market.oil = clamp((state.market.oil || 100) + 18, 40, 260);
    }
    if (newlyTriggered) {
      const msg = `❄️ HIVER NUCLÉAIRE MONDIAL (${ds.nuclearWinterTurns} mois) : Les panaches cendrés obscurcissent l’atmosphère ! Chute du PIB mondial et crise céréalière.`;
      setTicker(msg);
      addChronicle(msg, 'nuke');
      showToast('❄️ Hiver Nucléaire déclenché', `Panache global actif pour ${ds.nuclearWinterTurns} mois (${sourceLabel}).`, 'danger', '☢️', 6500);
      publishNewsArticle(
        'CATACLYSME CLIMATIQUE',
        'L’Hiver Nucléaire plonge l’économie mondiale dans la récession',
        `Suite aux multiples frappes stratégiques (${sourceLabel}), un voile de suie stratosphérique provoque une chute des récoltes et un effondrement des bourses mondiales pour ${ds.nuclearWinterTurns} mois.`,
        true
      );
    }
  }
}

function executeStrategicNuclearStrike(warIndex) {
  const ds = ensureDefconSystem();
  if (state.campaignRules && state.campaignRules.noNukes) {
    showToast('Monde Dénucléarisé', 'Les frappes nucléaires sont désactivées dans cette campagne.', 'info', '☢️');
    return;
  }
  if (!canPlayerLaunchNuclearStrike()) {
    showToast('Dissuasion requise', 'Votre nation ne dispose pas d’ogives nucléaires prêtes. Consultez la Salle DEFCON.', 'warn', '☢️');
    openDefconHubModal();
    return;
  }
  const w = state.wars[warIndex];
  if (!w) return;
  const enemyId = w.attacker === state.playerId ? w.defender : w.attacker;
  const enemy = state.nations[enemyId];
  if (!enemy) return;

  const enemyIsNuclear = hasNationNuclearDeterrence(enemy.id);
  state.nukeUsed = true;
  ds.warheads = Math.max(0, ds.warheads - 1);
  if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
  ds.nuclearStrikesCount = (ds.nuclearStrikesCount || 0) + 1;
  ds.armsRace.intensity = clamp((ds.armsRace.intensity || 20) + 28, 0, 100);

  addThreatLevel(35, `frappe nucléaire contre ${enemy.name}`);
  SFX.nuke();
  ensureWarTelemetry(w);
  const nukeMil = Math.round(62000 * getTierCasualtyScale(enemy.tier));
  const nukeCiv = Math.round(185000 * getTierCasualtyScale(enemy.tier));
  const nukeMat = Math.round(850 * getTierCasualtyScale(enemy.tier));
  if (w.attacker === enemy.id) {
    w.attMilLoss += nukeMil; w.attCivLoss += nukeCiv; w.attMatLoss += nukeMat;
  } else {
    w.defMilLoss += nukeMil; w.defCivLoss += nukeCiv; w.defMatLoss += nukeMat;
  }
  const eMs = ensureNationMilStats(enemy.id);
  const pMs = ensureNationMilStats(state.playerId);
  if (eMs) {
    eMs.milCasualties += nukeMil;
    eMs.civCasualties += nukeCiv;
    eMs.equipmentLost += nukeMat;
    eMs.nukeStrikesSuffered++;
  }
  if (pMs) pMs.enemyInflicted += nukeMil;

  recordWarConclusion(w, 'nuke', state.playerId, `Frappe nucléaire déclenchée contre ${enemy.name}`);
  state.wars.splice(warIndex, 1);

  state.mapAnimations.push({ type: 'icbm', from: state.playerId, to: enemy.id, ttl: 260, maxTtl: 260 });
  spawnShockwave(enemy.id, '#f59e0b', 165);
  spawnShockwave(state.playerId, '#fbbf24', 110);
  addFalloutZone(enemy.id, 12, 1.0);

  adjustDefconTension(enemyIsNuclear ? 26 : 20, true);
  applyDiplomaticMapFX({ US: -36, CN: -30, RU: -20 });
  state.softPower = clamp(state.softPower - 22);
  for (const id in state.nations) {
    if (id !== state.playerId) {
      state.nations[id].allyWithPlayer = false;
      state.nations[id].tradeWithPlayer = false;
      state.nations[id].hostileToPlayer = true;
      state.nations[id].relWithPlayer = clamp((state.nations[id].relWithPlayer ?? 50) - 24);
    }
  }
  state.stats.pop = clamp(state.stats.pop - 12);

  // Riposte Mutuelle Assurée (MAD) si l'ennemi est une puissance nucléaire avec ogives
  let madSummary = '';
  const enemyAi = ds.armsRace && ds.armsRace.aiArsenals ? ds.armsRace.aiArsenals[enemy.id] : null;
  const enemyHasWarheads = !enemyAi || enemyAi.warheads > 0;
  if (enemyIsNuclear && enemyHasWarheads) {
    if (enemyAi && enemyAi.warheads > 0) enemyAi.warheads = Math.max(0, enemyAi.warheads - 1);
    const enemyHyperPenalty = enemyAi && enemyAi.hypersonic ? 16 : 0;
    const interceptPct = Math.max(0, computePlayerInterceptionChance() - enemyHyperPenalty);
    const intercepted = interceptPct > 0 && (Math.random() * 100 < interceptPct);
    if (intercepted) {
      state.mapAnimations.push({ type: 'icbm_intercept', from: enemy.id, to: state.playerId, interceptFrac: 0.62, ttl: 270, maxTtl: 270 });
      if (typeof SFX.icbmIntercept === 'function') SFX.icbmIntercept();
      spawnShockwave(state.playerId, '#38BDF8', 135);
      state.stats.pop = clamp(state.stats.pop - 5);
      state.stats.pib = clamp(state.stats.pib - 4);
      madSummary = ` Contre-frappe MAD de ${enemy.name} INTERCEPTÉE en vol par notre bouclier (${interceptPct} % de réussite) !`;
      addChronicle(`🛡️ INTERCEPTION ANTIMISSILE : Notre bouclier détruit la riposte balistique de ${enemy.name} en plein vol.`, 'good');
      showToast('🛡️ Riposte MAD interceptée !', `Le bouclier antimissile (${interceptPct} %) a neutralisé l’ogive de ${enemy.name}.`, 'good', '🛡️', 6000);
    } else {
      ds.nuclearStrikesCount = (ds.nuclearStrikesCount || 0) + 1;
      state.mapAnimations.push({ type: 'icbm_mad', from: enemy.id, to: state.playerId, ttl: 290, maxTtl: 290 });
      spawnShockwave(state.playerId, '#FF453A', 175);
      addFalloutZone(state.playerId, 12, 1.2);
      state.stats.pib = clamp(state.stats.pib - 18);
      state.stats.arm = clamp(state.stats.arm - 16);
      state.stats.pop = clamp(state.stats.pop - 16);
      state.stats.bud = clamp(state.stats.bud - 12);
      if (pMs) {
        pMs.civCasualties += 145000;
        pMs.milCasualties += 42000;
        pMs.nukeStrikesSuffered++;
      }
      madSummary = ` RIPOSTE MAD : ${enemy.name} frappe notre territoire national (zone irradiée 12 mois, lourdes pertes) !`;
      addChronicle(`☢️ RIPOSTE MAD : ${enemy.name} déclenche une contre-frappe nucléaire dévastatrice sur ${getPlayerDisplayName()} !`, 'nuke');
      showToast('☢️ RIPOSTE NUCLÉAIRE (MAD)', `${enemy.name} a répliqué sur notre territoire${interceptPct > 0 ? ` (bouclier ${interceptPct} % percé)` : ' (aucun bouclier antimissile)'} !`, 'danger', '☢️', 7000);
    }
  }

  triggerNuclearWinterIfNeeded(`Échange nucléaire avec ${enemy.name}`);

  const msg = `FRAPPE NUCLÉAIRE : Le front contre ${enemy.name} est pulvérisé (zone irradiée 12 m.).${madSummary}`;
  setTicker(msg);
  addChronicle(msg, 'nuke');
  markMapDirty();
  updateAllHUD();
}

// ============================================================================
// Simulation Mensuelle : Matériaux, Course à l'Armement IA, Consortium & Parapluie
// ============================================================================

function findActiveUraniumSupplier() {
  for (let i = 0; i < URANIUM_EXPORTER_IDS.length; i++) {
    const id = URANIUM_EXPORTER_IDS[i];
    if (id === state.playerId) continue;
    const n = state.nations && state.nations[id];
    if (!n || isNationConquered(n)) continue;
    const atWar = (state.wars || []).some(w => !w.isAIvsAI && (w.attacker === id || w.defender === id));
    if (!atWar && !n.hostileToPlayer && (n.relWithPlayer ?? 50) >= 30) {
      return n;
    }
  }
  return null;
}

function processNuclearMaterialsMonthly(ds, cb) {
  const mat = ds.materials;
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return;

  // 1. Synchronisation des gisements, extraction minière & évolution dynamique de la densité
  if (mat.prospectCooldown > 0) mat.prospectCooldown--;
  const deposits = syncPlayerUraniumDeposits(ds);
  const isDomesticPrimary = mat.sourceMode === 'domestic';
  let activeMiningYield = 0;
  for (let i = 0; i < deposits.length; i++) {
    const dep = deposits[i];
    if ((dep.mineLevel || 0) < 1 || !dep.active) {
      dep.lastDelta = 0;
      continue;
    }
    const yld = computeDepositMonthlyYield(dep, false);
    activeMiningYield += yld;

    const lvlCfg = URANIUM_MINE_LEVELS[dep.mineLevel] || URANIUM_MINE_LEVELS[1];
    const modeWearFactor = isDomesticPrimary ? 1.0 : 0.48;
    const prevDensity = dep.density;
    const densityFactor = 0.45 + (prevDensity / 100) * 0.85;
    let delta = -(lvlCfg.depleteRate * densityFactor * modeWearFactor * (0.86 + Math.random() * 0.28));

    // Variations géologiques dynamiques (veines riches / failles d'appauvrissement)
    const geoRoll = Math.random();
    if (geoRoll < 0.065) {
      const surge = 5.5 + Math.random() * 6.5;
      delta += surge;
      addChronicle(`⛏️ VEINE RICHE : Une poche de pechblende augmente la densité de ${dep.name} (+${surge.toFixed(1)} %).`, 'policy');
    } else if (geoRoll < 0.115 && prevDensity > 18) {
      const drop = 4.2 + Math.random() * 4.3;
      delta -= drop;
      addChronicle(`⛏️ FAILLE GÉOLOGIQUE : Appauvrissement soudain du filon à ${dep.name} (-${drop.toFixed(1)} % densité).`, 'crisis');
    }

    const nextDensity = Math.round(clamp(prevDensity + delta, 5, 100) * 10) / 10;
    dep.lastDelta = Math.round((nextDensity - prevDensity) * 10) / 10;
    dep.density = nextDensity;

    if (prevDensity >= 15 && nextDensity < 15) {
      addChronicle(`⚠️ GISEMENT ÉPUISÉ : ${dep.name} tombe sous 15 % de densité ! Envisagez un forage profond ou de nouveaux gisements.`, 'crisis');
      showToast('⛏️ Gisement presque épuisé', `${dep.name} (${nextDensity.toFixed(1)} %) — lancez un Forage Profond ou prospectez.`, 'warn', '⛏️', 4600);
    }
  }
  activeMiningYield = Math.round(activeMiningYield * 10) / 10;

  // 2. Approvisionnement global en minerai d'uranium
  let inflow = 0;
  if (mat.sourceMode === 'domestic') {
    inflow = activeMiningYield;
  } else if (mat.sourceMode === 'trade') {
    const supplier = findActiveUraniumSupplier();
    if (supplier && ds.armsRace.iaeaPressure < 80) {
      inflow = 4.6 + activeMiningYield * 0.4;
      if (state.turn % 2 === 0) addStatFloat('bud', -0.7);
      ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure - 1, 0, 100);
    } else {
      inflow = activeMiningYield;
    }
  } else if (mat.sourceMode === 'black_market') {
    inflow = 6.2 + activeMiningYield * 0.4;
    if (state.turn % 2 === 0) addStatFloat('bud', -1.4);
    ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure + 4, 0, 100);
  }
  mat.uranium = clamp(Math.round((mat.uranium + inflow) * 10) / 10, 0, 100);

  // 2. Enrichissement par centrifugeuses + stock fissile
  const cCfg = CENTRIFUGE_LEVELS[mat.centrifugeLevel] || CENTRIFUGE_LEVELS[0];
  if (cCfg.level >= 1 && mat.uranium >= 2) {
    const researchPacts = Object.values(state.nations || {}).filter(n => n && n.researchPactWithPlayer && !isNationConquered(n)).length;
    const researchBonus = 1 + Math.min(0.25, researchPacts * 0.06);
    const totalMult = cb.enrichMult * researchBonus;
    const uUsed = Math.min(mat.uranium, 1.8 + cCfg.level * 0.9);
    mat.uranium = Math.max(0, Math.round((mat.uranium - uUsed) * 10) / 10);

    if (mat.enrichedPct < cCfg.maxEnrich) {
      const gain = Math.round(cCfg.rate * totalMult * 10) / 10;
      mat.enrichedPct = clamp(Math.round((mat.enrichedPct + gain) * 10) / 10, 0, cCfg.maxEnrich);
    }

    // Production de matière fissile militaire (dès enrichissement ≥ 80 % ou puissance établie)
    const pNuke = getPlayerNuclearStatus();
    if (mat.enrichedPct >= 80 || pNuke.isNativePower || mat.plutoniumPlant) {
      let fissileGain = cCfg.fissilePerTurn * totalMult;
      if (mat.plutoniumPlant) fissileGain += 0.65 * cb.enrichMult;
      if (fissileGain > 0 && mat.fissileStock < 30) {
        const sum = (mat.fissileFrac || 0) + fissileGain;
        const whole = Math.floor(sum);
        mat.fissileFrac = Math.round((sum - whole) * 100) / 100;
        if (whole > 0) mat.fissileStock = clamp(mat.fissileStock + whole, 0, 30);
      }
    }

    // Pression AIEA si non-membre historique du club nucléaire et enrichissement militaire
    if (!pNuke.isNativePower && cCfg.iaeaDelta > 0) {
      const delta = cCfg.iaeaDelta + (mat.plutoniumPlant ? 2 : 0) - (ds.doctrine === 'no_first_use' ? 1 : 0);
      ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure + Math.max(0, delta), 0, 100);
    }
  }

  // 3. File d'assemblage d'ogives
  if (Array.isArray(ds.warheadQueue) && ds.warheadQueue.length > 0) {
    const nextQ = [];
    let completed = 0;
    for (let i = 0; i < ds.warheadQueue.length; i++) {
      const item = ds.warheadQueue[i];
      item.turnsLeft--;
      if (item.turnsLeft <= 0) completed++;
      else nextQ.push(item);
    }
    ds.warheadQueue = nextQ;
    if (completed > 0) {
      ds.warheads += completed;
      ds.armsRace.intensity = clamp((ds.armsRace.intensity || 16) + completed * 5, 0, 100);
      if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
      addChronicle(`☢️ ASSEMBLAGE ACHEVÉ : +${completed} ogive(s) stratégique(s) intégrée(s) à votre arsenal (${ds.warheads} actives).`, 'war');
      showToast('☢️ Ogive opérationnelle', `+${completed} ogive(s) prête(s) au déploiement (${ds.warheads} au total).`, 'warn', '☢️', 4200);
    }
  }
}

function processAiNuclearArmsRace(ds, cb) {
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return;
  const race = ds.armsRace;
  const aiMap = race.aiArsenals;

  // Dérive naturelle de la course à l'armement
  let targetIntensity = 14 + (5 - (state.defcon || 5)) * 14;
  if (ds.doctrine === 'launch_on_warning') targetIntensity += 10;
  if (ds.treatyActiveTurns > 0) targetIntensity -= 18;
  if (ds.doctrine === 'no_first_use') targetIntensity -= 8;
  targetIntensity = clamp(targetIntensity, 5, 95);
  if (race.intensity < targetIntensity) race.intensity = clamp(race.intensity + 1, 0, 100);
  else if (race.intensity > targetIntensity && state.turn % 2 === 0) race.intensity = clamp(race.intensity - 1, 0, 100);

  // Décrémenter les moratoires bilatéraux
  for (const id in aiMap) {
    if (aiMap[id] && aiMap[id].freezeTurns > 0) aiMap[id].freezeTurns--;
  }

  // 1. Réaction des puissances nucléaires IA (Course aux ogives)
  if (state.turn % 3 === 0) {
    const playerWh = getPlayerNuclearStatus().warheads;
    const rivals = Object.keys(aiMap).filter(id => {
      const n = state.nations && state.nations[id];
      const e = aiMap[id];
      return n && !isNationConquered(n) && e && e.stage >= 3 && e.freezeTurns <= 0;
    });
    for (let i = 0; i < rivals.length; i++) {
      const id = rivals[i];
      const n = state.nations[id];
      const e = aiMap[id];
      const isHostile = Boolean(n.hostileToPlayer) || (n.relWithPlayer ?? 50) < 38;
      const behindPlayer = playerWh > e.warheads && isHostile;
      const buildChance = (race.intensity >= 50 ? 0.14 : 0.05) + (isHostile ? 0.10 : 0) + (behindPlayer ? 0.18 : 0);
      const cap = (id === 'US' || id === 'RU') ? 22 : id === 'CN' ? 16 : 10;
      if (e.warheads < cap && (state.turn - (e.lastBuildTurn || 0)) >= 4 && Math.random() < buildChance) {
        e.warheads++;
        e.lastBuildTurn = state.turn;
        if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
        if (!e.hypersonic && e.warheads >= 8 && Math.random() < 0.25) e.hypersonic = true;
        if (e.triadTier < 3 && e.warheads >= 7 && Math.random() < 0.3) e.triadTier++;
        if (isHostile || race.intensity >= 55) {
          addChronicle(`🚀 COURSE À L’ARMEMENT : ${n.name} déploie une nouvelle ogive stratégique (arsenal estimé : ${e.warheads}).`, 'war');
        }
        break; // max 1 expansion majeure par cycle pour éviter le spam
      }
    }
  }

  // 2. Prolifération nucléaire IA (pays régionaux se lançant sous haute tension)
  if (state.turn >= 6 && state.turn % 4 === 0 && (race.intensity >= 42 || (state.defcon || 5) <= 3)) {
    const activeProlifs = Object.keys(aiMap).filter(id => aiMap[id] && aiMap[id].proliferator && aiMap[id].stage < 3 && state.nations[id] && !isNationConquered(state.nations[id]));
    if (activeProlifs.length < 2 && Math.random() < (race.intensity >= 65 ? 0.28 : 0.14)) {
      const pool = NUCLEAR_PROLIFERATION_CANDIDATES.filter(id => {
        if (id === state.playerId || aiMap[id]) return false;
        const n = state.nations && state.nations[id];
        return n && !isNationConquered(n) && (n.economy || 40) >= 42;
      });
      if (pool.length > 0) {
        const pickId = pool[Math.floor(Math.random() * pool.length)];
        const pn = state.nations[pickId];
        aiMap[pickId] = {
          warheads: 0,
          stage: 1,
          triadTier: 1,
          hypersonic: false,
          posture: 'defensive',
          proliferator: true,
          progress: 20,
          freezeTurns: 0,
          lastBuildTurn: state.turn
        };
        addChronicle(`🕵️ PROLIFÉRATION : Les renseignements détectent un programme d’enrichissement nucléaire en ${pn.name} (Étape 1/3).`, 'danger');
        setTicker(`ALERTE AIEA : ${pn.name} démarre l’enrichissement d’uranium !`);
      }
    }

    // Progression des proliférateurs en cours
    for (let i = 0; i < activeProlifs.length; i++) {
      const id = activeProlifs[i];
      const e = aiMap[id];
      const pn = state.nations[id];
      if (!e || !pn || e.freezeTurns > 0) continue;
      e.progress = clamp((e.progress || 0) + 22, 0, 100);
      if (e.progress >= 100) {
        e.stage++;
        e.progress = e.stage >= 3 ? 100 : 15;
        if (e.stage === 2) {
          addChronicle(`⚛️ PROLIFÉRATION : ${pn.name} atteint l’étape 2/3 (miniaturisation secrète) !`, 'danger');
        } else if (e.stage >= 3) {
          e.warheads = 2;
          adjustDefconTension(7, true);
          race.intensity = clamp(race.intensity + 12, 0, 100);
          if (typeof invalidatePowerCache === 'function') invalidatePowerCache();
          addChronicle(`☢️ NOUVELLE PUISSANCE NUCLÉAIRE : ${pn.name} réussit un essai souterrain et rejoint le Club Nucléaire !`, 'nuke');
          showToast(`☢️ ${pn.name} devient puissance nucléaire`, 'Un essai souterrain confirme son entrée dans le Club Nucléaire (+7 Tension).', 'danger', '☢️', 5500);
          publishNewsArticle(
            'CHOC STRATÉGIQUE',
            `${pn.name} réalise son premier essai nucléaire`,
            `Dans un contexte de course à l’armement mondiale (${race.intensity} %), ${pn.name} rejoint officiellement le club des puissances dotées de l’arme atomique.`,
            true
          );
        }
      }
    }
  }

  // 3. Risque de Cyber-Sabotage rival (Stuxnet) si enrichissement clandestin sous forte pression AIEA
  const pNuke = getPlayerNuclearStatus();
  if (!pNuke.isNativePower && ds.materials.centrifugeLevel >= 2 && race.iaeaPressure >= 65 && (state.turn - (race.lastEventTurn || 0)) >= 6) {
    const cyberDef = clamp(18 + ((state.cyberDefense || 1) - 1) * 16, 18, 82) / 100;
    const sabRisk = Math.max(0.03, 0.24 - cyberDef * 0.16 - cb.antiSabotage * 0.22);
    if (Math.random() < sabRisk) {
      race.lastEventTurn = state.turn;
      ds.materials.enrichedPct = Math.max(20, Math.round(ds.materials.enrichedPct - 18));
      ds.materials.fissileStock = Math.max(0, ds.materials.fissileStock - 1);
      addChronicle('💻 SABOTAGE STUXNET : Un ver informatique étranger endommage nos centrifugeuses (-18 % enrichissement, -1 stock fissile).', 'danger');
      showToast('💻 Sabotage de vos centrifugeuses !', 'Un cyber-raid étranger retarde votre enrichissement. Renforcez la Cyberdéfense ou intégrez un champion Tech.', 'danger', '💻', 5500);
    }
  }
}

function processNuclearContractorsAndUmbrellaMonthly(ds, cb) {
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return;

  // 1. Effets mensuels des entreprises du consortium nucléaire
  if (cb.count > 0 && state.corporate) {
    const prevPts = state.corporate.points;
    let touched = false;
    for (let i = 0; i < cb.activeCompanies.length; i++) {
      const c = cb.activeCompanies[i];
      if (state.turn % 3 === 0) {
        c.size = clamp((c.size || 50) + (c.stateOwned ? 1 : 1.5), 10, 99);
        c.techProgress = clamp((c.techProgress || 0) + 6, 0, 100);
        touched = true;
      }
      // Risque de sanctions extraterritoriales sur champions privés si pression AIEA très haute
      if (!c.stateOwned && ds.armsRace.iaeaPressure >= 72 && state.turn % 4 === 0 && Math.random() < 0.25) {
        c.size = clamp((c.size || 50) - 2, 10, 99);
        if (c.distress) {
          c.distress.active = true;
          c.distress.level = 'strained';
          c.distress.turns = Math.max(2, c.distress.turns || 0);
          c.distress.reason = 'sanctions internationales liées au programme nucléaire';
        }
        addChronicle(`⚠️ SANCTIONS EXTRATERRITORIALES : ${c.name} subit des pressions financières en raison de son rôle dans le consortium nucléaire.`, 'danger');
        touched = true;
      }
    }
    if (cb.privateCount > 0 && state.turn % 4 === 0) {
      state.corporate.lobbyingPower = clamp((state.corporate.lobbyingPower || 30) + cb.privateCount, 0, 100);
    }
    if (touched && typeof recomputeCorporateIndex === 'function') {
      recomputeCorporateIndex(prevPts);
    }
  }

  // 2. Effets mensuels du Parapluie Nucléaire
  if (ds.umbrella && ds.umbrella.active) {
    const det = computePlayerDeterrenceProfile();
    if (!getPlayerNuclearStatus().hasDeterrence || det.score < 35) {
      ds.umbrella.active = false;
      addChronicle('🛡️ PARAPLUIE NUCLÉAIRE SUSPENDU : Votre dissuasion est trop faible pour garantir la protection de vos alliés.', 'danger');
    } else {
      const protectedIds = getNuclearUmbrellaProtectedIds();
      if (state.turn % 2 === 0 && protectedIds.length > 0) {
        addStatFloat('bud', -0.8);
        state.softPower = clamp((state.softPower || 40) + 0.8);
        for (let i = 0; i < protectedIds.length; i++) {
          const an = state.nations[protectedIds[i]];
          if (an) an.relWithPlayer = clamp((an.relWithPlayer ?? 50) + 1.2, 0, 100);
        }
      }
    }
  }
}

function processDefconMonthlyTurn(openedPeaceConf) {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  const cb = computeNuclearContractorBonuses();

  if (ds.hotlineCooldown > 0) ds.hotlineCooldown--;
  if (ds.treatyCooldown > 0) ds.treatyCooldown--;
  if (ds.drillCooldown > 0) ds.drillCooldown--;
  if (ds.programCooldown > 0) ds.programCooldown--;
  if (ds.sabotageCooldown > 0) ds.sabotageCooldown--;
  if (ds.intimidateCooldown > 0) ds.intimidateCooldown--;
  if (ds.inspectionCooldown > 0) ds.inspectionCooldown--;
  if (ds.treatyActiveTurns > 0) ds.treatyActiveTurns--;
  if (ds.deterrenceDrillTurns > 0) ds.deterrenceDrillTurns--;

  // Chaîne fissile, Course à l'armement IA, Consortium, Parapluie & Espionnage Industriel
  processNuclearMaterialsMonthly(ds, cb);
  processAiNuclearArmsRace(ds, cb);
  processNuclearContractorsAndUmbrellaMonthly(ds, cb);
  processIndustrialEspionageMonthly(ds, cb);

  // Dégradation des zones irradiées
  if (ds.falloutZones.length > 0) {
    const nextZones = [];
    for (let i = 0; i < ds.falloutZones.length; i++) {
      const z = ds.falloutZones[i];
      z.turnsLeft--;
      if (z.turnsLeft > 0) {
        nextZones.push(z);
        if (z.nationId === state.playerId && state.turn % 2 === 0) {
          addStatFloat('pib', -1.2);
          addStatFloat('pop', -0.8);
        } else {
          const fn = state.nations && state.nations[z.nationId];
          if (fn && !isNationConquered(fn) && state.turn % 3 === 0) {
            fn.economy = clamp(fn.economy - 2, 8, 96);
          }
        }
      } else {
        const nm = z.nationId === state.playerId ? getPlayerDisplayName() : (state.nations?.[z.nationId]?.name || z.nationId);
        addChronicle(`🌱 DÉCONTAMINATION : Les radiations retombent en ${nm}, le commerce reprend progressivement.`, 'good');
      }
    }
    ds.falloutZones = nextZones;
  }

  // Hiver nucléaire global
  if (ds.nuclearWinterTurns > 0) {
    ds.nuclearWinterTurns--;
    addStatFloat('pib', -1.6);
    addStatFloat('pouv', -1.0);
    if (state.market) {
      state.market.grain = clamp((state.market.grain || 100) + 8, 40, 260);
    }
    if (ds.nuclearWinterTurns === 0) {
      addChronicle('☀️ FIN DE L’HIVER NUCLÉAIRE : Les cendres stratosphériques se dissipent peu à peu.', 'good');
      setTicker('CLIMAT : L’Hiver Nucléaire prend fin, l’agriculture mondiale se stabilise.');
    }
  }

  // Calcul décomposé de la dérive DEFCON
  const bd = computeDefconMonthlyBreakdown();
  const accum = (ds.tensionFrac || 0) + bd.totalDelta;
  const whole = accum >= 0 ? Math.floor(accum) : Math.ceil(accum);
  ds.tensionFrac = Math.round((accum - whole) * 100) / 100;
  if (whole !== 0) adjustDefconTension(whole, true);

  if (noNukes) {
    if (state.defconTension > 76) {
      state.defconTension = 76;
      state.defcon = computeDefconFromTension(state.defconTension);
    }
    ds.crisisCountdown = 0;
  }

  // Enregistrement historique 24 tours
  ds.history.push(Math.round(state.defconTension));
  if (ds.history.length > 24) ds.history.shift();

  // Effets progressifs par palier DEFCON 5 -> 1
  if (state.defcon === 5) {
    if (state.corporate && typeof state.corporate.points === 'number') {
      state.corporate.points = Math.round((state.corporate.points + state.corporate.basePoints * 0.003) * 10) / 10;
    }
  } else if (state.defcon === 4) {
    if (state.market && state.market.oil < 118) {
      state.market.oil = clamp(state.market.oil + 2, 40, 260);
    }
  } else if (state.defcon === 2) {
    if (state.turn % 2 === 0) addStatFloat('pib', -1);
    if (state.corporate && typeof state.corporate.points === 'number') {
      state.corporate.points = Math.max(state.corporate.basePoints * 0.35, Math.round(state.corporate.points * 0.992 * 10) / 10);
    }
  } else if (state.defcon === 1 && !noNukes) {
    addStatFloat('pib', -1.8);
    addStatFloat('pouv', -1.2);
    if (state.corporate && typeof state.corporate.points === 'number') {
      state.corporate.points = Math.max(state.corporate.basePoints * 0.25, Math.round(state.corporate.points * 0.972 * 10) / 10);
    }
    if (ds.crisisCountdown <= 0) {
      ds.crisisCountdown = 4;
      setTicker('☢️ ALERTE DEFCON 1 : Compte à rebours nucléaire enclenché (4 tours avant incident critique) !');
      showToast('☢️ DEFCON 1 — Compte à rebours (4t)', 'Ouvrez la Salle DEFCON pour désamorcer l’escalade avant 0 !', 'danger', '☢️', 5500);
    } else {
      ds.crisisCountdown--;
    }
    if (!openedPeaceConf && (ds.crisisCountdown === 0 || (state.turn - state.lastNuclearCrisisTurn) >= 6)) {
      state.lastNuclearCrisisTurn = state.turn;
      openDefconNuclearCrisisModal();
    }
  }

  if (state.defcon > 1 && ds.crisisCountdown > 0) {
    ds.crisisCountdown = 0;
  }
}

// ============================================================================
// Actions Joueur : Doctrine, Matériaux, Triade, Course à l'Armement & Parapluie
// ============================================================================

function setPlayerNuclearDoctrine(docId) {
  if (!DEFCON_DOCTRINES[docId]) return;
  const ds = ensureDefconSystem();
  if (ds.doctrine === docId) return;
  SFX.click();
  ds.doctrine = docId;
  const meta = DEFCON_DOCTRINES[docId];
  setTicker(`DOCTRINE STRATÉGIQUE : Posture « ${meta.label} » adoptée.`);
  addChronicle(`Doctrine nucléaire mise à jour : ${meta.label}.`, 'policy');
  markMapDirty();
  updateAllHUD();
  renderDefconHubModal();
}

function setUraniumSourceMode(mode) {
  if (mode !== 'domestic' && mode !== 'trade' && mode !== 'black_market') return;
  const ds = ensureDefconSystem();
  if (ds.materials.sourceMode === mode) return;
  SFX.click();
  ds.materials.sourceMode = mode;
  const lbl = mode === 'domestic' ? 'Mines nationales' : mode === 'trade' ? 'Importation alliée (AIEA)' : 'Réseau clandestin (Marché gris)';
  setTicker(`CYCLE URANIUM : Approvisionnement basculé sur « ${lbl} ».`);
  renderDefconHubModal();
}

function runUraniumMineAction(action, depositId) {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) {
    showToast('Monde Dénucléarisé', 'L’extraction stratégique d’uranium est désactivée dans cette campagne.', 'info', '🕊️');
    return;
  }
  const mat = ds.materials;
  const deposits = syncPlayerUraniumDeposits(ds);

  if (action === 'prospect') {
    const cost = getDiscountedNuclearCost(6, 'fissile');
    if (mat.prospectCooldown > 0 || state.stats.bud < cost) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - cost);
    mat.prospectCooldown = 5;

    if (deposits.length < 6) {
      const controlled = getControlledDepositTerritories(state.playerId);
      const countByNat = {};
      for (let i = 0; i < deposits.length; i++) {
        countByNat[deposits[i].nationId] = (countByNat[deposits[i].nationId] || 0) + 1;
      }
      controlled.sort((a, b) => (countByNat[a.id] || 0) - (countByNat[b.id] || 0));
      const picked = controlled[0] || { id: state.playerId, role: 'home' };
      const cDef = COUNTRIES_MAP && COUNTRIES_MAP[picked.id];
      const existingNames = new Set(deposits.map(d => d.name));
      const siteIdx = (deposits.length + (state.turn || 1) + hashNationCode(picked.id)) % URANIUM_PROSPECT_SITE_NAMES.length;
      let siteName = `${URANIUM_PROSPECT_SITE_NAMES[siteIdx]}${cDef ? ` (${cDef.name})` : ''}`;
      if (existingNames.has(siteName)) siteName = `${siteName} #${deposits.length + 1}`;
      const density = Math.round((44 + Math.random() * 42) * 10) / 10;
      const baseYield = Math.round((2.0 + Math.random() * 1.7) * 10) / 10;
      const newDep = {
        id: `${picked.id}_prosp_${Date.now().toString(36).slice(-4)}_${deposits.length}`,
        nationId: picked.id,
        name: siteName,
        density,
        baseYield,
        mineLevel: 0,
        active: false,
        drillsUsed: 0,
        lastDelta: 0,
        prospected: true
      };
      mat.deposits.push(newDep);
      setTicker(`🛰️ PROSPECTION : Nouveau gisement découvert à ${siteName} (densité ${density.toFixed(0)} %) !`);
      addChronicle(`🛰️ Prospection géologique réussie : gisement d’uranium découvert à ${siteName} (densité ${density.toFixed(0)} %).`, 'policy');
      showToast('🛰️ Gisement découvert !', `${siteName} · Densité ${density.toFixed(0)} %. Posez une mine pour l’exploiter.`, 'good', '⛏️', 4600);
    } else {
      const weakest = [...deposits].sort((a, b) => a.density - b.density)[0];
      const boost = Math.round((22 + Math.random() * 10) * 10) / 10;
      const prev = weakest.density;
      weakest.density = Math.round(clamp(weakest.density + boost, 5, 98) * 10) / 10;
      weakest.lastDelta = Math.round((weakest.density - prev) * 10) / 10;
      setTicker(`🛰️ PROSPECTION : Nouvelle veine profonde reliée à ${weakest.name} (+${weakest.lastDelta.toFixed(1)} % densité).`);
      addChronicle(`🛰️ Prospection géologique : extension de filon découverte sous ${weakest.name} (+${weakest.lastDelta.toFixed(1)} % densité).`, 'policy');
    }
    markMapDirty();
    updateAllHUD();
    renderDefconHubModal();
    return;
  }

  const dep = deposits.find(d => d.id === depositId);
  if (!dep) return;

  if (action === 'build_mine') {
    if ((dep.mineLevel || 0) >= 1) return;
    const cfg = URANIUM_MINE_LEVELS[1];
    const cost = getDiscountedNuclearCost(cfg.costBud, 'fissile');
    if (state.stats.bud < cost) return;
    SFX.click();
    state.stats.bud = clamp(state.stats.bud - cost);
    dep.mineLevel = 1;
    dep.active = true;
    if (mat.sourceMode === 'trade' && !findActiveUraniumSupplier()) {
      mat.sourceMode = 'domestic';
    }
    const yld = computeDepositMonthlyYield(dep, false);
    setTicker(`⛏️ MINE POSÉE : ${cfg.label} opérationnelle sur ${dep.name} (+${yld.toFixed(1)} u./m, -${cost} % Bud).`);
    addChronicle(`⛏️ Nouvelle mine d’uranium construite sur ${dep.name} (densité ${dep.density.toFixed(0)} %, +${yld.toFixed(1)} u./m).`, 'policy');
  } else if (action === 'upgrade_mine') {
    const nextLv = (dep.mineLevel || 0) + 1;
    const cfg = URANIUM_MINE_LEVELS[nextLv];
    if (!cfg || nextLv < 2 || nextLv > 3) return;
    const cost = getDiscountedNuclearCost(cfg.costBud, 'fissile');
    if (state.stats.bud < cost) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - cost);
    dep.mineLevel = nextLv;
    dep.active = true;
    const yld = computeDepositMonthlyYield(dep, false);
    setTicker(`⛏️ MINE AMÉLIORÉE : ${dep.name} passe en ${cfg.label} (+${yld.toFixed(1)} u./m, -${cost} % Bud).`);
    addChronicle(`⛏️ Extension minière sur ${dep.name} : ${cfg.label} opérationnel (+${yld.toFixed(1)} u./m).`, 'policy');
  } else if (action === 'toggle_mine') {
    if ((dep.mineLevel || 0) < 1) return;
    SFX.click();
    dep.active = !dep.active;
    setTicker(`⛏️ MINE ${dep.active ? 'ACTIVÉE' : 'EN VEILLE'} : ${dep.name} (${dep.active ? 'extraction reprise' : 'densité préservée'}).`);
  } else if (action === 'deep_drill') {
    if ((dep.mineLevel || 0) < 1 || (dep.drillsUsed || 0) >= 2 || dep.density >= 74) return;
    const cost = getDiscountedNuclearCost(5, 'fissile');
    if (state.stats.bud < cost) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - cost);
    const prev = dep.density;
    const gain = Math.round((20 + Math.random() * 10) * 10) / 10;
    dep.density = Math.round(clamp(prev + gain, 5, 96) * 10) / 10;
    dep.lastDelta = Math.round((dep.density - prev) * 10) / 10;
    dep.drillsUsed = (dep.drillsUsed || 0) + 1;
    setTicker(`🔩 FORAGE PROFOND : Nouvelle couche atteinte sur ${dep.name} (+${dep.lastDelta.toFixed(1)} % densité, -${cost} % Bud).`);
    addChronicle(`🔩 Forage profond sur ${dep.name} : densité portée à ${dep.density.toFixed(1)} % (+${dep.lastDelta.toFixed(1)} %).`, 'policy');
  } else {
    return;
  }

  markMapDirty();
  updateAllHUD();
  renderDefconHubModal();
}

function runNuclearMaterialsAction(act) {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) {
    showToast('Monde Dénucléarisé', 'Le développement nucléaire est interdit par les règles de cette campagne.', 'info', '🕊️');
    return;
  }
  const mat = ds.materials;
  const pNuke = getPlayerNuclearStatus();
  const cb = computeNuclearContractorBonuses();

  if (act === 'buy_uranium') {
    const cost = getDiscountedNuclearCost(4, 'fissile');
    if (state.stats.bud < cost || mat.uranium >= 96) return;
    SFX.click();
    state.stats.bud = clamp(state.stats.bud - cost);
    mat.uranium = clamp(Math.round((mat.uranium + 22) * 10) / 10, 0, 100);
    setTicker(`URANIUM : Achat stratégique de minerai livré (+22 u., -${cost} % Bud).`);
  } else if (act === 'sell_uranium') {
    if (typeof sellSurplusMaterial === 'function') {
      sellSurplusMaterial('uranium', 'lot', false);
    }
    return;
  } else if (act === 'upgrade_centrifuge') {
    const nextLv = mat.centrifugeLevel + 1;
    const cfg = CENTRIFUGE_LEVELS[nextLv];
    if (!cfg) return;
    const cost = getDiscountedNuclearCost(cfg.costBud, 'fissile');
    if (state.stats.bud < cost) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - cost);
    mat.centrifugeLevel = nextLv;
    if (nextLv === 1 && ds.programStage === 0 && !pNuke.isNativePower) {
      ds.programStage = 1;
    }
    if (nextLv >= 2) {
      ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure + (nextLv === 3 ? 16 : 9), 0, 100);
      adjustDefconTension(nextLv === 3 ? 4 : 2, true);
    }
    setTicker(`CENTRIFUGEUSES NIV. ${nextLv} : ${cfg.label} mises en service (-${cost} % Bud).`);
    addChronicle(`⚛️ Installations fissiles : ${cfg.label} opérationnelles.`, 'policy');
  } else if (act === 'build_plutonium') {
    if (mat.plutoniumPlant || mat.centrifugeLevel < 2) return;
    const cost = getDiscountedNuclearCost(18, 'fissile');
    if (state.stats.bud < cost) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - cost);
    mat.plutoniumPlant = true;
    ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure + 18, 0, 100);
    ds.armsRace.intensity = clamp(ds.armsRace.intensity + 8, 0, 100);
    adjustDefconTension(4, true);
    setTicker(`PLUTONIUM : Usine de retraitement Pu-239 inaugurée (-${cost} % Bud, production fissile accélérée).`);
    addChronicle('⚛️ Usine de retraitement au plutonium (Pu-239) mise en service.', 'policy');
  } else if (act === 'build_warhead') {
    if (!pNuke.hasDeterrence) return;
    const cost = getDiscountedNuclearCost(8, 'triad');
    const cap = Math.max(2, getPlayerTriadCapacity(ds));
    const totalPending = ds.warheads + ds.warheadQueue.length;
    if (state.stats.bud < cost || mat.fissileStock < 2 || totalPending >= cap + 4) return;
    SFX.war();
    state.stats.bud = clamp(state.stats.bud - cost);
    mat.fissileStock = Math.max(0, mat.fissileStock - 2);
    const buildTurns = Math.max(1, 2 - cb.buildSpeedup);
    ds.warheadQueue.push({ turnsLeft: buildTurns });
    ds.armsRace.intensity = clamp(ds.armsRace.intensity + 6, 0, 100);
    adjustDefconTension(2, true);
    setTicker(`ASSEMBLAGE D’OGIVE : Mise en chantier (-2 fissile, -${cost} % Bud, prête dans ${buildTurns} tour(s)).`);
  } else if (TRIAD_SPECS[act]) {
    if (!pNuke.hasDeterrence) return;
    const spec = TRIAD_SPECS[act];
    const cost = getDiscountedNuclearCost(spec.costBud, 'triad');
    if (state.stats.bud < cost) return;
    if (act === 'hypersonic') {
      if (ds.triad.hypersonicGlide) return;
      ds.triad.hypersonicGlide = true;
    } else {
      if ((ds.triad[spec.key] || 0) >= spec.max) return;
      ds.triad[spec.key] = (ds.triad[spec.key] || 0) + 1;
    }
    SFX.war();
    state.stats.bud = clamp(state.stats.bud - cost);
    ds.armsRace.intensity = clamp(ds.armsRace.intensity + (act === 'ssbn' || act === 'hypersonic' ? 9 : 5), 0, 100);
    adjustDefconTension(act === 'hypersonic' ? 4 : 2, true);
    spawnShockwave(state.playerId, '#38BDF8', 110);
    setTicker(`TRIADE STRATÉGIQUE : ${spec.label} déployé (-${cost} % Bud).`);
    addChronicle(`${spec.icon} Triade nucléaire : déploiement de ${spec.label}.`, 'war');
  }

  markMapDirty();
  updateAllHUD();
  renderDefconHubModal();
}

function runArmsRaceAction(actionId, targetId) {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return;
  const target = targetId && state.nations ? state.nations[targetId] : null;
  const aiEntry = targetId && ds.armsRace.aiArsenals ? ds.armsRace.aiArsenals[targetId] : null;

  if (actionId === 'iaea_inspection') {
    if (ds.inspectionCooldown > 0 || state.stats.bud < 3) return;
    SFX.diplomacy();
    state.stats.bud = clamp(state.stats.bud - 3);
    state.softPower = clamp(state.softPower + 4);
    ds.inspectionCooldown = 6;
    ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure - 28, 0, 100);
    ds.armsRace.intensity = clamp(ds.armsRace.intensity - 10, 0, 100);
    adjustDefconTension(-5);
    setTicker('📋 INSPECTION AIEA VOLONTAIRE : Pression internationale apaisée (-28 % AIEA, -5 Tension, +4 Rayonnement).');
    addChronicle('📋 Transparence AIEA : inspection internationale accueillie sur nos sites nucléaires.', 'diplomacy');
  } else if (actionId === 'intimidate' && target && aiEntry) {
    if (ds.intimidateCooldown > 0 || state.stats.bud < 4) return;
    const pDet = computePlayerDeterrenceProfile();
    if (!getPlayerNuclearStatus().hasDeterrence || pDet.score < 30) {
      showToast('Dissuasion insuffisante', 'Un arsenal nucléaire crédible est requis pour une démonstration de force.', 'warn', '☢️');
      return;
    }
    const targetEst = clamp(Math.round((aiEntry.stage >= 3 ? 25 : 0) + aiEntry.warheads * 3.8 + aiEntry.triadTier * 10 + (aiEntry.hypersonic ? 10 : 0)), 10, 100);
    const odds = clamp(Math.round(50 + (pDet.score - targetEst) * 0.9 + (pDet.secondStrikeReady ? 10 : 0)), 20, 88);
    state.stats.bud = clamp(state.stats.bud - 4);
    ds.intimidateCooldown = 5;
    ds.armsRace.rivalTargetId = targetId;

    if (Math.random() * 100 < odds) {
      SFX.war();
      aiEntry.freezeTurns = Math.max(aiEntry.freezeTurns || 0, 4);
      target.relWithPlayer = clamp((target.relWithPlayer ?? 50) - 8, 0, 100);
      state.softPower = clamp(state.softPower + 4);
      state.stats.arm = clamp(state.stats.arm + 3);
      adjustDefconTension(3, true);
      spawnShockwave(targetId, '#FF9F0A', 120);
      setTicker(`☢️ DISSUASION RÉUSSIE : ${target.name} recule face à votre posture (${odds} %) et gèle son expansion (4t).`);
      addChronicle(`☢️ Épreuve de dissuasion gagnée face à ${target.name} : son réarmement est gelé 4 mois.`, 'war');
    } else {
      SFX.bad();
      target.relWithPlayer = clamp((target.relWithPlayer ?? 50) - 16, 0, 100);
      target.hostileToPlayer = true;
      ds.armsRace.intensity = clamp(ds.armsRace.intensity + 12, 0, 100);
      adjustDefconTension(7, true);
      setTicker(`⚠️ ESCALADE STRATÉGIQUE : ${target.name} relève votre défi nucléaire (+12 % course armement, +7 Tension) !`);
      addChronicle(`⚠️ Intimidation ratée contre ${target.name} : escalade de la course à l’armement.`, 'danger');
    }
  } else if (actionId === 'sabotage' && target && aiEntry) {
    if (ds.sabotageCooldown > 0 || state.stats.bud < 6) return;
    const cb = computeNuclearContractorBonuses();
    const cyberScore = 18 + ((state.cyberDefense || 1) - 1) * 16 + cb.antiSabotage * 45;
    const odds = clamp(Math.round(32 + cyberScore * 0.52), 28, 88);
    state.stats.bud = clamp(state.stats.bud - 6);
    ds.sabotageCooldown = 6;

    if (Math.random() * 100 < odds) {
      SFX.cyber();
      if (aiEntry.stage < 3) {
        aiEntry.progress = Math.max(0, (aiEntry.progress || 0) - 45);
        aiEntry.freezeTurns = Math.max(aiEntry.freezeTurns || 0, 4);
        setTicker(`🕵️ SABOTAGE CYBER RÉUSSI : Les centrifugeuses de ${target.name} sont neutralisées (-45 % prog., gel 4m).`);
        addChronicle(`💻 Opération clandestine : le programme nucléaire de ${target.name} est gravement retardé.`, 'good');
      } else {
        aiEntry.warheads = Math.max(1, aiEntry.warheads - 1);
        aiEntry.freezeTurns = Math.max(aiEntry.freezeTurns || 0, 4);
        setTicker(`🕵️ SABOTAGE CYBER RÉUSSI : -1 ogive opérationnelle en ${target.name} et maintenance perturbée (4m).`);
        addChronicle(`💻 Cyber-sabotage réussi contre le complexe balistique de ${target.name} (-1 ogive).`, 'good');
      }
      spawnShockwave(targetId, '#38BDF8', 110);
    } else {
      SFX.bad();
      target.relWithPlayer = clamp((target.relWithPlayer ?? 50) - 22, 0, 100);
      target.hostileToPlayer = true;
      adjustDefconTension(6, true);
      ds.armsRace.intensity = clamp(ds.armsRace.intensity + 8, 0, 100);
      setTicker(`🚨 AGENT DÉMASQUÉ : Le sabotage contre ${target.name} échoue ! Crise diplomatique (+6 Tension).`);
      addChronicle(`🚨 Sabotage nucléaire démasqué en ${target.name} : représailles diplomatiques !`, 'danger');
    }
  } else if (actionId === 'bilateral_freeze' && target && aiEntry) {
    const atWar = (state.wars || []).some(w => !w.isAIvsAI && (w.attacker === targetId || w.defender === targetId));
    if (atWar || aiEntry.freezeTurns > 0 || state.stats.bud < 4) return;
    const rel = target.relWithPlayer ?? 50;
    const odds = clamp(Math.round(38 + (rel - 40) * 0.75 + (state.softPower || 40) * 0.35), 22, 90);
    state.stats.bud = clamp(state.stats.bud - 4);
    if (Math.random() * 100 < odds) {
      SFX.diplomacy();
      aiEntry.freezeTurns = 6;
      target.relWithPlayer = clamp(rel + 10, 0, 100);
      state.softPower = clamp(state.softPower + 4);
      ds.armsRace.intensity = clamp(ds.armsRace.intensity - 14, 0, 100);
      adjustDefconTension(-8);
      spawnShockwave(targetId, '#30D158', 110);
      setTicker(`🤝 MORATOIRE BILATÉRAL : ${target.name} accepte un gel des arsenaux pour 6 mois (-8 Tension, -14 % course).`);
      addChronicle(`🤝 Accord bilatéral de gel nucléaire signé avec ${target.name} (6 mois).`, 'diplomacy');
    } else {
      SFX.bad();
      setTicker(`❌ REFUS DIPLOMATIQUE : ${target.name} rejette votre proposition de gel nucléaire.`);
      showToast('Proposition rejetée', `${target.name} refuse de geler son arsenal (améliorez vos relations ou votre Rayonnement).`, 'warn', '🤝');
    }
  }

  markMapDirty();
  updateAllHUD();
  renderDefconHubModal();
}

function runDefconStrategicAction(actionId) {
  const ds = ensureDefconSystem();
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (actionId === 'hotline') {
    if (ds.hotlineCooldown > 0 || state.stats.bud < 5 || state.softPower < 5) return;
    SFX.diplomacy();
    state.stats.bud = clamp(state.stats.bud - 5);
    state.softPower = clamp(state.softPower - 3);
    ds.hotlineCooldown = 6;
    ds.crisisCountdown = 0;
    adjustDefconTension(-14);
    spawnShockwave(state.playerId, '#30D158', 110);
    const msg = '☎️ TÉLÉPHONE ROUGE : Sommet bilatéral d’urgence activé (-14 Tension DEFCON).';
    setTicker(msg);
    addChronicle(msg, 'diplomacy');
  } else if (actionId === 'treaty') {
    const inPlayerWar = state.wars.some(w => !w.isAIvsAI);
    if (ds.treatyCooldown > 0 || state.defcon < 3 || inPlayerWar || state.stats.bud < 4) return;
    SFX.good();
    state.stats.bud = clamp(state.stats.bud - 4);
    state.softPower = clamp(state.softPower + 6);
    ds.treatyCooldown = 12;
    ds.treatyActiveTurns = 6;
    ds.armsRace.intensity = clamp(ds.armsRace.intensity - 16, 0, 100);
    adjustDefconTension(-10);
    spawnShockwave(state.playerId, '#38BDF8', 115);
    const msg = '📜 TRAITÉ START SIGNÉ : -10 Tension immédiate, -16 % course à l’armement, -2,5/m pendant 6 tours (+6 Rayonnement).';
    setTicker(msg);
    addChronicle(msg, 'diplomacy');
  } else if (actionId === 'drill') {
    if (ds.drillCooldown > 0 || state.stats.bud < 4) return;
    SFX.war();
    state.stats.bud = clamp(state.stats.bud - 4);
    state.stats.arm = clamp(state.stats.arm + 6);
    ds.drillCooldown = 8;
    ds.deterrenceDrillTurns = 4;
    ds.armsRace.intensity = clamp(ds.armsRace.intensity + 6, 0, 100);
    adjustDefconTension(4, true);
    spawnShockwave(state.playerId, '#FF9F0A', 120);
    const msg = '🚀 EXERCICE DE DISSUASION : +6 % Armée, +8 pts Dissuasion & coalitions IA dissuadées 4 tours (+4 Tension).';
    setTicker(msg);
    addChronicle(msg, 'war');
  } else if (actionId === 'toggle_umbrella') {
    if (noNukes) return;
    const det = computePlayerDeterrenceProfile();
    if (!ds.umbrella.active) {
      if (!getPlayerNuclearStatus().hasDeterrence || det.score < 42) {
        showToast('Dissuasion ≥ 42 requise', 'Renforcez vos ogives ou votre triade avant d’étendre un Parapluie Nucléaire à vos alliés.', 'warn', '🛡️');
        return;
      }
      SFX.diplomacy();
      ds.umbrella.active = true;
      const cnt = getNuclearUmbrellaProtectedIds().length;
      state.softPower = clamp(state.softPower + 4);
      setTicker(`🛡️ PARAPLUIE NUCLÉAIRE ACTIVÉ : ${cnt} allié(s) et membre(s) du bloc placés sous votre protection stratégique.`);
      addChronicle(`🛡️ Parapluie Nucléaire étendu à ${cnt} nation(s) alliée(s).`, 'diplomacy');
    } else {
      SFX.click();
      ds.umbrella.active = false;
      setTicker('🛡️ PARAPLUIE NUCLÉAIRE RETIRÉ : Votre dissuasion redevient strictement nationale.');
      addChronicle('🛡️ Retrait du Parapluie Nucléaire allié.', 'policy');
    }
  } else if (actionId === 'program') {
    if (noNukes) {
      showToast('Traité Mondial Dénucléarisé', 'Le programme nucléaire souverain est interdit par les règles de cette campagne.', 'info', '🕊️');
      return;
    }
    const st = getPlayerNuclearStatus();
    if (st.isNativePower || ds.programStage >= 3 || ds.programCooldown > 0) return;
    const nextStage = ds.programStage + 1;
    const cfg = NUCLEAR_PROGRAM_STAGES[nextStage];
    if (!cfg) return;
    const cost = getDiscountedNuclearCost(cfg.costBud, 'fissile');
    if (state.stats.bud < cost) return;
    if (ds.materials.enrichedPct < cfg.minEnrich || ds.materials.fissileStock < cfg.minFissile) {
      showToast('Prérequis fissiles manquants', `Il faut ≥ ${cfg.minEnrich} % d’enrichissement et ${cfg.minFissile} unité(s) fissile(s) pour lancer l’étape ${nextStage}/3.`, 'warn', '⚛️');
      return;
    }

    state.stats.bud = clamp(state.stats.bud - cost);
    if (cfg.minFissile > 0) {
      ds.materials.fissileStock = Math.max(0, ds.materials.fissileStock - cfg.minFissile);
    }
    ds.programStage = nextStage;
    ds.programCooldown = 3;
    if (nextStage === 1 && ds.materials.centrifugeLevel < 1) ds.materials.centrifugeLevel = 1;
    if (nextStage === 2 && ds.materials.centrifugeLevel < 2) ds.materials.centrifugeLevel = 2;

    const tensionBump = nextStage === 1 ? 4 : nextStage === 2 ? 7 : 11;
    adjustDefconTension(tensionBump, true);
    ds.armsRace.intensity = clamp(ds.armsRace.intensity + nextStage * 6, 0, 100);
    ds.armsRace.iaeaPressure = clamp(ds.armsRace.iaeaPressure + nextStage * 10, 0, 100);

    const detected = Math.random() < cfg.risk;
    if (detected) {
      ds.programDetected = true;
      addThreatLevel(nextStage * 7, 'prolifération nucléaire détectée');
      applyDiplomaticMapFX({ US: -12 * nextStage, CN: -7 * nextStage, RU: -5 * nextStage });
      state.softPower = clamp(state.softPower - (5 + nextStage * 3));
      showToast('🕵️ Programme nucléaire détecté !', `Les renseignements étrangers exposent l’étape ${nextStage}/3 : sanctions diplomatiques et +${tensionBump} Tension.`, 'danger', '☢️', 5500);
    }
    if (nextStage === 3) {
      ds.warheads = Math.max(2, ds.warheads);
      ds.triad.landSilos = Math.max(1, ds.triad.landSilos);
      SFX.nuke();
      spawnShockwave(state.playerId, '#FACC15', 145);
      const msg = `☢️ DISSUASION NATIONALE OPÉRATIONNELLE : ${getPlayerDisplayName()} rejoint le Club Nucléaire (2 ogives + 1 Silo ICBM) !`;
      setTicker(msg);
      addChronicle(msg, 'nuke');
      publishNewsArticle(
        'PROLIFÉRATION NUCLÉAIRE',
        `${getPlayerDisplayName()} réalise son premier essai nucléaire souverain`,
        `L’explosion souterraine confirme l’entrée de ${getPlayerDisplayName()} dans le club nucléaire mondial, bouleversant l’équilibre stratégique (DEFCON ${state.defcon}).`,
        true
      );
    } else {
      SFX.cyber();
      spawnShockwave(state.playerId, '#F97316', 100);
      const msg = `⚛️ PROGRAMME NUCLÉAIRE (Étape ${nextStage}/3) : ${cfg.label} lancé (-${cost} % Bud, +${tensionBump} Tension).`;
      setTicker(msg);
      addChronicle(msg, 'policy');
    }
  }
  markMapDirty();
  updateAllHUD();
  renderDefconHubModal();
}

// ============================================================================
// Espionnage Industriel : Sabotage Chaînes Nucléaires & Vol de Brevets Tech
// ============================================================================

const INDUSTRIAL_TECH_RIVALS = [
  'US', 'CN', 'RU', 'DE', 'JP', 'KR', 'UK', 'FR', 'IN', 'IL', 'TW',
  'IR', 'PK', 'KP', 'SA', 'TR', 'BR', 'CA', 'AU', 'SE', 'CH', 'NL'
];

function getPlayerCyberPct() {
  return clamp(18 + ((state.cyberDefense || 1) - 1) * 16, 18, 82);
}

function getEspionageMonthlyIntelRate(dsOverride, cbOverride) {
  const ds = dsOverride || ensureDefconSystem();
  const cb = cbOverride || computeNuclearContractorBonuses();
  const cyberLv = clamp(Number(state.cyberDefense || 1), 1, 5);
  let cellLevels = 0;
  const cells = (ds.espionage && ds.espionage.cells) || {};
  for (const k in cells) {
    if (cells[k] && state.nations && state.nations[k] && !isNationConquered(state.nations[k])) {
      cellLevels += cells[k].level || 1;
    }
  }
  const hasTechCorp = cb.activeCompanies.some(c => c.sectorKey === 'tech' || c.sectorKey === 'defense');
  return Math.min(20, 3 + cyberLv * 2 + Math.min(9, cellLevels * 2) + (hasTechCorp ? 3 : 0));
}

function pickStealablePatentForTarget(targetId) {
  const rawDone = (state.research && Array.isArray(state.research.completed)) ? state.research.completed : [];
  const done = typeof normalizeCompletedResearchList === 'function' ? normalizeCompletedResearchList(rawDone) : rawDone;
  const doneSet = new Set(done);
  const active = (state.research && state.research.active) || null;
  const allDefs = typeof RESEARCH_TECHS_DEF !== 'undefined' && Array.isArray(RESEARCH_TECHS_DEF) ? RESEARCH_TECHS_DEF : [];
  const ds = ensureDefconSystem();
  const stolenIds = new Set(
    ((ds.espionage && Array.isArray(ds.espionage.stolenPatents)) ? ds.espionage.stolenPatents : [])
      .map(p => (p && p.techId ? (typeof normalizeResearchTechId === 'function' ? normalizeResearchTechId(p.techId) : p.techId) : ''))
      .filter(Boolean)
  );

  // 1. Si une recherche R&D est en cours, on peut dérober des brevets accélérateurs directs
  if (active && active.id) {
    const activeCanon = typeof normalizeResearchTechId === 'function' ? normalizeResearchTechId(active.id) : active.id;
    const actDef = allDefs.find(t => t.id === activeCanon);
    if (actDef) {
      return {
        mode: 'accelerate_active',
        tech: actDef,
        label: `${actDef.icon} ${actDef.name} (Accélération -3 mois)`,
        summary: `Données R&D critiques pour achever ${actDef.name}`
      };
    }
  }

  const isExclusiveBlocked = (t) => Array.isArray(t.exclusiveWith) && t.exclusiveWith.some(exId => doneSet.has(exId));
  const prereqsMet = (t) => {
    const reqs = Array.isArray(t.prerequisites) ? t.prerequisites : (t.req ? [t.req] : []);
    return reqs.every(r => doneSet.has(r));
  };

  const preferDefense = ['US', 'RU', 'IL', 'KP', 'PK', 'IR', 'TR'].includes(targetId);
  const preferIndustry = ['CN', 'DE', 'JP', 'KR', 'TW', 'NL', 'CH'].includes(targetId);
  const preferSpace = ['US', 'CN', 'RU', 'FR', 'IN', 'JP'].includes(targetId);
  const matchesRivalBranch = (t) => {
    const br = t.branch || t.pillar;
    if (preferDefense && (br === 'defense' || br === 'cyber' || br === 'military')) return true;
    if (preferIndustry && (br === 'industry' || br === 'energy' || br === 'society' || br === 'economic')) return true;
    if (preferSpace && br === 'space') return true;
    return false;
  };

  // 2. Brevet de réduction (-25 % coût & durée) sur une technologie de palier 2-5 non encore détenue ni déjà brevetée
  const blueprintPool = allDefs.filter(t => !doneSet.has(t.id) && !isExclusiveBlocked(t) && !stolenIds.has(t.id) && (t.tier || 1) >= 2);
  // 3. Déblocage direct possible sur les paliers 1-2 dont les prérequis sont remplis
  const unlockableLow = allDefs.filter(t => !doneSet.has(t.id) && !isExclusiveBlocked(t) && prereqsMet(t) && (t.tier || 1) <= 2);

  if (unlockableLow.length > 0 && ((state.turn || 1) % 2 === 1 || blueprintPool.length === 0)) {
    let pick = unlockableLow.find(matchesRivalBranch);
    if (!pick) {
      const seed = (String(targetId).charCodeAt(0) + (state.turn || 1)) % unlockableLow.length;
      pick = unlockableLow[seed];
    }
    return {
      mode: 'unlock_tech',
      tech: pick,
      label: `${pick.icon} ${pick.name} (Déblocage direct)`,
      summary: `Brevet complet : ${pick.fxText}`
    };
  }

  if (blueprintPool.length > 0) {
    const preferred = blueprintPool.filter(matchesRivalBranch);
    const pool = preferred.length > 0 ? preferred : blueprintPool;
    const seed = (String(targetId).charCodeAt(0) + (state.turn || 1) * 3) % pool.length;
    const pick = pool[seed];
    return {
      mode: 'patent_blueprint',
      tech: pick,
      label: `${pick.icon} Brevet ${pick.name} (-25 % coût & durée)`,
      summary: `Plans industriels dérobés : -25 % coût budgétaire et durée de recherche pour ${pick.name}`
    };
  }

  // 4. Si tout l'arbre R&D est déjà maîtrisé, vol de brevet industriel propriétaire pour un champion
  return {
    mode: 'corporate_patent',
    tech: null,
    label: '🧬 Brevet Industriel Propriétaire (+35 % Tech Champion & +4 % PIB)',
    summary: 'Procédé de fabrication de pointe transféré à votre champion national'
  };
}

function getIndustrialEspionageTargets() {
  const ds = ensureDefconSystem();
  const esp = ds.espionage;
  const aiMap = (ds.armsRace && ds.armsRace.aiArsenals) || {};
  const idSet = new Set(INDUSTRIAL_TECH_RIVALS);
  if (state.playerId) idSet.add(state.playerId);
  for (const k in aiMap) idSet.add(k);
  if (esp.cells) {
    for (const k in esp.cells) idSet.add(k);
  }

  const cb = computeNuclearContractorBonuses();
  const pNuke = getPlayerNuclearStatus();
  const list = [];
  idSet.forEach(id => {
    const n = state.nations && state.nations[id];
    const def = COUNTRIES_MAP && COUNTRIES_MAP[id];
    if (!n || !def || isNationConquered(n)) return;
    const isPlayer = id === state.playerId;
    if (isPlayer) {
      const hasNuclearChain = Boolean(pNuke.hasDeterrence || pNuke.stage >= 1 || pNuke.warheads > 0);
      const eco = Math.round(state.stats?.pib ?? n.economy ?? 50);
      const cyberLv = state.cyberDefense || 1;
      const counterIntel = clamp(Math.round(30 + eco * 0.32 + cyberLv * 6 + Math.round((cb.antiSabotage || 0) * 28) + (hasNuclearChain ? 10 : 0)), 35, 96);
      list.push({
        id,
        isPlayer: true,
        name: typeof getPlayerDisplayName === 'function' ? getPlayerDisplayName() : (n.name || def.name),
        tier: def.tier || 'grande',
        eco,
        rel: 100,
        isHostile: false,
        hasNuclearChain,
        ai: {
          stage: pNuke.hasDeterrence ? 3 : (pNuke.stage || 0),
          warheads: pNuke.warheads || 0,
          triadTier: pNuke.triadTier || 0,
          hypersonic: Boolean(pNuke.hypersonic),
          progress: Math.round(pNuke.progress || 0),
          freezeTurns: 0
        },
        cell: null,
        counterIntel,
        cyberLv,
        patent: null
      });
      return;
    }
    const ai = aiMap[id] || null;
    const hasNuclearChain = Boolean(ai && (ai.stage >= 1 || ai.warheads > 0));
    const cell = esp.cells[id] || null;
    const eco = n.economy || 45;
    const counterIntel = clamp(Math.round(30 + eco * 0.36 + (hasNuclearChain ? 12 : 0) + (def.tier === 'superpuissance' ? 12 : def.tier === 'grande' ? 6 : 0)), 32, 86);
    const rel = n.relWithPlayer ?? 50;
    const patent = pickStealablePatentForTarget(id);
    list.push({
      id,
      isPlayer: false,
      name: n.name || def.name,
      tier: def.tier || 'moyenne',
      eco,
      rel,
      isHostile: Boolean(n.hostileToPlayer) || rel < 40,
      hasNuclearChain,
      ai,
      cell,
      counterIntel,
      patent
    });
  });

  list.sort((a, b) => {
    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    const sa = (a.cell ? 40 : 0) + (a.hasNuclearChain ? 25 : 0) + (a.isHostile ? 15 : 0) + a.eco * 0.2;
    const sb = (b.cell ? 40 : 0) + (b.hasNuclearChain ? 25 : 0) + (b.isHostile ? 15 : 0) + b.eco * 0.2;
    return sb - sa;
  });
  return list;
}

function computeEspionageOpOdds(target, opDifficulty) {
  const ds = ensureDefconSystem();
  const esp = ds.espionage;
  const cb = computeNuclearContractorBonuses();
  const cyberPct = getPlayerCyberPct();
  const cellBonus = target && target.cell ? target.cell.level * 14 : 0;
  const techBonus = Math.round(cb.antiSabotage * 30);
  const heatPen = Math.round((esp.heat || 0) * 0.28);
  const counterPen = target ? Math.round((target.counterIntel - 45) * 0.55) : 0;
  const successOdds = clamp(Math.round(44 + cyberPct * 0.28 + cellBonus + techBonus - counterPen - heatPen - opDifficulty), 18, 92);
  const exposeRisk = clamp(Math.round(18 + (esp.heat || 0) * 0.32 + counterPen * 0.45 - cellBonus * 0.45 - techBonus * 0.4 + opDifficulty * 0.4), 8, 78);
  return { successOdds, exposeRisk };
}

function recordEspionageLog(ds, entry) {
  if (!ds.espionage) return;
  if (!Array.isArray(ds.espionage.opsLog)) ds.espionage.opsLog = [];
  ds.espionage.opsLog.unshift({
    turn: state.turn || 1,
    date: typeof formatDate === 'function' ? formatDate(state.turn || 1) : `Tour ${state.turn || 1}`,
    targetId: entry.targetId || '',
    targetName: entry.targetName || '',
    opLabel: entry.opLabel || 'Opération',
    success: Boolean(entry.success),
    exposed: Boolean(entry.exposed),
    summary: entry.summary || ''
  });
  if (ds.espionage.opsLog.length > 12) ds.espionage.opsLog.pop();
}

function processIndustrialEspionageMonthly(ds, cb) {
  const esp = ds.espionage;
  if (!esp) return;
  if (esp.opCooldown > 0) esp.opCooldown--;

  // Nettoyer cellules de nations conquises
  for (const nid in esp.cells) {
    if (!state.nations || !state.nations[nid] || isNationConquered(state.nations[nid])) {
      delete esp.cells[nid];
    }
  }

  // Génération mensuelle de renseignement industriel
  const rate = getEspionageMonthlyIntelRate(ds, cb);
  esp.intelPoints = clamp((esp.intelPoints || 0) + rate, 0, 100);

  // Refroidissement progressif du niveau d'alerte contre-espionnage
  if (esp.heat > 0) {
    esp.heat = Math.max(0, esp.heat - 4);
  }

  // Si heat très élevé (≥ 72 %), risque de démantèlement d'une cellule dormante
  const cellIds = Object.keys(esp.cells || {});
  if (esp.heat >= 72 && cellIds.length > 0 && state.turn % 2 === 0 && Math.random() < 0.28) {
    const victimId = cellIds.sort((a, b) => (esp.cells[a].cover || 50) - (esp.cells[b].cover || 50))[0];
    const vn = state.nations && state.nations[victimId];
    delete esp.cells[victimId];
    esp.heat = Math.max(30, esp.heat - 18);
    if (vn) {
      vn.relWithPlayer = clamp((vn.relWithPlayer ?? 50) - 12, 0, 100);
      addChronicle(`🚨 RÉSEAU DÉMANTELÉ : Le contre-espionnage de ${vn.name} a neutralisé notre cellule industrielle !`, 'danger');
      showToast('🚨 Cellule démantelée !', `${vn.name} a démasqué votre réseau d’espionnage (alerte trop élevée). Utilisez le Brouillage.`, 'danger', '🕵️', 5000);
    }
  }
}

function runIndustrialEspionageAction(actionId, targetId) {
  const ds = ensureDefconSystem();
  const esp = ds.espionage;
  const targets = getIndustrialEspionageTargets();
  const target = targets.find(t => t.id === (targetId || esp.selectedTargetId)) || targets[0] || null;
  const nation = target && state.nations ? state.nations[target.id] : null;

  if (actionId === 'select_target' && targetId) {
    SFX.click();
    esp.selectedTargetId = targetId;
    renderDefconHubModal();
    return;
  }

  if (actionId === 'clear_heat') {
    if (esp.heat <= 0 || state.stats.bud < 3 || esp.intelPoints < 12) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - 3);
    esp.intelPoints = Math.max(0, esp.intelPoints - 12);
    esp.heat = Math.max(0, esp.heat - 32);
    for (const k in esp.cells) {
      if (esp.cells[k]) esp.cells[k].cover = clamp((esp.cells[k].cover || 60) + 20, 10, 100);
    }
    setTicker('🧹 CONTRE-MESURES : Pistes numériques brouillées (-32 % Alerte Contre-Espionnage, couverture des cellules renforcée).');
    recordEspionageLog(ds, { targetId: state.playerId, targetName: 'Réseau global', opLabel: 'Brouillage', success: true, exposed: false, summary: 'Alerte contre-espionnage réduite de 32 % et couvertures renouvelées.' });
    updateAllHUD();
    renderDefconHubModal();
    return;
  }

  if (!target || !nation) return;

  // Actions défensives & contre-espionnage sur le territoire national du joueur
  if (target.isPlayer) {
    if (actionId === 'audit_counterintel') {
      if (esp.opCooldown > 0 || state.stats.bud < 4 || esp.intelPoints < 14) return;
      SFX.cyber();
      state.stats.bud = clamp(state.stats.bud - 4);
      esp.intelPoints = Math.max(0, esp.intelPoints - 14);
      esp.opCooldown = 1;
      esp.heat = Math.max(0, (esp.heat || 0) - 24);
      for (const k in esp.cells) {
        if (esp.cells[k]) esp.cells[k].cover = clamp((esp.cells[k].cover || 60) + 12, 10, 100);
      }
      state.stats.pop = clamp((state.stats.pop || 50) + 2);
      const msg = `🛡️ CONTRE-ESPIONNAGE (${target.name}) : Chasse aux taupes réussie (-24 % Alerte, couvertures +12 %, sécurité nationale renforcée).`;
      setTicker(msg);
      addChronicle(msg, 'good');
      recordEspionageLog(ds, { targetId: target.id, targetName: target.name, opLabel: 'Audit Contre-Espionnage', success: true, exposed: false, summary: 'Réseaux étrangers neutralisés, alerte -24 % et couverture des cellules +12 %.' });
      updateAllHUD();
      renderDefconHubModal();
      return;
    }
    if (actionId === 'harden_cyber') {
      if (esp.opCooldown > 0 || state.stats.bud < 6 || esp.intelPoints < 18) return;
      SFX.cyber();
      state.stats.bud = clamp(state.stats.bud - 6);
      esp.intelPoints = Math.max(0, esp.intelPoints - 18);
      esp.opCooldown = 1;
      const prevLv = state.cyberDefense || 1;
      let summary = '';
      if (prevLv < 5) {
        state.cyberDefense = prevLv + 1;
        summary = `Cyber-défense nucléaire portée au Niv. ${state.cyberDefense}/5 (+6 % contre-espionnage, +Intel/mois).`;
      } else {
        esp.heat = Math.max(0, (esp.heat || 0) - 18);
        ds.materials.enrichmentPct = clamp((ds.materials.enrichmentPct || 0) + 6, 0, 100);
        summary = `Cyber-défense déjà maximale (Niv. 5/5) : durcissement des systèmes SCADA (-18 % alerte, +6 % enrichissement sécurisé).`;
      }
      setTicker(`🔐 DURCISSEMENT CYBER (${target.name}) : ${summary}`);
      addChronicle(`🔐 ${target.name} : ${summary}`, 'good');
      recordEspionageLog(ds, { targetId: target.id, targetName: target.name, opLabel: 'Durcissement Cyber', success: true, exposed: false, summary });
      updateAllHUD();
      renderDefconHubModal();
      return;
    }
    if (actionId === 'protect_patents') {
      if (esp.opCooldown > 0 || state.stats.bud < 5 || esp.intelPoints < 20) return;
      SFX.good();
      state.stats.bud = clamp(state.stats.bud - 5);
      esp.intelPoints = Math.max(0, esp.intelPoints - 20);
      esp.opCooldown = 1;
      state.stats.pib = clamp((state.stats.pib || 50) + 3);
      let extra = '+3 % PIB';
      if (ds.materials && !(state.campaignRules && state.campaignRules.noNukes)) {
        ds.materials.enrichmentPct = clamp((ds.materials.enrichmentPct || 0) + 12, 0, 100);
        extra += ', +12 % enrichissement U-235';
      }
      if (state.corporate && Array.isArray(state.corporate.companies) && state.corporate.companies.length > 0) {
        const bestCorp = state.corporate.companies[0];
        if (bestCorp) bestCorp.size = clamp((bestCorp.size || 50) + 5, 10, 100);
      }
      const summary = `Brevets stratégiques de ${target.name} sanctuarisés (${extra}).`;
      setTicker(`🧬 SANCTUARISATION R&D : ${summary}`);
      addChronicle(`🧬 ${summary}`, 'good');
      recordEspionageLog(ds, { targetId: target.id, targetName: target.name, opLabel: 'Sanctuarisation Brevets', success: true, exposed: false, summary });
      updateAllHUD();
      renderDefconHubModal();
      return;
    }
    if (actionId === 'honeypot_deception') {
      if (esp.opCooldown > 0 || state.stats.bud < 4 || esp.intelPoints < 16) return;
      SFX.cyber();
      state.stats.bud = clamp(state.stats.bud - 4);
      esp.intelPoints = clamp(esp.intelPoints - 16 + 24, 0, 100);
      esp.opCooldown = 1;
      esp.heat = Math.max(0, (esp.heat || 0) - 18);
      const rivalTargets = targets.filter(t => !t.isPlayer && t.hasNuclearChain && t.ai);
      let rivalNote = '';
      if (rivalTargets.length > 0) {
        const fooled = rivalTargets[0];
        fooled.ai.freezeTurns = Math.max(fooled.ai.freezeTurns || 0, 3);
        rivalNote = ` et piège ${fooled.name} (programme ralenti 3 mois)`;
      }
      const summary = `Intoxication stratégique réussie : +8 Intel net, -18 % Alerte${rivalNote}.`;
      setTicker(`🎭 OPÉRATION INTOX (${target.name}) : ${summary}`);
      addChronicle(`🎭 ${target.name} : ${summary}`, 'policy');
      recordEspionageLog(ds, { targetId: target.id, targetName: target.name, opLabel: 'Opération Intox', success: true, exposed: false, summary });
      updateAllHUD();
      renderDefconHubModal();
      return;
    }
    return;
  }

  if (actionId === 'plant_cell') {
    const curLv = target.cell ? target.cell.level : 0;
    if (curLv >= 3) return;
    const costBud = curLv === 0 ? 4 : curLv === 1 ? 6 : 8;
    const costIntel = curLv === 0 ? 10 : curLv === 1 ? 18 : 26;
    if (state.stats.bud < costBud || esp.intelPoints < costIntel) return;
    SFX.cyber();
    state.stats.bud = clamp(state.stats.bud - costBud);
    esp.intelPoints = Math.max(0, esp.intelPoints - costIntel);
    esp.cells[target.id] = {
      level: curLv + 1,
      cover: clamp((target.cell ? target.cell.cover : 82) + 6, 40, 100),
      plantedTurn: state.turn || 1
    };
    esp.heat = clamp(esp.heat + 6, 0, 100);
    setTicker(`🕸️ INFILTRATION : Cellule industrielle Niv. ${curLv + 1}/3 opérationnelle en ${target.name} (+14 % succès opérations).`);
    addChronicle(`🕵️ Cellule d’espionnage industriel (Niv. ${curLv + 1}/3) implantée en ${target.name}.`, 'policy');
    recordEspionageLog(ds, { targetId: target.id, targetName: target.name, opLabel: `Cellule Niv.${curLv + 1}`, success: true, exposed: false, summary: `Infiltration renforcée en ${target.name} (+14 % réussite, +2 Intel/m).` });
    updateAllHUD();
    renderDefconHubModal();
    return;
  }

  // Opérations clandestines majeures (sabotage chaîne nucléaire ou vol de brevets)
  if (esp.opCooldown > 0) {
    showToast('Opération en rechargement', 'Vos équipes clandestines se repositionnent (1 tour de délai entre deux missions majeures).', 'info', '🕵️');
    return;
  }

  const OP_CONFIG = {
    sabotage_centrifuges: { label: 'Ver Stuxnet (Centrifugeuses)', costBud: 5, costIntel: 20, diff: 6, needsNuclear: true },
    sabotage_fissile: { label: 'Rupture Chaîne Fissile', costBud: 6, costIntel: 22, diff: 10, needsNuclear: true },
    sabotage_triad: { label: 'Sabotage Vecteurs & Silos', costBud: 7, costIntel: 26, diff: 15, needsNuclear: true },
    steal_patent: { label: 'Vol de Brevet R&D', costBud: 5, costIntel: 24, diff: 8, needsNuclear: false },
    steal_blueprint: { label: 'Vol Plans Nucléaires', costBud: 5, costIntel: 20, diff: 10, needsNuclear: true }
  };

  const cfg = OP_CONFIG[actionId];
  if (!cfg) return;
  if (cfg.needsNuclear && (!target.hasNuclearChain || !target.ai || (state.campaignRules && state.campaignRules.noNukes))) return;
  if (state.stats.bud < cfg.costBud || esp.intelPoints < cfg.costIntel) return;

  const { successOdds, exposeRisk } = computeEspionageOpOdds(target, cfg.diff);
  state.stats.bud = clamp(state.stats.bud - cfg.costBud);
  esp.intelPoints = Math.max(0, esp.intelPoints - cfg.costIntel);
  esp.opCooldown = 1;

  const succeeded = Math.random() * 100 < successOdds;
  const exposed = Math.random() * 100 < (succeeded ? Math.round(exposeRisk * 0.6) : exposeRisk);
  esp.heat = clamp(esp.heat + (exposed ? 22 : 8), 0, 100);
  if (esp.cells[target.id]) {
    esp.cells[target.id].cover = Math.max(15, (esp.cells[target.id].cover || 75) - (exposed ? 28 : 10));
  }

  let summary = '';

  if (succeeded) {
    SFX.cyber();
    spawnShockwave(target.id, '#38BDF8', 115);

    if (actionId === 'sabotage_centrifuges') {
      const ai = target.ai;
      if (ai.stage < 3) {
        ai.progress = Math.max(0, (ai.progress || 0) - 55);
        ai.freezeTurns = Math.max(ai.freezeTurns || 0, 5);
        summary = `Cascades de centrifugeuses de ${target.name} détruites (-55 % progression, gel 5 mois).`;
      } else {
        ai.warheads = Math.max(1, (ai.warheads || 1) - 1);
        ai.freezeTurns = Math.max(ai.freezeTurns || 0, 5);
        summary = `Ver Stuxnet actif en ${target.name} : -1 ogive en maintenance, production gelée 5 mois.`;
      }
      addChronicle(`🌀 ESPIONNAGE INDUSTRIEL : ${summary}`, 'good');
      setTicker(`🌀 SABOTAGE CENTRIFUGEUSES : ${summary}`);
    } else if (actionId === 'sabotage_fissile') {
      const ai = target.ai;
      ai.freezeTurns = Math.max(ai.freezeTurns || 0, 8);
      if (ai.stage < 3) ai.progress = Math.max(0, (ai.progress || 0) - 30);
      nation.economy = clamp((nation.economy || 45) - 5, 8, 98);
      ds.armsRace.intensity = clamp((ds.armsRace.intensity || 20) - 10, 0, 100);
      summary = `Chaîne uranium/plutonium de ${target.name} rompue : gel nucléaire 8 mois, -5 % Éco adverse, -10 % Course armement.`;
      addChronicle(`⛏️ RUPTURE CHAÎNE FISSILE : ${summary}`, 'good');
      setTicker(`⛏️ CHAÎNE FISSILE SABOTÉE : ${summary}`);
    } else if (actionId === 'sabotage_triad') {
      const ai = target.ai;
      if (ai.hypersonic) {
        ai.hypersonic = false;
        summary = `Firmwares hypersoniques de ${target.name} corrompus : capacité MIRV neutralisée !`;
      } else if (ai.triadTier > 1) {
        ai.triadTier = Math.max(1, ai.triadTier - 1);
        summary = `Systèmes de guidage de ${target.name} sabotés : Triade dégradée (${ai.triadTier}/3) !`;
      } else {
        ai.warheads = Math.max(1, (ai.warheads || 1) - 1);
        summary = `Silos stratégiques de ${target.name} mis hors service (-1 ogive opérationnelle) !`;
      }
      nation.army = clamp((nation.army || 45) - 5, 10, 98);
      ai.freezeTurns = Math.max(ai.freezeTurns || 0, 4);
      addChronicle(`🚀 SABOTAGE TRIADE : ${summary}`, 'good');
      setTicker(`🚀 VECTEURS SABOTÉS : ${summary}`);
    } else if (actionId === 'steal_patent') {
      const pat = target.patent || pickStealablePatentForTarget(target.id);
      if (pat.mode === 'accelerate_active' && state.research && state.research.active) {
        const td = pat.tech;
        state.research.active.monthsLeft = Math.max(0, (state.research.active.monthsLeft || 1) - 3);
        if (state.research.active.monthsLeft <= 0 && td) {
          if (!state.research.completed.includes(td.id)) {
            state.research.completed.push(td.id);
            state.trophies.techsResearched = (state.trophies.techsResearched || 0) + 1;
            if (typeof applyTechInstantEffects === 'function') {
              applyTechInstantEffects(td);
            } else if (td.instant) {
              for (const k in td.instant) {
                if (state.stats[k] !== undefined) state.stats[k] = clamp(state.stats[k] + td.instant[k]);
              }
            }
            if (!state.worldFirstTechs || typeof state.worldFirstTechs !== 'object') state.worldFirstTechs = {};
            if (!state.worldFirstTechs[td.id] && state.playerId) {
              state.worldFirstTechs[td.id] = state.playerId;
            }
          }
          state.research.active = null;
          summary = `Brevet « ${td.name} » dérobé à ${target.name} : recherche achevée instantanément !`;
        } else {
          summary = `Plans R&D de « ${td ? td.name : 'technologie'} » volés à ${target.name} (-3 mois de recherche) !`;
        }
        esp.stolenPatents.unshift({
          id: `pat_${state.turn}_${target.id}`,
          techId: td ? td.id : 'accel',
          name: td ? td.name : 'Brevet R&D',
          icon: td ? td.icon : '🧬',
          sourceNationId: target.id,
          sourceName: target.name,
          turn: state.turn || 1,
          effectSummary: summary
        });
      } else if (pat.mode === 'unlock_tech' && pat.tech) {
        const td = pat.tech;
        if (state.research && Array.isArray(state.research.completed) && !state.research.completed.includes(td.id)) {
          state.research.completed.push(td.id);
          state.trophies.techsResearched = (state.trophies.techsResearched || 0) + 1;
          if (typeof applyTechInstantEffects === 'function') {
            applyTechInstantEffects(td);
          } else if (td.instant) {
            for (const k in td.instant) {
              if (state.stats[k] !== undefined) state.stats[k] = clamp(state.stats[k] + td.instant[k]);
            }
          }
          if (!state.worldFirstTechs || typeof state.worldFirstTechs !== 'object') state.worldFirstTechs = {};
          if (!state.worldFirstTechs[td.id] && state.playerId) {
            state.worldFirstTechs[td.id] = state.playerId;
          }
        }
        summary = `Brevet technologique « ${td.name} » volé à ${target.name} et déployé immédiatement (${td.fxText}) !`;
        esp.stolenPatents.unshift({
          id: `pat_${state.turn}_${td.id}`,
          techId: td.id,
          name: td.name,
          icon: td.icon || '🧬',
          sourceNationId: target.id,
          sourceName: target.name,
          turn: state.turn || 1,
          effectSummary: td.fxText
        });
      } else if (pat.mode === 'patent_blueprint' && pat.tech) {
        const td = pat.tech;
        summary = `Plans « ${td.name} » exfiltrés de ${target.name} : -25 % sur le coût et la durée de recherche dans l'onglet R&D !`;
        esp.stolenPatents.unshift({
          id: `pat_${state.turn}_${td.id}`,
          techId: td.id,
          name: td.name,
          icon: td.icon || '🧬',
          sourceNationId: target.id,
          sourceName: target.name,
          turn: state.turn || 1,
          effectSummary: '-25 % coût & durée R&D'
        });
      } else {
        // Brevet industriel propriétaire pour un champion national
        const companies = (state.corporate && Array.isArray(state.corporate.companies)) ? state.corporate.companies.filter(c => c && !c.crashed) : [];
        const pickComp = companies.find(c => c.sectorKey === 'tech' || c.sectorKey === 'defense' || c.sectorKey === 'energy') || companies[0] || null;
        state.stats.pib = clamp(state.stats.pib + 4);
        let compTxt = '+4 % PIB';
        if (pickComp) {
          const prevPts = state.corporate.points;
          pickComp.techProgress = (pickComp.techProgress || 0) + 35;
          if (pickComp.techProgress >= 100 && (pickComp.techLevel || 1) < 5) {
            pickComp.techProgress -= 100;
            pickComp.techLevel = (pickComp.techLevel || 1) + 1;
            pickComp.size = clamp((pickComp.size || 50) + 4, 10, 99);
            compTxt = `${pickComp.name} passe Tech Niv. ${pickComp.techLevel} (+4 % PIB)`;
          } else {
            pickComp.size = clamp((pickComp.size || 50) + 2, 10, 99);
            compTxt = `${pickComp.name} +35 % R&D interne (+4 % PIB)`;
          }
          if (typeof recomputeCorporateIndex === 'function') recomputeCorporateIndex(prevPts);
        }
        summary = `Brevet industriel propriétaire exfiltré de ${target.name} : ${compTxt} !`;
        esp.stolenPatents.unshift({
          id: `pat_${state.turn}_corp`,
          techId: 'corp_patent',
          name: `Procédé Industriel (${target.name})`,
          icon: '🏭',
          sourceNationId: target.id,
          sourceName: target.name,
          turn: state.turn || 1,
          effectSummary: compTxt
        });
      }
      if (esp.stolenPatents.length > 24) esp.stolenPatents.pop();
      SFX.victory();
      addChronicle(`🧬 VOL DE BREVET : ${summary}`, 'good');
      setTicker(`🧬 BREVET EXFILTRÉ : ${summary}`);
      showToast('🧬 Brevet technologique volé !', summary, 'good', '🧬', 5200);
    } else if (actionId === 'steal_blueprint') {
      if (ds.materials.enrichedPct < 85) {
        ds.materials.enrichedPct = clamp(Math.round(ds.materials.enrichedPct + 24), 0, 90);
        if (ds.materials.centrifugeLevel < 2) ds.materials.centrifugeLevel = 2;
        summary = `Plans de centrifugeuses volés à ${target.name} : +24 % enrichissement U-235 (${Math.round(ds.materials.enrichedPct)} %) !`;
      } else {
        ds.materials.fissileStock = clamp(ds.materials.fissileStock + 2, 0, 30);
        summary = `Plans d’ogives miniaturisées volés à ${target.name} : +2 unités de Stock Fissile !`;
      }
      esp.stolenPatents.unshift({
        id: `pat_${state.turn}_nuke_${target.id}`,
        techId: 'nuke_blueprint',
        name: `Plans Nucléaires (${target.name})`,
        icon: '⚛️',
        sourceNationId: target.id,
        sourceName: target.name,
        turn: state.turn || 1,
        effectSummary: summary
      });
      if (esp.stolenPatents.length > 24) esp.stolenPatents.pop();
      addChronicle(`⚛️ PLANS NUCLÉAIRES VOLÉS : ${summary}`, 'good');
      setTicker(`⚛️ ESPIONNAGE NUCLÉAIRE : ${summary}`);
    }
  } else {
    SFX.bad();
    summary = `Échec de « ${cfg.label} » en ${target.name} (contre-espionnage adverse en alerte).`;
    setTicker(`🕵️ OPÉRATION AVORTÉE : ${summary}`);
  }

  if (exposed) {
    nation.relWithPlayer = clamp((nation.relWithPlayer ?? 50) - 20, 0, 100);
    nation.hostileToPlayer = true;
    state.softPower = clamp((state.softPower || 40) - 4);
    adjustDefconTension(5, true);
    if (esp.cells[target.id] && esp.cells[target.id].cover <= 25) {
      delete esp.cells[target.id];
      summary += ' Cellule compromise et perdue !';
    } else {
      summary += ' Identité exposée (-20 relations, +5 Tension) !';
    }
    addChronicle(`🚨 SCANDALE D’ESPIONNAGE : ${target.name} accuse ${getPlayerDisplayName()} de sabotage/vol industriel (-20 rel., +5 Tension) !`, 'danger');
    showToast('🚨 Agents démasqués !', `${target.name} a remonté la piste jusqu’à vos services (-20 relations, +5 Tension DEFCON).`, 'danger', '🚨', 5000);
  }

  recordEspionageLog(ds, {
    targetId: target.id,
    targetName: target.name,
    opLabel: cfg.label,
    success: succeeded,
    exposed,
    summary
  });

  markMapDirty();
  updateAllHUD();
  if (typeof renderNationRnd === 'function' && document.getElementById('nation-tab-rnd')) {
    renderNationRnd();
  }
  renderDefconHubModal();
}

function openIndustrialEspionageDashboard(preselectTargetId) {
  if (!state.started) return;
  const ds = ensureDefconSystem();
  ds._uiTab = 'espionage';
  if (preselectTargetId && preselectTargetId !== state.playerId) {
    ds.espionage.selectedTargetId = preselectTargetId;
  }
  if (typeof closeModal === 'function') closeModal('modal-nation');
  openDefconHubModal('espionage');
}

// ============================================================================
// Interface Salle de Crise DEFCON & Commandement Nucléaire (5 Onglets)
// ============================================================================

function buildDefconSparklineSvg(history) {
  const pts = Array.isArray(history) && history.length > 0 ? history : [Math.round(state.defconTension || 14)];
  const w = 260, h = 54, pad = 4;
  const maxIdx = Math.max(1, pts.length - 1);
  const coords = pts.map((v, idx) => {
    const x = pad + (idx / maxIdx) * (w - pad * 2);
    const y = h - pad - (clamp(v, 0, 100) / 100) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const lastVal = pts[pts.length - 1];
  const strokeCol = lastVal >= 85 ? '#FF453A' : lastVal >= 65 ? '#FF6961' : lastVal >= 45 ? '#FF9F0A' : lastVal >= 25 ? '#FACC15' : '#30D158';
  const y85 = (h - pad - 0.85 * (h - pad * 2)).toFixed(1);
  const y65 = (h - pad - 0.65 * (h - pad * 2)).toFixed(1);
  const polyPts = coords.join(' ');
  const areaPts = `${pad},${h - pad} ${polyPts} ${(w - pad).toFixed(1)},${h - pad}`;
  return `
    <svg class="defcon-spark-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-label="Historique tension DEFCON">
      <line x1="0" y1="${y85}" x2="${w}" y2="${y85}" stroke="rgba(255,69,58,0.34)" stroke-dasharray="3 3" stroke-width="1"/>
      <line x1="0" y1="${y65}" x2="${w}" y2="${y65}" stroke="rgba(255,159,10,0.24)" stroke-dasharray="3 3" stroke-width="1"/>
      <polygon points="${areaPts}" fill="${strokeCol}" fill-opacity="0.16"/>
      <polyline points="${polyPts}" fill="none" stroke="${strokeCol}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

function renderDefconHubModal() {
  const body = document.getElementById('defcon-hub-body');
  if (!body) return;
  const ds = ensureDefconSystem();
  const pNuke = getPlayerNuclearStatus();
  const det = computePlayerDeterrenceProfile();
  const cb = computeNuclearContractorBonuses();
  const bd = computeDefconMonthlyBreakdown();
  const club = getNuclearClubSnapshot();
  const noNukes = pNuke.noNukes;
  const lvl = state.defcon || 5;
  const tens = Math.round(state.defconTension || 0);
  const lvlColors = { 5: '#30D158', 4: '#64D2FF', 3: '#FF9F0A', 2: '#FF6961', 1: '#FF453A' };
  const lvlLabels = {
    5: 'Paix stable (+5 % flux commerciaux, confiance boursière)',
    4: 'Vigilance accrue (légère pression pétrolière)',
    3: 'Tension régionale (-7 % logistique, alliances -15 % coût)',
    2: 'Alerte critique (-1 % PIB / 2 m., pression inflation & ultimatums IA)',
    1: 'SEUIL NUCLÉAIRE (choc boursier, compte à rebours critique)'
  };
  const col = lvlColors[lvl] || '#30D158';
  const deltaStr = `${bd.totalDelta > 0 ? '+' : ''}${bd.totalDelta.toFixed(1).replace('.', ',')} / mois`;
  const deltaTone = bd.totalDelta > 0.2 ? '#FF6961' : bd.totalDelta < -0.2 ? '#30D158' : '#94A3B8';
  const shieldPct = computePlayerInterceptionChance();
  const inPlayerWar = state.wars.some(w => !w.isAIvsAI);
  const readinessLbl = ds.readiness === 'hair_trigger' ? 'Lancement immédiat' : ds.readiness === 'elevated' ? 'Alerte renforcée' : 'Veille normale';
  const activeTab = ds._uiTab || 'overview';

  const esp = ds.espionage;
  const tabsHtml = `
    <div class="defcon-tabs" role="tablist">
      <button type="button" class="defcon-tab-btn ${activeTab === 'overview' ? 'active' : ''}" data-defcon-tab="overview">☢️ DEFCON</button>
      <button type="button" class="defcon-tab-btn ${activeTab === 'materials' ? 'active' : ''}" data-defcon-tab="materials">⚛️ Matériaux &amp; Triade</button>
      <button type="button" class="defcon-tab-btn ${activeTab === 'arms_race' ? 'active' : ''}" data-defcon-tab="arms_race">🚀 Armement (${ds.armsRace.intensity}%)</button>
      <button type="button" class="defcon-tab-btn ${activeTab === 'espionage' ? 'active' : ''}" data-defcon-tab="espionage">🕵️ Espionnage (${esp.intelPoints})</button>
      <button type="button" class="defcon-tab-btn ${activeTab === 'contractors' ? 'active' : ''}" data-defcon-tab="contractors">🏢 Entreprises (${cb.count}/3)</button>
    </div>
  `;

  let tabContent = '';

  // ==================== ONGLET 1 : VUE DEFCON & DISSUASION ====================
  if (activeTab === 'overview') {
    const umbrellaCount = getNuclearUmbrellaProtectedIds().length;
    const detColor = det.score >= 70 ? '#30D158' : det.score >= 40 ? '#FACC15' : '#94A3B8';
    tabContent = `
      <div class="defcon-top-grid">
        <div class="defcon-clock-card" style="border-color:${col}66">
          <div class="defcon-clock-head">
            <div>
              <div class="defcon-eyebrow">HORLOGE STRATÉGIQUE MONDIALE</div>
              <div class="defcon-level-num tabular" style="color:${col}">DEFCON ${lvl}</div>
            </div>
            <div class="defcon-tension-box">
              <span class="tabular" style="font-size:19px;font-weight:800;color:${col}">${tens} %</span>
              <span class="tabular" style="font-size:11px;font-weight:700;color:${deltaTone}">${deltaStr}</span>
            </div>
          </div>
          <div class="defcon-meter-track">
            <div class="defcon-meter-fill" style="width:${tens}%;background:${col}"></div>
          </div>
          <div class="defcon-level-desc">${escapeHTML(lvlLabels[lvl] || '')}</div>
          <div class="defcon-spark-wrap">
            <div class="defcon-spark-head"><span>Évolution (24 derniers mois)</span><span class="tabular">Seuil D1 : 85 %</span></div>
            ${buildDefconSparklineSvg(ds.history)}
          </div>
        </div>

        <div class="defcon-factors-card">
          <div class="defcon-card-title">📊 Facteurs actifs de tension</div>
          <div class="defcon-factors-list">
            ${bd.factors.length > 0
              ? bd.factors.map(f => `
                <div class="defcon-factor-row">
                  <span>${escapeHTML(f.label)}</span>
                  <strong class="tabular" style="color:${f.delta > 0 ? '#FF6961' : '#30D158'}">${f.delta > 0 ? '+' : ''}${f.delta.toFixed(1).replace('.', ',')}</strong>
                </div>`).join('')
              : '<div class="defcon-factor-empty">Équilibre stratégique neutre ce mois-ci.</div>'}
          </div>
          ${ds.falloutZones.length > 0 ? `
            <div class="defcon-fallout-strip">
              ☢️ Zones irradiées (${ds.falloutZones.length}) : ${ds.falloutZones.map(z => `${escapeHTML(state.nations?.[z.nationId]?.name || z.nationId)} (${z.turnsLeft}m)`).join(', ')}
            </div>
          ` : ''}
        </div>
      </div>

      <div class="defcon-mid-grid">
        <div class="defcon-panel-card">
          <div class="defcon-card-title">🛡️ Indice de Dissuasion &amp; Triade</div>
          <div class="defcon-player-status">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <div>
                <div style="font-size:11px;color:#94A3B8">${escapeHTML(getPlayerDisplayName())} · ${escapeHTML(pNuke.stageLabel)}</div>
                <strong style="font-size:13.5px;color:#F8FAFC">${escapeHTML(det.tierLabel)}</strong>
              </div>
              <div class="tabular" style="font-size:21px;font-weight:900;color:${detColor}">${det.score}<span style="font-size:11px;color:#94A3B8">/100</span></div>
            </div>
            <div class="defcon-meter-track">
              <div class="defcon-meter-fill" style="width:${det.score}%;background:${detColor}"></div>
            </div>
            <div class="defcon-player-metrics tabular">
              <span>Ogives : <strong>${pNuke.warheads}/${det.capacity || 0}</strong></span>
              <span>Triade : <strong>${det.triadLegs}/3</strong></span>
              <span>2de Frappe : <strong>${det.secondStrikeReady ? 'SNLE ✅' : 'Non'}</strong></span>
              <span>Bouclier : <strong>${shieldPct > 0 ? `${shieldPct} %` : 'Aucun'}</strong></span>
              <span>Vigilance : <strong>${escapeHTML(readinessLbl)}</strong></span>
            </div>
          </div>

          <div class="defcon-triad-mini">
            <div class="defcon-mini-pill"><span>🚀 Silos</span><strong>${ds.triad.landSilos}/5</strong></div>
            <div class="defcon-mini-pill ${ds.triad.ssbnSubs > 0 ? 'good' : ''}"><span>🌊 SNLE</span><strong>${ds.triad.ssbnSubs}/4</strong></div>
            <div class="defcon-mini-pill"><span>✈️ Air</span><strong>${ds.triad.airBombers}/4</strong></div>
            <div class="defcon-mini-pill ${ds.triad.hypersonicGlide ? 'good' : ''}"><span>⚡ MIRV</span><strong>${ds.triad.hypersonicGlide ? 'Actif' : 'Non'}</strong></div>
          </div>

          <div class="defcon-actions-list" style="margin-top:4px">
            <button type="button" class="defcon-act-btn ${ds.umbrella.active ? 'active-good' : ''}" data-defcon-act="toggle_umbrella" ${(noNukes || (!ds.umbrella.active && (!pNuke.hasDeterrence || det.score < 42))) ? 'disabled' : ''}>
              <div>
                <strong>🛡️ Parapluie Nucléaire Allié (${ds.umbrella.active ? 'ACTIF' : 'Inactif'})</strong>
                <small>${ds.umbrella.active
                  ? `Protège ${umbrellaCount} allié(s)/membre(s) du bloc (+relations, +Rayonnement, dissuade les attaques IA, -0,8 Bud/2m).`
                  : `Requiert Dissuasion ≥ 42. Protège vos alliés (pactes défense & bloc) et renforce votre influence.`}</small>
              </div>
              <span class="tabular">${ds.umbrella.active ? 'Désactiver' : 'Activer'}</span>
            </button>
          </div>
        </div>

        <div class="defcon-panel-card">
          <div class="defcon-card-title">🧭 Doctrine &amp; Actions Stratégiques</div>
          <div class="defcon-doctrine-grid">
            ${Object.values(DEFCON_DOCTRINES).map(doc => `
              <button type="button" class="defcon-doc-btn ${ds.doctrine === doc.id ? 'active' : ''}" data-defcon-doc="${doc.id}" title="${escapeHTML(doc.desc)}">
                <div class="defcon-doc-top"><span>${escapeHTML(doc.short)}</span><small>${escapeHTML(doc.badge)}</small></div>
                <div class="defcon-doc-desc">${escapeHTML(doc.desc)}</div>
              </button>
            `).join('')}
          </div>

          <div class="defcon-actions-list">
            <button type="button" class="defcon-act-btn" data-defcon-act="hotline" ${(ds.hotlineCooldown > 0 || state.stats.bud < 5 || state.softPower < 5) ? 'disabled' : ''}>
              <div><strong>☎️ Téléphone Rouge / Sommet d’urgence</strong><small>-14 Tension DEFCON · Réinitialise le compte à rebours D1</small></div>
              <span class="tabular">${ds.hotlineCooldown > 0 ? `CD ${ds.hotlineCooldown}m` : '-5 Bud · -3 Ray.'}</span>
            </button>

            <button type="button" class="defcon-act-btn" data-defcon-act="treaty" ${(ds.treatyCooldown > 0 || lvl < 3 || inPlayerWar || state.stats.bud < 4) ? 'disabled' : ''}>
              <div><strong>📜 Traité de Limitation Stratégique (START)</strong><small>${lvl < 3 || inPlayerWar ? 'Requiert DEFCON ≥ 3 et paix nationale' : '-10 Tension, -16 % Course Armement, -2,5/m (6t), +6 Ray.'}</small></div>
              <span class="tabular">${ds.treatyCooldown > 0 ? `CD ${ds.treatyCooldown}m` : '-4 Bud'}</span>
            </button>

            <button type="button" class="defcon-act-btn" data-defcon-act="drill" ${(ds.drillCooldown > 0 || state.stats.bud < 4) ? 'disabled' : ''}>
              <div><strong>🚀 Exercice de Dissuasion Stratégique</strong><small>+6 % Armée · +8 pts Dissuasion (4t) · +4 Tension</small></div>
              <span class="tabular">${ds.drillCooldown > 0 ? `CD ${ds.drillCooldown}m` : '-4 Bud'}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== ONGLET 2 : MATÉRIAUX FISSILES & TRIADE ====================
  else if (activeTab === 'materials') {
    const mat = ds.materials;
    const miningSummary = getPlayerDomesticMiningSummary(ds);
    const domYield = miningSummary.totalYield;
    const supplier = findActiveUraniumSupplier();
    const curCent = CENTRIFUGE_LEVELS[mat.centrifugeLevel] || CENTRIFUGE_LEVELS[0];
    const nextCent = CENTRIFUGE_LEVELS[mat.centrifugeLevel + 1] || null;
    const nextStage = !pNuke.isNativePower && pNuke.stage < 3 ? NUCLEAR_PROGRAM_STAGES[pNuke.stage + 1] : null;
    const buyUraCost = getDiscountedNuclearCost(4, 'fissile');
    const prospectCost = getDiscountedNuclearCost(6, 'fissile');
    const drillCost = getDiscountedNuclearCost(5, 'fissile');
    const mineBuildCost = getDiscountedNuclearCost(URANIUM_MINE_LEVELS[1].costBud, 'fissile');
    const nextCentCost = nextCent ? getDiscountedNuclearCost(nextCent.costBud, 'fissile') : 0;
    const plutCost = getDiscountedNuclearCost(18, 'fissile');
    const whCost = getDiscountedNuclearCost(8, 'triad');
    const whBuildTurns = Math.max(1, 2 - cb.buildSpeedup);
    const cap = Math.max(2, getPlayerTriadCapacity(ds));
    const totalPendingWh = ds.warheads + ds.warheadQueue.length;
    const nextStageCost = nextStage ? getDiscountedNuclearCost(nextStage.costBud, 'fissile') : 0;
    const canAdvanceStage = Boolean(
      nextStage
      && ds.programCooldown <= 0
      && state.stats.bud >= nextStageCost
      && mat.enrichedPct >= nextStage.minEnrich
      && mat.fissileStock >= nextStage.minFissile
    );

    const depositsHtml = miningSummary.deposits.length > 0
      ? miningSummary.deposits.map(dep => {
        const dMeta = getUraniumDensityMeta(dep.density);
        const curLv = dep.mineLevel || 0;
        const lvCfg = URANIUM_MINE_LEVELS[curLv] || URANIUM_MINE_LEVELS[0];
        const nextLvCfg = curLv >= 1 && curLv < 3 ? URANIUM_MINE_LEVELS[curLv + 1] : null;
        const upgCost = nextLvCfg ? getDiscountedNuclearCost(nextLvCfg.costBud, 'fissile') : 0;
        const yldNow = computeDepositMonthlyYield(dep, false);
        const yldPotential = curLv === 0
          ? Math.round(dep.baseYield * URANIUM_MINE_LEVELS[1].yieldMult * dMeta.mult * 10) / 10
          : computeDepositMonthlyYield(dep, true);
        const terrDef = COUNTRIES_MAP && COUNTRIES_MAP[dep.nationId];
        const terrNat = state.nations && state.nations[dep.nationId];
        const isVassalTerr = Boolean(dep.nationId !== state.playerId && terrNat && terrNat.vassalOf === state.playerId && !terrNat.annexedBy);
        const isAnnexedTerr = Boolean(dep.nationId !== state.playerId && terrNat && terrNat.annexedBy === state.playerId);
        const terrBadge = isVassalTerr
          ? `${escapeHTML(terrDef ? terrDef.name : dep.nationId)} · Vassal 75 %`
          : isAnnexedTerr
            ? `${escapeHTML(terrDef ? terrDef.name : dep.nationId)} · Annexé`
            : `${escapeHTML(terrDef ? terrDef.name : dep.nationId)}`;
        const deltaHtml = Math.abs(dep.lastDelta || 0) >= 0.1
          ? `<span class="ura-delta ${dep.lastDelta > 0 ? 'up' : 'down'}">${dep.lastDelta > 0 ? '+' : ''}${dep.lastDelta.toFixed(1)} %</span>`
          : '';
        const canDrill = curLv >= 1 && (dep.drillsUsed || 0) < 2 && dep.density < 74;

        return `
          <div class="ura-dep-card ${curLv >= 1 ? (dep.active ? 'is-mining' : 'is-paused') : 'is-unmined'}">
            <div class="ura-dep-head">
              <div class="ura-dep-title">
                <strong>${curLv >= 1 ? (dep.active ? '⛏️' : '⏸️') : '🪨'} ${escapeHTML(dep.name)}</strong>
                <small>${terrBadge} · ${escapeHTML(lvCfg.label)}${curLv >= 1 && !dep.active ? ' (En veille)' : ''}</small>
              </div>
              <div class="ura-dep-yield tabular">
                ${curLv >= 1
                  ? `<strong style="color:${dep.active ? '#86EFAC' : '#94A3B8'}">${dep.active ? `+${yldNow.toFixed(1)}` : '0.0'} u./m</strong>`
                  : `<strong style="color:#FDE68A">Pot. +${yldPotential.toFixed(1)}/m</strong>`}
              </div>
            </div>
            <div class="ura-dep-density-row tabular">
              <span>${dMeta.icon} Densité : <strong style="color:${dMeta.color}">${dep.density.toFixed(1)} %</strong> (${dMeta.label} · ×${dMeta.mult.toFixed(2)}) ${deltaHtml}</span>
            </div>
            <div class="defcon-meter-track">
              <div class="defcon-meter-fill" style="width:${clamp(dep.density, 4, 100)}%;background:${dMeta.color}"></div>
            </div>
            <div class="ura-dep-actions">
              ${curLv === 0 ? `
                <button type="button" class="defcon-mini-btn good" data-mine-act="build_mine" data-mine-id="${escapeHTML(dep.id)}" ${(noNukes || state.stats.bud < mineBuildCost) ? 'disabled' : ''}>
                  ⛏️ Poser une Mine (-${mineBuildCost} Bud)
                </button>
              ` : `
                ${nextLvCfg ? `
                  <button type="button" class="defcon-mini-btn warn" data-mine-act="upgrade_mine" data-mine-id="${escapeHTML(dep.id)}" ${(noNukes || state.stats.bud < upgCost) ? 'disabled' : ''}>
                    ⬆️ ${escapeHTML(nextLvCfg.short)} (-${upgCost} Bud)
                  </button>
                ` : `<span class="ura-max-tag">⭐ Niv. Max</span>`}
                <button type="button" class="defcon-mini-btn" data-mine-act="deep_drill" data-mine-id="${escapeHTML(dep.id)}" ${(noNukes || !canDrill || state.stats.bud < drillCost) ? 'disabled' : ''} title="Atteint une couche plus riche (+20 à +30 % densité, max 2 forages/gisement)">
                  🔩 Forage ${2 - (dep.drillsUsed || 0)}/2 (-${drillCost} Bud)
                </button>
                <button type="button" class="defcon-mini-btn" data-mine-act="toggle_mine" data-mine-id="${escapeHTML(dep.id)}" ${noNukes ? 'disabled' : ''}>
                  ${dep.active ? '⏸️ Veille' : '▶️ Activer'}
                </button>
              `}
            </div>
          </div>
        `;
      }).join('')
      : `<div class="ura-empty-note">Aucun gisement d’uranium identifié sur votre territoire. Lancez une <strong>🛰️ Prospection Géologique</strong> ou sécurisez un pays riche en uranium (Kazakhstan, Niger, Namibie, Canada, Australie...).</div>`;

    tabContent = `
      <div class="defcon-mid-grid">
        <div class="defcon-panel-card">
          <div class="defcon-card-title">⛏️ Chaîne des Matériaux Fissiles</div>
          <div class="defcon-res-grid tabular">
            <div class="defcon-res-box">
              <span>Minerai Uranium</span>
              <strong>${mat.uranium.toFixed(1)} u.</strong>
              <div class="defcon-meter-track"><div class="defcon-meter-fill" style="width:${clamp(mat.uranium, 0, 100)}%;background:#38BDF8"></div></div>
            </div>
            <div class="defcon-res-box">
              <span>Enrichissement U-235</span>
              <strong>${Math.round(mat.enrichedPct)} %</strong>
              <div class="defcon-meter-track"><div class="defcon-meter-fill" style="width:${clamp((mat.enrichedPct / 90) * 100, 0, 100)}%;background:${mat.enrichedPct >= 85 ? '#FACC15' : '#30D158'}"></div></div>
            </div>
            <div class="defcon-res-box">
              <span>Stock Fissile Militaire</span>
              <strong>${mat.fissileStock} u.</strong>
              <small style="color:#94A3B8;font-size:10px">2 u. = 1 ogive</small>
            </div>
          </div>

          <div class="defcon-eyebrow" style="margin-top:2px">SOURCE D’APPROVISIONNEMENT EN URANIUM</div>
          <div class="defcon-source-row">
            <button type="button" class="defcon-src-btn ${mat.sourceMode === 'domestic' ? 'active' : ''}" data-ura-src="domestic">
              <strong>⛏️ Mines locales</strong>
              <small>+${domYield.toFixed(1)} u./m · ${miningSummary.activeMines} mine${miningSummary.activeMines > 1 ? 's' : ''} active${miningSummary.activeMines > 1 ? 's' : ''}</small>
            </button>
            <button type="button" class="defcon-src-btn ${mat.sourceMode === 'trade' ? 'active' : ''}" data-ura-src="trade">
              <strong>🚢 Contrat allié</strong>
              <small>${supplier ? `${escapeHTML(supplier.name)} (+${(4.6 + domYield * 0.4).toFixed(1)}/m)` : 'Aucun fournisseur'} · -0,7 Bud/2m</small>
            </button>
            <button type="button" class="defcon-src-btn warn ${mat.sourceMode === 'black_market' ? 'active' : ''}" data-ura-src="black_market">
              <strong>🕶️ Marché gris</strong>
              <small>+${(6.2 + domYield * 0.4).toFixed(1)}/m · +4 AIEA/m · -1,4 Bud/2m</small>
            </button>
          </div>

          <div class="ura-mines-box">
            <div class="ura-mines-head">
              <div>
                <div class="defcon-eyebrow">GISEMENTS &amp; MINES D’URANIUM (${miningSummary.totalDeposits})</div>
                <small style="color:#94A3B8;font-size:10px">Densité moy. : <strong style="color:#E2E8F0">${miningSummary.avgDensity} %</strong> · La densité évolue chaque mois selon l’extraction et la géologie.</small>
              </div>
              <button type="button" class="defcon-mini-btn warn" data-mine-act="prospect" ${(noNukes || mat.prospectCooldown > 0 || state.stats.bud < prospectCost) ? 'disabled' : ''}>
                🛰️ ${mat.prospectCooldown > 0 ? `Prosp. (${mat.prospectCooldown}m)` : `Prospecter (-${prospectCost} Bud)`}
              </button>
            </div>
            <div class="ura-dep-list">${depositsHtml}</div>
          </div>

          <div class="defcon-actions-list">
            <button type="button" class="defcon-act-btn" data-mat-act="buy_uranium" ${(noNukes || state.stats.bud < buyUraCost || mat.uranium >= 96) ? 'disabled' : ''}>
              <div><strong>📦 Achat Spot d’Uranium</strong><small>Livraison immédiate de +22 unités de minerai brut</small></div>
              <span class="tabular">-${buyUraCost} Bud</span>
            </button>
            ${(() => {
              const uq = typeof getSurplusSaleQuote === 'function' ? getSurplusSaleQuote('uranium', 'lot') : null;
              const canSellUra = Boolean(!noNukes && uq && uq.canSell);
              return `
                <button type="button" class="defcon-act-btn ${canSellUra ? 'active-good' : ''}" data-mat-act="sell_uranium" ${canSellUra ? '' : 'disabled'}>
                  <div><strong>💰 Vendre Surplus d’Uranium (${uq ? uq.qty.toFixed(0) : 20} u.)</strong><small>${canSellUra ? `Export civil contrôlé (garde 10 u. en réserve, -2 AIEA, cours ${uq.priceIdx}).` : 'Requiert au moins 20 u. de minerai (réserve minimale 10 u.).'}</small></div>
                  <span class="tabular">${canSellUra ? `+${uq.budGain.toFixed(1)} Bud` : 'Surplus <10u'}</span>
                </button>
              `;
            })()}

            ${nextCent ? `
              <button type="button" class="defcon-act-btn warn" data-mat-act="upgrade_centrifuge" ${(noNukes || state.stats.bud < nextCentCost) ? 'disabled' : ''}>
                <div><strong>🌀 Construire : ${escapeHTML(nextCent.label)}</strong><small>${escapeHTML(nextCent.desc)}</small></div>
                <span class="tabular">-${nextCentCost} Bud</span>
              </button>
            ` : `
              <div class="defcon-banner-info good">🌀 Centrifugeuses au niveau maximal : ${escapeHTML(curCent.label)} (vitesse ×${cb.enrichMult.toFixed(2)}).</div>
            `}

            <button type="button" class="defcon-act-btn ${mat.plutoniumPlant ? 'active-good' : 'warn'}" data-mat-act="build_plutonium" ${(noNukes || mat.plutoniumPlant || mat.centrifugeLevel < 2 || state.stats.bud < plutCost) ? 'disabled' : ''}>
              <div><strong>⚛️ Usine de Retraitement Plutonium (Pu-239)</strong><small>${mat.plutoniumPlant ? 'Opérationnelle : +0,65 stock fissile / mois.' : 'Requiert Centrifugeuses Niv. 2. Accélère fortement la production fissile (+18 AIEA).'}</small></div>
              <span class="tabular">${mat.plutoniumPlant ? 'Actif ✅' : `-${plutCost} Bud`}</span>
            </button>

            ${!pNuke.isNativePower && !noNukes ? (
              nextStage ? `
                <button type="button" class="defcon-act-btn warn" data-defcon-act="program" ${!canAdvanceStage ? 'disabled' : ''}>
                  <div>
                    <strong>☢️ Franchir : ${escapeHTML(nextStage.short)}</strong>
                    <small>${escapeHTML(nextStage.desc)}${(nextStage.minEnrich > 0 || nextStage.minFissile > 0) ? ` [Requis : ${nextStage.minEnrich}% U-235, ${nextStage.minFissile} fissile]` : ''}</small>
                  </div>
                  <span class="tabular">${ds.programCooldown > 0 ? `CD ${ds.programCooldown}m` : `-${nextStageCost} Bud`}</span>
                </button>
              ` : `
                <div class="defcon-banner-info good">☢️ Programme souverain achevé : vous êtes membre du Club Nucléaire !</div>
              `
            ) : ''}
          </div>
        </div>

        <div class="defcon-panel-card">
          <div class="defcon-card-title">🚀 Déploiement Arsenal &amp; Triade Nucléaire</div>
          <div class="defcon-player-status">
            <div class="defcon-player-metrics tabular">
              <span>Ogives actives : <strong>${pNuke.warheads}</strong></span>
              <span>En chantier : <strong>${ds.warheadQueue.length}</strong></span>
              <span>Capacité vecteurs : <strong>${det.capacity}</strong></span>
              <span>Coût réduit : <strong>-${Math.round(cb.triadDiscount * 100)} %</strong></span>
            </div>
            ${ds.warheadQueue.length > 0 ? `<div style="font-size:11px;color:#FDE68A">🔧 Assemblage en cours : ${ds.warheadQueue.map((q, idx) => `Ogive #${idx + 1} (${q.turnsLeft}m)`).join(' · ')}</div>` : ''}
          </div>

          <div class="defcon-actions-list">
            <button type="button" class="defcon-act-btn warn" data-mat-act="build_warhead" ${(noNukes || !pNuke.hasDeterrence || state.stats.bud < whCost || mat.fissileStock < 2 || totalPendingWh >= cap + 4) ? 'disabled' : ''}>
              <div>
                <strong>☢️ Assembler une Ogive Stratégique (${whBuildTurns} tour${whBuildTurns > 1 ? 's' : ''})</strong>
                <small>${!pNuke.hasDeterrence ? 'Terminez d’abord l’Étape 3/3 du programme nucléaire.' : `Consomme 2 unités fissiles. Capacité recommandée : ${cap} vecteurs.`}</small>
              </div>
              <span class="tabular">-${whCost} Bud · 2 Fis.</span>
            </button>

            ${['silo', 'ssbn', 'bomber', 'hypersonic'].map(key => {
              const sp = TRIAD_SPECS[key];
              const cur = key === 'hypersonic' ? (ds.triad.hypersonicGlide ? 1 : 0) : (ds.triad[sp.key] || 0);
              const maxed = cur >= sp.max;
              const cost = getDiscountedNuclearCost(sp.costBud, 'triad');
              return `
                <button type="button" class="defcon-act-btn ${maxed ? 'active-good' : ''}" data-mat-act="${key}" ${(noNukes || !pNuke.hasDeterrence || maxed || state.stats.bud < cost) ? 'disabled' : ''}>
                  <div>
                    <strong>${sp.icon} ${escapeHTML(sp.label)} (${cur}/${sp.max})</strong>
                    <small>${escapeHTML(sp.desc)}</small>
                  </div>
                  <span class="tabular">${maxed ? 'Max ✅' : `-${cost} Bud`}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // ==================== ONGLET 3 : COURSE À L'ARMEMENT & COMBATIVITÉ ====================
  else if (activeTab === 'arms_race') {
    const race = ds.armsRace;
    const raceCol = race.intensity >= 70 ? '#FF453A' : race.intensity >= 45 ? '#FF9F0A' : '#38BDF8';
    const iaeaCol = race.iaeaPressure >= 65 ? '#FF453A' : race.iaeaPressure >= 35 ? '#FACC15' : '#30D158';
    tabContent = `
      <div class="defcon-top-grid">
        <div class="defcon-panel-card">
          <div class="defcon-card-title">🔥 Intensité de la Course à l’Armement</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <span style="font-size:11.5px;color:#CBD5E1">Réarmement mondial &amp; prolifération IA</span>
            <strong class="tabular" style="font-size:19px;color:${raceCol}">${race.intensity} %</strong>
          </div>
          <div class="defcon-meter-track"><div class="defcon-meter-fill" style="width:${race.intensity}%;background:${raceCol}"></div></div>
          <div style="font-size:11px;color:#94A3B8;line-height:1.35">
            Plus votre arsenal ou la tension augmente, plus les rivaux IA accélèrent leur production d’ogives et plus des puissances régionales tentent la prolifération.
          </div>
        </div>

        <div class="defcon-panel-card">
          <div class="defcon-card-title">🕵️ Surveillance AIEA &amp; Risque de Sabotage</div>
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <span style="font-size:11.5px;color:#CBD5E1">Pression internationale &amp; sanctions</span>
            <strong class="tabular" style="font-size:19px;color:${iaeaCol}">${race.iaeaPressure} %</strong>
          </div>
          <div class="defcon-meter-track"><div class="defcon-meter-fill" style="width:${race.iaeaPressure}%;background:${iaeaCol}"></div></div>
          <button type="button" class="defcon-act-btn" data-race-act="iaea_inspection" ${(noNukes || ds.inspectionCooldown > 0 || state.stats.bud < 3) ? 'disabled' : ''}>
            <div><strong>📋 Accueillir une Inspection AIEA</strong><small>-28 % Pression AIEA, -10 % Course armement, -5 Tension, +4 Ray.</small></div>
            <span class="tabular">${ds.inspectionCooldown > 0 ? `CD ${ds.inspectionCooldown}m` : '-3 Bud'}</span>
          </button>
        </div>
      </div>

      <div class="defcon-panel-card">
        <div class="defcon-card-title">🌍 Arsenaux Mondiaux &amp; Combativité Stratégique (${club.length} puissances suivies)</div>
        <div class="defcon-race-list">
          ${club.map(r => {
            const atWar = !r.isPlayer && (state.wars || []).some(w => !w.isAIvsAI && (w.attacker === r.id || w.defender === r.id));
            return `
              <div class="defcon-race-row ${r.isPlayer ? 'is-player' : ''} ${r.isRival ? 'is-rival' : ''}">
                <div class="defcon-race-info">
                  <div class="defcon-race-head">
                    <strong>${r.isPlayer ? '★ ' : ''}${escapeHTML(r.name)}</strong>
                    <span class="defcon-club-st ${r.tone}">${escapeHTML(r.statusLabel)}</span>
                    ${r.isRival ? '<span class="defcon-club-st crit">Rival</span>' : ''}
                    ${r.hypersonic ? '<span class="defcon-club-st warn">⚡ MIRV</span>' : ''}
                  </div>
                  <div class="defcon-race-metrics tabular">
                    <span>☢️ Ogives : <strong>${(r.warheadsReal || 0).toLocaleString('fr-FR')}</strong> <small style="color:#94A3B8">(${r.warheads} salves)</small></span>
                    <span>Classement : <strong style="color:#FDE047">+${r.nukePts || 0} pts</strong></span>
                    <span>Triade : <strong>${r.triadTier}/3</strong></span>
                    <span>Dissuasion : <strong>${r.deterrenceEst}/100</strong></span>
                    ${!r.isPlayer ? `<span>Rel. : <strong>${Math.round(r.rel)}</strong></span>` : ''}
                  </div>
                </div>
                ${!r.isPlayer && !noNukes ? `
                  <div class="defcon-race-actions">
                    <button type="button" class="defcon-mini-btn warn" data-race-act="intimidate" data-race-target="${r.id}" ${(ds.intimidateCooldown > 0 || state.stats.bud < 4 || !pNuke.hasDeterrence) ? 'disabled' : ''} title="Épreuve de force stratégique (-4 Bud) : force un gel adverse si votre dissuasion domine">
                      ☢️ Dissuader
                    </button>
                    <button type="button" class="defcon-mini-btn" data-race-act="sabotage" data-race-target="${r.id}" ${(ds.sabotageCooldown > 0 || state.stats.bud < 6) ? 'disabled' : ''} title="Cyber-sabotage clandestin des centrifugeuses/ogives (-6 Bud)">
                      💻 Saboter
                    </button>
                    <button type="button" class="defcon-mini-btn good" data-race-act="bilateral_freeze" data-race-target="${r.id}" ${(atWar || r.freezeTurns > 0 || state.stats.bud < 4) ? 'disabled' : ''} title="Proposer un moratoire bilatéral de 6 mois (-4 Bud)">
                      🤝 Gel
                    </button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // ==================== ONGLET 4 : CONSORTIUM INDUSTRIEL & ENTREPRISES ====================
  else if (activeTab === 'contractors') {
    const eligible = getEligibleNuclearCompanies();
    const activeSet = new Set(ds.contractors.activeIds || []);
    tabContent = `
      <div class="defcon-banner-info ${cb.count > 0 ? 'good' : ''}">
        🏢 <strong>Consortium Militaro-Nucléaire National (${cb.count}/3 champions engagés)</strong> —
        ${cb.count > 0
          ? `Bonus actifs : Enrichissement <strong>×${cb.enrichMult.toFixed(2)}</strong> · Coûts fissiles <strong>-${Math.round(cb.fissileDiscount * 100)} %</strong> · Coûts triade/ogives <strong>-${Math.round(cb.triadDiscount * 100)} %</strong> · Bouclier <strong>+${cb.shieldBonus} %</strong> · Anti-sabotage <strong>+${Math.round(cb.antiSabotage * 100)} %</strong>.`
          : 'Gestion 100 % État / CEA. Intégrez vos champions nationaux (Énergie, Défense, Tech, Industrie) pour accélérer votre programme et stimuler la bourse, au prix d’un lobbying accru.'}
      </div>

      <div class="defcon-panel-card">
        <div class="defcon-card-title">🏭 Champions Nationaux Éligibles (${eligible.length})</div>
        ${eligible.length > 0 ? `
          <div class="defcon-corp-grid">
            ${eligible.map(c => {
              const isIn = activeSet.has(c.id);
              const role = NUCLEAR_CONTRACTOR_ROLES[c.sectorKey];
              const ownLbl = c.stateOwned ? '🏛️ Public' : '💼 Privé';
              return `
                <div class="defcon-corp-card ${isIn ? 'active' : ''} ${c.crashed ? 'crashed' : ''}">
                  <div class="defcon-corp-top">
                    <div>
                      <strong>${c.icon || '🏢'} ${escapeHTML(c.name)}</strong>
                      <div style="font-size:10.5px;color:#94A3B8">${escapeHTML(role.role)}</div>
                    </div>
                    <span class="defcon-club-st ${c.stateOwned ? 'good' : 'warn'}">${ownLbl}</span>
                  </div>
                  <div class="defcon-corp-meta tabular">
                    <span>Taille : <strong>${Math.round(c.size || 50)}</strong></span>
                    <span>Tech : <strong>Niv. ${c.techLevel || 1}</strong></span>
                    <span>${c.crashed ? '⚠️ En crise' : '✅ Opérationnel'}</span>
                  </div>
                  <div class="defcon-corp-badge">${escapeHTML(role.badge)}</div>
                  <div style="font-size:10px;color:#94A3B8;line-height:1.3">
                    ${c.stateOwned
                      ? 'Croissance stable via contrats publics, sans hausse du lobbying privé.'
                      : 'Forte croissance boursière (+taille), mais +lobbying et risque de sanctions étrangères si AIEA ≥ 72 %.'}
                  </div>
                  <button type="button" class="defcon-act-btn ${isIn ? 'active-good' : ''}" data-corp-toggle="${c.id}" ${c.crashed || (!isIn && cb.count >= 3) ? 'disabled' : ''}>
                    <strong>${isIn ? '✓ Retirer du Consortium' : '+ Intégrer au Consortium'}</strong>
                    <span>${isIn ? 'Contrat actif' : 'Contrat État'}</span>
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="defcon-factor-empty">Aucun champion national éligible (Énergie, Défense, Tech ou Industrie) disponible actuellement.</div>
        `}
      </div>
    `;
  }

  // ==================== ONGLET 5 : TABLEAU DE BORD ESPIONNAGE INDUSTRIEL ====================
  else if (activeTab === 'espionage') {
    const targets = getIndustrialEspionageTargets();
    const selTarget = targets.find(t => t.id === esp.selectedTargetId) || targets[0] || null;
    if (selTarget && esp.selectedTargetId !== selTarget.id) esp.selectedTargetId = selTarget.id;
    const intelRate = getEspionageMonthlyIntelRate(ds, cb);
    const cellKeys = Object.keys(esp.cells || {});
    const totalCellLevels = cellKeys.reduce((s, k) => s + ((esp.cells[k] && esp.cells[k].level) || 0), 0);
    const heatCol = esp.heat >= 70 ? '#FF453A' : esp.heat >= 40 ? '#FF9F0A' : '#30D158';

    const curCellLv = selTarget && selTarget.cell ? selTarget.cell.level : 0;
    const nextCellBud = curCellLv === 0 ? 4 : curCellLv === 1 ? 6 : 8;
    const nextCellIntel = curCellLv === 0 ? 10 : curCellLv === 1 ? 18 : 26;

    const oddsCent = computeEspionageOpOdds(selTarget, 6);
    const oddsFiss = computeEspionageOpOdds(selTarget, 10);
    const oddsTriad = computeEspionageOpOdds(selTarget, 15);
    const oddsPat = computeEspionageOpOdds(selTarget, 8);
    const oddsBlue = computeEspionageOpOdds(selTarget, 10);

    tabContent = `
      <div class="esp-kpi-strip tabular">
        <div class="esp-kpi-card">
          <span>📡 Renseignement (Intel)</span>
          <strong>${esp.intelPoints}/100</strong>
          <small style="color:#7DD3FC">+${intelRate} / mois · Cyber Niv.${state.cyberDefense || 1}/5</small>
        </div>
        <div class="esp-kpi-card">
          <span>🚨 Alerte Contre-Espionnage</span>
          <strong style="color:${heatCol}">${esp.heat} %</strong>
          <div class="defcon-meter-track"><div class="defcon-meter-fill" style="width:${esp.heat}%;background:${heatCol}"></div></div>
        </div>
        <div class="esp-kpi-card">
          <span>🕸️ Cellules Infiltrées</span>
          <strong>${cellKeys.length} pays</strong>
          <small style="color:#94A3B8">Niveau cumulé : ${totalCellLevels}</small>
        </div>
        <div class="esp-kpi-card">
          <span>🧬 Brevets Dérobés</span>
          <strong>${esp.stolenPatents.length}</strong>
          <button type="button" class="defcon-mini-btn good" data-esp-act="clear_heat" ${(esp.heat <= 0 || state.stats.bud < 3 || esp.intelPoints < 12) ? 'disabled' : ''} title="Réduit l’alerte contre-espionnage de 32 % et renforce les couvertures (-3 Bud, 12 Intel)">
            🧹 Brouiller (-32%)
          </button>
        </div>
      </div>

      <div class="esp-main-grid">
        <div class="defcon-panel-card">
          <div class="defcon-card-title">🎯 Cibles Rivales &amp; Géants Technologiques (${targets.length})</div>
          <div class="esp-target-list">
            ${targets.map(t => `
              <button type="button" class="esp-target-row ${selTarget && selTarget.id === t.id ? 'selected' : ''} ${t.isPlayer ? 'is-player' : ''} ${t.isHostile ? 'hostile' : ''}" data-esp-select="${t.id}">
                <div class="esp-target-top">
                  <strong>${t.isPlayer ? '★ ' : ''}${escapeHTML(t.name)}</strong>
                  <div class="esp-target-badges">
                    ${t.isPlayer ? '<span class="defcon-club-st good">🛡️ Vous</span>' : ''}
                    ${t.hasNuclearChain ? `<span class="defcon-club-st ${t.ai.stage >= 3 ? 'crit' : 'warn'}">${t.ai.stage >= 3 ? `☢️ ${t.ai.warheads} og.` : `⚛️ Prog. ${t.ai.stage}/3`}</span>` : '<span class="defcon-club-st">🏭 Tech</span>'}
                    ${t.cell ? `<span class="defcon-club-st good">🕸️ N.${t.cell.level}</span>` : ''}
                  </div>
                </div>
                <div class="esp-target-sub tabular">
                  <span>Contre-esp. : <strong>${t.counterIntel}%</strong></span>
                  ${t.isPlayer ? `<span>Cyber : <strong>Niv.${t.cyberLv || 1}/5</strong></span>` : `<span>Rel. : <strong>${Math.round(t.rel)}</strong></span>`}
                  ${t.ai && t.ai.freezeTurns > 0 ? `<span style="color:#86EFAC">Gelé ${t.ai.freezeTurns}m</span>` : ''}
                </div>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="defcon-panel-card">
          ${selTarget && selTarget.isPlayer ? `
            <div class="defcon-card-title">🛡️ Contre-Espionnage &amp; Sécurité Nationale — ${escapeHTML(selTarget.name)}</div>
            <div class="defcon-player-status">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <div>
                  <div style="font-size:11px;color:#94A3B8">${selTarget.hasNuclearChain ? (selTarget.ai.stage >= 3 ? `Dissuasion nationale active (${selTarget.ai.warheads} ogives · Triade ${selTarget.ai.triadTier}/3${selTarget.ai.hypersonic ? ' · MIRV' : ''})` : `Programme national en cours (Étape ${selTarget.ai.stage}/3 · Enrichissement ${Math.round(ds.materials?.enrichmentPct || 0)}%)`) : 'Puissance industrielle & technologique souveraine'}</div>
                  <strong style="font-size:12.5px;color:#F8FAFC">Contre-espionnage : ${selTarget.counterIntel} % · Cyber-défense Niv. ${state.cyberDefense || 1}/5 · Anti-sabotage +${Math.round((cb.antiSabotage || 0) * 100)} %</strong>
                </div>
              </div>
              ${esp.opCooldown > 0 ? `<div style="font-size:10.5px;color:#FDE68A">⏳ Services de sécurité en redéploiement : prochaine opération disponible au tour suivant.</div>` : ''}
            </div>

            <div class="defcon-eyebrow">SÉCURISATION DU PROGRAMME NUCLÉAIRE &amp; CONTRE-ESPIONNAGE</div>
            <div class="defcon-actions-list">
              <button type="button" class="defcon-act-btn active-good" data-esp-act="audit_counterintel" data-esp-target="${selTarget.id}" ${(esp.opCooldown > 0 || state.stats.bud < 4 || esp.intelPoints < 14) ? 'disabled' : ''}>
                <div>
                  <strong>🛡️ Audit Contre-Espionnage &amp; Chasse aux Taupes</strong>
                  <small>Réduit l’alerte contre-espionnage (-24 %), renforce la couverture de vos cellules (+12 %) et sécurise vos sites (+2 % Pop).</small>
                </div>
                <span class="tabular">-4 Bud · 14 I.</span>
              </button>

              <button type="button" class="defcon-act-btn" data-esp-act="harden_cyber" data-esp-target="${selTarget.id}" ${(esp.opCooldown > 0 || state.stats.bud < 6 || esp.intelPoints < 18) ? 'disabled' : ''}>
                <div>
                  <strong>🔐 Durcissement Cyber-Nucléaire (${(state.cyberDefense || 1) < 5 ? `Niv. ${state.cyberDefense || 1} → ${(state.cyberDefense || 1) + 1}` : 'Systèmes SCADA'})</strong>
                  <small>${(state.cyberDefense || 1) < 5 ? 'Augmente votre niveau de cyber-défense (+6 % contre-espionnage, protège vos centrifugeuses et augmente l’Intel/mois).' : 'Cyber-défense déjà maximale : renforce les systèmes SCADA (-18 % alerte, +6 % enrichissement sécurisé).'}</small>
                </div>
                <span class="tabular">-6 Bud · 18 I.</span>
              </button>

              <button type="button" class="defcon-act-btn active-good" data-esp-act="protect_patents" data-esp-target="${selTarget.id}" ${(esp.opCooldown > 0 || state.stats.bud < 5 || esp.intelPoints < 20) ? 'disabled' : ''}>
                <div>
                  <strong>🧬 Sanctuarisation des Brevets &amp; R&amp;D Interne</strong>
                  <small>Protège vos champions industriels contre l’espionnage adverse (+3 % PIB, +12 % enrichissement U-235).</small>
                </div>
                <span class="tabular">-5 Bud · 20 I.</span>
              </button>

              <button type="button" class="defcon-act-btn warn" data-esp-act="honeypot_deception" data-esp-target="${selTarget.id}" ${(esp.opCooldown > 0 || state.stats.bud < 4 || esp.intelPoints < 16) ? 'disabled' : ''}>
                <div>
                  <strong>🎭 Opération Intox &amp; Faux Plans</strong>
                  <small>Infiltre des plans truqués aux services adverses (+8 Intel net, -18 % Alerte, ralentit un rival nucléaire 3 mois).</small>
                </div>
                <span class="tabular">-4 Bud · 16 I.</span>
              </button>
            </div>
          ` : selTarget ? `
            <div class="defcon-card-title">🕵️ Centre d’Opérations — ${escapeHTML(selTarget.name)}</div>
            <div class="defcon-player-status">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <div>
                  <div style="font-size:11px;color:#94A3B8">${selTarget.hasNuclearChain ? (selTarget.ai.stage >= 3 ? `Chaîne nucléaire active (${selTarget.ai.warheads} ogives · Triade ${selTarget.ai.triadTier}/3${selTarget.ai.hypersonic ? ' · MIRV' : ''})` : `Prolifération en cours (Étape ${selTarget.ai.stage}/3 · ${selTarget.ai.progress}%)`) : 'Puissance industrielle & technologique'}</div>
                  <strong style="font-size:12.5px;color:#F8FAFC">Cellule locale : ${selTarget.cell ? `Niveau ${selTarget.cell.level}/3 (Couverture ${selTarget.cell.cover} %)` : 'Aucune cellule infiltrée'}</strong>
                </div>
                <button type="button" class="defcon-mini-btn good" data-esp-act="plant_cell" data-esp-target="${selTarget.id}" ${(curCellLv >= 3 || state.stats.bud < nextCellBud || esp.intelPoints < nextCellIntel) ? 'disabled' : ''}>
                  ${curCellLv >= 3 ? '🕸️ Cellule Max' : curCellLv === 0 ? `+ Implanter (-${nextCellBud}B · ${nextCellIntel}I)` : `↑ Niv.${curCellLv + 1} (-${nextCellBud}B · ${nextCellIntel}I)`}
                </button>
              </div>
              ${esp.opCooldown > 0 ? `<div style="font-size:10.5px;color:#FDE68A">⏳ Équipes clandestines en redéploiement : prochaine mission majeure disponible au tour suivant.</div>` : ''}
            </div>

            <div class="defcon-eyebrow">SABOTAGE DES CHAÎNES DE PRODUCTION NUCLÉAIRE</div>
            <div class="defcon-actions-list">
              <button type="button" class="defcon-act-btn warn" data-esp-act="sabotage_centrifuges" data-esp-target="${selTarget.id}" ${(noNukes || !selTarget.hasNuclearChain || esp.opCooldown > 0 || state.stats.bud < 5 || esp.intelPoints < 20) ? 'disabled' : ''}>
                <div>
                  <strong>🌀 Ver Stuxnet (Centrifugeuses &amp; Enrichissement) · ${oddsCent.successOdds}%</strong>
                  <small>${selTarget.hasNuclearChain ? `Détruit les cascades (-55% prolif. ou -1 ogive, gel 5m) · Risque exposition ${oddsCent.exposeRisk}%` : 'Cible sans chaîne de production nucléaire active.'}</small>
                </div>
                <span class="tabular">-5 Bud · 20 I.</span>
              </button>

              <button type="button" class="defcon-act-btn warn" data-esp-act="sabotage_fissile" data-esp-target="${selTarget.id}" ${(noNukes || !selTarget.hasNuclearChain || esp.opCooldown > 0 || state.stats.bud < 6 || esp.intelPoints < 22) ? 'disabled' : ''}>
                <div>
                  <strong>⛏️ Rupture Chaîne Fissile (Uranium / Plutonium) · ${oddsFiss.successOdds}%</strong>
                  <small>${selTarget.hasNuclearChain ? `Gèle l’expansion 8 mois, -5% Éco adverse, -10% Course armement · Risque ${oddsFiss.exposeRisk}%` : 'Requiert une chaîne fissile ennemie active.'}</small>
                </div>
                <span class="tabular">-6 Bud · 22 I.</span>
              </button>

              <button type="button" class="defcon-act-btn warn" data-esp-act="sabotage_triad" data-esp-target="${selTarget.id}" ${(noNukes || !selTarget.hasNuclearChain || esp.opCooldown > 0 || state.stats.bud < 7 || esp.intelPoints < 26) ? 'disabled' : ''}>
                <div>
                  <strong>🚀 Sabotage Vecteurs, Guidage &amp; Silos (Triade) · ${oddsTriad.successOdds}%</strong>
                  <small>${selTarget.hasNuclearChain ? `Neutralise MIRV ou dégrade la Triade / -1 ogive, -5% Armée adverse · Risque ${oddsTriad.exposeRisk}%` : 'Requiert des vecteurs stratégiques ennemis.'}</small>
                </div>
                <span class="tabular">-7 Bud · 26 I.</span>
              </button>
            </div>

            <div class="defcon-eyebrow" style="margin-top:4px">VOL DE BREVETS TECHNOLOGIQUES &amp; PLANS SECRETS</div>
            <div class="defcon-actions-list">
              <button type="button" class="defcon-act-btn active-good" data-esp-act="steal_patent" data-esp-target="${selTarget.id}" ${(esp.opCooldown > 0 || state.stats.bud < 5 || esp.intelPoints < 24) ? 'disabled' : ''}>
                <div>
                  <strong>🧬 Voler Brevet : ${escapeHTML(selTarget.patent.label)} · ${oddsPat.successOdds}%</strong>
                  <small>${escapeHTML(selTarget.patent.summary)} · Risque exposition ${oddsPat.exposeRisk}%</small>
                </div>
                <span class="tabular">-5 Bud · 24 I.</span>
              </button>

              <button type="button" class="defcon-act-btn" data-esp-act="steal_blueprint" data-esp-target="${selTarget.id}" ${(noNukes || !selTarget.hasNuclearChain || esp.opCooldown > 0 || state.stats.bud < 5 || esp.intelPoints < 20) ? 'disabled' : ''}>
                <div>
                  <strong>⚛️ Exfiltrer Plans Nucléaires &amp; Fissiles · ${oddsBlue.successOdds}%</strong>
                  <small>${selTarget.hasNuclearChain ? `+24 % enrichissement U-235 (ou +2 unités fissiles si ≥85 %) · Risque ${oddsBlue.exposeRisk}%` : 'Requiert une cible dotée d’un programme nucléaire.'}</small>
                </div>
                <span class="tabular">-5 Bud · 20 I.</span>
              </button>
            </div>
          ` : '<div class="defcon-factor-empty">Aucune nation cible disponible.</div>'}
        </div>
      </div>

      <div class="defcon-mid-grid">
        <div class="defcon-panel-card">
          <div class="defcon-card-title">📜 Registre des Brevets Volés (${esp.stolenPatents.length})</div>
          <div class="esp-log-list">
            ${esp.stolenPatents.length > 0
              ? esp.stolenPatents.map(p => `
                <div class="esp-log-row good">
                  <div class="esp-log-head"><strong>${p.icon || '🧬'} ${escapeHTML(p.name)}</strong><span>Exfiltré de ${escapeHTML(p.sourceName)} (T${p.turn})</span></div>
                  <div class="esp-log-desc">${escapeHTML(p.effectSummary)}</div>
                </div>
              `).join('')
              : '<div class="defcon-factor-empty">Aucun brevet technologique encore dérobé. Implantez une cellule pour maximiser vos chances !</div>'}
          </div>
        </div>

        <div class="defcon-panel-card">
          <div class="defcon-card-title">📟 Journal des Opérations Clandestines</div>
          <div class="esp-log-list">
            ${esp.opsLog.length > 0
              ? esp.opsLog.map(o => `
                <div class="esp-log-row ${o.exposed ? 'crit' : o.success ? 'good' : 'warn'}">
                  <div class="esp-log-head">
                    <strong>${o.success ? '✅' : '❌'} ${escapeHTML(o.opLabel)} · ${escapeHTML(o.targetName)}</strong>
                    <span>${escapeHTML(o.date)}${o.exposed ? ' · 🚨 Exposée' : ''}</span>
                  </div>
                  <div class="esp-log-desc">${escapeHTML(o.summary)}</div>
                </div>
              `).join('')
              : '<div class="defcon-factor-empty">Aucune opération enregistrée. Sélectionnez une cible rivale ci-dessus.</div>'}
          </div>
        </div>
      </div>
    `;
  }

  body.innerHTML = `
    ${noNukes ? `<div class="defcon-banner-info good">🕊️ <strong>Traité Mondial Dénucléarisé actif</strong> : programme nucléaire désactivé et tension plafonnée à DEFCON 2 (76 %).</div>` : ''}
    ${ds.nuclearWinterTurns > 0 ? `<div class="defcon-banner-info crit">❄️ <strong>HIVER NUCLÉAIRE ACTIF (${ds.nuclearWinterTurns} mois)</strong> : chute du PIB mondial, flambée céréalière et perturbations commerciales.</div>` : ''}
    ${lvl === 1 && !noNukes ? `<div class="defcon-banner-info crit">☢️ <strong>COMPTE À REBOURS DEFCON 1 : ${ds.crisisCountdown || 1} tour(s)</strong> avant incident stratégique incontrôlé. Activez le Téléphone Rouge ou désamorcez la crise !</div>` : ''}
    ${tabsHtml}
    ${tabContent}
  `;

  body.querySelectorAll('[data-defcon-tab]').forEach(btn => {
    btn.onclick = () => {
      SFX.click();
      ds._uiTab = btn.dataset.defconTab;
      renderDefconHubModal();
    };
  });
  body.querySelectorAll('[data-defcon-doc]').forEach(btn => {
    btn.onclick = () => setPlayerNuclearDoctrine(btn.dataset.defconDoc);
  });
  body.querySelectorAll('[data-defcon-act]').forEach(btn => {
    btn.onclick = () => runDefconStrategicAction(btn.dataset.defconAct);
  });
  body.querySelectorAll('[data-ura-src]').forEach(btn => {
    btn.onclick = () => setUraniumSourceMode(btn.dataset.uraSrc);
  });
  body.querySelectorAll('[data-mine-act]').forEach(btn => {
    btn.onclick = () => runUraniumMineAction(btn.dataset.mineAct, btn.dataset.mineId || null);
  });
  body.querySelectorAll('[data-mat-act]').forEach(btn => {
    btn.onclick = () => runNuclearMaterialsAction(btn.dataset.matAct);
  });
  body.querySelectorAll('[data-race-act]').forEach(btn => {
    btn.onclick = () => runArmsRaceAction(btn.dataset.raceAct, btn.dataset.raceTarget || null);
  });
  body.querySelectorAll('[data-corp-toggle]').forEach(btn => {
    btn.onclick = () => toggleNuclearContractor(btn.dataset.corpToggle);
  });
  body.querySelectorAll('[data-esp-select]').forEach(btn => {
    btn.onclick = () => runIndustrialEspionageAction('select_target', btn.dataset.espSelect);
  });
  body.querySelectorAll('[data-esp-act]').forEach(btn => {
    btn.onclick = () => runIndustrialEspionageAction(btn.dataset.espAct, btn.dataset.espTarget || null);
  });
}

function openDefconHubModal(initialTab) {
  if (!state.started) return;
  SFX.click();
  if (initialTab && (initialTab === 'overview' || initialTab === 'materials' || initialTab === 'arms_race' || initialTab === 'espionage' || initialTab === 'contractors')) {
    const ds = ensureDefconSystem();
    ds._uiTab = initialTab;
  }
  renderDefconHubModal();
  openModal('modal-defcon-hub');
}

function pickDefconCrisisTriggerNation() {
  const club = getNuclearClubSnapshot().filter(r => !r.isPlayer && r.stage >= 3);
  const cornered = club.find(r => r.status === 'cornered');
  if (cornered) return { id: cornered.id, name: cornered.name, reason: `acculée sur son territoire (${Math.round(cornered.defendingWorst)} % d’occupation)` };
  const atWarWithPlayer = club.find(r => state.wars.some(w => !w.isAIvsAI && (w.attacker === r.id || w.defender === r.id)));
  if (atWarWithPlayer) return { id: atWarWithPlayer.id, name: atWarWithPlayer.name, reason: 'engagée dans un conflit direct avec votre nation' };
  const atWar = club.find(r => r.status === 'war');
  if (atWar) return { id: atWar.id, name: atWar.name, reason: 'impliquée dans une guerre de haute intensité' };
  const hostileSp = ['RU', 'US', 'CN'].find(id => id !== state.playerId && state.nations[id] && !isNationConquered(state.nations[id]));
  const fallbackId = hostileSp || (club[0] ? club[0].id : 'RU');
  const fn = state.nations[fallbackId];
  return { id: fallbackId, name: fn ? fn.name : 'une grande puissance', reason: 'en posture d’alerte stratégique maximale' };
}

function openDefconNuclearCrisisModal() {
  if (state.campaignRules && state.campaignRules.noNukes) return;
  const ds = ensureDefconSystem();
  SFX.nuke();
  const pName = getPlayerDisplayName();
  const trig = pickDefconCrisisTriggerNation();
  const trigNation = state.nations[trig.id];
  const rel = trigNation ? (trigNation.relWithPlayer ?? 45) : 45;
  const negOdds = clamp(Math.round(38 + (state.softPower || 40) * 0.45 + (rel - 40) * 0.35), 25, 90);
  const det = computePlayerDeterrenceProfile();
  const firmOdds = clamp(Math.round(28 + det.score * 0.42 + (det.secondStrikeReady ? 10 : 0) + (state.stats.arm || 45) * 0.22), 24, 90);
  const cdBadge = document.getElementById('nuke-crisis-meta');
  if (cdBadge) {
    cdBadge.innerHTML = `<span>Puissance déclencheuse : <strong>${escapeHTML(trig.name)}</strong> (${escapeHTML(trig.reason)})</span><span class="tabular">Compte à rebours : ${ds.crisisCountdown} tour(s)</span>`;
  }
  const descEl = document.getElementById('nuke-crisis-desc');
  if (descEl) {
    descEl.textContent =
      `ALERTE DEFCON 1 ! Les forces stratégiques de ${trig.name} (${trig.reason}) ont ouvert leurs silos. ` +
      `${pName} dispose d’une fenêtre critique pour éviter l’échange balistique mondial.`;
  }
  const acts = document.getElementById('nuke-crisis-actions');
  if (!acts) return;
  acts.innerHTML = '';

  const options = [
    {
      title: `☎️ Négociation d’Urgence via Téléphone Rouge (${negOdds} % de succès)`,
      desc: `Succès pondéré par votre Rayonnement (${Math.round(state.softPower)} %) et vos relations avec ${trig.name}. Réussite : -36 Tension & fin du compte à rebours (-5 % Bud). Échec : détente partielle (-12 Tension) et crise persistante.`,
      run: () => {
        state.stats.bud = clamp(state.stats.bud - 5);
        if (Math.random() * 100 < negOdds) {
          SFX.diplomacy();
          ds.crisisCountdown = 0;
          adjustDefconTension(-36);
          state.softPower = clamp(state.softPower + 5);
          spawnShockwave(state.playerId, '#30D158', 120);
          addChronicle(`DEFCON 1 DÉSARMORCÉ : Négociation réussie avec ${trig.name} au Téléphone Rouge.`, 'diplomacy');
          setTicker(`CRISE MAÎTRISÉE : ${trig.name} accepte la désescalade (-36 Tension).`);
        } else {
          SFX.bad();
          ds.crisisCountdown = Math.max(1, ds.crisisCountdown);
          adjustDefconTension(-12);
          state.stats.pop = clamp(state.stats.pop - 4);
          addChronicle(`DEFCON 1 : Les pourparlers avec ${trig.name} échouent partiellement, la tension reste critique.`, 'danger');
          setTicker(`POURPARLERS TENDUS : ${trig.name} refuse le retrait total (-12 Tension seulement).`);
        }
      }
    },
    {
      title: '📉 Concession Économique & Moratoire Garanti (100 % sûr)',
      desc: 'Garantit la désescalade immédiate (-40 Tension, compte à rebours annulé), mais impose un gel commercial sévère (-7 % PIB, -7 % Bud, -5 % Pop).',
      run: () => {
        SFX.card();
        state.stats.pib = clamp(state.stats.pib - 7);
        state.stats.bud = clamp(state.stats.bud - 7);
        state.stats.pop = clamp(state.stats.pop - 5);
        ds.crisisCountdown = 0;
        adjustDefconTension(-40);
        spawnShockwave(state.playerId, '#0A84FF', 115);
        addChronicle(`DEFCON 1 ÉVITÉ : Concession stratégique accordée face à ${trig.name}.`, 'policy');
        setTicker('MORATOIRE SIGNÉ : La menace nucléaire recule au prix d’une lourde concession.');
      }
    },
    {
      title: `🛡️ Posture de Fermeté & Épreuve de Force (${firmOdds} % recul adverse)`,
      desc: `Pari stratégique (Dissuasion ${det.score}/100${det.secondStrikeReady ? ', 2de Frappe SNLE' : ''}) : si ${trig.name} recule, -26 Tension et +5 % Armée. Sinon tir balistique (bouclier : ${computePlayerInterceptionChance()} %) !`,
      run: () => {
        if (Math.random() * 100 < firmOdds) {
          SFX.war();
          state.stats.arm = clamp(state.stats.arm + 5);
          state.stats.pop = clamp(state.stats.pop - 4);
          ds.crisisCountdown = 0;
          adjustDefconTension(-26);
          spawnShockwave(state.playerId, '#FF9F0A', 120);
          addChronicle(`ÉPREUVE DE FORCE GAGNÉE : ${trig.name} cille le premier face à la fermeté de ${pName}.`, 'war');
          setTicker(`DISSUASION VICTORIEUSE : ${trig.name} désarme ses vecteurs (-26 Tension).`);
        } else {
          const ic = computePlayerInterceptionChance();
          if (ic > 0 && Math.random() * 100 < ic) {
            if (typeof SFX.icbmIntercept === 'function') SFX.icbmIntercept();
            state.mapAnimations.push({ type: 'icbm_intercept', from: trig.id, to: state.playerId, interceptFrac: 0.65, ttl: 260, maxTtl: 260 });
            spawnShockwave(state.playerId, '#38BDF8', 140);
            state.stats.pop = clamp(state.stats.pop - 6);
            state.stats.pib = clamp(state.stats.pib - 5);
            ds.crisisCountdown = 0;
            adjustDefconTension(-20);
            addChronicle(`🛡️ CRISE DEFCON 1 : Tir d’avertissement de ${trig.name} INTERCEPTÉ par notre bouclier antimissile !`, 'war');
            setTicker(`INTERCEPTION CRITIQUE : Le missile de ${trig.name} est détruit en plein vol !`);
          } else {
            SFX.nuke();
            ds.nuclearStrikesCount = (ds.nuclearStrikesCount || 0) + 1;
            state.mapAnimations.push({ type: 'icbm_mad', from: trig.id, to: state.playerId, ttl: 280, maxTtl: 280 });
            spawnShockwave(state.playerId, '#FF453A', 175);
            addFalloutZone(state.playerId, 12, 1.15);
            state.stats.pib = clamp(state.stats.pib - 16);
            state.stats.arm = clamp(state.stats.arm - 14);
            state.stats.pop = clamp(state.stats.pop - 16);
            ds.crisisCountdown = 0;
            adjustDefconTension(-18);
            triggerNuclearWinterIfNeeded(`Escalade DEFCON 1 avec ${trig.name}`);
            addChronicle(`☢️ IMPACT BALISTIQUE : L’épreuve de force avec ${trig.name} dégénère en frappe nucléaire sur ${pName} !`, 'nuke');
            setTicker(`CATASTROPHE DEFCON 1 : ${trig.name} frappe notre territoire (zone irradiée 12 m.) !`);
          }
        }
      }
    },
    {
      title: '🏛️ Saisine d’Urgence du Conseil de Sécurité ONU',
      desc: 'Mobilise la communauté internationale et impose une résolution de cessez-le-feu nucléaire (-28 Tension, -6 % Bud, +4 Rayonnement, annule le compte à rebours).',
      run: () => {
        SFX.diplomacy();
        state.stats.bud = clamp(state.stats.bud - 6);
        state.softPower = clamp(state.softPower + 4);
        ds.crisisCountdown = 0;
        adjustDefconTension(-28);
        spawnShockwave(state.playerId, '#38BDF8', 115);
        addChronicle(`CONSEIL DE SÉCURITÉ ONU : Résolution d’urgence votée face à l’alerte de ${trig.name}.`, 'diplomacy');
        setTicker('ONU : Résolution d’urgence adoptée, la tension mondiale redescend (-28 Tension).');
      }
    }
  ];

  options.forEach(opt => {
    const b = document.createElement('button');
    b.className = 'choice-btn';
    b.innerHTML = `<strong style="display:block;font-size:13.5px;margin-bottom:2px">${escapeHTML(opt.title)}</strong><span style="font-size:12px;color:var(--text-muted)">${escapeHTML(opt.desc)}</span>`;
    b.onclick = () => {
      opt.run();
      closeModal('modal-nuclear-crisis');
      markMapDirty();
      updateAllHUD();
    };
    acts.appendChild(b);
  });
  openModal('modal-nuclear-crisis');
}

// ============================================================================
// Rendu Canvas 2D DEFCON (Zones irradiées, Halos radar, ICBM & Hiver Nucléaire)
// ============================================================================

let _falloutHatchCache = null;
function getFalloutHatchPattern(ctx) {
  if (_falloutHatchCache) return _falloutHatchCache;
  if (typeof document === 'undefined' || !ctx || typeof ctx.createPattern !== 'function') return null;
  const cv = document.createElement('canvas');
  cv.width = 14;
  cv.height = 14;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.strokeStyle = 'rgba(250, 204, 21, 0.42)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(-2, 16); c.lineTo(16, -2);
  c.moveTo(-2, 2); c.lineTo(2, -2);
  c.moveTo(12, 16); c.lineTo(16, 12);
  c.stroke();
  c.fillStyle = 'rgba(245, 158, 11, 0.25)';
  c.beginPath();
  c.arc(7, 7, 1.3, 0, Math.PI * 2);
  c.fill();
  _falloutHatchCache = ctx.createPattern(cv, 'repeat');
  return _falloutHatchCache;
}

function renderDefconFalloutZones(ctx, viewBounds, px, ts) {
  const ds = state.defconSystem;
  if (!ds || !Array.isArray(ds.falloutZones) || ds.falloutZones.length === 0) return;
  const pat = getFalloutHatchPattern(ctx);
  const pulse = 0.7 + Math.sin(ts * 0.004) * 0.25;
  for (let i = 0; i < ds.falloutZones.length; i++) {
    const z = ds.falloutZones[i];
    if (!z || z.turnsLeft <= 0) continue;
    const def = COUNTRIES_MAP && COUNTRIES_MAP[z.nationId];
    if (!def || !def._path || !rectsOverlap(def._bounds, viewBounds)) continue;
    ctx.save();
    ctx.clip(def._path);
    ctx.fillStyle = `rgba(180, 83, 9, ${(0.24 * pulse).toFixed(3)})`;
    ctx.fill(def._path);
    if (pat) {
      const sr = Math.max(0.12, Math.min(1.5, px));
      if (typeof DOMMatrix !== 'undefined' && typeof pat.setTransform === 'function') {
        pat.setTransform(new DOMMatrix().scale(sr, sr));
      }
      ctx.fillStyle = pat;
      ctx.fillRect(def._bounds.minX - 6, def._bounds.minY - 6, def._bounds.w + 12, def._bounds.h + 12);
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${(0.72 * pulse).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, 1.5 * px);
    ctx.stroke(def._path);
    ctx.restore();
  }
}

const _defconWarnedCaps = new Set();
function renderDefconRadarAndFrontAlerts(ctx, preparedWars, viewBounds, px, ts) {
  if (!state.started || state.ended) return;
  const noNukes = Boolean(state.campaignRules && state.campaignRules.noNukes);
  if (noNukes) return;
  const lvl = state.defcon || 5;

  if (lvl <= 3 && preparedWars && preparedWars.length > 0) {
    _defconWarnedCaps.clear();
    for (let wi = 0; wi < preparedWars.length; wi++) {
      const pw = preparedWars[wi];
      for (let k = 0; k < 2; k++) {
        const nid = k === 0 ? pw.w.attacker : pw.w.defender;
        if (_defconWarnedCaps.has(nid) || !hasNationNuclearDeterrence(nid)) continue;
        const cDef = COUNTRIES_MAP[nid];
        if (!cDef || !cDef.capXY || !rectsOverlap(cDef._bounds, viewBounds)) continue;
        _defconWarnedCaps.add(nid);
        const [cx, cy] = cDef.capXY;
        const rad = (lvl === 1 ? 26 : lvl === 2 ? 21 : 16) * px;
        const ringPulse = 0.55 + Math.sin(ts * 0.005 + wi) * 0.35;
        ctx.save();
        ctx.strokeStyle = lvl <= 2 ? `rgba(255, 69, 58, ${(0.52 * ringPulse).toFixed(3)})` : `rgba(255, 159, 10, ${(0.36 * ringPulse).toFixed(3)})`;
        ctx.lineWidth = 1.2 * px;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();
        if (lvl <= 2 && gfxSettings.animations && !gfxSettings.reducedMotion) {
          const sweep = (ts * 0.0024 + wi * 1.1) % (Math.PI * 2);
          ctx.fillStyle = lvl === 1 ? 'rgba(255, 69, 58, 0.18)' : 'rgba(255, 105, 97, 0.13)';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, rad, sweep, sweep + 0.65);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  if (lvl <= 2 && preparedWars && preparedWars.length > 0) {
    const pulse = 0.72 + Math.sin(ts * 0.008) * 0.28;
    for (let wi = 0; wi < preparedWars.length; wi++) {
      const pw = preparedWars[wi];
      if (!hasNationNuclearDeterrence(pw.w.defender)) continue;
      const fx = pw.livePt.x;
      const fy = pw.livePt.y + 16 * px;
      if (fx < viewBounds.minX || fx > viewBounds.maxX || fy < viewBounds.minY || fy > viewBounds.maxY) continue;
      const chipW = 36 * px;
      const chipH = 14 * px;
      ctx.save();
      drawRoundedCapsule(ctx, fx - chipW * 0.5, fy - chipH * 0.5, chipW, chipH, 7 * px);
      ctx.fillStyle = `rgba(127, 29, 29, ${(0.88 * pulse).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = lvl === 1 ? '#FF453A' : '#FB923C';
      ctx.lineWidth = 1.0 * px;
      ctx.stroke();
      ctx.font = `800 ${(8.2 * px).toFixed(2)}px ${SF_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FEF08A';
      ctx.fillText(`☢️ D${lvl}`, fx, fy + 0.3 * px);
      ctx.restore();
    }
  }

  // Marqueurs de mines d'uranium actives du joueur sur la carte (calque infra / logistique)
  const ds = state.defconSystem;
  const showMineMarkers = Boolean(state.showInfraLayer || state.mapMode === 'logistics');
  if (showMineMarkers && ds && ds.materials && Array.isArray(ds.materials.deposits) && ds.materials.deposits.length > 0) {
    const byNation = {};
    for (let i = 0; i < ds.materials.deposits.length; i++) {
      const dep = ds.materials.deposits[i];
      if (!dep || (dep.mineLevel || 0) < 1 || !dep.active) continue;
      if (!byNation[dep.nationId]) byNation[dep.nationId] = { count: 0, maxDens: 0 };
      byNation[dep.nationId].count++;
      if (dep.density > byNation[dep.nationId].maxDens) byNation[dep.nationId].maxDens = dep.density;
    }
    for (const nid in byNation) {
      const cDef = COUNTRIES_MAP[nid];
      if (!cDef || !cDef.capXY || !rectsOverlap(cDef._bounds, viewBounds)) continue;
      const info = byNation[nid];
      const dMeta = getUraniumDensityMeta(info.maxDens);
      const mx = cDef.capXY[0] + 14 * px;
      const my = cDef.capXY[1] - 12 * px;
      const label = `⛏️${Math.round(info.maxDens)}%`;
      const chipW = 36 * px;
      const chipH = 13 * px;
      ctx.save();
      drawRoundedCapsule(ctx, mx - chipW * 0.5, my - chipH * 0.5, chipW, chipH, 6.5 * px);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fill();
      ctx.strokeStyle = dMeta.color;
      ctx.lineWidth = 1.0 * px;
      ctx.stroke();
      ctx.font = `800 ${(7.5 * px).toFixed(2)}px ${SF_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = dMeta.color;
      ctx.fillText(label, mx, my + 0.3 * px);
      ctx.restore();
    }
  }
}

function drawDefconIcbmAnim(ctx, anim, x1, y1, x2, y2, prog, px, ts) {
  const isIntercept = anim.type === 'icbm_intercept';
  const isMad = anim.type === 'icbm_mad';
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const arch = Math.min(135, Math.max(36, dist * 0.36));
  const mx = (x1 + x2) * 0.5;
  const my = Math.min(y1, y2) - arch;
  const stopFrac = isIntercept ? (anim.interceptFrac || 0.62) : 1.0;
  const curP = Math.min(stopFrac, prog * 1.18);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = isMad ? 'rgba(255, 69, 58, 0.32)' : 'rgba(245, 158, 11, 0.30)';
  ctx.lineWidth = 4.6 * px;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();

  ctx.strokeStyle = isMad ? '#FF453A' : '#F59E0B';
  ctx.lineWidth = 1.9 * px;
  _DASH_2[0] = 6 * px; _DASH_2[1] = 4 * px;
  ctx.setLineDash(_DASH_2);
  ctx.lineDashOffset = -(ts * 0.06) * px;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  ctx.setLineDash(_DASH_EMPTY);

  const ip = 1 - curP;
  const bx = ip * ip * x1 + 2 * ip * curP * mx + curP * curP * x2;
  const by = ip * ip * y1 + 2 * ip * curP * my + curP * curP * y2;
  const tx = 2 * ip * (mx - x1) + 2 * curP * (x2 - mx);
  const ty = 2 * ip * (my - y1) + 2 * curP * (y2 - my);
  const ang = Math.atan2(ty, tx);

  if (curP < stopFrac || !isIntercept) {
    drawVectorWarIcon(ctx, 'missile', bx, by, 14 * px, isMad ? '#FCA5A5' : '#FDE047', ang);
  }

  if (isIntercept && prog * 1.18 >= stopFrac) {
    const boomP = clamp((prog * 1.18 - stopFrac) / (1.18 - stopFrac), 0, 1);
    const alpha = Math.max(0, 1 - boomP);
    if (typeof drawFxSprite === 'function') {
      const waveSz = (16 + boomP * 54) * px;
      drawFxSprite(ctx, 'interceptWave', bx, by, waveSz, waveSz, alpha * 0.95);
      drawFxSprite(ctx, 'artillerySpark', bx, by, (14 + boomP * 18) * px, (14 + boomP * 18) * px, alpha * 0.72, boomP * 1.1);
    } else {
      ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.4 * px;
      ctx.beginPath();
      ctx.arc(bx, by, (6 + boomP * 24) * px, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (!isIntercept && prog > 0.78) {
    const boomP = clamp((prog - 0.78) / 0.22, 0, 1);
    const alpha = Math.max(0, 1 - boomP);
    if (typeof drawFxSprite === 'function') {
      const haloSz = (22 + boomP * 62) * px;
      drawFxSprite(ctx, 'impactHalo', x2, y2, haloSz, haloSz, alpha * 0.95);
      drawFxSprite(ctx, 'artillerySpark', x2, y2, (16 + boomP * 26) * px, (16 + boomP * 26) * px, alpha * 0.85, boomP * 0.8);
    }
    ctx.strokeStyle = `rgba(255, 69, 58, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.6 * px;
    ctx.beginPath();
    ctx.arc(x2, y2, (8 + boomP * 28) * px, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function renderNuclearWinterAtmosphere(ctx, cw, ch, dpr) {
  const ds = state.defconSystem;
  if (!ds || ds.nuclearWinterTurns <= 0) return;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const intensity = Math.min(0.24, 0.12 + ds.nuclearWinterTurns * 0.015);
  ctx.fillStyle = `rgba(148, 163, 184, ${intensity.toFixed(3)})`;
  ctx.fillRect(0, 0, cw, ch);
  ctx.restore();
}
