// Module : countryIdeologySounds.js
// Domaine : Registre Pays × Idéologie (32 grandes puissances + 8 régions culturelles + 9 signatures)

const ANTHEM_AUDIO_BASE_PATH = '/assets/audio/anthems/';
const REGIONAL_AUDIO_BASE_PATH = '/assets/audio/regions/';

const ALL_IDEOLOGY_KEYS = [
  'extreme_gauche',
  'gauche',
  'centre',
  'droite',
  'souverainiste',
  'monarchie',
  'fasciste',
  'communiste',
  'anarchiste'
];

// 8 régions culturelles couvrant l'ensemble des 249 pays/territoires
const CULTURAL_REGION_AUDIO_PROFILES = {
  europe: {
    id: 'europe',
    label: 'Europe',
    icon: '🇪🇺',
    // Gamme classique européenne (majeur/mineur harmonique selon régime)
    majorScale: [0, 2, 4, 5, 7, 9, 11, 12],
    minorScale: [0, 2, 3, 5, 7, 8, 11, 12],
    baseMidi: 60, // C4
    leadWave: 'triangle',
    padWave: 'sawtooth',
    brightness: 1650
  },
  mena: {
    id: 'mena',
    label: 'MENA (Maghreb & Moyen-Orient)',
    icon: '🕌',
    // Mode Hijaz / Phrygien dominant authentique
    majorScale: [0, 1, 4, 5, 7, 8, 11, 12],
    minorScale: [0, 1, 4, 5, 7, 8, 10, 12],
    baseMidi: 62, // D4
    leadWave: 'sawtooth',
    padWave: 'triangle',
    brightness: 1850
  },
  east_asia: {
    id: 'east_asia',
    label: 'Asie de l’Est & Sud-Est',
    icon: '🏯',
    // Pentatonique majeur / In-Sen japonais & asiatique
    majorScale: [0, 2, 4, 7, 9, 12, 14, 16],
    minorScale: [0, 1, 5, 7, 10, 12, 13, 17],
    baseMidi: 64, // E4
    leadWave: 'sine',
    padWave: 'triangle',
    brightness: 1950
  },
  latin_america: {
    id: 'latin_america',
    label: 'Amérique latine & Caraïbes',
    icon: '🌎',
    // Cuivres brillants + mode lydien/mixolydien chaleureux
    majorScale: [0, 2, 4, 6, 7, 9, 11, 12],
    minorScale: [0, 2, 3, 5, 7, 9, 10, 12],
    baseMidi: 59, // B3
    leadWave: 'sawtooth',
    padWave: 'triangle',
    brightness: 1900
  },
  sub_saharan_africa: {
    id: 'sub_saharan_africa',
    label: 'Afrique subsaharienne',
    icon: '🥁',
    // Pentatonique chaleureux & percussif
    majorScale: [0, 2, 4, 7, 9, 12, 14, 16],
    minorScale: [0, 3, 5, 7, 10, 12, 15, 17],
    baseMidi: 57, // A3
    leadWave: 'triangle',
    padWave: 'sine',
    brightness: 1600
  },
  anglo: {
    id: 'anglo',
    label: 'Monde anglo-saxon',
    icon: '🎺',
    // Fanfare cérémonielle (cuivres solennels)
    majorScale: [0, 2, 4, 5, 7, 9, 11, 12],
    minorScale: [0, 2, 3, 5, 7, 8, 10, 12],
    baseMidi: 58, // Bb3 (tonalité classique de fanfare)
    leadWave: 'sawtooth',
    padWave: 'triangle',
    brightness: 1750
  },
  post_soviet: {
    id: 'post_soviet',
    label: 'Espace post-soviétique & Eurasie',
    icon: '🏛️',
    // Chœurs graves & marches mineures solennelles
    majorScale: [0, 2, 4, 5, 7, 9, 11, 12],
    minorScale: [0, 2, 3, 5, 7, 8, 11, 12],
    baseMidi: 55, // G3 (registre choral grave)
    leadWave: 'sawtooth',
    padWave: 'sawtooth',
    brightness: 1400
  },
  oceania: {
    id: 'oceania',
    label: 'Océanie & Pacifique',
    icon: '🌊',
    // Intervalles ouverts & nappes amples
    majorScale: [0, 2, 4, 7, 9, 11, 12, 14],
    minorScale: [0, 2, 3, 7, 9, 10, 12, 14],
    baseMidi: 62, // D4
    leadWave: 'sine',
    padWave: 'sine',
    brightness: 1700
  }
};

// Ensembles ISO explicites pour affiner la région culturelle des 249 pays
const CULTURAL_REGION_SETS = {
  anglo: new Set(['US', 'UK', 'CA', 'IE', 'JM', 'BS', 'BB', 'TT', 'BZ', 'GY', 'AG', 'DM', 'GD', 'KN', 'LC', 'VC', 'BM', 'KY', 'VG', 'TC', 'AI', 'MS', 'FK', 'GI', 'GG', 'JE', 'IM', 'SH']),
  oceania: new Set(['AU', 'NZ', 'PG', 'FJ', 'SB', 'VU', 'WS', 'TO', 'KI', 'FM', 'MH', 'PW', 'NR', 'TV', 'NC', 'PF', 'GU', 'AS', 'MP', 'CK', 'NU', 'TK', 'WF', 'PN', 'NF']),
  post_soviet: new Set(['RU', 'UA', 'BY', 'KZ', 'UZ', 'TM', 'KG', 'TJ', 'GE', 'AM', 'AZ', 'MD', 'EE', 'LV', 'LT', 'MN']),
  mena: new Set(['MA', 'DZ', 'TN', 'LY', 'EG', 'EH', 'MR', 'SD', 'SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'YE', 'IQ', 'SY', 'JO', 'LB', 'IL', 'PS', 'IR', 'TR', 'AF', 'PK', 'CY']),
  east_asia: new Set(['CN', 'JP', 'KR', 'KP', 'TW', 'HK', 'MO', 'VN', 'TH', 'ID', 'MY', 'SG', 'PH', 'MM', 'KH', 'LA', 'BN', 'TL', 'IN', 'BD', 'LK', 'NP', 'BT', 'MV']),
  latin_america: new Set(['MX', 'BR', 'AR', 'CO', 'CL', 'PE', 'VE', 'EC', 'BO', 'PY', 'UY', 'CU', 'DO', 'HT', 'PR', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'SR', 'GF', 'GP', 'MQ', 'AW', 'CW', 'SX', 'BQ', 'BL', 'MF', 'VI'])
};

function resolveCountryCulturalRegion(countryId) {
  const id = String(countryId || '').toUpperCase();
  if (CULTURAL_REGION_SETS.anglo.has(id)) return 'anglo';
  if (CULTURAL_REGION_SETS.post_soviet.has(id)) return 'post_soviet';
  if (CULTURAL_REGION_SETS.mena.has(id)) return 'mena';
  if (CULTURAL_REGION_SETS.east_asia.has(id)) return 'east_asia';
  if (CULTURAL_REGION_SETS.latin_america.has(id)) return 'latin_america';
  if (CULTURAL_REGION_SETS.oceania.has(id)) return 'oceania';
  const def = (typeof COUNTRIES_MAP !== 'undefined' && COUNTRIES_MAP && COUNTRIES_MAP[id]) || null;
  const cont = def ? def.continent : '';
  if (cont === 'AF') return 'sub_saharan_africa';
  if (cont === 'AS') return 'east_asia';
  if (cont === 'SA') return 'latin_america';
  if (cont === 'NA') return 'latin_america';
  if (cont === 'OC') return 'oceania';
  return 'europe';
}

// 9 signatures musicales distinctes (Web Audio API procedural fallback + transition jingles)
const IDEOLOGY_AUDIO_SIGNATURES = {
  communiste: {
    id: 'communiste',
    styleLabel: 'Chœur & Marche Solennelle',
    bpm: 96,
    useMinor: true,
    octaveShift: -5,
    leadVoice: 'brass_choir',
    padVoice: 'choir',
    drumStyle: 'march',
    // Degrés mélodiques (16 pas) inspirés des grandes marches chorales
    melody: [0, 0, 3, 4, 5, 4, 3, 2, 4, 4, 7, 6, 5, 4, 2, 0],
    bass: [0, -5, 0, -5, 3, 0, 4, -5],
    stinger: [0, 3, 4, 7]
  },
  monarchie: {
    id: 'monarchie',
    styleLabel: 'Fanfare Cuivrée & Orgue Royal',
    bpm: 84,
    useMinor: false,
    octaveShift: 0,
    leadVoice: 'royal_brass',
    padVoice: 'organ',
    drumStyle: 'timpani',
    melody: [0, 4, 7, 7, 5, 4, 2, 4, 7, 9, 7, 5, 4, 2, 0, 0],
    bass: [0, 0, 4, 4, 3, 3, 4, 0],
    stinger: [0, 2, 4, 7, 9]
  },
  souverainiste: {
    id: 'souverainiste',
    styleLabel: 'Marche Martiale & Percussions',
    bpm: 112,
    useMinor: false,
    octaveShift: -2,
    leadVoice: 'martial_brass',
    padVoice: 'strings',
    drumStyle: 'snare_march',
    melody: [0, 0, 2, 4, 4, 5, 4, 2, 7, 5, 4, 2, 4, 5, 7, 0],
    bass: [0, 0, 4, 0, 3, 4, 4, 0],
    stinger: [0, 4, 5, 7]
  },
  fasciste: {
    id: 'fasciste',
    styleLabel: 'Marche Martiale Sombre & Cuivres Lourds',
    bpm: 118,
    useMinor: true,
    octaveShift: -7,
    leadVoice: 'heavy_brass',
    padVoice: 'dark_drone',
    drumStyle: 'heavy_march',
    melody: [0, 0, 1, 0, 4, 4, 3, 1, 5, 4, 3, 1, 4, 1, 0, 0],
    bass: [0, 0, 1, 0, 4, 0, 1, 0],
    stinger: [0, 1, 4, 0]
  },
  anarchiste: {
    id: 'anarchiste',
    styleLabel: 'Guitare Rebelle & Percussions Punk',
    bpm: 138,
    useMinor: true,
    octaveShift: -3,
    leadVoice: 'rebel_guitar',
    padVoice: 'power_chord',
    drumStyle: 'rebel_rock',
    melody: [0, 2, 3, 3, 5, 3, 2, 0, 7, 5, 3, 2, 5, 3, 2, 0],
    bass: [0, 0, 3, 3, 5, 5, 4, 2],
    stinger: [0, 3, 5, 7, 5]
  },
  extreme_gauche: {
    id: 'extreme_gauche',
    styleLabel: 'Hymne Militant & Chœur Populaire',
    bpm: 114,
    useMinor: false,
    octaveShift: -2,
    leadVoice: 'brass_choir',
    padVoice: 'choir',
    drumStyle: 'snare_march',
    melody: [0, 2, 4, 5, 7, 5, 4, 2, 5, 7, 9, 7, 5, 4, 2, 0],
    bass: [0, 4, 3, 4, 5, 4, 2, 0],
    stinger: [0, 2, 4, 7]
  },
  gauche: {
    id: 'gauche',
    styleLabel: 'Thème Civique & Cordes Chaleureuses',
    bpm: 102,
    useMinor: false,
    octaveShift: 0,
    leadVoice: 'warm_strings',
    padVoice: 'strings',
    drumStyle: 'soft_pulse',
    melody: [0, 2, 4, 7, 5, 4, 2, 4, 5, 7, 9, 7, 5, 4, 2, 0],
    bass: [0, 5, 3, 4, 5, 2, 4, 0],
    stinger: [0, 4, 5, 7]
  },
  centre: {
    id: 'centre',
    styleLabel: 'Thème Institutionnel & Diplomatique',
    bpm: 92,
    useMinor: false,
    octaveShift: 2,
    leadVoice: 'diplomatic_piano',
    padVoice: 'strings',
    drumStyle: 'soft_pulse',
    melody: [0, 4, 2, 5, 4, 7, 5, 4, 2, 4, 5, 7, 5, 4, 2, 0],
    bass: [0, 3, 4, 0, 5, 3, 4, 0],
    stinger: [0, 2, 4, 7]
  },
  droite: {
    id: 'droite',
    styleLabel: 'Thème Régalien & Orchestre Classique',
    bpm: 98,
    useMinor: false,
    octaveShift: 0,
    leadVoice: 'royal_brass',
    padVoice: 'strings',
    drumStyle: 'timpani',
    melody: [0, 2, 4, 4, 7, 5, 4, 2, 4, 7, 5, 4, 2, 4, 2, 0],
    bass: [0, 4, 0, 4, 3, 4, 4, 0],
    stinger: [0, 4, 7, 4]
  }
};

// Helper interne pour construire une entrée propre et lisible par pays (32 grandes puissances)
function defineCountryAnthemPack(iso, region, titlesByIdeology, overrides = {}) {
  const pack = { _region: region };
  for (let i = 0; i < ALL_IDEOLOGY_KEYS.length; i++) {
    const ideo = ALL_IDEOLOGY_KEYS[i];
    const customOv = overrides && overrides[ideo] ? overrides[ideo] : null;
    pack[ideo] = {
      title: (titlesByIdeology && titlesByIdeology[ideo]) || `Hymne ${iso} (${ideo})`,
      src: (customOv && customOv.src) || `${ANTHEM_AUDIO_BASE_PATH}${iso}_${ideo}.mp3`,
      region,
      bpm: customOv && customOv.bpm ? customOv.bpm : null,
      transpose: customOv && typeof customOv.transpose === 'number' ? customOv.transpose : 0
    };
  }
  return pack;
}

// Registre de mapping Pays × Idéologie pré-rempli pour 32 grandes puissances mondiales.
// Pour ajouter un fichier MP3/OGG local : déposez /public/assets/audio/anthems/{ISO}_{ideology}.mp3
// ou renseignez directement une URL dans `overrides[ideology].src`.
const COUNTRY_IDEOLOGY_SOUNDS = {
  FR: defineCountryAnthemPack('FR', 'europe', {
    centre: 'La Marseillaise — Version Républicaine',
    droite: 'La Marseillaise — Garde Républicaine',
    gauche: 'La Marseillaise — Hymne Civique',
    extreme_gauche: 'Le Chant des Partisans & Commune',
    souverainiste: 'Marche de la Nation Française',
    monarchie: 'Marche Henri IV & Orgue Royal de Reims',
    fasciste: 'Marche d’État Autoritaire',
    communiste: 'L’Internationale — Chœur de Paris',
    anarchiste: 'Chant Noir de la Fédération Libre'
  }),
  DE: defineCountryAnthemPack('DE', 'europe', {
    centre: 'Das Lied der Deutschen — Orchestre Fédéral',
    droite: 'Hymne de Berlin — Cuivres Solennels',
    gauche: 'Chant Social-Démocrate de Weimar',
    extreme_gauche: 'Chœur Ouvrier de la Ruhr',
    souverainiste: 'Marche Fédérale de l’Aigle',
    monarchie: 'Heil dir im Siegerkranz — Fanfare Impériale',
    fasciste: 'Tambours Sombres d’Acier',
    communiste: 'Auferstanden aus Ruinen — Chœur de l’Est',
    anarchiste: 'Guitares Libres de Kreuzberg'
  }),
  US: defineCountryAnthemPack('US', 'anglo', {
    centre: 'Star-Spangled Banner — Orchestre du Capitole',
    droite: 'Hail to the Chief & Fanfare Fédérale',
    gauche: 'America the Beautiful — Cordes Civiques',
    extreme_gauche: 'Solidarity Forever — Chœur Syndical',
    souverainiste: 'Stars and Stripes — Marche Martiale',
    monarchie: 'Fanfare Impériale de Washington',
    fasciste: 'Marche de l’Aigle de Fer',
    communiste: 'Hymne des Conseils Populaires d’Amérique',
    anarchiste: 'Riff Libertaire de la Côte Ouest'
  }),
  CN: defineCountryAnthemPack('CN', 'east_asia', {
    centre: 'Marche des Volontaires — Version Moderne',
    droite: 'Harmonie de la République Chinoise',
    gauche: 'Chant du Renouveau Civique',
    extreme_gauche: 'Chœur Populaire de Shanghai',
    souverainiste: 'Tambours du Dragon Souverain',
    monarchie: 'Gong d’Or de la Cité Interdite',
    fasciste: 'Marche de Fer de l’Orient',
    communiste: 'L’Orient est Rouge — Chœur Solennel',
    anarchiste: 'Cordes Libres du Fleuve Bleu'
  }),
  RU: defineCountryAnthemPack('RU', 'post_soviet', {
    centre: 'Hymne de la Fédération — Orchestre de Moscou',
    droite: 'Marche de l’Aigle Bicéphale',
    gauche: 'Chant Civique de la Volga',
    extreme_gauche: 'Chœur des Travailleurs de Saint-Pétersbourg',
    souverainiste: 'Adieu de Slavianka — Marche Martiale',
    monarchie: 'Dieu Protège le Tsar — Orgue & Cloches',
    fasciste: 'Tambours de l’Hiver de Fer',
    communiste: 'Hymne de l’Union — Chœur de l’Armée Rouge',
    anarchiste: 'Chant Noir de la Steppe Libre'
  }),
  UK: defineCountryAnthemPack('UK', 'anglo', {
    centre: 'Rule, Britannia — Version Parlementaire',
    droite: 'Pomp and Circumstance — Cuivres de Londres',
    gauche: 'Jerusalem — Chœur Civique Britannique',
    extreme_gauche: 'The Red Flag — Chœur Ouvrier',
    souverainiste: 'Marche des Grenadiers de Westminster',
    monarchie: 'God Save the Sovereign — Orgue de Westminster',
    fasciste: 'Marche Sombre de la Tamise',
    communiste: 'Hymne du Commonwealth Populaire',
    anarchiste: 'Punk Rebelle de Londres 77'
  }),
  JP: defineCountryAnthemPack('JP', 'east_asia', {
    centre: 'Kimi ga Yo — Arrangement Moderne',
    droite: 'Marche Cérémonielle de Tokyo',
    gauche: 'Printemps de Kyoto — Cordes & Flûte',
    extreme_gauche: 'Chœur des Syndicats d’Osaka',
    souverainiste: 'Taiko du Soleil Levant',
    monarchie: 'Gagaku Impérial du Chrysanthème',
    fasciste: 'Tambours Martiaux du Pacifique',
    communiste: 'Hymne Populaire de l’Archipel',
    anarchiste: 'Guitare Rebelle de Shibuya'
  }),
  IN: defineCountryAnthemPack('IN', 'east_asia', {
    centre: 'Jana Gana Mana — Orchestre de New Delhi',
    droite: 'Vande Mataram — Cuivres Solennels',
    gauche: 'Chant de l’Union Civique Indienne',
    extreme_gauche: 'Marche Populaire du Bengale',
    souverainiste: 'Tambours de Bharat Souverain',
    monarchie: 'Fanfare Royale du Maharaja',
    fasciste: 'Marche de Fer du Deccan',
    communiste: 'Chœur Rouge de Calcutta',
    anarchiste: 'Percussions Libres du Gange'
  }),
  BR: defineCountryAnthemPack('BR', 'latin_america', {
    centre: 'Hino Nacional Brasileiro — Orchestre de Brasília',
    droite: 'Marche de l’Ordre et du Progrès',
    gauche: 'Chant Civique de Rio',
    extreme_gauche: 'Chœur Populaire de São Paulo',
    souverainiste: 'Cuivres Souverains de l’Amazone',
    monarchie: 'Hymne Impérial de Dom Pedro',
    fasciste: 'Tambours d’Acier de l’Atlantique Sud',
    communiste: 'Marche des Conseils du Brésil',
    anarchiste: 'Percussions & Guitares de Bahia Libre'
  }),
  IT: defineCountryAnthemPack('IT', 'europe', {
    centre: 'Il Canto degli Italiani — Orchestre de Rome',
    droite: 'Fanfare Républicaine du Quirinal',
    gauche: 'Bella Ciao — Arrangement Symphonique',
    extreme_gauche: 'Bandiera Rossa — Chœur de Milan',
    souverainiste: 'Marche des Alpes & de la Méditerranée',
    monarchie: 'Marcia Reale de Savoie — Cuivres & Orgue',
    fasciste: 'Tambours Martiaux de Rome',
    communiste: 'Hymne Populaire de la Péninsule',
    anarchiste: 'Chant Libertaire de Bologne'
  }),
  ES: defineCountryAnthemPack('ES', 'europe', {
    centre: 'Marcha de la Concordia — Orchestre de Madrid',
    droite: 'Fanfare Constitutionnelle d’Espagne',
    gauche: 'Himno de Riego — Arrangement Civique',
    extreme_gauche: 'Chœur Populaire de Barcelone',
    souverainiste: 'Marche des Tercios Souverains',
    monarchie: 'Marcha Real — Orgue & Cuivres de la Couronne',
    fasciste: 'Tambours Lourds de Castille',
    communiste: 'Chœur des Brigades Populaires',
    anarchiste: 'A las Barricadas — Guitares d’Aragon'
  }),
  CA: defineCountryAnthemPack('CA', 'anglo', {
    centre: 'Ô Canada — Orchestre d’Ottawa',
    droite: 'Fanfare Fédérale du Saint-Laurent',
    gauche: 'Harmonie Boréale — Cordes Civiques',
    extreme_gauche: 'Chœur des Travailleurs du Nord',
    souverainiste: 'Marche Souveraine des Grands Lacs',
    monarchie: 'Fanfare Royale du Dominion',
    fasciste: 'Marche Glaciale d’Acier',
    communiste: 'Hymne Populaire Boréal',
    anarchiste: 'Riff Rebelle de Montréal Libre'
  }),
  AU: defineCountryAnthemPack('AU', 'oceania', {
    centre: 'Advance Australia Fair — Orchestre de Canberra',
    droite: 'Fanfare du Pacifique Sud',
    gauche: 'Waltzing Matilda — Arrangement Civique',
    extreme_gauche: 'Chœur des Dockers de Sydney',
    souverainiste: 'Marche Australe de la Croix du Sud',
    monarchie: 'Fanfare Royale d’Océanie',
    fasciste: 'Tambours de Fer de l’Outback',
    communiste: 'Hymne Populaire Austral',
    anarchiste: 'Guitare Libre de Melbourne'
  }),
  KR: defineCountryAnthemPack('KR', 'east_asia', {
    centre: 'Aegukga — Orchestre de Séoul',
    droite: 'Marche de la République de Corée',
    gauche: 'Arirang — Cordes Symphoniques',
    extreme_gauche: 'Chœur Militant de Busan',
    souverainiste: 'Tambours du Tigre de Corée',
    monarchie: 'Fanfare Impériale de Joseon',
    fasciste: 'Marche d’Acier du Fleuve Han',
    communiste: 'Chœur Populaire de la Péninsule',
    anarchiste: 'Guitares Libres de Hongdae'
  }),
  TR: defineCountryAnthemPack('TR', 'mena', {
    centre: 'İstiklâl Marşı — Orchestre d’Ankara',
    droite: 'Marche de la République d’Anatolie',
    gauche: 'Chant Civique du Bosphore',
    extreme_gauche: 'Chœur Ouvrier d’Istanbul',
    souverainiste: 'Marche Martiale d’Anatolie',
    monarchie: 'Mehter Impérial Ottoman — Cuivres & Timbales',
    fasciste: 'Tambours Sombres du Croissant d’Acier',
    communiste: 'Hymne Populaire d’Eurasie',
    anarchiste: 'Guitares & Darbouka Libres d’Izmir'
  }),
  SA: defineCountryAnthemPack('SA', 'mena', {
    centre: 'Hymne d’Arabie — Orchestre de Riyad',
    droite: 'Marche Stratégique du Golfe',
    gauche: 'Harmonie Civique de la Péninsule',
    extreme_gauche: 'Chœur des Travailleurs du Désert',
    souverainiste: 'Tambours Souverains du Hedjaz',
    monarchie: 'Aash Al-Malik — Fanfare Royale d’Arabie',
    fasciste: 'Marche de Sable et d’Acier',
    communiste: 'Hymne Populaire d’Arabie',
    anarchiste: 'Cordes Libres des Oasis'
  }),
  IR: defineCountryAnthemPack('IR', 'mena', {
    centre: 'Hymne de la République d’Iran',
    droite: 'Marche Persane de Téhéran',
    gauche: 'Ey Iran — Arrangement Symphonique',
    extreme_gauche: 'Chœur Populaire d’Ispahan',
    souverainiste: 'Tambours Souverains de Perse',
    monarchie: 'Fanfare Impériale du Shah de Perse',
    fasciste: 'Marche d’Acier du Plateau Iranien',
    communiste: 'Hymne des Conseils d’Iran',
    anarchiste: 'Guitares & Setar Libres de Chiraz'
  }),
  IL: defineCountryAnthemPack('IL', 'mena', {
    centre: 'Hatikvah — Orchestre de Jérusalem',
    droite: 'Fanfare Souveraine du Levant',
    gauche: 'Chant Civique de Tel-Aviv',
    extreme_gauche: 'Chœur des Kibboutz Unis',
    souverainiste: 'Marche Martiale de Sion',
    monarchie: 'Fanfare Royale de Jérusalem',
    fasciste: 'Tambours de Fer de Judée',
    communiste: 'Hymne Populaire du Levant',
    anarchiste: 'Guitares Libres de Haïfa'
  }),
  EG: defineCountryAnthemPack('EG', 'mena', {
    centre: 'Bilady, Bilady — Orchestre du Caire',
    droite: 'Marche Républicaine du Nil',
    gauche: 'Chant Civique d’Alexandrie',
    extreme_gauche: 'Chœur Populaire du Delta',
    souverainiste: 'Tambours Souverains de Suez',
    monarchie: 'Fanfare Royale des Pharaons & du Nil',
    fasciste: 'Marche d’Acier du Désert',
    communiste: 'Hymne Populaire Arabe du Nil',
    anarchiste: 'Percussions Libres du Caire'
  }),
  MA: defineCountryAnthemPack('MA', 'mena', {
    centre: 'Hymne Chérifien — Version Institutionnelle',
    droite: 'Marche de Rabat & de l’Atlas',
    gauche: 'Chant Civique de Casablanca',
    extreme_gauche: 'Chœur Populaire du Rif et de l’Atlas',
    souverainiste: 'Tambours Souverains du Maghreb',
    monarchie: 'Hymne Chérifien — Fanfare Royale du Trône',
    fasciste: 'Marche de Fer de l’Atlas',
    communiste: 'Hymne Populaire du Maghreb',
    anarchiste: 'Guitares & Gnawa Libres de Tanger'
  }),
  DZ: defineCountryAnthemPack('DZ', 'mena', {
    centre: 'Kassaman — Orchestre d’Alger',
    droite: 'Marche de la République Algérienne',
    gauche: 'Chant Civique de la Méditerranée',
    extreme_gauche: 'Chœur Populaire des Aurès',
    souverainiste: 'Tambours Souverains d’Alger',
    monarchie: 'Fanfare Royale du Maghreb Central',
    fasciste: 'Marche d’Acier du Sahara',
    communiste: 'Hymne des Conseils Populaires d’Algérie',
    anarchiste: 'Guitares Libres de Kabylie & d’Oran'
  }),
  ZA: defineCountryAnthemPack('ZA', 'sub_saharan_africa', {
    centre: 'Nkosi Sikelel’ iAfrika — Orchestre de Pretoria',
    droite: 'Fanfare de la Nation Arc-en-Ciel',
    gauche: 'Chœur Civique du Cap',
    extreme_gauche: 'Chœur des Mineurs du Transvaal',
    souverainiste: 'Tambours Souverains d’Afrique Australe',
    monarchie: 'Fanfare Royale du Cap de Bonne-Espérance',
    fasciste: 'Marche d’Acier du Veld',
    communiste: 'Hymne Populaire d’Afrique Australe',
    anarchiste: 'Guitares & Percussions Libres de Johannesburg'
  }),
  NG: defineCountryAnthemPack('NG', 'sub_saharan_africa', {
    centre: 'Hymne Fédéral d’Abuja',
    droite: 'Fanfare Stratégique du Niger',
    gauche: 'Chant Civique de Lagos',
    extreme_gauche: 'Chœur Populaire du Golfe de Guinée',
    souverainiste: 'Tambours Souverains de l’Ouest Africain',
    monarchie: 'Fanfare Royale de l’Oba Souverain',
    fasciste: 'Marche de Fer du Sahel',
    communiste: 'Hymne Populaire du Nigeria',
    anarchiste: 'Afrobeat Rebelle de Lagos Libre'
  }),
  MX: defineCountryAnthemPack('MX', 'latin_america', {
    centre: 'Himno Nacional Mexicano — Orchestre de Mexico',
    droite: 'Fanfare Fédérale de l’Aigle',
    gauche: 'Chant Civique de Guadalajara',
    extreme_gauche: 'Chœur Zapatiste & Populaire',
    souverainiste: 'Marche Martiale de Chapultepec',
    monarchie: 'Fanfare Impériale du Mexique',
    fasciste: 'Tambours de Fer de la Sierra',
    communiste: 'Hymne Populaire des États Mexicains',
    anarchiste: 'Guitares Rebelles d’Oaxaca Libre'
  }),
  AR: defineCountryAnthemPack('AR', 'latin_america', {
    centre: 'Himno Nacional Argentino — Orchestre de Buenos Aires',
    droite: 'Fanfare Australe du Río de la Plata',
    gauche: 'Chant Civique de la Pampa',
    extreme_gauche: 'Chœur Populaire de Córdoba',
    souverainiste: 'Marche Martiale des Andes',
    monarchie: 'Fanfare Royale du Río de la Plata',
    fasciste: 'Tambours d’Acier de Patagonie',
    communiste: 'Hymne Populaire du Cône Sud',
    anarchiste: 'Rock Rebelle de Buenos Aires Libre'
  }),
  PL: defineCountryAnthemPack('PL', 'europe', {
    centre: 'Mazurek Dąbrowskiego — Orchestre de Varsovie',
    droite: 'Fanfare de la Vistule',
    gauche: 'Chant Civique de Gdańsk',
    extreme_gauche: 'Chœur des Chantiers Populaires',
    souverainiste: 'Marche des Hussards de Pologne',
    monarchie: 'Fanfare Royale de Cracovie',
    fasciste: 'Tambours Sombres de la Baltique',
    communiste: 'Hymne Populaire de Pologne',
    anarchiste: 'Guitares Libres de Wrocław'
  }),
  UA: defineCountryAnthemPack('UA', 'post_soviet', {
    centre: 'Chtche ne vmerla — Orchestre de Kiev',
    droite: 'Fanfare du Trident Souverain',
    gauche: 'Chant Civique du Dniepr',
    extreme_gauche: 'Chœur Populaire de Kharkiv',
    souverainiste: 'Marche Cosaque de Zaporijjia',
    monarchie: 'Fanfare du Grand-Prince de Kiev',
    fasciste: 'Tambours de Fer de la Steppe',
    communiste: 'Hymne des Conseils d’Ukraine',
    anarchiste: 'Chant Noir de la Makhnovchtchina Libre'
  }),
  SE: defineCountryAnthemPack('SE', 'europe', {
    centre: 'Du gamla, Du fria — Orchestre de Stockholm',
    droite: 'Fanfare Nordique de Scandinavie',
    gauche: 'Chant Social-Démocrate du Nord',
    extreme_gauche: 'Chœur Ouvrier de Göteborg',
    souverainiste: 'Marche Nordique de la Couronne d’Acier',
    monarchie: 'Kungssången — Orgue Royal de Stockholm',
    fasciste: 'Tambours Glacés de la Baltique',
    communiste: 'Hymne Populaire de Scandinavie',
    anarchiste: 'Guitares Libres de Malmö'
  }),
  CH: defineCountryAnthemPack('CH', 'europe', {
    centre: 'Cantique Suisse — Orchestre de Berne',
    droite: 'Fanfare Fédérale des Cantons',
    gauche: 'Chant Civique du Léman',
    extreme_gauche: 'Chœur Ouvrier de Zurich',
    souverainiste: 'Marche Alpine du Réduit National',
    monarchie: 'Fanfare du Grand-Duc Helvétique',
    fasciste: 'Tambours de Fer des Alpes',
    communiste: 'Hymne Populaire Helvétique',
    anarchiste: 'Guitares Libres du Jura Libertaire'
  }),
  ID: defineCountryAnthemPack('ID', 'east_asia', {
    centre: 'Indonesia Raya — Orchestre de Jakarta',
    droite: 'Fanfare de l’Archipel',
    gauche: 'Chant Civique de Java',
    extreme_gauche: 'Chœur Populaire de Surabaya',
    souverainiste: 'Tambours Souverains de Nusantara',
    monarchie: 'Gamelan Royal de Majapahit',
    fasciste: 'Marche d’Acier de la Sonde',
    communiste: 'Hymne Populaire de l’Archipel',
    anarchiste: 'Percussions & Guitares Libres de Bali'
  }),
  PK: defineCountryAnthemPack('PK', 'mena', {
    centre: 'Qaumi Taranah — Orchestre d’Islamabad',
    droite: 'Fanfare Stratégique de l’Indus',
    gauche: 'Chant Civique de Lahore',
    extreme_gauche: 'Chœur Populaire de Karachi',
    souverainiste: 'Tambours Martiaux de l’Indus',
    monarchie: 'Fanfare du Grand Émir d’Indus',
    fasciste: 'Marche de Fer du Karakoram',
    communiste: 'Hymne Populaire de l’Indus',
    anarchiste: 'Cordes Libres de Peshawar'
  }),
  VN: defineCountryAnthemPack('VN', 'east_asia', {
    centre: 'Tiến Quân Ca — Orchestre de Hanoï',
    droite: 'Fanfare du Mékong',
    gauche: 'Chant Civique de Hué',
    extreme_gauche: 'Chœur Populaire du Fleuve Rouge',
    souverainiste: 'Tambours Souverains du Dragon d’Or',
    monarchie: 'Fanfare Impériale de la Cité de Hué',
    fasciste: 'Marche de Fer d’Indochine',
    communiste: 'Marche vers le Front — Chœur de Hanoï',
    anarchiste: 'Guitares Libres de Saïgon'
  })
};
