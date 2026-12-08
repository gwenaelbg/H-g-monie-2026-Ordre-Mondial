// Module : 05-ideologies-flags.js
// Domaine : 9 idéologies, 25 nations formables, titres royaux, drapeaux procéduraux & cache DOM/Canvas

const MONTHS_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

const STAT_KEYS = ['pop', 'pib', 'arm', 'pouv', 'bud'];

// Micro-cache DOM & mesures texte haute performance
const _domElCache = new Map();
function $id(id) {
  if (!id || typeof document === 'undefined') return null;
  const cached = _domElCache.get(id);
  if (cached && cached.isConnected) return cached;
  const el = document.getElementById(id);
  if (el) _domElCache.set(id, el);
  return el;
}

function setTextIfChanged(idOrEl, text) {
  const el = typeof idOrEl === 'string' ? $id(idOrEl) : idOrEl;
  if (!el) return;
  const str = text == null ? '' : String(text);
  if (el.textContent !== str) el.textContent = str;
}

function setHtmlIfChanged(idOrEl, html) {
  const el = typeof idOrEl === 'string' ? $id(idOrEl) : idOrEl;
  if (!el) return;
  const str = html == null ? '' : String(html);
  if (el._lastHtml !== str) {
    el._lastHtml = str;
    el.innerHTML = str;
  }
}

function setClassIfChanged(idOrEl, className) {
  const el = typeof idOrEl === 'string' ? $id(idOrEl) : idOrEl;
  if (!el) return;
  const str = className == null ? '' : String(className);
  if (el.className !== str) el.className = str;
}

const _measureTextCache = new Map();
function measureTextCached(ctx, text) {
  if (!ctx || !text) return 0;
  const font = ctx.font || '';
  const key = `${font}|${text}`;
  const hit = _measureTextCache.get(key);
  if (hit !== undefined) return hit;
  const w = ctx.measureText(text).width;
  if (_measureTextCache.size > 4000) _measureTextCache.clear();
  _measureTextCache.set(key, w);
  return w;
}

const IDEOLOGY_INFO = {
  extreme_gauche: {
    id: 'extreme_gauche',
    label: 'République Socialiste Populaire',
    short: 'Extrême Gauche',
    color: '#F43F5E',
    radical: false,
    icon: '🌹',
    leaderTitle: 'Président du Conseil Populaire',
    desc: 'Redistribution forte, nationalisations stratégiques et priorité absolue au pouvoir d’achat.'
  },
  gauche: {
    id: 'gauche',
    label: 'Démocratie Sociale',
    short: 'Gauche',
    color: '#EC4899',
    radical: false,
    icon: '⚖️',
    leaderTitle: 'Chef du Gouvernement',
    desc: 'État-providence solide, transition écologique et diplomatie multilatérale.'
  },
  centre: {
    id: 'centre',
    label: 'République Démocratique',
    short: 'Centre',
    color: '#38BDF8',
    radical: false,
    icon: '🏛️',
    leaderTitle: 'Président de la République',
    desc: 'Équilibre institutionnel, libre-échange encadré et attractivité financière.'
  },
  droite: {
    id: 'droite',
    label: 'République Libérale-Conservatrice',
    short: 'Droite',
    color: '#3B82F6',
    radical: false,
    icon: '📈',
    leaderTitle: 'Premier Ministre',
    desc: 'Rigueur budgétaire, compétitivité industrielle et soutien aux champions nationaux.'
  },
  souverainiste: {
    id: 'souverainiste',
    label: 'République Souverainiste',
    short: 'Souverainiste',
    color: '#6366F1',
    radical: false,
    icon: '🛡️',
    leaderTitle: 'Chef de l’État Souverain',
    desc: 'Protectionnisme ciblé, réarmement industriel et indépendance stratégique.'
  },
  monarchie: {
    id: 'monarchie',
    label: 'Monarchie Souveraine',
    short: 'Monarchie',
    color: '#E5B94C',
    radical: true,
    icon: '👑',
    leaderTitle: 'Souverain',
    desc: 'Stabilité dynastique, prestige diplomatique accru et pouvoir exécutif direct.'
  },
  fasciste: {
    id: 'fasciste',
    label: 'État Autoritaire Nationaliste',
    short: 'Autoritaire',
    color: '#EA580C',
    radical: true,
    icon: '🦅',
    leaderTitle: 'Guide Suprême',
    desc: 'Mobilisation militaire totale et conquête rapide au prix d’une tension diplomatique élevée.'
  },
  communiste: {
    id: 'communiste',
    label: 'République Populaire Communiste',
    short: 'Communiste',
    color: '#DC2626',
    radical: true,
    icon: '⭐',
    leaderTitle: 'Secrétaire Général',
    desc: 'Planification quinquennale centralisée, industrie lourde et contrôle complet de l’État.'
  },
  anarchiste: {
    id: 'anarchiste',
    label: 'Fédération Libertaire Autogérée',
    short: 'Anarchiste',
    color: '#A855F7',
    radical: true,
    icon: '🏴',
    leaderTitle: 'Conseil Fédéral',
    desc: 'Décentralisation radicale, autogestion communale et forte résistance populaire.'
  }
};

const ROYAL_TITLES = Object.assign(
  {
    FR: 'Roi de France',
    UK: 'Roi du Royaume-Uni',
    ES: 'Roi d’Espagne',
    DE: 'Empereur d’Allemagne',
    IT: 'Roi d’Italie',
    RU: 'Tsar de Toutes les Russies',
    JP: 'Empereur du Japon',
    CN: 'Empereur de Chine',
    US: 'Empereur d’Amérique',
    BR: 'Empereur du Brésil',
    IN: 'Maharaja de l’Inde',
    TR: 'Sultan de Turquie',
    EG: 'Pharaon d’Égypte',
    SA: 'Roi d’Arabie',
    MA: 'Roi du Maroc',
    SE: 'Roi de Suède',
    NO: 'Roi de Norvège',
    NL: 'Roi des Pays-Bas',
    BE: 'Roi des Belges',
    PL: 'Roi de Pologne',
    PT: 'Roi du Portugal',
    GR: 'Basileus de Grèce',
    IR: 'Chah d’Iran',
    TH: 'Roi de Thaïlande',
    KR: 'Empereur de Corée',
    MX: 'Empereur du Mexique',
    CA: 'Souverain du Canada',
    AU: 'Souverain d’Australie'
  },
  typeof EXTRA_ROYAL_TITLES !== 'undefined' ? EXTRA_ROYAL_TITLES : {}
);

const NATION_ACCENTS = {
  FR: '#2563EB', US: '#3B82F6', CN: '#EF4444', RU: '#DC2626', DE: '#F59E0B',
  UK: '#1D4ED8', JP: '#F43F5E', IN: '#F97316', BR: '#22C55E', IT: '#10B981',
  ES: '#EAB308', TR: '#E11D48', KR: '#38BDF8', CA: '#EF4444', AU: '#0EA5E9',
  SA: '#16A34A', PL: '#F43F5E', UA: '#3B82F6', MX: '#16A34A', ID: '#DC2626',
  EG: '#D97706', ZA: '#10B981', NG: '#22C55E', AR: '#38BDF8', SE: '#0284C7',
  NO: '#DC2626', FI: '#2563EB', NL: '#F97316', BE: '#EAB308', CH: '#EF4444',
  IL: '#2563EB', IR: '#16A34A', PK: '#15803D', VN: '#DC2626', TH: '#2563EB',
  MA: '#DC2626', DZ: '#16A34A', PT: '#16A34A', GR: '#0EA5E9', CZ: '#2563EB'
};

const FORMABLE_NATIONS_DEF = [
  {
    id: 'FORM_EU', name: 'Fédération Européenne', short: 'Europe Unie', title: 'Président de la Fédération Européenne',
    capital: 'Bruxelles', palace: 'Palais de l’Europe', color: '#2563EB',
    bonusDesc: '+15% PIB, +12% Rayonnement, +10% R&D',
    eligible: ['FR', 'DE', 'IT', 'ES', 'PL', 'NL', 'BE', 'SE', 'AT', 'PT', 'GR', 'CZ', 'RO', 'HU', 'FI', 'IE', 'DK'],
    reqAll: ['FR', 'DE'], reqAny: ['IT', 'ES', 'PL', 'NL', 'BE'], reqAnyCount: 3,
    perks: { pib: 15, soft: 12, rnd: 10 }, flag: { p: '#003399', s: '#FFCC00', a: '#FFFFFF', layout: 'solid', emblem: 'stars' }
  },
  {
    id: 'FORM_FR_EMP', name: 'Premier Empire Français', short: 'Empire Français', title: 'Empereur des Français',
    capital: 'Paris', palace: 'Palais des Tuileries', color: '#1D4ED8',
    bonusDesc: '+14% Armée, +10% Rayonnement',
    eligible: ['FR'], reqAll: ['FR', 'BE'], reqAny: ['IT', 'ES', 'DE', 'NL', 'CH'], reqAnyCount: 2,
    perks: { arm: 14, soft: 10 }, flag: { p: '#002395', s: '#FFFFFF', a: '#ED2939', layout: 'v3', emblem: 'eagle' }
  },
  {
    id: 'FORM_ROMAN', name: 'Imperium Romanum', short: 'Empire Romain', title: 'Auguste Empereur',
    capital: 'Rome', palace: 'Palais du Palatin', color: '#991B1B',
    bonusDesc: '+16% Armée, +15% Rayonnement, +10% Budget',
    eligible: ['IT', 'FR', 'ES', 'GR'], reqAll: ['IT', 'FR', 'ES', 'GR'], reqAny: ['EG', 'TR', 'TN', 'UK'], reqAnyCount: 2,
    perks: { arm: 16, soft: 15, bud: 10 }, flag: { p: '#8B0000', s: '#E5B94C', a: '#FFFFFF', layout: 'solid', emblem: 'eagle' }
  },
  {
    id: 'FORM_IBERIA', name: 'Union Ibérique', short: 'Ibérie', title: 'Souverain d’Ibérie',
    capital: 'Madrid', palace: 'Palais Royal de Madrid', color: '#D97706',
    bonusDesc: '+10% PIB, +10% Commerce maritime',
    eligible: ['ES', 'PT'], reqAll: ['ES', 'PT'], reqAny: [], reqAnyCount: 0,
    perks: { pib: 10, trade: 10 }, flag: { p: '#AA151B', s: '#F1BF00', a: '#006600', layout: 'h3', emblem: 'crown' }
  },
  {
    id: 'FORM_NORDIC', name: 'Union de Kalmar', short: 'Union Nordique', title: 'Haut Conseil Nordique',
    capital: 'Stockholm', palace: 'Palais Royal de Stockholm', color: '#0284C7',
    bonusDesc: '+12% R&D, +12% Pouvoir d’achat',
    eligible: ['SE', 'NO', 'DK', 'FI', 'IS'], reqAll: ['SE', 'NO', 'DK'], reqAny: ['FI', 'IS'], reqAnyCount: 1,
    perks: { rnd: 12, pouv: 12 }, flag: { p: '#FACC15', s: '#DC2626', a: '#1D4ED8', layout: 'cross', emblem: 'crown' }
  },
  {
    id: 'FORM_PLC', name: 'République des Deux Nations', short: 'Intermarium', title: 'Grand Maréchal',
    capital: 'Varsovie', palace: 'Château Royal de Varsovie', color: '#E11D48',
    bonusDesc: '+14% Défense, +8% PIB',
    eligible: ['PL', 'LT', 'UA'], reqAll: ['PL', 'LT'], reqAny: ['UA', 'BY', 'LV', 'EE'], reqAnyCount: 2,
    perks: { arm: 14, pib: 8 }, flag: { p: '#FFFFFF', s: '#DC143C', a: '#E5B94C', layout: 'h2', emblem: 'crown' }
  },
  {
    id: 'FORM_BRITANNIA', name: 'Commonwealth Impérial', short: 'Britannia', title: 'Souverain du Commonwealth',
    capital: 'Londres', palace: 'Palais de Buckingham', color: '#1E40AF',
    bonusDesc: '+15% Commerce, +12% Marine',
    eligible: ['UK', 'CA', 'AU', 'NZ'], reqAll: ['UK', 'IE'], reqAny: ['CA', 'AU', 'NZ', 'IN', 'ZA'], reqAnyCount: 2,
    perks: { trade: 15, arm: 12 }, flag: { p: '#012169', s: '#FFFFFF', a: '#C8102E', layout: 'saltire', emblem: 'crown' }
  },
  {
    id: 'FORM_EURASIA', name: 'Union Eurasienne', short: 'Eurasie', title: 'Président Suprême d’Eurasie',
    capital: 'Moscou', palace: 'Grand Palais du Kremlin', color: '#B91C1C',
    bonusDesc: '+15% Armée, +14% Énergie',
    eligible: ['RU', 'KZ', 'BY'], reqAll: ['RU', 'BY', 'KZ'], reqAny: ['UA', 'UZ', 'AZ', 'AM'], reqAnyCount: 2,
    perks: { arm: 15, bud: 14 }, flag: { p: '#0F172A', s: '#E5B94C', a: '#DC2626', layout: 'h3', emblem: 'eagle' }
  },
  {
    id: 'FORM_OTTOMAN', name: 'Sublime Porte Néo-Ottomane', short: 'Empire Ottoman', title: 'Grand Sultan',
    capital: 'Istanbul', palace: 'Palais de Topkapi', color: '#BE123C',
    bonusDesc: '+14% Armée, +10% Détroits',
    eligible: ['TR'], reqAll: ['TR', 'SY'], reqAny: ['IQ', 'GR', 'BG', 'EG', 'JO'], reqAnyCount: 2,
    perks: { arm: 14, trade: 10 }, flag: { p: '#C8102E', s: '#FFFFFF', a: '#E5B94C', layout: 'solid', emblem: 'crescent' }
  },
  {
    id: 'FORM_ARAB', name: 'Fédération Arabe Unie', short: 'Union Arabe', title: 'Président de l’Union Arabe',
    capital: 'Le Caire', palace: 'Palais d’Abedin', color: '#15803D',
    bonusDesc: '+16% Budget énergétique, +10% Rayonnement',
    eligible: ['EG', 'SA', 'AE', 'IQ', 'MA', 'DZ', 'JO', 'SY', 'OM', 'QA', 'KW'],
    reqAll: ['EG', 'SA'], reqAny: ['IQ', 'SY', 'JO', 'AE', 'DZ', 'MA'], reqAnyCount: 3,
    perks: { bud: 16, soft: 10 }, flag: { p: '#007A3D', s: '#FFFFFF', a: '#CE1126', layout: 'h3', emblem: 'stars' }
  },
  {
    id: 'FORM_MAGHREB', name: 'Grande Union du Maghreb', short: 'Grand Maghreb', title: 'Chef de l’Union Maghrébine',
    capital: 'Alger', palace: 'Palais du Peuple', color: '#059669',
    bonusDesc: '+12% PIB, +10% Stabilité',
    eligible: ['MA', 'DZ', 'TN', 'LY', 'MR'], reqAll: ['MA', 'DZ', 'TN'], reqAny: ['LY', 'MR'], reqAnyCount: 1,
    perks: { pib: 12, pop: 10 }, flag: { p: '#006233', s: '#FFFFFF', a: '#D21034', layout: 'v3', emblem: 'crescent' }
  },
  {
    id: 'FORM_AFRICA', name: 'États-Unis d’Afrique', short: 'Union Africaine', title: 'Président de l’Union Africaine',
    capital: 'Addis-Abeba', palace: 'Palais de l’Union', color: '#16A34A',
    bonusDesc: '+18% Croissance, +15% Population active',
    eligible: ['ZA', 'NG', 'EG', 'KE', 'ET', 'MA', 'DZ', 'GH', 'SN', 'CI', 'CD', 'AO'],
    reqAll: [], reqAny: ['ZA', 'NG', 'EG', 'KE', 'ET', 'MA', 'DZ', 'CD'], reqAnyCount: 5,
    perks: { pib: 18, pop: 15 }, flag: { p: '#15803D', s: '#FACC15', a: '#DC2626', layout: 'h3', emblem: 'sun' }
  },
  {
    id: 'FORM_NAU', name: 'Union Nord-Américaine', short: 'Amérique du Nord', title: 'Président Continental',
    capital: 'Washington', palace: 'Capitole Continental', color: '#1D4ED8',
    bonusDesc: '+18% PIB, +14% R&D, +12% Armée',
    eligible: ['US', 'CA', 'MX'], reqAll: ['US', 'CA', 'MX'], reqAny: [], reqAnyCount: 0,
    perks: { pib: 18, rnd: 14, arm: 12 }, flag: { p: '#1E3A8A', s: '#FFFFFF', a: '#DC2626', layout: 'v3', emblem: 'stars' }
  },
  {
    id: 'FORM_GRAN_COL', name: 'Grande Colombie', short: 'Grande Colombie', title: 'Libertador',
    capital: 'Bogota', palace: 'Palais de Nariño', color: '#CA8A04',
    bonusDesc: '+12% PIB, +10% Armée',
    eligible: ['CO', 'VE', 'EC', 'PA'], reqAll: ['CO', 'VE', 'EC'], reqAny: ['PA'], reqAnyCount: 0,
    perks: { pib: 12, arm: 10 }, flag: { p: '#FACC15', s: '#1D4ED8', a: '#DC2626', layout: 'h3', emblem: 'stars' }
  },
  {
    id: 'FORM_MERCOSUL', name: 'Fédération Sud-Américaine', short: 'Unasur', title: 'Président d’Amérique du Sud',
    capital: 'Brasília', palace: 'Palais du Planalto', color: '#16A34A',
    bonusDesc: '+16% PIB, +12% Agriculture & Ressources',
    eligible: ['BR', 'AR', 'CL', 'CO', 'PE', 'UY', 'PY'],
    reqAll: ['BR', 'AR'], reqAny: ['CL', 'CO', 'PE', 'UY', 'VE'], reqAnyCount: 3,
    perks: { pib: 16, bud: 12 }, flag: { p: '#15803D', s: '#FACC15', a: '#2563EB', layout: 'diagonal', emblem: 'sun' }
  },
  {
    id: 'FORM_CELESTIAL', name: 'Empire Céleste d’Asie', short: 'Empire Céleste', title: 'Fils du Ciel',
    capital: 'Pékin', palace: 'Cité Interdite', color: '#DC2626',
    bonusDesc: '+16% Industrie, +14% Armée',
    eligible: ['CN', 'TW'], reqAll: ['CN', 'TW'], reqAny: ['MN', 'KP', 'VN', 'KR'], reqAnyCount: 2,
    perks: { pib: 16, arm: 14 }, flag: { p: '#DE2910', s: '#FFDE00', a: '#FFFFFF', layout: 'solid', emblem: 'stars' }
  },
  {
    id: 'FORM_PACIFIC', name: 'Sphère de Co-Prospérité du Pacifique', short: 'Union Pacifique', title: 'Chancelier du Pacifique',
    capital: 'Tokyo', palace: 'Palais Impérial de Tokyo', color: '#E11D48',
    bonusDesc: '+16% R&D, +14% Commerce',
    eligible: ['JP', 'KR', 'AU'], reqAll: ['JP', 'KR'], reqAny: ['TW', 'PH', 'ID', 'AU', 'SG'], reqAnyCount: 2,
    perks: { rnd: 16, trade: 14 }, flag: { p: '#FFFFFF', s: '#BC002D', a: '#1D4ED8', layout: 'solid', emblem: 'sun' }
  },
  {
    id: 'FORM_AKHAND', name: 'Fédération du Sous-Continent Indien', short: 'Grande Inde', title: 'Chakravartin',
    capital: 'New Delhi', palace: 'Rashtrapati Bhavan', color: '#EA580C',
    bonusDesc: '+16% PIB, +14% Armée, +10% R&D',
    eligible: ['IN', 'PK', 'BD'], reqAll: ['IN', 'PK', 'BD'], reqAny: ['LK', 'NP'], reqAnyCount: 1,
    perks: { pib: 16, arm: 14, rnd: 10 }, flag: { p: '#FF9933', s: '#FFFFFF', a: '#138808', layout: 'h3', emblem: 'sun' }
  },
  {
    id: 'FORM_ASEAN_FED', name: 'Fédération d’Asie du Sud-Est', short: 'Nusantara-ASEAN', title: 'Président de l’ASEAN',
    capital: 'Singapour', palace: 'Palais de l’Istana', color: '#0EA5E9',
    bonusDesc: '+15% Commerce maritime, +12% PIB',
    eligible: ['ID', 'VN', 'TH', 'PH', 'MY', 'SG'], reqAll: ['ID', 'MY'], reqAny: ['VN', 'TH', 'PH', 'SG'], reqAnyCount: 3,
    perks: { trade: 15, pib: 12 }, flag: { p: '#1E3A8A', s: '#FACC15', a: '#DC2626', layout: 'h3', emblem: 'sun' }
  },
  {
    id: 'FORM_PERSIA', name: 'Grand Empire Perse', short: 'Perse', title: 'Chahanchah',
    capital: 'Téhéran', palace: 'Palais du Golestan', color: '#0D9488',
    bonusDesc: '+14% Armée, +12% Budget',
    eligible: ['IR'], reqAll: ['IR', 'IQ'], reqAny: ['AF', 'AZ', 'TM', 'SY'], reqAnyCount: 2,
    perks: { arm: 14, bud: 12 }, flag: { p: '#239F40', s: '#FFFFFF', a: '#DA0000', layout: 'h3', emblem: 'sun' }
  },
  {
    id: 'FORM_OCEANIA', name: 'Fédération d’Océanie', short: 'Océanie Unie', title: 'Premier Ministre d’Océanie',
    capital: 'Canberra', palace: 'Parliament House', color: '#0284C7',
    bonusDesc: '+14% Commerce, +12% R&D',
    eligible: ['AU', 'NZ'], reqAll: ['AU', 'NZ'], reqAny: ['PG', 'FJ'], reqAnyCount: 1,
    perks: { trade: 14, rnd: 12 }, flag: { p: '#00247D', s: '#FFFFFF', a: '#38BDF8', layout: 'solid', emblem: 'stars' }
  },
  {
    id: 'FORM_BYZANCE', name: 'Empire Byzantin Restauré', short: 'Byzance', title: 'Basileus des Romains',
    capital: 'Constantinople', palace: 'Grand Palais de Constantinople', color: '#7C3AED',
    bonusDesc: '+14% Rayonnement, +12% Armée',
    eligible: ['GR'], reqAll: ['GR', 'TR'], reqAny: ['BG', 'CY', 'MK', 'AL'], reqAnyCount: 1,
    perks: { soft: 14, arm: 12 }, flag: { p: '#6B21A8', s: '#E5B94C', a: '#FFFFFF', layout: 'cross', emblem: 'eagle' }
  },
  {
    id: 'FORM_DACH', name: 'Confédération Germanique', short: 'Grande Allemagne', title: 'Chancelier Impérial',
    capital: 'Berlin', palace: 'Palais du Reichstag', color: '#334155',
    bonusDesc: '+15% Industrie, +12% R&D',
    eligible: ['DE', 'AT', 'CH'], reqAll: ['DE', 'AT'], reqAny: ['CH', 'CZ', 'LU'], reqAnyCount: 1,
    perks: { pib: 15, rnd: 12 }, flag: { p: '#111827', s: '#DC2626', a: '#FACC15', layout: 'h3', emblem: 'eagle' }
  },
  {
    id: 'FORM_BENELUX', name: 'Royaume Uni du Benelux', short: 'Benelux', title: 'Souverain du Benelux',
    capital: 'Bruxelles', palace: 'Palais Royal de Bruxelles', color: '#F97316',
    bonusDesc: '+12% Commerce, +10% Finance',
    eligible: ['NL', 'BE', 'LU'], reqAll: ['NL', 'BE', 'LU'], reqAny: [], reqAnyCount: 0,
    perks: { trade: 12, pib: 10 }, flag: { p: '#AE1C28', s: '#FFFFFF', a: '#21468B', layout: 'h3', emblem: 'crown' }
  },
  {
    id: 'FORM_TERRA', name: 'Fédération Planétaire Terrienne', short: 'Fédération Terrienne', title: 'Secrétaire Suprême de la Terre',
    capital: 'Genève', palace: 'Palais des Nations', color: '#38BDF8',
    bonusDesc: '+25% Toutes jauges · Hégémonie mondiale',
    eligible: null, reqAll: [], reqAny: [], reqAnyCount: 0, reqMinOwned: 40, reqMinConts: 4,
    perks: { pib: 25, arm: 25, rnd: 25, soft: 25 }, flag: { p: '#0C4A6E', s: '#38BDF8', a: '#FACC15', layout: 'solid', emblem: 'globe' }
  }
];

const FLAG_STUDIO_LAYOUTS = [
  { id: 'v3', label: 'Tricolore Vertical' },
  { id: 'h3', label: 'Tricolore Horizontal' },
  { id: 'h2', label: 'Bicolore Horizontal' },
  { id: 'solid', label: 'Champ Uni' },
  { id: 'cross', label: 'Croix Nordique' },
  { id: 'saltire', label: 'Croix de Saint-André' },
  { id: 'diagonal', label: 'Bande Diagonale' },
  { id: 'canton', label: 'Canton Souverain' }
];

const FLAG_STUDIO_EMBLEMS = [
  { id: 'none', label: 'Aucun emblème' },
  { id: 'star', label: 'Étoile Souveraine' },
  { id: 'stars', label: 'Cercle d’Étoiles' },
  { id: 'crown', label: 'Couronne Royale' },
  { id: 'eagle', label: 'Aigle Impérial' },
  { id: 'crescent', label: 'Croissant & Étoile' },
  { id: 'sun', label: 'Soleil Radiant' },
  { id: 'gear', label: 'Étoile & Engrenage' },
  { id: 'globe', label: 'Sphère Planétaire' }
];

const FLAG_IDEOLOGY_STUDIO_DEFAULTS = {
  extreme_gauche: { layout: 'h3', emblem: 'star', p: '#B91C1C', s: '#F43F5E', a: '#FDE047' },
  gauche: { layout: 'v3', emblem: 'none', p: '#1E3A8A', s: '#FFFFFF', a: '#E11D48' },
  centre: { layout: 'v3', emblem: 'none', p: '#0F2A5F', s: '#FFFFFF', a: '#D91E2A' },
  droite: { layout: 'v3', emblem: 'none', p: '#1E3A8A', s: '#FFFFFF', a: '#2563EB' },
  souverainiste: { layout: 'v3', emblem: 'star', p: '#0F172A', s: '#FFFFFF', a: '#B91C1C' },
  monarchie: { layout: 'v3', emblem: 'crown', p: '#1E3A8A', s: '#F8FAFC', a: '#E5B94C' },
  fasciste: { layout: 'solid', emblem: 'eagle', p: '#18181B', s: '#DC2626', a: '#E5B94C' },
  communiste: { layout: 'solid', emblem: 'star', p: '#B91C1C', s: '#FACC15', a: '#DC2626' },
  anarchiste: { layout: 'diagonal', emblem: 'star', p: '#09090B', s: '#DC2626', a: '#F8FAFC' }
};

// Drapeaux reconnaissables des principales puissances mondiales
const KNOWN_FLAGS = {
  FR: { layout: 'v3', p: '#002395', s: '#FFFFFF', a: '#ED2939', emblem: 'none' },
  DE: { layout: 'h3', p: '#111111', s: '#DD0000', a: '#FFCE00', emblem: 'none' },
  IT: { layout: 'v3', p: '#009246', s: '#FFFFFF', a: '#CE2B37', emblem: 'none' },
  ES: { layout: 'h3', p: '#AA151B', s: '#F1BF00', a: '#AA151B', emblem: 'crown' },
  UK: { layout: 'saltire', p: '#012169', s: '#FFFFFF', a: '#C8102E', emblem: 'none' },
  US: { layout: 'canton', p: '#B22234', s: '#FFFFFF', a: '#3C3B6E', emblem: 'stars' },
  CN: { layout: 'solid', p: '#DE2910', s: '#FFDE00', a: '#FFDE00', emblem: 'stars' },
  RU: { layout: 'h3', p: '#FFFFFF', s: '#0039A6', a: '#D52B1E', emblem: 'none' },
  JP: { layout: 'solid', p: '#FFFFFF', s: '#BC002D', a: '#BC002D', emblem: 'sun' },
  IN: { layout: 'h3', p: '#FF9933', s: '#FFFFFF', a: '#138808', emblem: 'sun' },
  BR: { layout: 'solid', p: '#009C3B', s: '#FFDF00', a: '#002776', emblem: 'globe' },
  CA: { layout: 'v3', p: '#D80621', s: '#FFFFFF', a: '#D80621', emblem: 'star' },
  AU: { layout: 'canton', p: '#00008B', s: '#FFFFFF', a: '#FF0000', emblem: 'stars' },
  KR: { layout: 'solid', p: '#FFFFFF', s: '#CD2E3A', a: '#0047A0', emblem: 'globe' },
  TR: { layout: 'solid', p: '#E30A17', s: '#FFFFFF', a: '#FFFFFF', emblem: 'crescent' },
  PL: { layout: 'h2', p: '#FFFFFF', s: '#DC143C', a: '#DC143C', emblem: 'none' },
  UA: { layout: 'h2', p: '#0057B7', s: '#FFD700', a: '#FFD700', emblem: 'none' },
  MX: { layout: 'v3', p: '#006847', s: '#FFFFFF', a: '#CE1126', emblem: 'eagle' },
  AR: { layout: 'h3', p: '#74ACDF', s: '#FFFFFF', a: '#74ACDF', emblem: 'sun' },
  SA: { layout: 'solid', p: '#006C35', s: '#FFFFFF', a: '#FFFFFF', emblem: 'star' },
  EG: { layout: 'h3', p: '#CE1126', s: '#FFFFFF', a: '#000000', emblem: 'eagle' },
  ZA: { layout: 'diagonal', p: '#007A4D', s: '#FFB612', a: '#DE3831', emblem: 'none' },
  NG: { layout: 'v3', p: '#008751', s: '#FFFFFF', a: '#008751', emblem: 'none' },
  ID: { layout: 'h2', p: '#CE1126', s: '#FFFFFF', a: '#FFFFFF', emblem: 'none' },
  VN: { layout: 'solid', p: '#DA251D', s: '#FFFF00', a: '#FFFF00', emblem: 'star' },
  SE: { layout: 'cross', p: '#006AA7', s: '#FECC00', a: '#FECC00', emblem: 'none' },
  NO: { layout: 'cross', p: '#BA0C2F', s: '#00205B', a: '#FFFFFF', emblem: 'none' },
  FI: { layout: 'cross', p: '#FFFFFF', s: '#003580', a: '#003580', emblem: 'none' },
  DK: { layout: 'cross', p: '#C60C30', s: '#FFFFFF', a: '#FFFFFF', emblem: 'none' },
  NL: { layout: 'h3', p: '#AE1C28', s: '#FFFFFF', a: '#21468B', emblem: 'none' },
  BE: { layout: 'v3', p: '#000000', s: '#FDDA24', a: '#EF3340', emblem: 'none' },
  CH: { layout: 'cross', p: '#D52B1E', s: '#FFFFFF', a: '#FFFFFF', emblem: 'none' },
  PT: { layout: 'v3', p: '#006600', s: '#FF0000', a: '#FF0000', emblem: 'crown' },
  GR: { layout: 'canton', p: '#0D5EAF', s: '#FFFFFF', a: '#0D5EAF', emblem: 'none' },
  IL: { layout: 'h3', p: '#0038B8', s: '#FFFFFF', a: '#0038B8', emblem: 'star' },
  IR: { layout: 'h3', p: '#239F40', s: '#FFFFFF', a: '#DA0000', emblem: 'crescent' },
  PK: { layout: 'v3', p: '#FFFFFF', s: '#01411C', a: '#01411C', emblem: 'crescent' },
  MA: { layout: 'solid', p: '#C1272D', s: '#006233', a: '#006233', emblem: 'star' },
  DZ: { layout: 'v3', p: '#006233', s: '#FFFFFF', a: '#FFFFFF', emblem: 'crescent' },
  IE: { layout: 'v3', p: '#169B62', s: '#FFFFFF', a: '#FF883E', emblem: 'none' },
  AT: { layout: 'h3', p: '#ED2939', s: '#FFFFFF', a: '#ED2939', emblem: 'none' },
  BY: { layout: 'h2', p: '#C8313E', s: '#4AA657', a: '#FFFFFF', emblem: 'none' },
  KP: { layout: 'h3', p: '#024FA2', s: '#ED1C27', a: '#024FA2', emblem: 'star' },
  TW: { layout: 'canton', p: '#FE0000', s: '#FFFFFF', a: '#000095', emblem: 'sun' },
  TH: { layout: 'h3', p: '#A51931', s: '#2D2A4A', a: '#A51931', emblem: 'none' },
  CO: { layout: 'h3', p: '#FCD116', s: '#003893', a: '#CE1126', emblem: 'none' },
  CL: { layout: 'h2', p: '#FFFFFF', s: '#D52B1E', a: '#0039A6', emblem: 'star' },
  PE: { layout: 'v3', p: '#D91023', s: '#FFFFFF', a: '#D91023', emblem: 'none' },
  KZ: { layout: 'solid', p: '#00AFCA', s: '#FEC50C', a: '#FEC50C', emblem: 'sun' }
};

function hashFlagId(str) {
  let h = 2166136261;
  const s = String(str || 'XX');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getCountryHeraldicPalette(countryId) {
  if (KNOWN_FLAGS[countryId]) {
    const f = KNOWN_FLAGS[countryId];
    return { p: f.p, s: f.s, a: f.a };
  }
  const fDef = FORMABLE_NATIONS_DEF.find(f => f.id === countryId);
  if (fDef && fDef.flag) {
    return { p: fDef.flag.p, s: fDef.flag.s, a: fDef.flag.a };
  }
  const h = hashFlagId(countryId);
  const primaries = ['#1D4ED8', '#DC2626', '#15803D', '#0F766E', '#7C3AED', '#B45309', '#0369A1', '#BE123C'];
  const accents = ['#FACC15', '#EF4444', '#16A34A', '#2563EB', '#F97316', '#38BDF8', '#E5B94C', '#10B981'];
  return {
    p: primaries[h % primaries.length],
    s: '#F8FAFC',
    a: accents[(h >>> 4) % accents.length]
  };
}

function drawEmblemShape(ctx, emblem, cx, cy, r, color) {
  if (!emblem || emblem === 'none') return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (emblem === 'sun' || emblem === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    if (emblem === 'globe') {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = Math.max(1, r * 0.14);
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.72, r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (emblem === 'crescent') {
    ctx.beginPath();
    ctx.arc(cx - r * 0.12, cy, r * 0.72, 0.28 * Math.PI, 1.72 * Math.PI, false);
    ctx.arc(cx + r * 0.16, cy, r * 0.56, 1.66 * Math.PI, 0.34 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'crown') {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.8, cy + r * 0.45);
    ctx.lineTo(cx - r * 0.9, cy - r * 0.35);
    ctx.lineTo(cx - r * 0.35, cy + r * 0.02);
    ctx.lineTo(cx, cy - r * 0.65);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.02);
    ctx.lineTo(cx + r * 0.9, cy - r * 0.35);
    ctx.lineTo(cx + r * 0.8, cy + r * 0.45);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'eagle') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.68);
    ctx.lineTo(cx + r * 0.28, cy - r * 0.25);
    ctx.lineTo(cx + r * 0.95, cy - r * 0.35);
    ctx.lineTo(cx + r * 0.55, cy + r * 0.15);
    ctx.lineTo(cx + r * 0.35, cy + r * 0.68);
    ctx.lineTo(cx, cy + r * 0.36);
    ctx.lineTo(cx - r * 0.35, cy + r * 0.68);
    ctx.lineTo(cx - r * 0.55, cy + r * 0.15);
    ctx.lineTo(cx - r * 0.95, cy - r * 0.35);
    ctx.lineTo(cx - r * 0.28, cy - r * 0.25);
    ctx.closePath();
    ctx.fill();
  } else if (emblem === 'stars') {
    const count = 6;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 - Math.PI / 2;
      const sx = cx + Math.cos(ang) * r * 0.72;
      const sy = cy + Math.sin(ang) * r * 0.72;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1.2, r * 0.16), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 5-point star (default for 'star' and 'gear')
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r * 0.82 : r * 0.34;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCustomIdeologyFlag(ctx, x, y, w, h, spec) {
  if (!ctx || w <= 0 || h <= 0) return;
  const s = spec || {};
  const layout = s.layout || 'v3';
  const p = s.p || s.primary || '#1D4ED8';
  const sec = s.s || s.secondary || '#FFFFFF';
  const a = s.a || s.accent || '#DC2626';
  const emblem = s.emblem || 'none';
  const emblemCol = s.emblemColor || (layout === 'solid' ? sec : a);

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (layout === 'v3') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w / 3 + 0.5, h);
    ctx.fillStyle = sec; ctx.fillRect(x + w / 3, y, w / 3 + 0.5, h);
    ctx.fillStyle = a; ctx.fillRect(x + (2 * w) / 3, y, w / 3 + 0.5, h);
  } else if (layout === 'h3') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h / 3 + 0.5);
    ctx.fillStyle = sec; ctx.fillRect(x, y + h / 3, w, h / 3 + 0.5);
    ctx.fillStyle = a; ctx.fillRect(x, y + (2 * h) / 3, w, h / 3 + 0.5);
  } else if (layout === 'h2') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h / 2 + 0.5);
    ctx.fillStyle = sec; ctx.fillRect(x, y + h / 2, w, h / 2 + 0.5);
  } else if (layout === 'cross') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = sec;
    ctx.fillRect(x + w * 0.28, y, w * 0.16, h);
    ctx.fillRect(x, y + h * 0.42, w, h * 0.16);
  } else if (layout === 'saltire') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = sec;
    ctx.lineWidth = Math.max(2, h * 0.22);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.strokeStyle = a;
    ctx.lineWidth = Math.max(1.2, h * 0.11);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + h);
    ctx.moveTo(x, y + h * 0.5); ctx.lineTo(x + w, y + h * 0.5);
    ctx.stroke();
  } else if (layout === 'diagonal') {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = sec;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (layout === 'canton') {
    ctx.fillStyle = sec; ctx.fillRect(x, y, w, h);
    const stripes = 7;
    ctx.fillStyle = p;
    for (let i = 0; i < stripes; i += 2) {
      ctx.fillRect(x, y + (i * h) / stripes, w, h / stripes + 0.5);
    }
    ctx.fillStyle = a;
    ctx.fillRect(x, y, w * 0.44, h * 0.54);
  } else {
    ctx.fillStyle = p; ctx.fillRect(x, y, w, h);
  }

  if (emblem && emblem !== 'none') {
    const cx = layout === 'canton' ? x + w * 0.22 : x + w * 0.5;
    const cy = layout === 'canton' ? y + h * 0.27 : y + h * 0.5;
    const r = Math.min(w, h) * (layout === 'canton' ? 0.16 : 0.26);
    drawEmblemShape(ctx, emblem, cx, cy, r, emblemCol);
  }
  ctx.restore();
}

function getBaseFlagSpec(id) {
  if (KNOWN_FLAGS[id]) return KNOWN_FLAGS[id];
  const fDef = FORMABLE_NATIONS_DEF.find(f => f.id === id);
  if (fDef && fDef.flag) return fDef.flag;
  const h = hashFlagId(id);
  const pal = getCountryHeraldicPalette(id);
  const layouts = ['v3', 'h3', 'h2', 'diagonal', 'cross', 'canton'];
  const emblems = ['none', 'none', 'star', 'sun', 'crescent'];
  return {
    layout: layouts[h % layouts.length],
    p: pal.p,
    s: pal.s,
    a: pal.a,
    emblem: emblems[(h >>> 8) % emblems.length]
  };
}

function drawFlag(ctx, id, x, y, w, h, ideologyOverride) {
  if (!ctx || w <= 0 || h <= 0) return;
  const flagId = id || 'FR';
  let ideo = ideologyOverride;
  if (!ideo && typeof state !== 'undefined' && state) {
    if (flagId === state.playerId) ideo = state.regime;
    else if (state.nations && state.nations[flagId]) ideo = state.nations[flagId].ideology;
  }

  // Custom player ideology studio flag override
  if (typeof state !== 'undefined' && state && flagId === state.playerId && state.customFlags && ideo && state.customFlags[ideo]) {
    drawCustomIdeologyFlag(ctx, x, y, w, h, state.customFlags[ideo]);
    return;
  }

  const base = getBaseFlagSpec(flagId);
  if (ideo === 'monarchie') {
    drawCustomIdeologyFlag(ctx, x, y, w, h, { ...base, emblem: 'crown', emblemColor: '#E5B94C' });
  } else if (ideo === 'communiste') {
    drawCustomIdeologyFlag(ctx, x, y, w, h, { layout: 'solid', p: '#B91C1C', s: '#FACC15', a: '#FACC15', emblem: 'star', emblemColor: '#FACC15' });
  } else if (ideo === 'fasciste') {
    drawCustomIdeologyFlag(ctx, x, y, w, h, { layout: 'solid', p: '#18181B', s: '#DC2626', a: '#E5B94C', emblem: 'eagle', emblemColor: '#E5B94C' });
  } else if (ideo === 'anarchiste') {
    drawCustomIdeologyFlag(ctx, x, y, w, h, { layout: 'diagonal', p: '#09090B', s: '#DC2626', a: '#F8FAFC', emblem: 'star', emblemColor: '#F8FAFC' });
  } else {
    drawCustomIdeologyFlag(ctx, x, y, w, h, base);
  }
}

const _flagSpriteCache = new Map();

function invalidateFlagCache(id) {
  if (!id) {
    _flagSpriteCache.clear();
    return;
  }
  const prefix = `${id}|`;
  for (const k of Array.from(_flagSpriteCache.keys())) {
    if (k === id || k.startsWith(prefix)) _flagSpriteCache.delete(k);
  }
}

function getFlagSprite(id, ideologyOverride) {
  const flagId = id || 'FR';
  let ideo = ideologyOverride || '';
  if (!ideo && typeof state !== 'undefined' && state) {
    if (flagId === state.playerId) ideo = state.regime || '';
    else if (state.nations && state.nations[flagId]) ideo = state.nations[flagId].ideology || '';
  }
  const key = `${flagId}|${ideo}`;
  const hit = _flagSpriteCache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = 72;
  cv.height = 48;
  const ctx = cv.getContext('2d');
  if (ctx) drawFlag(ctx, flagId, 0, 0, 72, 48, ideo || undefined);
  if (_flagSpriteCache.size > 600) _flagSpriteCache.clear();
  _flagSpriteCache.set(key, cv);
  return cv;
}

function drawFlagSprite(ctx, id, x, y, w, h, ideologyOverride) {
  if (!ctx || w <= 0 || h <= 0) return;
  const sp = getFlagSprite(id, ideologyOverride);
  if (sp) {
    ctx.drawImage(sp, x, y, w, h);
  } else {
    drawFlag(ctx, id, x, y, w, h, ideologyOverride);
  }
}

function paintFlagToCanvas(canvas, id, ideologyOverride) {
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width || 48;
  const h = canvas.height || 32;
  ctx.clearRect(0, 0, w, h);
  drawFlag(ctx, id, 0, 0, w, h, ideologyOverride);
}
