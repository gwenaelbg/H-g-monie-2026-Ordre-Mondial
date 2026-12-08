// Module : 02-geo-world-data.js
// Domaine : Projection Equal Earth (Šavrič et al., 2018), 249 nations, 5 conseils, 10 détroits, 8 câbles & Atlas Natural Earth

const LOGICAL_W = 1400;
const LOGICAL_H = 720;
const MAP_LAT_MIN = -56.5;
const MAP_LAT_MAX = 79.5;
const EE_OUTLINE_LAT_MIN = -60.0;
const EE_OUTLINE_LAT_MAX = 84.0;
const EE_A1 = 1.340264;
const EE_A2 = -0.081106;
const EE_A3 = 0.000893;
const EE_A4 = 0.003796;
const EE_M = Math.sqrt(3) * 0.5;
const EE_TWO_SQRT3_OVER_3 = (2 * Math.sqrt(3)) / 3;
function _eeRaw(lonDeg, latDeg) {
const phi = (latDeg * Math.PI) / 180;
const lam = (lonDeg * Math.PI) / 180;
const theta = Math.asin(Math.max(-1, Math.min(1, EE_M * Math.sin(phi))));
const t2 = theta * theta;
const t6 = t2 * t2 * t2;
const d = EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2);
const x = (EE_TWO_SQRT3_OVER_3 * lam * Math.cos(theta)) / d;
const y = theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2));
return [x, y];
}
const EE_MAX_RAW_X = _eeRaw(180, 0)[0];
const EE_TOP_RAW_Y = _eeRaw(0, EE_OUTLINE_LAT_MAX)[1];
const EE_BOT_RAW_Y = _eeRaw(0, EE_OUTLINE_LAT_MIN)[1];
const EE_SCALE = Math.min((LOGICAL_W - 8) / (2 * EE_MAX_RAW_X), (LOGICAL_H - 12) / (EE_TOP_RAW_Y - EE_BOT_RAW_Y));
const EE_CX = LOGICAL_W * 0.5;
const EE_CY = LOGICAL_H * 0.5 + ((EE_TOP_RAW_Y + EE_BOT_RAW_Y) * 0.5) * EE_SCALE;
function projectLonLat(lon, lat) {
const normLon = Math.max(-180, Math.min(180, lon));
const clampedLat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, lat));
const raw = _eeRaw(normLon, clampedLat);
const x = EE_CX + raw[0] * EE_SCALE;
const y = EE_CY - raw[1] * EE_SCALE;
return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
function projectLonLatUnclampedLat(lon, lat) {
const normLon = Math.max(-180, Math.min(180, lon));
const clampedLat = Math.max(-89.9, Math.min(89.9, lat));
const raw = _eeRaw(normLon, clampedLat);
const x = EE_CX + raw[0] * EE_SCALE;
const y = EE_CY - raw[1] * EE_SCALE;
return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
function projectLonLatUnwrapped(lon, lat) {
const clampedLat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, lat));
const raw = _eeRaw(lon, clampedLat);
const x = EE_CX + raw[0] * EE_SCALE;
const y = EE_CY - raw[1] * EE_SCALE;
return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
function unprojectEqualEarth(lx, ly) {
const rx = (lx - EE_CX) / EE_SCALE;
const ry = (EE_CY - ly) / EE_SCALE;
let theta = ry / EE_A1;
const maxTheta = Math.PI / 3;
if (theta > maxTheta) theta = maxTheta;
else if (theta < -maxTheta) theta = -maxTheta;
for (let it = 0; it < 7; it++) {
const t2 = theta * theta;
const t6 = t2 * t2 * t2;
const f = theta * (EE_A1 + EE_A2 * t2 + t6 * (EE_A3 + EE_A4 * t2)) - ry;
const df = EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2);
const step = f / df;
theta -= step;
if (Math.abs(step) < 1e-11) break;
}
const t2 = theta * theta;
const t6 = t2 * t2 * t2;
const df = EE_A1 + 3 * EE_A2 * t2 + t6 * (7 * EE_A3 + 9 * EE_A4 * t2);
const cosT = Math.max(0.05, Math.cos(theta));
const lam = (rx * df) / (EE_TWO_SQRT3_OVER_3 * cosT);
const sinPhi = Math.max(-1, Math.min(1, Math.sin(theta) / EE_M));
const lat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, (Math.asin(sinPhi) * 180) / Math.PI));
const lon = Math.max(-180, Math.min(180, (lam * 180) / Math.PI));
return [lon, lat];
}
function wrapLogicalX(lx) {
return ((lx % LOGICAL_W) + LOGICAL_W) % LOGICAL_W;
}
function shortestWrappedDeltaX(fromX, toX) {
let dx = toX - fromX;
if (dx > LOGICAL_W * 0.5) dx -= LOGICAL_W;
else if (dx < -LOGICAL_W * 0.5) dx += LOGICAL_W;
return dx;
}
function shortestWrappedTargetX(x1, x2) {
return x1 + shortestWrappedDeltaX(x1, x2);
}
const _LEGACY_MILLER_TOP = 1.25 * Math.log(Math.tan(Math.PI * 0.25 + 0.4 * ((MAP_LAT_MAX * Math.PI) / 180)));
const _LEGACY_MILLER_BOT = 1.25 * Math.log(Math.tan(Math.PI * 0.25 + 0.4 * ((MAP_LAT_MIN * Math.PI) / 180)));
function _legacyMillerToEqualEarth(mx, myPx) {
const lon = (mx / LOGICAL_W) * 360 - 180;
const frac = (myPx - 8) / (LOGICAL_H - 16);
const my = _LEGACY_MILLER_TOP - frac * (_LEGACY_MILLER_TOP - _LEGACY_MILLER_BOT);
const latRad = 2.5 * Math.atan(Math.exp(0.8 * my)) - 0.625 * Math.PI;
const lat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, (latRad * 180) / Math.PI));
return projectLonLat(lon, lat);
}
function tEU(polys) {
return polys.map(poly => {
const conv = poly.map(([x, y]) => _legacyMillerToEqualEarth(x * 0.34 + 572, y * 0.34 + 78));
conv._eeProjected = true;
return conv;
});
}
function pEU(pt) {
return _legacyMillerToEqualEarth(pt[0] * 0.34 + 572, pt[1] * 0.34 + 78);
}
const CONTINENTS_DEF = [
{
id: 'NA',
councilId: 'oea',
name: 'Amérique du Nord & Caraïbes',
shortLabel: 'AMÉRIQUE DU NORD',
accent: '#38BDF8',
accentRgb: '56, 189, 248',
bonusTitle: 'Suprématie Financière & Tech',
bonusDesc: '+2 % Budget et +1 % PIB tous les 2 mois.',
unlockRule: 'Contrôler, vassaliser ou allier au moins 10 des 23 nations nord-américaines, centraméricaines et caribéennes.',
labelLonLat: [-101, 47],
labelXY: projectLonLat(-101, 47),
nations: ['US', 'CA', 'MX', 'CU', 'GT', 'PA', 'CR', 'DO', 'HT', 'JM', 'HN', 'NI', 'SV', 'BZ', 'BS', 'TT', 'BB', 'LC', 'GD', 'VC', 'AG', 'DM', 'KN'],
clickDirect: false,
hitLonLat: [[-169,68],[-138,72],[-94,76],[-52,78],[-24,72],[-45,58],[-54,46],[-64,32],[-59,13],[-77,7],[-85,8],[-106,17],[-118,31],[-132,52],[-165,55]],
hitPoly: []
},
{
id: 'SA',
councilId: 'oea',
name: 'Amérique du Sud',
shortLabel: 'AMÉRIQUE DU SUD',
accent: '#34D399',
accentRgb: '52, 211, 153',
bonusTitle: 'Grenier Agricole & Matières Premières',
bonusDesc: '+2 % Pouvoir d’achat et +1 % PIB tous les 2 mois.',
unlockRule: 'Contrôler/allier au moins 6 des 12 nations sud-américaines, ou signer le Pacte Continental Sud-Américain.',
labelLonLat: [-59, -15],
labelXY: projectLonLat(-59, -15),
nations: ['BR', 'AR', 'CO', 'CL', 'VE', 'PE', 'EC', 'BO', 'PY', 'UY', 'GY', 'SR'],
clickDirect: true,
hitLonLat: [[-82,9],[-74,13],[-61,11],[-50,4],[-34,-6],[-36,-22],[-52,-36],[-64,-55],[-75,-55],[-76,-36],[-82,-16],[-82,1]],
hitPoly: []
},
{
id: 'EU',
councilId: 'conseil_europe',
name: 'Europe',
shortLabel: 'EUROPE',
accent: '#818CF8',
accentRgb: '129, 140, 248',
bonusTitle: 'Rayonnement & Innovation Industrielle',
bonusDesc: '+2 % PIB tous les 2 mois et +1 % Rayonnement Culturel / mois.',
unlockRule: 'Contrôler, vassaliser ou allier au moins 20 des 48 nations européennes et caucasiennes.',
labelLonLat: [13, 55.5],
labelXY: projectLonLat(13, 55.5),
nations: ['FR','UK','ES','PT','BE','NL','DE','CH','IT','AT','PL','UA','SE','NO','FI','GR','RO','IE','DK','CZ','HU','BG','RS','HR','SK','BY','LT','LV','IS','EE','SI','BA','AL','MK','ME','MD','LU','MT','CY','XK','AD','MC','SM','LI','VA','GE','AM','AZ'],
clickDirect: false,
hitLonLat: [[-24,66],[4,72],[28,72],[34,62],[39,51],[50,42],[44,39],[29,42],[25,35],[13,36],[-6,36],[-11,43],[-11,55]],
hitPoly: []
},
{
id: 'AF',
councilId: 'union_africaine',
name: 'Afrique',
shortLabel: 'AFRIQUE',
accent: '#F59E0B',
accentRgb: '245, 158, 11',
bonusTitle: 'Ressources Minières & Terres Rares',
bonusDesc: '+2 % PIB tous les 2 mois et -25 % sur le coût des Grands Projets.',
unlockRule: 'Contrôler/allier au moins 20 des 54 nations africaines ou signer un Partenariat Africain.',
labelLonLat: [19, 10],
labelXY: projectLonLat(19, 10),
nations: ['MA','DZ','EG','ZA','NG','CD','ET','KE','TN','LY','SD','SN','CI','GH','CM','AO','TZ','UG','MZ','MG','SS','ML','NE','TD','BF','MR','GN','SL','LR','TG','BJ','GM','GW','CV','GA','CG','CF','GQ','ST','RW','BI','SO','ER','DJ','ZM','ZW','MW','BW','NA','LS','SZ','MU','SC','KM'],
clickDirect: true,
hitLonLat: [[-18,28],[-6,35],[11,37],[32,32],[42,13],[52,12],[52,-15],[49,-27],[32,-35],[17,-36],[11,-18],[7,2],[-10,4],[-19,15]],
hitPoly: []
},
{
id: 'ME',
councilId: 'dialogue_asiatique',
name: 'Moyen-Orient',
shortLabel: 'MOYEN-ORIENT',
accent: '#FB923C',
accentRgb: '251, 146, 60',
bonusTitle: 'Contrôle Énergétique Mondial',
bonusDesc: '+2 % Budget tous les 2 mois et immunité totale aux pénuries d’énergie (⚡).',
unlockRule: 'Contrôler, vassaliser ou allier au moins 7 des 15 nations du Moyen-Orient.',
labelLonLat: [45, 25],
labelXY: projectLonLat(45, 25),
nations: ['IL', 'IR', 'TR', 'SA', 'AE', 'IQ', 'SY', 'JO', 'OM', 'YE', 'KW', 'QA', 'BH', 'LB', 'PS'],
clickDirect: false,
hitLonLat: [[26,41],[44,41],[55,38],[63,36],[62,25],[59,16],[44,12],[34,29],[27,36]],
hitPoly: []
},
{
id: 'AS',
councilId: 'dialogue_asiatique',
name: 'Asie',
shortLabel: 'ASIE',
accent: '#F472B6',
accentRgb: '244, 114, 182',
bonusTitle: 'Puissance Manufacturière & Démographique',
bonusDesc: '+2 % Armée et +1 % Pouvoir d’achat tous les 2 mois.',
unlockRule: 'Contrôler, vassaliser ou allier au moins 14 des 31 nations asiatiques.',
labelLonLat: [95, 45],
labelXY: projectLonLat(95, 45),
nations: ['RU','CN','IN','PK','JP','KR','ID','VN','KZ','TH','MY','PH','BD','MM','UZ','MN','AF','KP','TW','SG','KH','LA','LK','NP','BT','MV','BN','TL','TM','KG','TJ'],
clickDirect: false,
hitLonLat: [[34,69],[75,76],[135,76],[179,68],[162,48],[146,35],[130,18],[135,-8],[102,-10],[82,5],[66,24],[61,36],[48,46],[38,56]],
hitPoly: []
},
{
id: 'OC',
councilId: 'forum_pacifique',
name: 'Océanie',
shortLabel: 'OCÉANIE',
accent: '#2DD4BF',
accentRgb: '45, 212, 191',
bonusTitle: 'Contrôle Maritime Indo-Pacifique',
bonusDesc: '+1 % PIB, +1 % Budget / 2 mois et +15 % efficacité militaire expéditionnaire.',
unlockRule: 'Contrôler ou allier au moins 6 des 14 nations océaniennes et insulaires du Pacifique.',
labelLonLat: [135, -24],
labelXY: projectLonLat(135, -24),
nations: ['AU', 'NZ', 'PG', 'FJ', 'SB', 'VU', 'WS', 'TO', 'KI', 'FM', 'MH', 'PW', 'TV', 'NR'],
clickDirect: false,
hitLonLat: [[112,-14],[136,-2],[168,-5],[179,-16],[179,-47],[162,-48],[144,-43],[113,-35]],
hitPoly: []
}
];
const CONTINENT_MARITIME_DIVIDERS = [
// Détroit de Gibraltar & Bassin méditerranéen (Europe / Afrique)
[[-9.5, 36.2], [-5.6, 35.95], [0.5, 37.2], [6.5, 37.9], [11.6, 37.4], [14.8, 35.4], [21.5, 34.4], [27.4, 34.8], [32.4, 33.4]],
// Mer Égée, Bosphore & Mer Noire (Europe / Moyen-Orient)
[[27.4, 34.8], [26.3, 37.8], [25.9, 39.8], [28.9, 41.2], [35.5, 42.4], [41.2, 41.6]],
// Mer Rouge & Bab el-Mandeb (Afrique / Moyen-Orient)
[[32.6, 29.8], [34.9, 26.8], [38.2, 21.5], [41.3, 15.8], [43.4, 12.6], [48.5, 12.7], [53.2, 13.8]],
// Mer Caspienne (Europe / Asie / Moyen-Orient)
[[49.2, 38.6], [51.1, 40.4], [50.4, 43.2], [49.2, 45.6]],
// Caraïbes / Isthme de Panama (Amérique du Nord / Amérique du Sud)
[[-83.2, 6.4], [-78.2, 8.2], [-76.8, 10.2], [-71.5, 12.6], [-64.5, 11.4], [-60.3, 10.6]],
// Mer de Timor, Arafura & Wallacea (Asie / Océanie)
[[122.0, -11.8], [126.8, -9.6], [131.6, -7.8], [135.4, -5.8], [139.2, -3.2], [141.0, -2.5], [141.2, 2.2]],
// Détroit de Béring (Asie / Amérique du Nord)
[[-173.5, 62.5], [-169.0, 65.7], [-168.8, 69.2]]
];
const CONTINENTAL_COUNCILS = [
{
id: 'union_africaine',
name: 'Union africaine',
shortName: 'Union africaine',
continentLabel: 'Afrique',
icon: '🌍',
seat: 'Addis-Abeba',
accent: '#30D158',
continents: ['AF'],
motto: 'Intégration continentale, paix africaine et souveraineté sur les ressources stratégiques.',
shockXY: [736, 422]
},
{
id: 'conseil_europe',
name: "Conseil de l'Europe",
shortName: "Conseil de l'Europe",
continentLabel: 'Europe',
icon: '🇪🇺',
seat: 'Strasbourg',
accent: '#0A84FF',
continents: ['EU'],
motto: 'Coopération démocratique, souveraineté industrielle et architecture de sécurité européenne.',
shockXY: [712, 102]
},
{
id: 'oea',
name: 'Organisation des États américains',
shortName: 'OEA (Amérique)',
continentLabel: 'Amérique',
icon: '🌎',
seat: 'Washington',
accent: '#FF9F0A',
continents: ['NA', 'SA'],
motto: 'Dialogue hémisphérique, corridors commerciaux panaméricains et sécurité collective.',
shockXY: [330, 310]
},
{
id: 'dialogue_asiatique',
name: 'Dialogue de coopération asiatique',
shortName: 'Dialogue asiatique',
continentLabel: 'Asie',
icon: '🌏',
seat: 'Koweït · Bangkok',
accent: '#BF5AF2',
continents: ['AS', 'ME'],
motto: 'Interconnexion énergétique, chaînes de valeur technologiques et stabilité panasiatique.',
shockXY: [1060, 240]
},
{
id: 'forum_pacifique',
name: 'Forum des îles du Pacifique',
shortName: 'Forum Pacifique',
continentLabel: 'Océanie',
icon: '🌊',
seat: 'Suva',
accent: '#64D2FF',
continents: ['OC'],
motto: 'Pacte Bleu maritime, résilience climatique et sécurité conjointe de l’Indo-Pacifique.',
shockXY: [1222, 526]
}
];
const CONTINENTAL_COUNCILS_MAP = Object.fromEntries(CONTINENTAL_COUNCILS.map(c => [c.id, c]));
const STRAITS_DEF = [
{
id: 'gibraltar',
name: 'Détroit de Gibraltar',
short: 'Gibraltar',
lonLat: [-5.55, 35.95],
xy: [604, 266],
riparians: ['ES', 'MA', 'PT', 'GI'],
desc: 'Verrou stratégique reliant l’océan Atlantique et la mer Méditerranée.'
},
{
id: 'suez',
name: 'Canal de Suez',
short: 'Suez',
lonLat: [32.35, 30.55],
xy: [876, 294],
riparians: ['EG', 'IL', 'SA', 'JO'],
desc: 'Artère maritime vitale reliant l’Europe à l’océan Indien et à l’Asie.'
},
{
id: 'bab_el_mandeb',
name: 'Détroit de Bab el-Mandeb',
short: 'Bab el-Mandeb',
lonLat: [43.33, 12.65],
xy: [918, 372],
riparians: ['DJ', 'YE', 'ER', 'SO', 'ET', 'SA', 'XS'],
desc: 'Verrou méridional de la mer Rouge contrôlant le transit entre Suez et l’océan Indien.'
},
{
id: 'bosphorus',
name: 'Détroit du Bosphore',
short: 'Bosphore',
lonLat: [29.08, 41.12],
xy: [862, 212],
riparians: ['TR', 'GR', 'BG', 'GE'],
desc: 'Seul débouché naval reliant la mer Noire à la Méditerranée orientale.'
},
{
id: 'hormuz',
name: 'Détroit d’Ormuz',
short: 'Ormuz',
lonLat: [56.25, 26.57],
xy: [994, 304],
riparians: ['IR', 'SA', 'AE', 'OM', 'QA', 'BH'],
desc: 'Goulot énergétique critique par où transite 20 % du pétrole mondial.'
},
{
id: 'malacca',
name: 'Détroit de Malacca',
short: 'Malacca',
lonLat: [101.20, 2.50],
xy: [1156, 424],
riparians: ['SG', 'MY', 'ID', 'BN', 'TH'],
desc: 'Carrefour commercial Indo-Pacifique clé des échanges maritimes asiatiques.'
},
{
id: 'taiwan',
name: 'Détroit de Taïwan',
short: 'Taïwan',
lonLat: [119.55, 24.15],
xy: [1228, 326],
riparians: ['TW', 'CN', 'JP', 'PH', 'HK'],
desc: 'Corridor névralgique des semi-conducteurs et de la marine du Pacifique Ouest.'
},
{
id: 'panama',
name: 'Canal de Panama',
short: 'Panama',
lonLat: [-79.68, 9.08],
xy: [324, 344],
riparians: ['PA', 'CO', 'CR', 'MX', 'US'],
desc: 'Axe interocéanique majeur reliant l’Atlantique au Pacifique.'
},
{
id: 'northwest_passage',
name: 'Passage du Nord-Ouest',
short: 'Nord-Ouest',
lonLat: [-95.00, 74.20],
xy: [340, 44],
riparians: ['CA', 'GL', 'US', 'DK'],
desc: 'Route maritime arctique stratégique reliant l’Atlantique Nord au Pacifique par le Grand Nord.'
},
{
id: 'bering',
name: 'Détroit de Béring',
short: 'Béring',
lonLat: [-168.97, 65.75],
xy: [46, 84],
riparians: ['RU', 'US'],
desc: 'Charnière stratégique arctique séparant l’Asie et l’Amérique du Nord entre Pacifique et océan Arctique.'
}
];
const COUNTRIES_DEF = [
{
id: 'US', name: 'États-Unis', adj: 'américaine', capital: 'Washington', palace: 'Maison-Blanche',
continent: 'NA', tier: 'superpuissance', tierLabel: 'Superpuissance', warCostMult: 0.74, specialty: 'Finance / Tech / Nucléaire',
titleDefault: 'Président des États-Unis',
desc: 'Première puissance financière, technologique et aéronavale mondiale projetant son influence sur tous les océans.',
passiveTrait: { key: 'us_hegemon', icon: '💵', name: 'Hégémonie Financière', desc: '-15 % sur le coût des Grands Projets et +1 % Budget/mois en temps de paix.' },
neighbors: ['CA', 'MX', 'UK', 'FR', 'ES', 'PT', 'CN', 'RU', 'JP', 'KR', 'AU', 'BR', 'MA'],
landNeighbors: ['CA', 'MX'],
seaLinks: ['CA', 'MX', 'UK', 'FR', 'ES', 'PT', 'RU', 'CN', 'JP', 'KR', 'AU', 'BR', 'AR', 'MA'],
isLandlocked: false,
baseStats: { pop: 54, pib: 84, pouv: 64, bud: 60, arm: 88 },
defaultIdeology: 'droite',
capXY: [338, 206], flagXY: [256, 202],
polys: [
[[152,154],[182,154],[216,154],[252,154],[284,154],[300,160],[314,168],[328,172],[344,166],[358,162],[368,154],[378,160],[382,168],[370,178],[358,186],[350,198],[346,210],[334,224],[324,238],[328,256],[326,274],[318,274],[312,258],[306,246],[292,246],[278,250],[262,254],[250,266],[244,274],[234,264],[222,250],[208,242],[188,236],[168,228],[156,220],[146,202],[142,182],[148,166]],
[[46,96],[64,82],[88,74],[116,74],[130,84],[128,116],[142,130],[136,134],[118,118],[102,118],[88,124],[72,132],[58,128],[46,116],[54,106]],
[[74,284],[82,286],[88,292],[82,296],[74,290]]
]
},
{
id: 'CA', name: 'Canada', adj: 'canadienne', capital: 'Ottawa', palace: 'Colline du Parlement',
continent: 'NA', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.90, specialty: 'Énergie / Arctique / Minerais',
titleDefault: 'Premier ministre',
desc: 'Géant territorial boréal doté d’immenses réserves énergétiques, minières et de routes polaires stratégiques.',
passiveTrait: { key: 'ca_arctic', icon: '❄️', name: 'Réserve Boréale & Arctique', desc: '+0,6 % Budget/mois en temps de paix et pénuries énergétiques atténuées.' },
neighbors: ['US', 'UK', 'FR', 'RU', 'JP'],
landNeighbors: ['US'],
seaLinks: ['US', 'UK', 'FR', 'RU', 'JP'],
isLandlocked: false,
baseStats: { pop: 64, pib: 72, pouv: 66, bud: 62, arm: 54 },
defaultIdeology: 'centre',
capXY: [348, 154], flagXY: [264, 114],
polys: [
[[116,74],[130,84],[128,116],[142,130],[152,154],[182,154],[216,154],[252,154],[284,154],[300,160],[314,168],[328,172],[344,166],[358,162],[368,154],[384,158],[398,148],[414,136],[408,116],[394,104],[376,94],[358,108],[352,134],[334,142],[318,130],[316,106],[330,90],[316,74],[284,68],[242,66],[198,64],[154,66]],
[[344,68],[376,56],[404,76],[394,94],[364,90],[348,80]],
[[254,48],[292,44],[308,58],[280,64],[252,58]],
[[328,34],[368,26],[386,40],[354,50],[326,46]],
[[410,142],[424,138],[426,154],[412,156]]
]
},
{
id: 'MX', name: 'Mexique', adj: 'mexicaine', capital: 'Mexico', palace: 'Palacio Nacional',
continent: 'NA', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.08, specialty: 'Industrie / Commerce / Énergie',
titleDefault: 'Président de la République',
desc: 'Puissance industrielle et démographique charnière entre l’Amérique du Nord, le Pacifique et l’Amérique latine.',
passiveTrait: { key: 'mx_corridor', icon: '🏭', name: 'Carrefour Industriel', desc: '+0,8 % Pouvoir d’achat/mois avec 1+ pacte commercial et +0,5 % PIB/mois en paix.' },
neighbors: ['US', 'BR', 'ES', 'CN', 'JP'],
landNeighbors: ['US'],
seaLinks: ['US', 'BR', 'ES', 'CN', 'JP'],
isLandlocked: false,
baseStats: { pop: 56, pib: 58, pouv: 50, bud: 52, arm: 50 },
defaultIdeology: 'gauche',
capXY: [232, 294], flagXY: [224, 282],
polys: [
[[156,220],[168,228],[188,236],[208,242],[222,250],[234,264],[244,274],[248,292],[264,296],[274,284],[284,288],[282,306],[268,322],[246,314],[222,302],[198,282],[184,258],[172,242],[182,272],[174,276],[160,248]]
]
},
{
id: 'BR', name: 'Brésil', adj: 'brésilienne', capital: 'Brasília', palace: 'Palais du Planalto',
continent: 'SA', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.90, specialty: 'Agriculture / Énergie / Minerais',
titleDefault: 'Président de la République',
desc: 'Locomotive économique et agricole de l’Amérique du Sud, puissance pivot des BRICS et de l’Atlantique Sud.',
passiveTrait: { key: 'br_agro', icon: '🌾', name: 'Grenier Planétaire', desc: '+0,8 % Pouvoir d’achat/mois et +0,5 % Popularité/mois en temps de paix.' },
neighbors: ['AR', 'US', 'MX', 'PT', 'ES', 'ZA', 'MA'],
landNeighbors: ['AR'],
seaLinks: ['AR', 'US', 'MX', 'PT', 'ES', 'ZA', 'MA'],
isLandlocked: false,
baseStats: { pop: 58, pib: 64, pouv: 52, bud: 54, arm: 60 },
defaultIdeology: 'gauche',
capXY: [426, 466], flagXY: [418, 444],
polys: [
[[348,370],[368,366],[394,370],[418,386],[442,398],[468,416],[474,438],[460,468],[448,496],[430,522],[414,544],[404,528],[394,506],[386,488],[364,468],[352,446],[338,424],[334,400]]
]
},
{
id: 'AR', name: 'Argentine', adj: 'argentine', capital: 'Buenos Aires', palace: 'Casa Rosada',
continent: 'SA', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.12, specialty: 'Agriculture / Lithium / Énergie',
titleDefault: 'Président de la Nation',
desc: 'Puissance agricole, gazière et détentrice de réserves clés de lithium au cœur du Cône Sud.',
passiveTrait: { key: 'ar_lithium', icon: '🔋', name: 'Triangle du Lithium', desc: '-15 % coût Budget sur les techs R&D économiques et +0,6 % PIB/mois en paix.' },
neighbors: ['BR', 'UK', 'ES', 'ZA', 'US'],
landNeighbors: ['BR'],
seaLinks: ['BR', 'UK', 'ES', 'ZA', 'US'],
isLandlocked: false,
baseStats: { pop: 52, pib: 52, pouv: 46, bud: 44, arm: 52 },
defaultIdeology: 'droite',
capXY: [396, 562], flagXY: [382, 588],
polys: [
[[374,508],[394,506],[404,528],[414,544],[400,572],[388,602],[376,632],[366,652],[356,652],[354,606],[352,556],[362,526]],
[[354,656],[372,658],[376,668],[356,666]]
]
},
{
id: 'MA', name: 'Maroc', adj: 'marocaine', capital: 'Rabat', palace: 'Palais Royal',
continent: 'AF', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.15, specialty: 'Phosphates / Détroit / Énergie',
titleDefault: 'Chef du Gouvernement',
desc: 'Gardien sud du détroit de Gibraltar, pont industriel et énergétique majeur entre l’Europe et l’Afrique.',
passiveTrait: { key: 'ma_gibraltar', icon: '⛵', name: 'Sentinelle de Gibraltar', desc: '+1 % Budget/mois bonus sur le contrôle de Gibraltar et +0,5 % Rayonnement/mois.' },
neighbors: ['DZ', 'ES', 'PT', 'FR', 'US', 'BR'],
landNeighbors: ['DZ'],
seaLinks: ['DZ', 'ES', 'PT', 'FR', 'US', 'BR'],
isLandlocked: false,
baseStats: { pop: 58, pib: 54, pouv: 50, bud: 52, arm: 56 },
defaultIdeology: 'centre',
capXY: [604, 286], flagXY: [600, 304],
polys: [
[[594,274],[634,270],[642,272],[632,294],[614,316],[586,328],[574,324],[584,296]]
]
},
{
id: 'DZ', name: 'Algérie', adj: 'algérienne', capital: 'Alger', palace: 'Palais d’El Mouradia',
continent: 'AF', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.08, specialty: 'Énergie / Gaz / Défense',
titleDefault: 'Président de la République',
desc: 'Puissance énergétique et militaire majeure du Maghreb, premier fournisseur de gaz de la Méditerranée occidentale.',
passiveTrait: { key: 'dz_gas', icon: '⛽', name: 'Réserve Gazière du Sahara', desc: 'Immunité aux pénuries énergétiques et +0,8 % Budget/mois en temps de paix.' },
neighbors: ['MA', 'FR', 'ES', 'IT', 'EG', 'TR'],
landNeighbors: ['MA'],
seaLinks: ['MA', 'FR', 'ES', 'IT', 'EG', 'TR'],
isLandlocked: false,
baseStats: { pop: 54, pib: 54, pouv: 48, bud: 58, arm: 62 },
defaultIdeology: 'souverainiste',
capXY: [678, 276], flagXY: [676, 308],
polys: [
[[642,272],[682,270],[716,272],[714,306],[718,340],[648,340],[614,316],[632,294]]
]
},
{
id: 'EG', name: 'Égypte', adj: 'égyptienne', capital: 'Le Caire', palace: 'Palais d’Al-Ittihadiya',
continent: 'AF', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.05, specialty: 'Canal de Suez / Défense / Logistique',
titleDefault: 'Président de la République',
desc: 'Maître du Canal de Suez et carrefour démographique vital entre l’Afrique, la Méditerranée et la mer Rouge.',
passiveTrait: { key: 'eg_suez', icon: '🚢', name: 'Gardien de Suez', desc: 'Revenus doublés (×2) sur le contrôle du Canal de Suez (+3 % Budget/mois).' },
neighbors: ['IL', 'TR', 'IT', 'FR', 'DZ', 'IR', 'IN'],
landNeighbors: ['IL'],
seaLinks: ['IL', 'TR', 'IT', 'FR', 'DZ', 'IR', 'IN'],
isLandlocked: false,
baseStats: { pop: 52, pib: 52, pouv: 44, bud: 50, arm: 64 },
defaultIdeology: 'souverainiste',
capXY: [860, 300], flagXY: [848, 322],
polys: [
[[816,294],[854,292],[870,296],[884,292],[892,296],[880,318],[886,342],[824,342]]
]
},
{
id: 'ZA', name: 'Afrique du Sud', adj: 'sud-africaine', capital: 'Pretoria', palace: 'Union Buildings',
continent: 'AF', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.10, specialty: 'Minerais / Or / Cap des Tempêtes',
titleDefault: 'Président de la République',
desc: 'Puissance minière, industrielle et maritime contrôlant la route stratégique du Cap entre Atlantique et océan Indien.',
passiveTrait: { key: 'za_minerals', icon: '💎', name: 'Route du Cap & Minerais', desc: '+0,8 % PIB/mois en temps de paix et +10 % d’impact sur les blocus maritimes.' },
neighbors: ['BR', 'AR', 'UK', 'FR', 'IN', 'AU', 'CN'],
landNeighbors: [],
seaLinks: ['BR', 'AR', 'UK', 'FR', 'IN', 'AU', 'CN'],
isLandlocked: false,
baseStats: { pop: 54, pib: 58, pouv: 48, bud: 52, arm: 56 },
defaultIdeology: 'gauche',
capXY: [824, 574], flagXY: [818, 594],
polys: [
[[768,554],[812,554],[868,546],[872,560],[852,584],[822,616],[794,622],[776,612],[770,582]]
]
},
{
id: 'TR', name: 'Turquie', adj: 'turque', capital: 'Ankara', palace: 'Complexe Présidentiel',
continent: 'ME', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.92, specialty: 'Bosphore / Drones / Défense',
titleDefault: 'Président de la République',
desc: 'Puissance militaire et industrielle pivot à cheval entre Europe et Asie, gardienne souveraine du détroit du Bosphore.',
passiveTrait: { key: 'tr_bosphorus', icon: '🌉', name: 'Verrou du Bosphore', desc: '-50 % coût Budget pour imposer un blocus du Bosphore et +0,5 % Armée/mois.' },
neighbors: ['IR', 'RU', 'EG', 'IL', 'IT', 'DE', 'DZ'],
landNeighbors: ['IR'],
seaLinks: ['RU', 'EG', 'IL', 'IT', 'FR', 'DZ'],
isLandlocked: false,
baseStats: { pop: 54, pib: 60, pouv: 46, bud: 52, arm: 74 },
defaultIdeology: 'souverainiste',
capXY: [894, 224], flagXY: [904, 232],
polys: [
[[858,216],[866,210],[892,210],[926,214],[948,220],[944,244],[918,248],[898,248],[884,248],[864,242],[858,226]]
]
},
{
id: 'RU', name: 'Russie', adj: 'russe', capital: 'Moscou', palace: 'Kremlin',
continent: 'AS', tier: 'superpuissance', tierLabel: 'Superpuissance', warCostMult: 0.76, specialty: 'Énergie / Nucléaire',
titleDefault: 'Président de la Fédération',
desc: 'Superpuissance énergétique et nucléaire s’étendant de l’Europe orientale jusqu’au Kamtchatka et au Pacifique Nord.',
passiveTrait: { key: 'ru_depth', icon: '🛡️', name: 'Profondeur Stratégique', desc: '-25 % de vitesse d’invasion ennemie sur le sol national.' },
neighbors: ['PL', 'TR', 'CN', 'IR', 'IN', 'JP', 'KR', 'US', 'CA'],
landNeighbors: ['PL', 'CN'],
seaLinks: ['PL', 'TR', 'US', 'CA', 'CN', 'JP', 'KR', 'IR'],
isLandlocked: false,
baseStats: { pop: 58, pib: 58, pouv: 48, bud: 62, arm: 86 },
defaultIdeology: 'souverainiste',
capXY: [896, 124], flagXY: [1052, 102],
polys: [
[[856,56],[866,74],[868,94],[878,116],[882,138],[884,158],[892,172],[908,184],[924,186],[932,172],[956,162],[986,154],[1018,154],[1052,162],[1082,158],[1114,166],[1148,168],[1174,160],[1212,162],[1238,180],[1252,198],[1258,182],[1254,160],[1270,140],[1292,126],[1308,120],[1318,132],[1328,156],[1324,174],[1312,172],[1304,146],[1310,116],[1334,104],[1364,94],[1378,76],[1362,64],[1320,56],[1268,48],[1214,44],[1164,38],[1122,32],[1092,40],[1056,42],[1012,48],[974,48],[936,52],[902,48],[874,46]],
[[1268,162],[1274,166],[1276,192],[1268,194],[1266,174]],
[[958,28],[978,24],[986,34],[968,42],[954,36]]
]
},
{
id: 'CN', name: 'Chine', adj: 'chinoise', capital: 'Pékin', palace: 'Zhongnanhai',
continent: 'AS', tier: 'superpuissance', tierLabel: 'Superpuissance', warCostMult: 0.76, specialty: 'Industrie / Terres Rares',
titleDefault: 'Président de la République',
desc: 'Atelier manufacturier planétaire doté d’une flotte massive et d’un appareil technologique colossal.',
passiveTrait: { key: 'cn_factory', icon: '⚙️', name: 'Atelier Manufacturier', desc: '-20 % sur le coût en Budget de toutes les technologies R&D économiques.' },
neighbors: ['RU', 'IN', 'PK', 'JP', 'KR', 'AU', 'US', 'MX', 'ZA'],
landNeighbors: ['RU', 'IN', 'PK'],
seaLinks: ['RU', 'IN', 'JP', 'KR', 'AU', 'US', 'MX', 'ZA'],
isLandlocked: false,
baseStats: { pop: 60, pib: 82, pouv: 56, bud: 68, arm: 80 },
defaultIdeology: 'communiste',
capXY: [1192, 212], flagXY: [1132, 238],
polys: [
[[1024,198],[1058,188],[1092,190],[1124,186],[1154,174],[1174,160],[1212,162],[1238,180],[1234,196],[1216,204],[1218,214],[1232,216],[1226,226],[1236,242],[1234,262],[1218,278],[1196,292],[1172,298],[1156,294],[1146,282],[1130,282],[1108,274],[1082,262],[1058,250],[1036,244],[1016,228],[1012,212]],
[[1178,304],[1188,304],[1186,314],[1176,312]]
]
},
{
id: 'JP', name: 'Japon', adj: 'japonaise', capital: 'Tokyo', palace: 'Kantei',
continent: 'AS', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.88, specialty: 'Robotique / Marine / Haute Tech',
titleDefault: 'Premier ministre',
desc: 'Archipel industriel, technologique et naval de premier plan verrouillant la façade occidentale du Pacifique.',
passiveTrait: { key: 'jp_robotics', icon: '🤖', name: 'Robotique de Pointe', desc: '-1 mois de durée sur toutes les recherches R&D de palier 2 et 3.' },
neighbors: ['KR', 'CN', 'RU', 'US', 'AU', 'CA', 'MX'],
landNeighbors: [],
seaLinks: ['KR', 'CN', 'RU', 'US', 'AU', 'CA', 'MX'],
isLandlocked: false,
baseStats: { pop: 60, pib: 76, pouv: 64, bud: 58, arm: 68 },
defaultIdeology: 'droite',
capXY: [1282, 232], flagXY: [1292, 250],
polys: [
[[1272,188],[1288,194],[1284,206],[1268,202]],
[[1274,208],[1288,218],[1284,238],[1264,254],[1254,248],[1270,230]],
[[1252,254],[1262,256],[1258,268],[1248,264]]
]
},
{
id: 'KR', name: 'Corée du Sud', adj: 'sud-coréenne', capital: 'Séoul', palace: 'Maison Bleue',
continent: 'AS', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.96, specialty: 'Semi-conducteurs / Défense / Naval',
titleDefault: 'Président de la République',
desc: 'Géant mondial des semi-conducteurs, des chantiers navals et de l’armement moderne en Asie orientale.',
passiveTrait: { key: 'kr_shipyards', icon: '🚀', name: 'Chantiers & Semi-conducteurs', desc: '+10 % d’efficacité de combat supplémentaire pour l’Aérospatiale et la Flotte Expéditionnaire.' },
neighbors: ['JP', 'CN', 'US', 'RU', 'AU'],
landNeighbors: [],
seaLinks: ['JP', 'CN', 'US', 'RU', 'AU'],
isLandlocked: false,
baseStats: { pop: 58, pib: 72, pouv: 62, bud: 62, arm: 70 },
defaultIdeology: 'centre',
capXY: [1241, 215], flagXY: [1238, 234],
polys: [
[[1235,210],[1246,210],[1248,224],[1238,228],[1234,218]]
]
},
{
id: 'IN', name: 'Inde', adj: 'indienne', capital: 'New Delhi', palace: 'Raisina Hill',
continent: 'AS', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.85, specialty: 'Démographie / Tech',
titleDefault: 'Premier ministre',
desc: 'Puissance démographique et spatiale pivot de l’océan Indien et de la compétition asiatique.',
passiveTrait: { key: 'in_demog', icon: '🌐', name: 'Dividende Démographique', desc: '+0,7 % PIB/mois et +0,5 % Armée/mois en temps de paix.' },
neighbors: ['PK', 'CN', 'RU', 'AU', 'IR', 'EG', 'ZA'],
landNeighbors: ['PK', 'CN'],
seaLinks: ['PK', 'IR', 'CN', 'AU', 'EG', 'ZA'],
isLandlocked: false,
baseStats: { pop: 62, pib: 68, pouv: 50, bud: 56, arm: 72 },
defaultIdeology: 'centre',
capXY: [1074, 286], flagXY: [1084, 330],
polys: [
[[1058,250],[1082,262],[1108,274],[1130,282],[1146,282],[1150,296],[1134,306],[1124,316],[1116,338],[1102,366],[1086,396],[1078,404],[1068,382],[1060,352],[1052,326],[1036,322],[1036,310],[1046,306],[1056,288],[1062,268]]
]
},
{
id: 'IL', name: 'Israël', adj: 'israélienne', capital: 'Jérusalem', palace: 'Knesset',
continent: 'ME', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.05, specialty: 'Cyber / Défense / Tech',
titleDefault: 'Premier ministre',
desc: 'Pôle technologique et militaire de pointe au carrefour de la Méditerranée orientale et du Levant.',
passiveTrait: { key: 'il_cyber', icon: '🛰️', name: 'Dôme Technologique', desc: '-20 % d’usure militaire en guerre et -15 % de vitesse d’invasion ennemie.' },
neighbors: ['EG', 'TR', 'IR', 'US', 'IT', 'FR', 'ES'],
landNeighbors: ['EG'],
seaLinks: ['EG', 'TR', 'IT', 'FR', 'ES', 'IR'],
isLandlocked: false,
baseStats: { pop: 52, pib: 64, pouv: 58, bud: 54, arm: 74 },
defaultIdeology: 'droite',
capXY: [894, 268], flagXY: [884, 268],
polys: [
[[884,248],[898,248],[900,268],[892,290],[884,274]]
]
},
{
id: 'AU', name: 'Australie', adj: 'australienne', capital: 'Canberra', palace: 'Parliament House',
continent: 'OC', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.08, specialty: 'Minerais / Indo-Pacifique',
titleDefault: 'Premier ministre',
desc: 'Puissance minière, agricole et navale gardienne des détroits de l’Indo-Pacifique.',
passiveTrait: { key: 'au_pacific', icon: '⚓', name: 'Bastion Indo-Pacifique', desc: '+15 % d’efficacité en assaut amphibie et +0,6 % Budget/mois en paix.' },
neighbors: ['CN', 'IN', 'JP', 'KR', 'US', 'UK', 'ZA'],
landNeighbors: [],
seaLinks: ['CN', 'IN', 'JP', 'KR', 'US', 'ZA'],
isLandlocked: false,
baseStats: { pop: 64, pib: 68, pouv: 68, bud: 62, arm: 56 },
defaultIdeology: 'centre',
capXY: [1272, 558], flagXY: [1214, 518],
polys: [
[[1144,496],[1168,480],[1190,468],[1210,466],[1216,482],[1228,484],[1238,460],[1248,472],[1268,496],[1286,526],[1284,556],[1268,576],[1244,578],[1226,564],[1202,554],[1174,558],[1152,566],[1138,552],[1134,522]],
[[1254,588],[1268,588],[1264,602],[1254,600]]
]
},
{
id: 'PK', name: 'Pakistan', adj: 'pakistanaise', capital: 'Islamabad', palace: 'Aiwan-e-Sadr',
continent: 'AS', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.15, specialty: 'Nucléaire / Géostratégie',
titleDefault: 'Premier ministre',
desc: 'Puissance nucléaire charnière entre le plateau iranien, l’Asie centrale et le sous-continent indien.',
passiveTrait: { key: 'pk_deter', icon: '☢️', name: 'Dissuasion Stratégique', desc: '-15 % de vitesse d’invasion ennemie et -15 % de coût budgétaire militaire.' },
neighbors: ['IN', 'IR', 'CN'],
landNeighbors: ['IN', 'IR', 'CN'],
seaLinks: ['IN', 'IR'],
isLandlocked: false,
baseStats: { pop: 50, pib: 46, pouv: 42, bud: 44, arm: 68 },
defaultIdeology: 'souverainiste',
capXY: [1044, 260], flagXY: [1032, 284],
polys: [
[[1018,248],[1036,244],[1058,250],[1062,268],[1056,288],[1046,306],[1036,310],[1014,296],[1020,264]]
]
},
{
id: 'IR', name: 'Iran', adj: 'iranienne', capital: 'Téhéran', palace: 'Conseil Suprême',
continent: 'ME', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.05, specialty: 'Énergie / Hydrocarbures',
titleDefault: 'Guide de la République',
desc: 'Puissance pétrolière et régionale contrôlant la rive nord du détroit d’Ormuz.',
passiveTrait: { key: 'ir_hormuz', icon: '🛢️', name: 'Pivot d’Ormuz', desc: 'Immunité totale aux pénuries énergétiques et +1 % Budget/mois bonus sur Ormuz.' },
neighbors: ['TR', 'IL', 'PK', 'RU', 'IN', 'EG'],
landNeighbors: ['TR', 'PK'],
seaLinks: ['PK', 'IN', 'IL', 'RU', 'EG'],
isLandlocked: false,
baseStats: { pop: 48, pib: 50, pouv: 42, bud: 52, arm: 66 },
defaultIdeology: 'souverainiste',
capXY: [972, 250], flagXY: [984, 274],
polys: [
[[944,244],[958,232],[974,244],[998,238],[1018,248],[1020,264],[1014,296],[996,304],[974,296],[954,282],[946,266]]
]
},
{
id: 'FR', name: 'France', adj: 'française', capital: 'Paris', palace: "Palais de l'Élysée",
continent: 'EU', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.85, specialty: 'Nucléaire / Défense',
titleDefault: 'Président de la République',
desc: 'Puissance nucléaire, agricole et diplomatique centrale de l’Europe occidentale.',
passiveTrait: { key: 'fr_quai', icon: '🏛️', name: 'Dissuasion & Quai d’Orsay', desc: '+15 % de poids diplomatique à l’ONU et +0,5 % de Rayonnement/mois.' },
neighbors: ['ES', 'BE', 'DE', 'CH', 'IT', 'UK', 'US', 'CA', 'DZ', 'MA', 'EG', 'TR', 'IL', 'ZA'],
landNeighbors: ['ES', 'BE', 'DE', 'CH', 'IT'],
seaLinks: ['UK', 'ES', 'PT', 'IT', 'BE', 'NL', 'IL', 'US', 'CA', 'DZ', 'MA', 'EG', 'TR', 'ZA'],
isLandlocked: false,
baseStats: { pop: 54, pib: 60, pouv: 54, bud: 48, arm: 68 },
defaultIdeology: 'centre',
capXY: pEU([349, 274]), flagXY: pEU([340, 338]),
polys: tEU([
[[357,220],[354,220],[344,222],[339,223],[339,227],[337,239],[327,245],[308,254],[289,253],[283,245],[276,245],[270,242],[271,252],[274,270],[264,268],[245,261],[227,259],[210,264],[216,265],[214,269],[209,273],[215,280],[224,280],[235,285],[238,292],[255,301],[253,307],[261,321],[272,331],[272,344],[272,345],[265,367],[257,390],[253,394],[248,396],[269,409],[288,418],[315,425],[323,426],[339,431],[353,431],[351,424],[354,414],[366,408],[384,411],[402,413],[414,417],[430,414],[438,407],[443,404],[450,402],[436,387],[432,376],[439,367],[435,356],[439,350],[434,341],[429,338],[417,342],[420,335],[429,322],[438,311],[450,309],[450,298],[454,285],[462,275],[449,273],[437,269],[426,263],[416,261],[400,254],[398,245],[385,242],[376,238],[368,229],[360,227]],
[[489,420],[491,427],[494,442],[489,454],[486,459],[479,455],[476,447],[472,442],[476,431],[488,428]]
])
},
{
id: 'UK', name: 'Royaume-Uni', adj: 'britannique', capital: 'Londres', palace: '10 Downing Street',
continent: 'EU', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.85, specialty: 'Finance / Énergie',
titleDefault: 'Premier ministre',
desc: 'Puissance maritime, financière et militaire adossée à l’Atlantique Nord.',
passiveTrait: { key: 'uk_seas', icon: '⚓', name: 'Maîtrise des Mers', desc: '+15 % d’efficacité en assaut amphibie et sur les blocus maritimes.' },
neighbors: ['FR', 'BE', 'NL', 'ES', 'PT', 'DE', 'US', 'CA', 'AR', 'ZA', 'AU'],
landNeighbors: [],
seaLinks: ['FR', 'BE', 'NL', 'DE', 'ES', 'PT', 'US', 'CA', 'AR', 'ZA'],
isLandlocked: false,
baseStats: { pop: 52, pib: 62, pouv: 52, bud: 52, arm: 66 },
defaultIdeology: 'droite',
capXY: pEU([310, 204]), flagXY: pEU([290, 140]),
polys: tEU([
[[202,220],[211,225],[232,220],[241,225],[264,222],[286,222],[307,221],[314,224],[328,221],[335,217],[338,210],[324,206],[334,200],[346,185],[339,173],[321,171],[323,166],[321,155],[319,141],[311,131],[300,116],[293,97],[286,90],[276,88],[286,83],[283,78],[297,63],[304,55],[301,50],[270,48],[288,30],[289,25],[260,19],[253,36],[238,55],[231,60],[230,95],[246,93],[238,114],[266,113],[261,122],[266,134],[264,150],[238,147],[233,159],[243,171],[219,179],[223,186],[242,190],[255,196],[259,200],[237,199],[227,207],[207,218]],
[[217,124],[230,112],[224,96],[211,94],[204,98],[187,106],[195,116],[207,118]]
])
},
{
id: 'ES', name: 'Espagne', adj: 'espagnole', capital: 'Madrid', palace: 'Palacio de la Moncloa',
continent: 'EU', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.18, specialty: 'Énergie / Gibraltar',
titleDefault: 'Président du Gouvernement',
desc: 'Carrefour méditerranéen et atlantique gardant la rive nord du détroit de Gibraltar.',
passiveTrait: { key: 'es_atlantic', icon: '☀️', name: 'Pont Euro-Atlantique', desc: '+0,5 % Rayonnement/mois et +0,7 % Pouvoir d’achat/mois en temps de paix.' },
neighbors: ['PT', 'FR', 'IT', 'UK', 'MA', 'DZ', 'IL', 'US', 'MX', 'BR', 'AR'],
landNeighbors: ['PT', 'FR'],
seaLinks: ['PT', 'FR', 'IT', 'UK', 'MA', 'DZ', 'IL', 'US', 'MX', 'BR', 'AR'],
isLandlocked: false,
baseStats: { pop: 56, pib: 56, pouv: 55, bud: 50, arm: 52 },
defaultIdeology: 'gauche',
capXY: pEU([194, 459]), flagXY: pEU([184, 510]),
polys: tEU([
[[248,396],[223,392],[206,386],[167,375],[138,368],[126,359],[109,365],[87,371],[92,389],[89,397],[105,395],[117,406],[139,408],[141,432],[127,432],[122,447],[115,461],[110,475],[104,489],[107,499],[92,505],[91,516],[101,519],[113,539],[117,548],[126,555],[133,554],[159,544],[180,549],[206,551],[212,554],[245,538],[259,522],[277,514],[267,495],[297,468],[307,459],[329,455],[356,434],[353,431],[339,431],[323,426],[315,425],[288,418],[269,409]],
[[329,499],[340,491],[354,498],[345,507],[333,502]]
])
},
{
id: 'PT', name: 'Portugal', adj: 'portugaise', capital: 'Lisbonne', palace: 'Palácio de São Bento',
continent: 'EU', tier: 'petite', tierLabel: 'Petite puissance', warCostMult: 1.65, specialty: 'Énergie',
titleDefault: 'Premier ministre',
desc: 'Façade atlantique stratégique portée par les énergies marines et les liaisons transatlantiques.',
passiveTrait: { key: 'pt_ocean', icon: '🧭', name: 'Façade Océanique', desc: '+0,6 % Rayonnement/mois et -15 % coût Budget sur les techs R&D sociales.' },
neighbors: ['ES', 'FR', 'UK', 'MA', 'BR', 'US'],
landNeighbors: ['ES'],
seaLinks: ['ES', 'FR', 'UK', 'MA', 'BR', 'US'],
isLandlocked: false,
baseStats: { pop: 60, pib: 50, pouv: 52, bud: 54, arm: 42 },
defaultIdeology: 'centre',
capXY: pEU([61, 469]), flagXY: pEU([96, 439]),
polys: tEU([[[89,397],[88,402],[88,415],[83,427],[77,437],[69,449],[59,452],[53,465],[61,470],[57,476],[62,489],[52,510],[61,510],[77,518],[91,516],[92,505],[107,499],[104,489],[110,475],[115,461],[122,447],[127,432],[141,432],[139,408],[117,406],[105,395]]])
},
{
id: 'BE', name: 'Belgique', adj: 'belge', capital: 'Bruxelles', palace: '16 Rue de la Loi',
continent: 'EU', tier: 'petite', tierLabel: 'Petite puissance', warCostMult: 1.65, specialty: 'Nucléaire / Logistique',
titleDefault: 'Premier ministre',
desc: 'Cœur institutionnel européen, nœud logistique de la mer du Nord.',
passiveTrait: { key: 'be_hub', icon: '🇪🇺', name: 'Cœur Institutionnel', desc: '+10 % de poids diplomatique à l’ONU et +0,6 % Rayonnement/mois.' },
neighbors: ['FR', 'NL', 'DE', 'UK'],
landNeighbors: ['FR', 'NL', 'DE'],
seaLinks: ['UK', 'NL', 'FR'],
isLandlocked: false,
baseStats: { pop: 55, pib: 58, pouv: 58, bud: 47, arm: 44 },
defaultIdeology: 'centre',
capXY: pEU([390, 228]), flagXY: pEU([409, 252]),
polys: tEU([[[357,220],[364,217],[372,214],[382,218],[388,215],[400,214],[404,219],[412,218],[415,229],[421,231],[427,238],[422,245],[415,253],[416,261],[400,254],[398,245],[385,242],[376,238],[368,229],[360,227]]])
},
{
id: 'NL', name: 'Pays-Bas', adj: 'néerlandaise', capital: 'Amsterdam', palace: 'Binnenhof',
continent: 'EU', tier: 'petite', tierLabel: 'Petite puissance', warCostMult: 1.65, specialty: 'Énergie / Portuaire',
titleDefault: 'Premier ministre',
desc: 'Géant commercial et portuaire doté de finances publiques rigoureuses.',
passiveTrait: { key: 'nl_ports', icon: '📦', name: 'Hub Portuaire de Rotterdam', desc: '+0,9 % Budget/mois avec 1+ pacte commercial et +0,5 % PIB/mois en paix.' },
neighbors: ['BE', 'DE', 'UK'],
landNeighbors: ['BE', 'DE'],
seaLinks: ['UK', 'BE', 'DE', 'FR'],
isLandlocked: false,
baseStats: { pop: 58, pib: 66, pouv: 62, bud: 64, arm: 48 },
defaultIdeology: 'droite',
capXY: pEU([402, 191]), flagXY: pEU([414, 179]),
polys: tEU([[[372,214],[376,212],[387,200],[395,189],[400,177],[411,172],[425,167],[438,166],[443,171],[440,177],[434,186],[440,194],[434,204],[420,205],[422,212],[423,221],[421,231],[415,229],[412,218],[404,219],[400,214],[388,215],[382,218]]])
},
{
id: 'DE', name: 'Allemagne', adj: 'allemande', capital: 'Berlin', palace: 'Bundeskanzleramt',
continent: 'EU', tier: 'grande', tierLabel: 'Grande puissance', warCostMult: 0.85, specialty: 'Industrie',
titleDefault: 'Chancelier fédéral',
desc: 'Première économie industrielle d’Europe, pivot manufacturier et financier du continent.',
passiveTrait: { key: 'de_mittelstand', icon: '🔧', name: 'Mittelstand Industriel', desc: '+1 % de PIB par mois en temps de paix.' },
neighbors: ['NL', 'BE', 'FR', 'CH', 'AT', 'PL', 'TR'],
landNeighbors: ['NL', 'BE', 'FR', 'CH', 'AT', 'PL'],
seaLinks: ['UK', 'NL', 'PL'],
isLandlocked: false,
baseStats: { pop: 52, pib: 72, pouv: 60, bud: 62, arm: 54 },
defaultIdeology: 'centre',
capXY: pEU([552, 183]), flagXY: pEU([498, 229]),
polys: tEU([[[438,166],[442,168],[458,164],[466,163],[468,155],[471,149],[473,140],[467,130],[480,132],[493,141],[509,139],[505,152],[515,152],[526,145],[547,134],[554,143],[563,147],[568,161],[565,172],[573,185],[577,196],[585,213],[582,220],[571,221],[559,229],[549,235],[534,239],[546,253],[557,265],[570,273],[564,279],[551,289],[556,298],[541,303],[525,310],[507,308],[489,310],[481,307],[470,305],[463,309],[450,309],[450,298],[454,285],[462,275],[449,273],[437,269],[426,263],[429,254],[422,245],[427,238],[421,231],[423,221],[422,212],[420,205],[434,204],[440,194],[434,186],[440,177],[443,171]]])
},
{
id: 'CH', name: 'Suisse', adj: 'suisse', capital: 'Berne', palace: 'Palais fédéral',
continent: 'EU', tier: 'petite', tierLabel: 'Petite puissance', warCostMult: 1.65, specialty: 'Finance',
titleDefault: 'Président de la Confédération',
desc: 'Citadelle alpine souveraine enclavée, pôle financier et technologique ultra-stable.',
passiveTrait: { key: 'ch_alpine', icon: '🏔️', name: 'Forteresse Alpine', desc: '+35 % de défense nationale sur son sol et immunité aux sanctions mineures.' },
neighbors: ['FR', 'DE', 'AT', 'IT'],
landNeighbors: ['FR', 'DE', 'AT', 'IT'],
seaLinks: [],
isLandlocked: true,
baseStats: { pop: 68, pib: 70, pouv: 74, bud: 72, arm: 46 },
defaultIdeology: 'droite',
capXY: pEU([447, 324]), flagXY: pEU([485, 328]),
polys: tEU([[[450,309],[438,311],[429,322],[420,335],[417,342],[429,338],[434,341],[439,350],[451,348],[461,343],[478,351],[485,342],[499,338],[508,325],[497,322],[489,319],[489,310],[481,307],[470,305],[463,309]]])
},
{
id: 'IT', name: 'Italie', adj: 'italienne', capital: 'Rome', palace: 'Palazzo Chigi',
continent: 'EU', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.18, specialty: 'Industrie',
titleDefault: 'Président du Conseil',
desc: 'Péninsule industrielle et navale commandant les routes de Méditerranée.',
passiveTrait: { key: 'it_med', icon: '🏛️', name: 'Industrie & Méditerranée', desc: '+0,6 % PIB/mois et +0,6 % Rayonnement/mois en temps de paix.' },
neighbors: ['FR', 'CH', 'AT', 'ES', 'DZ', 'EG', 'TR', 'IL'],
landNeighbors: ['FR', 'CH', 'AT'],
seaLinks: ['FR', 'ES', 'DZ', 'EG', 'TR', 'IL'],
isLandlocked: false,
baseStats: { pop: 55, pib: 56, pouv: 52, bud: 44, arm: 56 },
defaultIdeology: 'souverainiste',
capXY: pEU([559, 443]), flagXY: pEU([529, 386]),
polys: tEU([
[[450,402],[436,387],[432,376],[439,367],[435,356],[439,350],[451,348],[461,343],[478,351],[485,342],[499,338],[508,325],[528,320],[543,324],[558,327],[574,328],[573,339],[580,349],[577,349],[569,349],[549,357],[554,368],[550,381],[556,390],[577,399],[596,425],[614,434],[641,433],[636,440],[659,449],[685,456],[700,466],[698,475],[688,470],[669,463],[657,484],[673,497],[662,506],[653,529],[642,526],[646,511],[647,494],[635,479],[613,467],[603,469],[601,464],[585,457],[555,447],[543,439],[528,433],[514,421],[508,406],[498,393],[478,386],[469,389],[459,399]],
[[636,524],[631,542],[637,553],[635,562],[595,552],[567,542],[568,537],[588,532],[604,533],[632,524]],
[[486,463],[494,471],[499,484],[496,514],[486,513],[469,517],[471,496],[467,480],[465,470]]
])
},
{
id: 'AT', name: 'Autriche', adj: 'autrichienne', capital: 'Vienne', palace: 'Ballhausplatz',
continent: 'EU', tier: 'petite', tierLabel: 'Petite puissance', warCostMult: 1.65, specialty: 'Énergie',
titleDefault: 'Chancelier fédéral',
desc: 'Carrefour danubien enclavé reliant l’Europe centrale aux Balkans.',
passiveTrait: { key: 'at_danube', icon: '🎼', name: 'Diplomatie Danubienne', desc: '+0,7 % Popularité/mois en paix et +10 % de poids diplomatique à l’ONU.' },
neighbors: ['DE', 'CH', 'IT', 'PL'],
landNeighbors: ['DE', 'CH', 'IT'],
seaLinks: [],
isLandlocked: true,
baseStats: { pop: 59, pib: 61, pouv: 62, bud: 58, arm: 42 },
defaultIdeology: 'souverainiste',
capXY: pEU([621, 280]), flagXY: pEU([567, 307]),
polys: tEU([[[489,310],[507,308],[525,310],[541,303],[556,298],[551,289],[564,279],[570,273],[589,274],[594,264],[614,267],[630,268],[633,280],[637,282],[627,292],[626,304],[621,313],[610,320],[594,328],[574,328],[558,327],[543,324],[528,320],[508,325],[497,322],[489,319]]])
},
{
id: 'PL', name: 'Pologne', adj: 'polonaise', capital: 'Varsovie', palace: 'Palais du Belvédère',
continent: 'EU', tier: 'moyenne', tierLabel: 'Puissance moyenne', warCostMult: 1.18, specialty: 'Industrie / Défense',
titleDefault: 'Président de la République',
desc: 'Bastion militaire oriental de l’Europe en pleine montée en puissance.',
passiveTrait: { key: 'pl_bastion', icon: '⚔️', name: 'Bastion Oriental', desc: '+12 % de puissance militaire terrestre et -15 % d’usure militaire en guerre.' },
neighbors: ['DE', 'AT', 'RU'],
landNeighbors: ['DE', 'RU'],
seaLinks: ['DE', 'RU'],
isLandlocked: false,
baseStats: { pop: 58, pib: 58, pouv: 53, bud: 50, arm: 70 },
defaultIdeology: 'droite',
capXY: pEU([687, 167]), flagXY: pEU([639, 183]),
polys: tEU([[[563,147],[584,138],[597,130],[615,119],[637,119],[636,125],[651,119],[703,109],[718,115],[733,142],[733,158],[750,184],[739,234],[706,233],[687,243],[662,240],[651,231],[636,225],[620,233],[609,221],[592,220],[582,220],[585,213],[577,196],[573,185],[565,172],[568,161]]])
},
{
id: 'UA', isoNum: '804', name: 'Ukraine', adj: 'ukrainienne', capital: 'Kiev', palace: 'Palais Mariinsky',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.02, specialty: 'Défense / Céréales / Drones',
titleDefault: 'Président d’Ukraine',
desc: 'Bastion stratégique d’Europe orientale, grenier à blé continental et pionnier de la guerre moderne par drones.',
passiveTrait: { key: 'ua_resilience', icon: '🌻', name: 'Résilience Ukrainienne', desc: '+20 % défense territoriale en guerre défensive et +1 % Cohésion/mois en guerre.' },
neighbors: ['PL', 'RO', 'RU', 'TR', 'DE', 'FR'], landNeighbors: ['PL', 'RO', 'RU'], seaLinks: ['TR'], isLandlocked: false,
baseStats: { pop: 58, pib: 48, pouv: 64, bud: 48, arm: 78 }, defaultIdeology: 'souverainiste',
capLonLat: [30.5, 50.45],
polys: [[[22.2,48.5],[24.0,51.6],[32.8,52.2],[39.8,49.5],[36.5,46.6],[33.5,44.5],[29.5,45.5],[22.2,48.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(31.2, 49.0), capXY: projectLonLat(30.5, 50.45)
},
{
id: 'SE', isoNum: '752', name: 'Suède', adj: 'suédoise', capital: 'Stockholm', palace: 'Rosenbad',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.00, specialty: 'Tech / Défense / Baltique',
titleDefault: 'Premier Ministre de Suède',
desc: 'Puissance industrielle nordique d’avant-garde dotée d’une aéronautique militaire et d’une recherche de pointe.',
passiveTrait: { key: 'se_nordic', icon: '❄️', name: 'Innovation Nordique', desc: '-15 % coût des technologies R&D militaires et +1 % PIB/mois en temps de paix.' },
neighbors: ['NO', 'FI', 'DE', 'PL', 'UK', 'RU'], landNeighbors: ['NO', 'FI'], seaLinks: ['DE', 'PL', 'UK', 'RU'], isLandlocked: false,
baseStats: { pop: 74, pib: 76, pouv: 72, bud: 74, arm: 64 }, defaultIdeology: 'gauche',
capLonLat: [18.1, 59.33],
polys: [[[11.2,58.0],[14.0,63.0],[20.5,68.8],[23.8,65.8],[18.5,60.2],[16.0,56.0],[12.6,55.5],[11.2,58.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(15.8, 62.2), capXY: projectLonLat(18.1, 59.33)
},
{
id: 'NO', isoNum: '578', name: 'Norvège', adj: 'norvégienne', capital: 'Oslo', palace: 'Storting',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.04, specialty: 'Hydrocarbures / Fonds / Arctique',
titleDefault: 'Premier Ministre de Norvège',
desc: 'Gardienne énergétique de l’Europe grâce à ses réserves offshore et son fonds souverain colossal en Arctique.',
passiveTrait: { key: 'no_oil', icon: '🛢️', name: 'Fonds Souverain Pétrolier', desc: '+2 % Budget/mois permanent et immunité totale aux crises énergétiques.' },
neighbors: ['SE', 'FI', 'RU', 'UK', 'NL', 'DE'], landNeighbors: ['SE', 'FI', 'RU'], seaLinks: ['UK', 'NL', 'DE'], isLandlocked: false,
baseStats: { pop: 78, pib: 80, pouv: 74, bud: 86, arm: 60 }, defaultIdeology: 'centre',
capLonLat: [10.75, 59.91],
polys: [[[5.0,60.0],[7.5,63.2],[15.5,68.5],[29.5,70.5],[28.0,69.0],[18.0,68.0],[12.0,61.0],[11.0,59.0],[6.0,58.2],[5.0,60.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(9.5, 61.5), capXY: projectLonLat(10.75, 59.91)
},
{
id: 'FI', isoNum: '246', name: 'Finlande', adj: 'finlandaise', capital: 'Helsinki', palace: 'Palais Présidentiel',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.06, specialty: 'Défense Boréale / Cyber / Tech',
titleDefault: 'Président de Finlande',
desc: 'Forteresse boréale dotée d’une défense totale redoutable et d’une frontière stratégique face à la Russie.',
passiveTrait: { key: 'fi_boreal', icon: '🌲', name: 'Bastion Boréal', desc: '+30 % efficacité défensive terrestre lors des guerres défensives.' },
neighbors: ['SE', 'NO', 'RU', 'PL', 'DE'], landNeighbors: ['SE', 'NO', 'RU'], seaLinks: ['PL', 'DE'], isLandlocked: false,
baseStats: { pop: 76, pib: 72, pouv: 70, bud: 72, arm: 70 }, defaultIdeology: 'centre',
capLonLat: [24.94, 60.17],
polys: [[[21.0,60.5],[24.5,65.8],[27.0,69.8],[30.5,66.0],[29.0,61.2],[25.0,60.0],[21.0,60.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(26.0, 64.0), capXY: projectLonLat(24.94, 60.17)
},
{
id: 'GR', isoNum: '300', name: 'Grèce', adj: 'grecque', capital: 'Athènes', palace: 'Palais Maximos',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.08, specialty: 'Marine Marchande / Égée / Diplomatie',
titleDefault: 'Premier Ministre de Grèce',
desc: 'Carrefour historique de la Méditerranée orientale contrôlant la première flotte marchande au monde.',
passiveTrait: { key: 'gr_shipping', icon: '⚓', name: 'Flotte Marchande Hellénique', desc: '+1,5 % Budget/mois et +1 % Diplomatie/mois grâce au trafic maritime égéen.' },
neighbors: ['TR', 'IT', 'RO', 'EG', 'IL'], landNeighbors: ['TR'], seaLinks: ['IT', 'RO', 'EG', 'IL'], isLandlocked: false,
baseStats: { pop: 58, pib: 56, pouv: 62, bud: 52, arm: 66 }, defaultIdeology: 'droite',
capLonLat: [23.73, 37.98],
polys: [[[20.0,39.8],[26.2,41.4],[25.5,38.0],[22.5,36.4],[20.4,38.2],[20.0,39.8]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(22.4, 39.2), capXY: projectLonLat(23.73, 37.98)
},
{
id: 'RO', isoNum: '642', name: 'Roumanie', adj: 'roumaine', capital: 'Bucarest', palace: 'Palais Cotroceni',
continent: 'EU', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.08, specialty: 'Mer Noire / Logistique / Énergie',
titleDefault: 'Président de Roumanie',
desc: 'Pivot logistique de l’Est européen entre les Carpates, le Danube et les routes stratégiques de la mer Noire.',
passiveTrait: { key: 'ro_blacksea', icon: '🛡️', name: 'Verrou de la Mer Noire', desc: '+10 % ravitaillement et efficacité logistique sur tous les fronts actifs.' },
neighbors: ['UA', 'PL', 'AT', 'TR', 'GR', 'RU'], landNeighbors: ['UA'], seaLinks: ['TR', 'GR', 'RU'], isLandlocked: false,
baseStats: { pop: 60, pib: 60, pouv: 58, bud: 56, arm: 62 }, defaultIdeology: 'centre',
capLonLat: [26.1, 44.43],
polys: [[[20.4,46.0],[23.5,48.1],[28.2,47.8],[29.5,44.8],[26.0,43.7],[21.2,44.7],[20.4,46.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(25.0, 46.0), capXY: projectLonLat(26.1, 44.43)
},
{
id: 'SA', isoNum: '682', name: 'Arabie Saoudite', adj: 'saoudienne', capital: 'Riyad', palace: 'Palais Al-Yamamah',
continent: 'ME', tier: 'majeure', tierLabel: 'Puissance Majeure', warCostMult: 0.88, specialty: 'Pétrole / Finance / Golfe',
titleDefault: 'Gardien des Lieux Saints',
desc: 'Géant pétrolier et financier du Moyen-Orient engagé dans une modernisation stratégique de grande ampleur.',
passiveTrait: { key: 'sa_oil', icon: '👑', name: 'Rente Pétrolière Royale', desc: '+2,5 % Budget/mois et immunité totale aux crises énergétiques.' },
neighbors: ['IQ', 'AE', 'IR', 'EG', 'IL', 'TR', 'ET', 'IN', 'US'], landNeighbors: ['IQ', 'AE'], seaLinks: ['IR', 'EG', 'IL', 'ET', 'IN', 'US'], isLandlocked: false,
baseStats: { pop: 64, pib: 76, pouv: 74, bud: 88, arm: 74 }, defaultIdeology: 'souverainiste',
capLonLat: [46.7, 24.71],
polys: [[[35.0,29.0],[40.0,32.0],[48.5,29.5],[51.5,24.0],[55.0,21.5],[45.0,17.0],[42.5,17.0],[38.5,22.0],[35.0,29.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(44.5, 24.0), capXY: projectLonLat(46.7, 24.71)
},
{
id: 'AE', isoNum: '784', name: 'Émirats Arabes Unis', adj: 'émirienne', capital: 'Abou Dabi', palace: 'Qasr Al Watan',
continent: 'ME', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 0.96, specialty: 'Hub Commercial / IA / Finance',
titleDefault: 'Président des Émirats Arabes Unis',
desc: 'Carrefour aérien, portuaire et financier mondial du Golfe, champion de la haute technologie et des investissements.',
passiveTrait: { key: 'ae_hub', icon: '🏙️', name: 'Carrefour Commercial Global', desc: '+1,5 % PIB/mois et -15 % coût sur les Grands Projets nationaux.' },
neighbors: ['SA', 'IR', 'IQ', 'IN', 'PK', 'EG', 'KE'], landNeighbors: ['SA'], seaLinks: ['IR', 'IQ', 'IN', 'PK', 'EG', 'KE'], isLandlocked: false,
baseStats: { pop: 72, pib: 84, pouv: 76, bud: 86, arm: 68 }, defaultIdeology: 'droite',
capLonLat: [54.37, 24.45],
polys: [[[51.6,24.1],[54.5,24.5],[56.3,25.8],[56.0,24.2],[54.8,22.7],[51.6,24.1]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(54.2, 24.2), capXY: projectLonLat(54.37, 24.45)
},
{
id: 'IQ', isoNum: '368', name: 'Irak', adj: 'irakienne', capital: 'Bagdad', palace: 'Palais de la Paix',
continent: 'ME', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.04, specialty: 'Hydrocarbures / Mésopotamie / Armée',
titleDefault: 'Premier Ministre d’Irak',
desc: 'Puissance mésopotamienne aux immenses réserves pétrolières située au cœur des équilibres du Moyen-Orient.',
passiveTrait: { key: 'iq_tigris', icon: '⚔️', name: 'Réserves du Tigre', desc: '+1 % Budget/mois et -10 % coût d’entretien militaire en guerre.' },
neighbors: ['TR', 'IR', 'SA', 'AE', 'IL'], landNeighbors: ['TR', 'IR', 'SA'], seaLinks: ['AE'], isLandlocked: false,
baseStats: { pop: 52, pib: 58, pouv: 56, bud: 64, arm: 66 }, defaultIdeology: 'souverainiste',
capLonLat: [44.36, 33.31],
polys: [[[39.0,33.5],[42.5,37.2],[46.0,35.5],[48.5,30.0],[44.5,29.2],[39.0,32.0],[39.0,33.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(43.8, 33.2), capXY: projectLonLat(44.36, 33.31)
},
{
id: 'NG', isoNum: '566', name: 'Nigeria', adj: 'nigériane', capital: 'Abuja', palace: 'Aso Rock Villa',
continent: 'AF', tier: 'majeure', tierLabel: 'Puissance Majeure', warCostMult: 0.96, specialty: 'Démographie / Pétrole / Afrique de l’Ouest',
titleDefault: 'Président du Nigeria',
desc: 'Géant démographique et première puissance énergétique d’Afrique de l’Ouest en plein essor économique.',
passiveTrait: { key: 'ng_demog', icon: '⚡', name: 'Géant Démographique', desc: '+1,5 % PIB/mois et régénération rapide de la capacité militaire.' },
neighbors: ['DZ', 'MA', 'CD', 'ZA', 'BR', 'UK', 'FR'], landNeighbors: [], seaLinks: ['MA', 'CD', 'ZA', 'BR', 'UK', 'FR'], isLandlocked: false,
baseStats: { pop: 56, pib: 64, pouv: 62, bud: 60, arm: 68 }, defaultIdeology: 'droite',
capLonLat: [7.49, 9.07],
polys: [[[3.0,6.5],[4.0,13.5],[13.5,13.5],[14.2,9.0],[9.0,4.5],[3.0,6.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(8.2, 9.5), capXY: projectLonLat(7.49, 9.07)
},
{
id: 'CD', isoNum: '180', name: 'RD Congo', adj: 'congolaise', capital: 'Kinshasa', palace: 'Palais de la Nation',
continent: 'AF', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.05, specialty: 'Cobalt / Minerais Critiques / Bassin',
titleDefault: 'Président de la RD Congo',
desc: 'Cœur minier stratégique du continent africain détenant la majorité des réserves mondiales de cobalt.',
passiveTrait: { key: 'cd_cobalt', icon: '💎', name: 'Minerais Stratégiques', desc: '+1,5 % Budget/mois et -20 % coût sur les Grands Projets industriels.' },
neighbors: ['NG', 'ET', 'KE', 'ZA', 'EG'], landNeighbors: ['KE'], seaLinks: ['NG', 'ZA'], isLandlocked: false,
baseStats: { pop: 50, pib: 54, pouv: 54, bud: 56, arm: 60 }, defaultIdeology: 'souverainiste',
capLonLat: [15.31, -4.32],
polys: [[[12.5,-5.5],[18.5,4.8],[29.5,4.0],[30.5,-8.5],[28.5,-13.0],[22.0,-10.5],[12.5,-5.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(23.5, -2.5), capXY: projectLonLat(15.31, -4.32)
},
{
id: 'ET', isoNum: '231', name: 'Éthiopie', adj: 'éthiopienne', capital: 'Addis-Abeba', palace: 'Palais National',
continent: 'AF', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.06, specialty: 'Hauts Plateaux / Hydroélectricité / Corne',
titleDefault: 'Premier Ministre d’Éthiopie',
desc: 'Berceau diplomatique de l’Union Africaine, bastion montagneux en pleine croissance démographique et énergétique.',
passiveTrait: { key: 'et_highlands', icon: '⛰️', name: 'Forteresse des Hauts Plateaux', desc: '+25 % efficacité défensive terrestre et +1 % Cohésion/mois.' },
neighbors: ['EG', 'KE', 'CD', 'SA', 'ZA'], landNeighbors: ['KE'], seaLinks: [], isLandlocked: true,
baseStats: { pop: 58, pib: 56, pouv: 64, bud: 54, arm: 66 }, defaultIdeology: 'souverainiste',
capLonLat: [38.75, 9.03],
polys: [[[33.5,7.0],[37.5,14.5],[43.0,11.5],[47.5,8.0],[41.5,4.0],[35.0,4.5],[33.5,7.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(39.8, 8.8), capXY: projectLonLat(38.75, 9.03)
},
{
id: 'KE', isoNum: '404', name: 'Kenya', adj: 'kényane', capital: 'Nairobi', palace: 'State House',
continent: 'AF', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.08, specialty: 'Fintech / Océan Indien / Diplomatie',
titleDefault: 'Président du Kenya',
desc: 'Locomotive technologique, portuaire et diplomatique d’Afrique de l’Est ouverte sur l’océan Indien.',
passiveTrait: { key: 'ke_hub', icon: '🌐', name: 'Hub Est-Africain', desc: '+1,5 % Diplomatie/mois et +1 % PIB/mois grâce aux corridors commerciaux.' },
neighbors: ['ET', 'CD', 'ZA', 'IN', 'AE', 'EG'], landNeighbors: ['ET', 'CD'], seaLinks: ['ZA', 'IN', 'AE'], isLandlocked: false,
baseStats: { pop: 62, pib: 60, pouv: 66, bud: 58, arm: 60 }, defaultIdeology: 'centre',
capLonLat: [36.82, -1.29],
polys: [[[34.2,1.0],[35.5,4.8],[41.5,3.5],[41.0,-1.8],[39.0,-4.5],[34.2,-1.0],[34.2,1.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(37.8, 0.5), capXY: projectLonLat(36.82, -1.29)
},
{
id: 'CO', isoNum: '170', name: 'Colombie', adj: 'colombienne', capital: 'Bogotá', palace: 'Casa de Nariño',
continent: 'SA', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.04, specialty: 'Deux Océans / Panama / Armée',
titleDefault: 'Président de Colombie',
desc: 'Charnière géostratégique sud-américaine bordant à la fois la mer des Caraïbes, le Pacifique et le canal de Panama.',
passiveTrait: { key: 'co_oceans', icon: '🌊', name: 'Charnière des Deux Océans', desc: '+10 % logistique maritime et +1 % PIB/mois sur les échanges interocéaniques.' },
neighbors: ['VE', 'BR', 'MX', 'US', 'CL'], landNeighbors: ['VE', 'BR'], seaLinks: ['MX', 'US', 'CL'], isLandlocked: false,
baseStats: { pop: 60, pib: 62, pouv: 62, bud: 58, arm: 66 }, defaultIdeology: 'gauche',
capLonLat: [-74.07, 4.71],
polys: [[[-78.5,1.5],[-76.5,8.5],[-71.5,12.2],[-67.0,2.5],[-70.0,-4.0],[-78.5,1.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(-73.5, 4.0), capXY: projectLonLat(-74.07, 4.71)
},
{
id: 'CL', isoNum: '152', name: 'Chili', adj: 'chilienne', capital: 'Santiago', palace: 'Palais de La Moneda',
continent: 'SA', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.04, specialty: 'Cuivre / Lithium / Pacifique Sud',
titleDefault: 'Président du Chili',
desc: 'Puissance minière andine contrôlant les plus grandes réserves mondiales de cuivre et de lithium.',
passiveTrait: { key: 'cl_copper', icon: '🔋', name: 'Monopole Cuivre & Lithium', desc: '+1,5 % PIB/mois et -15 % coût des technologies R&D économiques.' },
neighbors: ['AR', 'BR', 'CO', 'US', 'NZ', 'AU'], landNeighbors: ['AR'], seaLinks: ['CO', 'US', 'NZ', 'AU'], isLandlocked: false,
baseStats: { pop: 66, pib: 70, pouv: 68, bud: 68, arm: 64 }, defaultIdeology: 'centre',
capLonLat: [-70.66, -33.45],
polys: [[[-70.5,-18.0],[-68.0,-22.0],[-70.5,-35.0],[-72.5,-48.0],[-70.0,-55.0],[-74.5,-52.0],[-73.5,-36.0],[-70.5,-18.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(-71.2, -33.5), capXY: projectLonLat(-70.66, -33.45)
},
{
id: 'VE', isoNum: '862', name: 'Venezuela', adj: 'vénézuélienne', capital: 'Caracas', palace: 'Palais de Miraflores',
continent: 'SA', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.06, specialty: 'Pétrole Lourd / Caraïbes / Orénoque',
titleDefault: 'Président du Venezuela',
desc: 'Détenteur des plus vastes réserves pétrolières prouvées de la planète sur la façade caraïbe.',
passiveTrait: { key: 've_orinoco', icon: '🛢️', name: 'Réserves de l’Orénoque', desc: '+2 % Budget/mois et immunité totale aux crises énergétiques.' },
neighbors: ['CO', 'BR', 'MX', 'US', 'RU'], landNeighbors: ['CO', 'BR'], seaLinks: ['MX', 'US'], isLandlocked: false,
baseStats: { pop: 48, pib: 46, pouv: 50, bud: 58, arm: 62 }, defaultIdeology: 'communiste',
capLonLat: [-66.9, 10.48],
polys: [[[-72.0,11.5],[-62.0,10.5],[-60.0,7.5],[-66.0,1.5],[-72.5,7.0],[-72.0,11.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(-66.5, 7.5), capXY: projectLonLat(-66.9, 10.48)
},
{
id: 'ID', isoNum: '360', name: 'Indonésie', adj: 'indonésienne', capital: 'Jakarta', palace: 'Palais Merdeka',
continent: 'AS', tier: 'majeure', tierLabel: 'Puissance Majeure', warCostMult: 0.90, specialty: 'Archipel / Nickel / Malacca',
titleDefault: 'Président d’Indonésie',
desc: 'Plus grand archipel du monde et verrou géopolitique du détroit de Malacca, géant du nickel et de l’ASEAN.',
passiveTrait: { key: 'id_malacca', icon: '🏝️', name: 'Maître de Malacca', desc: 'Revenus doublés sur le détroit de Malacca et +15 % force amphibie.' },
neighbors: ['VN', 'CN', 'IN', 'AU', 'JP', 'US'], landNeighbors: [], seaLinks: ['VN', 'CN', 'IN', 'AU', 'JP', 'US'], isLandlocked: false,
baseStats: { pop: 66, pib: 72, pouv: 68, bud: 68, arm: 70 }, defaultIdeology: 'souverainiste',
capLonLat: [106.85, -6.2],
polys: [
[[95.5,5.2],[105.5,-5.8],[114.5,-8.3],[114.0,-6.8],[105.0,-5.0],[96.5,5.5],[95.5,5.2]].map(p => projectLonLat(p[0], p[1])),
[[109.0,1.5],[118.0,4.0],[117.5,-3.5],[111.0,-3.2],[109.0,1.5]].map(p => projectLonLat(p[0], p[1]))
],
flagXY: projectLonLat(113.5, -1.5), capXY: projectLonLat(106.85, -6.2)
},
{
id: 'VN', isoNum: '704', name: 'Viêt Nam', adj: 'vietnamienne', capital: 'Hanoï', palace: 'Palais Présidentiel',
continent: 'AS', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.00, specialty: 'Industrie / Défense / Mer de Chine',
titleDefault: 'Secrétaire Général du Viêt Nam',
desc: 'Atelier industriel en plein essor d’Asie du Sud-Est doté d’une doctrine de défense populaire invaincue.',
passiveTrait: { key: 'vn_resilience', icon: '⭐', name: 'Résilience & Manufacture', desc: '+1,5 % PIB/mois et +20 % efficacité défensive terrestre.' },
neighbors: ['CN', 'ID', 'IN', 'JP', 'KR', 'AU'], landNeighbors: ['CN'], seaLinks: ['ID', 'IN', 'JP', 'KR', 'AU'], isLandlocked: false,
baseStats: { pop: 66, pib: 70, pouv: 66, bud: 66, arm: 70 }, defaultIdeology: 'communiste',
capLonLat: [105.85, 21.03],
polys: [[[102.5,22.5],[107.8,21.5],[109.2,12.5],[105.0,8.8],[104.5,11.0],[107.0,16.5],[102.5,22.5]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(106.5, 16.0), capXY: projectLonLat(105.85, 21.03)
},
{
id: 'KZ', isoNum: '398', name: 'Kazakhstan', adj: 'kazakhe', capital: 'Astana', palace: 'Palais Akorda',
continent: 'AS', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.02, specialty: 'Uranium / Steppes / Routes de la Soie',
titleDefault: 'Président du Kazakhstan',
desc: 'Carrefour continental d’Asie centrale entre la Russie et la Chine, premier producteur mondial d’uranium.',
passiveTrait: { key: 'kz_steppe', icon: '🐎', name: 'Carrefour des Steppes', desc: '+1,5 % Budget/mois et +15 % logistique terrestre sur les fronts continentaux.' },
neighbors: ['RU', 'CN', 'IR', 'TR', 'PK', 'IN'], landNeighbors: ['RU', 'CN'], seaLinks: [], isLandlocked: true,
baseStats: { pop: 64, pib: 68, pouv: 66, bud: 72, arm: 64 }, defaultIdeology: 'souverainiste',
capLonLat: [71.45, 51.17],
polys: [[[47.0,49.0],[55.0,51.5],[70.0,55.0],[86.5,49.5],[80.5,42.5],[68.0,41.0],[52.0,45.0],[47.0,49.0]].map(p => projectLonLat(p[0], p[1]))],
flagXY: projectLonLat(67.0, 48.0), capXY: projectLonLat(71.45, 51.17)
},
{
id: 'NZ', isoNum: '554', name: 'Nouvelle-Zélande', adj: 'néo-zélandaise', capital: 'Wellington', palace: 'Beehive',
continent: 'OC', tier: 'regionale', tierLabel: 'Puissance Régionale', warCostMult: 1.08, specialty: 'Diplomatie / Pacifique Sud / Agro',
titleDefault: 'Premier Ministre de Nouvelle-Zélande',
desc: 'Démocratie insulaire prospère du Pacifique Sud reconnue pour son influence diplomatique et sa stabilité exemplaire.',
passiveTrait: { key: 'nz_pacific', icon: '🌿', name: 'Havre du Pacifique', desc: '+2 % Cohésion/mois et +10 % poids diplomatique au Sommet de l’ONU.' },
neighbors: ['AU', 'CL', 'US', 'JP', 'UK', 'ID'], landNeighbors: [], seaLinks: ['AU', 'CL', 'US', 'JP', 'UK', 'ID'], isLandlocked: false,
baseStats: { pop: 82, pib: 74, pouv: 78, bud: 74, arm: 56 }, defaultIdeology: 'centre',
capLonLat: [174.78, -41.29],
polys: [
[[172.5,-34.5],[178.0,-37.5],[175.0,-41.4],[173.5,-39.0],[172.5,-34.5]].map(p => projectLonLat(p[0], p[1])),
[[173.5,-40.8],[174.0,-43.0],[168.5,-46.5],[166.5,-45.5],[170.5,-42.5],[173.5,-40.8]].map(p => projectLonLat(p[0], p[1]))
],
flagXY: projectLonLat(172.5, -42.5), capXY: projectLonLat(174.78, -41.29)
}
];
let BG_SILHOUETTES = [
[[432,32],[466,22],[512,26],[540,42],[534,64],[512,86],[484,106],[462,116],[448,100],[442,76],[426,56]],
[[574,64],[596,58],[614,66],[606,76],[582,74]],
[[268,322],[282,306],[292,326],[304,344],[318,354],[326,356],[322,364],[306,360],[288,342],[268,328]],
[[292,282],[318,284],[334,292],[316,296],[294,290]],
[[338,296],[358,298],[360,306],[340,306]],
[[322,356],[344,352],[368,356],[394,370],[418,386],[442,398],[468,416],[474,438],[460,468],[448,496],[430,522],[414,544],[400,572],[388,602],[376,632],[366,652],[352,654],[344,638],[346,600],[342,554],[338,504],[326,466],[310,438],[302,408],[308,380]],
[[396,642],[408,642],[406,650],[394,648]],
...tEU([
[[217,124],[212,140],[202,167],[163,167],[138,168],[132,149],[144,140],[156,128],[150,107],[182,99],[205,87],[211,94],[204,98],[187,106],[195,116],[207,118]],
[[422,245],[429,254],[426,263],[416,261],[415,253]],
[[467,130],[480,132],[481,116],[492,99],[496,60],[458,89],[457,114]],
[[506,109],[530,99],[531,111],[523,124],[508,117]],
[[582,220],[571,221],[559,229],[549,235],[534,239],[546,253],[557,265],[570,273],[589,274],[594,264],[614,267],[630,268],[640,261],[650,253],[662,240],[651,231],[636,225],[620,233],[609,221],[592,220]],
[[630,268],[633,280],[654,285],[693,267],[729,254],[738,250],[739,234],[706,233],[687,243],[662,240],[650,253],[640,261]],
[[633,280],[637,282],[627,292],[626,304],[621,313],[610,320],[594,328],[574,328],[573,339],[580,349],[577,349],[572,353],[581,369],[604,374],[612,383],[639,393],[679,407],[715,434],[721,455],[736,469],[756,476],[766,462],[794,452],[843,410],[858,384],[806,342],[746,255],[738,250],[729,254],[693,267],[654,285]]
]),
[[822,250],[848,250],[848,256],[822,255]],
[[872,254],[882,252],[880,258],[870,258]],
[[714,88],[722,68],[746,48],[782,36],[818,36],[844,44],[856,56],[866,74],[854,94],[832,104],[814,100],[808,76],[796,64],[784,88],[776,108],[758,114],[746,106],[736,92],[722,102]],
[[816.1,117.1],[821.2,126.3],[821.2,131.7],[827.0,140.6],[823.3,157.6],[825.6,164.7],[846.0,194.3],[862,190],[872,196],[884,186],[892,172],[884,158],[882,138],[878,116],[868,94],[854,94],[832,104],[816,108]],
[[594,274],[634,270],[682,270],[722,272],[744,278],[748,292],[778,302],[814,294],[854,292],[870,296],[880,318],[896,352],[914,380],[944,386],[948,398],[926,432],[902,464],[894,504],[878,546],[852,584],[822,616],[794,622],[776,612],[768,576],[758,532],[748,486],[738,446],[718,426],[686,420],[646,426],[608,414],[582,390],[568,358],[574,324],[584,296]],
[[908,522],[924,506],[928,530],[918,568],[902,576],[896,554]],
[[898,248],[944,244],[946,266],[954,282],[974,296],[964,316],[986,328],[1000,340],[984,364],[952,378],[920,388],[906,368],[892,334],[878,302],[892,290],[900,268]],
[[924,186],[932,172],[956,162],[986,154],[1018,154],[1052,162],[1082,158],[1058,188],[1024,198],[1012,212],[1016,228],[1036,244],[1018,248],[998,238],[974,244],[958,232],[944,244],[932,216]],
[[1058,188],[1082,158],[1114,166],[1148,168],[1174,160],[1154,174],[1124,186],[1092,190]],
[[1134,306],[1150,296],[1156,294],[1172,298],[1188,314],[1198,342],[1196,366],[1178,378],[1164,364],[1158,392],[1170,416],[1158,424],[1144,394],[1138,354],[1124,316]],
[[1094,400],[1102,402],[1100,414],[1092,410]],
[[1142,412],[1168,438],[1182,452],[1174,458],[1144,432],[1134,418]],
[[1184,454],[1218,458],[1222,466],[1184,462]],
[[1194,410],[1222,402],[1228,424],[1218,440],[1196,438],[1190,422]],
[[1234,424],[1246,422],[1244,444],[1234,442]],
[[1236,338],[1248,342],[1254,368],[1248,386],[1238,380],[1238,356]],
[[1234,196],[1244,200],[1246,210],[1235,210]],
[[1236,274],[1244,274],[1242,290],[1234,288]],
[[1252,438],[1292,446],[1318,464],[1298,468],[1258,454]],
[[1340,548],[1354,562],[1346,580],[1334,572]],
[[1332,582],[1342,590],[1324,616],[1312,610],[1322,592]]
];
const BG_BORDERS = [
[[338,402],[364,412],[392,422],[416,448],[414,484],[426,510]],
[[354,486],[386,498],[414,522],[408,546]],
[[344,506],[352,556],[354,606],[356,646]],
[[314,386],[324,432],[344,478],[348,536],[350,596]],
[[584,334],[664,338],[746,342],[828,342],[884,344]],
[[698,274],[708,338],[728,416]],
[[816,294],[824,358],[842,418],[856,488]],
[[758,544],[812,554],[868,546]],
[[756,52],[762,82],[752,102]],
[[812,42],[810,72],[814,98]],
[[906,282],[946,286],[964,316]],
[[912,356],[954,356],[982,336]]
];
const COUNTRIES_MAP = Object.create(null);
const CONTINENTS_MAP = Object.create(null);
const STRAITS_MAP = Object.create(null);

const INFRA_CORRIDORS_DEF = [
{
id: 'cable_tat', kind: 'cable', icon: '🔌', name: 'Câble Transatlantique TAT-14 / Amitié', short: 'TAT-14',
color: '#38BDF8', capacityTbps: 320, capacityLabel: '320 Tbps', nations: ['US', 'UK', 'FR', 'DE', 'CA'],
lonLatPts: [[-73.9,40.6],[-66.0,41.6],[-52.0,44.2],[-36.0,47.4],[-18.0,49.4],[-6.2,50.1],[-1.6,49.8],[1.6,50.8]],
desc: 'Dorsale fibre optique reliant Wall Street, la Cornouailles britannique et la côte atlantique européenne (flux boursiers et cloud).'
},
{
id: 'cable_tpc', kind: 'cable', icon: '🔌', name: 'Câble Transpacifique FASTER', short: 'FASTER',
color: '#60A5FA', capacityTbps: 280, capacityLabel: '280 Tbps', nations: ['US', 'JP', 'TW', 'KR', 'CN'],
lonLatPts: [[121.6,25.2],[129.0,30.2],[139.9,35.4],[156.0,39.2],[176.0,41.0],[-164.0,41.4],[-142.0,40.4],[-124.2,43.2],[-122.5,37.8]],
desc: 'Artère numérique à ultra-basse latence reliant Taïwan, Tokyo et la côte Ouest américaine via le Pacifique Nord.'
},
{
id: 'cable_seamewe', kind: 'cable', icon: '🔌', name: 'Dorsale SEA-ME-WE 6', short: 'SEA-ME-WE',
color: '#22D3EE', capacityTbps: 260, capacityLabel: '260 Tbps', nations: ['FR', 'IT', 'EG', 'SA', 'IN', 'SG'],
lonLatPts: [[5.4,43.2],[12.8,37.4],[22.5,34.4],[32.3,31.2],[32.6,29.9],[35.2,25.8],[38.4,21.2],[41.3,15.8],[43.3,12.6],[49.0,13.0],[58.5,16.2],[66.5,18.4],[72.8,19.0],[75.4,10.2],[79.8,5.8],[89.5,6.4],[97.8,5.5],[101.2,2.8],[103.8,1.3]],
desc: 'Colonne vertébrale Internet Europe–Moyen-Orient–Asie via Marseille, Suez, la mer Rouge, Mumbai, le Sri Lanka et Malacca.'
},
{
id: 'cable_2africa', kind: 'cable', icon: '🔌', name: 'Câble Sous-Marin 2Africa', short: '2Africa',
color: '#818CF8', capacityTbps: 240, capacityLabel: '240 Tbps', nations: ['PT', 'MA', 'NG', 'ZA', 'KE', 'EG'],
lonLatPts: [[-9.2,38.7],[-13.5,30.5],[-18.2,14.8],[-14.5,5.2],[-4.5,4.2],[3.4,6.2],[8.4,2.8],[11.6,-9.5],[13.8,-23.5],[18.4,-34.4],[25.6,-34.8],[32.4,-29.6],[37.6,-21.2],[42.2,-12.8],[40.2,-4.0],[48.8,3.2],[52.4,11.6],[43.4,12.6],[38.5,20.8],[34.8,26.4],[32.5,29.9]],
desc: 'Anneau numérique panafricain longeant toutes les côtes africaines autour du cap de Bonne-Espérance, de la Corne et de la mer Rouge.'
},
{
id: 'cable_ellalink', kind: 'cable', icon: '🔌', name: 'Dorsale Atlantique Sud EllaLink', short: 'EllaLink',
color: '#06B6D4', capacityTbps: 180, capacityLabel: '180 Tbps', nations: ['PT', 'ES', 'BR', 'AR', 'UY', 'CV'],
lonLatPts: [[-9.1,38.5],[-17.2,32.4],[-23.6,15.2],[-31.2,4.8],[-38.5,-3.7],[-34.2,-8.6],[-38.8,-17.8],[-42.8,-23.0],[-49.5,-30.5],[-55.8,-35.0]],
desc: 'Liaison fibre directe Europe–Amérique du Sud via Madère, le Cap-Vert, Fortaleza, Rio et le Río de la Plata.'
},
{
id: 'cable_southern_cross', kind: 'cable', icon: '🔌', name: 'Southern Cross NEXT', short: 'South-Cross',
color: '#38BDF8', capacityTbps: 190, capacityLabel: '190 Tbps', nations: ['AU', 'NZ', 'FJ', 'US'],
lonLatPts: [[151.3,-33.9],[164.0,-35.5],[174.9,-36.8],[178.4,-18.1],[-172.0,-8.5],[-157.8,21.3],[-137.0,29.2],[-118.5,33.9]],
desc: 'Pont numérique transpacifique Sud connectant Sydney, Auckland, Fidji et Hawaï à Los Angeles.'
},
{
id: 'cable_arctic', kind: 'cable', icon: '🔌', name: 'Câble Polaire Far North Fiber', short: 'Far North',
color: '#67E8F9', capacityTbps: 210, capacityLabel: '210 Tbps', nations: ['NO', 'FI', 'IS', 'CA', 'JP'],
lonLatPts: [[24.9,60.2],[17.0,69.8],[3.0,71.4],[-17.5,66.6],[-52.5,67.4],[-73.0,73.4],[-114.0,74.2],[-156.0,72.2],[-168.5,65.8],[-176.0,57.8],[166.5,51.2],[149.5,43.0],[140.8,35.8]],
desc: 'Route fibre optique arctique à latence record reliant la Scandinavie, le passage du Nord-Ouest, Béring et Tokyo.'
},
{
id: 'cable_peace', kind: 'cable', icon: '🔌', name: 'Dorsale PEACE & Océan Indien', short: 'PEACE',
color: '#2DD4BF', capacityTbps: 200, capacityLabel: '200 Tbps', nations: ['FR', 'EG', 'PK', 'KE', 'ZA', 'SG'],
lonLatPts: [[5.4,43.2],[14.2,36.8],[25.5,33.8],[32.4,31.2],[35.6,25.2],[39.0,19.8],[43.3,12.6],[51.5,12.8],[66.8,24.6],[60.5,10.5],[55.5,-4.6],[73.5,4.2],[80.2,6.4],[96.5,5.2],[103.8,1.3]],
desc: 'Corridor fibre alternatif reliant Marseille, Suez, Karachi, les Seychelles, les Maldives et Singapour.'
},
{
id: 'quantum_backbone', kind: 'quantum', icon: '🌌', name: 'Dorsale Quantique Q-Net Intercontinentale', short: 'Q-Net',
color: '#C084FC', capacityTbps: 420, capacityLabel: '420 Tbps QKD', nations: ['US', 'UK', 'FR', 'CH', 'JP', 'SG'],
lonLatPts: [[-74.0,40.7],[-46.0,45.8],[-15.0,49.8],[-0.1,51.5],[7.4,46.9],[15.5,37.8],[32.4,30.6],[55.3,25.2],[72.8,19.1],[92.0,6.5],[103.8,1.3],[114.2,21.5],[128.0,29.5],[139.7,35.7]],
desc: 'Réseau expérimental à distribution quantique de clés (QKD) sécurisant banques centrales, satellites et R&D critique.'
},
{
id: 'grid_euro_med', kind: 'grid', icon: '⚡', name: 'Super-Réseau HVDC Euro-Méditerranéen', short: 'HVDC Med',
color: '#34D399', capacityTbps: 0, capacityLabel: '18 GW HVDC', nations: ['MA', 'ES', 'FR', 'DE', 'IT', 'EG'],
lonLatPts: [[-6.8,34.0],[-5.5,36.1],[-3.7,40.4],[2.2,41.4],[5.4,43.3],[12.4,41.9],[18.2,39.8],[23.7,37.9],[25.1,35.3],[30.0,31.2]],
desc: 'Interconnexion électrique sous-marine et côtière HVDC reliant le solaire maghrébin, la Méditerranée et l’Égypte.'
},
{
id: 'grid_sun_cable', kind: 'grid', icon: '⚡', name: 'Super-Câble Solaire Australia-Asia', short: 'SunCable',
color: '#10B981', capacityTbps: 0, capacityLabel: '14 GW HVDC', nations: ['AU', 'ID', 'SG', 'MY', 'VN'],
lonLatPts: [[130.8,-12.4],[124.5,-10.2],[116.2,-7.6],[108.5,-5.8],[105.6,-2.2],[103.8,1.3],[106.8,10.2]],
desc: 'Plus long câble électrique sous-marin haute tension du globe exportant l’énergie solaire de Darwin vers Singapour et l’ASEAN.'
},
{
id: 'hydro_h2med', kind: 'grid', icon: '💧', name: 'Corridor Hydrogène Vert H2Med & Nord', short: 'H2Med',
color: '#4ADE80', capacityTbps: 0, capacityLabel: '12 Mt H₂/an', nations: ['PT', 'ES', 'FR', 'BE', 'NL', 'DE'],
lonLatPts: [[-9.1,38.7],[-3.7,40.4],[2.2,41.4],[5.4,43.3],[4.8,45.8],[4.4,50.8],[10.0,53.5]],
desc: 'Dorsale d’hydrogène renouvelable alimentant la sidérurgie, la chimie et les grands ports d’Europe occidentale.'
},
{
id: 'pipe_eurasia', kind: 'pipeline', icon: '⛽', name: 'Gazoduc Force de Sibérie', short: 'Sibérie',
color: '#FB923C', capacityTbps: 0, capacityLabel: '88 Mds m³/an', nations: ['RU', 'KZ', 'CN', 'MN'],
lonLatPts: [[55.0,58.0],[71.4,51.2],[92.0,51.0],[106.9,47.9],[116.4,39.9]],
desc: 'Corridor gazier stratégique alimentant les bassins industriels d’Asie centrale et de Chine du Nord.'
},
{
id: 'pipe_gulf', kind: 'pipeline', icon: '🛢️', name: 'Oléoduc Est-Ouest & Golfe', short: 'Golfe-Med',
color: '#F59E0B', capacityTbps: 0, capacityLabel: '7,5 Mb/j', nations: ['SA', 'AE', 'IQ', 'TR', 'EG', 'IL'],
lonLatPts: [[54.4,24.4],[46.7,24.7],[38.5,24.0],[32.3,30.5],[35.2,37.0]],
desc: 'Artère pétrolière et gazière reliant les gisements du Golfe à la mer Rouge et à la Méditerranée.'
},
{
id: 'pipe_americas', kind: 'pipeline', icon: '🛢️', name: 'Corridor Énergétique Amériques', short: 'Amériques',
color: '#FBBF24', capacityTbps: 0, capacityLabel: '9,2 Mb/j', nations: ['CA', 'US', 'MX', 'CO', 'BR'],
lonLatPts: [[-114.0,52.0],[-97.0,38.0],[-95.2,29.5],[-89.0,22.0],[-75.5,10.4],[-61.5,10.5],[-48.5,-1.5],[-43.2,-22.9]],
desc: 'Réseau d’oléoducs et terminaux GNL unifiant les réserves énergétiques de l’Alberta, du golfe du Mexique et du Brésil.'
},
{
id: 'pipe_med', kind: 'pipeline', icon: '⛽', name: 'Gazoduc Transmed & Maghreb', short: 'Transmed',
color: '#F97316', capacityTbps: 0, capacityLabel: '54 Mds m³/an', nations: ['DZ', 'TN', 'MA', 'ES', 'IT', 'FR'],
lonLatPts: [[3.0,33.0],[10.2,36.8],[12.5,37.8],[12.5,41.9],[7.7,45.1],[4.8,45.7]],
desc: 'Interconnexion gazière critique reliant le Sahara algérien à la Tunisie, la Sicile, l’Italie et la France.'
},
{
id: 'pipe_tapi', kind: 'pipeline', icon: '⛽', name: 'Corridor Sud-Caspien & TAPI', short: 'Caspien-TAPI',
color: '#F59E0B', capacityTbps: 0, capacityLabel: '62 Mds m³/an', nations: ['AZ', 'TR', 'GR', 'IT', 'TM', 'IN'],
lonLatPts: [[72.8,24.0],[66.0,30.0],[58.4,37.9],[49.8,40.4],[39.0,39.8],[29.0,41.0],[22.0,40.5],[16.8,41.1]],
desc: 'Double artère énergétique reliant le bassin de la mer Caspienne à l’Europe du Sud et à l’Inde.'
},
{
id: 'pipe_nordic', kind: 'pipeline', icon: '⛽', name: 'Artère Gazière & GNL Mer du Nord', short: 'Mer du Nord',
color: '#FB923C', capacityTbps: 0, capacityLabel: '76 Mds m³/an', nations: ['NO', 'UK', 'DE', 'NL', 'PL', 'SE'],
lonLatPts: [[4.5,61.2],[1.8,56.5],[-1.5,54.8],[4.9,52.4],[8.5,53.6],[14.6,54.2],[18.6,54.4]],
desc: 'Réseau offshore stratégique de la mer du Nord et de la Baltique sécurisant l’approvisionnement énergétique européen.'
}
];
const INFRA_CORRIDORS_MAP = Object.create(null);
function unprojectXY(x, y) {
return unprojectEqualEarth(x, y);
}
function computeCorridorGeometry(c) {
if (!c || !Array.isArray(c.lonLatPts) || c.lonLatPts.length < 2) return c;
const rawPts = [];
let prevX = 0;
for (let j = 0; j < c.lonLatPts.length; j++) {
let lon = c.lonLatPts[j][0];
const lat = c.lonLatPts[j][1];
// Normalize lon into [-180, 180] so projectLonLat always places coastal landings at exact Equal Earth tile coords
lon = ((((lon + 180) % 360) + 360) % 360) - 180;
const proj = projectLonLat(lon, lat);
let x = proj[0];
const y = proj[1];
if (j > 0) {
x = shortestWrappedTargetX(prevX, x);
}
prevX = x;
rawPts.push([x, y]);
}
// Subdivide long trans-oceanic / antimeridian spans smoothly so Equal Earth corridors stay fluid across tile joins
const pts = [rawPts[0]];
const yMin = (typeof EE_BAND_TOP_Y === 'number' ? EE_BAND_TOP_Y : 6) + 6;
const yMax = (typeof EE_BAND_BOT_Y === 'number' ? EE_BAND_BOT_Y : LOGICAL_H - 6) - 6;
for (let j = 0; j < rawPts.length - 1; j++) {
const p1 = rawPts[j];
const p2 = rawPts[j + 1];
const dx = p2[0] - p1[0];
const dy = p2[1] - p1[1];
const segLen = Math.hypot(dx, dy);
const crossesSeam = (p1[0] < 0 && p2[0] > 0) || (p1[0] > 0 && p2[0] < 0) || (p1[0] < LOGICAL_W && p2[0] > LOGICAL_W) || (p1[0] > LOGICAL_W && p2[0] < LOGICAL_W);
if (crossesSeam && segLen > 42) {
const subdivs = Math.max(2, Math.min(12, Math.ceil(segLen / 34)));
for (let s = 1; s < subdivs; s++) {
const t = s / subdivs;
pts.push([
Math.round((p1[0] + dx * t) * 10) / 10,
Math.round(Math.max(yMin, Math.min(yMax, p1[1] + dy * t)) * 10) / 10
]);
}
}
pts.push(p2);
}
let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
for (let j = 0; j < pts.length; j++) {
const x = pts[j][0], y = pts[j][1];
if (x < minX) minX = x;
if (x > maxX) maxX = x;
if (y < minY) minY = y;
if (y > maxY) maxY = y;
}
c.pts = pts;
c.minX = minX;
c.maxX = maxX;
c.minY = minY;
c.maxY = maxY;
c.wrapLeft = minX < 0;
c.wrapRight = maxX > LOGICAL_W;
const segLens = new Float32Array(pts.length - 1);
let totalLen = 0;
for (let j = 1; j < pts.length; j++) {
const seg = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
segLens[j - 1] = seg;
totalLen += seg;
}
c.segLens = segLens;
c.totalLen = Math.max(1, totalLen);
let acc = 0, target = totalLen * 0.5;
let midX = pts[0][0], midY = pts[0][1];
for (let j = 1; j < pts.length; j++) {
const seg = segLens[j - 1];
if (acc + seg >= target && seg > 0.001) {
const t = (target - acc) / seg;
midX = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t;
midY = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t;
break;
}
acc += seg;
}
c.midXY = [wrapLogicalX(midX), midY];
if (typeof Path2D !== 'undefined' && pts.length >= 2) {
const sp = new Path2D();
sp.moveTo(pts[0][0], pts[0][1]);
if (pts.length === 2) {
sp.lineTo(pts[1][0], pts[1][1]);
} else {
for (let j = 1; j < pts.length - 1; j++) {
const xc = (pts[j][0] + pts[j + 1][0]) * 0.5;
const yc = (pts[j][1] + pts[j + 1][1]) * 0.5;
sp.quadraticCurveTo(pts[j][0], pts[j][1], xc, yc);
}
const last = pts[pts.length - 1];
sp.lineTo(last[0], last[1]);
}
c._smoothPath = sp;
} else {
c._smoothPath = null;
}
return c;
}
function rebuildInfraGeometry() {
for (let i = 0; i < INFRA_CORRIDORS_DEF.length; i++) {
const c = INFRA_CORRIDORS_DEF[i];
INFRA_CORRIDORS_MAP[c.id] = c;
computeCorridorGeometry(c);
}
if (typeof state !== 'undefined' && state && Array.isArray(state.customInfra)) {
for (let i = 0; i < state.customInfra.length; i++) {
computeCorridorGeometry(state.customInfra[i]);
}
}
_allInfraCacheRef = null;
_allInfraCacheLen = -1;
}
var _allInfraCacheRef = null;
var _allInfraCacheLen = -1;
var _allInfraCacheList = INFRA_CORRIDORS_DEF;
function getAllInfraCorridors() {
if (typeof state !== 'undefined' && state && Array.isArray(state.customInfra) && state.customInfra.length > 0) {
if (_allInfraCacheRef !== state.customInfra || _allInfraCacheLen !== state.customInfra.length) {
_allInfraCacheRef = state.customInfra;
_allInfraCacheLen = state.customInfra.length;
_allInfraCacheList = INFRA_CORRIDORS_DEF.concat(state.customInfra);
}
return _allInfraCacheList;
}
return INFRA_CORRIDORS_DEF;
}
function getInfraCorridorById(id) {
if (!id) return null;
if (INFRA_CORRIDORS_MAP[id]) return INFRA_CORRIDORS_MAP[id];
if (typeof state !== 'undefined' && state && Array.isArray(state.customInfra)) {
return state.customInfra.find(c => c.id === id) || null;
}
return null;
}
function buildCustomInfraCorridor(kind, fromId, toId) {
const dA = getCountryDef(fromId);
const dB = getCountryDef(toId);
if (!dA || !dB || (!dA.capLonLat && !dA.capXY) || (!dB.capLonLat && !dB.capXY)) return null;
const [lonA, latA] = Array.isArray(dA.capLonLat) ? dA.capLonLat : unprojectXY(dA.capXY[0], dA.capXY[1]);
const [rawLonB, latB] = Array.isArray(dB.capLonLat) ? dB.capLonLat : unprojectXY(dB.capXY[0], dB.capXY[1]);
let lonB = rawLonB;
while (lonB - lonA > 180) lonB -= 360;
while (lonB - lonA < -180) lonB += 360;
const dLon = lonB - lonA;
const dLat = latB - latA;
const distDeg = Math.hypot(dLon, dLat);
const bend = Math.min(11, Math.max(2.2, distDeg * 0.13)) * ((fromId.charCodeAt(0) + toId.charCodeAt(0)) % 2 === 0 ? 1 : -1);
const nx = -dLat / Math.max(1, distDeg);
const ny = dLon / Math.max(1, distDeg);
const steps = distDeg > 55 ? 6 : 4;
const lonLatPts = [];
for (let s = 0; s <= steps; s++) {
const t = s / steps;
const arch = Math.sin(t * Math.PI) * bend;
let lon = lonA + dLon * t + nx * arch;
let lat = Math.max(MAP_LAT_MIN + 2, Math.min(MAP_LAT_MAX - 2, latA + dLat * t + ny * arch * 0.55));
while (lon > 180) lon -= 360;
while (lon < -180) lon += 360;
lonLatPts.push([Math.round(lon * 10) / 10, Math.round(lat * 10) / 10]);
}
const nAName = getNationDisplayName(fromId);
const nBName = getNationDisplayName(toId);
const kindMeta = {
cable: { icon: '🔌', color: '#38BDF8', prefix: 'Câble Souverain', capTbps: 220, capLabel: '220 Tbps Fibre', desc: `Liaison sous-marine fibre optique souveraine reliant ${nAName} et ${nBName} (cloud, bourse et données sécurisées).` },
grid: { icon: '⚡', color: '#34D399', prefix: 'Câble HVDC', capTbps: 0, capLabel: '10 GW HVDC', desc: `Interconnexion électrique haute tension reliant ${nAName} et ${nBName} pour stabiliser les réseaux et amortir les crises énergétiques.` },
pipeline: { icon: '🛢️', color: '#F59E0B', prefix: 'Corridor Énergie', capTbps: 0, capLabel: '45 Mds m³/an', desc: `Pipeline et terminal GNL souverain unissant les circuits énergétiques de ${nAName} et ${nBName}.` },
quantum: { icon: '🌌', color: '#C084FC', prefix: 'Liaison Q-Net', capTbps: 340, capLabel: '340 Tbps QKD', desc: `Artère optique à chiffrement quantique direct entre ${nAName} et ${nBName} (immunité espionnage & accélération R&D).` }
}[kind] || { icon: '🔌', color: '#38BDF8', prefix: 'Câble Souverain', capTbps: 220, capLabel: '220 Tbps Fibre', desc: `Corridor stratégique reliant ${nAName} et ${nBName}.` };
const id = `custom_${kind}_${fromId}_${toId}_${Date.now().toString(36).slice(-4)}`;
const corridor = {
id,
kind,
custom: true,
owner: fromId,
icon: kindMeta.icon,
name: `${kindMeta.prefix} ${fromId}–${toId}`,
short: `${fromId}–${toId}`,
color: kindMeta.color,
capacityTbps: kindMeta.capTbps,
capacityLabel: kindMeta.capLabel,
nations: [fromId, toId],
lonLatPts,
desc: kindMeta.desc
};
return computeCorridorGeometry(corridor);
}
function getPlayerAlliedCableTargets() {
if (typeof state === 'undefined' || !state || !state.playerId || !state.nations) return [];
const fedMembers = (state.federation && Array.isArray(state.federation.members)) ? state.federation.members : [];
const ids = [];
for (const nid in state.nations) {
if (!nid || nid === state.playerId) continue;
const n = state.nations[nid];
if (!n || (typeof isNationConquered === 'function' && isNationConquered(n))) continue;
if (n.hostileToPlayer || (typeof isAtWarWithPlayer === 'function' && isAtWarWithPlayer(nid))) continue;
const isAlly = Boolean(n.allyWithPlayer || n.defensePactWithPlayer || fedMembers.includes(nid));
if (!isAlly) continue;
const def = getCountryDef(nid);
if (!def || (!def.capLonLat && !def.capXY)) continue;
ids.push(nid);
}
return ids;
}
function orderNationsByNearestPath(startId, targetIds) {
const getLonLat = (cid) => {
const d = getCountryDef(cid);
if (!d) return null;
if (Array.isArray(d.capLonLat)) return d.capLonLat;
if (Array.isArray(d.capXY)) return unprojectXY(d.capXY[0], d.capXY[1]);
return null;
};
const remaining = Array.from(new Set((targetIds || []).filter(id => id && id !== startId && getLonLat(id))));
const ordered = [];
let curId = startId;
let curLL = getLonLat(startId);
while (remaining.length > 0 && curLL) {
let bestIdx = 0;
let bestDist = Infinity;
for (let i = 0; i < remaining.length; i++) {
const candLL = getLonLat(remaining[i]);
if (!candLL) continue;
let dLon = candLL[0] - curLL[0];
while (dLon > 180) dLon -= 360;
while (dLon < -180) dLon += 360;
const dLat = candLL[1] - curLL[1];
const dist = Math.hypot(dLon, dLat);
if (dist < bestDist) {
bestDist = dist;
bestIdx = i;
}
}
const nextId = remaining.splice(bestIdx, 1)[0];
ordered.push(nextId);
curId = nextId;
curLL = getLonLat(curId);
}
return ordered;
}
function buildAlliedNetworkCableCorridor(kind = 'cable') {
if (typeof state === 'undefined' || !state || !state.playerId) return null;
const fromId = state.playerId;
const dStart = getCountryDef(fromId);
if (!dStart || (!dStart.capLonLat && !dStart.capXY)) return null;
const rawAllies = getPlayerAlliedCableTargets();
if (rawAllies.length === 0) return null;
const orderedAllies = orderNationsByNearestPath(fromId, rawAllies);
if (orderedAllies.length === 0) return null;
const chain = [fromId].concat(orderedAllies);
const lonLatPts = [];
for (let i = 0; i < chain.length - 1; i++) {
const aId = chain[i];
const bId = chain[i + 1];
const dA = getCountryDef(aId);
const dB = getCountryDef(bId);
if (!dA || !dB) continue;
const [lonA, latA] = Array.isArray(dA.capLonLat) ? dA.capLonLat : unprojectXY(dA.capXY[0], dA.capXY[1]);
const [rawLonB, latB] = Array.isArray(dB.capLonLat) ? dB.capLonLat : unprojectXY(dB.capXY[0], dB.capXY[1]);
let lonB = rawLonB;
while (lonB - lonA > 180) lonB -= 360;
while (lonB - lonA < -180) lonB += 360;
const dLon = lonB - lonA;
const dLat = latB - latA;
const distDeg = Math.hypot(dLon, dLat);
const bend = Math.min(8.5, Math.max(1.5, distDeg * 0.11)) * ((i % 2 === 0) ? 1 : -1);
const nx = -dLat / Math.max(1, distDeg);
const ny = dLon / Math.max(1, distDeg);
const steps = distDeg > 55 ? 5 : distDeg > 20 ? 4 : 3;
const startS = i === 0 ? 0 : 1;
for (let s = startS; s <= steps; s++) {
const t = s / steps;
const arch = Math.sin(t * Math.PI) * bend;
let lon = lonA + dLon * t + nx * arch;
let lat = Math.max(MAP_LAT_MIN + 2, Math.min(MAP_LAT_MAX - 2, latA + dLat * t + ny * arch * 0.5));
while (lon > 180) lon -= 360;
while (lon < -180) lon += 360;
lonLatPts.push([Math.round(lon * 10) / 10, Math.round(lat * 10) / 10]);
}
}
if (lonLatPts.length < 2) return null;
const allyCount = orderedAllies.length;
const allyNames = orderedAllies.slice(0, 6).map(nid => getNationDisplayName(nid)).join(', ') + (allyCount > 6 ? ` (+${allyCount - 6})` : '');
const pName = getNationDisplayName(fromId);
const kindMeta = {
cable: {
icon: '🌐',
color: '#38BDF8',
prefix: 'Dorsale Fibre Alliée',
capTbps: 220 + Math.max(0, allyCount - 1) * 90,
capLabel: `${220 + Math.max(0, allyCount - 1) * 90} Tbps Fibre`,
desc: `Câble sous-marin continu reliant ${pName} à tous ses alliés (${allyNames}) pour un cloud souverain, des marchés synchronisés et des télécoms sécurisées.`
},
grid: {
icon: '⚡',
color: '#34D399',
prefix: 'Super-Réseau HVDC Allié',
capTbps: 0,
capLabel: `${10 + Math.max(0, allyCount - 1) * 4} GW HVDC`,
desc: `Interconnexion électrique haute tension continue reliant ${pName} et tous ses alliés (${allyNames}).`
},
pipeline: {
icon: '🛢️',
color: '#F59E0B',
prefix: 'Corridor Énergie Allié',
capTbps: 0,
capLabel: `${45 + Math.max(0, allyCount - 1) * 18} Mds m³/an`,
desc: `Réseau énergétique souverain traversant ${pName} et l’ensemble de ses alliés (${allyNames}).`
},
quantum: {
icon: '🌌',
color: '#C084FC',
prefix: 'Dorsale Quantique Alliée',
capTbps: 340 + Math.max(0, allyCount - 1) * 140,
capLabel: `${340 + Math.max(0, allyCount - 1) * 140} Tbps QKD`,
desc: `Artère optique chiffrée quantique unissant ${pName} et tous ses alliés (${allyNames}) contre tout espionnage.`
}
}[kind] || {
icon: '🌐',
color: '#38BDF8',
prefix: 'Dorsale Alliée',
capTbps: 220 + Math.max(0, allyCount - 1) * 90,
capLabel: `${220 + Math.max(0, allyCount - 1) * 90} Tbps`,
desc: `Corridor stratégique reliant ${pName} à tous ses alliés (${allyNames}).`
};
const id = `custom_allies_${kind}_${fromId}`;
const corridor = {
id,
kind,
custom: true,
allAllies: true,
owner: fromId,
icon: kindMeta.icon,
name: `${kindMeta.prefix} (${allyCount} allié${allyCount > 1 ? 's' : ''})`,
short: `${fromId}–ALLIÉS(${allyCount})`,
color: kindMeta.color,
capacityTbps: kindMeta.capTbps,
capacityLabel: kindMeta.capLabel,
nations: chain,
lonLatPts,
desc: kindMeta.desc
};
return computeCorridorGeometry(corridor);
}

const HAS_PATH2D = typeof Path2D !== 'undefined';
const ISO_CAP_META_30 = {
US: { isoNum: '840', capLonLat: [-77.04, 38.91] },
CA: { isoNum: '124', capLonLat: [-75.70, 45.42] },
MX: { isoNum: '484', capLonLat: [-99.13, 19.43] },
BR: { isoNum: '076', capLonLat: [-47.88, -15.79] },
AR: { isoNum: '032', capLonLat: [-58.38, -34.60] },
RU: { isoNum: '643', capLonLat: [37.62, 55.75] },
CN: { isoNum: '156', capLonLat: [116.40, 39.90] },
IN: { isoNum: '356', capLonLat: [77.21, 28.61] },
JP: { isoNum: '392', capLonLat: [139.69, 35.69] },
KR: { isoNum: '410', capLonLat: [126.98, 37.57] },
PK: { isoNum: '586', capLonLat: [73.05, 33.68] },
TR: { isoNum: '792', capLonLat: [32.86, 39.93] },
IL: { isoNum: '376', capLonLat: [35.21, 31.77] },
IR: { isoNum: '364', capLonLat: [51.39, 35.69] },
EG: { isoNum: '818', capLonLat: [31.24, 30.04] },
MA: { isoNum: '504', capLonLat: [-6.84, 34.02] },
DZ: { isoNum: '012', capLonLat: [3.06, 36.75] },
ZA: { isoNum: '710', capLonLat: [28.19, -25.75] },
AU: { isoNum: '036', capLonLat: [149.13, -35.28] },
UK: { isoNum: '826', capLonLat: [-0.13, 51.51] },
FR: { isoNum: '250', capLonLat: [2.35, 48.86] },
ES: { isoNum: '724', capLonLat: [-3.70, 40.42] },
PT: { isoNum: '620', capLonLat: [-9.14, 38.72] },
BE: { isoNum: '056', capLonLat: [4.35, 50.85] },
NL: { isoNum: '528', capLonLat: [4.90, 52.37] },
DE: { isoNum: '276', capLonLat: [13.40, 52.52] },
CH: { isoNum: '756', capLonLat: [7.45, 46.95] },
IT: { isoNum: '380', capLonLat: [12.50, 41.90] },
AT: { isoNum: '040', capLonLat: [16.37, 48.21] },
PL: { isoNum: '616', capLonLat: [21.01, 52.23] }
};
const EXTRA_50_NATIONS_SPECS = [
['IE','Irlande','irlandaise','Dublin','Áras an Uachtaráin','EU','moyenne','Puissance moyenne',1.15,'Tech / Finance / Pharma','centre','372',[-6.26,53.35],false,['UK'],['FR','ES','IS','US'],[66,76,72,68,38],'Roi d’Irlande','#30D158',{key:'ie_tech',icon:'💻',name:'Hub Numérique Atlantique',desc:'+1 % PIB/mois en temps de paix grâce aux sièges technologiques.'},'v3|#169B62|#FFFFFF|#FF883E'],
['DK','Danemark','danoise','Copenhague','Palais de Christiansborg','EU','moyenne','Puissance moyenne',1.10,'Maritime / Éolien / Pharma','centre','208',[12.57,55.68],false,['DE'],['SE','NO','UK','NL','PL'],[72,74,76,72,48],'Roi de Danemark','#FF453A',{key:'dk_wind',icon:'🌬️',name:'Détroits & Éolien',desc:'+1 % Budget/mois et efficacité commerciale baltique accrue.'},'nordic|#C60C30|#FFFFFF'],
['CZ','Tchéquie','tchèque','Prague','Château de Prague','EU','moyenne','Puissance moyenne',1.12,'Industrie / Armement / Auto','droite','203',[14.43,50.08],true,['DE','PL','AT','SK'],[],[62,68,64,62,52],'Roi de Bohême','#0A84FF',{key:'cz_arsenal',icon:'🏭',name:'Arsenal de Bohême',desc:'+1 % Armée tous les 2 mois grâce à l’industrie mécanique.'},'czech|#FFFFFF|#D7141A|#11457E'],
['HU','Hongrie','hongroise','Budapest','Parlement de Budapest','EU','moyenne','Puissance moyenne',1.15,'Industrie / Corridor Danubien','souverainiste','348',[19.04,47.50],true,['AT','SK','UA','RO','RS','HR'],[],[56,60,56,56,50],'Roi de Hongrie','#30D158',{key:'hu_danube',icon:'🌉',name:'Carrefour Danubien',desc:'+1 % Budget tous les 2 mois en contrôlant le transit central.'},'h3|#CD2A3E|#FFFFFF|#436F4D'],
['BG','Bulgarie','bulgare','Sofia','Palais de Sofia','EU','moyenne','Puissance moyenne',1.18,'Mer Noire / Énergie / Agri','centre','100',[23.32,42.70],false,['RO','GR','TR','RS'],['UA','RU'],[52,54,52,54,48],'Tsar de Bulgarie','#30D158',{key:'bg_balkan',icon:'⚓',name:'Porte de la Mer Noire',desc:'+10 % ravitaillement en Europe du Sud-Est et Bosphore.'},'h3|#FFFFFF|#00966E|#D62612'],
['RS','Serbie','serbe','Belgrade','Palais de Serbie','EU','moyenne','Puissance moyenne',1.15,'Défense / Mines / Balkans','souverainiste','688',[20.46,44.81],true,['HU','RO','BG','HR'],[],[54,54,50,52,58],'Roi de Serbie','#FF453A',{key:'rs_balkan',icon:'🛡️',name:'Forteresse des Balkans',desc:'+15 % puissance défensive sur le territoire national.'},'h3|#C6363C|#0C4076|#FFFFFF'],
['HR','Croatie','croate','Zagreb','Palais de Pantovčak','EU','moyenne','Puissance moyenne',1.18,'Adriatique / Tourisme / Naval','centre','191',[15.98,45.81],false,['HU','RS'],['IT','GR'],[60,60,58,58,48],'Roi de Croatie','#64D2FF',{key:'hr_adriatic',icon:'⛵',name:'Côte Adriatique',desc:'+1 % PIB tous les 2 mois grâce au commerce adriatique.'},'h3|#FF0000|#FFFFFF|#171796|#FF0000'],
['SK','Slovaquie','slovaque','Bratislava','Palais Grassalkovich','EU','moyenne','Puissance moyenne',1.18,'Automobile / Industrie','droite','703',[17.11,48.15],true,['PL','CZ','AT','HU','UA'],[],[58,62,58,56,44],'Grand-Duc de Slovaquie','#0A84FF',{key:'sk_auto',icon:'🚗',name:'Usine d’Europe Centrale',desc:'+1 % PIB tous les 2 mois en temps de paix.'},'h3|#FFFFFF|#0B4EA2|#EE1C25'],
['BY','Biélorussie','biélorusse','Minsk','Palais de l’Indépendance','EU','moyenne','Puissance moyenne',1.15,'Potasse / Défense / Corridor','souverainiste','112',[27.56,53.90],true,['RU','UA','PL','LT','LV'],[],[48,50,48,50,58],'Grand-Duc de Lituanie-Ruthénie','#FF453A',{key:'by_corridor',icon:'🚂',name:'Corridor Est-Ouest',desc:'+12 % défense terrestre sur les plaines orientales.'},'h2|#D22730|#009739|0.66'],
['LT','Lituanie','lituanienne','Vilnius','Palais Présidentiel','EU','moyenne','Puissance moyenne',1.18,'Fintech / Baltique / Cyber','droite','440',[25.28,54.69],false,['PL','BY','LV','RU'],['SE','DK','FI'],[62,64,60,60,50],'Grand-Duc de Lituanie','#FFD60A',{key:'lt_cyber',icon:'🔐',name:'Bouclier Baltique',desc:'+15 % résistance aux opérations d’espionnage étrangères.'},'h3|#FDB913|#006A44|#C1272D'],
['LV','Lettonie','lettone','Riga','Château de Riga','EU','moyenne','Puissance moyenne',1.20,'Ports Baltes / Numérique','droite','428',[24.11,56.95],false,['LT','BY','RU'],['SE','FI','DK'],[60,60,58,58,46],'Duc de Courlande et Livonie','#FF6961',{key:'lv_ports',icon:'🚢',name:'Ports de la Baltique',desc:'+1 % Budget tous les 2 mois via le fret maritime.'},'h3|#9E3039|#FFFFFF|#9E3039'],
['IS','Islande','islandaise','Reykjavik','Bessastaðir','EU','moyenne','Puissance moyenne',1.25,'Géothermie / Pêche / Arctique','gauche','352',[-21.94,64.15],false,[],['UK','NO','IE','CA','US'],[76,68,74,68,30],'Souverain d’Islande','#5AC8FA',{key:'is_geo',icon:'🌋',name:'Énergie Géothermique',desc:'Immunité totale aux pénuries d’énergie (⚡) et +1 % Pouvoir d’achat/2 mois.'},'nordic|#02529C|#FFFFFF|#DC1E35'],
['CU','Cuba','cubaine','La Havane','Palais de la Révolution','NA','moyenne','Puissance moyenne',1.18,'Médecine / Caraïbes / Défense','communiste','192',[-82.36,23.11],false,[],['US','MX','DO','VE','CO'],[50,44,44,46,56],'Souverain des Antilles','#FF453A',{key:'cu_med',icon:'🩺',name:'Diplomatie Médicale',desc:'+1 % Rayonnement Culturel tous les 2 mois.'},'trileft|#002A8F|#FFFFFF|#CF142B|#FFFFFF'],
['GT','Guatemala','guatémaltèque','Guatemala','Palais National','NA','moyenne','Puissance moyenne',1.22,'Café / Corridor Mésoaméricain','droite','320',[-90.51,14.63],false,['MX'],['CO','CU','CR','US'],[50,48,46,48,44],'Souverain Maya-Mésoaméricain','#64D2FF',{key:'gt_agro',icon:'🌿',name:'Terres Fertiles',desc:'+1 % Pouvoir d’achat tous les 2 mois.'},'v3|#4997D0|#FFFFFF|#4997D0'],
['PA','Panama','panaméenne','Panama','Palais de las Garzas','NA','moyenne','Puissance moyenne',1.18,'Canal de Panama / Finance','centre','591',[-79.52,8.98],false,['CR','CO'],['MX','US','CU','EC'],[62,68,62,72,38],'Seigneur de l’Isthme','#64D2FF',{key:'pa_canal',icon:'⚓',name:'Péages du Canal de Panama',desc:'Revenus doublés sur le Canal de Panama et +1 % Budget/mois.'},'panama|#FFFFFF|#005293|#D21034'],
['CR','Costa Rica','costaricienne','San José','Casa Presidencial','NA','moyenne','Puissance moyenne',1.24,'Écotourisme / Tech / Paix','centre','188',[-84.08,9.93],false,['PA'],['MX','GT','CO'],[74,62,64,62,28],'Gardien du Pacifique','#30D158',{key:'cr_peace',icon:'🕊️',name:'Diplomatie Pacifique',desc:'+1 % Popularité et +1 % Rayonnement tous les 2 mois en paix.'},'h5|#002B7F|#FFFFFF|#CE1126|#FFFFFF|#002B7F'],
['DO','Rép. Dominicaine','dominicaine','Saint-Domingue','Palais National','NA','moyenne','Puissance moyenne',1.20,'Tourisme / Caraïbes / Mines','centre','214',[-69.93,18.48],false,[],['CU','US','VE','CO'],[58,58,54,56,42],'Souverain d’Hispaniola','#0A84FF',{key:'do_carib',icon:'🏝️',name:'Carrefour des Caraïbes',desc:'+1 % PIB tous les 2 mois grâce aux flux maritimes.'},'cross4|#002D62|#CE1126|#FFFFFF'],
['PE','Pérou','péruvienne','Lima','Palais du Gouvernement','SA','regionale','Puissance régionale',1.10,'Cuivre / Or / Pacifique','centre','604',[-77.04,-12.05],false,['EC','CO','BR','BO','CL'],['MX','US'],[52,58,52,58,56],'Sapa Inca Souverain','#FF453A',{key:'pe_andes',icon:'⛏️',name:'Trésors des Andes',desc:'+1 % Budget et +1 % PIB tous les 2 mois via l’exportation minière.'},'v3|#D91023|#FFFFFF|#D91023'],
['EC','Équateur','équatorienne','Quito','Palais de Carondelet','SA','moyenne','Puissance moyenne',1.18,'Pétrole / Pacifique / Galápagos','droite','218',[-78.47,-0.18],false,['CO','PE'],['PA','CL'],[52,52,50,52,46],'Roi de Quito','#FFD60A',{key:'ec_eq',icon:'🛢️',name:'Or Noir Équatorial',desc:'+1 % Budget tous les 2 mois.'},'h3|#FFD100|#034EA2|#ED1C24'],
['BO','Bolivie','bolivienne','Sucre','Casa Grande del Pueblo','SA','moyenne','Puissance moyenne',1.18,'Lithium / Gaz / Altiplano','gauche','068',[-68.15,-16.50],true,['BR','PE','CL','AR','PY'],[],[52,50,48,52,46],'Souverain de l’Altiplano','#30D158',{key:'bo_lithium',icon:'🔋',name:'Triangle du Lithium',desc:'-15 % sur le coût des technologies R&D.'},'h3|#D52B1E|#F9E300|#007934'],
['PY','Paraguay','paraguayenne','Asuncion','Palais de López','SA','moyenne','Puissance moyenne',1.20,'Hydroélectricité / Soja','droite','600',[-57.58,-25.26],true,['BR','AR','BO'],[],[56,54,52,56,42],'Souverain du Paraná','#FF453A',{key:'py_hydro',icon:'⚡',name:'Barrage d’Itaipu',desc:'Immunité aux pénuries d’énergie (⚡) et +1 % Budget/2 mois.'},'h3|#D52B1E|#FFFFFF|#0038A8'],
['UY','Uruguay','uruguayenne','Montevideo','Tour Exécutive','SA','moyenne','Puissance moyenne',1.20,'Finance / Élevage / Stabilité','centre','858',[-56.16,-34.90],false,['BR','AR'],['ZA','ES'],[72,64,66,64,40],'Souverain de la Bande Orientale','#64D2FF',{key:'uy_stab',icon:'🏛️',name:'Suisse d’Amérique du Sud',desc:'+1 % Popularité et +1 % PIB tous les 2 mois.'},'canton|#FFFFFF|#0038A8|#FCD116'],
['GY','Guyana','guyanienne','Georgetown','State House','SA','moyenne','Puissance moyenne',1.22,'Pétrole Offshore / Forêts','centre','328',[-58.16,6.80],false,['VE','BR'],['DO','US','UK'],[56,64,54,66,36],'Souverain de Guyane','#30D158',{key:'gy_boom',icon:'🛢️',name:'Boom Pétrolier Offshore',desc:'+2 % PIB et +1 % Budget tous les 2 mois.'},'trileft|#009E49|#FCD116|#CE1126|#111111'],
['TN','Tunisie','tunisienne','Tunis','Palais de Carthage','AF','moyenne','Puissance moyenne',1.16,'Méditerranée / Industrie / Tourisme','souverainiste','788',[10.18,36.80],false,['DZ','LY'],['IT','FR','GR'],[52,52,50,48,50],'Bey de Tunis','#FF453A',{key:'tn_carthage',icon:'⚓',name:'Carrefour de Carthage',desc:'+1 % PIB tous les 2 mois via le détroit de Sicile.'},'disk|#E70013|#FFFFFF|#E70013'],
['LY','Libye','libyenne','Tripoli','Palais de Tripoli','AF','moyenne','Puissance moyenne',1.16,'Hydrocarbures / Méditerranée','souverainiste','434',[13.19,32.89],false,['TN','DZ','EG','SD'],['IT','GR','TR'],[42,54,44,58,52],'Roi de Libye','#30D158',{key:'ly_oil',icon:'🛢️',name:'Réserves Sahariennes',desc:'Immunité aux pénuries d’énergie (⚡) et +1 % Budget/2 mois.'},'h3|#E70013|#111111|#239E46|#FFFFFF'],
['SD','Soudan','soudanaise','Khartoum','Palais Républicain','AF','moyenne','Puissance moyenne',1.18,'Mer Rouge / Or / Nil','souverainiste','729',[32.56,15.50],false,['EG','LY','ET','CD'],['SA','YE'],[40,42,40,42,56],'Souverain de Nubie','#FF453A',{key:'sd_nile',icon:'🏜️',name:'Confluence du Nil',desc:'+12 % endurance défensive dans les territoires arides.'},'trileft|#D21034|#FFFFFF|#111111|#007229'],
['SN','Sénégal','sénégalaise','Dakar','Palais de la République','AF','moyenne','Puissance moyenne',1.18,'Atlantique / Gaz / Diplomatie','gauche','686',[-17.44,14.69],false,[],['MA','CI','GH','BR','PT'],[62,54,52,54,48],'Souverain du Sénégal','#30D158',{key:'sn_dakar',icon:'🌍',name:'Porte Atlantique Africaine',desc:'+1 % Rayonnement Culturel et +1 % PIB tous les 2 mois.'},'v3|#00853F|#FDEF42|#E31B23|#00853F'],
['CI','Côte d’Ivoire','ivoirienne','Yamoussoukro','Palais Présidentiel','AF','moyenne','Puissance moyenne',1.16,'Cacao / Industrie / Port d’Abidjan','droite','384',[-5.28,6.83],false,['GH'],['SN','NG','FR','BR'],[58,58,54,56,48],'Roi d’Éburnie','#FF9F0A',{key:'ci_abidjan',icon:'🚢',name:'Poumon d’Afrique de l’Ouest',desc:'+1 % PIB et +1 % Budget tous les 2 mois.'},'v3|#F77F00|#FFFFFF|#009E60'],
['GH','Ghana','ghanéenne','Accra','Jubilee House','AF','moyenne','Puissance moyenne',1.18,'Or / Cacao / Pétrole','centre','288',[-0.19,5.60],false,['CI'],['NG','SN','UK'],[60,54,52,52,46],'Asantehene Souverain','#FFD60A',{key:'gh_gold',icon:'🪙',name:'Côte de l’Or',desc:'+1 % Budget tous les 2 mois grâce aux réserves aurifères.'},'h3|#CE1126|#FCD116|#006B3F|#111111'],
['CM','Cameroun','camerounaise','Yaoundé','Palais de l’Unité','AF','moyenne','Puissance moyenne',1.18,'Golfe de Guinée / Bois / Pétrole','souverainiste','120',[11.52,3.85],false,['NG','CD'],['AO','GH'],[50,52,48,52,52],'Souverain du Cameroun','#30D158',{key:'cm_gulf',icon:'🌴',name:'Charnière d’Afrique Centrale',desc:'+1 % Budget tous les 2 mois.'},'v3|#007A5E|#CE1126|#FCD116|#FCD116'],
['AO','Angola','angolaise','Luanda','Palais Présidentiel','AF','regionale','Puissance régionale',1.12,'Pétrole / Diamants / Atlantique','gauche','024',[13.23,-8.84],false,['CD'],['ZA','CM','BR','PT'],[50,56,48,58,58],'Roi du Ndongo et Kongo','#FF453A',{key:'ao_oil',icon:'🛢️',name:'Puissance Pétrolière Australe',desc:'Immunité aux pénuries d’énergie (⚡) et +1 % Armée/2 mois.'},'h2|#CC092F|#111111|0.5|#FFCB00'],
['TZ','Tanzanie','tanzanienne','Dodoma','State House','AF','moyenne','Puissance moyenne',1.16,'Océan Indien / Gaz / Mines','centre','834',[35.74,-6.16],false,['KE','UG','CD','MZ'],['MG','IN','OM'],[60,54,52,54,48],'Souverain de Tanzanie','#30D158',{key:'tz_ind',icon:'🌊',name:'Corridor de l’Océan Indien',desc:'+1 % PIB tous les 2 mois via les ports de Dar es Salam.'},'diag|#1EB53A|#00A3DD|#111111|#FCD116'],
['UG','Ouganda','ougandaise','Kampala','State House Entebbe','AF','moyenne','Puissance moyenne',1.18,'Grands Lacs / Pétrole / Agri','souverainiste','800',[32.58,0.35],true,['KE','TZ','CD','SD'],[],[52,50,48,50,52],'Kabaka des Grands Lacs','#FFD60A',{key:'ug_lakes',icon:'🦁',name:'Bastion des Grands Lacs',desc:'+10 % efficacité terrestre en Afrique orientale.'},'h6|#111111|#FCDC04|#D90000'],
['MZ','Mozambique','mozambicaine','Maputo','Palais de Ponta Vermelha','AF','moyenne','Puissance moyenne',1.20,'GNL / Canal du Mozambique','gauche','508',[32.57,-25.97],false,['TZ','ZA'],['MG','IN'],[50,50,46,52,46],'Souverain du Mozambique','#30D158',{key:'mz_gnl',icon:'🔥',name:'Terminaux GNL Austraux',desc:'+1 % Budget tous les 2 mois.'},'trileft|#007168|#111111|#FCE100|#D21034'],
['MG','Madagascar','malgache','Antananarivo','Palais d’Iavoloha','AF','moyenne','Puissance moyenne',1.22,'Vanille / Nickel / Océan Indien','centre','450',[47.51,-18.88],false,[],['MZ','ZA','TZ','IN'],[52,46,46,48,42],'Roi d’Imerina et Madagascar','#FF453A',{key:'mg_island',icon:'🏝️',name:'Forteresse Insulaire',desc:'+15 % défense face aux débarquements amphibies.'},'v1h2|#FFFFFF|#FC3D32|#007E3A'],
['SY','Syrie','syrienne','Damas','Palais du Peuple','ME','moyenne','Puissance moyenne',1.18,'Levant / Corridor Oriental','souverainiste','760',[36.29,33.51],false,['TR','IQ','JO','IL'],['EG','GR'],[40,40,38,40,56],'Souverain du Levant','#FF453A',{key:'sy_levant',icon:'🏜️',name:'Carrefour du Levant',desc:'+12 % endurance défensive sur le sol national.'},'h3|#CE1126|#FFFFFF|#111111|#007A3D'],
['JO','Jordanie','jordanienne','Amman','Palais de Raghadan','ME','moyenne','Puissance moyenne',1.16,'Diplomatie / Défense / Phosphate','droite','400',[35.93,31.95],false,['SY','IQ','SA','IL'],['EG'],[60,52,52,52,54],'Roi Hachémite de Jordanie','#30D158',{key:'jo_diplo',icon:'🤝',name:'Médiateur du Levant',desc:'+1 % Rayonnement Culturel et relations facilitées au Moyen-Orient.'},'trileft|#111111|#FFFFFF|#007A3D|#CE1126'],
['OM','Oman','omanaise','Mascate','Palais d’Al Alam','ME','moyenne','Puissance moyenne',1.14,'Détroit d’Ormuz / Maritime / Gaz','droite','512',[58.41,23.59],false,['AE','SA','YE'],['IR','PK','IN','TZ'],[66,64,62,68,52],'Sultan d’Oman','#FF453A',{key:'om_ormuz',icon:'⚓',name:'Gardien d’Ormuz',desc:'Immunité énergétique (⚡) et +1 % Budget/mois.'},'v1h3|#DB161B|#FFFFFF|#008000'],
['YE','Yémen','yéménite','Sanaa','Palais Républicain','ME','moyenne','Puissance moyenne',1.20,'Bab el-Mandeb / Mer Rouge','souverainiste','887',[44.21,15.37],false,['SA','OM'],['EG','ET','SD'],[40,38,38,40,54],'Imam Souverain du Yémen','#FF453A',{key:'ye_strait',icon:'⚓',name:'Verrou de Bab el-Mandeb',desc:'+15 % défense asymétrique et contrôle de la mer Rouge.'},'h3|#CE1126|#FFFFFF|#111111'],
['KW','Koweït','koweïtienne','Koweït','Palais de Seif','ME','moyenne','Puissance moyenne',1.14,'Fonds Souverain / Pétrole','droite','414',[47.98,29.38],false,['IQ','SA'],['IR','AE'],[66,74,70,80,46],'Émir du Koweït','#30D158',{key:'kw_fund',icon:'💰',name:'Fonds Souverain du Golfe',desc:'+2 % Budget tous les 2 mois et immunité énergétique (⚡).'},'trileft|#007A3D|#FFFFFF|#CE1126|#111111'],
['TH','Thaïlande','thaïlandaise','Bangkok','Grand Palais','AS','regionale','Puissance régionale',1.08,'Industrie / Tourisme / ASEAN','droite','764',[100.50,13.76],false,['MM','MY'],['VN','ID','IN'],[60,64,60,62,58],'Roi de Siam et Thaïlande','#0A84FF',{key:'th_asean',icon:'🏯',name:'Carrefour de l’ASEAN',desc:'+1 % PIB et +1 % Popularité tous les 2 mois.'},'h5|#A51931|#F4F5F8|#2D2A4A|#F4F5F8|#A51931'],
['MY','Malaisie','malaisienne','Kuala Lumpur','Istana Negara','AS','regionale','Puissance régionale',1.08,'Semi-conducteurs / Malacca / Gaz','centre','458',[101.69,3.14],false,['TH','ID'],['VN','PH','CN','AU'],[64,66,64,64,54],'Sultan Suprême de Malaisie','#FFD60A',{key:'my_malacca',icon:'🚢',name:'Maître de Malacca',desc:'Revenus renforcés sur Malacca et -10 % sur les coûts R&D.'},'canton|#CC0001|#FFFFFF|#010066|#FFCC00'],
['PH','Philippines','philippine','Manille','Palais de Malacañang','AS','regionale','Puissance régionale',1.12,'Archipel Pacifique / Services','droite','608',[120.98,14.60],false,[],['CN','JP','KR','VN','ID','MY','AU'],[58,58,54,56,54],'Souverain de l’Archipel','#0A84FF',{key:'ph_arch',icon:'🏝️',name:'Sentinelle du Pacifique',desc:'+15 % puissance lors des opérations amphibies.'},'trileft|#0038A8|#CE1126|#FFFFFF|#FCD116'],
['BD','Bangladesh','bangladaise','Dacca','Bangabhaban','AS','regionale','Puissance régionale',1.14,'Textile / Démographie / Bengale','centre','050',[90.41,23.81],false,['IN','MM'],['TH','ID'],[54,58,50,54,52],'Souverain du Bengale','#30D158',{key:'bd_textile',icon:'🏭',name:'Atelier du Bengale',desc:'+1 % PIB tous les 2 mois grâce à l’export manufacturier.'},'disk|#006A4E|#F42A41'],
['MM','Birmanie','birmane','Naypyidaw','Palais Présidentiel','AS','moyenne','Puissance moyenne',1.16,'Terres Rares / Golfe du Bengale','souverainiste','104',[96.13,19.76],false,['CN','IN','BD','TH'],['ID'],[42,46,42,46,58],'Roi de Birmanie','#FFD60A',{key:'mm_jade',icon:'💎',name:'Terres Rares de l’Irrawaddy',desc:'-12 % sur le coût des Grands Projets.'},'h3|#FECB00|#34B233|#EA2839|#FFFFFF'],
['UZ','Ouzbékistan','ouzbèke','Tachkent','Palais d’Oqsaroy','AS','moyenne','Puissance moyenne',1.14,'Or / Coton / Route de la Soie','souverainiste','860',[69.24,41.30],true,['KZ','AF'],[],[58,56,52,56,56],'Émir de Samarcande','#5AC8FA',{key:'uz_silk',icon:'🐫',name:'Cœur de la Route de la Soie',desc:'+1 % PIB et +1 % Budget tous les 2 mois.'},'h3|#1EB53A|#FFFFFF|#0099B5'],
['MN','Mongolie','mongole','Oulan-Bator','Palais d’État','AS','moyenne','Puissance moyenne',1.20,'Cuivre / Charbon / Steppes','centre','496',[106.92,47.92],true,['RU','CN'],[],[58,52,50,52,46],'Grand Khan de Mongolie','#FF453A',{key:'mn_steppe',icon:'🐎',name:'Cavaliers des Steppes',desc:'+15 % ravitaillement et défense sur fronts terrestres.'},'v3|#DA2032|#0066B3|#DA2032|#FFD900'],
['AF','Afghanistan','afghane','Kaboul','Palais d’Arg','AS','moyenne','Puissance moyenne',1.20,'Montagnes / Lithium / Asie Centrale','souverainiste','004',[69.17,34.53],true,['PK','IR','UZ','CN'],[],[42,38,38,40,56],'Émir de Kaboul','#FF9F0A',{key:'af_hindu',icon:'⛰️',name:'Bastion de l’Hindou Kouch',desc:'+25 % puissance défensive contre toute invasion étrangère.'},'v3|#111111|#D32011|#007A36'],
['KP','Corée du Nord','nord-coréenne','Pyongyang','Palais de Mansudae','AS','moyenne','Puissance moyenne',1.10,'Nucléaire / Artillerie / Forteresse','communiste','408',[125.76,39.04],false,['CN','RU','KR'],['JP'],[48,38,36,44,78],'Dirigeant Suprême de Corée','#FF453A',{key:'kp_fort',icon:'🚀',name:'Forteresse Balistique',desc:'+20 % puissance défensive et entretien militaire réduit.'},'dprk|#024FA2|#FFFFFF|#ED1C27'],
['PG','Papouasie-N.-Guinée','papouasienne','Port Moresby','Maison du Gouvernement','OC','moyenne','Puissance moyenne',1.22,'GNL / Or / Pacifique Sud','centre','598',[147.18,-9.44],false,['ID'],['AU','NZ','PH'],[52,50,48,52,42],'Souverain de Mélanésie','#FFD60A',{key:'pg_pac',icon:'🌺',name:'Richesses Mélanésiennes',desc:'+1 % Budget tous les 2 mois et +12 % défense insulaire.'},'diag2|#CE1126|#111111|#FCD116']
];
const EXTRA_100_NATIONS_SPECS = [
['EE','Estonie','estonienne','Tallinn','Château de Toompea','EU','moyenne','Puissance moyenne',1.18,'E-Gouvernance / Cyber / Baltique','centre','233',[24.75,59.44],false,['LV','RU'],['FI','SE'],[68,68,64,66,48],'Souverain d’Estonie','#0A84FF',{key:'ee_cyber',icon:'💻',name:'République Numérique',desc:'-12 % coût R&D et +1 % PIB tous les 2 mois.'},'h3|#0072CE|#111111|#FFFFFF'],
['SI','Slovénie','slovène','Ljubljana','Palais Présidentiel','EU','moyenne','Puissance moyenne',1.18,'Industrie / Alpes / Adriatique','centre','705',[14.51,46.05],false,['IT','AT','HU','HR'],[],[68,66,64,64,44],'Duc de Carniole','#0A84FF',{key:'si_alps',icon:'⛰️',name:'Carrefour Alpin',desc:'+1 % PIB tous les 2 mois et +10 % défense alpine.'},'h3|#FFFFFF|#005DA4|#ED1C24'],
['BA','Bosnie-Herzégovine','bosnienne','Sarajevo','Palais de la Présidence','EU','moyenne','Puissance moyenne',1.20,'Hydroélectricité / Balkans','souverainiste','070',[18.41,43.86],false,['HR','RS','ME'],[],[50,48,46,48,46],'Roi de Bosnie','#FFD60A',{key:'ba_dynaric',icon:'🏔️',name:'Massif Dinarique',desc:'+15 % puissance défensive en relief montagneux.'},'diag2|#002395|#FECB00|#FFFFFF'],
['AL','Albanie','albanaise','Tirana','Palais des Brigades','EU','moyenne','Puissance moyenne',1.20,'Adriatique / Énergie / Tourisme','centre','008',[19.82,41.33],false,['ME','XK','MK','GR'],['IT'],[54,50,48,50,46],'Roi d’Illyrie','#FF453A',{key:'al_eagle',icon:'🦅',name:'Forteresse des Aigles',desc:'+15 % défense nationale sur le territoire.'},'disk|#E41E20|#111111'],
['MK','Macédoine du Nord','macédonienne','Skopje','Villa Vodno','EU','moyenne','Puissance moyenne',1.22,'Corridor Vardar / Balkans','centre','807',[21.43,41.99],true,['RS','XK','BG','GR','AL'],[],[52,48,46,48,42],'Roi de Macédoine','#FFD60A',{key:'mk_sun',icon:'☀️',name:'Soleil de Macédoine',desc:'+1 % Popularité tous les 2 mois.'},'disk|#D20000|#FFE600'],
['ME','Monténégro','monténégrine','Podgorica','Palais Bleu de Cetinje','EU','moyenne','Puissance moyenne',1.24,'Adriatique / Ports / Montagnes','centre','499',[19.26,42.44],false,['HR','BA','RS','XK','AL'],['IT'],[56,52,50,52,40],'Roi du Monténégro','#FF453A',{key:'me_coast',icon:'⚓',name:'Bouches de Kotor',desc:'+15 % défense côtière et +1 % Budget/2 mois.'},'disk|#C40308|#D4AF37'],
['MD','Moldavie','moldave','Chișinău','Palais de la République','EU','moyenne','Puissance moyenne',1.22,'Agriculture / Viticulture / Dniestr','centre','498',[28.86,47.01],true,['RO','UA'],[],[50,46,46,46,40],'Voïvode de Moldavie','#FFD60A',{key:'md_wine',icon:'🍇',name:'Terres du Dniestr',desc:'+1 % Pouvoir d’achat tous les 2 mois.'},'v3|#0046AE|#FFD200|#CC092F'],
['LU','Luxembourg','luxembourgeoise','Luxembourg','Palais Grand-Ducal','EU','moyenne','Puissance moyenne',1.20,'Finance Mondiale / Spatial','centre','442',[6.13,49.61],true,['BE','DE','FR'],[],[76,86,82,84,32],'Grand-Duc de Luxembourg','#5AC8FA',{key:'lu_fin',icon:'🏦',name:'Place Financière Souveraine',desc:'+1,5 % Budget/mois et -10 % coût Grands Projets.'},'h3|#EF3340|#FFFFFF|#00A3E0'],
['MT','Malte','maltaise','La Valette','Palais du Grand Maître','EU','moyenne','Puissance moyenne',1.24,'Méditerranée / Maritime / Finance','centre','470',[14.51,35.90],false,[],['IT','TN','LY','GR'],[66,68,64,66,34],'Grand Maître de Malte','#FF453A',{key:'mt_med',icon:'⚓',name:'Citadelle de Méditerranée',desc:'+15 % défense amphibie et +1 % Budget/2 mois.'},'h2|#FFFFFF|#CF142B|0.5'],
['CY','Chypre','chypriote','Nicosie','Palais Présidentiel','EU','moyenne','Puissance moyenne',1.20,'Gaz Méditerranéen / Maritime','centre','196',[33.38,35.19],false,[],['GR','TR','LB','IL','EG'],[62,64,62,62,42],'Roi de Chypre','#FF9F0A',{key:'cy_gas',icon:'🔥',name:'Gisements du Levant',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'disk|#FFFFFF|#D57800|#4E5B31'],
['XK','Kosovo','kosovare','Pristina','Palais de Pristina','EU','moyenne','Puissance moyenne',1.24,'Mines / Balkans / Diaspora','centre','926',[21.17,42.66],true,['RS','ME','AL','MK'],[],[54,48,46,48,44],'Souverain de Dardanie','#0A84FF',{key:'xk_res',icon:'🛡️',name:'Résilience Dardanienne',desc:'+15 % défense sur sol national.'},'disk|#244AA5|#D0A650'],
['AD','Andorre','andorrane','Andorre-la-Vieille','Casa de la Vall','EU','petite','Micro-État',1.28,'Finance / Tourisme Pyrénéen','centre','020',[1.52,42.51],true,['FR','ES'],[],[74,72,74,74,24],'Co-Prince d’Andorre','#FFD60A',{key:'ad_pyr',icon:'🏔️',name:'Sanctuaire Pyrénéen',desc:'+1 % Budget/mois et +20 % défense montagnarde.'},'v3|#10069F|#FEDD00|#D50032'],
['MC','Monaco','monégasque','Monaco','Palais Princier','EU','petite','Micro-État',1.28,'Finance / Luxe / Méditerranée','droite','492',[7.42,43.73],false,['FR'],['IT'],[78,88,84,88,24],'Prince Souverain de Monaco','#FF453A',{key:'mc_fin',icon:'💎',name:'Rocher Financier',desc:'+1,5 % Budget/mois et +1 % Rayonnement/2 mois.'},'h2|#CE1126|#FFFFFF|0.5'],
['SM','Saint-Marin','saint-marinaise','Saint-Marin','Palais Public','EU','petite','Micro-État',1.30,'République Millénaire / Finance','centre','674',[12.46,43.94],true,['IT'],[],[76,70,72,70,22],'Capitaine-Régent Souverain','#5AC8FA',{key:'sm_rep',icon:'🏛️',name:'Plus Vieille République',desc:'+1 % Popularité et +1 % Rayonnement tous les 2 mois.'},'h2|#FFFFFF|#5EB6E4|0.5'],
['LI','Liechtenstein','liechtensteinoise','Vaduz','Château de Vaduz','EU','petite','Micro-État',1.28,'Banque Privée / Industrie Précision','droite','438',[9.52,47.14],true,['CH','AT'],[],[78,86,84,84,22],'Prince de Liechtenstein','#0A84FF',{key:'li_bank',icon:'🏦',name:'Coffre Alpin',desc:'+1,5 % Budget/mois et +1 % PIB/2 mois.'},'h2|#002B7F|#CE1126|0.5'],
['VA','Vatican','vaticane','Cité du Vatican','Palais Apostolique','EU','petite','Micro-État',1.30,'Diplomatie Universelle / Rayonnement','souverainiste','336',[12.45,41.90],true,['IT'],[],[74,64,66,76,20],'Souverain Pontife','#FFD60A',{key:'va_diplo',icon:'✨',name:'Rayonnement Spirituel Mondial',desc:'+2 % Rayonnement Culturel par mois.'},'v3|#FFE000|#FFFFFF|#FFFFFF'],
['GE','Géorgie','géorgienne','Tbilissi','Palais d’Orbeliani','EU','moyenne','Puissance moyenne',1.18,'Mer Noire / Transit / Caucase','centre','268',[44.79,41.72],false,['RU','AZ','AM','TR'],['UA','BG','RO'],[56,56,52,54,50],'Roi de Géorgie','#FF453A',{key:'ge_cauc',icon:'⛰️',name:'Porte du Caucase',desc:'+18 % défense montagneuse et transit Mer Noire.'},'cross_full|#FFFFFF|#FF0000'],
['AM','Arménie','arménienne','Erevan','Palais Présidentiel','EU','moyenne','Puissance moyenne',1.20,'Tech / Caucase / Diaspora','centre','051',[44.51,40.18],true,['GE','AZ','IR','TR'],[],[54,54,50,52,50],'Roi d’Arménie','#FF9F0A',{key:'am_high',icon:'🏔️',name:'Hauts Plateaux d’Ararat',desc:'+20 % puissance défensive nationale.'},'h3|#D90012|#0033A0|#F2A800'],
['AZ','Azerbaïdjan','azerbaïdjanaise','Bakou','Palais de Zagulba','EU','moyenne','Puissance moyenne',1.14,'Pétrole & Gaz Caspien / Défense','souverainiste','031',[49.87,40.41],false,['RU','GE','AM','IR','TR'],['KZ','TM'],[56,64,54,68,60],'Shah de Shirvan','#5AC8FA',{key:'az_casp',icon:'🛢️',name:'Énergie de la Caspienne',desc:'Immunité énergétique (⚡) et +1 % Budget/mois.'},'h3|#00B5E2|#EF3340|#509E2F'],
['HT','Haïti','haïtienne','Port-au-Prince','Palais National','NA','petite','Petite puissance',1.24,'Caraïbes / Culture / Résilience','gauche','332',[-72.34,18.54],false,['DO'],['CU','JM','BS'],[40,36,36,38,38],'Empereur d’Haïti','#0A84FF',{key:'ht_res',icon:'🛡️',name:'Citadelle Laferrière',desc:'+15 % résistance défensive insulaire.'},'h2|#00209F|#D21034|0.5'],
['JM','Jamaïque','jamaïcaine','Kingston','King’s House','NA','petite','Petite puissance',1.22,'Culture Mondiale / Bauxite / Ports','centre','388',[-76.79,18.00],false,[],['CU','HT','CO','PA','US'],[60,54,52,52,38],'Souverain de Jamaïque','#30D158',{key:'jm_soft',icon:'🎵',name:'Rayonnement Culturel Caribéen',desc:'+1,5 % Rayonnement Culturel par mois.'},'saltire|#009B3A|#111111|#FED100'],
['HN','Honduras','hondurienne','Tegucigalpa','Casa Presidencial','NA','moyenne','Puissance moyenne',1.22,'Café / Corridor Bicôtier','gauche','340',[-87.21,14.07],false,['GT','SV','NI'],['MX','CU','CO'],[48,48,46,48,44],'Souverain du Honduras','#5AC8FA',{key:'hn_cor',icon:'🌴',name:'Façade Caribéenne',desc:'+1 % PIB tous les 2 mois.'},'h3|#00BCE4|#FFFFFF|#00BCE4'],
['NI','Nicaragua','nicaraguayenne','Managua','Palais National','NA','moyenne','Puissance moyenne',1.22,'Projet Canal / Agriculture','communiste','558',[-86.25,12.11],false,['HN','CR'],['CU','CO','PA'],[48,46,46,48,48],'Souverain du Nicaragua','#0A84FF',{key:'ni_lakes',icon:'🌊',name:'Terre des Lacs et Volcans',desc:'+12 % défense territoriale.'},'h3|#0067C6|#FFFFFF|#0067C6'],
['SV','Salvador','salvadorienne','San Salvador','Casa Presidencial','NA','moyenne','Puissance moyenne',1.22,'Fintech / Pacifique / Sécurité','droite','222',[-89.22,13.69],false,['GT','HN'],['MX','CR'],[60,54,52,56,48],'Souverain du Salvador','#0A84FF',{key:'sv_fin',icon:'⚡',name:'Pôle Fintech & Géothermie',desc:'+1 % Budget tous les 2 mois.'},'h3|#0047AB|#FFFFFF|#0047AB'],
['BZ','Belize','bélizienne','Belmopan','Sir Edney Cain Bldg','NA','petite','Petite puissance',1.26,'Barrière Corallienne / Écotourisme','centre','084',[-88.77,17.25],false,['MX','GT'],['HN','CU'],[58,52,52,52,32],'Souverain du Belize','#0A84FF',{key:'bz_reef',icon:'🪸',name:'Récif de Mésoamérique',desc:'+1 % Popularité tous les 2 mois.'},'h3|#D90F19|#171696|#D90F19'],
['BS','Bahamas','bahaméenne','Nassau','Government House','NA','petite','Petite puissance',1.24,'Finance Offshore / Tourisme / Ports','centre','044',[-77.35,25.04],false,[],['US','CU','HT','DO'],[68,68,66,70,30],'Souverain des Bahamas','#5AC8FA',{key:'bs_fin',icon:'🏝️',name:'Archipel Financier',desc:'+1 % Budget par mois en paix.'},'chevron|#00778B|#FFC72C|#111111'],
['TT','Trinité-et-Tobago','trinidadienne','Port-d’Espagne','President’s House','NA','petite','Petite puissance',1.22,'GNL / Pétrochimie / Caraïbes','centre','780',[-61.51,10.66],false,[],['VE','GY','GD','BB'],[62,64,60,66,38],'Souverain de Trinité','#FF453A',{key:'tt_lng',icon:'🔥',name:'Hub Gazier des Caraïbes',desc:'Immunité énergétique (⚡) et +1 % Budget/2 mois.'},'diag|#CE1126|#CE1126|#111111|#FFFFFF'],
['BB','Barbade','barbadienne','Bridgetown','State House','NA','petite','Micro-État',1.26,'Finance / Climat / Diplomatie','centre','052',[-59.61,13.10],false,[],['TT','LC','VC','GD'],[68,62,62,62,28],'Souverain de Barbade','#FFD60A',{key:'bb_diplo',icon:'🔱',name:'Leadership Climatique',desc:'+1 % Rayonnement Culturel par mois.'},'v3|#00267F|#FFC726|#00267F'],
['LC','Sainte-Lucie','saint-lucienne','Castries','Government House','NA','petite','Micro-État',1.28,'Tourisme / Petites Antilles','centre','662',[-60.99,14.01],false,[],['BB','VC','DM','TT'],[62,56,56,56,26],'Souverain de Sainte-Lucie','#5AC8FA',{key:'lc_piton',icon:'🏝️',name:'Perle des Antilles',desc:'+1 % Popularité tous les 2 mois.'},'disk|#66CCFF|#111111|#FCD116'],
['GD','Grenade','grenadienne','Saint-Georges','Government House','NA','petite','Micro-État',1.28,'Épices / Tourisme / Antilles','centre','308',[-61.75,12.05],false,[],['TT','VC','BB','VE'],[62,54,54,54,26],'Souverain de Grenade','#FFD60A',{key:'gd_spice',icon:'🌿',name:'Île aux Épices',desc:'+1 % Pouvoir d’achat tous les 2 mois.'},'cross4|#CE1126|#007A5E|#FCD116'],
['VC','Saint-Vincent','vincentaise','Kingstown','Government House','NA','petite','Micro-État',1.28,'Maritime / Antilles / Volcans','centre','670',[-61.22,13.16],false,[],['LC','GD','BB'],[60,54,54,54,26],'Souverain des Grenadines','#30D158',{key:'vc_isle',icon:'⛵',name:'Archipel des Grenadines',desc:'+1 % PIB tous les 2 mois.'},'v3|#0072C6|#FCD116|#009E60'],
['AG','Antigua-et-Barbuda','antiguayenne','Saint John’s','Government House','NA','petite','Micro-État',1.28,'Nautisme / Finance Caribéenne','centre','028',[-61.85,17.12],false,[],['KN','DM','DO'],[64,58,56,58,26],'Souverain d’Antigua','#FF453A',{key:'ag_sea',icon:'⚓',name:'Carrefour Nautique',desc:'+1 % Budget tous les 2 mois.'},'trileft|#CE1126|#111111|#0072C6|#FCD116'],
['DM','Dominique','dominiquaise','Roseau','State House','NA','petite','Micro-État',1.28,'Géothermie / Nature / Antilles','centre','212',[-61.39,15.30],false,[],['LC','AG','BB'],[62,52,54,54,24],'Souverain de Dominique','#30D158',{key:'dm_geo',icon:'🌋',name:'Île Nature Géothermique',desc:'Immunité énergétique (⚡) et +1 % Pop/2 mois.'},'cross_full|#006B3F|#FCD116'],
['KN','Saint-Kitts-et-Nevis','kittitienne','Basseterre','Government House','NA','petite','Micro-État',1.28,'Finance / Tourisme / Antilles','centre','659',[-62.72,17.30],false,[],['AG','DO'],[64,58,58,60,24],'Souverain de Saint-Christophe','#30D158',{key:'kn_inv',icon:'💼',name:'Citoyenneté d’Investissement',desc:'+1 % Budget tous les 2 mois.'},'diag|#009E49|#CE1126|#111111|#FCD116'],
['SR','Suriname','surinamaise','Paramaribo','Palais Présidentiel','SA','moyenne','Puissance moyenne',1.22,'Pétrole Offshore / Or / Forêt','centre','740',[-55.20,5.85],false,['GY','BR'],['TT','VE','NL'],[56,56,52,58,38],'Souverain du Suriname','#30D158',{key:'sr_oil',icon:'🛢️',name:'Bassin Offshore Guyanais',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'h5|#377E3F|#FFFFFF|#B40A2D|#FFFFFF|#377E3F'],
['SS','Soudan du Sud','sud-soudanaise','Djouba','Palais de Djouba','AF','petite','Petite puissance',1.24,'Pétrole / Nil Blanc','souverainiste','728',[31.58,4.86],true,['SD','ET','KE','UG','CD','CF'],[],[38,40,38,44,48],'Souverain du Nil Blanc','#30D158',{key:'ss_oil',icon:'🛢️',name:'Champs Pétroliers du Nil',desc:'+1 % Budget tous les 2 mois.'},'trileft|#111111|#DA121A|#078930|#0F47AF'],
['ML','Mali','malienne','Bamako','Palais de Koulouba','AF','moyenne','Puissance moyenne',1.18,'Or / Sahel / Lithium','souverainiste','466',[-8.00,12.64],true,['DZ','NE','BF','CI','GN','SN','MR'],[],[46,48,44,48,54],'Mansa du Mali','#FFD60A',{key:'ml_gold',icon:'🪙',name:'Empire de l’Or Sahélien',desc:'+1 % Budget et +10 % défense désertique.'},'v3|#14B53A|#FCD116|#CE1126'],
['NE','Niger','nigérienne','Niamey','Palais de Niamey','AF','moyenne','Puissance moyenne',1.20,'Uranium / Pétrole / Sahel','souverainiste','562',[2.11,13.51],true,['DZ','LY','TD','NG','BJ','BF','ML'],[],[46,48,44,50,50],'Sultan du Sahel','#FF9F0A',{key:'ne_uran',icon:'☢️',name:'Réserves d’Uranium',desc:'-12 % coût R&D et immunité énergétique (⚡).'},'h3|#E05206|#FFFFFF|#0DB02B'],
['TD','Tchad','tchadienne','N’Djaména','Palais Toumaï','AF','moyenne','Puissance moyenne',1.18,'Pétrole / Armée Sahélienne','souverainiste','148',[15.05,12.13],true,['LY','SD','CF','CM','NG','NE'],[],[44,46,42,48,58],'Sultan du Kanem-Bornou','#FFD60A',{key:'td_cav',icon:'⚔️',name:'Garde du Désert',desc:'+12 % puissance terrestre en Afrique.'},'v3|#002664|#FECB00|#C60C30'],
['BF','Burkina Faso','burkinabè','Ouagadougou','Palais de Kosyam','AF','moyenne','Puissance moyenne',1.20,'Or / Coton / Sahel','souverainiste','854',[-1.52,12.37],true,['ML','NE','BJ','TG','GH','CI'],[],[48,48,46,48,52],'Moogho Naaba Souverain','#30D158',{key:'bf_gold',icon:'🪙',name:'Mines d’Or de la Volta',desc:'+1 % Budget tous les 2 mois.'},'h2|#EF2B2D|#009E49|0.5|#FCD116'],
['MR','Mauritanie','mauritanienne','Nouakchott','Palais Présidentiel','AF','moyenne','Puissance moyenne',1.20,'Fer / Gaz Offshore / Atlantique','souverainiste','478',[-15.98,18.09],false,['MA','DZ','ML','SN'],['CV'],[50,52,48,54,48],'Émir de Mauritanie','#30D158',{key:'mr_gas',icon:'🔥',name:'Gaz Offshore Atlantique',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'h3|#D01C1F|#00A95C|#D01C1F'],
['GN','Guinée','guinéenne','Conakry','Palais Mohammed V','AF','moyenne','Puissance moyenne',1.20,'Bauxite / Fer Simandou','souverainiste','324',[-13.58,9.64],false,['GW','SN','ML','CI','LR','SL'],[],[48,52,46,54,48],'Souverain du Fouta-Djalon','#FFD60A',{key:'gn_baux',icon:'⛏️',name:'Géant de la Bauxite & Fer',desc:'-12 % coût Grands Projets et +1 % PIB/2 mois.'},'v3|#CE1126|#FCD116|#009460'],
['SL','Sierra Leone','sierraléonaise','Freetown','State House','AF','petite','Petite puissance',1.24,'Diamants / Titane / Port Naturel','centre','694',[-13.23,8.48],false,['GN','LR'],[],[50,46,46,46,40],'Souverain de Freetown','#30D158',{key:'sl_port',icon:'⚓',name:'Port Naturel de Freetown',desc:'+1 % Budget tous les 2 mois.'},'h3|#1EB53A|#FFFFFF|#0072C6'],
['LR','Liberia','libérienne','Monrovia','Executive Mansion','AF','petite','Petite puissance',1.24,'Pavillon Maritime / Fer / Caoutchouc','centre','430',[-10.80,6.30],false,['SL','GN','CI'],[],[50,48,46,48,38],'Souverain du Liberia','#FF453A',{key:'lr_ship',icon:'🚢',name:'Flotte Marchande Mondiale',desc:'+1 % Budget/mois via les licences maritimes.'},'canton|#BF0A30|#FFFFFF|#002868|#FFFFFF'],
['TG','Togo','togolaise','Lomé','Palais de Lomé','AF','petite','Petite puissance',1.22,'Port en Eau Profonde / Phosphate','droite','768',[1.22,6.13],false,['GH','BF','BJ'],[],[52,52,48,52,44],'Souverain du Togo','#30D158',{key:'tg_port',icon:'⚓',name:'Port de Lomé',desc:'+1 % PIB tous les 2 mois.'},'h5|#006A4E|#FFCE00|#006A4E|#FFCE00|#006A4E'],
['BJ','Bénin','béninoise','Porto-Novo','Palais de la Marina','AF','petite','Petite puissance',1.22,'Port de Cotonou / Coton / Culture','centre','204',[2.63,6.50],false,['TG','BF','NE','NG'],[],[56,54,50,52,44],'Roi du Dahomey','#FFD60A',{key:'bj_cot',icon:'🚢',name:'Corridor de Cotonou',desc:'+1 % PIB et +1 % Rayonnement/2 mois.'},'v1h2|#008751|#FCD116|#E8112D'],
['GM','Gambie','gambienne','Banjul','State House','AF','petite','Micro-État',1.26,'Estuaire / Tourisme / Atlantique','centre','270',[-16.58,13.45],false,['SN'],['CV'],[56,48,48,48,34],'Souverain de Gambie','#FF453A',{key:'gm_riv',icon:'🌊',name:'Estuaire de Gambie',desc:'+1 % Popularité tous les 2 mois.'},'h5|#CE1126|#FFFFFF|#0C1C8C|#FFFFFF|#3A7728'],
['GW','Guinée-Bissau','bissau-guinéenne','Bissau','Palais Présidentiel','AF','petite','Petite puissance',1.26,'Anacarde / Archipel Bijagos','gauche','624',[-15.60,11.86],false,['SN','GN'],['CV'],[46,44,44,44,40],'Souverain de Bissau','#FFD60A',{key:'gw_isle',icon:'🌴',name:'Archipel des Bijagos',desc:'+10 % défense côtière.'},'v1h2|#CE1126|#FCD116|#009E49'],
['CV','Cap-Vert','cap-verdienne','Praia','Palais Présidentiel','AF','petite','Petite puissance',1.24,'Hub Atlantique / Énergies Vertes','centre','132',[-23.51,14.93],false,[],['SN','MR','PT','BR'],[68,56,56,56,34],'Souverain du Cap-Vert','#0A84FF',{key:'cv_atl',icon:'⚓',name:'Relais Transatlantique',desc:'+1 % PIB et +10 % portée logistique maritime.'},'h5|#003893|#FFFFFF|#CF2027|#FFFFFF|#003893'],
['GA','Gabon','gabonaise','Libreville','Palais du Bord de Mer','AF','moyenne','Puissance moyenne',1.20,'Pétrole / Manganèse / Forêt','souverainiste','266',[9.45,0.39],false,['GQ','CM','CG'],['ST','AO'],[54,60,54,62,48],'Souverain du Gabon','#30D158',{key:'ga_oil',icon:'🛢️',name:'Or Noir & Forêt Équatoriale',desc:'Immunité énergétique (⚡) et +1 % Budget/2 mois.'},'h3|#009E60|#FCD116|#3A75C4'],
['CG','Rép. du Congo','congolaise','Brazzaville','Palais du Peuple','AF','moyenne','Puissance moyenne',1.20,'Pétrole / Bois / Port Pointe-Noire','gauche','178',[15.28,-4.27],false,['GA','CM','CF','CD','AO'],[],[50,54,48,56,48],'Souverain de Brazzaville','#30D158',{key:'cg_oil',icon:'🛢️',name:'Port de Pointe-Noire',desc:'+1 % Budget tous les 2 mois.'},'diag|#009543|#DC241F|#FBDE4A|#FBDE4A'],
['CF','Centrafrique','centrafricaine','Bangui','Palais de la Renaissance','AF','petite','Petite puissance',1.24,'Diamants / Or / Cœur d’Afrique','souverainiste','140',[18.56,4.39],true,['TD','SD','SS','CD','CG','CM'],[],[40,40,38,40,42],'Empereur de Centrafrique','#FFD60A',{key:'cf_diam',icon:'💎',name:'Gisements d’Oubangui',desc:'+1 % Budget tous les 2 mois.'},'h5|#003082|#FFFFFF|#289728|#FFCE00|#D21034'],
['GQ','Guinée équatoriale','équatoguinéenne','Malabo','Palais du Peuple','AF','petite','Petite puissance',1.24,'Pétrole & GNL / Golfe de Guinée','souverainiste','226',[8.78,3.75],false,['CM','GA'],['ST','NG'],[48,60,50,64,44],'Souverain de Bioko','#30D158',{key:'gq_lng',icon:'🔥',name:'Terminaux de Bioko',desc:'Immunité énergétique (⚡) et +1 % Budget/2 mois.'},'trileft|#3E9A00|#FFFFFF|#E32118|#0073CE'],
['ST','Sao Tomé-et-Principe','santoméenne','São Tomé','Palais Présidentiel','AF','petite','Micro-État',1.28,'Golfe de Guinée / Cacao / Pétrole','centre','678',[6.73,0.34],false,[],['GA','GQ','CM','NG'],[60,50,50,52,26],'Souverain de São Tomé','#30D158',{key:'st_gulf',icon:'🏝️',name:'Sentinelle du Golfe de Guinée',desc:'+1 % Budget tous les 2 mois.'},'trileft|#12AD2B|#FFCE00|#12AD2B|#D21034'],
['RW','Rwanda','rwandaise','Kigali','Village Urugwiro','AF','moyenne','Puissance moyenne',1.16,'Tech / Gouvernance / Défense','droite','646',[30.06,-1.94],true,['UG','TZ','BI','CD'],[],[64,62,56,60,58],'Mwami du Rwanda','#5AC8FA',{key:'rw_tech',icon:'🚀',name:'Singapour de l’Afrique',desc:'-12 % coût R&D et +1 % PIB/mois en paix.'},'h3|#00A1DE|#FAD201|#20603D'],
['BI','Burundi','burundaise','Gitega','Palais de Gitega','AF','petite','Petite puissance',1.24,'Nickel / Grands Lacs / Café','souverainiste','108',[29.92,-3.43],true,['RW','TZ','CD'],[],[46,44,42,44,46],'Mwami du Burundi','#30D158',{key:'bi_hills',icon:'⛰️',name:'Collines des Grands Lacs',desc:'+12 % défense nationale.'},'saltire|#CE1126|#1EB53A|#FFFFFF'],
['SO','Somalie','somalienne','Mogadiscio','Villa Somalia','AF','moyenne','Puissance moyenne',1.22,'Corne de l’Afrique / Golfe d’Aden','souverainiste','706',[45.32,2.05],false,['DJ','ET','KE'],['YE','OM'],[40,42,38,42,48],'Sultan de la Corne','#5AC8FA',{key:'so_horn',icon:'⚓',name:'Cap Guardafui',desc:'+1 % Budget/2 mois et contrôle maritime d’Aden.'},'disk|#4189DD|#FFFFFF'],
['ER','Érythrée','érythréenne','Asmara','Palais d’Asmara','AF','moyenne','Puissance moyenne',1.20,'Mer Rouge / Défense / Mines','souverainiste','232',[38.93,15.33],false,['SD','ET','DJ'],['YE','SA'],[44,44,40,44,58],'Souverain de la Mer Rouge','#FF453A',{key:'er_fort',icon:'🛡️',name:'Forteresse de la Mer Rouge',desc:'+18 % puissance défensive sur le sol national.'},'trileft|#12AD2B|#4189DD|#EA0437|#FFC726'],
['DJ','Djibouti','djiboutienne','Djibouti','Palais du Peuple','AF','petite','Petite puissance',1.18,'Bab el-Mandeb / Bases Navales','droite','262',[43.15,11.59],false,['ER','ET','SO'],['YE','SA'],[56,58,52,64,46],'Sultan de Djibouti','#5AC8FA',{key:'dj_strait',icon:'⚓',name:'Verrou de Bab el-Mandeb',desc:'Revenus doublés sur Bab el-Mandeb et +1 % Budget/mois.'},'trileft|#6AB2E7|#12AD2B|#FFFFFF|#D7141A'],
['ZM','Zambie','zambienne','Lusaka','State House','AF','moyenne','Puissance moyenne',1.18,'Cuivre / Cobalt / Afrique Australe','centre','894',[28.28,-15.42],true,['CD','TZ','MW','MZ','ZW','BW','NA','AO'],[],[54,54,50,52,46],'Souverain du Zambèze','#30D158',{key:'zm_copper',icon:'⛏️',name:'Ceinture du Cuivre',desc:'+1 % PIB et +1 % Budget tous les 2 mois.'},'h2|#198A00|#198A00|0.5|#EF7D00'],
['ZW','Zimbabwe','zimbabwéenne','Harare','State House','AF','moyenne','Puissance moyenne',1.20,'Lithium / Platine / Agriculture','souverainiste','716',[31.05,-17.83],true,['ZM','MZ','ZA','BW'],[],[46,48,44,48,50],'Souverain du Grand Zimbabwe','#FFD60A',{key:'zw_lith',icon:'🔋',name:'Lithium du Grand Zimbabwe',desc:'-10 % coût R&D et +1 % PIB/2 mois.'},'h5|#006400|#FFD200|#D40000|#111111|#006400'],
['MW','Malawi','malawite','Lilongwe','Kamuzu Palace','AF','petite','Petite puissance',1.24,'Lac Malawi / Terres Rares / Agri','centre','454',[33.78,-13.97],true,['TZ','MZ','ZM'],[],[52,46,46,46,40],'Souverain du Lac Malawi','#FF453A',{key:'mw_agri',icon:'🌾',name:'Cœur Chaud de l’Afrique',desc:'+1 % Popularité tous les 2 mois.'},'h3|#111111|#CE1126|#339E35'],
['BW','Botswana','botswanaise','Gaborone','Office of the President','AF','moyenne','Puissance moyenne',1.16,'Diamants / Stabilité / Finance','centre','072',[25.92,-24.63],true,['NA','ZA','ZW','ZM'],[],[72,68,66,70,48],'Kgosi Suprême du Botswana','#5AC8FA',{key:'bw_diam',icon:'💎',name:'Diamants & Stabilité',desc:'+1 % Budget et +1 % Popularité tous les 2 mois.'},'h5|#75AADB|#FFFFFF|#111111|#FFFFFF|#75AADB'],
['NA','Namibie','namibienne','Windhoek','State House','AF','moyenne','Puissance moyenne',1.18,'Uranium / Hydrogène Vert / Atlantique','gauche','516',[17.08,-22.56],false,['AO','ZM','BW','ZA'],[],[62,58,56,58,46],'Souverain de Namibie','#0A84FF',{key:'na_h2',icon:'⚡',name:'Hydrogène Vert & Uranium',desc:'Immunité énergétique (⚡) et +1 % PIB/2 mois.'},'diag|#003580|#009543|#D21034|#FFFFFF'],
['LS','Lesotho','lesothane','Maseru','Palais Royal de Maseru','AF','petite','Micro-État',1.26,'Château d’Eau Austral / Montagnes','monarchie','426',[27.48,-29.31],true,['ZA'],[],[54,48,46,48,36],'Roi du Lesotho','#0A84FF',{key:'ls_sky',icon:'⛰️',name:'Royaume dans le Ciel',desc:'+22 % défense montagnarde.'},'h3|#00209F|#FFFFFF|#009543'],
['SZ','Eswatini','swazie','Mbabane','Palais de Lozitha','AF','petite','Micro-État',1.26,'Monarchie Australe / Sucre','monarchie','748',[31.13,-26.31],true,['ZA','MZ'],[],[50,48,46,48,38],'Ngwenyama d’Eswatini','#FFD60A',{key:'sz_crown',icon:'👑',name:'Trône d’Eswatini',desc:'+1 % Popularité tous les 2 mois.'},'h5|#3E5EB9|#FFD900|#B10C0C|#FFD900|#3E5EB9'],
['MU','Maurice','mauricienne','Port-Louis','State House','AF','petite','Petite puissance',1.20,'Finance Océan Indien / Tech / Tourisme','centre','480',[57.50,-20.16],false,[],['MG','SC','KM','IN','ZA'],[70,68,66,68,36],'Souverain de Maurice','#FF453A',{key:'mu_fin',icon:'🏦',name:'Hub Financier de l’Océan Indien',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'h5|#EA2839|#1A206D|#FFD500|#00A551|#00A551'],
['SC','Seychelles','seychelloise','Victoria','State House','AF','petite','Micro-État',1.26,'ZEE Océan Indien / Économie Bleue','centre','690',[55.45,-4.62],false,[],['MU','MG','KE','TZ','MV'],[70,64,64,66,30],'Souverain des Seychelles','#5AC8FA',{key:'sc_blue',icon:'🌊',name:'Économie Bleue',desc:'+1 % Budget tous les 2 mois.'},'diag|#003F87|#007A3D|#D62828|#FCD856'],
['KM','Comores','comorienne','Moroni','Beit-Salam','AF','petite','Micro-État',1.26,'Canal du Mozambique / Épices','souverainiste','174',[43.26,-11.70],false,[],['MG','MZ','TZ','SC'],[50,46,46,46,32],'Sultan des Comores','#30D158',{key:'km_chan',icon:'🏝️',name:'Îles de la Lune',desc:'+1 % Pouvoir d’achat tous les 2 mois.'},'trileft|#FFC61E|#FFFFFF|#CE1126|#3D8E33'],
['QA','Qatar','qatarienne','Doha','Amiri Diwan','ME','regionale','Puissance régionale',1.08,'GNL Mondial / Finance / Médias','droite','634',[51.53,25.29],false,['SA'],['BH','AE','IR','KW'],[72,86,80,90,54],'Émir du Qatar','#AF52DE',{key:'qa_lng',icon:'🔥',name:'Superpuissance Gazière (GNL)',desc:'Immunité énergétique (⚡), +2 % Budget/mois et +1 % Rayonnement.'},'v1h2|#FFFFFF|#8D1B3D|#8D1B3D'],
['BH','Bahreïn','bahreïnienne','Manama','Palais d’Al-Gudaibiya','ME','petite','Petite puissance',1.18,'Finance du Golfe / Base Navale','droite','048',[50.59,26.23],false,[],['SA','QA','IR','KW','AE'],[64,72,68,74,48],'Roi de Bahreïn','#FF453A',{key:'bh_bank',icon:'🏦',name:'Place Bancaire du Golfe',desc:'+1 % Budget/mois et immunité énergétique (⚡).'},'v1h2|#FFFFFF|#CE1126|#CE1126'],
['LB','Liban','libanaise','Beyrouth','Palais de Baabda','ME','moyenne','Puissance moyenne',1.20,'Culture / Levant / Diaspora','centre','422',[35.50,33.89],false,['SY','IL'],['CY','EG','GR'],[46,46,44,44,48],'Souverain du Cèdre','#FF453A',{key:'lb_cedar',icon:'🌲',name:'Cèdre & Diaspora Mondiale',desc:'+1,5 % Rayonnement Culturel par mois.'},'h3|#EE161F|#FFFFFF|#EE161F|#00A651'],
['PS','Palestine','palestinienne','Jérusalem-Est / Ramallah','Muqataa','ME','petite','Petite puissance',1.22,'Levant / Résilience / Diplomatie','gauche','275',[35.21,31.90],false,['IL','JO','EG'],[],[48,42,40,42,46],'Souverain de Palestine','#30D158',{key:'ps_res',icon:'🫒',name:'Résilience du Levant',desc:'+15 % défense territoriale et +1 % Rayonnement/2 mois.'},'trileft|#111111|#FFFFFF|#007A3D|#CE1126'],
['TW','Taïwan','taïwanaise','Taipei','Palais Présidentiel','AS','regionale','Puissance régionale',1.06,'Semi-conducteurs (TSMC) / Haute Tech','centre','158',[121.56,25.03],false,[],['CN','JP','PH','KR'],[74,88,76,82,70],'Souverain de Formose','#0A84FF',{key:'tw_chips',icon:'🔬',name:'Bouclier de Silicium (Puces IA)',desc:'-20 % coût R&D, +1,5 % PIB/mois et +20 % défense insulaire.'},'canton|#FE0000|#FE0000|#000095|#FFFFFF'],
['SG','Singapour','singapourienne','Singapour','Istana','AS','regionale','Puissance régionale',1.08,'Malacca / Finance / Tech / Port #1','centre','702',[103.82,1.35],false,['MY'],['ID','BN','TH','VN','AU'],[80,90,82,88,64],'Souverain de Singapour','#FF453A',{key:'sg_hub',icon:'⚓',name:'Carrefour Suprême de Malacca',desc:'Revenus doublés sur Malacca, +1,5 % Budget/mois et -15 % R&D.'},'h2|#EF3340|#FFFFFF|0.5|#FFFFFF'],
['KH','Cambodge','cambodgienne','Phnom Penh','Palais Royal de Phnom Penh','AS','moyenne','Puissance moyenne',1.18,'Mékong / Textile / Tourisme','souverainiste','116',[104.92,11.56],false,['TH','LA','VN'],[],[54,54,50,52,48],'Roi d’Angkor','#0A84FF',{key:'kh_angkor',icon:'🏯',name:'Héritage d’Angkor',desc:'+1 % PIB et +1 % Rayonnement tous les 2 mois.'},'h3|#032EA1|#E00025|#032EA1'],
['LA','Laos','laotienne','Vientiane','Palais Haw Kham','AS','moyenne','Puissance moyenne',1.20,'Hydroélectricité / Mékong / Terres Rares','communiste','418',[102.63,17.97],true,['CN','VN','KH','TH','MM'],[],[52,50,48,50,46],'Roi du Lan Xang','#FF453A',{key:'la_hydro',icon:'⚡',name:'Batterie de l’Asie du Sud-Est',desc:'Immunité énergétique (⚡) et +1 % Budget/2 mois.'},'h3|#CE1126|#002868|#CE1126|#FFFFFF'],
['LK','Sri Lanka','sri-lankaise','Colombo','President’s House','AS','moyenne','Puissance moyenne',1.18,'Route de l’Océan Indien / Ports / Thé','centre','144',[79.86,6.93],false,[],['IN','MV','BD','ID'],[56,54,52,52,50],'Roi de Ceylan','#FFD60A',{key:'lk_port',icon:'⚓',name:'Port de Colombo',desc:'+1 % PIB tous les 2 mois via l’océan Indien.'},'v1h2|#FFBE29|#8D153A|#00534E'],
['NP','Népal','népalaise','Katmandou','Shital Niwas','AS','moyenne','Puissance moyenne',1.20,'Himalaya / Hydroélectricité / Gurkhas','gauche','524',[85.32,27.72],true,['IN','CN'],[],[54,48,48,48,52],'Roi de l’Himalaya','#FF453A',{key:'np_himal',icon:'⛰️',name:'Sommet de l’Himalaya',desc:'+25 % puissance défensive en montagne.'},'trileft|#003893|#DC143C|#DC143C|#FFFFFF'],
['BT','Bhoutan','bhoutanaise','Thimphou','Tashichho Dzong','AS','petite','Petite puissance',1.24,'Bonheur National / Hydro / Himalaya','monarchie','064',[89.64,27.47],true,['IN','CN'],[],[78,56,60,58,38],'Roi Dragon du Bhoutan','#FF9F0A',{key:'bt_bnb',icon:'🐉',name:'Bonheur National Brut',desc:'+1,5 % Popularité par mois et +22 % défense himalayenne.'},'diag2|#FFD520|#FF4E12|#FFFFFF'],
['MV','Maldives','maldivienne','Malé','Muliaage','AS','petite','Micro-État',1.26,'Océan Indien / Tourisme / Maritime','droite','462',[73.51,4.18],false,[],['IN','LK','SC'],[62,58,56,58,30],'Sultan des Maldives','#30D158',{key:'mv_atoll',icon:'🏝️',name:'Sentinelle des Atolls',desc:'+1 % Budget tous les 2 mois.'},'disk|#D21034|#007E3A|#FFFFFF'],
['BN','Brunei','brunéienne','Bandar Seri Begawan','Istana Nurul Iman','AS','petite','Petite puissance',1.18,'Pétrole & Gaz / Mer de Chine','monarchie','096',[114.94,4.90],false,['MY'],['SG','ID','PH','VN'],[72,76,74,82,44],'Sultan de Brunei','#FFD60A',{key:'bn_oil',icon:'🛢️',name:'Sultanat Pétrolier de Bornéo',desc:'Immunité énergétique (⚡) et +1,5 % Budget/mois.'},'diag|#F7E017|#F7E017|#111111|#FFFFFF'],
['TL','Timor oriental','timoraise','Dili','Palais Nicolau Lobato','AS','petite','Petite puissance',1.24,'Gaz Offshore / Mer de Timor','centre','626',[125.57,-8.56],false,['ID'],['AU','PG'],[56,50,48,54,36],'Souverain du Timor','#FF453A',{key:'tl_gas',icon:'🔥',name:'Réserves de la Mer de Timor',desc:'+1 % Budget tous les 2 mois.'},'trileft|#DC241F|#111111|#FFC726|#FFFFFF'],
['TM','Turkménistan','turkmène','Achgabat','Palais d’Oguzhan','AS','moyenne','Puissance moyenne',1.16,'Gaz Naturel (4e mondial) / Caspienne','souverainiste','795',[58.33,37.96],false,['KZ','UZ','AF','IR'],['AZ'],[52,60,52,66,54],'Souverain des Steppes Gazière','#30D158',{key:'tm_gas',icon:'🔥',name:'Océan de Gaz Naturel',desc:'Immunité énergétique (⚡) et +1,5 % Budget/mois.'},'v1h2|#D22630|#00843D|#00843D'],
['KG','Kirghizistan','kirghize','Bichkek','Maison Blanche','AS','moyenne','Puissance moyenne',1.20,'Monts Tian / Or / Hydro','souverainiste','417',[74.57,42.87],true,['KZ','UZ','TJ','CN'],[],[52,50,48,50,46],'Khan des Monts Tian','#FF453A',{key:'kg_tian',icon:'⛰️',name:'Monts Célestes',desc:'+18 % défense montagneuse.'},'disk|#E8112D|#FFEF00'],
['TJ','Tadjikistan','tadjike','Douchanbé','Palais de la Nation','AS','moyenne','Puissance moyenne',1.20,'Pamir / Hydroélectricité / Aluminium','souverainiste','762',[68.77,38.56],true,['KG','UZ','AF','CN'],[],[50,48,46,50,48],'Émir du Pamir','#30D158',{key:'tj_pamir',icon:'🏔️',name:'Toit du Monde (Pamir)',desc:'+20 % puissance défensive et immunité énergétique (⚡).'},'h3|#CC0000|#FFFFFF|#006600|#F8C300'],
['FJ','Fidji','fidjienne','Suva','State House','OC','petite','Petite puissance',1.22,'Carrefour Pacifique / Tourisme / Casques Bleus','centre','242',[178.44,-18.14],false,[],['NZ','AU','VU','TO','WS'],[64,56,56,56,44],'Ratu Suprême des Fidji','#5AC8FA',{key:'fj_hub',icon:'🌺',name:'Carrefour du Pacifique Sud',desc:'+1 % Rayonnement et +1 % PIB tous les 2 mois.'},'canton|#68BFE5|#68BFE5|#012169|#CE1126'],
['SB','Îles Salomon','salomonaise','Honiara','Government House','OC','petite','Petite puissance',1.26,'Pacifique / Pêche / Bois','centre','090',[159.95,-9.43],false,[],['PG','VU','AU','FJ'],[56,48,48,48,32],'Souverain des Salomon','#0A84FF',{key:'sb_sea',icon:'🏝️',name:'Archipel Stratégique',desc:'+12 % défense amphibie.'},'diag|#0051BA|#215B33|#FCD116|#FCD116'],
['VU','Vanuatu','vanuataise','Port-Vila','State House','OC','petite','Micro-État',1.26,'Pacifique / Finance / Climat','centre','548',[168.32,-17.73],false,[],['FJ','SB','AU','NZ'],[62,52,52,52,28],'Souverain du Vanuatu','#30D158',{key:'vu_pac',icon:'🌋',name:'Archipel Mélanésien',desc:'+1 % Popularité tous les 2 mois.'},'trileft|#D21034|#009543|#111111|#FDCE12'],
['WS','Samoa','samoane','Apia','Maison du Gouvernement','OC','petite','Micro-État',1.28,'Polynésie / Pêche / Culture','centre','882',[-171.76,-13.83],false,[],['FJ','TO','NZ'],[64,52,52,52,28],'O le Ao o le Malo','#FF453A',{key:'ws_poly',icon:'🌊',name:'Cœur de Polynésie',desc:'+1 % Popularité tous les 2 mois.'},'canton|#CE1126|#CE1126|#002B7F|#FFFFFF'],
['TO','Tonga','tongienne','Nukuʻalofa','Palais Royal de Nukuʻalofa','OC','petite','Micro-État',1.28,'Royaume Polynésien / Maritime','monarchie','776',[-175.20,-21.14],false,[],['FJ','WS','NZ'],[64,52,52,52,30],'Roi des Tonga','#FF453A',{key:'to_king',icon:'👑',name:'Royaume des Îles Amicales',desc:'+1 % Popularité et +12 % défense insulaire.'},'canton|#C10000|#C10000|#FFFFFF|#C10000'],
['KI','Kiribati','kiribatienne','Tarawa','State House','OC','petite','Micro-État',1.30,'Immense ZEE Pacifique / Pêche','centre','296',[173.01,1.33],false,[],['MH','TV','FJ','NR'],[58,48,48,50,24],'Souverain de Kiribati','#FF9F0A',{key:'ki_zee',icon:'🐟',name:'ZEE Équatoriale Géante',desc:'+1 % Budget tous les 2 mois.'},'h2|#CE1126|#003F87|0.55|#FCD116'],
['FM','Micronésie','micronésienne','Palikir','Capitole de Palikir','OC','petite','Micro-État',1.30,'Pacifique Central / Pêche','centre','583',[158.16,6.92],false,[],['PW','MH','PG','JP'],[60,50,50,52,24],'Souverain de Micronésie','#5AC8FA',{key:'fm_pac',icon:'⭐',name:'Archipel des Carolines',desc:'+1 % Budget tous les 2 mois.'},'disk|#75B2DD|#FFFFFF'],
['MH','Îles Marshall','marshallaise','Majuro','Capitole de Majuro','OC','petite','Micro-État',1.30,'Registre Naval / Pacifique','centre','584',[171.38,7.09],false,[],['FM','KI','US'],[60,52,52,54,26],'Souverain des Marshall','#0A84FF',{key:'mh_ship',icon:'🚢',name:'Pavillon Maritime Pacifique',desc:'+1 % Budget tous les 2 mois.'},'diag|#003893|#003893|#DD7500|#FFFFFF'],
['PW','Palaos','palaosienne','Ngerulmud','Capitole de Ngerulmud','OC','petite','Micro-État',1.30,'Sanctuaire Marin / Pacifique Ouest','centre','585',[134.62,7.50],false,[],['PH','ID','FM','JP'],[66,54,54,54,26],'Souverain des Palaos','#5AC8FA',{key:'pw_reef',icon:'🐠',name:'Sanctuaire Océanique',desc:'+1 % Popularité et +1 % Rayonnement/2 mois.'},'disk|#4AADD6|#FFDE00'],
['TV','Tuvalu','tuvaluane','Funafuti','Vaiaku','OC','petite','Micro-État',1.30,'Domaine .tv / Diplomatie Climat','centre','798',[179.20,-8.52],false,[],['FJ','KI','WS'],[64,50,50,54,22],'Souverain de Tuvalu','#5AC8FA',{key:'tv_net',icon:'🌐',name:'Royalties Numériques (.tv)',desc:'+1 % Budget tous les 2 mois.'},'canton|#5B97B1|#5B97B1|#012169|#FFCE00'],
['NR','Nauru','nauruane','Yaren','Parlement de Yaren','OC','petite','Micro-État',1.30,'Phosphate / Pacifique Central','centre','520',[166.93,-0.55],false,[],['KI','SB','MH','AU'],[58,50,50,52,22],'Souverain de Nauru','#0A84FF',{key:'nr_phos',icon:'⭐',name:'Île du Phosphate',desc:'+1 % Budget tous les 2 mois.'},'h3|#002B7F|#FFC61E|#002B7F']
];
const EXTRA_52_TERRITORIES_SPECS = [
['GL','Groenland','groenlandaise','Nuuk','Inatsisartut','NA','petite','Territoire Autonome',1.24,'Arctique / Terres Rares / Pêche','centre','304',[-51.72,64.18],false,[],['CA','IS','DK','NO'],[70,62,64,62,28],'Chef du Groenland','#FF453A',{key:'gl_arctic',icon:'🧊',name:'Bastion Arctique & Terres Rares',desc:'+1 % PIB/2 mois et bonus Terres Rares sur le marché mondial.'},'h2|#FFFFFF|#D00C33|0.5|#D00C33','DK'],
['FO','Îles Féroé','féroïenne','Tórshavn','Tinganes','EU','petite','Territoire Autonome',1.28,'Pêche / Atlantique Nord / Énergie','centre','234',[-6.77,62.01],false,[],['IS','UK','NO','DK'],[74,64,68,64,22],'Premier ministre des Féroé','#0A84FF',{key:'fo_fish',icon:'🐟',name:'Flotte de l’Atlantique Nord',desc:'+1 % Budget tous les 2 mois.'},'cross|#FFFFFF|#ED2939|#0065BD','DK'],
['GI','Gibraltar','gibraltarienne','Gibraltar','The Convent','EU','petite','Territoire Autonome',1.26,'Détroit de Gibraltar / Finance / Port','droite','292',[-5.35,36.14],false,['ES'],['MA','UK','PT'],[68,68,70,66,34],'Gouverneur de Gibraltar','#FF453A',{key:'gi_rock',icon:'🪨',name:'Verrou du Rocher',desc:'+1 % Budget/mois et défense côtière +15 % sur le détroit.'},'h2|#FFFFFF|#DA000F|0.66|#DA000F','UK'],
['IM','Île de Man','mannoise','Douglas','Tynwald','EU','petite','Territoire Autonome',1.28,'Finance Offshore / Maritime','droite','833',[-4.48,54.15],false,[],['UK','IE'],[72,72,74,72,22],'Seigneur de Man','#FF453A',{key:'im_fin',icon:'🏦',name:'Place Offshore de Mer d’Irlande',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'disk|#CF142B|#FFD700','UK'],
['JE','Jersey','jersiaise','Saint-Hélier','States Chamber','EU','petite','Territoire Autonome',1.28,'Finance / Manche / Gestion d’Actifs','droite','832',[-2.11,49.19],false,[],['UK','FR','GG'],[72,74,76,74,22],'Bailli de Jersey','#FF453A',{key:'je_fin',icon:'💼',name:'Coffre-Fort Anglo-Normand',desc:'+1 % Budget tous les 2 mois.'},'saltire|#FFFFFF|#DA121A|#FFD700','UK'],
['GG','Guernesey','guernesiaise','Saint-Pierre-Port','Royal Court','EU','petite','Territoire Autonome',1.28,'Finance / Manche / Maritime','droite','831',[-2.54,49.45],false,[],['UK','FR','JE'],[72,72,74,72,22],'Bailli de Guernesey','#FF9F0A',{key:'gg_fin',icon:'⚓',name:'Carrefour Financier de la Manche',desc:'+1 % Budget tous les 2 mois.'},'cross|#FFFFFF|#E8112D|#F9DD16','UK'],
['SJ','Svalbard','svalbardienne','Longyearbyen','Sysselmesteren','EU','petite','Territoire Autonome',1.30,'Arctique / Recherche / Semences','centre','744',[15.63,78.22],false,[],['NO','RU','GL'],[72,56,64,62,24],'Gouverneur du Svalbard','#5AC8FA',{key:'sj_vault',icon:'❄️',name:'Réserve Mondiale de Semences',desc:'+1 % Pouvoir d’achat et +1 % Rayonnement tous les 2 mois.'},'cross|#BA0C2F|#00205B|#FFFFFF','NO'],
['AX','Îles Åland','ålandaise','Mariehamn','Lagtinget','EU','petite','Territoire Autonome',1.28,'Baltique / Démilitarisé / Maritime','centre','248',[19.93,60.10],false,[],['FI','SE','EE'],[76,66,70,66,20],'Lantråd d’Åland','#0A84FF',{key:'ax_peace',icon:'🕊️',name:'Archipel Démilitarisé',desc:'+1 % Popularité et +1 % Rayonnement tous les 2 mois.'},'cross|#0053A5|#D21034|#FFCE00','FI'],
['PM','Saint-Pierre-et-Miquelon','saint-pierraise','Saint-Pierre','Hôtel de Collectivité','NA','petite','Territoire Autonome',1.30,'Atlantique Nord / Pêche / France','centre','666',[-56.17,46.78],false,[],['CA','FR'],[68,58,64,58,20],'Président de l’Archipel','#0A84FF',{key:'pm_atl',icon:'⛵',name:'Sentinelle de l’Atlantique Nord',desc:'+1 % Budget tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['PR','Porto Rico','portoricaine','San Juan','La Fortaleza','NA','petite','Territoire Autonome',1.20,'Pharma / Caraïbes / Industrie','centre','630',[-66.11,18.47],false,[],['US','DO','VI','VG'],[60,64,60,54,34],'Gouverneur de Porto Rico','#0A84FF',{key:'pr_pharma',icon:'💊',name:'Pôle Pharmaceutique Caribéen',desc:'+1 % PIB et +1 % Pouvoir d’achat tous les 2 mois.'},'chev|#ED0000|#FFFFFF|#ED0000|#0050F0','US'],
['BM','Bermudes','bermudienne','Hamilton','Sessions House','NA','petite','Territoire Autonome',1.28,'Réassurance / Atlantique / Finance','droite','060',[-64.78,32.29],false,[],['US','UK','BS','TC'],[72,76,76,74,24],'Gouverneur des Bermudes','#FF453A',{key:'bm_ins',icon:'🛡️',name:'Capitale Mondiale de la Réassurance',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'canton|#CF142B|#CF142B|#012169|#FFFFFF','UK'],
['KY','Îles Caïmans','caïmanienne','George Town','Glass House','NA','petite','Territoire Autonome',1.28,'Finance Mondiale / Tourisme','droite','136',[-81.38,19.30],false,[],['CU','JM','UK','US'],[72,76,76,76,22],'Premier ministre des Caïmans','#0A84FF',{key:'ky_fin',icon:'💎',name:'Place Financière Mondiale',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['AW','Aruba','arubaise','Oranjestad','Bestuurskantoor','NA','petite','Territoire Autonome',1.28,'Tourisme / Caraïbes / Services','centre','533',[-70.03,12.52],false,[],['CW','VE','NL','CO'],[70,64,66,62,22],'Ministre-Président d’Aruba','#5AC8FA',{key:'aw_tour',icon:'🌴',name:'Perle Touristique des Caraïbes',desc:'+1 % Popularité et +1 % PIB tous les 2 mois.'},'h3|#4189DD|#F9D616|#4189DD','NL'],
['CW','Curaçao','curacienne','Willemstad','Fort Amsterdam','NA','petite','Territoire Autonome',1.26,'Raffinage / Port / Finance','centre','531',[-68.93,12.11],false,[],['AW','BQ','VE','NL'],[66,62,64,62,24],'Ministre-Président de Curaçao','#0A84FF',{key:'cw_port',icon:'🚢',name:'Hub Portuaire & Raffinage',desc:'+1 % Budget tous les 2 mois.'},'h3|#002B7F|#F9E814|#002B7F','NL'],
['SX','Saint-Martin NL','sint-maartenoise','Philipsburg','Government Building','NA','petite','Territoire Autonome',1.30,'Hub Caraïbes / Aviation / Tourisme','droite','534',[-63.05,18.02],false,['MF'],['AI','BL','NL','KN'],[66,62,64,60,20],'Premier ministre de Sint Maarten','#FF453A',{key:'sx_hub',icon:'✈️',name:'Plaque Aérienne des Antilles',desc:'+1 % PIB tous les 2 mois.'},'chev|#ED2939|#FFFFFF|#0038A8|#FFFFFF','NL'],
['MF','Saint-Martin FR','saint-martinoise','Marigot','Hôtel de la Collectivité','NA','petite','Territoire Autonome',1.30,'Tourisme / Caraïbes / Nautisme','centre','663',[-63.08,18.07],false,['SX'],['AI','BL','FR','GP'],[66,60,62,58,20],'Président de Saint-Martin','#0A84FF',{key:'mf_tour',icon:'🏖️',name:'Riviera des Petites Antilles',desc:'+1 % Popularité tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['BL','Saint-Barthélemy','saint-barth','Gustavia','Hôtel de Collectivité','NA','petite','Territoire Autonome',1.30,'Luxe / Nautisme / Finance','droite','652',[-62.85,17.90],false,[],['MF','SX','KN','FR'],[74,72,76,72,18],'Président de Saint-Barthélemy','#FFD60A',{key:'bl_lux',icon:'⛵',name:'Port de Luxe des Caraïbes',desc:'+1 % Budget tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['GP','Guadeloupe','guadeloupéenne','Basse-Terre','Palais du Conseil','NA','petite','Territoire Autonome',1.26,'Antilles / Agro / Géothermie','centre','312',[-61.73,16.00],false,[],['DM','AG','MS','MQ','FR'],[64,60,62,58,24],'Président de Guadeloupe','#30D158',{key:'gp_agro',icon:'🌋',name:'Archipel Papillon & Géothermie',desc:'+1 % Pouvoir d’achat tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['MQ','Martinique','martiniquaise','Fort-de-France','Hôtel de la CTM','NA','petite','Territoire Autonome',1.26,'Antilles / Naval / Culture','centre','474',[-61.07,14.61],false,[],['DM','LC','GP','FR'],[64,60,62,58,26],'Président de Martinique','#FF453A',{key:'mq_naval',icon:'⚓',name:'Base Navale des Antilles',desc:'+1 % Armée tous les 2 mois.'},'chev|#00A650|#000000|#EF1923|#EF1923','FR'],
['GF','Guyane française','guyanaise','Cayenne','Hôtel Territorial','SA','petite','Territoire Autonome',1.22,'Base Spatiale Kourou / Or / Forêt','centre','254',[-52.33,4.94],false,['BR','SR'],['FR','GY'],[62,62,60,60,28],'Président de Guyane','#30D158',{key:'gf_kourou',icon:'🚀',name:'Port Spatial de Kourou',desc:'-20 % coût Course à l’Espace et +1 % PIB/2 mois.'},'diag|#FCDD09|#078930|#078930|#DA121A','FR'],
['FK','Îles Malouines','malouine','Stanley','Government House','SA','petite','Territoire Autonome',1.26,'Atlantique Sud / Pêche / Hydrocarbures','droite','238',[-57.85,-51.70],false,[],['AR','CL','UK','GS'],[70,64,68,64,30],'Gouverneur des Malouines','#0A84FF',{key:'fk_south',icon:'🐧',name:'Sentinelle de l’Atlantique Sud',desc:'+1 % Budget et +12 % défense navale.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['VG','Îles Vierges brit.','des Îles Vierges brit.','Road Town','Central Admin Building','NA','petite','Territoire Autonome',1.30,'Finance Offshore / Voile','droite','092',[-64.62,18.43],false,[],['VI','PR','AI','UK'],[70,72,72,72,20],'Premier ministre des BVI','#0A84FF',{key:'vg_fin',icon:'💼',name:'Registre Financier des Caraïbes',desc:'+1 % Budget tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['VI','Îles Vierges amér.','des Îles Vierges amér.','Charlotte-Amalie','Government House','NA','petite','Territoire Autonome',1.30,'Tourisme / Caraïbes / Naval','centre','850',[-64.93,18.34],false,[],['PR','VG','US'],[66,64,66,60,24],'Gouverneur des USVI','#5AC8FA',{key:'vi_port',icon:'⚓',name:'Escales Stratégiques des Caraïbes',desc:'+1 % PIB tous les 2 mois.'},'disk|#FFFFFF|#FFD700','US'],
['TC','Îles Turques-et-Caïques','turques-et-caïques','Cockburn Town','Waterloo','NA','petite','Territoire Autonome',1.30,'Tourisme / Finance / Caraïbes','droite','796',[-71.14,21.46],false,[],['BS','HT','DO','UK'],[68,66,66,64,20],'Premier ministre des TCI','#5AC8FA',{key:'tc_reef',icon:'🏝️',name:'Archipel des Récifs',desc:'+1 % Budget tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['AI','Anguilla','anguillaise','The Valley','Government House','NA','petite','Territoire Autonome',1.30,'Domaine .ai / Tourisme / Finance','centre','660',[-63.06,18.22],false,[],['MF','SX','VG','UK'],[70,68,68,68,18],'Premier ministre d’Anguilla','#5AC8FA',{key:'ai_domain',icon:'🤖',name:'Rente Numérique (.ai)',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['MS','Montserrat','montserratienne','Brades','Government Headquarters','NA','petite','Territoire Autonome',1.30,'Caraïbes / Volcan / Géothermie','centre','500',[-62.21,16.79],false,[],['AG','GP','KN','UK'],[64,54,58,54,18],'Premier ministre de Montserrat','#30D158',{key:'ms_volc',icon:'🌋',name:'Île d’Émeraude des Caraïbes',desc:'+1 % Popularité tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['BQ','Pays-Bas caribéens','caribéenne-néerlandaise','Kralendijk','Bestuurskantoor Bonaire','NA','petite','Territoire Autonome',1.30,'Logistique Pétrolière / Écotourisme','centre','535',[-68.27,12.15],false,[],['CW','AW','VE','NL'],[68,60,62,60,20],'Gouverneur de Bonaire','#0A84FF',{key:'bq_eco',icon:'🐠',name:'Sanctuaire Marin BES',desc:'+1 % Budget tous les 2 mois.'},'h3|#AE1C28|#FFFFFF|#21468B','NL'],
['GS','Géorgie du Sud','subantarctique','Grytviken','King Edward Point','SA','petite','Territoire Autonome',1.32,'Atlantique Sud / Recherche / Pêche','centre','239',[-36.51,-54.28],false,[],['FK','AR','UK'],[68,54,60,60,24],'Commissaire de Géorgie du Sud','#5AC8FA',{key:'gs_polar',icon:'🐋',name:'Avant-Poste Subantarctique',desc:'+1 % Rayonnement tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['EH','Sahara occidental','sahraouie','Laâyoune','Palais de Laâyoune','AF','petite','Territoire Disputé',1.24,'Phosphates / Atlantique / Solaire','souverainiste','732',[-13.20,27.15],false,['MA','DZ','MR'],['ES'],[52,48,46,48,36],'Chef du Sahara occidental','#30D158',{key:'eh_phos',icon:'🏜️',name:'Phosphates & Vent Atlantique',desc:'+1 % Budget tous les 2 mois.'},'chev|#000000|#FFFFFF|#007A3D|#C4111B',null],
['RE','La Réunion','réunionnaise','Saint-Denis','Hôtel de Région','AF','petite','Territoire Autonome',1.24,'Océan Indien / Naval / Agro','centre','638',[55.45,-20.88],false,[],['MU','MG','FR','YT'],[64,62,62,58,28],'Président de La Réunion','#0A84FF',{key:'re_ind',icon:'🌋',name:'Pivot de l’Océan Indien',desc:'+1 % PIB et +1 % Armée tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['YT','Mayotte','mahoraise','Mamoudzou','Hôtel du Département','AF','petite','Territoire Autonome',1.28,'Canal du Mozambique / Naval','centre','175',[45.23,-12.78],false,[],['KM','MG','MZ','RE','FR'],[56,52,52,52,26],'Président de Mayotte','#5AC8FA',{key:'yt_moz',icon:'⚓',name:'Sentinelle du Canal du Mozambique',desc:'+1 % Budget tous les 2 mois.'},'v3|#0055A4|#FFFFFF|#EF4135','FR'],
['SH','Sainte-Hélène','sainte-hélénoise','Jamestown','The Castle','AF','petite','Territoire Autonome',1.32,'Atlantique Sud / Relais Spatial & Naval','centre','654',[-5.72,-15.93],false,[],['AO','NA','BR','UK'],[68,52,58,56,22],'Gouverneur de Sainte-Hélène','#0A84FF',{key:'sh_atl',icon:'🏝️',name:'Relais de l’Atlantique Sud',desc:'+1 % Rayonnement et +12 % défense insulaire.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['IO','Territoire brit. Océan Indien','chagossienne','Diego Garcia','Base de Diego Garcia','AF','petite','Base Stratégique',1.22,'Base Aéronavale / Océan Indien','droite','086',[72.42,-7.31],false,[],['MV','SC','MU','IN','UK','US'],[62,60,64,66,46],'Commissaire de Diego Garcia','#5AC8FA',{key:'io_base',icon:'✈️',name:'Porte-Avions Insubmersible',desc:'+1 % Armée/mois et projection Indo-Pacifique.'},'canton|#00247D|#FFFFFF|#012169|#CF142B','UK'],
['TF','Terres australes (TAAF)','des TAAF','Port-aux-Français','Base de Kerguelen','AF','petite','Territoire Autonome',1.32,'Océan Indien Sud / ZEE / Spatial','centre','260',[70.22,-49.35],false,[],['RE','ZA','AU','FR'],[70,54,60,60,24],'Préfet des TAAF','#0A84FF',{key:'tf_zee',icon:'🧭',name:'ZEE Australe & Stations Spatiales',desc:'+1 % Budget tous les 2 mois.'},'canton|#002395|#002395|#002395|#FFFFFF','FR'],
['XS','Somaliland','somalilandaise','Hargeisa','Palais Présidentiel d’Hargeisa','AF','petite','Entité Autonome',1.24,'Golfe d’Aden / Port de Berbera','centre','706_SL',[44.06,9.56],false,['SO','ET','DJ'],['YE'],[60,50,48,50,36],'Président du Somaliland','#30D158',{key:'xs_berb',icon:'⚓',name:'Corridor de Berbera',desc:'+1 % Budget tous les 2 mois sur la route de la mer Rouge.'},'h3|#006D21|#FFFFFF|#D21034',null],
['HK','Hong Kong','hongkongaise','Victoria','Government House','AS','petite','Région Administrative',1.16,'Finance Mondiale / Port / Tech','droite','344',[114.17,22.28],false,['CN'],['MO','TW','PH','SG'],[58,82,78,80,32],'Chef de l’Exécutif','#FF453A',{key:'hk_fin',icon:'🏙️',name:'Carrefour Financier d’Asie',desc:'+2 % Budget et +1 % PIB tous les 2 mois.'},'disk|#DE2910|#FFFFFF','CN'],
['MO','Macao','macanaise','Macao','Palais de Santa Sancha','AS','petite','Région Administrative',1.24,'Tourisme / Finance / Jeux','droite','446',[113.54,22.19],false,['CN'],['HK','TW'],[66,76,78,80,22],'Chef de l’Exécutif de Macao','#30D158',{key:'mo_rev',icon:'🎰',name:'Capitale du Divertissement',desc:'+2 % Budget tous les 2 mois.'},'disk|#00785E|#FFFFFF','CN'],
['CX','Île Christmas','christmasienne','Flying Fish Cove','Government House','AS','petite','Territoire Autonome',1.30,'Océan Indien / Phosphate / Surveillance','centre','162',[105.69,-10.42],false,[],['ID','AU','CC','SG'],[66,58,62,60,22],'Administrateur de Christmas','#30D158',{key:'cx_ind',icon:'🦀',name:'Avant-Poste de la Sonde',desc:'+1 % Budget tous les 2 mois.'},'diag|#0021AD|#1C8A42|#1C8A42|#FFC639','AU'],
['CC','Îles Cocos','des Cocos','West Island','Shire Hall','AS','petite','Territoire Autonome',1.30,'Océan Indien / Aviation / Surveillance','centre','166',[96.83,-12.19],false,[],['CX','ID','AU','IO'],[68,56,60,58,22],'Administrateur des Cocos','#30D158',{key:'cc_atoll',icon:'🌴',name:'Atoll de Surveillance Indienne',desc:'+1 % Rayonnement tous les 2 mois.'},'disk|#007A3D|#FFD700','AU'],
['XC','Chypre du Nord','chypriote turque','Nicosie-Nord','Palais de Lefkoşa','ME','petite','Entité Autonome',1.24,'Méditerranée Orientale / Tourisme','droite','196_NC',[33.36,35.19],false,['CY'],['TR','SY','LB'],[58,56,56,54,38],'Président de Chypre du Nord','#FF453A',{key:'xc_med',icon:'⚓',name:'Bastion de Méditerranée Orientale',desc:'+1 % Armée tous les 2 mois.'},'h3|#E30A17|#FFFFFF|#E30A17','TR'],
['NC','Nouvelle-Calédonie','calédonienne','Nouméa','Hôtel du Gouvernement','OC','petite','Territoire Autonome',1.22,'Nickel / Pacifique Sud / ZEE','centre','540',[166.46,-22.27],false,[],['AU','VU','FJ','NZ','FR'],[58,64,64,60,30],'Président de Nouvelle-Calédonie','#0A84FF',{key:'nc_nickel',icon:'⛏️',name:'Réserves Mondiales de Nickel',desc:'+1 % PIB/2 mois et bonus Terres Rares / Minerais.'},'h3|#0035AD|#ED4135|#009543','FR'],
['PF','Polynésie française','polynésienne','Papeete','Présidence de Tahiti','OC','petite','Territoire Autonome',1.24,'ZEE Géante / Tourisme / Pacifique','centre','258',[-149.56,-17.54],false,[],['CK','PN','WS','FR','NZ'],[66,60,62,60,26],'Président de Polynésie','#FF453A',{key:'pf_zee',icon:'🌺',name:'Archipel des Cinq Archipels',desc:'+1 % Budget et +1 % Popularité tous les 2 mois.'},'h3|#CE1126|#FFFFFF|#CE1126','FR'],
['WF','Wallis-et-Futuna','wallisienne','Mata-Utu','Palais de Mata-Utu','OC','petite','Territoire Autonome',1.30,'Polynésie / Pêche / Pacifique','monarchie','876',[-176.17,-13.28],false,[],['FJ','WS','TO','FR'],[66,52,54,54,20],'Roi Coutumier & Administrateur','#FF453A',{key:'wf_poly',icon:'🌊',name:'Carrefour Polynésien',desc:'+1 % Popularité tous les 2 mois.'},'canton|#ED2939|#ED2939|#002395|#FFFFFF','FR'],
['GU','Guam','guamienne','Hagåtña','Adelup','OC','petite','Base Stratégique',1.20,'Base Aéronavale / Pacifique Ouest','droite','316',[144.75,13.48],false,[],['MP','FM','PW','JP','US'],[64,64,64,64,48],'Gouverneur de Guam','#0A84FF',{key:'gu_base',icon:'✈️',name:'Forteresse Aéronavale du Pacifique',desc:'+1 % Armée/mois et défense insulaire +18 %.'},'disk|#002868|#BF0A30','US'],
['AS','Samoa américaines','samoane-américaine','Pago Pago','Fale Laumei','OC','petite','Territoire Autonome',1.30,'Port en Eau Profonde / Pêche','centre','016',[-170.70,-14.28],false,[],['WS','TO','NU','US'],[66,56,58,56,26],'Gouverneur des Samoa amér.','#0A84FF',{key:'as_port',icon:'⚓',name:'Port de Pago Pago',desc:'+1 % Budget tous les 2 mois.'},'chev|#002868|#FFFFFF|#BF0A30|#FFFFFF','US'],
['MP','Îles Mariannes du Nord','mariannaise','Saipan','Capitol Hill','OC','petite','Territoire Autonome',1.28,'Pacifique Ouest / Tourisme / Naval','centre','580',[145.75,15.19],false,[],['GU','JP','FM','US'],[64,58,60,58,28],'Gouverneur des Mariannes','#5AC8FA',{key:'mp_pac',icon:'🏝️',name:'Chaîne des Mariannes',desc:'+1 % PIB tous les 2 mois.'},'disk|#0066B3|#FFFFFF','US'],
['CK','Îles Cook','cookienne','Avarua','Government Building','OC','petite','Territoire Autonome',1.28,'Nodules Polymétalliques / Tourisme','centre','184',[-159.78,-21.21],false,[],['PF','NU','NZ','TO'],[70,60,62,62,20],'Premier ministre des Îles Cook','#0A84FF',{key:'ck_nod',icon:'💎',name:'Nodules des Grands Fonds',desc:'+1 % Budget et +1 % PIB tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#FFFFFF','NZ'],
['NU','Niue','niuéenne','Alofi','Fale Fono','OC','petite','Territoire Autonome',1.32,'Pacifique Sud / Domaine .nu / Pêche','centre','570',[-169.92,-19.05],false,[],['TO','AS','CK','NZ'],[70,54,58,56,18],'Premier ministre de Niue','#FFD60A',{key:'nu_rock',icon:'🪨',name:'Rocher de Polynésie',desc:'+1 % Popularité tous les 2 mois.'},'canton|#FEDD00|#FEDD00|#012169|#CF142B','NZ'],
['TK','Tokelau','tokelauane','Nukunonu','General Fono','OC','petite','Territoire Autonome',1.32,'Solaire 100 % / Domaine .tk / Pêche','centre','772',[-171.85,-9.20],false,[],['WS','AS','TV','NZ'],[72,52,54,56,16],'Ulu-o-Tokelau','#0A84FF',{key:'tk_sol',icon:'☀️',name:'Atolls 100 % Solaires',desc:'+1 % Budget tous les 2 mois.'},'diag|#00247D|#00247D|#FED100|#FFFFFF','NZ'],
['NF','Île Norfolk','norfolkaise','Kingston','Old Military Barracks','OC','petite','Territoire Autonome',1.30,'Mer de Tasman / Patrimoine / ZEE','centre','574',[167.96,-29.06],false,[],['AU','NZ','NC'],[70,58,62,58,20],'Administrateur de Norfolk','#30D158',{key:'nf_pine',icon:'🌲',name:'Sentinelle de Mer de Tasman',desc:'+1 % Popularité tous les 2 mois.'},'v3|#007833|#FFFFFF|#007833','AU'],
['PN','Îles Pitcairn','pitcairnaise','Adamstown','Public Hall','OC','petite','Territoire Autonome',1.34,'Sanctuaire Marin Géant / Pacifique','centre','612',[-130.10,-25.07],false,[],['PF','CL','UK'],[70,50,54,54,16],'Maire de Pitcairn','#0A84FF',{key:'pn_mar',icon:'🐋',name:'Réserve Marine de Pitcairn',desc:'+1 % Rayonnement tous les 2 mois.'},'canton|#00247D|#00247D|#012169|#CF142B','UK'],
['UM','Îles mineures américaines','des îles mineures','Wake','Base de l’Atoll Wake','OC','petite','Base Stratégique',1.26,'Pacifique Central / Relais Aérien','droite','581',[166.65,19.28],false,[],['MH','MP','GU','US'],[62,56,60,62,42],'Commandant de Wake','#0A84FF',{key:'um_wake',icon:'✈️',name:'Chaîne d’Atolls Stratégiques',desc:'+1 % Armée tous les 2 mois.'},'canton|#B22234|#FFFFFF|#3C3B6E|#FFFFFF','US']
];
const EXTRA_FLAG_SPECS = Object.create(null);
const EXTRA_ROYAL_TITLES = Object.create(null);
const EXTRA_NATION_ACCENTS = Object.create(null);
[...EXTRA_50_NATIONS_SPECS, ...EXTRA_100_NATIONS_SPECS, ...EXTRA_52_TERRITORIES_SPECS].forEach(s => {
const [id, name, adj, capital, palace, continent, tier, tierLabel, warCostMult, specialty, defaultIdeology, isoNum, capLonLat, isLandlocked, landNeighbors, seaLinks, st, royalTitle, accentHex, passiveTrait, flagSpec, metropoleId] = s;
const [clon, clat] = capLonLat;
const boxW = tier === 'petite' ? 1.15 : 2.3;
const boxH = tier === 'petite' ? 0.95 : 1.7;
const fallbackBox = [
[clon - boxW, clat + boxH], [clon + boxW, clat + boxH],
[clon + boxW, clat - boxH], [clon - boxW, clat - boxH]
];
COUNTRIES_DEF.push({
id, name, adj, capital, palace, continent, tier, tierLabel, warCostMult, specialty,
metropoleId: metropoleId || null,
titleDefault: metropoleId ? `${royalTitle} · ${name}` : `Président · ${name}`,
desc: `${name} (${capital}) — ${metropoleId ? 'territoire autonome' : 'puissance'} ${continent === 'EU' ? 'européenne' : continent === 'AF' ? 'africaine' : continent === 'ME' ? 'moyen-orientale' : continent === 'AS' ? 'asiatique' : continent === 'OC' ? 'océanienne' : 'américaine'} spécialisée en ${specialty}.`,
passiveTrait,
defaultIdeology,
isoNum,
capLonLat,
baseStats: { pop: st[0], pib: st[1], pouv: st[2], bud: st[3], arm: st[4] },
isLandlocked,
landNeighbors: [...landNeighbors],
seaLinks: [...seaLinks],
neighbors: [...new Set([...landNeighbors, ...seaLinks])],
capXY: projectLonLat(clon, clat),
flagXY: projectLonLat(clon, clat),
label: projectLonLat(clon, clat),
polys: [fallbackBox.map(p => projectLonLat(p[0], p[1]))]
});
EXTRA_ROYAL_TITLES[id] = royalTitle;
EXTRA_NATION_ACCENTS[id] = accentHex;
EXTRA_FLAG_SPECS[id] = flagSpec;
const cZone = CONTINENTS_DEF.find(c => c.id === continent);
if (cZone && !cZone.nations.includes(id)) {
cZone.nations.push(id);
}
});
(function syncContinentUnlockDescriptions() {
const rulesMap = {
NA: n => `Contrôler, vassaliser ou allier au moins ${Math.max(10, Math.round(n * 0.36))} des ${n} États & territoires d’Amérique du Nord et Caraïbes.`,
SA: n => `Contrôler/allier au moins ${Math.max(6, Math.round(n * 0.42))} des ${n} États & territoires sud-américains, ou signer le Pacte Sud-Américain.`,
EU: n => `Contrôler, vassaliser ou allier au moins ${Math.max(20, Math.round(n * 0.36))} des ${n} États & territoires européens et caucasiens.`,
AF: n => `Contrôler/allier au moins ${Math.max(20, Math.round(n * 0.35))} des ${n} États & territoires africains, ou signer un Partenariat Africain.`,
ME: n => `Contrôler, vassaliser ou allier au moins ${Math.max(7, Math.round(n * 0.42))} des ${n} États & territoires du Moyen-Orient.`,
AS: n => `Contrôler, vassaliser ou allier au moins ${Math.max(12, Math.round(n * 0.36))} des ${n} États & territoires asiatiques.`,
OC: n => `Contrôler, vassaliser ou allier au moins ${Math.max(7, Math.round(n * 0.35))} des ${n} États & territoires d’Océanie et du Pacifique.`
};
CONTINENTS_DEF.forEach(c => {
const cnt = Array.isArray(c.nations) ? c.nations.length : 0;
if (rulesMap[c.id] && cnt > 0) c.unlockRule = rulesMap[c.id](cnt);
});
})();
const REAL_2026_BASE_STATS = {
US: [48, 90, 78, 48, 92], CN: [62, 86, 58, 64, 84], DE: [48, 78, 74, 64, 60], JP: [58, 78, 66, 40, 68],
IN: [64, 76, 42, 52, 78], UK: [46, 74, 66, 46, 72], FR: [44, 74, 66, 42, 74], IT: [52, 70, 62, 40, 66],
CA: [56, 74, 74, 54, 58], AU: [64, 74, 76, 68, 62], KR: [50, 76, 68, 66, 76], ES: [50, 68, 62, 46, 60],
NL: [62, 76, 76, 72, 56], CH: [76, 82, 88, 82, 46], SE: [66, 74, 76, 72, 60], NO: [78, 80, 84, 90, 58],
DK: [74, 76, 80, 78, 54], FI: [72, 70, 74, 62, 62], BE: [54, 70, 74, 44, 50], AT: [60, 72, 76, 58, 46],
IE: [66, 82, 80, 74, 34], PL: [54, 68, 60, 50, 70], PT: [58, 64, 58, 54, 48], GR: [52, 58, 54, 46, 62],
CZ: [60, 66, 64, 64, 50], RO: [52, 60, 56, 46, 54], HU: [50, 58, 56, 46, 48], SK: [52, 60, 58, 50, 44],
HR: [58, 60, 58, 56, 46], SI: [64, 64, 64, 60, 38], BG: [48, 54, 52, 58, 46], EE: [64, 64, 62, 66, 48],
LV: [58, 58, 58, 58, 44], LT: [60, 62, 60, 60, 46], IS: [76, 70, 80, 68, 24], LU: [76, 84, 88, 80, 30],
CY: [62, 64, 64, 62, 40], MT: [66, 66, 66, 60, 28],
RU: [58, 52, 44, 46, 84], UA: [54, 38, 36, 32, 76], BY: [44, 46, 46, 44, 56], RS: [50, 54, 48, 52, 54],
MD: [48, 44, 42, 42, 32], BA: [44, 46, 44, 48, 36], AL: [54, 50, 44, 50, 36], MK: [50, 48, 44, 46, 36],
ME: [56, 52, 48, 48, 30], XK: [52, 46, 42, 48, 34],
MC: [78, 84, 88, 86, 20], LI: [78, 84, 88, 84, 20], SM: [74, 72, 78, 72, 20], AD: [74, 70, 76, 74, 20],
VA: [72, 60, 72, 74, 18],
TR: [48, 62, 42, 48, 74], IL: [44, 72, 66, 46, 80], IR: [36, 44, 34, 42, 68], SA: [66, 74, 68, 76, 68],
AE: [74, 82, 80, 86, 64], QA: [74, 82, 84, 88, 52], KW: [66, 72, 74, 84, 48], OM: [68, 64, 64, 68, 50],
BH: [62, 66, 68, 54, 44], IQ: [44, 52, 42, 50, 56], JO: [54, 50, 44, 42, 52], EG: [46, 50, 38, 38, 68],
LB: [30, 30, 28, 24, 38], SY: [28, 24, 22, 24, 48], YE: [26, 24, 22, 24, 44], PS: [28, 26, 26, 26, 30],
SG: [80, 88, 86, 88, 62], TW: [66, 80, 70, 76, 66], ID: [62, 66, 46, 60, 64], VN: [64, 62, 46, 58, 64],
TH: [54, 60, 50, 56, 58], MY: [60, 64, 56, 56, 52], PH: [58, 58, 42, 52, 50], PK: [42, 44, 32, 34, 72],
BD: [46, 52, 36, 44, 50], LK: [48, 46, 40, 36, 44], NP: [50, 44, 34, 44, 40], KZ: [58, 62, 54, 64, 54],
UZ: [58, 54, 42, 56, 50], AZ: [58, 58, 48, 66, 56], GE: [50, 54, 46, 52, 44], AM: [52, 52, 46, 50, 46],
TM: [50, 54, 44, 64, 46], MN: [56, 50, 44, 48, 38], KH: [54, 50, 36, 50, 40], LA: [50, 44, 34, 36, 38],
BN: [72, 68, 72, 78, 36], KP: [42, 24, 20, 26, 76], MM: [28, 34, 30, 32, 54], AF: [28, 24, 22, 24, 48],
NZ: [74, 72, 72, 68, 44], PG: [46, 44, 32, 42, 28], FJ: [58, 48, 42, 46, 30],
BR: [50, 66, 46, 46, 62], MX: [56, 64, 48, 52, 52], AR: [48, 48, 38, 44, 46], CL: [58, 64, 56, 62, 56],
CO: [50, 58, 44, 48, 56], PE: [46, 56, 44, 56, 50], UY: [72, 62, 58, 60, 38], EC: [46, 50, 42, 44, 44],
PA: [56, 64, 56, 58, 26], CR: [72, 60, 54, 56, 22], DO: [60, 58, 48, 52, 36], GT: [50, 50, 38, 50, 36],
PY: [56, 52, 44, 54, 36], BO: [46, 46, 38, 38, 40], VE: [28, 30, 24, 30, 52], CU: [34, 32, 28, 28, 50],
HT: [24, 24, 22, 24, 26], JM: [56, 48, 42, 48, 30], TT: [58, 56, 54, 54, 30], BS: [66, 60, 60, 54, 26],
ZA: [46, 56, 42, 44, 52], NG: [46, 54, 32, 40, 54], MA: [60, 56, 44, 52, 58], DZ: [50, 54, 44, 56, 62],
TN: [46, 48, 42, 38, 44], LY: [34, 46, 40, 48, 46], ET: [44, 48, 30, 40, 56], KE: [52, 52, 34, 42, 48],
GH: [54, 50, 36, 38, 40], CI: [56, 54, 36, 48, 42], SN: [58, 50, 34, 44, 40], TZ: [58, 50, 32, 46, 42],
UG: [50, 46, 30, 42, 46], RW: [62, 50, 32, 48, 46], AO: [48, 50, 34, 48, 50], CM: [46, 48, 34, 46, 44],
BW: [68, 56, 50, 62, 38], NA: [62, 52, 44, 52, 36], MU: [70, 60, 56, 58, 26], SC: [70, 58, 58, 58, 24],
CV: [66, 50, 42, 48, 26], GA: [50, 52, 44, 52, 38], CD: [34, 40, 26, 36, 44], SD: [26, 24, 22, 24, 48],
SS: [28, 24, 22, 24, 38], SO: [28, 24, 22, 24, 36], CF: [30, 24, 22, 24, 32], ML: [40, 38, 28, 36, 44],
BF: [40, 38, 28, 36, 42], NE: [40, 38, 28, 36, 40], TD: [38, 38, 28, 38, 46], ER: [36, 34, 26, 34, 50],
ZW: [38, 36, 28, 34, 40], ZM: [52, 44, 30, 38, 38], MZ: [44, 40, 26, 36, 38], MG: [44, 38, 26, 38, 34],
BI: [36, 26, 24, 30, 36]
};
COUNTRIES_DEF.forEach(def => {
if (ISO_CAP_META_30[def.id]) {
def.isoNum = ISO_CAP_META_30[def.id].isoNum;
def.capLonLat = ISO_CAP_META_30[def.id].capLonLat;
}
const real26 = REAL_2026_BASE_STATS[def.id];
if (real26) {
def.baseStats = { pop: real26[0], pib: real26[1], pouv: real26[2], bud: real26[3], arm: real26[4] };
} else {
const s = def.baseStats;
if (def.continent === 'AF') {
s.pib = Math.min(s.pib, 48);
s.pouv = Math.min(s.pouv, 38);
s.bud = Math.min(s.bud, 48);
s.arm = Math.min(s.arm, 42);
} else if (def.continent === 'OC') {
s.pib = Math.min(s.pib, 46);
s.pouv = Math.min(s.pouv, 44);
s.arm = Math.min(s.arm, 28);
} else if (def.continent === 'NA' || def.continent === 'SA') {
s.pib = Math.min(s.pib, 56);
s.pouv = Math.min(s.pouv, 52);
if (def.tier === 'petite') s.arm = Math.min(s.arm, 32);
} else if (def.continent === 'AS') {
s.pib = Math.min(s.pib, 54);
s.pouv = Math.min(s.pouv, 46);
}
}
COUNTRIES_MAP[def.id] = def;
});
COUNTRIES_DEF.forEach(def => {
(def.neighbors || []).forEach(otherId => {
const other = COUNTRIES_MAP[otherId];
if (other && other.neighbors && !other.neighbors.includes(def.id)) other.neighbors.push(def.id);
});
(def.landNeighbors || []).forEach(otherId => {
const other = COUNTRIES_MAP[otherId];
if (other) {
if (other.landNeighbors && !other.landNeighbors.includes(def.id)) other.landNeighbors.push(def.id);
if (other.neighbors && !other.neighbors.includes(def.id)) other.neighbors.push(def.id);
}
});
(def.seaLinks || []).forEach(otherId => {
const other = COUNTRIES_MAP[otherId];
if (other && !other.isLandlocked && !def.isLandlocked) {
if (other.seaLinks && !other.seaLinks.includes(def.id)) other.seaLinks.push(def.id);
if (other.neighbors && !other.neighbors.includes(def.id)) other.neighbors.push(def.id);
}
});
});
function computeSinglePolyBounds(poly) {
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (let i = 0; i < poly.length; i++) {
const x = poly[i][0], y = poly[i][1];
if (x < minX) minX = x;
if (y < minY) minY = y;
if (x > maxX) maxX = x;
if (y > maxY) maxY = y;
}
return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}
function computePolyArea(poly) {
let area = 0;
for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
area += (poly[j][0] + poly[i][0]) * (poly[j][1] - poly[i][1]);
}
return Math.abs(area * 0.5);
}
function computePolyCentroid(poly) {
let sx = 0, sy = 0, n = poly.length || 1;
for (let i = 0; i < poly.length; i++) { sx += poly[i][0]; sy += poly[i][1]; }
return [sx / n, sy / n];
}
function appendPolyToPath(path, poly, close = true) {
if (!poly || poly.length < 2) return;
for (let i = 0; i < poly.length; i++) {
if (i === 0) path.moveTo(poly[i][0], poly[i][1]);
else path.lineTo(poly[i][0], poly[i][1]);
}
if (close) path.closePath();
}
function rectsOverlap(a, b, pad = 0) {
return !(a.maxX + pad < b.minX || a.minX - pad > b.maxX || a.maxY + pad < b.minY || a.minY - pad > b.maxY);
}
let CACHED_ALL_COUNTRIES_PATH = null;
let CACHED_BG_SILHOUETTES_PATH = null;
let CACHED_BG_BORDERS_PATH = null;
let CACHED_WORLD_GRID_PATH = null;
let CACHED_EQUATOR_TROPICS_PATH = null;
let CACHED_CONTINENT_MARITIME_PATH = null;
let CACHED_ALL_INTERCONT_BORDERS_PATH = null;
let CACHED_CONTINENT_DELIM_VER = -1;
let COUNTRY_CONTINENT_MAP = Object.create(null);
let ATLAS_LOADED = false;
let ATLAS_VERSION = 0;
let ATLAS_OCEAN_LABELS = [
{ text: 'OCÉAN ATLANTIQUE', xy: projectLonLat(-36, 28) },
{ text: 'ATLANTIQUE SUD', xy: projectLonLat(-15, -24) },
{ text: 'OCÉAN PACIFIQUE', xy: projectLonLat(-138, 12) },
{ text: 'PACIFIQUE OUEST', xy: projectLonLat(160, 18) },
{ text: 'OCÉAN INDIEN', xy: projectLonLat(78, -22) },
{ text: 'OCÉAN ARCTIQUE', xy: projectLonLat(5, 75.5) },
{ text: 'MER MÉDITERRANÉE', xy: projectLonLat(18, 35.4) }
];
let CACHED_EQUAL_EARTH_OUTLINE_PATH = null;
let CACHED_EE_DATELINE_PATH = null;
let CACHED_EQUATOR_PATH = null;
const EE_BAND_TOP_Y = projectLonLatUnclampedLat(0, EE_OUTLINE_LAT_MAX)[1];
const EE_BAND_BOT_Y = projectLonLatUnclampedLat(0, EE_OUTLINE_LAT_MIN)[1];
function buildGraticulePaths() {
if (!HAS_PATH2D) return;
// 1. Authentic Equal Earth curved globe silhouette (-180°..+180°, -60°..+84°) — used by minimap & reference bounds
const outline = new Path2D();
let started = false;
for (let lat = EE_OUTLINE_LAT_MAX; lat >= EE_OUTLINE_LAT_MIN; lat -= 2) {
const pt = projectLonLatUnclampedLat(-180, lat);
if (!started) { outline.moveTo(pt[0], pt[1]); started = true; }
else outline.lineTo(pt[0], pt[1]);
}
const botLeft = projectLonLatUnclampedLat(-180, EE_OUTLINE_LAT_MIN);
outline.lineTo(botLeft[0], botLeft[1]);
const botRight = projectLonLatUnclampedLat(180, EE_OUTLINE_LAT_MIN);
outline.lineTo(botRight[0], botRight[1]);
for (let lat = EE_OUTLINE_LAT_MIN; lat <= EE_OUTLINE_LAT_MAX; lat += 2) {
const pt = projectLonLatUnclampedLat(180, lat);
outline.lineTo(pt[0], pt[1]);
}
const topRight = projectLonLatUnclampedLat(180, EE_OUTLINE_LAT_MAX);
outline.lineTo(topRight[0], topRight[1]);
outline.closePath();
CACHED_EQUAL_EARTH_OUTLINE_PATH = outline;

// 1b. Subtle curved Equal Earth ±180° International Date Line meridians (no hard walls)
const dateLine = new Path2D();
for (const edgeLon of [-180, 180]) {
let dlFirst = true;
for (let lat = EE_OUTLINE_LAT_MAX; lat >= EE_OUTLINE_LAT_MIN; lat -= 3) {
const pt = projectLonLatUnclampedLat(edgeLon, lat);
if (dlFirst) { dateLine.moveTo(pt[0], pt[1]); dlFirst = false; }
else dateLine.lineTo(pt[0], pt[1]);
}
const dlEnd = projectLonLatUnclampedLat(edgeLon, EE_OUTLINE_LAT_MIN);
dateLine.lineTo(dlEnd[0], dlEnd[1]);
}
CACHED_EE_DATELINE_PATH = dateLine;

// 2. Curved Equal Earth meridians every 30° & full-width seamless parallels across infinite wrap
const gridPath = new Path2D();
for (let lon = -150; lon <= 150; lon += 30) {
let first = true;
for (let lat = EE_OUTLINE_LAT_MAX; lat >= EE_OUTLINE_LAT_MIN; lat -= 4) {
const pt = projectLonLatUnclampedLat(lon, lat);
if (first) { gridPath.moveTo(pt[0], pt[1]); first = false; }
else gridPath.lineTo(pt[0], pt[1]);
}
const endPt = projectLonLatUnclampedLat(lon, EE_OUTLINE_LAT_MIN);
gridPath.lineTo(endPt[0], endPt[1]);
}
for (const lat of [-30, 30, 60]) {
const yLat = projectLonLatUnclampedLat(0, lat)[1];
gridPath.moveTo(0, yLat);
gridPath.lineTo(LOGICAL_W, yLat);
}
CACHED_WORLD_GRID_PATH = gridPath;

// 3. Dedicated full-width Equator line & Tropics / Arctic Circle (unbroken across infinite horizontal scroll)
const eqOnlyPath = new Path2D();
const eqY = projectLonLatUnclampedLat(0, 0)[1];
eqOnlyPath.moveTo(0, eqY);
eqOnlyPath.lineTo(LOGICAL_W, eqY);
CACHED_EQUATOR_PATH = eqOnlyPath;

const tropPath = new Path2D();
for (const lat of [-23.44, 23.44, 66.56]) {
const yLat = projectLonLatUnclampedLat(0, lat)[1];
tropPath.moveTo(0, yLat);
tropPath.lineTo(LOGICAL_W, yLat);
}
CACHED_EQUATOR_TROPICS_PATH = tropPath;
}
let HIT_ORDER_IDS = [];
let HIT_COMPACT_IDS = [];
let HIT_COMPACT_SET = new Set();
const SPATIAL_GRID_COLS = 56;
const SPATIAL_GRID_ROWS = 28;
const SPATIAL_CELL_W = LOGICAL_W / SPATIAL_GRID_COLS;
const SPATIAL_CELL_H = LOGICAL_H / SPATIAL_GRID_ROWS;
let SPATIAL_POLY_GRID = null;
let SPATIAL_COMPACT_GRID = null;
let STRAIT_RIPARIAN_SET = null;
const MERGED_BORDER_PATH_CACHE = new Map();
const _warAxisCache = new Map();
function buildMicroStateHexPoly(lonLat, radiusLogical = 2.7) {
const [cx, cy] = projectLonLat(lonLat[0], lonLat[1]);
const pts = [];
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3 - Math.PI / 6;
pts.push([Math.round((cx + Math.cos(a) * radiusLogical) * 10) / 10, Math.round((cy + Math.sin(a) * radiusLogical) * 10) / 10]);
}
return pts;
}
function buildSpatialHitGrids() {
const totalCells = SPATIAL_GRID_COLS * SPATIAL_GRID_ROWS;
const polyGrid = new Array(totalCells);
const compactGrid = new Array(totalCells);
for (let i = 0; i < HIT_ORDER_IDS.length; i++) {
const id = HIT_ORDER_IDS[i];
const def = COUNTRIES_MAP[id];
if (!def || !def._polyBounds) continue;
for (let p = 0; p < def._polyBounds.length; p++) {
const pb = def._polyBounds[p];
if (!pb) continue;
const c0 = Math.max(0, Math.min(SPATIAL_GRID_COLS - 1, Math.floor(pb.minX / SPATIAL_CELL_W)));
const c1 = Math.max(0, Math.min(SPATIAL_GRID_COLS - 1, Math.floor(pb.maxX / SPATIAL_CELL_W)));
const r0 = Math.max(0, Math.min(SPATIAL_GRID_ROWS - 1, Math.floor(pb.minY / SPATIAL_CELL_H)));
const r1 = Math.max(0, Math.min(SPATIAL_GRID_ROWS - 1, Math.floor(pb.maxY / SPATIAL_CELL_H)));
const entry = { id, def, polyIdx: p, pb };
for (let r = r0; r <= r1; r++) {
const rowOff = r * SPATIAL_GRID_COLS;
for (let c = c0; c <= c1; c++) {
const idx = rowOff + c;
if (!polyGrid[idx]) polyGrid[idx] = [entry];
else polyGrid[idx].push(entry);
}
}
}
}
for (let i = 0; i < HIT_COMPACT_IDS.length; i++) {
const id = HIT_COMPACT_IDS[i];
const def = COUNTRIES_MAP[id];
if (!def || !def.capXY) continue;
const cc = Math.max(0, Math.min(SPATIAL_GRID_COLS - 1, Math.floor(wrapLogicalX(def.capXY[0]) / SPATIAL_CELL_W)));
const cr = Math.max(0, Math.min(SPATIAL_GRID_ROWS - 1, Math.floor(def.capXY[1] / SPATIAL_CELL_H)));
for (let dr = -1; dr <= 1; dr++) {
const rr = cr + dr;
if (rr < 0 || rr >= SPATIAL_GRID_ROWS) continue;
const rowOff = rr * SPATIAL_GRID_COLS;
for (let dc = -1; dc <= 1; dc++) {
const ccc = (cc + dc + SPATIAL_GRID_COLS) % SPATIAL_GRID_COLS;
const idx = rowOff + ccc;
if (!compactGrid[idx]) compactGrid[idx] = [id];
else compactGrid[idx].push(id);
}
}
}
SPATIAL_POLY_GRID = polyGrid;
SPATIAL_COMPACT_GRID = compactGrid;
}
function rebuildGeometryCaches(useProjectedCoords = false) {
MERGED_BORDER_PATH_CACHE.clear();
_warAxisCache.clear();
CACHED_ALL_COUNTRIES_PATH = HAS_PATH2D ? new Path2D() : null;
COUNTRIES_DEF.forEach(def => {
COUNTRIES_MAP[def.id] = def;
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
def._polyBounds = [];
def._polyPaths = HAS_PATH2D ? [] : null;
def._path = HAS_PATH2D ? new Path2D() : null;
if (useProjectedCoords && def.capLonLat) {
def.capXY = projectLonLat(def.capLonLat[0], def.capLonLat[1]);
}
let bestPolyIdx = 0;
let bestScore = -Infinity;
let mainArea = 1;
def.polys.forEach((poly, idx) => {
const b = computeSinglePolyBounds(poly);
poly._bounds = b;
def._polyBounds.push(b);
if (b.minX < minX) minX = b.minX;
if (b.minY < minY) minY = b.minY;
if (b.maxX > maxX) maxX = b.maxX;
if (b.maxY > maxY) maxY = b.maxY;
const area = computePolyArea(poly);
const cx = (b.minX + b.maxX) * 0.5;
const cy = (b.minY + b.maxY) * 0.5;
const distToCap = def.capXY ? Math.hypot(shortestWrappedDeltaX(def.capXY[0], cx), cy - def.capXY[1]) : 0;
const score = area / (1 + distToCap * 0.045);
if (score > bestScore) { bestScore = score; bestPolyIdx = idx; mainArea = Math.max(0.5, area); }
if (HAS_PATH2D) {
const p = new Path2D();
appendPolyToPath(p, poly, true);
def._polyPaths.push(p);
appendPolyToPath(def._path, poly, true);
appendPolyToPath(CACHED_ALL_COUNTRIES_PATH, poly, true);
}
});
def._bounds = { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
def._mainPolyIdx = bestPolyIdx;
def._mainBounds = def._polyBounds[bestPolyIdx] || def._bounds;
def._mainArea = mainArea;
def._isMicroState = (def._mainBounds.w < 9 && def._mainBounds.h < 9) || def.tierLabel === 'Micro-État';
if (useProjectedCoords && def.polys[bestPolyIdx]) {
const mb = def._mainBounds;
const c = computePolyCentroid(def.polys[bestPolyIdx]);
const fx = mb.minX + mb.w * 0.5;
const fy = mb.minY + mb.h * 0.5;
let anchorX = fx * 0.65 + c[0] * 0.35;
let anchorY = fy * 0.65 + c[1] * 0.35;
if (def.id === 'RU') { anchorX = projectLonLat(86, 61)[0]; anchorY = projectLonLat(86, 61)[1]; }
else if (def.id === 'US') { anchorX = projectLonLat(-99, 39.5)[0]; anchorY = projectLonLat(-99, 39.5)[1]; }
else if (def.id === 'CA') { anchorX = projectLonLat(-104, 57)[0]; anchorY = projectLonLat(-104, 57)[1]; }
else if (def.id === 'NO') { anchorX = projectLonLat(9.5, 61.5)[0]; anchorY = projectLonLat(9.5, 61.5)[1]; }
else if (def.id === 'CL') { anchorX = projectLonLat(-71.2, -33.5)[0]; anchorY = projectLonLat(-71.2, -33.5)[1]; }
else if (def.id === 'ID') { anchorX = projectLonLat(113.5, -1.5)[0]; anchorY = projectLonLat(113.5, -1.5)[1]; }
else if (def.id === 'JP') { anchorX = projectLonLat(138.2, 36.2)[0]; anchorY = projectLonLat(138.2, 36.2)[1]; }
def.flagXY = [Math.round(anchorX * 10) / 10, Math.round(anchorY * 10) / 10];
}
});
HIT_ORDER_IDS = [...COUNTRIES_DEF]
.sort((a, b) => (a._mainArea || 0) - (b._mainArea || 0))
.map(d => d.id);
HIT_COMPACT_IDS = HIT_ORDER_IDS.filter(id => {
const d = COUNTRIES_MAP[id];
return d && (d._isMicroState || (d._mainArea || 0) < 165);
});
if (HIT_COMPACT_IDS.length < 95) {
HIT_COMPACT_IDS = HIT_ORDER_IDS.slice(0, Math.min(130, HIT_ORDER_IDS.length));
}
HIT_COMPACT_SET = new Set(HIT_COMPACT_IDS);
buildSpatialHitGrids();
COUNTRY_CONTINENT_MAP = Object.create(null);
CACHED_CONTINENT_DELIM_VER = -1;
CACHED_ALL_INTERCONT_BORDERS_PATH = null;
CONTINENTS_DEF.forEach(c => {
CONTINENTS_MAP[c.id] = c;
c._delimVer = -1;
c._landFillPath = null;
c._outerBorderPath = null;
c._interContBorderPath = null;
c._landBounds = null;
if (Array.isArray(c.nations)) {
for (let ni = 0; ni < c.nations.length; ni++) {
COUNTRY_CONTINENT_MAP[c.nations[ni]] = c.id;
}
}
if (c.labelLonLat) {
c.labelXY = projectLonLat(c.labelLonLat[0], c.labelLonLat[1]);
}
if (Array.isArray(c.hitLonLat) && c.hitLonLat.length >= 3) {
c.hitPoly = c.hitLonLat.map(([lon, lat]) => projectLonLat(lon, lat));
}
if (c.hitPoly && c.hitPoly.length >= 3) {
c._hitBounds = computeSinglePolyBounds(c.hitPoly);
if (HAS_PATH2D) {
c._hitPath = new Path2D();
appendPolyToPath(c._hitPath, c.hitPoly, true);
}
}
});
CACHED_CONTINENT_MARITIME_PATH = HAS_PATH2D ? new Path2D() : null;
if (HAS_PATH2D && CACHED_CONTINENT_MARITIME_PATH && Array.isArray(CONTINENT_MARITIME_DIVIDERS)) {
for (let di = 0; di < CONTINENT_MARITIME_DIVIDERS.length; di++) {
const seg = CONTINENT_MARITIME_DIVIDERS[di];
if (!seg || seg.length < 2) continue;
const projected = seg.map(([lon, lat]) => projectLonLat(lon, lat));
appendPolyToPath(CACHED_CONTINENT_MARITIME_PATH, projected, false);
}
}
const ripSet = new Set();
STRAITS_DEF.forEach(s => {
STRAITS_MAP[s.id] = s;
if (s.lonLat) {
s.xy = projectLonLat(s.lonLat[0], s.lonLat[1]);
}
if (Array.isArray(s.riparians)) {
for (let ri = 0; ri < s.riparians.length; ri++) ripSet.add(s.riparians[ri]);
}
});
if (typeof CONTINENTAL_COUNCILS !== 'undefined') {
const councilCenters = {
union_africaine: [20, 4],
conseil_europe: [14, 51],
oea: [-78, 8],
dialogue_asiatique: [94, 34],
forum_pacifique: [145, -24]
};
CONTINENTAL_COUNCILS.forEach(cc => {
if (councilCenters[cc.id]) {
cc.shockXY = projectLonLat(councilCenters[cc.id][0], councilCenters[cc.id][1]);
}
});
}
STRAIT_RIPARIAN_SET = ripSet;
CACHED_BG_SILHOUETTES_PATH = HAS_PATH2D ? new Path2D() : null;
if (HAS_PATH2D) {
BG_SILHOUETTES.forEach(poly => appendPolyToPath(CACHED_BG_SILHOUETTES_PATH, poly, true));
}
CACHED_BG_BORDERS_PATH = HAS_PATH2D ? new Path2D() : null;
if (HAS_PATH2D) {
BG_BORDERS.forEach(line => appendPolyToPath(CACHED_BG_BORDERS_PATH, line, false));
}
buildGraticulePaths();
rebuildInfraGeometry();
if (typeof markMapDirty === 'function') markMapDirty();
}
// Align legacy Miller hand-coded fallback geometry (19 non-EU base nations + BG silhouettes/borders)
// to Equal Earth at startup so frame 0 and offline mode match the Equal Earth projection 1:1.
(function alignLegacyFallbackToEqualEarth() {
const legacyIds = new Set(['US','CA','MX','BR','AR','MA','DZ','EG','ZA','TR','RU','CN','JP','KR','IN','IL','AU','PK','IR']);
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
if (!legacyIds.has(def.id)) continue;
if (Array.isArray(def.polys)) {
def.polys = def.polys.map(poly => poly._eeProjected ? poly : poly.map(([x, y]) => _legacyMillerToEqualEarth(x, y)));
}
if (def.capLonLat) {
def.capXY = projectLonLat(def.capLonLat[0], def.capLonLat[1]);
} else if (Array.isArray(def.capXY) && def.capXY.length >= 2) {
def.capXY = _legacyMillerToEqualEarth(def.capXY[0], def.capXY[1]);
}
if (Array.isArray(def.flagXY) && def.flagXY.length >= 2) {
def.flagXY = _legacyMillerToEqualEarth(def.flagXY[0], def.flagXY[1]);
}
}
for (let i = 0; i < BG_SILHOUETTES.length; i++) {
const poly = BG_SILHOUETTES[i];
if (poly && !poly._eeProjected) {
BG_SILHOUETTES[i] = poly.map(([x, y]) => _legacyMillerToEqualEarth(x, y));
}
}
for (let i = 0; i < BG_BORDERS.length; i++) {
const line = BG_BORDERS[i];
if (line && !line._eeProjected) {
BG_BORDERS[i] = line.map(([x, y]) => _legacyMillerToEqualEarth(x, y));
}
}
})();
rebuildGeometryCaches(false);
function simplifyProjectedRing(pts, eps = 0.44) {
if (!pts || pts.length <= 5) return pts;
const sqEps = eps * eps;
const keep = new Uint8Array(pts.length);
keep[0] = 1;
keep[pts.length - 1] = 1;
const stack = [[0, pts.length - 1]];
while (stack.length > 0) {
const [start, end] = stack.pop();
if (end - start <= 1) continue;
const ax = pts[start][0], ay = pts[start][1];
const bx = pts[end][0], by = pts[end][1];
const dx = bx - ax, dy = by - ay;
const lenSq = dx * dx + dy * dy;
let maxDistSq = -1;
let maxIdx = -1;
for (let i = start + 1; i < end; i++) {
const px = pts[i][0], py = pts[i][1];
let distSq;
if (lenSq === 0) {
distSq = (px - ax) * (px - ax) + (py - ay) * (py - ay);
} else {
const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
const projX = ax + t * dx, projY = ay + t * dy;
distSq = (px - projX) * (px - projX) + (py - projY) * (py - projY);
}
if (distSq > maxDistSq) { maxDistSq = distSq; maxIdx = i; }
}
if (maxDistSq > sqEps && maxIdx !== -1) {
keep[maxIdx] = 1;
stack.push([start, maxIdx], [maxIdx, end]);
}
}
const out = [];
for (let i = 0; i < pts.length; i++) {
if (keep[i]) out.push(pts[i]);
}
return out.length >= 3 ? out : pts;
}
function clipPolyLonHalfPlane(poly, boundX, keepGreater) {
if (!poly || poly.length < 3) return [];
const out = [];
const n = poly.length;
for (let i = 0; i < n; i++) {
const curr = poly[i];
const prev = poly[(i + n - 1) % n];
const currIn = keepGreater ? (curr[0] >= boundX) : (curr[0] <= boundX);
const prevIn = keepGreater ? (prev[0] >= boundX) : (prev[0] <= boundX);
if (currIn !== prevIn) {
const dx = curr[0] - prev[0];
const t = Math.abs(dx) > 1e-9 ? (boundX - prev[0]) / dx : 0.5;
out.push([boundX, prev[1] + t * (curr[1] - prev[1])]);
}
if (currIn) out.push(curr);
}
return out;
}
function projectGeoRing(ring, simplifyEps = 0.44) {
if (!ring || ring.length < 3) return [];
const srcLen = (ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1])
? ring.length - 1
: ring.length;
if (srcLen < 3) return [];
const unwrapped = new Array(srcLen);
let prevLon = ring[0][0];
let minULon = prevLon;
let maxULon = prevLon;
let hasValidLat = false;
for (let i = 0; i < srcLen; i++) {
let lon = ring[i][0];
const rawLat = ring[i][1];
if (rawLat >= -58.5) hasValidLat = true;
const lat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, rawLat));
if (i > 0) {
while (lon - prevLon > 180) lon -= 360;
while (lon - prevLon < -180) lon += 360;
}
prevLon = lon;
if (lon < minULon) minULon = lon;
if (lon > maxULon) maxULon = lon;
unwrapped[i] = [lon, lat];
}
if (!hasValidLat) return [];
const rawSegments = [];
if (minULon >= -180 && maxULon <= 180) {
const pts = new Array(srcLen);
for (let i = 0; i < srcLen; i++) {
pts[i] = projectLonLat(unwrapped[i][0], unwrapped[i][1]);
}
rawSegments.push(pts);
} else {
const kMin = Math.floor((minULon + 180) / 360);
const kMax = Math.floor((maxULon + 180) / 360);
for (let k = kMin; k <= kMax; k++) {
const bandMin = k * 360 - 180;
const bandMax = k * 360 + 180;
let clipped = clipPolyLonHalfPlane(unwrapped, bandMin, true);
if (clipped.length < 3) continue;
clipped = clipPolyLonHalfPlane(clipped, bandMax, false);
if (clipped.length < 3) continue;
const shift = k * 360;
const pts = new Array(clipped.length);
for (let j = 0; j < clipped.length; j++) {
pts[j] = projectLonLat(clipped[j][0] - shift, clipped[j][1]);
}
rawSegments.push(pts);
}
}
const out = [];
for (let i = 0; i < rawSegments.length; i++) {
const simp = simplifyEps > 0 ? simplifyProjectedRing(rawSegments[i], simplifyEps) : rawSegments[i];
if (simp.length < 3) continue;
const b = computeSinglePolyBounds(simp);
if ((b.w > 0.55 || b.h > 0.55) && b.w < LOGICAL_W * 0.72) out.push(simp);
}
return out;
}
function ringCentroidLonLat(ring) {
let sx = 0, sy = 0, n = ring.length || 1;
for (let i = 0; i < ring.length; i++) { sx += ring[i][0]; sy += ring[i][1]; }
return [sx / n, sy / n];
}
function refreshMapPresetsForAtlas() {
if (typeof MAP_PRESETS === 'undefined') return;
MAP_PRESETS.world         = { zoom: 1, panX: 0, panY: 0 };
MAP_PRESETS.europe        = { zoom: 3.25, center: projectLonLat(13.5, 51.0) };
MAP_PRESETS.africa        = { zoom: 2.10, center: projectLonLat(19.0, 2.5) };
MAP_PRESETS.middle_east   = { zoom: 3.30, center: projectLonLat(45.5, 27.5) };
MAP_PRESETS.asia          = { zoom: 2.15, center: projectLonLat(96.0, 31.0) };
MAP_PRESETS.oceania       = { zoom: 2.55, center: projectLonLat(141.0, -24.5) };
MAP_PRESETS.north_america = { zoom: 2.15, center: projectLonLat(-97.0, 41.0) };
MAP_PRESETS.south_america = { zoom: 2.25, center: projectLonLat(-60.5, -20.5) };
MAP_PRESETS.americas      = MAP_PRESETS.north_america;
}
let _atlasLoadPromise = null;
async function loadNaturalEarthAtlas(allowNetworkFetch = true) {
if (ATLAS_LOADED) return;
if (_atlasLoadPromise) return _atlasLoadPromise;
_atlasLoadPromise = _loadNaturalEarthAtlasImpl(allowNetworkFetch).finally(() => {
_atlasLoadPromise = null;
});
return _atlasLoadPromise;
}
async function _loadNaturalEarthAtlasImpl(allowNetworkFetch = true) {
const pill = document.getElementById('atlas-loading-pill');
const canFetchNet = Boolean(allowNetworkFetch) && !isEffectiveOffline();
const lowBandwidth = typeof isLowBandwidthNetwork === 'function' ? isLowBandwidthNetwork() : false;
const fetchJsonWithTimeout = async (url, timeoutMs, opts = {}, allowNetwork = true) => {
if (typeof caches !== 'undefined' && typeof caches.match === 'function') {
try {
const hit = await caches.match(url);
if (hit && hit.status === 200) {
const ctype = (hit.headers && hit.headers.get('content-type')) || '';
if (!ctype.includes('text/html')) {
const parsed = await hit.clone().json();
if (parsed && typeof parsed === 'object') return parsed;
}
}
} catch (_) {}
}
if (!allowNetwork) return null;
const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
try {
const res = await fetch(url, ctrl ? { ...opts, signal: ctrl.signal } : opts);
if (!res || res.status !== 200) return null;
const ctype = (res.headers && res.headers.get('content-type')) || '';
if (ctype.includes('text/html')) return null;
return await res.json();
} catch (_) {
return null;
} finally {
if (timer) clearTimeout(timer);
}
};
const applyTopoJsonAtlas = (world, is50m) => {
const isoToDef = Object.create(null);
COUNTRIES_DEF.forEach(d => { if (d.isoNum) isoToDef[d.isoNum] = d; });
const newPolysById = Object.create(null);
const bgPolys = [];
const bgLines = [];
const simpEps = is50m ? 0.44 : 0.16;

// Topology-preserving arc simplification: each shared TopoJSON arc is simplified ONCE in canonical
// order while preserving its exact start/end endpoints (every tripoint & coast-border junction!).
// Adjacent countries sharing arc `k` / `~k` receive bit-for-bit identical border vertices.
let topoDecodedArcs = null;
let topoProjPlayableArcs = null;
let topoProjBgArcs = null;
const rawGeoms = world && world.objects && world.objects.countries && Array.isArray(world.objects.countries.geometries)
  ? world.objects.countries.geometries
  : null;
if (rawGeoms && Array.isArray(world.arcs) && world.arcs.length > 0) {
  const tr = world.transform;
  const sx = tr && tr.scale ? tr.scale[0] : 1;
  const sy = tr && tr.scale ? tr.scale[1] : 1;
  const tx = tr && tr.translate ? tr.translate[0] : 0;
  const ty = tr && tr.translate ? tr.translate[1] : 0;
  const arcCount = world.arcs.length;
  topoDecodedArcs = new Array(arcCount);
  topoProjPlayableArcs = new Array(arcCount);
  topoProjBgArcs = new Array(arcCount);
  for (let ai = 0; ai < arcCount; ai++) {
    const rawArc = world.arcs[ai];
    const len = rawArc.length;
    const llPts = new Array(len);
    let ax = 0, ay = 0;
    let crossesAnti = false;
    let minLon = Infinity, maxLon = -Infinity;
    for (let j = 0; j < len; j++) {
      if (tr) {
        ax += rawArc[j][0];
        ay += rawArc[j][1];
        llPts[j] = [ax * sx + tx, ay * sy + ty];
      } else {
        llPts[j] = [rawArc[j][0], rawArc[j][1]];
      }
      const lon = llPts[j][0];
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (j > 0 && Math.abs(lon - llPts[j - 1][0]) > 180) crossesAnti = true;
    }
    topoDecodedArcs[ai] = llPts;
    if (crossesAnti || (minLon < -178.5 && maxLon > 178.5)) {
      topoProjPlayableArcs[ai] = null;
      topoProjBgArcs[ai] = null;
    } else {
      const projPts = new Array(len);
      for (let j = 0; j < len; j++) {
        const clampedLat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, llPts[j][1]));
        projPts[j] = projectLonLat(llPts[j][0], clampedLat);
      }
      // Simplify closed single-arc loops without collapsing to 2 points
      const isClosedLoop = len >= 4 && llPts[0][0] === llPts[len - 1][0] && llPts[0][1] === llPts[len - 1][1];
      if (isClosedLoop) {
        const openPts = projPts.slice(0, len - 1);
        const sPlay = simplifyProjectedRing(openPts, simpEps);
        const sBg = simplifyProjectedRing(openPts, simpEps * 1.35);
        topoProjPlayableArcs[ai] = sPlay.length >= 3 ? sPlay.concat([sPlay[0]]) : projPts;
        topoProjBgArcs[ai] = sBg.length >= 3 ? sBg.concat([sBg[0]]) : projPts;
      } else {
        topoProjPlayableArcs[ai] = simplifyProjectedRing(projPts, simpEps);
        topoProjBgArcs[ai] = simplifyProjectedRing(projPts, simpEps * 1.35);
      }
    }
  }
}

const decodeLonLatRingFromArcs = (arcIndices) => {
  const pts = [];
  for (let a = 0; a < arcIndices.length; a++) {
    const idx = arcIndices[a];
    const rev = idx < 0;
    const seq = topoDecodedArcs[rev ? ~idx : idx];
    if (!seq || seq.length === 0) continue;
    const startJ = pts.length > 0 ? 1 : 0;
    if (rev) {
      for (let j = seq.length - 1 - startJ; j >= 0; j--) pts.push(seq[j]);
    } else {
      for (let j = startJ; j < seq.length; j++) pts.push(seq[j]);
    }
  }
  return pts;
};

const assembleTopoProjectedRing = (arcIndices, isPlayable) => {
  const pool = isPlayable ? topoProjPlayableArcs : topoProjBgArcs;
  const pts = [];
  for (let a = 0; a < arcIndices.length; a++) {
    const idx = arcIndices[a];
    const rev = idx < 0;
    const seq = pool[rev ? ~idx : idx];
    if (!seq) return null; // antimeridian arc -> fallback to projectGeoRing clipping
    const startJ = pts.length > 0 ? 1 : 0;
    if (rev) {
      for (let j = seq.length - 1 - startJ; j >= 0; j--) pts.push(seq[j]);
    } else {
      for (let j = startJ; j < seq.length; j++) pts.push(seq[j]);
    }
  }
  if (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) {
    pts.pop();
  }
  if (pts.length < 3) return [];
  // Guard against antimeridian jump between consecutive arcs
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    if (Math.abs(p2[0] - p1[0]) > LOGICAL_W * 0.5) return null;
  }
  const b = computeSinglePolyBounds(pts);
  if ((b.w > 0.55 || b.h > 0.55) && b.w < LOGICAL_W * 0.72) return [pts];
  return [];
};

const routeTargetDef = (def, cent) => {
  let targetDef = def;
  let keepForPlayable = Boolean(targetDef);
  if (targetDef) {
    if (targetDef.id === 'FR' && (cent[0] < -10 || cent[0] > 16 || cent[1] < 39 || cent[1] > 54)) {
      if (cent[0] > -56 && cent[0] < -50 && cent[1] > 1 && cent[1] < 7) targetDef = COUNTRIES_MAP['GF'] || null;
      else if (cent[0] > 54 && cent[0] < 57 && cent[1] > -22.5 && cent[1] < -19.5) targetDef = COUNTRIES_MAP['RE'] || null;
      else if (cent[0] > 44 && cent[0] < 46.5 && cent[1] > -14 && cent[1] < -11.5) targetDef = COUNTRIES_MAP['YT'] || null;
      else if (cent[0] > -62.5 && cent[0] < -60.5 && cent[1] > 15.4 && cent[1] < 16.9) targetDef = COUNTRIES_MAP['GP'] || null;
      else if (cent[0] > -61.8 && cent[0] < -60.4 && cent[1] > 14.0 && cent[1] < 15.2) targetDef = COUNTRIES_MAP['MQ'] || null;
      else if (cent[0] > -57.5 && cent[0] < -55.0 && cent[1] > 46.0 && cent[1] < 47.6) targetDef = COUNTRIES_MAP['PM'] || null;
      else if (cent[0] > -63.0 && cent[0] < -62.7 && cent[1] > 17.8 && cent[1] < 18.0) targetDef = COUNTRIES_MAP['BL'] || null;
      else if (cent[0] > -63.5 && cent[0] < -62.5 && cent[1] > 17.7 && cent[1] < 18.3) targetDef = COUNTRIES_MAP['MF'] || null;
      else if (cent[0] > 162 && cent[0] < 169 && cent[1] > -24 && cent[1] < -19) targetDef = COUNTRIES_MAP['NC'] || null;
      else if (cent[0] > -179 && cent[0] < -175 && cent[1] > -15 && cent[1] < -12) targetDef = COUNTRIES_MAP['WF'] || null;
      else if (cent[0] > -155 && cent[0] < -134 && cent[1] > -28 && cent[1] < -7) targetDef = COUNTRIES_MAP['PF'] || null;
      else if (cent[0] > 48 && cent[0] < 78 && cent[1] < -35) targetDef = COUNTRIES_MAP['TF'] || null;
      else targetDef = null;
      keepForPlayable = Boolean(targetDef);
    } else if (targetDef.id === 'NL' && (cent[0] < 0 || cent[1] < 48)) {
      if (cent[0] > -69 && cent[0] < -67.5 && cent[1] > 11.5 && cent[1] < 13) targetDef = COUNTRIES_MAP['BQ'] || null;
      else if (cent[0] > -70.5 && cent[0] < -69.5 && cent[1] > 12.2 && cent[1] < 12.9) targetDef = COUNTRIES_MAP['AW'] || null;
      else if (cent[0] > -69.5 && cent[0] < -68.5 && cent[1] > 11.9 && cent[1] < 12.6) targetDef = COUNTRIES_MAP['CW'] || null;
      else if (cent[0] > -63.4 && cent[0] < -62.9 && cent[1] > 17.9 && cent[1] < 18.2) targetDef = COUNTRIES_MAP['SX'] || null;
      else targetDef = null;
      keepForPlayable = Boolean(targetDef);
    } else if (targetDef.id === 'NO' && cent[1] > 73) {
      targetDef = COUNTRIES_MAP['SJ'] || null;
      keepForPlayable = Boolean(targetDef);
    } else if (targetDef.id === 'US' && cent[0] > 0) {
      keepForPlayable = false;
    }
  }
  return { targetDef, keepForPlayable };
};

const resolveDefForFeature = (rawIdVal, props) => {
  const rawId = rawIdVal != null ? String(rawIdVal).trim() : '';
  const iso = rawId ? rawId.padStart(3, '0') : '';
  if (iso === '010') return { skip: true, def: null };
  let def = iso ? (isoToDef[iso] || null) : null;
  if (!def && props && props.name) {
    const fname = String(props.name).trim();
    if (fname === 'Kosovo') def = COUNTRIES_MAP['XK'] || null;
    else if (fname === 'Somaliland') def = COUNTRIES_MAP['XS'] || null;
    else if (fname === 'N. Cyprus' || fname === 'Northern Cyprus') def = COUNTRIES_MAP['XC'] || null;
    else if (fname === 'W. Sahara' || fname === 'Western Sahara') def = COUNTRIES_MAP['EH'] || null;
    else if (fname === 'Taiwan') def = COUNTRIES_MAP['TW'] || null;
    else if (fname === 'Palestine') def = COUNTRIES_MAP['PS'] || null;
  }
  return { skip: false, def };
};

if (rawGeoms && topoDecodedArcs) {
  for (let gi = 0; gi < rawGeoms.length; gi++) {
    const geom = rawGeoms[gi];
    if (!geom || !geom.arcs) continue;
    const { skip, def } = resolveDefForFeature(geom.id, geom.properties);
    if (skip) continue;
    const rawPolys = geom.type === 'Polygon' ? [geom.arcs] : (geom.type === 'MultiPolygon' ? geom.arcs : []);
    for (let pi = 0; pi < rawPolys.length; pi++) {
      const outerArcIndices = rawPolys[pi][0];
      if (!outerArcIndices || outerArcIndices.length === 0) continue;
      const outerRingLL = decodeLonLatRingFromArcs(outerArcIndices);
      if (outerRingLL.length < 3) continue;
      const cent = ringCentroidLonLat(outerRingLL);
      if (cent[1] < -57.5) continue;
      const { targetDef, keepForPlayable } = routeTargetDef(def, cent);
      let projected = assembleTopoProjectedRing(outerArcIndices, keepForPlayable);
      if (projected === null) {
        projected = projectGeoRing(outerRingLL, keepForPlayable ? simpEps * 0.72 : simpEps * 1.15);
      }
      if (!projected || !projected.length) continue;
      if (keepForPlayable && targetDef) {
        if (!newPolysById[targetDef.id]) newPolysById[targetDef.id] = [];
        for (const p of projected) newPolysById[targetDef.id].push(p);
      } else {
        for (const p of projected) {
          bgPolys.push(p);
          bgLines.push(p);
        }
      }
    }
  }
} else {
  const geo = window.topojson.feature(world, world.objects.countries);
  for (const feat of geo.features) {
    if (!feat || !feat.geometry) continue;
    const { skip, def } = resolveDefForFeature(feat.id, feat.properties);
    if (skip) continue;
    const geom = feat.geometry;
    const rawPolys = geom.type === 'Polygon' ? [geom.coordinates] : (geom.type === 'MultiPolygon' ? geom.coordinates : []);
    for (const polyCoords of rawPolys) {
      const outerRing = polyCoords[0];
      if (!outerRing || outerRing.length < 3) continue;
      const cent = ringCentroidLonLat(outerRing);
      if (cent[1] < -57.5) continue;
      const { targetDef, keepForPlayable } = routeTargetDef(def, cent);
      const projected = projectGeoRing(outerRing, keepForPlayable ? simpEps : simpEps * 1.35);
      if (!projected.length) continue;
      if (keepForPlayable && targetDef) {
        if (!newPolysById[targetDef.id]) newPolysById[targetDef.id] = [];
        for (const p of projected) newPolysById[targetDef.id].push(p);
      } else {
        for (const p of projected) {
          bgPolys.push(p);
          bgLines.push(p);
        }
      }
    }
  }
}
let matched = 0;
COUNTRIES_DEF.forEach(def => {
if (Object.isFrozen(def)) return;
const np = newPolysById[def.id];
if (np && np.length > 0) {
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (let i = 0; i < np.length; i++) {
const b = computeSinglePolyBounds(np[i]);
if (b.minX < minX) minX = b.minX;
if (b.minY < minY) minY = b.minY;
if (b.maxX > maxX) maxX = b.maxX;
if (b.maxY > maxY) maxY = b.maxY;
}
if ((maxX - minX) < 2.5 && (maxY - minY) < 2.5 && def.capLonLat) {
def.polys = [buildMicroStateHexPoly(def.capLonLat, 2.7)];
} else {
def.polys = np;
}
matched++;
} else if (def.capLonLat) {
def.polys = [buildMicroStateHexPoly(def.capLonLat, 2.8)];
}
});
if (matched >= 140) {
BG_SILHOUETTES = bgPolys;
BG_BORDERS.length = 0;
for (let i = 0; i < bgLines.length; i++) BG_BORDERS.push(bgLines[i]);
rebuildGeometryCaches(true);
if (typeof rebuildMaritimeGraph === 'function') rebuildMaritimeGraph();
refreshMapPresetsForAtlas();
ATLAS_LOADED = true;
ATLAS_VERSION++;
if (typeof markMapDirty === 'function') markMapDirty();
return true;
}
return false;
};
try {
if (typeof window.topojson === 'undefined' && canFetchNet) {
let waitMs = 0;
while (typeof window.topojson === 'undefined' && waitMs < 4000) {
await new Promise(r => setTimeout(r, 80));
waitMs += 80;
}
}
if (typeof window.topojson === 'undefined') throw new Error('topojson-client indisponible');
const openAtlasDB = () => new Promise(resolve => {
if (typeof indexedDB === 'undefined') { resolve(null); return; }
try {
const req = indexedDB.open('hegemonie2026_atlas_cache_v1', 1);
req.onupgradeneeded = () => {
const db = req.result;
if (!db.objectStoreNames.contains('atlas')) db.createObjectStore('atlas');
};
req.onsuccess = () => {
const db = req.result;
db.onversionchange = () => { try { db.close(); } catch (_) {} };
resolve(db);
};
req.onerror = () => resolve(null);
req.onblocked = () => resolve(null);
} catch (_) { resolve(null); }
});
const readCachedAtlas = async key => {
const db = await openAtlasDB();
if (!db) return null;
return new Promise(resolve => {
let settled = false;
const finish = (val) => {
if (settled) return;
settled = true;
try { db.close(); } catch (_) {}
resolve(val);
};
try {
const tx = db.transaction('atlas', 'readonly');
const req = tx.objectStore('atlas').get(key);
req.onsuccess = () => finish(req.result || null);
req.onerror = () => finish(null);
tx.onabort = () => finish(null);
} catch (_) { finish(null); }
});
};
const writeCachedAtlas = async (key, data) => {
const db = await openAtlasDB();
if (!db) return;
return new Promise(resolve => {
let settled = false;
const finish = () => {
if (settled) return;
settled = true;
try { db.close(); } catch (_) {}
resolve();
};
try {
const tx = db.transaction('atlas', 'readwrite');
tx.objectStore('atlas').put(data, key);
tx.oncomplete = finish;
tx.onerror = finish;
tx.onabort = finish;
} catch (_) { finish(); }
});
};

// 1) Instant 0-byte IndexedDB or Cache Storage hit (50m HD if previously cached)
let cached50 = await readCachedAtlas('countries-50m-v2');
if (!(cached50 && cached50.objects && cached50.objects.countries)) {
const cache50 = await fetchJsonWithTimeout('/atlas/countries-50m.json', 2500, {}, false);
if (cache50 && cache50.objects && cache50.objects.countries) {
cached50 = cache50;
writeCachedAtlas('countries-50m-v2', cached50);
}
}
if (cached50 && cached50.objects && cached50.objects.countries) {
applyTopoJsonAtlas(cached50, true);
if (typeof freezeStaticGameData === 'function') freezeStaticGameData(true);
if (pill) pill.classList.add('hidden');
return;
}

// 2) Fast 110m path (checks IndexedDB, then Cache Storage even offline, then network)
let world110 = await readCachedAtlas('countries-110m-v2');
if (!(world110 && world110.objects && world110.objects.countries)) {
const local110 = await fetchJsonWithTimeout('/atlas/countries-110m.json', 10000, {}, canFetchNet);
if (local110 && local110.objects && local110.objects.countries) {
world110 = local110;
writeCachedAtlas('countries-110m-v2', world110);
} else if (canFetchNet) {
const cdnUrls110 = [
'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
'https://unpkg.com/world-atlas@2/countries-110m.json'
];
for (const url of cdnUrls110) {
const remote110 = await fetchJsonWithTimeout(url, 7000, { mode: 'cors' }, true);
if (remote110 && remote110.objects && remote110.objects.countries) {
world110 = remote110;
writeCachedAtlas('countries-110m-v2', world110);
break;
}
}
}
}

let loadedAny = false;
if (world110 && world110.objects && world110.objects.countries) {
loadedAny = applyTopoJsonAtlas(world110, false);
if (pill) pill.classList.add('hidden');
}

// 3) On 3G / 2G / Save-Data or offline: stop here (never waste cellular data on 739 KB 50m file)
if (lowBandwidth || !canFetchNet) {
if (!loadedAny) throw new Error('Atlas Natural Earth inaccessible');
if (typeof freezeStaticGameData === 'function') freezeStaticGameData(true);
return;
}

// 4) On 4G / Wi-Fi: silently upgrade to higher-detail 50m coastlines in background
const upgradeTo50m = async () => {
let world50 = await fetchJsonWithTimeout('/atlas/countries-50m.json', 12000);
if (!(world50 && world50.objects && world50.objects.countries)) {
const cdnUrls50 = [
'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json',
'https://unpkg.com/world-atlas@2/countries-50m.json'
];
for (const url of cdnUrls50) {
const remote50 = await fetchJsonWithTimeout(url, 9000, { mode: 'cors' });
if (remote50 && remote50.objects && remote50.objects.countries) {
world50 = remote50;
break;
}
}
}
if (world50 && world50.objects && world50.objects.countries) {
writeCachedAtlas('countries-50m-v2', world50);
applyTopoJsonAtlas(world50, true);
}
if (typeof freezeStaticGameData === 'function') freezeStaticGameData(true);
if (pill) pill.classList.add('hidden');
};

if (loadedAny) {
upgradeTo50m().catch(() => {
if (typeof freezeStaticGameData === 'function') freezeStaticGameData(true);
});
} else {
await upgradeTo50m();
if (!ATLAS_LOADED) throw new Error('Atlas Natural Earth inaccessible');
}
} catch (err) {
/* fallback vectoriel silencieux */
if (typeof freezeStaticGameData === 'function') freezeStaticGameData(true);
if (pill) {
pill.textContent = '🗺️ Mode hors-ligne actif';
setTimeout(() => pill.classList.add('hidden'), 1800);
}
}
}
