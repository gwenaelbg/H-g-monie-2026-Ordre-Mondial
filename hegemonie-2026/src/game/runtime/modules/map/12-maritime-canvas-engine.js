// Module : 09-maritime-canvas-engine.js
// Domaine : Routage maritime/rail/air, 280 véhicules, moteur Canvas 2D Equal Earth & Moniteur FPS Auto-Qualité

let cachedFrameTradeRoutes = [];
var cachedTradeHubs = [];
var _tradeHubSpriteCache = new Map();
const MARITIME_NODES_DEF = {
baltic_e: { lon: 21.5, lat: 58.6, strait: null },
baltic_s: { lon: 16.0, lat: 55.1, strait: null },
danish_straits: { lon: 12.75, lat: 55.65, strait: null },
kattegat: { lon: 11.45, lat: 57.15, strait: null },
skagerrak: { lon: 9.8, lat: 57.85, strait: null },
norway_sw: { lon: 5.4, lat: 57.45, strait: null },
norwegian_sea: { lon: 3.5, lat: 62.5, strait: null },
north_sea: { lon: 3.8, lat: 55.2, strait: null },
dover: { lon: 1.5, lat: 50.85, strait: null },
english_channel: { lon: -3.2, lat: 49.9, strait: null },
ushant: { lon: -6.0, lat: 48.5, strait: null },
celtic_sea: { lon: -8.8, lat: 49.5, strait: null },
biscay: { lon: -6.5, lat: 45.2, strait: null },
finisterre: { lon: -10.2, lat: 43.0, strait: null },
lisbon_off: { lon: -10.5, lat: 38.6, strait: null },
st_vincent: { lon: -9.7, lat: 36.6, strait: null },
gibraltar: { lon: -5.55, lat: 35.95, strait: 'gibraltar' },
alboran: { lon: -2.2, lat: 36.1, strait: null },
balearic: { lon: 4.2, lat: 39.6, strait: null },
ligurian: { lon: 9.6, lat: 43.2, strait: null },
tyrrhenian: { lon: 11.8, lat: 40.2, strait: null },
sicily_strait: { lon: 11.8, lat: 37.1, strait: null },
ionian: { lon: 17.5, lat: 36.2, strait: null },
otranto: { lon: 18.9, lat: 40.1, strait: null },
adriatic: { lon: 16.5, lat: 42.2, strait: null },
crete_w: { lon: 23.0, lat: 35.8, strait: null },
crete_s: { lon: 24.8, lat: 34.3, strait: null },
crete_e: { lon: 27.2, lat: 35.4, strait: null },
aegean: { lon: 25.2, lat: 38.0, strait: null },
dardanelles: { lon: 26.1, lat: 40.0, strait: null },
marmara: { lon: 27.8, lat: 40.75, strait: null },
bosphorus: { lon: 29.08, lat: 41.12, strait: 'bosphorus' },
black_sea: { lon: 33.5, lat: 43.3, strait: null },
levant: { lon: 31.2, lat: 33.4, strait: null },
suez: { lon: 32.35, lat: 30.55, strait: 'suez' },
red_sea_n: { lon: 35.8, lat: 25.2, strait: null },
red_sea_s: { lon: 39.8, lat: 18.2, strait: null },
bab_el_mandeb: { lon: 43.33, lat: 12.65, strait: 'bab_el_mandeb' },
aden: { lon: 48.5, lat: 12.5, strait: null },
socotra: { lon: 54.8, lat: 13.8, strait: null },
oman_sea: { lon: 60.5, lat: 22.0, strait: null },
hormuz: { lon: 56.25, lat: 26.57, strait: 'hormuz' },
hormuz_w: { lon: 54.5, lat: 25.85, strait: null },
persian_gulf: { lon: 51.5, lat: 26.8, strait: null },
arabian_sea: { lon: 66.5, lat: 18.0, strait: null },
malabar: { lon: 73.2, lat: 10.5, strait: null },
sri_lanka_s: { lon: 80.6, lat: 5.1, strait: null },
bengal: { lon: 87.5, lat: 13.5, strait: null },
andaman: { lon: 95.2, lat: 7.8, strait: null },
malacca: { lon: 101.2, lat: 2.5, strait: 'malacca' },
malacca_s: { lon: 102.3, lat: 1.55, strait: null },
singapore: { lon: 104.25, lat: 1.12, strait: null },
s_china_sea: { lon: 112.5, lat: 11.5, strait: null },
luzon_w: { lon: 116.5, lat: 19.2, strait: null },
luzon_strait: { lon: 121.6, lat: 20.6, strait: null },
taiwan: { lon: 119.55, lat: 24.15, strait: 'taiwan' },
e_china_sea: { lon: 124.8, lat: 30.2, strait: null },
korea_strait: { lon: 128.8, lat: 33.8, strait: null },
sea_of_japan: { lon: 134.5, lat: 40.0, strait: null },
ryukyu_e: { lon: 131.5, lat: 28.5, strait: null },
japan_s: { lon: 138.0, lat: 33.0, strait: null },
japan_pac: { lon: 144.5, lat: 35.2, strait: null },
philippine_sea: { lon: 134.0, lat: 17.5, strait: null },
palau_n: { lon: 139.0, lat: 8.0, strait: null },
solomon_e: { lon: 156.5, lat: -5.5, strait: null },
karimata: { lon: 108.4, lat: -2.5, strait: null },
sunda_strait: { lon: 105.6, lat: -6.1, strait: null },
java_sea: { lon: 112.2, lat: -5.8, strait: null },
sunda_s: { lon: 104.2, lat: -8.8, strait: null },
lombok_strait: { lon: 115.7, lat: -8.3, strait: null },
lombok_s: { lon: 115.6, lat: -10.5, strait: null },
timor_sea: { lon: 127.5, lat: -10.2, strait: null },
arafura: { lon: 138.0, lat: -9.8, strait: null },
torres: { lon: 144.5, lat: -10.8, strait: null },
coral_sea: { lon: 156.0, lat: -20.5, strait: null },
tasman: { lon: 160.5, lat: -35.8, strait: null },
nz_e: { lon: 178.5, lat: -36.5, strait: null },
leeuwin: { lon: 113.5, lat: -35.5, strait: null },
bass_s: { lon: 143.5, lat: -41.5, strait: null },
nw_pacific: { lon: 163.5, lat: 38.2, strait: null },
bering_s: { lon: 173.5, lat: 51.0, strait: null },
npac_date_w: { lon: 179.0, lat: 41.2, strait: null },
npac_date_e: { lon: -179.0, lat: 41.2, strait: null },
alaska_gulf: { lon: -149.0, lat: 52.5, strait: null },
n_pacific_c: { lon: -158.0, lat: 41.8, strait: null },
ne_pacific: { lon: -134.5, lat: 41.0, strait: null },
seattle_off: { lon: -126.5, lat: 47.4, strait: null },
oregon_off: { lon: -126.8, lat: 41.0, strait: null },
socal_off: { lon: -121.8, lat: 33.8, strait: null },
c_pacific_w: { lon: 166.5, lat: 20.5, strait: null },
midway_lane: { lon: -177.5, lat: 25.5, strait: null },
hawaii_lane: { lon: -158.0, lat: 20.4, strait: null },
c_pacific_e: { lon: -137.5, lat: 21.5, strait: null },
e_pacific_n: { lon: -119.0, lat: 25.0, strait: null },
e_pacific_s: { lon: -103.0, lat: 12.5, strait: null },
costa_rica_w: { lon: -88.5, lat: 8.8, strait: null },
panama_pac: { lon: -79.8, lat: 7.4, strait: null },
ecuador_off: { lon: -82.8, lat: -1.5, strait: null },
galapagos: { lon: -92.0, lat: -2.0, strait: null },
peru_off: { lon: -82.5, lat: -14.0, strait: null },
chile_off: { lon: -76.5, lat: -34.0, strait: null },
fiji_lane: { lon: 178.0, lat: -18.5, strait: null },
samoa_lane: { lon: -171.5, lat: -16.2, strait: null },
tahiti_lane: { lon: -149.5, lat: -18.5, strait: null },
s_pacific_c: { lon: -127.5, lat: -23.5, strait: null },
cape_horn_w: { lon: -77.5, lat: -54.5, strait: null },
cape_horn: { lon: -67.5, lat: -56.2, strait: null },
falklands_e: { lon: -55.8, lat: -50.2, strait: null },
n_atlantic_n: { lon: -34.0, lat: 51.5, strait: null },
n_atlantic_e: { lon: -26.0, lat: 44.0, strait: null },
n_atlantic_c: { lon: -44.0, lat: 41.5, strait: null },
n_atlantic_w: { lon: -61.5, lat: 41.0, strait: null },
s_atlantic_c: { lon: -14.0, lat: -21.5, strait: null },
us_east_n: { lon: -69.5, lat: 38.8, strait: null },
us_east_s: { lon: -74.5, lat: 31.8, strait: null },
florida_strait: { lon: -79.6, lat: 24.6, strait: null },
cuba_nw: { lon: -84.6, lat: 23.4, strait: null },
gulf_mx: { lon: -89.5, lat: 25.0, strait: null },
yucatan: { lon: -85.8, lat: 21.5, strait: null },
windward: { lon: -73.8, lat: 20.2, strait: null },
caribbean_c: { lon: -75.8, lat: 14.8, strait: null },
panama: { lon: -79.68, lat: 9.08, strait: 'panama' },
lesser_antilles: { lon: -58.5, lat: 13.8, strait: null },
guiana_off: { lon: -48.5, lat: 5.5, strait: null },
recife_off: { lon: -32.0, lat: -5.0, strait: null },
salvador_off: { lon: -34.5, lat: -14.5, strait: null },
brazil_s: { lon: -39.5, lat: -23.5, strait: null },
rio_plata_off: { lon: -51.5, lat: -36.0, strait: null },
canary: { lon: -18.5, lat: 27.5, strait: null },
dakar_off: { lon: -20.2, lat: 14.2, strait: null },
cape_palmas: { lon: -11.5, lat: 2.2, strait: null },
gulf_guinea: { lon: 2.2, lat: 1.8, strait: null },
angola_off: { lon: 8.2, lat: -12.5, strait: null },
namibia_off: { lon: 10.5, lat: -25.5, strait: null },
cape_good_hope: { lon: 17.5, lat: -36.5, strait: null },
agulhas: { lon: 25.5, lat: -36.2, strait: null },
durban_off: { lon: 34.5, lat: -30.5, strait: null },
mozambique: { lon: 41.8, lat: -19.2, strait: null },
comoros: { lon: 44.8, lat: -10.5, strait: null },
somali_basin: { lon: 51.5, lat: 1.5, strait: null },
madagascar_s: { lon: 47.5, lat: -27.5, strait: null },
indian_c: { lon: 72.0, lat: -10.5, strait: null },
indian_s: { lon: 79.0, lat: -25.5, strait: null }
};
const MARITIME_EDGES_DEF = [
['baltic_e','baltic_s'],['baltic_s','danish_straits'],['danish_straits','kattegat'],['kattegat','skagerrak'],['skagerrak','north_sea'],
['skagerrak','norway_sw'],['norway_sw','norwegian_sea'],['norway_sw','north_sea'],['norwegian_sea','north_sea'],['norwegian_sea','n_atlantic_n'],['north_sea','dover'],
['dover','english_channel'],['english_channel','ushant'],['ushant','celtic_sea'],['ushant','biscay'],
['celtic_sea','n_atlantic_n'],['celtic_sea','n_atlantic_e'],['biscay','finisterre'],['finisterre','n_atlantic_e'],['finisterre','lisbon_off'],
['lisbon_off','st_vincent'],['st_vincent','gibraltar'],['st_vincent','canary'],['lisbon_off','n_atlantic_e'],
['gibraltar','alboran'],['alboran','balearic'],['balearic','ligurian'],['balearic','sicily_strait'],
['ligurian','tyrrhenian'],['tyrrhenian','sicily_strait'],['sicily_strait','ionian'],['ionian','otranto'],['otranto','adriatic'],
['ionian','crete_w'],['ionian','crete_s'],['crete_w','aegean'],['crete_w','crete_s'],
['crete_s','crete_e'],['crete_s','levant'],['crete_e','aegean'],['crete_e','levant'],
['aegean','dardanelles'],['dardanelles','marmara'],['marmara','bosphorus'],['bosphorus','black_sea'],['levant','suez'],
['suez','red_sea_n'],['red_sea_n','red_sea_s'],['red_sea_s','bab_el_mandeb'],['bab_el_mandeb','aden'],
['aden','socotra'],['socotra','oman_sea'],['oman_sea','hormuz'],['hormuz','hormuz_w'],['hormuz_w','persian_gulf'],
['oman_sea','arabian_sea'],['socotra','arabian_sea'],['socotra','somali_basin'],['socotra','malabar'],
['arabian_sea','malabar'],['malabar','sri_lanka_s'],['malabar','indian_c'],['sri_lanka_s','bengal'],
['sri_lanka_s','andaman'],['sri_lanka_s','indian_c'],['bengal','andaman'],['andaman','malacca'],
['malacca','malacca_s'],['malacca_s','singapore'],['singapore','s_china_sea'],['singapore','karimata'],['karimata','java_sea'],
['karimata','sunda_strait'],['sunda_strait','sunda_s'],['java_sea','lombok_strait'],['lombok_strait','lombok_s'],['sunda_s','lombok_s'],
['sunda_s','indian_c'],['sunda_s','indian_s'],['sunda_s','leeuwin'],['lombok_s','timor_sea'],
['lombok_s','leeuwin'],['timor_sea','arafura'],['arafura','torres'],['torres','coral_sea'],
['coral_sea','tasman'],['coral_sea','fiji_lane'],['tasman','nz_e'],['nz_e','fiji_lane'],['nz_e','s_pacific_c'],
['leeuwin','bass_s'],['bass_s','tasman'],['indian_s','leeuwin'],
['s_china_sea','luzon_w'],['luzon_w','taiwan'],['luzon_w','luzon_strait'],['luzon_strait','philippine_sea'],
['luzon_strait','ryukyu_e'],['taiwan','e_china_sea'],['e_china_sea','korea_strait'],
['e_china_sea','ryukyu_e'],['korea_strait','sea_of_japan'],['ryukyu_e','japan_s'],
['ryukyu_e','philippine_sea'],['japan_s','japan_pac'],['japan_s','philippine_sea'],['japan_pac','philippine_sea'],
['philippine_sea','palau_n'],['palau_n','solomon_e'],['solomon_e','coral_sea'],['solomon_e','fiji_lane'],['philippine_sea','c_pacific_w'],
['solomon_e','c_pacific_w'],['japan_pac','nw_pacific'],['japan_pac','bering_s'],['nw_pacific','bering_s'],
['bering_s','alaska_gulf'],['alaska_gulf','seattle_off'],['nw_pacific','npac_date_w'],['npac_date_w','npac_date_e'],
['npac_date_e','n_pacific_c'],['n_pacific_c','ne_pacific'],['ne_pacific','seattle_off'],['ne_pacific','oregon_off'],['ne_pacific','socal_off'],
['seattle_off','oregon_off'],['oregon_off','socal_off'],['socal_off','e_pacific_n'],['japan_pac','c_pacific_w'],['nw_pacific','c_pacific_w'],
['c_pacific_w','midway_lane'],['midway_lane','hawaii_lane'],['hawaii_lane','c_pacific_e'],['hawaii_lane','n_pacific_c'],
['c_pacific_e','socal_off'],['c_pacific_e','e_pacific_n'],['c_pacific_e','e_pacific_s'],['c_pacific_w','fiji_lane'],
['fiji_lane','samoa_lane'],['samoa_lane','hawaii_lane'],['samoa_lane','tahiti_lane'],['tahiti_lane','s_pacific_c'],
['tahiti_lane','c_pacific_e'],['e_pacific_n','e_pacific_s'],['e_pacific_s','costa_rica_w'],['e_pacific_s','galapagos'],
['costa_rica_w','panama_pac'],['costa_rica_w','galapagos'],['panama_pac','panama'],['panama_pac','galapagos'],['panama_pac','ecuador_off'],['ecuador_off','peru_off'],['ecuador_off','galapagos'],
['galapagos','peru_off'],['galapagos','s_pacific_c'],['peru_off','chile_off'],['chile_off','s_pacific_c'],
['chile_off','cape_horn_w'],['cape_horn_w','cape_horn'],['cape_horn','falklands_e'],['falklands_e','rio_plata_off'],
['n_atlantic_n','n_atlantic_c'],['n_atlantic_n','n_atlantic_w'],['n_atlantic_e','n_atlantic_c'],['n_atlantic_c','n_atlantic_w'],
['n_atlantic_w','us_east_n'],['us_east_n','us_east_s'],
['us_east_s','florida_strait'],['us_east_s','windward'],['us_east_s','lesser_antilles'],['florida_strait','gulf_mx'],
['florida_strait','cuba_nw'],['cuba_nw','yucatan'],['cuba_nw','gulf_mx'],['gulf_mx','yucatan'],['yucatan','caribbean_c'],['windward','caribbean_c'],
['caribbean_c','panama'],['caribbean_c','lesser_antilles'],['lesser_antilles','guiana_off'],['lesser_antilles','dakar_off'],
['lesser_antilles','canary'],['lesser_antilles','n_atlantic_c'],['guiana_off','recife_off'],['guiana_off','dakar_off'],
['recife_off','salvador_off'],['recife_off','dakar_off'],['recife_off','cape_palmas'],['salvador_off','brazil_s'],
['brazil_s','rio_plata_off'],['brazil_s','s_atlantic_c'],['rio_plata_off','s_atlantic_c'],['s_atlantic_c','cape_good_hope'],
['s_atlantic_c','namibia_off'],['s_atlantic_c','angola_off'],['canary','dakar_off'],
['dakar_off','cape_palmas'],['cape_palmas','gulf_guinea'],['cape_palmas','angola_off'],['gulf_guinea','angola_off'],
['angola_off','namibia_off'],['namibia_off','cape_good_hope'],['cape_good_hope','agulhas'],['agulhas','durban_off'],
['agulhas','madagascar_s'],['agulhas','indian_s'],['durban_off','mozambique'],['durban_off','madagascar_s'],
['mozambique','comoros'],['comoros','somali_basin'],['comoros','indian_c'],['somali_basin','indian_c'],
['madagascar_s','indian_s'],['indian_c','indian_s'],['indian_c','malabar'],['indian_c','andaman']
];
const NATION_PORTS_LONLAT = {
US: [[-73.9, 40.5, 'us_east_n'], [-118.4, 33.6, 'socal_off'], [-90.2, 29.3, 'gulf_mx'], [-122.7, 47.9, 'seattle_off']],
CA: [[-63.5, 44.5, 'n_atlantic_w'], [-123.3, 49.1, 'seattle_off']],
MX: [[-96.0, 19.2, 'gulf_mx'], [-104.4, 18.9, 'e_pacific_s']],
CU: [[-82.4, 23.2, 'florida_strait'], [-75.8, 19.9, 'windward']],
PA: [[-79.9, 9.4, 'panama'], [-79.5, 8.8, 'panama_pac']],
CR: [[-83.0, 10.0, 'caribbean_c'], [-84.9, 9.8, 'costa_rica_w']],
DO: [[-69.9, 18.4, 'caribbean_c']],
JM: [[-76.8, 17.9, 'caribbean_c']],
FR: [[0.0, 49.5, 'english_channel'], [5.3, 43.2, 'ligurian']],
ES: [[-3.1, 43.5, 'biscay'], [2.2, 41.3, 'balearic'], [-5.4, 36.1, 'gibraltar']],
UK: [[-1.4, 50.7, 'english_channel'], [1.4, 52.0, 'north_sea']],
IE: [[-6.1, 53.3, 'celtic_sea']],
DE: [[8.8, 54.0, 'north_sea']],
NL: [[4.0, 52.0, 'north_sea']],
BE: [[3.1, 51.4, 'dover']],
DK: [[12.6, 55.7, 'kattegat'], [8.4, 55.5, 'north_sea']],
IT: [[8.9, 44.3, 'ligurian'], [14.2, 40.7, 'tyrrhenian'], [13.7, 45.5, 'adriatic']],
PT: [[-9.3, 38.7, 'lisbon_off']],
PL: [[18.7, 54.5, 'baltic_s']],
SE: [[11.8, 57.7, 'kattegat'], [18.3, 59.3, 'baltic_e']],
NO: [[5.2, 60.4, 'norwegian_sea'], [10.6, 59.8, 'skagerrak']],
FI: [[24.9, 60.1, 'baltic_e']],
GR: [[23.6, 37.9, 'aegean']],
RO: [[28.7, 44.2, 'black_sea']],
BG: [[27.9, 43.2, 'black_sea']],
UA: [[30.8, 46.4, 'black_sea']],
HR: [[14.4, 45.2, 'adriatic']],
RU: [[29.6, 60.0, 'baltic_e'], [37.8, 44.6, 'black_sea'], [132.0, 43.0, 'sea_of_japan']],
TR: [[29.0, 41.0, 'bosphorus'], [27.0, 38.4, 'aegean'], [34.6, 36.7, 'levant']],
IL: [[34.9, 32.8, 'levant']],
EG: [[29.9, 31.3, 'levant'], [32.5, 29.9, 'suez']],
LY: [[13.2, 32.9, 'sicily_strait']],
TN: [[10.3, 36.8, 'sicily_strait']],
MA: [[-7.6, 33.6, 'st_vincent'], [-5.8, 35.8, 'gibraltar']],
DZ: [[3.1, 36.8, 'balearic']],
SN: [[-17.5, 14.7, 'dakar_off']],
CI: [[-4.0, 5.2, 'cape_palmas']],
GH: [[-0.1, 5.5, 'gulf_guinea']],
NG: [[3.4, 6.3, 'gulf_guinea']],
CM: [[9.6, 4.0, 'gulf_guinea']],
AO: [[13.2, -8.8, 'angola_off']],
NA: [[14.5, -22.9, 'namibia_off']],
ZA: [[18.4, -33.9, 'cape_good_hope'], [31.1, -29.9, 'durban_off']],
MZ: [[32.6, -26.0, 'durban_off'], [40.6, -15.0, 'mozambique']],
MG: [[49.4, -18.1, 'madagascar_s']],
TZ: [[39.3, -6.8, 'comoros']],
KE: [[39.7, -4.1, 'somali_basin']],
DJ: [[43.2, 11.6, 'bab_el_mandeb']],
SA: [[39.1, 21.5, 'red_sea_s'], [50.2, 26.4, 'persian_gulf']],
AE: [[55.1, 25.2, 'hormuz']],
QA: [[51.6, 25.3, 'persian_gulf']],
KW: [[48.0, 29.4, 'persian_gulf']],
OM: [[58.6, 23.6, 'oman_sea']],
IR: [[56.3, 27.1, 'hormuz']],
PK: [[67.0, 24.8, 'arabian_sea']],
IN: [[72.7, 18.9, 'arabian_sea'], [80.3, 13.1, 'bengal']],
LK: [[79.8, 6.9, 'sri_lanka_s']],
BD: [[91.8, 22.3, 'bengal']],
TH: [[100.8, 13.1, 's_china_sea']],
VN: [[106.8, 20.8, 'luzon_w'], [107.0, 10.3, 's_china_sea']],
MY: [[101.3, 3.0, 'malacca']],
SG: [[103.85, 1.25, 'singapore']],
ID: [[106.8, -6.0, 'java_sea'], [98.7, 3.8, 'malacca']],
PH: [[120.9, 14.5, 'luzon_w']],
TW: [[120.2, 22.6, 'taiwan']],
CN: [[121.8, 31.1, 'e_china_sea'], [114.2, 22.2, 'luzon_w']],
HK: [[114.2, 22.2, 'luzon_w']],
KR: [[129.1, 35.1, 'korea_strait']],
JP: [[139.9, 35.4, 'japan_pac'], [135.3, 34.5, 'japan_s']],
AU: [[151.3, -33.9, 'tasman'], [115.6, -32.1, 'leeuwin'], [153.2, -27.4, 'coral_sea']],
NZ: [[174.9, -36.8, 'nz_e']],
BR: [[-46.3, -24.0, 'brazil_s'], [-34.8, -8.1, 'recife_off']],
UY: [[-56.2, -35.0, 'rio_plata_off']],
AR: [[-58.2, -34.7, 'rio_plata_off']],
CL: [[-71.7, -33.0, 'chile_off']],
PE: [[-77.2, -12.1, 'peru_off']],
EC: [[-80.0, -2.3, 'peru_off']],
CO: [[-75.6, 10.4, 'caribbean_c'], [-77.2, 3.8, 'panama_pac']],
VE: [[-66.9, 10.6, 'caribbean_c']]
};
const NATION_PORT_NAMES = {
US: ['New York / NJ', 'Los Angeles', 'La Nouvelle-Orléans', 'Seattle'],
CA: ['Halifax', 'Vancouver'],
MX: ['Veracruz', 'Manzanillo'],
CU: ['La Havane', 'Santiago'],
PA: ['Colón', 'Balboa'],
CR: ['Limón', 'Caldera'],
DO: ['Caucedo'],
JM: ['Kingston'],
FR: ['Le Havre', 'Marseille-Fos'],
ES: ['Bilbao', 'Barcelone', 'Algésiras'],
UK: ['Southampton', 'Felixstowe'],
IE: ['Dublin'],
DE: ['Hambourg'],
NL: ['Rotterdam'],
BE: ['Anvers'],
DK: ['Copenhague', 'Esbjerg'],
IT: ['Gênes', 'Naples', 'Trieste'],
PT: ['Lisbonne'],
PL: ['Gdańsk'],
SE: ['Göteborg', 'Stockholm'],
NO: ['Bergen', 'Oslo'],
FI: ['Helsinki'],
GR: ['Le Pirée'],
RO: ['Constanța'],
BG: ['Varna'],
UA: ['Odessa'],
HR: ['Rijeka'],
RU: ['St-Pétersbourg', 'Novorossiïsk', 'Vladivostok'],
TR: ['Istanbul', 'Izmir', 'Mersin'],
IL: ['Haïfa'],
EG: ['Alexandrie', 'Port-Saïd'],
LY: ['Tripoli'],
TN: ['Radès'],
MA: ['Casablanca', 'Tanger-Med'],
DZ: ['Alger'],
SN: ['Dakar'],
CI: ['Abidjan'],
GH: ['Tema'],
NG: ['Lagos'],
CM: ['Douala'],
AO: ['Luanda'],
NA: ['Walvis Bay'],
ZA: ['Le Cap', 'Durban'],
MZ: ['Maputo', 'Nacala'],
MG: ['Toamasina'],
TZ: ['Dar es Salaam'],
KE: ['Mombasa'],
DJ: ['Djibouti'],
SA: ['Djeddah', 'Dammam'],
AE: ['Jebel Ali'],
QA: ['Hamad'],
KW: ['Shuwaikh'],
OM: ['Sohar'],
IR: ['Bandar Abbas'],
PK: ['Karachi'],
IN: ['Mumbai', 'Chennai'],
LK: ['Colombo'],
BD: ['Chittagong'],
TH: ['Laem Chabang'],
VN: ['Hải Phòng', 'Hô Chi Minh'],
MY: ['Port Klang'],
SG: ['Singapour'],
ID: ['Tanjung Priok', 'Belawan'],
PH: ['Manille'],
TW: ['Kaohsiung'],
CN: ['Shanghai', 'Shenzhen'],
HK: ['Hong Kong'],
KR: ['Busan'],
JP: ['Tokyo-Yokohama', 'Osaka-Kobe'],
AU: ['Sydney', 'Fremantle', 'Brisbane'],
NZ: ['Auckland'],
BR: ['Santos', 'Recife'],
UY: ['Montevideo'],
AR: ['Buenos Aires'],
CL: ['Valparaíso'],
PE: ['Callao'],
EC: ['Guayaquil'],
CO: ['Carthagène', 'Buenaventura'],
VE: ['La Guaira']
};
let MARITIME_NODES_XY = Object.create(null);
let MARITIME_ADJ = Object.create(null);
let MARITIME_ROUTE_MEMO = Object.create(null);
const _autoNationPortCache = Object.create(null);
const _nationHubAnchorCache = Object.create(null);
const _routeGeomCache = new Map();
function rebuildMaritimeGraph() {
MARITIME_NODES_XY = Object.create(null);
MARITIME_ADJ = Object.create(null);
MARITIME_ROUTE_MEMO = Object.create(null);
for (const k in _autoNationPortCache) delete _autoNationPortCache[k];
for (const k in _nationHubAnchorCache) delete _nationHubAnchorCache[k];
_routeGeomCache.clear();
if (typeof _cachedTradeTopologySig !== 'undefined') _cachedTradeTopologySig = '';
for (const k in MARITIME_NODES_DEF) {
const nd = MARITIME_NODES_DEF[k];
const [x, y] = projectLonLat(nd.lon, nd.lat);
MARITIME_NODES_XY[k] = { x, y, strait: nd.strait };
MARITIME_ADJ[k] = [];
}
for (let i = 0; i < MARITIME_EDGES_DEF.length; i++) {
const [a, b] = MARITIME_EDGES_DEF[i];
const pa = MARITIME_NODES_XY[a];
const pb = MARITIME_NODES_XY[b];
if (!pa || !pb) continue;
const dx = shortestWrappedDeltaX(pa.x, pb.x);
const dy = pb.y - pa.y;
const dist = Math.hypot(dx, dy);
MARITIME_ADJ[a].push({ to: b, w: dist });
MARITIME_ADJ[b].push({ to: a, w: dist });
}
}
rebuildMaritimeGraph();
function findNearestMaritimeNode(x, y) {
let bestK = 'n_atlantic_e';
let bestD = Infinity;
for (const k in MARITIME_NODES_XY) {
const p = MARITIME_NODES_XY[k];
const dx = shortestWrappedDeltaX(x, p.x);
const dy = p.y - y;
const d = dx * dx + dy * dy;
if (d < bestD) { bestD = d; bestK = k; }
}
return bestK;
}
function getTransitCountryStatus(aId, bId, viaId, isPlayerRoute, warPairSet, mode) {
if (!viaId || viaId === aId || viaId === bId) return 'open';
const nv = state.nations && state.nations[viaId];
if (!nv || isNationConquered(nv)) return 'open';
const k1 = aId < viaId ? `${aId}|${viaId}` : `${viaId}|${aId}`;
const k2 = bId < viaId ? `${bId}|${viaId}` : `${viaId}|${bId}`;
if (warPairSet && (warPairSet.has(k1) || warPairSet.has(k2))) return 'blocked';
if (isPlayerRoute) {
if (nv.tradeEmbargo || (mode === 'air' && nv.airspaceClosed)) return 'blocked';
const rel = nv.relWithPlayer ?? 50;
if (nv.hostileToPlayer || rel < (mode === 'air' ? 30 : 38)) return 'hostile';
if (nv.civilWar && nv.civilWar.active) return 'hostile';
if (nv.allyWithPlayer || nv.vassalOf === state.playerId || rel >= 72) return 'friendly';
return 'open';
}
if (nv.civilWar && nv.civilWar.active) return 'hostile';
if (mode === 'air' && nv.airspaceClosed) return 'hostile';
return 'open';
}
function buildStraitPenaltiesForPair(aId, bId, isPlayerRoute, straitStatusMap, warPairSet) {
const penalties = Object.create(null);
const reasons = Object.create(null);
let hasAny = false;
const activeEvents = Array.isArray(state.logisticsEvents) ? state.logisticsEvents : [];
for (let si = 0; si < STRAITS_DEF.length; si++) {
const st = STRAITS_DEF[si];
const sid = st.id;
const stInfo = straitStatusMap ? straitStatusMap[sid] : null;
let mult = 1.0;
let reason = '';
if (stInfo && stInfo.blockade) {
const tgt = stInfo.blockade.targetId;
if (!tgt || tgt === aId || tgt === bId) {
mult = Math.max(mult, 22.0);
reason = `Blocus (${st.short})`;
} else {
mult = Math.max(mult, 4.2);
reason = `Tensions navales (${st.short})`;
}
}
for (let ei = 0; ei < activeEvents.length; ei++) {
const ev = activeEvents[ei];
if (ev && ev.turnsLeft > 0 && ev.straits && ev.straits.includes(sid)) {
mult = Math.max(mult, ev.severe ? 14.0 : 3.8);
if (!reason) reason = `${ev.title} (${st.short})`;
}
}
const rips = st.riparians || [];
let hasFriendlyRip = false;
let hostileRipName = null;
let blockedRipName = null;
for (let ri = 0; ri < rips.length; ri++) {
const rid = rips[ri];
if (rid === aId || rid === bId) { hasFriendlyRip = true; continue; }
const rn = state.nations && state.nations[rid];
if (!rn || isNationConquered(rn)) continue;
const stRel = getTransitCountryStatus(aId, bId, rid, isPlayerRoute, warPairSet, 'sea');
if (stRel === 'friendly') hasFriendlyRip = true;
else if (stRel === 'blocked' && !blockedRipName) blockedRipName = getNationDisplayName(rid);
else if (stRel === 'hostile' && !hostileRipName) hostileRipName = getNationDisplayName(rid);
}
if (!hasFriendlyRip) {
if (blockedRipName) {
mult = Math.max(mult, 16.0);
if (!reason) reason = `Passage fermé par ${blockedRipName} (${st.short})`;
} else if (hostileRipName) {
mult = Math.max(mult, 4.8);
if (!reason) reason = `Relations tendues avec ${hostileRipName} (${st.short})`;
}
}
if (mult > 1.01) {
penalties[sid] = mult;
reasons[sid] = reason;
hasAny = true;
}
}
return hasAny ? { penalties, reasons } : null;
}
function computeSeaNodePath(startKey, endKey, straitPenalties = null) {
if (startKey === endKey) return { keys: [startKey], dist: 0, geoDist: 0 };
const useMemo = !straitPenalties;
const cacheKey = `${startKey}|${endKey}`;
if (useMemo && MARITIME_ROUTE_MEMO[cacheKey]) return MARITIME_ROUTE_MEMO[cacheKey];
const distMap = Object.create(null);
const geoMap = Object.create(null);
const prevMap = Object.create(null);
const visited = Object.create(null);
const keys = Object.keys(MARITIME_NODES_XY);
for (let i = 0; i < keys.length; i++) { distMap[keys[i]] = Infinity; geoMap[keys[i]] = Infinity; }
distMap[startKey] = 0;
geoMap[startKey] = 0;
for (let step = 0; step < keys.length; step++) {
let u = null;
let best = Infinity;
for (let i = 0; i < keys.length; i++) {
const k = keys[i];
if (!visited[k] && distMap[k] < best) { best = distMap[k]; u = k; }
}
if (!u || u === endKey) break;
visited[u] = true;
const edges = MARITIME_ADJ[u] || [];
for (let ei = 0; ei < edges.length; ei++) {
const e = edges[ei];
if (visited[e.to]) continue;
let stepW = e.w;
if (straitPenalties) {
const dstNode = MARITIME_NODES_XY[e.to];
const srcNode = MARITIME_NODES_XY[u];
const penA = (dstNode && dstNode.strait && straitPenalties[dstNode.strait]) ? straitPenalties[dstNode.strait] : 1.0;
const penB = (srcNode && srcNode.strait && straitPenalties[srcNode.strait]) ? straitPenalties[srcNode.strait] : 1.0;
const mult = Math.max(penA, penB);
if (mult > 1.01) stepW = e.w * mult + (mult >= 10 ? 220 : 65);
}
const nd = best + stepW;
if (nd < distMap[e.to]) {
distMap[e.to] = nd;
geoMap[e.to] = geoMap[u] + e.w;
prevMap[e.to] = u;
}
}
}
const path = [];
let cur = endKey;
while (cur) {
path.push(cur);
cur = prevMap[cur];
}
path.reverse();
const res = {
keys: path[0] === startKey ? path : [startKey, endKey],
dist: distMap[endKey] || 0,
geoDist: Number.isFinite(geoMap[endKey]) ? geoMap[endKey] : (distMap[endKey] || 0)
};
if (useMemo) MARITIME_ROUTE_MEMO[cacheKey] = res;
return res;
}
function computeLandTransitPath(aId, bId, isPlayerRoute, warPairSet, ignoreDiplomacy = false) {
if (aId === bId) return null;
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
if (!defA || !defB || !defA.capXY || !defB.capXY) return null;
const distMap = Object.create(null);
const geoMap = Object.create(null);
const hopsMap = Object.create(null);
const prevMap = Object.create(null);
const visited = Object.create(null);
const open = [aId];
distMap[aId] = 0;
geoMap[aId] = 0;
hopsMap[aId] = 0;
const MAX_HOPS = 6;
while (open.length > 0) {
let bestIdx = 0;
for (let i = 1; i < open.length; i++) {
if ((distMap[open[i]] ?? Infinity) < (distMap[open[bestIdx]] ?? Infinity)) bestIdx = i;
}
const u = open.splice(bestIdx, 1)[0];
if (visited[u]) continue;
visited[u] = true;
if (u === bId) break;
const uHops = hopsMap[u] || 0;
if (uHops >= MAX_HOPS) continue;
const uDef = COUNTRIES_MAP[u];
if (!uDef || !Array.isArray(uDef.landNeighbors) || !uDef.capXY) continue;
const lns = uDef.landNeighbors;
for (let i = 0; i < lns.length; i++) {
const v = lns[i];
if (visited[v]) continue;
const vDef = COUNTRIES_MAP[v];
if (!vDef || !vDef.capXY) continue;
const vNat = state.nations && state.nations[v];
if (v !== bId && (!vNat || isNationConquered(vNat))) continue;
const segGeo = Math.hypot(shortestWrappedDeltaX(uDef.capXY[0], vDef.capXY[0]), vDef.capXY[1] - uDef.capXY[1]);
let mult = 1.0;
if (!ignoreDiplomacy && v !== bId) {
const st = getTransitCountryStatus(aId, bId, v, isPlayerRoute, warPairSet, 'rail');
if (st === 'blocked') continue;
if (st === 'hostile') mult = 5.5;
else if (st === 'friendly') mult = 0.88;
}
const cand = distMap[u] + segGeo * mult + (mult > 2 ? 95 : 0);
if (cand < (distMap[v] ?? Infinity)) {
distMap[v] = cand;
geoMap[v] = geoMap[u] + segGeo;
hopsMap[v] = uHops + 1;
prevMap[v] = u;
open.push(v);
}
}
}
if (!Number.isFinite(distMap[bId])) return null;
const ids = [];
let cur = bId;
while (cur) {
ids.push(cur);
cur = prevMap[cur];
}
ids.reverse();
if (ids[0] !== aId) return null;
return { ids, dist: distMap[bId], geoDist: geoMap[bId] || 0 };
}
const RAIL_CORRIDOR_LONLAT = {
'CA|US': [[-79.4, 43.7], [-83.0, 42.3], [-87.6, 41.9]],
'MX|US': [[-100.3, 25.7], [-98.2, 29.5], [-94.8, 33.2], [-86.8, 35.8]],
'CA|MX': [[-85.0, 43.0], [-93.5, 40.5], [-97.5, 33.0], [-100.3, 25.7]],
'BZ|MX': [[-90.1, 17.3], [-93.0, 17.5], [-96.3, 18.1]],
'GT|MX': [[-92.6, 16.4], [-96.1, 17.4]],
'HN|MX': [[-91.0, 15.3], [-95.5, 17.1]],
'FI|SE': [[24.5, 65.8], [21.6, 65.2], [18.0, 62.6]],
'FI|RU': [[28.5, 60.8], [30.5, 60.0]],
'NO|SE': [[13.8, 59.6]],
'FI|NO': [[25.5, 65.8], [24.0, 68.4], [18.5, 67.2], [13.8, 63.2]],
'DE|DK': [[9.6, 54.6], [9.8, 55.4]],
'DE|FR': [[6.2, 49.1], [8.6, 50.1]],
'BE|FR': [[3.1, 50.4]],
'DE|NL': [[6.9, 51.8], [9.5, 52.3]],
'DE|PL': [[14.6, 52.4], [17.0, 52.4]],
'AT|DE': [[11.6, 48.1], [13.5, 48.2]],
'DE|CH': [[8.5, 47.7], [9.2, 49.5]],
'PL|UA': [[23.0, 50.4], [25.5, 50.2]],
'RO|UA': [[26.5, 47.4], [28.6, 48.5]],
'RU|UA': [[36.2, 50.5], [37.5, 52.8]],
'PL|RU': [[23.5, 53.6], [28.5, 54.2], [33.5, 54.8]],
'KZ|RU': [[58.0, 52.5], [64.0, 53.0]],
'CN|KZ': [[82.5, 44.2], [93.5, 42.8], [104.0, 38.5]],
'CN|MN': [[111.8, 43.8], [113.5, 41.2]],
'GR|TR': [[22.9, 40.6], [26.4, 41.4], [29.2, 41.0]],
'BG|GR': [[23.1, 40.9]],
'FR|IT': [[4.8, 45.8], [7.7, 45.1], [10.4, 44.3]],
'HR|IT': [[13.8, 45.7], [11.6, 44.6]],
'AT|IT': [[12.2, 46.2], [11.4, 44.5]],
'CH|IT': [[9.2, 45.5], [11.2, 44.3]],
'IT|SI': [[11.5, 44.5], [13.6, 45.7]],
'ES|FR': [[-1.0, 41.8], [1.4, 43.6]],
'ES|PT': [[-6.8, 39.2]],
'CN|KP': [[120.5, 41.0], [123.5, 41.5], [124.5, 40.1]],
'CN|RU': [[123.5, 43.5], [114.0, 50.5], [95.0, 54.5], [68.0, 56.0]],
'CN|VN': [[113.0, 29.0], [108.5, 23.0]],
'CN|IN': [[102.0, 30.5], [92.0, 29.0], [84.5, 27.2]],
'IN|PK': [[74.4, 31.5], [72.2, 30.2]],
'IR|PK': [[61.4, 29.0], [56.5, 31.0]],
'IR|TR': [[44.4, 38.5], [39.5, 39.6]],
'IQ|TR': [[42.4, 37.2], [38.5, 38.6]],
'MY|TH': [[100.4, 7.2], [99.4, 9.6], [99.8, 12.2]],
'TH|VN': [[103.5, 16.5], [105.6, 18.6]],
'KH|VN': [[105.8, 13.8], [107.2, 16.2]],
'BD|IN': [[88.3, 25.5], [83.5, 26.5]],
'BD|MM': [[92.4, 22.8], [94.5, 21.5]],
'IN|MM': [[84.5, 26.5], [90.5, 26.2], [94.2, 24.5]],
'EG|IL': [[32.6, 30.2], [34.4, 31.1]],
'EG|JO': [[32.6, 30.1], [34.8, 29.8]],
'EG|SA': [[32.6, 30.1], [35.3, 29.6], [39.5, 27.5]],
'EG|SD': [[31.8, 25.5], [32.2, 20.5]],
'ET|KE': [[38.4, 5.2], [37.5, 1.5]],
'IR|SA': [[48.2, 31.5], [47.2, 29.5], [46.5, 27.0]],
'IQ|IR': [[48.0, 34.4]],
'AE|SA': [[51.2, 24.0], [49.0, 24.4]],
'OM|SA': [[55.5, 22.2], [51.0, 23.5]],
'KW|SA': [[47.4, 28.4], [47.0, 26.4]],
'DZ|MA': [[-2.0, 34.6], [0.5, 35.4]],
'DZ|TN': [[6.6, 36.2]],
'LY|TN': [[10.2, 33.6]],
'DZ|LY': [[7.8, 34.5], [10.4, 32.8]],
'EG|LY': [[26.8, 31.0], [21.5, 31.6], [16.8, 30.8]],
'CM|NG': [[10.4, 5.5], [7.5, 7.2]],
'GH|NG': [[1.2, 6.8], [2.8, 6.8]],
'CI|GH': [[-2.8, 6.2]],
'CO|PA': [[-75.8, 6.6], [-77.6, 8.2]],
'CO|VE': [[-72.4, 7.8], [-69.5, 9.8]],
'CO|EC': [[-77.3, 1.2]],
'EC|PE': [[-79.2, -4.2], [-78.5, -8.5]],
'CL|PE': [[-70.5, -27.5], [-69.8, -21.5], [-72.5, -16.8]],
'AR|CL': [[-68.5, -33.2], [-64.5, -33.8]],
'AR|BR': [[-56.5, -28.0], [-51.5, -23.0]],
'BR|UY': [[-50.5, -25.0], [-53.5, -31.0]],
'BR|CO': [[-62.0, -5.0], [-69.0, -1.5]],
'BR|PE': [[-63.0, -9.5], [-71.0, -11.0]],
'MZ|ZA': [[30.5, -25.8]]
};
const NATION_AIRPORT_NAMES = {
US: 'Memphis / JFK Cargo', CA: 'Toronto Pearson Cargo', MX: 'Mexico-AIFA Cargo',
FR: 'Paris-CDG Cargo', DE: 'Francfort Cargo', UK: 'Londres Heathrow',
ES: 'Madrid-Barajas Cargo', IT: 'Milan Malpensa', NL: 'Amsterdam Schiphol',
BE: 'Liège Cargo Hub', CH: 'Zurich Cargo', AT: 'Vienne Cargo',
PL: 'Varsovie Chopin', SE: 'Stockholm Arlanda', NO: 'Oslo Gardermoen',
FI: 'Helsinki-Vantaa', DK: 'Copenhague Kastrup', IE: 'Dublin Cargo',
PT: 'Lisbonne Humberto', GR: 'Athènes Eleftherios', TR: 'Istanbul Cargo Hub',
RU: 'Moscou Sheremetyevo', UA: 'Kiev Boryspil', RO: 'Bucarest Otopeni',
CN: 'Shanghai Pudong', JP: 'Tokyo Narita', KR: 'Séoul Incheon',
TW: 'Taipei Taoyuan', HK: 'Hong Kong Chek Lap Kok', SG: 'Singapour Changi',
IN: 'Delhi Indira Gandhi', TH: 'Bangkok Suvarnabhumi', VN: 'Hanoï Nội Bài',
MY: 'Kuala Lumpur KLIA', ID: 'Jakarta Soekarno-Hatta', PH: 'Manille Ninoy Aquino',
AU: 'Sydney Kingsford', NZ: 'Auckland Cargo', PK: 'Karachi Jinnah',
AE: 'Dubaï World Central', SA: 'Riyad King Khalid', QA: 'Doha Hamad Cargo',
IL: 'Tel-Aviv Ben Gourion', EG: 'Le Caire Cargo', IR: 'Téhéran Imam Khomeini',
ZA: 'Johannesburg O.R. Tambo', NG: 'Lagos Murtala', KE: 'Nairobi Jomo Kenyatta',
ET: 'Addis-Abeba Bole', MA: 'Casablanca Mohammed V', DZ: 'Alger Houari Boumediene',
BR: 'São Paulo Viracopos', AR: 'Buenos Aires Ezeiza', CL: 'Santiago Arturo Merino',
CO: 'Bogotá El Dorado', PE: 'Lima Jorge Chávez', KZ: 'Almaty Cargo Hub'
};
const NATION_RAIL_TERMINAL_NAMES = {
US: 'Chicago Intermodal', CA: 'Montréal Rail-Fret', MX: 'Monterrey Intermodal',
FR: 'Paris-Rungis Fret', DE: 'Maschen Rail-Fret', ES: 'Madrid-Abroñigal',
IT: 'Vérone Quadrante', NL: 'Rotterdam Railport', BE: 'Anvers Rail-Fret',
CH: 'Bâle Rail-Fret', AT: 'Vienne Süd Fret', PL: 'Małaszewicze Hub',
SE: 'Hallsberg Rail', NO: 'Oslo Alnabru', FI: 'Kouvola Rail Hub',
DK: 'Taulov Intermodal', PT: 'Entroncamento Fret', GR: 'Thessalonique Fret',
TR: 'Halkalı Rail-Fret', RU: 'Moscou Transsibérien', UA: 'Lviv-Kiev Rail',
RO: 'Curtici Rail-Fret', CN: 'Zhengzhou Rail Hub', IN: 'Delhi-Dadri Fret',
TH: 'Laem Chabang Rail', VN: 'Hanoï Yên Viên', MY: 'Padang Besar Rail',
PK: 'Lahore Rail-Fret', KZ: 'Khorgos Dry Port', SA: 'Riyad Dry Port',
AE: 'Etihad Rail Hub', IR: 'Téhéran Aprin', EG: '6-Octobre Dry Port',
ZA: 'Johannesburg City Deep', KE: 'Nairobi SGR Fret', ET: 'Modjo Dry Port',
MA: 'Tanger Rail-Fret', DZ: 'Rouïba Fret', BR: 'Campinas Rail-Fret',
AR: 'Rosario Rail-Fret', CL: 'Santiago Rail-Fret', CO: 'La Dorada Fret'
};
function unprojectXYToLonLat(lx, ly) {
if (typeof unprojectEqualEarth === 'function') {
return unprojectEqualEarth(lx, ly);
}
const lon = (lx / LOGICAL_W) * 360 - 180;
const lat = Math.max(MAP_LAT_MIN, Math.min(MAP_LAT_MAX, 80 - (ly / LOGICAL_H) * 140));
return [lon, lat];
}
function isPointOnLand(lx, ly) {
if (!Number.isFinite(lx) || !Number.isFinite(ly) || ly < 0 || ly > LOGICAL_H) return false;
const wlx = wrapLogicalX(lx);
if (typeof SPATIAL_POLY_GRID !== 'undefined' && SPATIAL_POLY_GRID) {
const cellC = Math.max(0, Math.min(SPATIAL_GRID_COLS - 1, Math.floor(wlx / SPATIAL_CELL_W)));
const cellR = Math.max(0, Math.min(SPATIAL_GRID_ROWS - 1, Math.floor(ly / SPATIAL_CELL_H)));
const bucket = SPATIAL_POLY_GRID[cellR * SPATIAL_GRID_COLS + cellC];
if (!bucket) return false;
for (let i = 0; i < bucket.length; i++) {
const entry = bucket[i];
const pb = entry.pb;
if (wlx < pb.minX || wlx > pb.maxX || ly < pb.minY || ly > pb.maxY) continue;
if (pointInPoly(wlx, ly, entry.def.polys[entry.polyIdx])) return true;
}
return false;
}
if (typeof COUNTRIES_DEF !== 'undefined') {
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
const db = def._bounds;
if (!db || wlx < db.minX || wlx > db.maxX || ly < db.minY || ly > db.maxY) continue;
const polys = def.polys;
for (let p = 0; p < polys.length; p++) {
const pb = def._polyBounds[p];
if (wlx < pb.minX || wlx > pb.maxX || ly < pb.minY || ly > pb.maxY) continue;
if (pointInPoly(wlx, ly, polys[p])) return true;
}
}
}
return false;
}
function isPointInsideCountry(lx, ly, def) {
if (!def || !Array.isArray(def.polys) || def.polys.length === 0) return false;
const wlx = wrapLogicalX(lx);
const db = def._bounds;
if (db && (wlx < db.minX || wlx > db.maxX || ly < db.minY || ly > db.maxY)) return false;
for (let p = 0; p < def.polys.length; p++) {
const pb = def._polyBounds && def._polyBounds[p];
if (pb && (wlx < pb.minX || wlx > pb.maxX || ly < pb.minY || ly > pb.maxY)) continue;
if (pointInPoly(wlx, ly, def.polys[p])) return true;
}
return false;
}
function isPointStrictlyInland(lx, ly, marginPx = 1.6) {
if (!isPointOnLand(lx, ly)) return false;
if (marginPx <= 0.1) return true;
return isPointOnLand(lx + marginPx, ly) &&
isPointOnLand(lx - marginPx, ly) &&
isPointOnLand(lx, ly + marginPx) &&
isPointOnLand(lx, ly - marginPx);
}
function snapPointInland(x, y, nationId = null, marginPx = 1.6) {
const def = nationId ? COUNTRIES_MAP[nationId] : null;
if (isPointStrictlyInland(x, y, marginPx) && (!def || isPointInsideCountry(x, y, def))) {
return [x, y];
}
const radii = [1.8, 3.4, 5.5, 8.0, 11.5, 16.0];
const dirs = 12;
let fallbackLand = null;
for (let ri = 0; ri < radii.length; ri++) {
const r = radii[ri];
for (let di = 0; di < dirs; di++) {
const ang = (di / dirs) * Math.PI * 2;
const cx = wrapLogicalX(x + Math.cos(ang) * r);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, y + Math.sin(ang) * r));
const inCountry = !def || isPointInsideCountry(cx, cy, def);
if (inCountry && isPointStrictlyInland(cx, cy, marginPx)) return [cx, cy];
if (!fallbackLand && inCountry && isPointOnLand(cx, cy)) fallbackLand = [cx, cy];
}
}
if (fallbackLand) return fallbackLand;
if (def && def._mainBounds) {
const mb = def._mainBounds;
const mx = (mb.minX + mb.maxX) * 0.5;
const my = (mb.minY + mb.maxY) * 0.5;
if (isPointOnLand(mx, my)) return [mx, my];
}
if (isPointOnLand(x, y)) return [x, y];
for (let ri = 0; ri < radii.length; ri++) {
const r = radii[ri];
for (let di = 0; di < dirs; di++) {
const ang = (di / dirs) * Math.PI * 2;
const cx = wrapLogicalX(x + Math.cos(ang) * r);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, y + Math.sin(ang) * r));
if (isPointOnLand(cx, cy)) return [cx, cy];
}
}
return [x, y];
}
function snapPortToCoastline(x, y, nodeX, nodeY, nationId = null) {
const dx = shortestWrappedDeltaX(x, nodeX);
const dy = nodeY - y;
const d = Math.hypot(dx, dy);
if (d < 0.8) return [x, y];
const ux = dx / d;
const uy = dy / d;
const startOnLand = isPointOnLand(x, y);
const probeOutWater = !isPointOnLand(x + ux * 2.2, y + uy * 2.2);
if (startOnLand && probeOutWater) return [x, y];
// March gently along the port<->sea-node axis to find the exact land/water coastal interface
const maxWalk = Math.min(18, d * 0.65);
if (startOnLand) {
let lastLandX = x, lastLandY = y;
for (let step = 1.2; step <= maxWalk; step += 1.2) {
const cx = wrapLogicalX(x + ux * step);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, y + uy * step));
if (!isPointOnLand(cx, cy)) {
return [lastLandX, lastLandY];
}
lastLandX = cx;
lastLandY = cy;
}
} else {
// Started slightly offshore: march inland back to the exact shoreline
const def = nationId ? COUNTRIES_MAP[nationId] : null;
for (let step = 1.2; step <= 14; step += 1.2) {
const cx = wrapLogicalX(x - ux * step);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, y - uy * step));
if (isPointOnLand(cx, cy) && (!def || isPointInsideCountry(cx, cy, def))) {
return [cx, cy];
}
}
// If straight inward missed (e.g. bay), search small circle for nearest shoreline vertex
for (let r = 2.0; r <= 10.0; r += 2.0) {
for (let k = 0; k < 12; k++) {
const a = (k / 12) * Math.PI * 2;
const cx = wrapLogicalX(x + Math.cos(a) * r);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, y + Math.sin(a) * r));
if (isPointOnLand(cx, cy) && (!def || isPointInsideCountry(cx, cy, def))) {
return [cx, cy];
}
}
}
}
return [x, y];
}
function sampleSegmentWaterHits(x1, y1, x2, y2, stepPx = 2.0) {
const dx = x2 - x1;
const dy = y2 - y1;
const dist = Math.hypot(dx, dy);
if (dist < stepPx * 1.1) return { waterCount: 0, totalSamples: 0, maxConsecWater: 0 };
const steps = Math.max(4, Math.min(140, Math.ceil(dist / stepPx)));
let waterCount = 0;
let totalSamples = 0;
let consec = 0;
let maxConsecWater = 0;
for (let i = 1; i < steps; i++) {
const t = i / steps;
if (t < 0.02 || t > 0.98) continue;
totalSamples++;
const onLand = isPointOnLand(x1 + dx * t, y1 + dy * t);
if (!onLand) {
waterCount++;
consec++;
if (consec > maxConsecWater) maxConsecWater = consec;
} else {
consec = 0;
}
}
return { waterCount, totalSamples, maxConsecWater };
}
function sampleSegmentLandHits(x1, y1, x2, y2, stepPx = 2.4) {
const dx = x2 - x1;
const dy = y2 - y1;
const dist = Math.hypot(dx, dy);
if (dist < stepPx * 1.4) return { landCount: 0, totalSamples: 0, maxConsecLand: 0 };
const steps = Math.max(4, Math.min(120, Math.ceil(dist / stepPx)));
let landCount = 0;
let totalSamples = 0;
let consec = 0;
let maxConsecLand = 0;
for (let i = 1; i < steps; i++) {
const t = i / steps;
// Allow tiny 4% coastal berth margin at port ends
if (t < 0.04 || t > 0.96) continue;
totalSamples++;
const onLand = isPointOnLand(x1 + dx * t, y1 + dy * t);
if (onLand) {
landCount++;
consec++;
if (consec > maxConsecLand) maxConsecLand = consec;
} else {
consec = 0;
}
}
return { landCount, totalSamples, maxConsecLand };
}
function auditRailPathWater(pts) {
if (!pts || pts.length < 2) return { waterCount: 0, totalSamples: 0, maxConsecWater: 0, ratio: 0 };
let waterCount = 0;
let totalSamples = 0;
let consec = 0;
let maxConsecWater = 0;
let totalLen = 0;
for (let i = 1; i < pts.length; i++) totalLen += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
if (totalLen < 4) return { waterCount: 0, totalSamples: 0, maxConsecWater: 0, ratio: 0 };
let walked = 0;
const stepPx = 2.2;
for (let i = 1; i < pts.length; i++) {
const ax = pts[i - 1][0], ay = pts[i - 1][1];
const bx = pts[i][0], by = pts[i][1];
const segL = Math.hypot(bx - ax, by - ay);
if (segL < 0.15) continue;
const nSteps = Math.max(1, Math.ceil(segL / stepPx));
for (let s = 1; s <= nSteps; s++) {
const frac = s / nSteps;
const posFrac = (walked + segL * frac) / totalLen;
if (posFrac < 0.015 || posFrac > 0.985) continue;
totalSamples++;
if (!isPointOnLand(ax + (bx - ax) * frac, ay + (by - ay) * frac)) {
waterCount++;
consec++;
if (consec > maxConsecWater) maxConsecWater = consec;
} else {
consec = 0;
}
}
walked += segL;
}
return { waterCount, totalSamples, maxConsecWater, ratio: totalSamples > 0 ? waterCount / totalSamples : 0 };
}
function findLandAStarPath(x1, y1, x2, y2) {
const dist = Math.hypot(x2 - x1, y2 - y1);
if (dist < 4) return isPointOnLand((x1 + x2) * 0.5, (y1 + y2) * 0.5) ? [[x1, y1], [x2, y2]] : null;
const pad = Math.min(110, Math.max(30, dist * 0.48));
const minX = Math.min(x1, x2) - pad;
const maxX = Math.max(x1, x2) + pad;
const minY = Math.max(4, Math.min(y1, y2) - pad);
const maxY = Math.min(LOGICAL_H - 4, Math.max(y1, y2) + pad);
const spanX = maxX - minX;
const spanY = maxY - minY;
const step = Math.max(2.2, Math.min(5.6, Math.max(spanX, spanY) / 46));
const cols = Math.min(54, Math.max(8, Math.ceil(spanX / step) + 1));
const rows = Math.min(54, Math.max(8, Math.ceil(spanY / step) + 1));
const toCol = x => Math.max(0, Math.min(cols - 1, Math.round((x - minX) / step)));
const toRow = y => Math.max(0, Math.min(rows - 1, Math.round((y - minY) / step)));
const sC = toCol(x1), sR = toRow(y1);
const eC = toCol(x2), eR = toRow(y2);
const total = cols * rows;
const startIdx = sR * cols + sC;
const endIdx = eR * cols + eC;
if (startIdx === endIdx) {
return sampleSegmentWaterHits(x1, y1, x2, y2, 1.8).waterCount === 0 ? [[x1, y1], [x2, y2]] : null;
}
const landCache = new Int8Array(total);
const inlandCache = new Int8Array(total);
const cellIsLand = idx => {
const cached = landCache[idx];
if (cached !== 0) return cached === 1;
const r = (idx / cols) | 0;
const c = idx - r * cols;
const px = minX + c * step;
const py = minY + r * step;
const ok = isPointOnLand(px, py) ? 1 : -1;
landCache[idx] = ok;
return ok === 1;
};
const cellIsInland = idx => {
const cached = inlandCache[idx];
if (cached !== 0) return cached === 1;
const r = (idx / cols) | 0;
const c = idx - r * cols;
const px = minX + c * step;
const py = minY + r * step;
const ok = isPointStrictlyInland(px, py, Math.max(1.4, step * 0.45)) ? 1 : -1;
inlandCache[idx] = ok;
return ok === 1;
};
const gScore = new Float32Array(total);
const fScore = new Float32Array(total);
const prev = new Int32Array(total);
const closed = new Uint8Array(total);
gScore.fill(1e9);
fScore.fill(1e9);
prev.fill(-1);
gScore[startIdx] = 0;
fScore[startIdx] = Math.hypot(eC - sC, eR - sR);
const open = [startIdx];
const dirs = [[-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, -1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [1, 1, 1.414]];
let expansions = 0;
let found = false;
while (open.length > 0 && expansions < 2800) {
let bestPos = 0;
let bestF = fScore[open[0]];
for (let i = 1; i < open.length; i++) {
const fv = fScore[open[i]];
if (fv < bestF) { bestF = fv; bestPos = i; }
}
const cur = open[bestPos];
open[bestPos] = open[open.length - 1];
open.pop();
if (closed[cur]) continue;
closed[cur] = 1;
expansions++;
if (cur === endIdx) { found = true; break; }
const cR = (cur / cols) | 0;
const cC = cur - cR * cols;
const curPx = minX + cC * step;
const curPy = minY + cR * step;
for (let d = 0; d < 8; d++) {
const nC = cC + dirs[d][0];
const nR = cR + dirs[d][1];
if (nC < 0 || nC >= cols || nR < 0 || nR >= rows) continue;
const nIdx = nR * cols + nC;
if (closed[nIdx]) continue;
// STRICT ZERO-WATER RULE: never step onto a water cell!
const isEndpoint = nIdx === endIdx || nIdx === startIdx;
if (!isEndpoint && !cellIsLand(nIdx)) continue;
const nPx = minX + nC * step;
const nPy = minY + nR * step;
// Prevent diagonal/edge hopping across narrow straits or fjords
if (!isPointOnLand((curPx + nPx) * 0.5, (curPy + nPy) * 0.5)) continue;
if (d >= 4) {
// Diagonal move: also check at least one orthogonal bridge cell is land
if (!cellIsLand(cR * cols + nC) && !cellIsLand(nR * cols + cC)) continue;
}
// Gently prefer interior continental paths over scraping exact shorelines
const coastPenalty = isEndpoint ? 0 : (cellIsInland(nIdx) ? 0 : 0.42);
const candG = gScore[cur] + dirs[d][2] + coastPenalty;
if (candG < gScore[nIdx]) {
gScore[nIdx] = candG;
prev[nIdx] = cur;
fScore[nIdx] = candG + Math.hypot(eC - nC, eR - nR);
open.push(nIdx);
}
}
}
if (!found) return null;
const gridPts = [];
let cur = endIdx;
while (cur !== -1) {
const r = (cur / cols) | 0;
const c = cur - r * cols;
gridPts.push([minX + c * step, minY + r * step]);
cur = prev[cur];
}
gridPts.reverse();
gridPts[0] = [x1, y1];
gridPts[gridPts.length - 1] = [x2, y2];
if (gridPts.length <= 2) {
return sampleSegmentWaterHits(x1, y1, x2, y2, 1.8).waterCount === 0 ? gridPts : null;
}
const pulled = [gridPts[0]];
let anchor = 0;
while (anchor < gridPts.length - 1) {
let far = gridPts.length - 1;
while (far > anchor + 1) {
const chk = sampleSegmentWaterHits(gridPts[anchor][0], gridPts[anchor][1], gridPts[far][0], gridPts[far][1], 1.9);
if (chk.waterCount === 0) break;
far--;
}
pulled.push(gridPts[far]);
anchor = far;
}
return pulled;
}
function findWaterAStarPath(x1, y1, x2, y2) {
const dist = Math.hypot(x2 - x1, y2 - y1);
if (dist < 6) return [[x1, y1], [x2, y2]];
const pad = Math.min(72, Math.max(20, dist * 0.42));
const minX = Math.min(x1, x2) - pad;
const maxX = Math.max(x1, x2) + pad;
const minY = Math.max(4, Math.min(y1, y2) - pad);
const maxY = Math.min(LOGICAL_H - 4, Math.max(y1, y2) + pad);
const spanX = maxX - minX;
const spanY = maxY - minY;
const step = Math.max(2.6, Math.min(6.4, Math.max(spanX, spanY) / 36));
const cols = Math.min(42, Math.max(7, Math.ceil(spanX / step) + 1));
const rows = Math.min(42, Math.max(7, Math.ceil(spanY / step) + 1));
const toCol = x => Math.max(0, Math.min(cols - 1, Math.round((x - minX) / step)));
const toRow = y => Math.max(0, Math.min(rows - 1, Math.round((y - minY) / step)));
const sC = toCol(x1), sR = toRow(y1);
const eC = toCol(x2), eR = toRow(y2);
const total = cols * rows;
const startIdx = sR * cols + sC;
const endIdx = eR * cols + eC;
if (startIdx === endIdx) return [[x1, y1], [x2, y2]];
const waterCache = new Int8Array(total);
const cellIsWater = idx => {
const cached = waterCache[idx];
if (cached !== 0) return cached === 1;
const r = (idx / cols) | 0;
const c = idx - r * cols;
const ok = !isPointOnLand(minX + c * step, minY + r * step) ? 1 : -1;
waterCache[idx] = ok;
return ok === 1;
};
const gScore = new Float32Array(total);
const fScore = new Float32Array(total);
const prev = new Int32Array(total);
const closed = new Uint8Array(total);
gScore.fill(1e9);
fScore.fill(1e9);
prev.fill(-1);
gScore[startIdx] = 0;
fScore[startIdx] = Math.hypot(eC - sC, eR - sR);
const open = [startIdx];
const dirs = [[-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1], [-1, -1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [1, 1, 1.414]];
let expansions = 0;
let found = false;
while (open.length > 0 && expansions < 1600) {
let bestPos = 0;
let bestF = fScore[open[0]];
for (let i = 1; i < open.length; i++) {
const fv = fScore[open[i]];
if (fv < bestF) { bestF = fv; bestPos = i; }
}
const cur = open[bestPos];
open[bestPos] = open[open.length - 1];
open.pop();
if (closed[cur]) continue;
closed[cur] = 1;
expansions++;
if (cur === endIdx) { found = true; break; }
const cR = (cur / cols) | 0;
const cC = cur - cR * cols;
const curPx = minX + cC * step;
const curPy = minY + cR * step;
for (let d = 0; d < 8; d++) {
const nC = cC + dirs[d][0];
const nR = cR + dirs[d][1];
if (nC < 0 || nC >= cols || nR < 0 || nR >= rows) continue;
const nIdx = nR * cols + nC;
if (closed[nIdx]) continue;
const nearEnds = (Math.abs(nC - sC) <= 1 && Math.abs(nR - sR) <= 1) || (Math.abs(nC - eC) <= 1 && Math.abs(nR - eR) <= 1);
const isWater = cellIsWater(nIdx);
if (!isWater && !nearEnds) continue;
const nPx = minX + nC * step;
const nPy = minY + nR * step;
if (!nearEnds && isPointOnLand((curPx + nPx) * 0.5, (curPy + nPy) * 0.5)) continue;
const candG = gScore[cur] + dirs[d][2] * (isWater ? 1.0 : 8.0);
if (candG < gScore[nIdx]) {
gScore[nIdx] = candG;
prev[nIdx] = cur;
fScore[nIdx] = candG + Math.hypot(eC - nC, eR - nR);
open.push(nIdx);
}
}
}
if (!found) return null;
const gridPts = [];
let cur = endIdx;
while (cur !== -1) {
const r = (cur / cols) | 0;
const c = cur - r * cols;
gridPts.push([minX + c * step, minY + r * step]);
cur = prev[cur];
}
gridPts.reverse();
gridPts[0] = [x1, y1];
gridPts[gridPts.length - 1] = [x2, y2];
if (gridPts.length <= 2) return gridPts;
const pulled = [gridPts[0]];
let anchor = 0;
while (anchor < gridPts.length - 1) {
let far = gridPts.length - 1;
while (far > anchor + 1) {
const chk = sampleSegmentLandHits(gridPts[anchor][0], gridPts[anchor][1], gridPts[far][0], gridPts[far][1], 2.4);
if (chk.landCount === 0) break;
far--;
}
pulled.push(gridPts[far]);
anchor = far;
}
return pulled;
}
function routeSeaSegmentOverWater(p1, p2) {
const chk = sampleSegmentLandHits(p1[0], p1[1], p2[0], p2[1], 2.6);
if (chk.landCount === 0) return [p1, p2];
const astar = findWaterAStarPath(p1[0], p1[1], p2[0], p2[1]);
if (astar && astar.length >= 2) return astar;
return [p1, p2];
}
function routeRailSegmentOverLand(p1, p2, allowGentleCurve = false) {
const x1 = p1[0], y1 = p1[1];
const x2 = p2[0], y2 = p2[1];
const dx = x2 - x1;
const dy = y2 - y1;
const dist = Math.hypot(dx, dy);
if (dist < 3.5) {
return isPointOnLand((x1 + x2) * 0.5, (y1 + y2) * 0.5) ? [p1, p2] : null;
}
const directChk = sampleSegmentWaterHits(x1, y1, x2, y2, 2.0);
if (directChk.waterCount === 0) {
if (allowGentleCurve && dist > 18) {
const arch = Math.min(11, Math.max(3.5, dist * 0.08));
const mx = (x1 + x2) * 0.5;
const myUp = (y1 + y2) * 0.5 - arch;
if (isPointStrictlyInland(mx, myUp, 1.5) && sampleSegmentWaterHits(x1, y1, mx, myUp, 2.0).waterCount === 0 && sampleSegmentWaterHits(mx, myUp, x2, y2, 2.0).waterCount === 0) {
return [p1, [mx, myUp], p2];
}
const myDn = (y1 + y2) * 0.5 + arch;
if (isPointStrictlyInland(mx, myDn, 1.5) && sampleSegmentWaterHits(x1, y1, mx, myDn, 2.0).waterCount === 0 && sampleSegmentWaterHits(mx, myDn, x2, y2, 2.0).waterCount === 0) {
return [p1, [mx, myDn], p2];
}
}
return [p1, p2];
}
const nx = -dy / dist;
const ny = dx / dist;
const offsets = [0.20, -0.20, 0.36, -0.36, 0.55, -0.55, 0.78, -0.78];
const tShifts = [0.5, 0.35, 0.65];
let bestBend = null;
let bestBendScore = Infinity;
for (let ti = 0; ti < tShifts.length; ti++) {
const t = tShifts[ti];
const bx = x1 + dx * t;
const by = y1 + dy * t;
for (let oi = 0; oi < offsets.length; oi++) {
const mag = dist * offsets[oi];
const cx = bx + nx * mag;
const cy = by + ny * mag;
if (cy < 4 || cy > LOGICAL_H - 4 || !isPointStrictlyInland(cx, cy, 1.4)) continue;
const c1 = sampleSegmentWaterHits(x1, y1, cx, cy, 2.0);
const c2 = sampleSegmentWaterHits(cx, cy, x2, y2, 2.0);
if (c1.waterCount === 0 && c2.waterCount === 0) {
const len = Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy);
if (len < bestBendScore) {
bestBendScore = len;
bestBend = [p1, [cx, cy], p2];
}
}
}
if (bestBend) break;
}
if (bestBend) return bestBend;
const astar = findLandAStarPath(x1, y1, x2, y2);
if (astar && astar.length >= 2) return astar;
// NEVER silently cross water for a train! Return null so caller falls back cleanly to sea/air.
return null;
}
function getCuratedRailWaypoints(aId, bId) {
const fwd = aId < bId;
const key = fwd ? `${aId}|${bId}` : `${bId}|${aId}`;
const list = RAIL_CORRIDOR_LONLAT[key];
if (!list || list.length === 0) return null;
const pts = [];
const addPt = ([lon, lat]) => {
const [px, py] = projectLonLat(lon, lat);
pts.push(isPointStrictlyInland(px, py, 1.2) ? [px, py] : snapPointInland(px, py, null, 1.2));
};
if (fwd) {
for (let i = 0; i < list.length; i++) addPt(list[i]);
} else {
for (let i = list.length - 1; i >= 0; i--) addPt(list[i]);
}
return pts;
}
function catmullRomSmoothPath(pts, segSubdivs = 6, terrainConstraint = null) {
if (!pts || pts.length < 3) return pts;
const out = [pts[0]];
const n = pts.length;
for (let i = 0; i < n - 1; i++) {
const p0 = pts[i > 0 ? i - 1 : 0];
const p1 = pts[i];
const p2 = pts[i + 1];
const p3 = pts[i + 2 < n ? i + 2 : n - 1];
const d01 = Math.pow(Math.max(0.01, Math.hypot(p1[0] - p0[0], p1[1] - p0[1])), 0.5);
const d12 = Math.pow(Math.max(0.01, Math.hypot(p2[0] - p1[0], p2[1] - p1[1])), 0.5);
const d23 = Math.pow(Math.max(0.01, Math.hypot(p3[0] - p2[0], p3[1] - p2[1])), 0.5);
const t0 = 0;
const t1 = t0 + (i === 0 ? d12 : d01);
const t2 = t1 + d12;
const t3 = t2 + (i === n - 2 ? d12 : d23);
const q0 = i === 0 ? [p1[0] - (p2[0] - p1[0]), p1[1] - (p2[1] - p1[1])] : p0;
const q3 = i === n - 2 ? [p2[0] + (p2[0] - p1[0]), p2[1] + (p2[1] - p1[1])] : p3;
const segDist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
const steps = Math.max(3, Math.min(14, Math.round(segDist / 13) + 2, segSubdivs + 5));
for (let s = 1; s <= steps; s++) {
const frac = s / steps;
const t = t1 + (t2 - t1) * frac;
const a1x = ((t1 - t) / (t1 - t0)) * q0[0] + ((t - t0) / (t1 - t0)) * p1[0];
const a1y = ((t1 - t) / (t1 - t0)) * q0[1] + ((t - t0) / (t1 - t0)) * p1[1];
const a2x = ((t2 - t) / (t2 - t1)) * p1[0] + ((t - t1) / (t2 - t1)) * p2[0];
const a2y = ((t2 - t) / (t2 - t1)) * p1[1] + ((t - t1) / (t2 - t1)) * p2[1];
const a3x = ((t3 - t) / (t3 - t2)) * p2[0] + ((t - t2) / (t3 - t2)) * q3[0];
const a3y = ((t3 - t) / (t3 - t2)) * p2[1] + ((t - t2) / (t3 - t2)) * q3[1];
const b1x = ((t2 - t) / (t2 - t0)) * a1x + ((t - t0) / (t2 - t0)) * a2x;
const b1y = ((t2 - t) / (t2 - t0)) * a1y + ((t - t0) / (t2 - t0)) * a2y;
const b2x = ((t3 - t) / (t3 - t1)) * a2x + ((t - t1) / (t3 - t1)) * a3x;
const b2y = ((t3 - t) / (t3 - t1)) * a2y + ((t - t1) / (t3 - t1)) * a3y;
let cx = ((t2 - t) / (t2 - t1)) * b1x + ((t - t1) / (t2 - t1)) * b2x;
let cy = ((t2 - t) / (t2 - t1)) * b1y + ((t - t1) / (t2 - t1)) * b2y;
if (terrainConstraint && s < steps) {
const lx = p1[0] + (p2[0] - p1[0]) * frac;
const ly = p1[1] + (p2[1] - p1[1]) * frac;
if (terrainConstraint === 'land') {
// Pull back smoothly toward the land-verified chord if the spline overshoots into water
if (!isPointOnLand(cx, cy)) {
let okFound = false;
for (let pull = 0.5; pull >= 0.0; pull -= 0.25) {
const tx = lx + (cx - lx) * pull;
const ty = ly + (cy - ly) * pull;
if (isPointOnLand(tx, ty)) { cx = tx; cy = ty; okFound = true; break; }
}
if (!okFound) { cx = lx; cy = ly; }
}
} else if (terrainConstraint === 'water') {
const isVeryPortEdge = (i === 0 && frac < 0.22) || (i === n - 2 && frac > 0.78);
if (!isVeryPortEdge && isPointOnLand(cx, cy)) {
let okFound = false;
for (let pull = 0.5; pull >= 0.0; pull -= 0.25) {
const tx = lx + (cx - lx) * pull;
const ty = ly + (cy - ly) * pull;
if (!isPointOnLand(tx, ty)) { cx = tx; cy = ty; okFound = true; break; }
}
if (!okFound && !isPointOnLand(lx, ly)) { cx = lx; cy = ly; }
}
}
}
out.push([cx, cy]);
}
}
return out;
}
function getNationPortsXY(nationId) {
const def = COUNTRIES_MAP[nationId];
if (!def || def.isLandlocked) return [];
if (_autoNationPortCache[nationId]) return _autoNationPortCache[nationId];
const spec = NATION_PORTS_LONLAT[nationId];
const names = NATION_PORT_NAMES[nationId];
if (spec && spec.length > 0) {
const curated = spec.map(([lon, lat, nodeKey], idx) => {
const [rawX, rawY] = projectLonLat(lon, lat);
const nd = MARITIME_NODES_XY[nodeKey];
const [sx, sy] = nd ? snapPortToCoastline(rawX, rawY, nd.x, nd.y, nationId) : [rawX, rawY];
const portName = (names && names[idx]) ? names[idx] : (def.capital || def.name || nationId);
return { x: sx, y: sy, node: nodeKey, portName, slotKey: `p${idx}` };
});
if (Array.isArray(def.polys) && def.polys.length > 0) _autoNationPortCache[nationId] = curated;
return curated;
}
if (!def.capXY) return [];
// Smart multi-coast automatic seaport generator: scans all coastal edges of the nation's polygons
const candidates = [];
if (Array.isArray(def.polys) && def.polys.length > 0) {
const probeAngles = [0, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75, Math.PI, -Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25];
for (let p = 0; p < def.polys.length; p++) {
const poly = def.polys[p];
if (!poly || poly.length < 3) continue;
const stride = Math.max(1, Math.floor(poly.length / 44));
for (let vi = 0; vi < poly.length; vi += stride) {
const vx = poly[vi][0];
const vy = poly[vi][1];
// Verify this boundary vertex truly borders open water (not an inland border with a neighbor)
let facesWater = false;
for (let ai = 0; ai < probeAngles.length; ai++) {
const px = wrapLogicalX(vx + Math.cos(probeAngles[ai]) * 2.8);
const py = vy + Math.sin(probeAngles[ai]) * 2.8;
if (!isPointOnLand(px, py)) { facesWater = true; break; }
}
if (!facesWater) continue;
const nk = findNearestMaritimeNode(vx, vy);
const nd = MARITIME_NODES_XY[nk];
if (!nd) continue;
const dx = shortestWrappedDeltaX(vx, nd.x);
const dy = nd.y - vy;
const dNode = Math.hypot(dx, dy);
if (dNode < 0.5) continue;
const approachLand = sampleSegmentLandHits(vx, vy, vx + dx, vy + dy, 3.6).landCount;
const dCap = Math.hypot(shortestWrappedDeltaX(vx, def.capXY[0]), vy - def.capXY[1]);
const score = dNode + approachLand * 18 + dCap * 0.28;
candidates.push({ x: vx, y: vy, node: nk, score, dCap });
}
}
}
const picked = [];
if (candidates.length > 0) {
candidates.sort((a, b) => a.score - b.score);
const c0 = candidates[0];
const nd0 = MARITIME_NODES_XY[c0.node];
const [sx0, sy0] = nd0 ? snapPortToCoastline(c0.x, c0.y, nd0.x, nd0.y, nationId) : [c0.x, c0.y];
picked.push({ x: sx0, y: sy0, node: c0.node, portName: def.capital || def.name || nationId, slotKey: 'p0' });
// Automatically add a second coastal port if the nation has a distinct secondary maritime facade
const spanW = def._bounds ? (def._bounds.maxX - def._bounds.minX) : 0;
const spanH = def._bounds ? (def._bounds.maxY - def._bounds.minY) : 0;
if (Math.max(spanW, spanH) >= 34) {
for (let ci = 1; ci < candidates.length; ci++) {
const c = candidates[ci];
const sep = Math.hypot(shortestWrappedDeltaX(c.x, sx0), c.y - sy0);
if (sep >= 26 && c.node !== c0.node) {
const nd1 = MARITIME_NODES_XY[c.node];
const [sx1, sy1] = nd1 ? snapPortToCoastline(c.x, c.y, nd1.x, nd1.y, nationId) : [c.x, c.y];
const dirDx = shortestWrappedDeltaX(def.capXY[0], sx1);
const dirDy = sy1 - def.capXY[1];
const dirTag = Math.abs(dirDx) > Math.abs(dirDy)
? (dirDx >= 0 ? 'Est' : 'Ouest')
: (dirDy >= 0 ? 'Sud' : 'Nord');
const baseCap = def.capital || def.name || nationId;
picked.push({ x: sx1, y: sy1, node: c.node, portName: `${baseCap}-${dirTag}`, slotKey: 'p1' });
break;
}
}
}
}
if (picked.length === 0) {
const nk = findNearestMaritimeNode(def.capXY[0], def.capXY[1]);
const nd = MARITIME_NODES_XY[nk];
const [sx, sy] = nd ? snapPortToCoastline(def.capXY[0], def.capXY[1], nd.x, nd.y, nationId) : [def.capXY[0], def.capXY[1]];
picked.push({ x: sx, y: sy, node: nk, portName: def.capital || def.name || nationId, slotKey: 'p0' });
}
if (Array.isArray(def.polys) && def.polys.length > 0) _autoNationPortCache[nationId] = picked;
return picked;
}
function getNationHubAnchors(nationId) {
if (_nationHubAnchorCache[nationId]) return _nationHubAnchorCache[nationId];
const def = COUNTRIES_MAP[nationId];
if (!def || !def.capXY) return null;
const capX = def.capXY[0];
const capY = def.capXY[1];
const ports = getNationPortsXY(nationId);
const capLabel = def.capital || def.name || nationId;
const railShort = NATION_RAIL_TERMINAL_NAMES[nationId] || capLabel;
const railName = NATION_RAIL_TERMINAL_NAMES[nationId]
? `Terminal ${NATION_RAIL_TERMINAL_NAMES[nationId]}`
: `Terminal Fret ${capLabel}`;
const airShort = NATION_AIRPORT_NAMES[nationId] || capLabel;
const airName = NATION_AIRPORT_NAMES[nationId]
? `Aéroport ${NATION_AIRPORT_NAMES[nationId]}`
: `Aéroport Cargo ${capLabel}`;
const minDistToList = (x, y, pts) => {
let best = Infinity;
for (let i = 0; i < pts.length; i++) {
const d = Math.hypot(shortestWrappedDeltaX(x, pts[i].x), y - pts[i].y);
if (d < best) best = d;
}
return best;
};
// 1. Place Rail Terminal strictly inland & cleanly separated from coastal seaports
let [railX, railY] = snapPointInland(capX, capY, nationId, 1.8);
if (ports.length > 0 && minDistToList(railX, railY, ports) < 5.5) {
let bestPt = [railX, railY];
let bestScore = minDistToList(railX, railY, ports);
const radii = [5.0, 7.5, 10.5];
for (let ri = 0; ri < radii.length; ri++) {
for (let k = 0; k < 12; k++) {
const a = (k / 12) * Math.PI * 2;
const cx = wrapLogicalX(capX + Math.cos(a) * radii[ri]);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, capY + Math.sin(a) * radii[ri]));
if (!isPointInsideCountry(cx, cy, def) || !isPointStrictlyInland(cx, cy, 1.5)) continue;
const dPort = minDistToList(cx, cy, ports);
const sc = Math.min(12, dPort) - radii[ri] * 0.25;
if (sc > bestScore) { bestScore = sc; bestPt = [cx, cy]; }
}
}
railX = bestPt[0];
railY = bestPt[1];
}
// 2. Place Cargo Airport strictly on land & cleanly offset from BOTH Rail Terminal and Seaports
const avoidPts = ports.concat([{ x: railX, y: railY }]);
let airX = railX;
let airY = railY;
let bestAirScore = -Infinity;
const airRadii = [5.2, 7.8, 10.8, 3.4, 2.4, 1.6];
for (let ri = 0; ri < airRadii.length; ri++) {
const r = airRadii[ri];
for (let k = 0; k < 16; k++) {
const a = (k / 16) * Math.PI * 2 - Math.PI * 0.25;
const cx = wrapLogicalX(capX + Math.cos(a) * r);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, capY + Math.sin(a) * r));
if (!isPointInsideCountry(cx, cy, def) || !isPointOnLand(cx, cy)) continue;
const dAvoid = minDistToList(cx, cy, avoidPts);
const inlandBonus = isPointStrictlyInland(cx, cy, 1.4) ? 2.5 : 0;
const sc = Math.min(11, dAvoid) + inlandBonus - Math.abs(r - 6.5) * 0.22;
if (sc > bestAirScore) {
bestAirScore = sc;
airX = cx;
airY = cy;
}
}
}
// Guarantee distinct coordinates in microstates / compact nations so Airport & Rail never collapse onto the same pixel
if (Math.hypot(shortestWrappedDeltaX(airX, railX), airY - railY) < 2.2) {
let fbScore = -Infinity;
let fbX = wrapLogicalX(railX + 2.4);
let fbY = Math.max(4, Math.min(LOGICAL_H - 4, railY - 1.6));
for (let k = 0; k < 16; k++) {
const a = (k / 16) * Math.PI * 2 - Math.PI * 0.2;
const cx = wrapLogicalX(railX + Math.cos(a) * 2.6);
const cy = Math.max(4, Math.min(LOGICAL_H - 4, railY + Math.sin(a) * 2.6));
const insideBonus = isPointInsideCountry(cx, cy, def) ? 8 : 0;
const landBonus = isPointOnLand(cx, cy) ? 5 : 0;
const dAvoid = minDistToList(cx, cy, avoidPts);
const sc = insideBonus + landBonus + Math.min(6, dAvoid);
if (sc > fbScore) {
fbScore = sc;
fbX = cx;
fbY = cy;
}
}
airX = fbX;
airY = fbY;
}
const anchors = {
rail: { x: railX, y: railY, name: railName, shortName: railShort, slotKey: 'r0' },
air: { x: airX, y: airY, name: airName, shortName: airShort, slotKey: 'a0' }
};
if (Array.isArray(def.polys) && def.polys.length > 0) _nationHubAnchorCache[nationId] = anchors;
return anchors;
}
function getNationRailTerminal(nationId) {
const anc = getNationHubAnchors(nationId);
return anc ? anc.rail : null;
}
function getNationAirport(nationId) {
const anc = getNationHubAnchors(nationId);
return anc ? anc.air : null;
}
function _putRouteGeomCache(key, val) {
const maxRouteGeomCap = (typeof window !== 'undefined' && window.__HEGEMONIE_PC_CACHE_LIMITS__ && window.__HEGEMONIE_PC_CACHE_LIMITS__.maxRouteGeomCache) || 512;
if (_routeGeomCache.size >= maxRouteGeomCap) {
const firstKey = _routeGeomCache.keys().next().value;
if (firstKey !== undefined) _routeGeomCache.delete(firstKey);
}
_routeGeomCache.set(key, val);
return val;
}
function _buildRouteEnvSig(straitStatusMap, warPairSet) {
let blkSig = '';
if (state && state.straitBlockades) {
const ks = Object.keys(state.straitBlockades);
if (ks.length > 0) blkSig = ks.sort().join(',');
}
const warCount = warPairSet ? warPairSet.size : 0;
const hasGrid = (typeof SPATIAL_POLY_GRID !== 'undefined' && SPATIAL_POLY_GRID) ? 1 : 0;
const atlasVer = typeof ATLAS_VERSION === 'number' ? ATLAS_VERSION : ((typeof ATLAS_LOADED !== 'undefined' && ATLAS_LOADED) ? 1 : 0);
return `${blkSig}#w${warCount}#g${hasGrid}#a${atlasVer}`;
}
function bridgeAntimeridianEqualEarth(pts, maxStepPx = 22, isAir = false) {
if (!pts || pts.length < 2) return pts;
const out = [pts[0]];
const n = pts.length;
const yMin = (typeof EE_BAND_TOP_Y === 'number' ? EE_BAND_TOP_Y : 6) + 6;
const yMax = (typeof EE_BAND_BOT_Y === 'number' ? EE_BAND_BOT_Y : LOGICAL_H - 6) - 6;
for (let i = 0; i < n - 1; i++) {
const p1 = pts[i];
const p2 = pts[i + 1];
const dx = p2[0] - p1[0];
const dy = p2[1] - p1[1];
const segLen = Math.hypot(dx, dy);
const needsBridge = segLen > maxStepPx * 1.45 && (isAir ? Math.abs(dx) > 26 : segLen > 38);
if (!needsBridge) {
out.push(p2);
continue;
}
const p0 = i > 0 ? pts[i - 1] : null;
const p3 = i + 2 < n ? pts[i + 2] : null;
let slope1 = Math.abs(dx) > 1e-3 ? (dy / dx) : 0;
let slope2 = slope1;
if (p0) {
const d0x = p1[0] - p0[0];
const d0y = p1[1] - p0[1];
if (d0x * dx > 0 && Math.abs(d0x) > 1.5) {
slope1 = Math.max(-0.62, Math.min(0.62, d0y / d0x));
}
}
if (p3) {
const d3x = p3[0] - p2[0];
const d3y = p3[1] - p2[1];
if (d3x * dx > 0 && Math.abs(d3x) > 1.5) {
slope2 = Math.max(-0.62, Math.min(0.62, d3y / d3x));
}
}
const tangentScale = isAir ? 0.78 : 0.68;
const m1x = dx;
const m2x = dx;
const maxMy = segLen * (isAir ? 0.36 : 0.28);
const m1y = Math.max(-maxMy, Math.min(maxMy, slope1 * dx * tangentScale + dy * (1 - tangentScale)));
const m2y = Math.max(-maxMy, Math.min(maxMy, slope2 * dx * tangentScale + dy * (1 - tangentScale)));
const subdivs = Math.max(2, Math.min(22, Math.ceil(segLen / maxStepPx)));
for (let s = 1; s <= subdivs; s++) {
if (s === subdivs) {
out.push(p2);
continue;
}
const t = s / subdivs;
const t2 = t * t;
const t3 = t2 * t;
const h00 = 2 * t3 - 3 * t2 + 1;
const h10 = t3 - 2 * t2 + t;
const h01 = -2 * t3 + 3 * t2;
const h11 = t3 - t2;
const lx = p1[0] + dx * t;
const ly = p1[1] + dy * t;
let hx = h00 * p1[0] + h10 * m1x + h01 * p2[0] + h11 * m2x;
let hy = Math.max(yMin, Math.min(yMax, h00 * p1[1] + h10 * m1y + h01 * p2[1] + h11 * m2y));
if (!isAir && typeof isPointOnLand === 'function' && isPointOnLand(hx, hy)) {
hx = lx;
hy = ly;
}
out.push([hx, hy]);
}
}
return out;
}
function buildTradeRouteGeometry(aId, bId, isPlayerRoute = false, straitStatusMap = null, warPairSet = null, forcedMode = null) {
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
if (!defA || !defB || !defA.capXY || !defB.capXY) return null;
const envSig = _buildRouteEnvSig(straitStatusMap, warPairSet);
const cacheKey = `g|${aId}|${bId}|${isPlayerRoute ? 1 : 0}|${forcedMode || 'auto'}|${envSig}`;
if (_routeGeomCache.has(cacheKey)) return _routeGeomCache.get(cacheKey);
const isIslandA = !Array.isArray(defA.landNeighbors) || defA.landNeighbors.length === 0;
const isIslandB = !Array.isArray(defB.landNeighbors) || defB.landNeighbors.length === 0;
const directLand = Array.isArray(defA.landNeighbors) && defA.landNeighbors.includes(bId);
const eitherLandlocked = Boolean(defA.isLandlocked || defB.isLandlocked);
const directDist = Math.hypot(shortestWrappedDeltaX(defA.capXY[0], defB.capXY[0]), defB.capXY[1] - defA.capXY[1]);
const sameLandmass = defA.continent === defB.continent || (['EU', 'AS', 'ME'].includes(defA.continent) && ['EU', 'AS', 'ME'].includes(defB.continent)) || (['NA', 'SA'].includes(defA.continent) && ['NA', 'SA'].includes(defB.continent));
const econA = typeof computeEconCorridorProfile === 'function' ? computeEconCorridorProfile(aId) : null;
const econB = typeof computeEconCorridorProfile === 'function' ? computeEconCorridorProfile(bId) : null;
const dynRailMax = (econA && econB) ? Math.round((econA.railMaxDist + econB.railMaxDist) * 0.5) : 220;
const canAttemptRail = !isIslandA && !isIslandB;
let wantLand = canAttemptRail && ((eitherLandlocked && sameLandmass) || directLand || (sameLandmass && directDist <= dynRailMax));
if (forcedMode === 'sea' && !eitherLandlocked) wantLand = false;
else if (forcedMode === 'rail' && canAttemptRail && sameLandmass) wantLand = true;
if (eitherLandlocked && !wantLand) return _putRouteGeomCache(cacheKey, null);
let isMaritime = !wantLand;
let rawPts = [];
const straitsUsed = [];
let avoidedStraits = [];
let transitCountries = [];
let avoidedCountries = [];
let rerouted = false;
let rerouteReason = '';
let detourRatio = 1.0;
let hostileTransitCountry = null;
let portNameA = '';
let portNameB = '';
let hubSlotA = 'r0';
let hubSlotB = 'r0';
let hubNameA = '';
let hubNameB = '';
if (wantLand) {
const baseLand = computeLandTransitPath(aId, bId, isPlayerRoute, warPairSet, true);
const dynLand = computeLandTransitPath(aId, bId, isPlayerRoute, warPairSet, false);
if (dynLand && dynLand.ids.length >= 2 && (eitherLandlocked || dynLand.geoDist <= Math.max(290, directDist * 2.15))) {
transitCountries = dynLand.ids.slice(1, -1);
const railNodes = [];
for (let i = 0; i < dynLand.ids.length; i++) {
const curId = dynLand.ids[i];
const d = COUNTRIES_MAP[curId];
if (!d || !d.capXY) continue;
if (i > 0) {
const prevId = dynLand.ids[i - 1];
const curated = getCuratedRailWaypoints(prevId, curId);
if (curated && curated.length > 0) {
for (let wi = 0; wi < curated.length; wi++) railNodes.push(curated[wi]);
}
}
const term = getNationRailTerminal(curId);
const pt = term ? [term.x, term.y] : snapPointInland(d.capXY[0], d.capXY[1], curId, 1.6);
railNodes.push(pt);
}
if (railNodes.length >= 2) {
const unwrappedNodes = [[railNodes[0][0], railNodes[0][1]]];
for (let i = 1; i < railNodes.length; i++) {
const prev = unwrappedNodes[unwrappedNodes.length - 1];
unwrappedNodes.push([shortestWrappedTargetX(prev[0], railNodes[i][0]), railNodes[i][1]]);
}
const singleHop = unwrappedNodes.length === 2;
rawPts.push(unwrappedNodes[0]);
let railBlockedByWater = false;
for (let i = 0; i < unwrappedNodes.length - 1; i++) {
const segRouted = routeRailSegmentOverLand(unwrappedNodes[i], unwrappedNodes[i + 1], singleHop);
if (!segRouted || segRouted.length < 2) {
railBlockedByWater = true;
break;
}
for (let si = 1; si < segRouted.length; si++) rawPts.push(segRouted[si]);
}
// STRICT ZERO-WATER AUDIT FOR TRAINS
const railAudit = railBlockedByWater ? { waterCount: 99, maxConsecWater: 99, ratio: 1 } : auditRailPathWater(rawPts);
if (railBlockedByWater || railAudit.waterCount > 0) {
rawPts = [];
if (!eitherLandlocked) {
isMaritime = true;
} else {
return _putRouteGeomCache(cacheKey, null);
}
}
}
if (!isMaritime && rawPts.length >= 2) {
const tA = getNationRailTerminal(aId);
const tB = getNationRailTerminal(bId);
hubSlotA = tA ? tA.slotKey : 'r0';
hubSlotB = tB ? tB.slotKey : 'r0';
hubNameA = tA ? tA.name : '';
hubNameB = tB ? tB.name : '';
portNameA = tA ? tA.shortName : (defA.capital || aId);
portNameB = tB ? tB.shortName : (defB.capital || bId);
if (baseLand) {
const baseMid = baseLand.ids.slice(1, -1);
for (let bi = 0; bi < baseMid.length; bi++) {
if (!transitCountries.includes(baseMid[bi])) {
const st = getTransitCountryStatus(aId, bId, baseMid[bi], isPlayerRoute, warPairSet, 'rail');
if (st === 'blocked' || st === 'hostile') avoidedCountries.push(baseMid[bi]);
}
}
if (avoidedCountries.length > 0 && baseLand.geoDist > 1) {
rerouted = true;
detourRatio = Math.max(1.08, Math.min(2.4, dynLand.geoDist / baseLand.geoDist));
const avNames = avoidedCountries.slice(0, 2).map(cid => getNationDisplayName(cid)).join(', ');
rerouteReason = `Contournement ferroviaire (évite ${avNames})`;
}
}
for (let ti = 0; ti < transitCountries.length; ti++) {
const st = getTransitCountryStatus(aId, bId, transitCountries[ti], isPlayerRoute, warPairSet, 'rail');
if (st === 'hostile' || st === 'blocked') {
hostileTransitCountry = transitCountries[ti];
break;
}
}
}
} else if (!eitherLandlocked) {
isMaritime = true;
if (baseLand && baseLand.ids.length > 2) {
const baseMid = baseLand.ids.slice(1, -1);
for (let bi = 0; bi < baseMid.length; bi++) {
const st = getTransitCountryStatus(aId, bId, baseMid[bi], isPlayerRoute, warPairSet, 'rail');
if (st === 'blocked' || st === 'hostile') avoidedCountries.push(baseMid[bi]);
}
if (avoidedCountries.length > 0) {
rerouted = true;
const avNames = avoidedCountries.slice(0, 2).map(cid => getNationDisplayName(cid)).join(', ');
rerouteReason = `Bascule maritime (transit bloqué via ${avNames})`;
}
}
} else {
return _putRouteGeomCache(cacheKey, null);
}
}
if (isMaritime) {
const portsA = getNationPortsXY(aId);
const portsB = getNationPortsXY(bId);
if (portsA.length === 0 || portsB.length === 0) return _putRouteGeomCache(cacheKey, null);
const penPack = buildStraitPenaltiesForPair(aId, bId, isPlayerRoute, straitStatusMap, warPairSet);
const penalties = penPack ? penPack.penalties : null;
const penReasons = penPack ? penPack.reasons : null;
let bestBase = null;
let bestBaseTot = Infinity;
let bestCombo = null;
let bestTotal = Infinity;
for (let i = 0; i < portsA.length; i++) {
for (let j = 0; j < portsB.length; j++) {
const pA = portsA[i];
const pB = portsB[j];
const nA = MARITIME_NODES_XY[pA.node];
const nB = MARITIME_NODES_XY[pB.node];
const dStart = nA ? Math.hypot(shortestWrappedDeltaX(pA.x, nA.x), nA.y - pA.y) : 0;
const dEnd = nB ? Math.hypot(shortestWrappedDeltaX(pB.x, nB.x), nB.y - pB.y) : 0;
const baseSea = computeSeaNodePath(pA.node, pB.node, null);
const baseTot = baseSea.dist + dStart + dEnd;
if (baseTot < bestBaseTot) {
bestBaseTot = baseTot;
bestBase = { pA, pB, sea: baseSea };
}
const sea = penalties ? computeSeaNodePath(pA.node, pB.node, penalties) : baseSea;
const tot = sea.dist + dStart + dEnd;
if (tot < bestTotal) {
bestTotal = tot;
bestCombo = { pA, pB, sea, geoTot: (sea.geoDist || sea.dist) + dStart + dEnd };
}
}
}
if (bestCombo) {
portNameA = bestCombo.pA.portName || '';
portNameB = bestCombo.pB.portName || '';
hubSlotA = bestCombo.pA.slotKey || 'p0';
hubSlotB = bestCombo.pB.slotKey || 'p0';
hubNameA = '';
hubNameB = '';
const seaWaypoints = [];
const sk = bestCombo.sea.keys.slice();
// Trim unnecessary port backtracking hooks if direct open-water departure to the 2nd node is shorter & clear!
if (sk.length >= 2) {
const nd0 = MARITIME_NODES_XY[sk[0]];
const nd1 = MARITIME_NODES_XY[sk[1]];
if (nd0 && nd1 && !nd0.strait) {
const dVia0 = Math.hypot(shortestWrappedDeltaX(bestCombo.pA.x, nd0.x), nd0.y - bestCombo.pA.y) + Math.hypot(shortestWrappedDeltaX(nd0.x, nd1.x), nd1.y - nd0.y);
const x1u = shortestWrappedTargetX(bestCombo.pA.x, nd1.x);
const dDirect = Math.hypot(x1u - bestCombo.pA.x, nd1.y - bestCombo.pA.y);
if (dDirect < dVia0 * 0.96 && sampleSegmentLandHits(bestCombo.pA.x, bestCombo.pA.y, x1u, nd1.y, 2.6).landCount === 0) {
sk.shift();
}
}
}
if (sk.length >= 2) {
const ndL = MARITIME_NODES_XY[sk[sk.length - 1]];
const ndP = MARITIME_NODES_XY[sk[sk.length - 2]];
if (ndL && ndP && !ndL.strait) {
const dViaL = Math.hypot(shortestWrappedDeltaX(ndP.x, ndL.x), ndL.y - ndP.y) + Math.hypot(shortestWrappedDeltaX(ndL.x, bestCombo.pB.x), bestCombo.pB.y - ndL.y);
const xBu = shortestWrappedTargetX(ndP.x, bestCombo.pB.x);
const dDirect = Math.hypot(xBu - ndP.x, bestCombo.pB.y - ndP.y);
if (dDirect < dViaL * 0.96 && sampleSegmentLandHits(ndP.x, ndP.y, xBu, bestCombo.pB.y, 2.6).landCount === 0) {
sk.pop();
}
}
}
seaWaypoints.push([bestCombo.pA.x, bestCombo.pA.y]);
for (let k = 0; k < sk.length; k++) {
const nd = MARITIME_NODES_XY[sk[k]];
if (nd) {
seaWaypoints.push([nd.x, nd.y]);
if (nd.strait && !straitsUsed.includes(nd.strait)) straitsUsed.push(nd.strait);
}
}
seaWaypoints.push([bestCombo.pB.x, bestCombo.pB.y]);
// Unwrap and route any coastal approach/leg around headlands so ships never sail over peninsulas
const unwrappedSea = [[seaWaypoints[0][0], seaWaypoints[0][1]]];
for (let k = 1; k < seaWaypoints.length; k++) {
const prev = unwrappedSea[unwrappedSea.length - 1];
unwrappedSea.push([shortestWrappedTargetX(prev[0], seaWaypoints[k][0]), seaWaypoints[k][1]]);
}
rawPts = [unwrappedSea[0]];
for (let k = 0; k < unwrappedSea.length - 1; k++) {
const seg = routeSeaSegmentOverWater(unwrappedSea[k], unwrappedSea[k + 1]);
for (let si = 1; si < seg.length; si++) rawPts.push(seg[si]);
}
if (penalties && bestBase) {
const baseStraits = [];
const bsk = bestBase.sea.keys;
for (let k = 0; k < bsk.length; k++) {
const bnd = MARITIME_NODES_XY[bsk[k]];
if (bnd && bnd.strait && !baseStraits.includes(bnd.strait)) baseStraits.push(bnd.strait);
}
for (let si = 0; si < baseStraits.length; si++) {
const bsid = baseStraits[si];
if (penalties[bsid] && !straitsUsed.includes(bsid)) {
avoidedStraits.push(bsid);
}
}
if (avoidedStraits.length > 0) {
rerouted = true;
detourRatio = bestBaseTot > 1 ? Math.max(1.12, Math.min(2.6, bestCombo.geoTot / bestBaseTot)) : 1.25;
const firstAvoid = avoidedStraits[0];
const why = (penReasons && penReasons[firstAvoid]) ? penReasons[firstAvoid] : (STRAITS_MAP[firstAvoid]?.short || firstAvoid);
const capeHint = (firstAvoid === 'suez' || firstAvoid === 'bab_el_mandeb') ? ' via Cap de Bonne-Espérance'
: firstAvoid === 'panama' ? ' via Cap Horn'
: firstAvoid === 'malacca' ? ' via Sonde / Lombok'
: firstAvoid === 'taiwan' ? ' via Mer des Philippines'
: '';
rerouteReason = `Déroutement maritime${capeHint} (${why})`;
}
}
}
}
if (rawPts.length < 2) return null;
const unwrapped = [[rawPts[0][0], rawPts[0][1]]];
for (let i = 1; i < rawPts.length; i++) {
const lastPt = unwrapped[unwrapped.length - 1];
const prevX = lastPt[0];
const prevY = lastPt[1];
const nx = shortestWrappedTargetX(prevX, rawPts[i][0]);
const ny = rawPts[i][1];
if (!Number.isFinite(nx) || !Number.isFinite(ny)) continue;
const isLastRaw = (i === rawPts.length - 1);
const minStepDist = isMaritime ? 2.0 : 0.85;
if (isLastRaw || Math.hypot(nx - prevX, ny - prevY) >= minStepDist) {
if (Math.hypot(nx - prevX, ny - prevY) >= 0.35) {
unwrapped.push([nx, ny]);
}
}
}
if (unwrapped.length < 2) return null;
const bridgedUnwrapped = isMaritime ? bridgeAntimeridianEqualEarth(unwrapped, 24, false) : unwrapped;
let smoothPts = catmullRomSmoothPath(bridgedUnwrapped, isMaritime ? 6 : 5, isMaritime ? 'water' : 'land');
// Final ironclad post-smoothing land verification for rail routes
if (!isMaritime) {
const postAudit = auditRailPathWater(smoothPts);
if (postAudit.waterCount > 0) {
const rawCheck = auditRailPathWater(unwrapped);
if (rawCheck.waterCount === 0) {
smoothPts = unwrapped;
} else {
const exactRaw = [[rawPts[0][0], rawPts[0][1]]];
for (let i = 1; i < rawPts.length; i++) {
const prev = exactRaw[exactRaw.length - 1];
const rx = shortestWrappedTargetX(prev[0], rawPts[i][0]);
const ry = rawPts[i][1];
if (Number.isFinite(rx) && Number.isFinite(ry) && Math.hypot(rx - prev[0], ry - prev[1]) >= 0.2) exactRaw.push([rx, ry]);
}
if (exactRaw.length >= 2 && auditRailPathWater(exactRaw).waterCount === 0) {
smoothPts = exactRaw;
} else {
return _putRouteGeomCache(cacheKey, null);
}
}
}
}
const cumLen = [0];
let totalLen = 0;
let minX = smoothPts[0][0], maxX = smoothPts[0][0];
let minY = smoothPts[0][1], maxY = smoothPts[0][1];
for (let i = 1; i < smoothPts.length; i++) {
const dx = smoothPts[i][0] - smoothPts[i - 1][0];
const dy = smoothPts[i][1] - smoothPts[i - 1][1];
totalLen += Math.hypot(dx, dy);
cumLen.push(totalLen);
if (smoothPts[i][0] < minX) minX = smoothPts[i][0];
if (smoothPts[i][0] > maxX) maxX = smoothPts[i][0];
if (smoothPts[i][1] < minY) minY = smoothPts[i][1];
if (smoothPts[i][1] > maxY) maxY = smoothPts[i][1];
}
if (totalLen < 4) return _putRouteGeomCache(cacheKey, null);
let path2d = null;
if (HAS_PATH2D) {
path2d = new Path2D();
path2d.moveTo(smoothPts[0][0], smoothPts[0][1]);
for (let i = 1; i < smoothPts.length; i++) {
path2d.lineTo(smoothPts[i][0], smoothPts[i][1]);
}
}
return _putRouteGeomCache(cacheKey, {
mode: isMaritime ? 'sea' : 'rail',
isMaritime,
portNameA,
portNameB,
hubSlotA,
hubSlotB,
hubNameA,
hubNameB,
pts: smoothPts,
path2d,
cumLen,
totalLen,
straitsUsed,
avoidedStraits,
transitCountries,
avoidedCountries,
hostileTransitCountry,
rerouted,
rerouteReason,
detourRatio,
minX: minX - 18,
maxX: maxX + 18,
minY: minY - 18,
maxY: maxY + 18
});
}
function sampleGreatCirclePts(x1, y1, x2, y2, steps, lateralBendDeg = 0) {
const [lon1Deg, lat1Deg] = unprojectXYToLonLat(x1, y1);
const [lon2Deg, lat2Deg] = unprojectXYToLonLat(x2, y2);
const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const lat1 = lat1Deg * D2R, lon1 = lon1Deg * D2R;
const lat2 = lat2Deg * D2R, lon2 = lon2Deg * D2R;
const v1x = Math.cos(lat1) * Math.cos(lon1);
const v1y = Math.cos(lat1) * Math.sin(lon1);
const v1z = Math.sin(lat1);
const v2x = Math.cos(lat2) * Math.cos(lon2);
const v2y = Math.cos(lat2) * Math.sin(lon2);
const v2z = Math.sin(lat2);
const dot = Math.max(-1, Math.min(1, v1x * v2x + v1y * v2y + v1z * v2z));
const omega = Math.acos(dot);
const sinO = Math.sin(omega);
// Perpendicular axis on sphere for smooth lateral airspace avoidance
let bx = v1y * v2z - v1z * v2y;
let by = v1z * v2x - v1x * v2z;
let bz = v1x * v2y - v1y * v2x;
const bLen = Math.hypot(bx, by, bz) || 1;
bx /= bLen; by /= bLen; bz /= bLen;
const bendRad = lateralBendDeg * D2R;
const pts = [[x1, y1]];
for (let i = 1; i < steps; i++) {
const t = i / steps;
let vx, vy, vz;
if (sinO < 1e-4) {
vx = v1x + (v2x - v1x) * t;
vy = v1y + (v2y - v1y) * t;
vz = v1z + (v2z - v1z) * t;
} else {
const a = Math.sin((1 - t) * omega) / sinO;
const b = Math.sin(t * omega) / sinO;
vx = a * v1x + b * v2x;
vy = a * v1y + b * v2y;
vz = a * v1z + b * v2z;
}
if (Math.abs(bendRad) > 1e-4) {
const w = Math.sin(Math.PI * t) * Math.sin(bendRad);
vx += bx * w;
vy += by * w;
vz += bz * w;
}
const len = Math.hypot(vx, vy, vz) || 1;
vx /= len; vy /= len; vz /= len;
const lat = Math.asin(Math.max(-1, Math.min(1, vz))) * R2D;
const lon = Math.atan2(vy, vx) * R2D;
const [pxRaw, py] = projectLonLat(lon, lat);
const prevX = pts[pts.length - 1][0];
const px = shortestWrappedTargetX(prevX, pxRaw);
pts.push([px, Math.max(10, Math.min(LOGICAL_H - 10, py))]);
}
const endX = shortestWrappedTargetX(pts[pts.length - 1][0], x2);
pts.push([endX, y2]);
return bridgeAntimeridianEqualEarth(pts, 18, true);
}
function buildAirCargoGeometry(aId, bId, isPlayerRoute = false, warPairSet = null) {
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
if (!defA || !defB || !defA.capXY || !defB.capXY) return null;
const envSig = _buildRouteEnvSig(null, warPairSet);
const airCacheKey = `a|${aId}|${bId}|${isPlayerRoute ? 1 : 0}|${envSig}`;
if (_routeGeomCache.has(airCacheKey)) return _routeGeomCache.get(airCacheKey);
const airA = getNationAirport(aId);
const airB = getNationAirport(bId);
const x1 = airA ? airA.x : defA.capXY[0];
const y1 = airA ? airA.y : defA.capXY[1];
const rawX2 = airB ? airB.x : defB.capXY[0];
const y2 = airB ? airB.y : defB.capXY[1];
const x2 = shortestWrappedTargetX(x1, rawX2);
const dist = Math.hypot(x2 - x1, y2 - y1);
if (dist < 24) return _putRouteGeomCache(airCacheKey, null);
const steps = Math.max(16, Math.min(34, Math.round(dist / 14)));
const sampleArcHostiles = (arcPts) => {
const hitIds = [];
if (typeof hitTestCountry !== 'function' || arcPts.length < 4) return hitIds;
const stride = Math.max(1, Math.floor(arcPts.length / 7));
for (let s = stride; s < arcPts.length - 1; s += stride) {
const px = wrapLogicalX(arcPts[s][0]);
const py = arcPts[s][1];
const cid = hitTestCountry(px, py, 0, 1.5);
if (cid && cid !== aId && cid !== bId && !hitIds.includes(cid)) {
const st = getTransitCountryStatus(aId, bId, cid, isPlayerRoute, warPairSet, 'air');
if (st === 'blocked' || st === 'hostile') hitIds.push(cid);
}
}
return hitIds;
};
let pts = sampleGreatCirclePts(x1, y1, rawX2, y2, steps, 0);
let rerouted = false;
let avoidedCountries = [];
let rerouteReason = '';
let detourRatio = 1.0;
const baseBad = sampleArcHostiles(pts);
if (baseBad.length > 0) {
const bends = [14, -14, 26, -26];
let bestPts = null;
let bestCnt = baseBad.length;
let bestBend = 0;
for (let bi = 0; bi < bends.length; bi++) {
const candPts = sampleGreatCirclePts(x1, y1, rawX2, y2, steps, bends[bi]);
const bList = sampleArcHostiles(candPts);
if (bList.length < bestCnt) {
bestCnt = bList.length;
bestPts = candPts;
bestBend = Math.abs(bends[bi]);
if (bestCnt === 0) break;
}
}
if (bestPts) {
pts = bestPts;
rerouted = true;
avoidedCountries = baseBad.slice(0, 2);
detourRatio = bestBend >= 24 ? 1.24 : 1.15;
rerouteReason = `Contournement espace aérien (${avoidedCountries.map(cid => getNationDisplayName(cid)).join(', ')})`;
}
}
const cumLen = [0];
let totalLen = 0;
let minX = pts[0][0], maxX = pts[0][0], minY = pts[0][1], maxY = pts[0][1];
for (let i = 1; i < pts.length; i++) {
const px = pts[i][0], py = pts[i][1];
totalLen += Math.hypot(px - pts[i - 1][0], py - pts[i - 1][1]);
cumLen.push(totalLen);
if (px < minX) minX = px;
if (px > maxX) maxX = px;
if (py < minY) minY = py;
if (py > maxY) maxY = py;
}
if (totalLen < 12) return _putRouteGeomCache(airCacheKey, null);
let path2d = null;
if (HAS_PATH2D) {
path2d = new Path2D();
path2d.moveTo(pts[0][0], pts[0][1]);
for (let i = 1; i < pts.length; i++) path2d.lineTo(pts[i][0], pts[i][1]);
}
return _putRouteGeomCache(airCacheKey, {
mode: 'air',
isMaritime: false,
portNameA: airA ? airA.shortName : (defA.capital || aId),
portNameB: airB ? airB.shortName : (defB.capital || bId),
hubSlotA: airA ? airA.slotKey : 'a0',
hubSlotB: airB ? airB.slotKey : 'a0',
hubNameA: airA ? airA.name : '',
hubNameB: airB ? airB.name : '',
pts,
path2d,
cumLen,
totalLen,
straitsUsed: [],
avoidedStraits: [],
transitCountries: [],
avoidedCountries,
hostileTransitCountry: null,
rerouted,
rerouteReason,
detourRatio,
minX: minX - 18,
maxX: maxX + 18,
minY: minY - 18,
maxY: maxY + 18
});
}
const TRANSPORT_OPERATORS_PRESETS = {
FR: { air: 'Air France Cargo', sea: 'CMA CGM', rail: 'SNCF Fret' },
US: { air: 'FedEx Express', sea: 'Matson Maritime', rail: 'Union Pacific Cargo' },
DE: { air: 'Lufthansa Cargo', sea: 'Hapag-Lloyd', rail: 'DB Cargo' },
UK: { air: 'IAG Cargo', sea: 'P&O Maritime', rail: 'GB Railfreight' },
CN: { air: 'Air China Cargo', sea: 'COSCO Shipping', rail: 'China Railway Express' },
JP: { air: 'ANA Cargo', sea: 'NYK Line', rail: 'JR Freight' },
KR: { air: 'Korean Air Cargo', sea: 'HMM Shipping', rail: 'Korail Logistics' },
IT: { air: 'ITA Airways Cargo', sea: 'MSC Italia', rail: 'Mercitalia Rail' },
ES: { air: 'Iberia Cargo', sea: 'Baleària Cargo', rail: 'Renfe Mercancías' },
NL: { air: 'KLM Cargo', sea: 'Royal Boskalis', rail: 'NS Rail Cargo' },
CH: { air: 'Swiss WorldCargo', sea: 'MSC Genève', rail: 'SBB Cargo' },
RU: { air: 'Volga-Dnepr Cargo', sea: 'Sovcomflot', rail: 'RZD Transsibérien' },
IN: { air: 'Air India Cargo', sea: 'SCI Maritime', rail: 'Indian Railways Freight' },
BR: { air: 'LATAM Cargo Brasil', sea: 'Log-In Logística', rail: 'Rumo Logística' },
CA: { air: 'Air Canada Cargo', sea: 'CSL Maritime', rail: 'CN Rail' },
AU: { air: 'Qantas Freight', sea: 'ANL Maritime', rail: 'Aurizon Rail' },
TR: { air: 'Turkish Cargo', sea: 'Arkas Line', rail: 'TCDD Taşımacılık' },
AE: { air: 'Emirates SkyCargo', sea: 'DP World Marine', rail: 'Etihad Rail' },
SA: { air: 'Saudia Cargo', sea: 'Bahri Shipping', rail: 'SAR Freight' },
QA: { air: 'Qatar Airways Cargo', sea: 'Milaha Maritime', rail: 'Qatar Rail Freight' },
SG: { air: 'SIA Cargo', sea: 'Pacific Int. Lines', rail: 'KTM Intermodal' },
DK: { air: 'Maersk Air Cargo', sea: 'Maersk Line', rail: 'DSB Cargo' },
NO: { air: 'Norse Cargo', sea: 'Wallenius Wilhelmsen', rail: 'CargoNet' },
SE: { air: 'SAS Cargo', sea: 'Stena Bulk', rail: 'Green Cargo' },
FI: { air: 'Finnair Cargo', sea: 'Finnlines', rail: 'VR Transpoint' },
PL: { air: 'LOT Cargo', sea: 'Polsteam', rail: 'PKP Cargo' },
BE: { air: 'Brussels Airlines Cargo', sea: 'CMB Maritime', rail: 'Lineas Rail' },
PT: { air: 'TAP Air Cargo', sea: 'Transinsular', rail: 'Medway Rail' },
GR: { air: 'Aegean Cargo', sea: 'Star Bulk Shipping', rail: 'Hellenic Train Cargo' },
AT: { air: 'Austrian Cargo', sea: 'DDSG Danube', rail: 'ÖBB Rail Cargo' },
UA: { air: 'Antonov Airlines', sea: 'Ukrferry', rail: 'Ukrzaliznytsia' },
MA: { air: 'RAM Cargo', sea: 'Tanger Med Lines', rail: 'ONCF Fret' },
DZ: { air: 'Air Algérie Cargo', sea: 'CNAN Med', rail: 'SNTF Fret' },
EG: { air: 'EgyptAir Cargo', sea: 'Suez Canal Shipping', rail: 'ENR Freight' },
ZA: { air: 'SAA Cargo', sea: 'Grindrod Shipping', rail: 'Transnet Freight' },
ET: { air: 'Ethiopian Cargo', sea: 'ESLSE Shipping', rail: 'Ethio-Djibouti Rail' },
NG: { air: 'Air Peace Cargo', sea: 'Nigerian Maritime', rail: 'NRC Freight' },
MX: { air: 'Aeroméxico Cargo', sea: 'TMM Maritime', rail: 'Ferromex' },
AR: { air: 'Aerolíneas Cargo', sea: 'Maruba Lines', rail: 'Trenes Arg. Cargas' },
CL: { air: 'LATAM Cargo Chile', sea: 'CSAV Maritime', rail: 'EFE Carga' },
CO: { air: 'Avianca Cargo', sea: 'Flota Mercante Col.', rail: 'Fenoco Rail' },
IL: { air: 'El Al Cargo', sea: 'ZIM Shipping', rail: 'Israel Railways Cargo' },
IR: { air: 'Iran Air Cargo', sea: 'IRISL Maritime', rail: 'RAI Rail Cargo' },
TW: { air: 'EVA Air Cargo', sea: 'Evergreen Marine', rail: 'TRA Freight' },
ID: { air: 'Garuda Cargo', sea: 'Samudera Shipping', rail: 'KAI Logistik' },
VN: { air: 'Vietnam Airlines Cargo', sea: 'VIMC Shipping', rail: 'DSVN Fret' },
MY: { air: 'MASkargo', sea: 'MISC Berhad', rail: 'KTMB Cargo' },
TH: { air: 'Thai Cargo', sea: 'RCL Shipping', rail: 'SRT Rail Freight' },
PH: { air: 'PAL Cargo', sea: '2GO Shipping', rail: 'PNR Freight' },
PK: { air: 'PIA Cargo', sea: 'PNSC Shipping', rail: 'Pakistan Railways' },
KZ: { air: 'Air Astana Cargo', sea: 'Kazmortransflot', rail: 'KTZ Express' },
NZ: { air: 'Air NZ Cargo', sea: 'Pacific Forum Line', rail: 'KiwiRail' },
IE: { air: 'Aer Lingus Cargo', sea: 'Irish Ferries Cargo', rail: 'Iarnród Éireann' },
RO: { air: 'TAROM Cargo', sea: 'Navrom Maritime', rail: 'CFR Marfă' },
CZ: { air: 'Smartwings Cargo', sea: 'Elbe Logistics', rail: 'ČD Cargo' },
HU: { air: 'Wizz Cargo', sea: 'Mahart Danube', rail: 'Rail Cargo Hungaria' }
};
function getOperatorEspionageState(opKey) {
if (!opKey || !state.operatorEspionage || !state.operatorEspionage[opKey]) return null;
return state.operatorEspionage[opKey];
}
function getTransportCompanyForRoute(aId, bId, mode, isPlayerRoute) {
const ownerId = isPlayerRoute ? state.playerId : aId;
const ownerDef = COUNTRIES_MAP[ownerId];
const baseName = ownerDef ? ownerDef.name : ownerId;
const preset = TRANSPORT_OPERATORS_PRESETS[ownerId];
let baseCompany = preset ? preset[mode] : null;
if (!baseCompany) {
if (mode === 'air') baseCompany = `Air ${baseName} Cargo`;
else if (mode === 'rail') baseCompany = `${baseName} Rail Fret`;
else baseCompany = `${baseName} Maritime Lines`;
}
const operatorKey = `${ownerId}|${mode}`;
const spySt = getOperatorEspionageState(operatorKey);
const company = (spySt && spySt.coverName && ((spySt.hijackedTurns || 0) > 0 || (spySt.coverFlagTurns || 0) > 0))
? spySt.coverName
: baseCompany;
let charterChampion = '';
let championCrashed = false;
if (isPlayerRoute && state.corporate && Array.isArray(state.corporate.companies)) {
const comps = state.corporate.companies;
const matchFn = c => {
const txt = `${c.name || ''} ${c.sector || ''}`.toLowerCase();
if (mode === 'air') return /airbus|boeing|safran|spacex|aéro|aviat|spatial/.test(txt) || c.sectorKey === 'tech';
if (mode === 'rail') return /siemens|alstom|volkswagen|auto|industr|rail|train|énergie/.test(txt) || c.sectorKey === 'industry';
return /total|exxon|shell|maersk|lvmh|énergie|maritime|port|industr/.test(txt) || c.sectorKey === 'energy' || c.sectorKey === 'industry' || c.sectorKey === 'luxury';
};
const matched = comps.filter(matchFn).sort((x, y) => (y.size || 0) - (x.size || 0));
if (matched.length > 0) {
const topC = matched[0];
charterChampion = topC.name;
championCrashed = Boolean(topC.crashed);
}
}
const spyPrefix = (spySt && spySt.sabotagedTurns > 0) ? '💥 ' : (spySt && spySt.hijackedTurns > 0) ? '🕶️ ' : (spySt && spySt.coverFlagTurns > 0) ? '🎭 ' : (spySt && spySt.infiltratedTurns > 0) ? '🕵️ ' : '';
const rawTag = `${spyPrefix}${company}`;
const shortTag = rawTag.length > 22 ? rawTag.slice(0, 21) + '…' : rawTag;
return { ownerId, operatorKey, baseCompany, company, shortTag, charterChampion, championCrashed, espionage: spySt };
}
function getCargoManifestForRoute(fromId, toId, mode) {
const def = COUNTRIES_MAP[fromId];
const spec = (def && def.specialty ? def.specialty : '').toLowerCase();
if (mode === 'air') {
if (/semi|tech|robot|ia|cyber|num|pharma|finance|spatial/.test(spec)) {
return { icon: '💾', label: 'Semi-conducteurs, Pharma & Fret Express' };
}
if (/défense|armement|nucléaire|drone/.test(spec)) {
return { icon: '🛰️', label: 'Aéronautique & Composants Haute Tech' };
}
return { icon: '📦', label: 'Fret Aérien Express & Biens de Haute Valeur' };
}
if (/pétrole|gaz|hydrocarb|énergie|uranium/.test(spec)) {
return { icon: '🛢️', label: mode === 'rail' ? 'Hydrocarbures & Fret Énergétique' : 'Pétrole Brut, GNL & Produits Raffinés' };
}
if (/semi|tech|robot|ia|électron/.test(spec)) {
return { icon: '🖥️', label: 'Électronique, Batteries & Composants' };
}
if (/agri|céréal|cacao|café|soja|élevage|pêche|vanille/.test(spec)) {
return { icon: '🌾', label: 'Céréales, Agroalimentaire & Denrées' };
}
if (/miner|cuivre|lithium|cobalt|or|nickel|phosphate|terres rares/.test(spec)) {
return { icon: '⛏️', label: 'Minerais Critiques, Lithium & Terres Rares' };
}
if (/auto|industr|manufact|textile|acier|chantier/.test(spec)) {
return { icon: '🏭', label: 'Conteneurs Industriels, Véhicules & Machines' };
}
return { icon: '📦', label: mode === 'rail' ? 'Conteneurs Intermodaux & Acier' : 'Fret Maritime Conteneurisé' };
}
function evaluateTradeCorridorDiplomacy(aId, bId, isPlayerRoute, mode, blockedByStrait, routeMeta = null) {
const nA = state.nations[aId];
const nB = state.nations[bId];
const sameBloc = typeof areNationsSameBloc === 'function' ? areNationsSameBloc(aId, bId) : false;
let relScore = 58;
let allied = false;
let tariffTier = 'standard';
let openSkies = false;
if (isPlayerRoute) {
const other = (aId === state.playerId) ? nB : nA;
if (other) {
relScore = other.relWithPlayer ?? 50;
allied = Boolean(other.allyWithPlayer || other.vassalOf === state.playerId || sameBloc);
tariffTier = other.tariffTier || 'standard';
openSkies = Boolean(other.openSkies);
}
} else {
const aAllies = (nA && Array.isArray(nA.aiAllies)) ? nA.aiAllies : [];
allied = Boolean(sameBloc || aAllies.includes(bId) || (nA && nA.vassalOf === bId) || (nB && nB.vassalOf === aId));
const sameIdeo = Boolean(nA && nB && nA.ideology === nB.ideology);
relScore = allied ? 82 : sameIdeo ? 66 : 52;
tariffTier = allied ? 'free' : 'standard';
}
let speedMult = 1.0;
let densityMult = 1.0;
let statusLabel = 'Trafic Régulier · Douanes 10%';
let statusTone = 'normal';
if (blockedByStrait) {
speedMult = 0.38;
densityMult = 0.65;
statusLabel = `⚠️ Ralenti par Blocus (${blockedByStrait})`;
statusTone = 'bad';
} else if (tariffTier === 'high' || relScore < 38) {
speedMult = 0.72;
densityMult = 0.60;
statusLabel = tariffTier === 'high' ? 'Surtaxe 35 % · Trafic Freiné' : 'Relations Tendues · Trafic Freiné';
statusTone = 'warn';
} else if (tariffTier === 'free' || allied || relScore >= 72 || (mode === 'air' && openSkies)) {
speedMult = 1.24;
densityMult = 1.35;
statusLabel = (mode === 'air' && openSkies)
? 'Ciel Ouvert ✈️ · Corridor Prioritaire'
: (tariffTier === 'free' ? 'Libre-Échange 0 % · Flux Accéléré' : 'Alliés · Corridor Privilégié');
statusTone = 'good';
}
let routeValueMult = 1.0;
const sabInfraA = isNationLinkedToSabotagedInfra(aId);
const sabInfraB = isNationLinkedToSabotagedInfra(bId);
const sabInfra = sabInfraA || sabInfraB;
if (sabInfra || (nA && nA.cableSabotagedTurns > 0) || (nB && nB.cableSabotagedTurns > 0)) {
speedMult *= 0.68;
routeValueMult *= 0.74;
if (statusTone === 'normal') {
statusLabel = sabInfra ? `🔌 Ralenti (${sabInfra.short} saboté)` : '🔌 Câble sous-marin perturbé';
statusTone = 'warn';
}
}
if ((nA && nA.swiftExcludedTurns > 0) || (nB && nB.swiftExcludedTurns > 0)) {
speedMult *= 0.52;
routeValueMult *= 0.55;
statusLabel = '🚫🏦 Exclusion SWIFT active';
statusTone = 'bad';
}
const evLabels = [];
if (routeMeta) {
if (routeMeta.hostileTransitCountry && !blockedByStrait) {
speedMult *= 0.62;
densityMult *= 0.72;
routeValueMult *= 0.68;
statusLabel = `⚠️ Transit tendu (${getNationDisplayName(routeMeta.hostileTransitCountry)})`;
statusTone = 'bad';
} else if (routeMeta.rerouted) {
const dr = routeMeta.detourRatio || 1.22;
const pEconTmp = isPlayerRoute && typeof computeEconCorridorProfile === 'function' ? computeEconCorridorProfile(state.playerId) : null;
const resFactor = pEconTmp ? pEconTmp.detourResilience : 1.0;
const rawDetPen = Math.max(0.64, Math.min(0.92, 1 / Math.sqrt(dr)));
const detPen = Math.max(0.55, Math.min(0.95, 1 - (1 - rawDetPen) * resFactor));
speedMult *= detPen;
routeValueMult *= detPen;
statusLabel = `↪️ ${routeMeta.rerouteReason || 'Itinéraire dérouté'}`;
if (statusTone !== 'bad') statusTone = 'warn';
}
const evFx = getLogisticsEventsForRoute(aId, bId, mode, routeMeta.straitsUsed, routeMeta.transitCountries);
if (evFx.labels.length > 0) {
speedMult *= evFx.speedMult;
routeValueMult *= evFx.valueMult;
for (let ei = 0; ei < evFx.labels.length; ei++) evLabels.push(evFx.labels[ei]);
if (evFx.speedMult < 0.85 && statusTone !== 'bad') {
statusLabel = evFx.labels[0];
statusTone = evFx.speedMult < 0.74 ? 'bad' : 'warn';
} else if (evFx.speedMult > 1.08 && statusTone === 'normal') {
statusLabel = evFx.labels[0];
statusTone = 'good';
}
}
}
let econLabel = '';
let econTone = 'normal';
if (typeof computeEconCorridorProfile === 'function') {
const eA = computeEconCorridorProfile(aId);
const eB = computeEconCorridorProfile(bId);
const mA = mode === 'air' ? eA.airMult : mode === 'sea' ? eA.seaMult : eA.railMult;
const mB = mode === 'air' ? eB.airMult : mode === 'sea' ? eB.seaMult : eB.railMult;
const econModeMult = isPlayerRoute ? ((aId === state.playerId ? mA : mB) * 0.72 + (aId === state.playerId ? mB : mA) * 0.28) : ((mA + mB) * 0.5);
speedMult *= econModeMult;
routeValueMult *= econModeMult;
densityMult *= Math.max(0.60, Math.min(1.38, econModeMult));
const pProf = isPlayerRoute ? (aId === state.playerId ? eA : eB) : eA;
const pctDelta = Math.round((econModeMult - 1) * 100);
if (pProf.crashedNames.length > 0 && isPlayerRoute) {
econLabel = `💥 Krach ${pProf.crashedNames[0]} (${pctDelta}%)`;
econTone = 'bad';
if (statusTone !== 'bad') { statusLabel = econLabel; statusTone = 'bad'; }
} else if (pctDelta <= -10) {
econLabel = `📉 Contraction PIB/Entreprises (${pctDelta}%)`;
econTone = 'bad';
if (statusTone === 'normal') { statusLabel = econLabel; statusTone = 'warn'; }
} else if (pctDelta >= 10) {
const chHint = pProf.championsHit.length > 0 ? pProf.championsHit[0] : 'PIB fort';
econLabel = `🏢 ${chHint} (+${pctDelta}%)`;
econTone = 'good';
if (statusTone === 'normal') { statusLabel = `🚀 ${chHint} (+${pctDelta}% flux)`; statusTone = 'good'; }
}
}
const opOwnerId = isPlayerRoute ? state.playerId : aId;
const opSpy = getOperatorEspionageState(`${opOwnerId}|${mode}`);
if (opSpy) {
if (opSpy.sabotagedTurns > 0) {
speedMult *= 0.58;
routeValueMult *= 0.55;
evLabels.push(`💥 Compagnie sabotée (${opSpy.sabotagedTurns}t)`);
statusLabel = `💥 Flotte sabotée par espionnage (${opSpy.sabotagedTurns}t)`;
statusTone = 'bad';
}
if (opSpy.hijackedTurns > 0) {
speedMult *= 0.90;
routeValueMult *= 0.72;
evLabels.push(`🕶️ Société-écran / Fret détourné (${opSpy.hijackedTurns}t)`);
if (statusTone !== 'bad') {
statusLabel = `🕶️ Fret détourné (${opSpy.hijackedTurns}t)`;
statusTone = 'warn';
}
}
if (opSpy.infiltratedTurns > 0) {
evLabels.push(`🕵️ Manifeste infiltré (${opSpy.infiltratedTurns}t)`);
}
if (opSpy.securedTurns > 0) {
speedMult *= 1.08;
routeValueMult *= 1.08;
evLabels.push(`🛡️ Flotte sécurisée (${opSpy.securedTurns}t)`);
}
if (opSpy.coverFlagTurns > 0) {
speedMult *= 1.06;
evLabels.push(`🎭 Pavillon sous couverture (${opSpy.coverFlagTurns}t)`);
}
}
if (typeof getDefconTradeMultiplier === 'function') {
const defTrade = getDefconTradeMultiplier(aId, bId);
if (defTrade && typeof defTrade.mult === 'number' && defTrade.mult !== 1) {
speedMult *= defTrade.mult;
routeValueMult *= defTrade.mult;
densityMult *= Math.max(0.45, Math.min(1.15, defTrade.mult));
if (defTrade.label) evLabels.push(defTrade.label);
if (defTrade.mult <= 0.60) {
statusLabel = defTrade.label || '☢️ Zone irradiée · Trafic perturbé';
statusTone = 'bad';
} else if (defTrade.mult < 0.96 && statusTone === 'normal') {
statusLabel = defTrade.label || `DEFCON ${state.defcon} · Logistique tendue`;
statusTone = 'warn';
}
}
}
if (typeof getHubQualitySummaryForNation === 'function') {
const hqA = getHubQualitySummaryForNation(aId);
const hqB = getHubQualitySummaryForNation(bId);
const qA = mode === 'air' ? hqA.air : mode === 'rail' ? hqA.rail : hqA.sea;
const qB = mode === 'air' ? hqB.air : mode === 'rail' ? hqB.rail : hqB.sea;
const avgHubQ = isPlayerRoute
? ((aId === state.playerId ? qA : qB) * 0.68 + (aId === state.playerId ? qB : qA) * 0.32)
: ((qA + qB) * 0.5);
const hubSpeedMult = Math.max(0.70, Math.min(1.22, 0.70 + (avgHubQ / 100) * 0.50));
const hubValMult = Math.max(0.74, Math.min(1.18, 0.74 + (avgHubQ / 100) * 0.42));
const hubDensMult = Math.max(0.76, Math.min(1.18, 0.76 + (avgHubQ / 100) * 0.40));
speedMult *= hubSpeedMult;
routeValueMult *= hubValMult;
densityMult *= hubDensMult;
const hubPct = Math.round((hubSpeedMult - 1) * 100);
const hubWord = mode === 'air' ? 'Aéroports' : mode === 'rail' ? 'Terminaux rail' : 'Ports';
const hubIco = mode === 'air' ? '✈️' : mode === 'rail' ? '🚂' : '🏗️';
if (avgHubQ < 46) {
const lbl = `${hubIco} ${hubWord} dégradés (${Math.round(avgHubQ)}% · ${hubPct}%)`;
evLabels.push(lbl);
if (statusTone === 'normal') { statusLabel = lbl; statusTone = avgHubQ < 34 ? 'bad' : 'warn'; }
} else if (avgHubQ >= 78) {
const lbl = `${hubIco} ${hubWord} modernes (${Math.round(avgHubQ)}% · +${Math.max(1, hubPct)}%)`;
evLabels.push(lbl);
if (statusTone === 'normal') { statusLabel = lbl; statusTone = 'good'; }
}
}
speedMult = Math.max(0.30, Math.min(1.65, speedMult));
routeValueMult = Math.max(0.32, Math.min(1.55, routeValueMult));
const effPct = Math.round(routeValueMult * 100);
const valueLabel = mode === 'air'
? (statusTone === 'good' ? `+${(0.4 * routeValueMult).toFixed(2).replace('.', ',')} % PIB` : `+${(0.25 * routeValueMult).toFixed(2).replace('.', ',')} % PIB`)
: tariffTier === 'high'
? `+0,4 % Bud (${effPct}% flux)`
: statusTone === 'good'
? `+${(0.5 * routeValueMult).toFixed(2).replace('.', ',')} % PIB · +0,2 % Bud`
: `+${(0.3 * routeValueMult).toFixed(2).replace('.', ',')} % PIB (${effPct}% flux)`;
return { relScore, allied, tariffTier, openSkies, speedMult, densityMult, routeValueMult, eventLabels: evLabels, econLabel, econTone, statusLabel, statusTone, valueLabel };
}
const _tradeSampleOut = { x: 0, y: 0, tx: 1, ty: 0 };
const _routePhaseMap = Object.create(null);
function stepAllTradeRoutePhases(dtSec, animateTrade) {
if (!animateTrade || !cachedFrameTradeRoutes || cachedFrameTradeRoutes.length === 0) return;
const dtMs = Math.min(80, Math.max(0, (dtSec || 0.0167) * 1000));
for (let i = 0; i < cachedFrameTradeRoutes.length; i++) {
const r = cachedFrameTradeRoutes[i];
let rk = r._rk;
if (!rk) {
rk = r.routeKey || `${r.mode}|${r.a}|${r.b}`;
r._rk = rk;
}
let ph = r._phase;
if (ph === undefined) {
ph = _routePhaseMap[rk];
if (ph === undefined) ph = r.seed || 0;
}
ph = (ph + dtMs * (r.speed || 0.00004)) % 1;
r._phase = ph;
_routePhaseMap[rk] = ph;
}
}
function getRouteCurrentPhase(r, animateTrade) {
if (!animateTrade) return 0.28 + (r.seed || 0) * 0.45;
if (r._phase !== undefined) return r._phase;
let rk = r._rk;
if (!rk) {
rk = r.routeKey || `${r.mode}|${r.a}|${r.b}`;
r._rk = rk;
}
const ph = _routePhaseMap[rk];
const resolved = ph !== undefined ? ph : (r.seed || 0);
r._phase = resolved;
return resolved;
}
function sampleTradePath(route, frac, out = _tradeSampleOut) {
const clampedFrac = frac <= 0 ? 0 : (frac >= 1 ? 1 : frac);
const target = clampedFrac * route.totalLen;
const cl = route.cumLen;
const pts = route.pts;
let lo = 0, hi = cl.length - 1;
while (lo + 1 < hi) {
const mid = (lo + hi) >> 1;
if (cl[mid] <= target) lo = mid;
else hi = mid;
}
const rawSegLen = cl[hi] - cl[lo];
const segLen = rawSegLen > 0.0001 ? rawSegLen : 0.0001;
const localT = (target - cl[lo]) / segLen;
const p0 = pts[lo];
const p1 = pts[hi];
const dx = p1[0] - p0[0];
const dy = p1[1] - p0[1];
const invLen = rawSegLen > 0.0001 ? (1 / rawSegLen) : 1;
out.x = p0[0] + dx * localT;
out.y = p0[1] + dy * localT;
out.tx = dx * invLen;
out.ty = dy * invLen;
return out;
}
const _shipSpriteCache = Object.create(null);
function _mkVehicleLayer(W, H, drawFn) {
const cv = document.createElement('canvas');
cv.width = W;
cv.height = H;
const c = cv.getContext('2d');
if (c) {
c.save();
c.translate(60, 28);
drawFn(c, 4.0);
c.restore();
}
return cv;
}
function getVehicle3DStack(variant) {
if (_shipSpriteCache[variant]) return _shipSpriteCache[variant];
const W = 112, H = 56;
if (variant === 'air_player' || variant === 'air_ai') {
const isP = variant === 'air_player';
const mainCol = isP ? '#FEF08A' : '#EDE9FE';
const sideCol = isP ? '#D97706' : '#7C3AED';
const bellyCol = isP ? '#92400E' : '#4C1D95';
const wingTop = isP ? '#FDE047' : '#DDD6FE';
const wingShade = isP ? '#CA8A04' : '#8B5CF6';
const tracePlane = (c, s, scaleW = 1) => {
c.beginPath();
c.moveTo(6.4 * s, 0);
c.quadraticCurveTo(4.6 * s, -0.95 * s, 1.5 * s, -0.98 * s);
c.lineTo(-1.3 * s, -5.0 * s * scaleW);
c.lineTo(-2.85 * s, -4.65 * s * scaleW);
c.lineTo(-1.25 * s, -0.9 * s);
c.lineTo(-5.0 * s, -0.58 * s);
c.lineTo(-6.45 * s, -2.4 * s * scaleW);
c.lineTo(-7.2 * s, -2.05 * s * scaleW);
c.lineTo(-6.1 * s, 0);
c.lineTo(-7.2 * s, 2.05 * s * scaleW);
c.lineTo(-6.45 * s, 2.4 * s * scaleW);
c.lineTo(-5.0 * s, 0.58 * s);
c.lineTo(-1.25 * s, 0.9 * s);
c.lineTo(-2.85 * s, 4.65 * s * scaleW);
c.lineTo(-1.3 * s, 5.0 * s * scaleW);
c.lineTo(1.5 * s, 0.98 * s);
c.quadraticCurveTo(4.6 * s, 0.95 * s, 6.4 * s, 0);
c.closePath();
};
const shadow = _mkVehicleLayer(W, H, (c, s) => {
tracePlane(c, s, 0.96);
c.fillStyle = 'rgba(2, 6, 18, 0.34)';
c.fill();
});
const layer0 = _mkVehicleLayer(W, H, (c, s) => {
const contrail = c.createLinearGradient(-1.8 * s, 0, -14.2 * s, 0);
contrail.addColorStop(0, isP ? 'rgba(254, 240, 138, 0.62)' : 'rgba(221, 214, 254, 0.58)');
contrail.addColorStop(0.55, isP ? 'rgba(255, 255, 255, 0.24)' : 'rgba(233, 213, 255, 0.22)');
contrail.addColorStop(1, 'rgba(255, 255, 255, 0)');
c.strokeStyle = contrail;
c.lineWidth = 0.62 * s;
c.lineCap = 'round';
c.beginPath();
c.moveTo(-0.8 * s, -2.15 * s);
c.lineTo(-13.8 * s, -2.75 * s);
c.moveTo(-0.8 * s, 2.15 * s);
c.lineTo(-13.8 * s, 2.75 * s);
c.stroke();
c.fillStyle = '#1E293B';
c.beginPath();
c.ellipse(0.35 * s, -2.25 * s, 1.15 * s, 0.44 * s, 0, 0, Math.PI * 2);
c.ellipse(0.35 * s, 2.25 * s, 1.15 * s, 0.44 * s, 0, 0, Math.PI * 2);
c.fill();
c.fillStyle = '#94A3B8';
c.fillRect(1.15 * s, -2.52 * s, 0.35 * s, 0.54 * s);
c.fillRect(1.15 * s, 1.98 * s, 0.35 * s, 0.54 * s);
c.beginPath();
c.ellipse(0.2 * s, 0, 5.4 * s, 0.88 * s, 0, 0, Math.PI * 2);
c.fillStyle = bellyCol;
c.fill();
});
const layer1 = _mkVehicleLayer(W, H, (c, s) => {
tracePlane(c, s, 1.0);
const wg = c.createLinearGradient(0, -5.0 * s, 0, 5.0 * s);
wg.addColorStop(0, wingTop);
wg.addColorStop(0.45, mainCol);
wg.addColorStop(0.55, wingShade);
wg.addColorStop(1, sideCol);
c.fillStyle = wg;
c.fill();
c.strokeStyle = isP ? '#92400E' : '#581C87';
c.lineWidth = 0.48 * s;
c.stroke();
c.fillStyle = '#EF4444';
c.beginPath(); c.arc(-2.15 * s, -4.75 * s, 0.52 * s, 0, Math.PI * 2); c.fill();
c.fillStyle = '#22C55E';
c.beginPath(); c.arc(-2.15 * s, 4.75 * s, 0.52 * s, 0, Math.PI * 2); c.fill();
});
const layer2 = _mkVehicleLayer(W, H, (c, s) => {
c.beginPath();
c.moveTo(6.45 * s, 0);
c.quadraticCurveTo(4.6 * s, -0.96 * s, 1.4 * s, -0.92 * s);
c.lineTo(-5.4 * s, -0.58 * s);
c.lineTo(-6.35 * s, 0);
c.lineTo(-5.4 * s, 0.58 * s);
c.lineTo(1.4 * s, 0.92 * s);
c.quadraticCurveTo(4.6 * s, 0.96 * s, 6.45 * s, 0);
c.closePath();
const fg = c.createLinearGradient(0, -1.0 * s, 0, 1.0 * s);
fg.addColorStop(0, '#FFFFFF');
fg.addColorStop(0.42, mainCol);
fg.addColorStop(1, sideCol);
c.fillStyle = fg;
c.fill();
c.strokeStyle = 'rgba(255, 255, 255, 0.78)';
c.lineWidth = 0.34 * s;
c.beginPath();
c.moveTo(5.2 * s, -0.18 * s);
c.lineTo(-4.8 * s, -0.12 * s);
c.stroke();
c.fillStyle = '#0F172A';
c.beginPath();
c.moveTo(4.75 * s, 0);
c.quadraticCurveTo(4.0 * s, -0.56 * s, 3.2 * s, -0.52 * s);
c.lineTo(3.55 * s, 0);
c.lineTo(3.2 * s, 0.52 * s);
c.quadraticCurveTo(4.0 * s, 0.56 * s, 4.75 * s, 0);
c.closePath();
c.fill();
c.fillStyle = 'rgba(186, 230, 253, 0.75)';
c.fillRect(3.85 * s, -0.32 * s, 0.36 * s, 0.24 * s);
});
const layer3 = _mkVehicleLayer(W, H, (c, s) => {
c.beginPath();
c.moveTo(-3.9 * s, 0);
c.lineTo(-6.2 * s, -0.44 * s);
c.lineTo(-6.8 * s, 0);
c.lineTo(-6.2 * s, 0.44 * s);
c.closePath();
c.fillStyle = isP ? '#F59E0B' : '#A855F7';
c.fill();
c.strokeStyle = '#FFFFFF';
c.lineWidth = 0.28 * s;
c.stroke();
c.fillStyle = '#FFFFFF';
c.beginPath();
c.arc(-5.6 * s, 0, 0.32 * s, 0, Math.PI * 2);
c.fill();
});
const stack = { shadow, layers: [layer0, layer1, layer2, layer3], lifts: [0, 0.64, 1.32, 2.08] };
_shipSpriteCache[variant] = stack;
return stack;
}
if (variant === 'land_player' || variant === 'land_ai') {
const isP = variant === 'land_player';
const wallDark = isP ? '#92400E' : '#065F46';
const wallMid = isP ? '#D97706' : '#059669';
const roofTop = isP ? '#FDE047' : '#6EE7B7';
const cBoxA = isP ? '#F59E0B' : '#10B981';
const cBoxB = isP ? '#38BDF8' : '#38BDF8';
const shadow = _mkVehicleLayer(W, H, (c, s) => {
c.fillStyle = 'rgba(2, 6, 16, 0.46)';
c.fillRect(-6.8 * s, -1.55 * s, 13.4 * s, 3.1 * s);
});
const layer0 = _mkVehicleLayer(W, H, (c, s) => {
const beam = c.createRadialGradient(6.2 * s, 0, 0.2 * s, 9.2 * s, 0, 4.4 * s);
beam.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
beam.addColorStop(0.55, 'rgba(254, 240, 138, 0.24)');
beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
c.fillStyle = beam;
c.beginPath();
c.moveTo(6.1 * s, -0.7 * s);
c.lineTo(11.4 * s, -2.5 * s);
c.lineTo(11.4 * s, 2.5 * s);
c.lineTo(6.1 * s, 0.7 * s);
c.closePath();
c.fill();
c.fillStyle = '#0F172A';
c.fillRect(-6.5 * s, -1.35 * s, 3.6 * s, 2.7 * s);
c.fillRect(-2.4 * s, -1.35 * s, 3.7 * s, 2.7 * s);
c.fillRect(1.8 * s, -1.42 * s, 4.4 * s, 2.84 * s);
c.fillStyle = '#475569';
c.fillRect(-2.95 * s, -0.42 * s, 0.65 * s, 0.84 * s);
c.fillRect(1.25 * s, -0.42 * s, 0.65 * s, 0.84 * s);
});
const layer1 = _mkVehicleLayer(W, H, (c, s) => {
const drawCarBody = (x, w, h, isLoco) => {
const g = c.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
g.addColorStop(0, wallMid);
g.addColorStop(1, wallDark);
c.fillStyle = g;
c.strokeStyle = '#070B16';
c.lineWidth = 0.45 * s;
if (isLoco) {
c.beginPath();
c.moveTo(x, -h * 0.5);
c.lineTo(x + w - 1.0 * s, -h * 0.5);
c.quadraticCurveTo(x + w + 0.55 * s, -h * 0.34, x + w + 0.65 * s, 0);
c.quadraticCurveTo(x + w + 0.55 * s, h * 0.34, x + w - 1.0 * s, h * 0.5);
c.lineTo(x, h * 0.5);
c.closePath();
c.fill();
c.stroke();
} else {
c.fillRect(x, -h * 0.5, w, h);
c.strokeRect(x, -h * 0.5, w, h);
}
};
drawCarBody(-6.4 * s, 3.45 * s, 2.75 * s, false);
drawCarBody(-2.35 * s, 3.55 * s, 2.75 * s, false);
drawCarBody(1.8 * s, 4.15 * s, 2.9 * s, true);
});
const layer2 = _mkVehicleLayer(W, H, (c, s) => {
c.fillStyle = cBoxA;
c.fillRect(-6.1 * s, -1.12 * s, 2.9 * s, 2.24 * s);
c.fillStyle = 'rgba(255, 255, 255, 0.30)';
c.fillRect(-6.0 * s, -1.0 * s, 2.7 * s, 0.65 * s);
c.fillStyle = cBoxB;
c.fillRect(-2.05 * s, -1.12 * s, 3.0 * s, 2.24 * s);
c.fillStyle = 'rgba(255, 255, 255, 0.34)';
c.fillRect(-1.95 * s, -1.0 * s, 2.8 * s, 0.65 * s);
c.beginPath();
c.moveTo(2.0 * s, -1.18 * s);
c.lineTo(5.05 * s, -1.18 * s);
c.quadraticCurveTo(6.25 * s, -0.78 * s, 6.42 * s, 0);
c.quadraticCurveTo(6.25 * s, 0.78 * s, 5.05 * s, 1.18 * s);
c.lineTo(2.0 * s, 1.18 * s);
c.closePath();
const lg = c.createLinearGradient(0, -1.2 * s, 0, 1.2 * s);
lg.addColorStop(0, '#FFFFFF');
lg.addColorStop(0.32, roofTop);
lg.addColorStop(1, wallMid);
c.fillStyle = lg;
c.fill();
c.strokeStyle = isP ? '#B45309' : '#047857';
c.lineWidth = 0.32 * s;
c.stroke();
});
const layer3 = _mkVehicleLayer(W, H, (c, s) => {
c.fillStyle = '#0F172A';
c.beginPath();
c.moveTo(4.05 * s, -0.92 * s);
c.lineTo(5.15 * s, -0.78 * s);
c.quadraticCurveTo(5.55 * s, 0, 5.15 * s, 0.78 * s);
c.lineTo(4.05 * s, 0.92 * s);
c.closePath();
c.fill();
c.fillStyle = 'rgba(125, 211, 252, 0.65)';
c.fillRect(4.55 * s, -0.62 * s, 0.34 * s, 0.45 * s);
c.strokeStyle = '#E2E8F0';
c.lineWidth = 0.32 * s;
c.beginPath();
c.moveTo(2.45 * s, -0.55 * s);
c.lineTo(3.25 * s, 0);
c.lineTo(2.45 * s, 0.55 * s);
c.moveTo(2.9 * s, -0.68 * s);
c.lineTo(2.9 * s, 0.68 * s);
c.stroke();
c.fillStyle = 'rgba(248, 250, 252, 0.72)';
c.fillRect(-5.2 * s, -0.52 * s, 1.15 * s, 1.04 * s);
c.fillRect(-1.1 * s, -0.52 * s, 1.15 * s, 1.04 * s);
c.fillStyle = '#FFFFFF';
c.beginPath();
c.arc(6.15 * s, 0, 0.52 * s, 0, Math.PI * 2);
c.fill();
});
const stack = { shadow, layers: [layer0, layer1, layer2, layer3], lifts: [0, 0.62, 1.32, 1.98] };
_shipSpriteCache[variant] = stack;
return stack;
}
const isPlayer = variant === 'player';
const isBlocked = variant === 'blocked';
const isAlt = variant === 'ai_b';
const traceHull = (c, s, shrink = 1.0) => {
c.beginPath();
c.moveTo(6.8 * s * shrink, 0);
c.quadraticCurveTo(4.2 * s * shrink, -2.35 * s * shrink, 0.85 * s * shrink, -2.45 * s * shrink);
c.lineTo(-5.35 * s * shrink, -2.22 * s * shrink);
c.lineTo(-6.0 * s * shrink, -1.3 * s * shrink);
c.lineTo(-6.0 * s * shrink, 1.3 * s * shrink);
c.lineTo(-5.35 * s * shrink, 2.22 * s * shrink);
c.lineTo(0.85 * s * shrink, 2.45 * s * shrink);
c.quadraticCurveTo(4.2 * s * shrink, 2.35 * s * shrink, 6.8 * s * shrink, 0);
c.closePath();
};
const shadow = _mkVehicleLayer(W, H, (c, s) => {
traceHull(c, s, 1.02);
c.fillStyle = 'rgba(2, 6, 16, 0.48)';
c.fill();
});
const layer0 = _mkVehicleLayer(W, H, (c, s) => {
const wakeGrad = c.createLinearGradient(-4.6 * s, 0, -14.0 * s, 0);
if (isBlocked) {
wakeGrad.addColorStop(0, 'rgba(255, 110, 102, 0.56)');
wakeGrad.addColorStop(1, 'rgba(255, 110, 102, 0)');
} else if (isPlayer) {
wakeGrad.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
wakeGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
} else {
wakeGrad.addColorStop(0, 'rgba(147, 235, 255, 0.58)');
wakeGrad.addColorStop(1, 'rgba(147, 235, 255, 0)');
}
c.strokeStyle = wakeGrad;
c.lineWidth = 0.88 * s;
c.lineCap = 'round';
c.beginPath();
c.moveTo(-4.8 * s, -0.8 * s);
c.lineTo(-13.6 * s, -3.9 * s);
c.moveTo(-4.8 * s, 0.8 * s);
c.lineTo(-13.6 * s, 3.9 * s);
c.stroke();
c.strokeStyle = 'rgba(255, 255, 255, 0.34)';
c.lineWidth = 0.58 * s;
c.beginPath();
c.moveTo(-5.0 * s, 0);
c.lineTo(-10.8 * s, 0);
c.stroke();
traceHull(c, s, 1.0);
c.fillStyle = isBlocked ? '#520C0C' : '#6B1D1D';
c.fill();
c.strokeStyle = 'rgba(224, 242, 254, 0.42)';
c.lineWidth = 0.42 * s;
c.stroke();
});
const layer1 = _mkVehicleLayer(W, H, (c, s) => {
traceHull(c, s, 0.96);
const hullGrad = c.createLinearGradient(0, -2.4 * s, 0, 2.4 * s);
if (isBlocked) {
hullGrad.addColorStop(0, '#B91C1C');
hullGrad.addColorStop(1, '#450A0A');
} else if (isPlayer) {
hullGrad.addColorStop(0, '#2B5B94');
hullGrad.addColorStop(1, '#0F223D');
} else {
hullGrad.addColorStop(0, '#1E4668');
hullGrad.addColorStop(1, '#0A1A2B');
}
c.fillStyle = hullGrad;
c.fill();
c.strokeStyle = isBlocked ? '#FF6961' : isPlayer ? '#FDE047' : '#7DD3FC';
c.lineWidth = (isPlayer ? 0.72 : 0.58) * s;
c.stroke();
});
const layer2 = _mkVehicleLayer(W, H, (c, s) => {
const c1 = isBlocked ? '#EF4444' : isPlayer ? '#F59E0B' : (isAlt ? '#10B981' : '#38BDF8');
const c2 = isBlocked ? '#F97316' : isPlayer ? '#38BDF8' : (isAlt ? '#F59E0B' : '#F43F5E');
const c3 = isBlocked ? '#FCA5A5' : isPlayer ? '#FDE047' : (isAlt ? '#6EE7B7' : '#34D399');
const drawContainer = (x, y, w, h, col) => {
c.fillStyle = 'rgba(2, 6, 18, 0.45)';
c.fillRect(x, y + h * 0.65, w, h * 0.45);
c.fillStyle = col;
c.fillRect(x, y, w, h);
c.fillStyle = 'rgba(255, 255, 255, 0.34)';
c.fillRect(x + 0.12 * s, y + 0.1 * s, w - 0.24 * s, h * 0.36);
c.strokeStyle = 'rgba(7, 11, 22, 0.75)';
c.lineWidth = 0.24 * s;
c.strokeRect(x, y, w, h);
};
drawContainer(1.65 * s, -1.48 * s, 2.25 * s, 1.24 * s, c1);
drawContainer(1.65 * s, 0.18 * s, 2.25 * s, 1.24 * s, c2);
drawContainer(-0.95 * s, -1.52 * s, 2.35 * s, 1.28 * s, c3);
drawContainer(-0.95 * s, 0.2 * s, 2.35 * s, 1.28 * s, c1);
drawContainer(-3.4 * s, -1.42 * s, 2.1 * s, 1.22 * s, c2);
drawContainer(-3.4 * s, 0.16 * s, 2.1 * s, 1.22 * s, c3);
c.fillStyle = '#CBD5E1';
c.fillRect(-5.05 * s, -1.58 * s, 1.55 * s, 3.16 * s);
const bowGrad = c.createRadialGradient(5.65 * s, 0, 0.2 * s, 5.65 * s, 0, 1.85 * s);
bowGrad.addColorStop(0, isBlocked ? '#FF453A' : isPlayer ? '#FEF9C3' : '#CCFBF1');
bowGrad.addColorStop(1, 'rgba(255,255,255,0)');
c.fillStyle = bowGrad;
c.beginPath();
c.arc(5.65 * s, 0, 1.85 * s, 0, Math.PI * 2);
c.fill();
});
const layer3 = _mkVehicleLayer(W, H, (c, s) => {
c.fillStyle = '#F8FAFC';
c.fillRect(-4.85 * s, -1.62 * s, 1.45 * s, 3.24 * s);
c.strokeStyle = '#64748B';
c.lineWidth = 0.28 * s;
c.strokeRect(-4.85 * s, -1.62 * s, 1.45 * s, 3.24 * s);
c.fillStyle = '#0F172A';
c.fillRect(-3.68 * s, -1.32 * s, 0.36 * s, 2.64 * s);
c.fillStyle = isBlocked ? '#EF4444' : isPlayer ? '#F59E0B' : '#0EA5E9';
c.fillRect(-5.45 * s, -0.58 * s, 0.72 * s, 1.16 * s);
c.fillStyle = '#1E293B';
c.fillRect(-5.32 * s, -0.35 * s, 0.44 * s, 0.7 * s);
c.strokeStyle = '#FFFFFF';
c.lineWidth = 0.26 * s;
c.beginPath();
c.moveTo(-4.15 * s, -0.95 * s);
c.lineTo(-4.15 * s, 0.95 * s);
c.stroke();
});
const stack = { shadow, layers: [layer0, layer1, layer2, layer3], lifts: [0, 0.68, 1.42, 2.24] };
_shipSpriteCache[variant] = stack;
return stack;
}
let cachedFrameCrisisActorsList = null;
let _lastMapInteractingDom = false;
const _infraWrapOffsets = [0, 0, 0];
let _fxSprites = null;
function ensureFxSprites() {
if (_fxSprites) return _fxSprites;
const mk = (w, h, fn) => {
const cv = document.createElement('canvas');
cv.width = w; cv.height = h;
const c = cv.getContext('2d');
if (c) fn(c, w, h);
return cv;
};
_fxSprites = {
impactHalo: mk(64, 64, (c, w, h) => {
const cx = w * 0.5, cy = h * 0.5;
const g = c.createRadialGradient(cx, cy, 2, cx, cy, cx);
g.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
g.addColorStop(0.24, 'rgba(251, 146, 60, 0.72)');
g.addColorStop(0.58, 'rgba(255, 69, 58, 0.28)');
g.addColorStop(1, 'rgba(255, 69, 58, 0)');
c.fillStyle = g;
c.fillRect(0, 0, w, h);
}),
artillerySpark: mk(48, 48, (c, w, h) => {
const cx = w * 0.5, cy = h * 0.5;
const g = c.createRadialGradient(cx, cy, 1, cx, cy, 20);
g.addColorStop(0, 'rgba(255, 251, 235, 0.96)');
g.addColorStop(0.45, 'rgba(253, 186, 116, 0.55)');
g.addColorStop(1, 'rgba(251, 146, 60, 0)');
c.fillStyle = g;
c.fillRect(0, 0, w, h);
c.strokeStyle = 'rgba(255, 247, 237, 0.86)';
c.lineCap = 'round';
c.lineWidth = 1.6;
for (let i = 0; i < 6; i++) {
const a = (i * Math.PI) / 3;
c.beginPath();
c.moveTo(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3);
c.lineTo(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19);
c.stroke();
}
}),
interceptWave: mk(64, 64, (c, w, h) => {
const cx = w * 0.5, cy = h * 0.5;
const g = c.createRadialGradient(cx, cy, 2, cx, cy, cx);
g.addColorStop(0, 'rgba(240, 249, 255, 0.95)');
g.addColorStop(0.32, 'rgba(56, 189, 248, 0.52)');
g.addColorStop(0.7, 'rgba(14, 165, 233, 0.14)');
g.addColorStop(1, 'rgba(14, 165, 233, 0)');
c.fillStyle = g;
c.fillRect(0, 0, w, h);
c.strokeStyle = 'rgba(186, 230, 253, 0.92)';
c.lineWidth = 2.2;
c.beginPath();
c.arc(cx, cy, 22, 0, Math.PI * 2);
c.stroke();
}),
navalWake: mk(48, 28, (c, w, h) => {
const g = c.createLinearGradient(0, h * 0.5, w, h * 0.5);
g.addColorStop(0, 'rgba(186, 230, 253, 0)');
g.addColorStop(0.55, 'rgba(186, 230, 253, 0.24)');
g.addColorStop(1, 'rgba(224, 242, 254, 0.55)');
c.strokeStyle = g;
c.lineWidth = 1.5;
c.lineCap = 'round';
c.beginPath();
c.moveTo(w - 2, h * 0.5 - 1.5);
c.lineTo(3, 3.5);
c.moveTo(w - 2, h * 0.5 + 1.5);
c.lineTo(3, h - 3.5);
c.stroke();
c.fillStyle = g;
c.globalAlpha = 0.28;
c.beginPath();
c.moveTo(w - 2, h * 0.5);
c.lineTo(6, 5);
c.lineTo(6, h - 5);
c.closePath();
c.fill();
})
};
return _fxSprites;
}
function drawFxSprite(ctx, kind, x, y, sizeW, sizeH, alpha = 1, rot = 0) {
const sprites = ensureFxSprites();
const spr = sprites[kind];
if (!spr || alpha <= 0.01) return;
const useLighter = (gfxSettings.preset === 'max' || gfxSettings.preset === 'ultra') && kind !== 'navalWake';
const prevAlpha = ctx.globalAlpha;
const prevOp = useLighter ? ctx.globalCompositeOperation : null;
ctx.globalAlpha = prevAlpha * alpha;
if (useLighter) ctx.globalCompositeOperation = 'lighter';
if (rot) {
ctx.save();
ctx.translate(x, y);
ctx.rotate(rot);
ctx.drawImage(spr, -sizeW * 0.5, -sizeH * 0.5, sizeW, sizeH);
ctx.restore();
} else {
ctx.drawImage(spr, x - sizeW * 0.5, y - sizeH * 0.5, sizeW, sizeH);
}
if (useLighter && prevOp) ctx.globalCompositeOperation = prevOp;
ctx.globalAlpha = prevAlpha;
}
const _dynBadgeCache = new Map();
const _DYN_BADGE_MAX = 128;
function getCachedDynamicBadge(key, cssW, cssH, renderFn) {
let entry = _dynBadgeCache.get(key);
if (entry) {
_dynBadgeCache.delete(key);
_dynBadgeCache.set(key, entry);
return entry;
}
const sprDpr = Math.min(2, Math.max(1, cachedMapDpr || 1));
const bw = Math.max(4, Math.ceil(cssW * sprDpr));
const bh = Math.max(4, Math.ceil(cssH * sprDpr));
const cv = document.createElement('canvas');
cv.width = bw;
cv.height = bh;
const c = cv.getContext('2d');
if (c) {
c.scale(sprDpr, sprDpr);
renderFn(c, cssW, cssH);
}
entry = { cv, w: cssW, h: cssH };
_dynBadgeCache.set(key, entry);
if (_dynBadgeCache.size > _DYN_BADGE_MAX) {
const oldestKey = _dynBadgeCache.keys().next().value;
if (oldestKey !== undefined) _dynBadgeCache.delete(oldestKey);
}
return entry;
}
function _getFlatVehicleSprite(stack) {
if (stack._flatSprite) return stack._flatSprite;
const layers = stack.layers;
if (!layers || layers.length === 0) return null;
const w = layers[0].width || 112;
const h = layers[0].height || 56;
const cv = document.createElement('canvas');
cv.width = w;
cv.height = h;
const c = cv.getContext('2d');
if (c) {
const lifts = stack.lifts || [];
for (let li = 0; li < layers.length; li++) {
const dy = -Math.round((lifts[li] || 0) * 1.4);
c.drawImage(layers[li], 0, dy);
}
}
stack._flatSprite = cv;
return cv;
}
function _drawVehicle3DStack(ctx, stack, x, y, tx, ty, s, shDx, shDy, shScale, baseLift, tileA, tileD, tileE, tileF) {
const a = tileA * tx;
const b = tileD * ty;
const c = -tileA * ty;
const d = tileD * tx;
const drawW = 28 * s;
const drawH = 14 * s;
const offX = -15 * s;
const offY = -7 * s;
const exX = tileE + tileA * x;
const useSingleSprite = gfxSettings.preset !== 'max' || _adaptiveLodLevel >= 1 || (typeof state !== 'undefined' && state.mapZoom < 2.4);
if (stack.shadow && (!useSingleSprite || baseLift > 0.5)) {
const sw = drawW * shScale;
const sh = drawH * shScale;
ctx.setTransform(a, b, c, d, tileE + tileA * (x + shDx), tileF + tileD * (y + shDy));
ctx.drawImage(stack.shadow, offX * shScale, offY * shScale, sw, sh);
}
if (useSingleSprite) {
const flat = _getFlatVehicleSprite(stack);
if (flat) {
ctx.setTransform(a, b, c, d, exX, tileF + tileD * (y - baseLift));
ctx.drawImage(flat, offX, offY, drawW, drawH);
return;
}
}
const fastEco = gfxSettings.preset === 'eco' || _adaptiveLodLevel >= 2;
const layers = stack.layers;
const lifts = stack.lifts;
if (fastEco) {
ctx.setTransform(a, b, c, d, exX, tileF + tileD * (y - baseLift));
ctx.drawImage(layers[1], offX, offY, drawW, drawH);
ctx.setTransform(a, b, c, d, exX, tileF + tileD * (y - baseLift - lifts[2] * s * 0.9));
ctx.drawImage(layers[2], offX, offY, drawW, drawH);
return;
}
for (let li = 0; li < layers.length; li++) {
const zLift = baseLift + lifts[li] * s;
ctx.setTransform(a, b, c, d, exX, tileF + tileD * (y - zLift));
ctx.drawImage(layers[li], offX, offY, drawW, drawH);
}
}
function drawMerchantCargoShip(ctx, x, y, tx, ty, scale, isPlayer, isFocus, isBlocked, seedVal, tileA, tileD, tileE, tileF) {
const variant = isBlocked ? 'blocked' : isPlayer ? 'player' : (seedVal > 0.5 ? 'ai_a' : 'ai_b');
const stack = getVehicle3DStack(variant);
const s = scale * 1.04;
if (!isBlocked && gfxSettings.animations && !gfxSettings.reducedMotion && gfxSettings.preset !== 'eco' && _adaptiveLodLevel === 0 && (isFocus || state.mapZoom >= 1.85)) {
const wakeSpr = ensureFxSprites().navalWake;
if (wakeSpr) {
ctx.setTransform(tileA * tx, tileD * ty, -tileA * ty, tileD * tx, tileE + tileA * x, tileF + tileD * y);
ctx.drawImage(wakeSpr, -27 * s, -5.5 * s, 16 * s, 11 * s);
}
}
if (isFocus || isBlocked || (a11ySettings.highContrast && isPlayer)) {
ctx.setTransform(tileA * tx, tileD * ty, -tileA * ty, tileD * tx, tileE + tileA * x, tileF + tileD * y);
ctx.beginPath();
ctx.arc(0, 0, 7.6 * s, 0, Math.PI * 2);
ctx.fillStyle = isBlocked ? 'rgba(255, 69, 58, 0.24)' : isPlayer ? 'rgba(250, 204, 21, 0.24)' : 'rgba(56, 189, 248, 0.20)';
ctx.fill();
if (a11ySettings.highContrast && isPlayer) {
ctx.strokeStyle = '#FFFFFF';
ctx.lineWidth = 1.15 * s;
ctx.stroke();
}
}
_drawVehicle3DStack(ctx, stack, x, y, tx, ty, s, 1.35 * s, 1.85 * s, 1.0, 0, tileA, tileD, tileE, tileF);
}
function drawOverlandFreightConvoy(ctx, x, y, tx, ty, scale, isPlayer, isFocus, tileA, tileD, tileE, tileF) {
const stack = getVehicle3DStack(isPlayer ? 'land_player' : 'land_ai');
const s = scale * 0.96;
if (isFocus || (a11ySettings.highContrast && isPlayer)) {
ctx.setTransform(tileA * tx, tileD * ty, -tileA * ty, tileD * tx, tileE + tileA * x, tileF + tileD * y);
ctx.beginPath();
ctx.arc(0, 0, 6.6 * s, 0, Math.PI * 2);
ctx.fillStyle = isPlayer ? 'rgba(250, 204, 21, 0.22)' : 'rgba(52, 211, 153, 0.20)';
ctx.fill();
if (a11ySettings.highContrast && isPlayer) {
ctx.strokeStyle = '#FFFFFF';
ctx.lineWidth = 1.1 * s;
ctx.stroke();
}
}
_drawVehicle3DStack(ctx, stack, x, y, tx, ty, s, 1.05 * s, 1.55 * s, 1.0, 0, tileA, tileD, tileE, tileF);
}
function drawAirCargoPlane(ctx, x, y, tx, ty, scale, isPlayer, isFocus, tileA, tileD, tileE, tileF, flightProgress = 0.5) {
const stack = getVehicle3DStack(isPlayer ? 'air_player' : 'air_ai');
const alt = Math.sin(Math.max(0.05, Math.min(0.95, flightProgress)) * Math.PI);
const s = scale * (0.98 + alt * 0.14);
const flyLift = (1.6 + alt * 4.4) * scale;
if (isFocus || (a11ySettings.highContrast && isPlayer)) {
ctx.setTransform(tileA * tx, tileD * ty, -tileA * ty, tileD * tx, tileE + tileA * x, tileF + tileD * (y - flyLift));
ctx.beginPath();
ctx.arc(0, 0, 8.0 * s, 0, Math.PI * 2);
ctx.fillStyle = isPlayer ? 'rgba(250, 204, 21, 0.24)' : 'rgba(192, 132, 252, 0.24)';
ctx.fill();
if (a11ySettings.highContrast && isPlayer) {
ctx.strokeStyle = '#FFFFFF';
ctx.lineWidth = 1.1 * s;
ctx.stroke();
}
}
const shDx = (1.4 + alt * 3.8) * scale;
const shDy = (2.1 + alt * 5.2) * scale;
const shScale = Math.max(0.74, 0.96 - alt * 0.16);
_drawVehicle3DStack(ctx, stack, x, y, tx, ty, s, shDx, shDy, shScale, flyLift, tileA, tileD, tileE, tileF);
}
const _MAX_LIVE_SHIPS = 280;
const _liveTradeShips = new Array(_MAX_LIVE_SHIPS);
for (let i = 0; i < _MAX_LIVE_SHIPS; i++) {
_liveTradeShips[i] = {
x: 0, y: 0, a: '', b: '', vi: 0, outbound: true, isPlayer: false, isMaritime: true,
mode: 'sea', callsign: '', progress: 0.5, statusLabel: '', statusTone: 'normal',
speedMult: 1, valueLabel: '', straitsUsed: null, blockedByStrait: null,
rerouted: false, rerouteReason: '', transitCountries: null, avoidedCountries: null, avoidedStraits: null, eventLabels: null, econLabel: '', econTone: 'normal', operatorName: '', charterChampion: '', championCrashed: false, cargoOverride: null, isSurplusExport: false
};
}
let _liveTradeShipCount = 0;
function cloneTradeShipSnapshot(sh) {
if (!sh) return null;
return {
x: sh.x, y: sh.y, a: sh.a, b: sh.b, vi: sh.vi, outbound: sh.outbound,
isPlayer: sh.isPlayer, isMaritime: sh.isMaritime, mode: sh.mode,
callsign: sh.callsign, progress: sh.progress, statusLabel: sh.statusLabel,
statusTone: sh.statusTone, speedMult: sh.speedMult, valueLabel: sh.valueLabel,
straitsUsed: sh.straitsUsed, blockedByStrait: sh.blockedByStrait,
rerouted: sh.rerouted, rerouteReason: sh.rerouteReason,
transitCountries: sh.transitCountries, avoidedCountries: sh.avoidedCountries,
avoidedStraits: sh.avoidedStraits, eventLabels: sh.eventLabels,
econLabel: sh.econLabel, econTone: sh.econTone,
operatorName: sh.operatorName, baseOperatorName: sh.baseOperatorName,
operatorKey: sh.operatorKey, operatorOwnerId: sh.operatorOwnerId,
charterChampion: sh.charterChampion, championCrashed: sh.championCrashed,
cargoOverride: sh.cargoOverride || null, isSurplusExport: Boolean(sh.isSurplusExport)
};
}
function hitTestTradeShip(lx, ly, totalScale, preferShip = null) {
if (_liveTradeShipCount === 0) return null;
const hitR = 12 / Math.max(0.35, totalScale);
const hitRSq = hitR * hitR;
const stickyRSq = hitRSq * 2.35; // 1.53x hysteresis radius for currently hovered vessel
let best = null;
let bestD = hitRSq;
let stickyMatch = null;
let stickyD = stickyRSq;
for (let i = 0; i < _liveTradeShipCount; i++) {
const sh = _liveTradeShips[i];
const dx = shortestWrappedDeltaX(lx, sh.x);
const dy = ly - sh.y;
const dSq = dx * dx + dy * dy;
if (preferShip && sh.mode === preferShip.mode && sh.a === preferShip.a && sh.b === preferShip.b && sh.vi === preferShip.vi) {
if (dSq < stickyD) {
stickyD = dSq;
stickyMatch = sh;
}
}
if (dSq < bestD) {
bestD = dSq;
best = sh;
}
}
return stickyMatch || best;
}
let cachedTradeBundles = {
aiSea: null, playerSea: null, blockedSea: null,
aiLand: null, playerLand: null,
hasAiSea: false, hasPlayerSea: false, hasBlockedSea: false,
hasAiLand: false, hasPlayerLand: false,
hasWrapLeft: false, hasWrapRight: false
};
var _mapRafId = 0;
var _mapIdleFrames = 0;
function wakeMapLoop() {
_mapIdleFrames = 0;
if (document.body && document.body.classList && document.body.classList.contains('on-main-menu')) return;
if (!_mapRafId && typeof renderMapLoop === 'function' && !document.hidden) {
_mapRafId = requestAnimationFrame(renderMapLoop);
}
}
var worldBaseCanvas = null;
var worldBaseCtx = null;
var worldBaseSnap = {
valid: false,
stale: false,
cw: 0,
ch: 0,
dpr: 1,
padX: 0,
padY: 0,
totalScale: 1,
offsetX: 0,
offsetY: 0,
mapW: 0,
stateSig: ''
};
var _worldGeoAtlasCanvas = null;
var _worldGeoAtlasCtx = null;
var _worldGeoAtlasSig = '';
var _worldGeoAtlasScale = 2;
var _cachedLabelCatalog = { ver: -1, items: [], banner: null };
function markMapDirty() {
mapStateVersion = (mapStateVersion || 0) + 1;
lastBaseMapKey = '';
if (baseSnap) baseSnap.valid = false;
if (worldBaseSnap) worldBaseSnap.stale = true;
_worldGeoAtlasSig = '';
if (_cachedLabelCatalog) _cachedLabelCatalog.ver = -1;
if (typeof invalidateTerritoryIndex === 'function') invalidateTerritoryIndex();
if (typeof invalidateMinimapCache === 'function') invalidateMinimapCache();
if (typeof __BRIDGE__ !== 'undefined' && typeof __BRIDGE__.notifyStateUpdated === 'function') {
__BRIDGE__.notifyStateUpdated();
}
wakeMapLoop();
}
function resetMapVisualCaches() {
if (typeof MERGED_BORDER_PATH_CACHE !== 'undefined' && MERGED_BORDER_PATH_CACHE) {
MERGED_BORDER_PATH_CACHE.clear();
}
if (typeof _hoverEmpireCache !== 'undefined' && _hoverEmpireCache) {
_hoverEmpireCache.key = '';
_hoverEmpireCache.group = null;
_hoverEmpireCache.path = null;
_hoverEmpireCache.bounds = null;
_hoverEmpireCache.isMerged = false;
}
_cachedTradeTopologySig = '';
cachedTradeBundles = {
aiSea: null, playerSea: null, blockedSea: null,
aiLand: null, playerLand: null,
hasAiSea: false, hasPlayerSea: false, hasBlockedSea: false,
hasAiLand: false, hasPlayerLand: false,
hasWrapLeft: false, hasWrapRight: false
};
cachedFrameStateVer = -1;
cachedFramePowerMode = false;
cachedFrameTradeRoutes = [];
cachedFrameDynNations = [];
cachedFrameOwnerGroups = Object.create(null);
cachedFrameCrisisActors = null;
cachedFrameCrisisActorsList = null;
if (typeof cachedFrameRootOwner !== 'undefined' && cachedFrameRootOwner) {
for (const k in cachedFrameRootOwner) delete cachedFrameRootOwner[k];
}
if (worldBaseSnap) { worldBaseSnap.valid = false; worldBaseSnap.stale = true; worldBaseSnap.stateSig = ''; }
if (baseSnap) { baseSnap.valid = false; }
markMapDirty();
}
var cachedFrameRootOwner = Object.create(null);
var _cachedTradeTopologySig = '';
var _badgesToDrawPool = [];
function syncFrameStateCache() {
const needPower = state.mapMode === 'power';
if (cachedFrameStateVer === mapStateVersion && (!needPower || cachedFramePowerMode)) return;
const contStatus = Object.create(null);
for (let ci = 0; ci < CONTINENTS_DEF.length; ci++) {
const c = CONTINENTS_DEF[ci];
contStatus[c.id] = getContinentStatus(c.id);
}
cachedFrameContStatus = contStatus;
const pWarSet = new Set();
const anyWarSet = new Set();
const warPairSet = new Set();
for (let wi = 0; wi < state.wars.length; wi++) {
const ww = state.wars[wi];
anyWarSet.add(ww.attacker);
anyWarSet.add(ww.defender);
if (ww.attacker === state.playerId) pWarSet.add(ww.defender);
else if (ww.defender === state.playerId) pWarSet.add(ww.attacker);
const kA = ww.attacker < ww.defender ? ww.attacker : ww.defender;
const kB = ww.attacker < ww.defender ? ww.defender : ww.attacker;
warPairSet.add(`${kA}|${kB}`);
}
cachedFramePlayerWarSet = pWarSet;
cachedFrameAnyWarSet = anyWarSet;
const resolveRootOwnerId = (rawId) => {
let cur = rawId;
for (let hop = 0; hop < 6; hop++) {
const cn = state.nations[cur];
if (!cn || !cn.annexedBy || cn.annexedBy === cur) break;
cur = cn.annexedBy;
}
return cur;
};
const ownerGroups = Object.create(null);
const rootOwnerMap = Object.create(null);
const dynNations = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const d = COUNTRIES_DEF[i];
const nd = state.nations[d.id];
const oid = resolveRootOwnerId(d.id);
rootOwnerMap[d.id] = oid;
if (!ownerGroups[oid]) ownerGroups[oid] = [];
ownerGroups[oid].push(d.id);
if ((nd && nd.partition) || (state.civilWar.active && d.id === state.playerId) || (nd && nd.civilWar && nd.civilWar.active)) {
dynNations.push(d);
}
}
for (const oid in ownerGroups) {
const grp = ownerGroups[oid];
if (grp.length > 1) {
grp.sort();
grp._key = grp.join(',');
}
}
cachedFrameRootOwner = rootOwnerMap;
cachedFrameOwnerGroups = ownerGroups;
cachedFrameDynNations = dynNations;
const straitStatus = Object.create(null);
for (let si = 0; si < STRAITS_DEF.length; si++) {
const s = STRAITS_DEF[si];
straitStatus[s.id] = getStraitStatus(s.id);
}
cachedFrameStraitStatus = straitStatus;
cachedHasStraitBlockade = Object.keys(state.straitBlockades || {}).length > 0;
let _tradeTopoFlags = '';
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const cid = COUNTRIES_DEF[i].id;
const cn = state.nations[cid];
if (!cn) continue;
const bits = (cn.tradeWithPlayer ? 1 : 0) | (cn.tradeEmbargo ? 2 : 0) | (cn.airspaceClosed ? 4 : 0) | (cn.openSkies ? 8 : 0) | (cn.allyWithPlayer ? 16 : 0);
if (bits !== 0 || cn.annexedBy) _tradeTopoFlags += `${cid}:${bits}:${cn.annexedBy || ''};`;
}
const _tradePreset = (typeof gfxSettings !== 'undefined' && gfxSettings && gfxSettings.preset) ? gfxSettings.preset : 'balanced';
const _tradeMob = (typeof window !== 'undefined' && window.innerWidth <= 850) ? 1 : 0;
const _straitBlkKey = cachedHasStraitBlockade ? Object.keys(state.straitBlockades || {}).sort().join(',') : '';
const _warPairsKey = warPairSet.size > 0 ? Array.from(warPairSet).sort().join(',') : '';
const _atlasSig = typeof ATLAS_VERSION === 'number' ? ATLAS_VERSION : ((typeof ATLAS_LOADED !== 'undefined' && ATLAS_LOADED) ? 1 : 0);
const _expRoutesRaw = (state.market && Array.isArray(state.market.exportRoutes)) ? state.market.exportRoutes : [];
const _expRoutesSig = _expRoutesRaw.map(er => er ? `${er.a}-${er.b}-${er.mode}-${er.resId}-${er.turnsLeft || 0}` : '').join(',');
const _customInfraRaw = Array.isArray(state.customInfra) ? state.customInfra : [];
const _customInfraSig = _customInfraRaw.map(ci => ci ? `${ci.id || ''}:${ci.type || ''}` : '').join(',');
const _tradeTopologySig = `${state.started ? 1 : 0}|${_atlasSig}|${state.playerId || ''}|${state.scenario || ''}|${_tradePreset}|${_tradeMob}|${_warPairsKey}|${_straitBlkKey}|${(state.logisticsEvents || []).length}|${_customInfraSig}|${_expRoutesSig}|${_tradeTopoFlags}`;
if (_tradeTopologySig !== _cachedTradeTopologySig) {
_cachedTradeTopologySig = _tradeTopologySig;
const tradeRoutes = [];
const seenTradePairs = new Set();
const seenAirPairs = new Set();
const isRouteEmbargoed = (aId, bId, isPlayerRoute) => {
if (!isPlayerRoute) return false;
const other = (aId === state.playerId) ? state.nations[bId] : state.nations[aId];
return Boolean(other && other.tradeEmbargo);
};
const isAirspaceBlocked = (aId, bId, isPlayerRoute) => {
if (!isPlayerRoute) return false;
const other = (aId === state.playerId) ? state.nations[bId] : state.nations[aId];
return Boolean(other && (other.airspaceClosed || other.tradeEmbargo));
};
const getActiveLogisticsRouteBudget = () => {
const isCompactMob = typeof window !== 'undefined' && window.innerWidth <= 850;
const preset = (typeof gfxSettings !== 'undefined' && gfxSettings && gfxSettings.preset) ? gfxSettings.preset : 'balanced';
if (isCompactMob) {
return {
maxTotal: 12,
maxSea: 6, maxRail: 3, maxAir: 3,
maxPlayerSea: 4, maxPlayerRail: 2, maxPlayerAir: 2,
maxAiSea: 3, maxAiRail: 2, maxAiAir: 1,
maxAiNationTotal: 1, maxAiNationMode: 1,
maxVehPlayerSea: 2, maxVehPlayerRail: 1, maxVehPlayerAir: 1,
maxVehAiSea: 1, maxVehAiRail: 1, maxVehAiAir: 1
};
}
if (preset === 'eco' || preset === 'balanced') {
return {
maxTotal: 18,
maxSea: 9, maxRail: 5, maxAir: 4,
maxPlayerSea: 5, maxPlayerRail: 3, maxPlayerAir: 2,
maxAiSea: 5, maxAiRail: 3, maxAiAir: 2,
maxAiNationTotal: 2, maxAiNationMode: 1,
maxVehPlayerSea: 2, maxVehPlayerRail: 1, maxVehPlayerAir: 1,
maxVehAiSea: 1, maxVehAiRail: 1, maxVehAiAir: 1
};
}
return {
maxTotal: 24,
maxSea: 12, maxRail: 6, maxAir: 6,
maxPlayerSea: 6, maxPlayerRail: 3, maxPlayerAir: 3,
maxAiSea: 7, maxAiRail: 4, maxAiAir: 3,
maxAiNationTotal: 2, maxAiNationMode: 1,
maxVehPlayerSea: 3, maxVehPlayerRail: 2, maxVehPlayerAir: 2,
maxVehAiSea: 2, maxVehAiRail: 1, maxVehAiAir: 1
};
};
const routeBudget = getActiveLogisticsRouteBudget();
const modeCounts = { sea: 0, rail: 0, air: 0, total: 0 };
const playerModeCounts = { sea: 0, rail: 0, air: 0 };
const aiModeCounts = { sea: 0, rail: 0, air: 0 };
const aiNationTotalDeg = Object.create(null);
const aiNationModeDeg = { sea: Object.create(null), rail: Object.create(null), air: Object.create(null) };
const continentPairDeg = Object.create(null);

const canCommitRoute = (aId, bId, mode, isPlayerRoute) => {
if (modeCounts.total >= routeBudget.maxTotal) return false;
if (mode === 'sea' && modeCounts.sea >= routeBudget.maxSea) return false;
if (mode === 'rail' && modeCounts.rail >= routeBudget.maxRail) return false;
if (mode === 'air' && modeCounts.air >= routeBudget.maxAir) return false;
if (isPlayerRoute) {
if (mode === 'sea' && playerModeCounts.sea >= routeBudget.maxPlayerSea) return false;
if (mode === 'rail' && playerModeCounts.rail >= routeBudget.maxPlayerRail) return false;
if (mode === 'air' && playerModeCounts.air >= routeBudget.maxPlayerAir) return false;
return true;
}
if (mode === 'sea' && aiModeCounts.sea >= routeBudget.maxAiSea) return false;
if (mode === 'rail' && aiModeCounts.rail >= routeBudget.maxAiRail) return false;
if (mode === 'air' && aiModeCounts.air >= routeBudget.maxAiAir) return false;
if ((aiNationTotalDeg[aId] || 0) >= routeBudget.maxAiNationTotal || (aiNationTotalDeg[bId] || 0) >= routeBudget.maxAiNationTotal) return false;
if ((aiNationModeDeg[mode][aId] || 0) >= routeBudget.maxAiNationMode || (aiNationModeDeg[mode][bId] || 0) >= routeBudget.maxAiNationMode) return false;
return true;
};

const recordCommittedRoute = (aId, bId, mode, isPlayerRoute) => {
modeCounts.total++;
modeCounts[mode]++;
if (isPlayerRoute) {
playerModeCounts[mode]++;
} else {
aiModeCounts[mode]++;
aiNationTotalDeg[aId] = (aiNationTotalDeg[aId] || 0) + 1;
aiNationTotalDeg[bId] = (aiNationTotalDeg[bId] || 0) + 1;
aiNationModeDeg[mode][aId] = (aiNationModeDeg[mode][aId] || 0) + 1;
aiNationModeDeg[mode][bId] = (aiNationModeDeg[mode][bId] || 0) + 1;
}
const cA = COUNTRIES_MAP[aId]?.continent || 'XX';
const cB = COUNTRIES_MAP[bId]?.continent || 'XX';
const cpKey = cA < cB ? `${cA}|${cB}|${mode}` : `${cB}|${cA}|${mode}`;
continentPairDeg[cpKey] = (continentPairDeg[cpKey] || 0) + 1;
};

const predictGroundMode = (aId, bId) => {
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
if (!defA || !defB || !defA.capXY || !defB.capXY) return 'sea';
if (!Array.isArray(defA.landNeighbors) || defA.landNeighbors.length === 0 || !Array.isArray(defB.landNeighbors) || defB.landNeighbors.length === 0) return 'sea';
if (defA.landNeighbors.includes(bId)) return 'rail';
const sameLandmass = defA.continent === defB.continent || (['EU', 'AS', 'ME'].includes(defA.continent) && ['EU', 'AS', 'ME'].includes(defB.continent)) || (['NA', 'SA'].includes(defA.continent) && ['NA', 'SA'].includes(defB.continent));
if (!sameLandmass) return 'sea';
if (defA.isLandlocked || defB.isLandlocked) return 'rail';
const directDist = Math.hypot(shortestWrappedDeltaX(defA.capXY[0], defB.capXY[0]), defB.capXY[1] - defA.capXY[1]);
return directDist <= 220 ? 'rail' : 'sea';
};

const scoreCandidatePair = (aId, bId, modeHint, isPlayerRoute) => {
const nA = state.nations[aId];
const nB = state.nations[bId];
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
if (!nA || !nB || !defA || !defB) return -999;
const econA = aId === state.playerId ? (state.stats?.pib ?? 55) : (nA.economy ?? 50);
const econB = bId === state.playerId ? (state.stats?.pib ?? 55) : (nB.economy ?? 50);
const stabA = aId === state.playerId ? (state.stats?.pop ?? 55) : (nA.stability ?? 50);
const stabB = bId === state.playerId ? (state.stats?.pop ?? 55) : (nB.stability ?? 50);
let sc = (econA + econB) * 0.65 + (stabA + stabB) * 0.18;
if (defA.tier === 'superpower' || defB.tier === 'superpower') sc += 16;
else if (defA.tier === 'major' || defB.tier === 'major') sc += 9;
if (isPlayerRoute) {
const other = aId === state.playerId ? nB : nA;
sc += 120;
if (other.allyWithPlayer) sc += 26;
if (other.openSkies && modeHint === 'air') sc += 34;
if (other.tariffTier === 'free') sc += 18;
else if (other.tariffTier === 'high') sc -= 12;
sc += ((other.relWithPlayer ?? 50) - 50) * 0.45;
if ((other.straitBlockadedTurns || 0) > 0) sc += 22;
} else {
if (econA < 38 || econB < 38) sc -= 45;
if (stabA < 32 || stabB < 32) sc -= 30;
if (defA.continent !== defB.continent) sc += 8;
}
return sc;
};

const pushTradeRoute = (aId, bId, isPlayerRoute) => {
if (!aId || !bId || aId === bId) return false;
if (modeCounts.total >= routeBudget.maxTotal) return false;
const kA = aId < bId ? aId : bId;
const kB = aId < bId ? bId : aId;
const pairKey = `${kA}|${kB}`;
if (seenTradePairs.has(pairKey) || warPairSet.has(pairKey)) return false;
if (isRouteEmbargoed(aId, bId, isPlayerRoute)) return false;
const defA = COUNTRIES_MAP[aId];
const defB = COUNTRIES_MAP[bId];
const nA = state.nations[aId];
const nB = state.nations[bId];
if (!defA || !defB || !nA || !nB) return false;
if (isNationConquered(nA) || isNationConquered(nB)) return false;
const predictedMode = predictGroundMode(aId, bId);
if (!canCommitRoute(aId, bId, predictedMode, isPlayerRoute)) {
const altMode = predictedMode === 'rail' ? 'sea' : 'rail';
if (!canCommitRoute(aId, bId, altMode, isPlayerRoute)) return false;
}
seenTradePairs.add(pairKey);
let geom = null;
try {
geom = buildTradeRouteGeometry(aId, bId, isPlayerRoute, straitStatus, warPairSet);
} catch (_) {
geom = null;
}
if (!geom) return false;
if (!canCommitRoute(aId, bId, geom.mode, isPlayerRoute)) return false;
let blockedByStrait = null;
for (let si = 0; si < geom.straitsUsed.length; si++) {
const stId = geom.straitsUsed[si];
const stInfo = straitStatus[stId];
if (stInfo && stInfo.blockade) {
blockedByStrait = stInfo.def ? stInfo.def.short : stId;
break;
}
}
const diplo = evaluateTradeCorridorDiplomacy(aId, bId, isPlayerRoute, geom.mode, blockedByStrait, geom);
const seed = ((aId.charCodeAt(0) * 31 + aId.charCodeAt(1) * 17 + bId.charCodeAt(0) * 13 + bId.charCodeAt(1) * 7) % 1000) / 1000;
const baseSpd = (isPlayerRoute ? 0.000046 : 0.000036) * (240 / Math.max(70, Math.min(760, geom.totalLen)));
const speed = baseSpd * diplo.speedMult;
const maxVeh = geom.isMaritime
? (isPlayerRoute ? routeBudget.maxVehPlayerSea : routeBudget.maxVehAiSea)
: (isPlayerRoute ? routeBudget.maxVehPlayerRail : routeBudget.maxVehAiRail);
const rawCount = geom.isMaritime
? (isPlayerRoute ? (geom.totalLen / 220) + 0.8 : (geom.totalLen / 300) + 0.7)
: (isPlayerRoute ? 1.5 : 1.0);
const shipCount = Math.max(1, Math.min(maxVeh, Math.round(rawCount * diplo.densityMult)));
const opInfo = getTransportCompanyForRoute(aId, bId, geom.mode, isPlayerRoute);
const prefix = geom.mode === 'rail' ? 'FRET' : (isPlayerRoute ? 'NAT' : 'MSC');
const baseCallsign = `${prefix}-${aId}${bId}`;
const callsigns = [];
for (let ci = 0; ci < shipCount; ci++) callsigns.push(`${baseCallsign}-0${ci + 1}`);
recordCommittedRoute(aId, bId, geom.mode, isPlayerRoute);
tradeRoutes.push({
routeKey: `${geom.mode}|${kA}|${kB}`,
a: aId,
b: bId,
mode: geom.mode,
operatorOwnerId: opInfo.ownerId,
operatorKey: opInfo.operatorKey,
baseOperatorName: opInfo.baseCompany,
operatorName: opInfo.company,
operatorShort: opInfo.shortTag,
charterChampion: opInfo.charterChampion,
championCrashed: opInfo.championCrashed,
callsign: baseCallsign,
callsigns,
isPlayer: isPlayerRoute,
isMaritime: geom.isMaritime,
portNameA: geom.portNameA || '',
portNameB: geom.portNameB || '',
hubSlotA: geom.hubSlotA || '',
hubSlotB: geom.hubSlotB || '',
hubNameA: geom.hubNameA || '',
hubNameB: geom.hubNameB || '',
pts: geom.pts,
path2d: geom.path2d,
cumLen: geom.cumLen,
totalLen: geom.totalLen,
straitsUsed: geom.straitsUsed,
avoidedStraits: geom.avoidedStraits || [],
transitCountries: geom.transitCountries || [],
avoidedCountries: geom.avoidedCountries || [],
hostileTransitCountry: geom.hostileTransitCountry || null,
rerouted: Boolean(geom.rerouted),
rerouteReason: geom.rerouteReason || '',
eventLabels: diplo.eventLabels || [],
econLabel: diplo.econLabel || '',
econTone: diplo.econTone || 'normal',
routeValueMult: diplo.routeValueMult || 1.0,
blockedByStrait,
statusLabel: diplo.statusLabel,
statusTone: diplo.statusTone,
speedMult: diplo.speedMult,
valueLabel: diplo.valueLabel,
tariffTier: diplo.tariffTier,
minX: geom.minX,
maxX: geom.maxX,
minY: geom.minY,
maxY: geom.maxY,
speed,
count: shipCount,
seed
});
return true;
};
const pushAirCargoRoute = (aId, bId, isPlayerRoute) => {
if (!aId || !bId || aId === bId) return false;
if (!canCommitRoute(aId, bId, 'air', isPlayerRoute)) return false;
const kA = aId < bId ? aId : bId;
const kB = aId < bId ? bId : aId;
const pairKey = `${kA}|${kB}`;
if (seenAirPairs.has(pairKey) || warPairSet.has(pairKey)) return false;
if (isAirspaceBlocked(aId, bId, isPlayerRoute)) return false;
const nA = state.nations[aId];
const nB = state.nations[bId];
if (!nA || !nB || isNationConquered(nA) || isNationConquered(nB)) return false;
seenAirPairs.add(pairKey);
let geom = null;
try {
geom = buildAirCargoGeometry(aId, bId, isPlayerRoute, warPairSet);
} catch (_) {
geom = null;
}
if (!geom) return false;
const diplo = evaluateTradeCorridorDiplomacy(aId, bId, isPlayerRoute, 'air', null, geom);
const seed = ((aId.charCodeAt(0) * 19 + bId.charCodeAt(1) * 29 + 137) % 1000) / 1000;
const baseSpd = (isPlayerRoute ? 0.000086 : 0.000072) * (260 / Math.max(90, Math.min(720, geom.totalLen)));
const speed = baseSpd * diplo.speedMult;
const maxAirVeh = isPlayerRoute ? routeBudget.maxVehPlayerAir : routeBudget.maxVehAiAir;
const planeCount = Math.max(1, Math.min(maxAirVeh, Math.round((geom.totalLen / 340 + 0.7) * diplo.densityMult)));
const opInfo = getTransportCompanyForRoute(aId, bId, 'air', isPlayerRoute);
const airCallsign = `AIR-${aId}${bId}`;
const airCallsigns = [];
for (let ci = 0; ci < planeCount; ci++) airCallsigns.push(`${airCallsign}-0${ci + 1}`);
recordCommittedRoute(aId, bId, 'air', isPlayerRoute);
tradeRoutes.push({
routeKey: `air|${kA}|${kB}`,
a: aId,
b: bId,
mode: 'air',
operatorOwnerId: opInfo.ownerId,
operatorKey: opInfo.operatorKey,
baseOperatorName: opInfo.baseCompany,
operatorName: opInfo.company,
operatorShort: opInfo.shortTag,
charterChampion: opInfo.charterChampion,
championCrashed: opInfo.championCrashed,
callsign: airCallsign,
callsigns: airCallsigns,
isPlayer: isPlayerRoute,
isMaritime: false,
portNameA: geom.portNameA || '',
portNameB: geom.portNameB || '',
hubSlotA: geom.hubSlotA || 'a0',
hubSlotB: geom.hubSlotB || 'a0',
hubNameA: geom.hubNameA || '',
hubNameB: geom.hubNameB || '',
pts: geom.pts,
path2d: geom.path2d,
cumLen: geom.cumLen,
totalLen: geom.totalLen,
straitsUsed: [],
avoidedStraits: [],
transitCountries: [],
avoidedCountries: geom.avoidedCountries || [],
hostileTransitCountry: null,
rerouted: Boolean(geom.rerouted),
rerouteReason: geom.rerouteReason || '',
eventLabels: diplo.eventLabels || [],
econLabel: diplo.econLabel || '',
econTone: diplo.econTone || 'normal',
routeValueMult: diplo.routeValueMult || 1.0,
blockedByStrait: null,
statusLabel: diplo.statusLabel,
statusTone: diplo.statusTone,
speedMult: diplo.speedMult,
valueLabel: diplo.valueLabel,
tariffTier: diplo.tariffTier,
minX: geom.minX,
maxX: geom.maxX,
minY: geom.minY,
maxY: geom.maxY,
speed,
count: planeCount,
seed
});
return true;
};
if (state.started && state.playerId) {
const pushSurplusExportRoute = (er) => {
if (!er || er.a !== state.playerId || !er.b || er.b === state.playerId) return false;
if ((er.turnsLeft || 0) <= 0) return false;
const kA = er.a < er.b ? er.a : er.b;
const kB = er.a < er.b ? er.b : er.a;
const pairKey = `${kA}|${kB}`;
if (warPairSet.has(pairKey)) return false;
const nA = state.nations[er.a];
const nB = state.nations[er.b];
if (!nA || !nB || isNationConquered(nA) || isNationConquered(nB)) return false;
if (nB.tradeEmbargo || nB.hostileToPlayer) return false;
const cargoOverride = {
icon: er.resIcon || '📦',
label: `Export ${er.resName || er.resId} (${Number(er.qty || 0).toFixed(0)} u.)`
};
let desiredMode = er.mode || 'sea';
let geom = null;
if (desiredMode === 'air') {
if (seenAirPairs.has(pairKey) || nB.airspaceClosed) return false;
try { geom = buildAirCargoGeometry(er.a, er.b, true, warPairSet); } catch (_) { geom = null; }
if (!geom) return false;
seenAirPairs.add(pairKey);
} else {
if (seenTradePairs.has(pairKey)) return false;
try { geom = buildTradeRouteGeometry(er.a, er.b, true, straitStatus, warPairSet, desiredMode); } catch (_) { geom = null; }
if (!geom) {
// Graceful fallback if land rail or sea port is blocked -> try air cargo
if (!seenAirPairs.has(pairKey) && !nB.airspaceClosed) {
try { geom = buildAirCargoGeometry(er.a, er.b, true, warPairSet); } catch (_) { geom = null; }
if (geom) {
desiredMode = 'air';
seenAirPairs.add(pairKey);
}
}
if (!geom) return false;
} else {
desiredMode = geom.mode || desiredMode;
seenTradePairs.add(pairKey);
}
}
let blockedByStrait = null;
if (Array.isArray(geom.straitsUsed)) {
for (let si = 0; si < geom.straitsUsed.length; si++) {
const stInfo = straitStatus[geom.straitsUsed[si]];
if (stInfo && stInfo.blockade) { blockedByStrait = stInfo.def ? stInfo.def.short : geom.straitsUsed[si]; break; }
}
}
const diplo = evaluateTradeCorridorDiplomacy(er.a, er.b, true, desiredMode, blockedByStrait, geom);
const seed = ((er.a.charCodeAt(0) * 23 + er.b.charCodeAt(1) * 19 + (er.resId || 'x').charCodeAt(0) * 11) % 1000) / 1000;
const baseSpd = desiredMode === 'air'
? 0.000090 * (260 / Math.max(90, Math.min(720, geom.totalLen)))
: 0.000050 * (240 / Math.max(70, Math.min(760, geom.totalLen)));
const speed = baseSpd * diplo.speedMult;
const opInfo = getTransportCompanyForRoute(er.a, er.b, desiredMode, true);
const prefix = desiredMode === 'air' ? 'EXP-AIR' : desiredMode === 'rail' ? 'EXP-RAIL' : 'EXP-SEA';
const baseCallsign = `${prefix}-${er.a}${er.b}`;
const vehCount = desiredMode === 'sea' ? 2 : 1;
const callsigns = [];
for (let ci = 0; ci < vehCount; ci++) callsigns.push(`${baseCallsign}-0${ci + 1}`);
recordCommittedRoute(er.a, er.b, desiredMode, true);
tradeRoutes.push({
routeKey: `${desiredMode}|${kA}|${kB}|exp`,
a: er.a,
b: er.b,
mode: desiredMode,
isSurplusExport: true,
exportResId: er.resId,
buyerReason: er.buyerReason || '',
routeReason: er.routeReason || '',
cargoOverride,
operatorOwnerId: opInfo.ownerId,
operatorKey: opInfo.operatorKey,
baseOperatorName: opInfo.baseCompany,
operatorName: opInfo.company,
operatorShort: opInfo.shortTag,
charterChampion: opInfo.charterChampion,
championCrashed: opInfo.championCrashed,
callsign: baseCallsign,
callsigns,
isPlayer: true,
isMaritime: desiredMode === 'sea',
portNameA: geom.portNameA || '',
portNameB: geom.portNameB || '',
hubSlotA: geom.hubSlotA || (desiredMode === 'air' ? 'a0' : 'r0'),
hubSlotB: geom.hubSlotB || (desiredMode === 'air' ? 'a0' : 'r0'),
hubNameA: geom.hubNameA || '',
hubNameB: geom.hubNameB || '',
pts: geom.pts,
path2d: geom.path2d,
cumLen: geom.cumLen,
totalLen: geom.totalLen,
straitsUsed: geom.straitsUsed || [],
avoidedStraits: geom.avoidedStraits || [],
transitCountries: geom.transitCountries || [],
avoidedCountries: geom.avoidedCountries || [],
hostileTransitCountry: geom.hostileTransitCountry || null,
rerouted: Boolean(geom.rerouted),
rerouteReason: geom.rerouteReason || '',
eventLabels: diplo.eventLabels || [],
econLabel: er.buyerReason ? `📦 ${er.buyerReason}` : (diplo.econLabel || ''),
econTone: 'good',
routeValueMult: diplo.routeValueMult || 1.0,
blockedByStrait,
statusLabel: blockedByStrait ? diplo.statusLabel : `📦 Export ${er.resName || er.resId} · ${er.turnsLeft} mois`,
statusTone: blockedByStrait ? 'bad' : 'good',
speedMult: diplo.speedMult,
valueLabel: diplo.valueLabel,
tariffTier: diplo.tariffTier,
minX: geom.minX,
maxX: geom.maxX,
minY: geom.minY,
maxY: geom.maxY,
speed,
count: vehCount,
seed
});
return true;
};
if (_expRoutesRaw.length > 0) {
for (let ei = 0; ei < _expRoutesRaw.length; ei++) {
pushSurplusExportRoute(_expRoutesRaw[ei]);
}
}
const pEconProf = typeof computeEconCorridorProfile === 'function' ? computeEconCorridorProfile(state.playerId) : null;
const allowAirByEcon = pEconProf ? !pEconProf.airContracted : true;
const hubAirOpen = pEconProf ? Boolean(pEconProf.airHubBoost) : false;
const playerGroundCands = [];
const playerAirCands = [];
const defPlayer = COUNTRIES_MAP[state.playerId];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const id = COUNTRIES_DEF[i].id;
if (id === state.playerId) continue;
const nd = state.nations[id];
if (!nd || isNationConquered(nd)) continue;
if (nd.tradeWithPlayer && !nd.tradeEmbargo) {
const gMode = predictGroundMode(state.playerId, id);
playerGroundCands.push({ a: state.playerId, b: id, mode: gMode, score: scoreCandidatePair(state.playerId, id, gMode, true) });
const defOther = COUNTRIES_MAP[id];
const airQualifies = nd.openSkies || nd.allyWithPlayer || (hubAirOpen && (nd.relWithPlayer ?? 50) >= 52) || (allowAirByEcon && ((nd.relWithPlayer ?? 50) >= 75 || (defOther && defOther.isLandlocked) || (defPlayer && defPlayer.isLandlocked)));
if (!nd.airspaceClosed && airQualifies) {
playerAirCands.push({ a: state.playerId, b: id, score: scoreCandidatePair(state.playerId, id, 'air', true) });
}
} else if (nd.openSkies && !nd.airspaceClosed && !nd.tradeEmbargo) {
playerAirCands.push({ a: state.playerId, b: id, score: scoreCandidatePair(state.playerId, id, 'air', true) });
}
}
playerGroundCands.sort((x, y) => y.score - x.score);
for (let i = 0; i < playerGroundCands.length && modeCounts.total < routeBudget.maxTotal; i++) {
const c = playerGroundCands[i];
if (playerModeCounts.sea >= routeBudget.maxPlayerSea && playerModeCounts.rail >= routeBudget.maxPlayerRail) break;
pushTradeRoute(c.a, c.b, true);
}
playerAirCands.sort((x, y) => y.score - x.score);
for (let i = 0; i < playerAirCands.length && playerModeCounts.air < routeBudget.maxPlayerAir && modeCounts.total < routeBudget.maxTotal; i++) {
pushAirCargoRoute(playerAirCands[i].a, playerAirCands[i].b, true);
}
const aiGroundCands = [];
const seenAiCand = new Set();
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const id = COUNTRIES_DEF[i].id;
if (id === state.playerId) continue;
const nd = state.nations[id];
if (!nd || isNationConquered(nd) || !Array.isArray(nd.aiTradePacts) || nd.aiTradePacts.length === 0) continue;
if ((nd.economy ?? 50) < 36 || (nd.stability ?? 50) < 30) continue;
for (let j = 0; j < nd.aiTradePacts.length; j++) {
const pid = nd.aiTradePacts[j];
if (!pid || pid === state.playerId || pid === id) continue;
const kA = id < pid ? id : pid;
const kB = id < pid ? pid : id;
const pk = `${kA}|${kB}`;
if (seenAiCand.has(pk) || warPairSet.has(pk)) continue;
seenAiCand.add(pk);
const pn = state.nations[pid];
if (!pn || isNationConquered(pn) || (pn.economy ?? 50) < 36 || (pn.stability ?? 50) < 30) continue;
const gMode = predictGroundMode(kA, kB);
aiGroundCands.push({ a: kA, b: kB, mode: gMode, score: scoreCandidatePair(kA, kB, gMode, false) });
}
}
aiGroundCands.sort((x, y) => y.score - x.score);
for (let i = 0; i < aiGroundCands.length && modeCounts.total < routeBudget.maxTotal; i++) {
if (aiModeCounts.sea >= routeBudget.maxAiSea && aiModeCounts.rail >= routeBudget.maxAiRail) break;
const c = aiGroundCands[i];
const cA = COUNTRIES_MAP[c.a]?.continent || 'XX';
const cB = COUNTRIES_MAP[c.b]?.continent || 'XX';
const cpKey = cA < cB ? `${cA}|${cB}|${c.mode}` : `${cB}|${cA}|${c.mode}`;
if ((continentPairDeg[cpKey] || 0) >= 3) continue;
pushTradeRoute(c.a, c.b, false);
}
if (state.scenario !== 'fragmented' && aiModeCounts.air < routeBudget.maxAiAir && modeCounts.total < routeBudget.maxTotal) {
const globalAirHubs = [
['US', 'UK'], ['US', 'JP'], ['US', 'BR'], ['DE', 'CN'], ['CN', 'JP'],
['SG', 'AU'], ['AE', 'UK'], ['FR', 'AE'], ['IN', 'AE'], ['ZA', 'UK']
];
const aiAirCands = [];
for (let ai = 0; ai < globalAirHubs.length; ai++) {
const [aId, bId] = globalAirHubs[ai];
if (aId === state.playerId || bId === state.playerId) continue;
const nA = state.nations[aId];
const nB = state.nations[bId];
if (!nA || !nB || isNationConquered(nA) || isNationConquered(nB)) continue;
if ((nA.economy ?? 50) < 46 || (nB.economy ?? 50) < 46) continue;
aiAirCands.push({ a: aId, b: bId, score: scoreCandidatePair(aId, bId, 'air', false) });
}
aiAirCands.sort((x, y) => y.score - x.score);
for (let ai = 0; ai < aiAirCands.length && aiModeCounts.air < routeBudget.maxAiAir && modeCounts.total < routeBudget.maxTotal; ai++) {
pushAirCargoRoute(aiAirCands[ai].a, aiAirCands[ai].b, false);
}
}
}
cachedFrameTradeRoutes = tradeRoutes;
const bundles = {
aiSea: HAS_PATH2D ? new Path2D() : null,
playerSea: HAS_PATH2D ? new Path2D() : null,
blockedSea: HAS_PATH2D ? new Path2D() : null,
reroutedSea: HAS_PATH2D ? new Path2D() : null,
aiLand: HAS_PATH2D ? new Path2D() : null,
playerLand: HAS_PATH2D ? new Path2D() : null,
reroutedLand: HAS_PATH2D ? new Path2D() : null,
aiAir: HAS_PATH2D ? new Path2D() : null,
playerAir: HAS_PATH2D ? new Path2D() : null,
reroutedAir: HAS_PATH2D ? new Path2D() : null,
hasAiSea: false, hasPlayerSea: false, hasBlockedSea: false, hasReroutedSea: false,
hasAiLand: false, hasPlayerLand: false, hasReroutedLand: false,
hasAiAir: false, hasPlayerAir: false, hasReroutedAir: false,
hasWrapLeft: false, hasWrapRight: false
};
if (HAS_PATH2D && tradeRoutes.length > 0) {
const addToPath = (targetPath, pts) => {
if (!targetPath || !pts || pts.length < 2) return;
targetPath.moveTo(pts[0][0], pts[0][1]);
for (let pi = 1; pi < pts.length; pi++) targetPath.lineTo(pts[pi][0], pts[pi][1]);
};
for (let ri = 0; ri < tradeRoutes.length; ri++) {
const tr = tradeRoutes[ri];
if (tr.minX < 0) bundles.hasWrapLeft = true;
if (tr.maxX > LOGICAL_W) bundles.hasWrapRight = true;
if (tr.mode === 'sea') {
if (tr.blockedByStrait) { addToPath(bundles.blockedSea, tr.pts); bundles.hasBlockedSea = true; }
else if (tr.rerouted || tr.econTone === 'bad') { addToPath(bundles.reroutedSea, tr.pts); bundles.hasReroutedSea = true; }
else if (tr.isPlayer) { addToPath(bundles.playerSea, tr.pts); bundles.hasPlayerSea = true; }
else { addToPath(bundles.aiSea, tr.pts); bundles.hasAiSea = true; }
} else if (tr.mode === 'air') {
if (tr.rerouted || tr.econTone === 'bad') { addToPath(bundles.reroutedAir, tr.pts); bundles.hasReroutedAir = true; }
else if (tr.isPlayer) { addToPath(bundles.playerAir, tr.pts); bundles.hasPlayerAir = true; }
else { addToPath(bundles.aiAir, tr.pts); bundles.hasAiAir = true; }
} else {
if (tr.rerouted || tr.hostileTransitCountry || tr.econTone === 'bad') { addToPath(bundles.reroutedLand, tr.pts); bundles.hasReroutedLand = true; }
else if (tr.isPlayer) { addToPath(bundles.playerLand, tr.pts); bundles.hasPlayerLand = true; }
else { addToPath(bundles.aiLand, tr.pts); bundles.hasAiLand = true; }
}
}
}
cachedTradeBundles = bundles;
const hubMap = new Map();
const hubsList = [];
const formatPortTitle = (rawPort) => {
return /^Port\b/i.test(rawPort)
? rawPort
: /^Le\s+/i.test(rawPort)
? `Port du ${rawPort.slice(3)}`
: /^La\s+/i.test(rawPort)
? `Port de la ${rawPort.slice(3)}`
: /^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/i.test(rawPort)
? `Port d'${rawPort}`
: `Port de ${rawPort}`;
};
const ensureNamedHub = (kind, nationId, wx, wy, slotKey, rawShort, explicitFullName, isPlayerHub) => {
const key = `${kind}|${nationId}|${slotKey || 'h0'}`;
let hub = hubMap.get(key);
if (!hub) {
const def = COUNTRIES_MAP[nationId];
const capLabel = (def && def.capital) ? def.capital : getNationDisplayName(nationId);
const shortLbl = rawShort || capLabel;
const hubName = explicitFullName || (kind === 'sea'
? formatPortTitle(shortLbl)
: kind === 'air'
? `Aéroport ${shortLbl}`
: `Terminal Fret ${shortLbl}`);
hub = {
id: key,
kind,
nationId,
x: wrapLogicalX(wx),
y: wy,
name: hubName,
shortName: shortLbl,
isPlayer: Boolean(isPlayerHub || nationId === state.playerId),
routeCount: 0,
vesselCount: 0,
blocked: false,
partners: [],
operators: [],
tier: 1,
_dockPulse: 0
};
hubMap.set(key, hub);
hubsList.push(hub);
}
if (isPlayerHub || nationId === state.playerId) hub.isPlayer = true;
return hub;
};
const registerRouteHub = (route, isEndB) => {
const pts = route.pts;
if (!pts || pts.length < 2) return null;
const pt = isEndB ? pts[pts.length - 1] : pts[0];
const nationId = isEndB ? route.b : route.a;
const partnerId = isEndB ? route.a : route.b;
const kind = route.mode === 'sea' ? 'sea' : route.mode === 'air' ? 'air' : 'rail';
const slotKey = (isEndB ? route.hubSlotB : route.hubSlotA) || (kind === 'sea' ? 'p0' : kind === 'air' ? 'a0' : 'r0');
const rawShort = isEndB ? route.portNameB : route.portNameA;
const fullName = isEndB ? route.hubNameB : route.hubNameA;
const hub = ensureNamedHub(kind, nationId, pt[0], pt[1], slotKey, rawShort, fullName, route.isPlayer);
hub.routeCount += 1;
hub.vesselCount += Math.max(1, route.count || 1);
if (route.blockedByStrait) hub.blocked = true;
if (hub.partners.length < 6 && !hub.partners.includes(partnerId)) hub.partners.push(partnerId);
if (route.operatorShort && hub.operators.length < 3 && !hub.operators.includes(route.operatorShort)) {
hub.operators.push(route.operatorShort);
}
return hub;
};
for (let ri = 0; ri < tradeRoutes.length; ri++) {
const tr = tradeRoutes[ri];
tr._hubA = registerRouteHub(tr, false);
tr._hubB = registerRouteHub(tr, true);
}
// Auto-generate core sovereign logistics infrastructure for the player's nation (and annexed hubs) when appropriate
if (state.started && state.playerId && COUNTRIES_MAP[state.playerId]) {
const pDef = COUNTRIES_MAP[state.playerId];
const pPorts = getNationPortsXY(state.playerId);
if (!pDef.isLandlocked && pPorts.length > 0 && !hubMap.has(`sea|${state.playerId}|${pPorts[0].slotKey}`)) {
const h0 = ensureNamedHub('sea', state.playerId, pPorts[0].x, pPorts[0].y, pPorts[0].slotKey, pPorts[0].portName, '', true);
h0.routeCount = Math.max(1, h0.routeCount);
}
const pAnchors = getNationHubAnchors(state.playerId);
if (pAnchors) {
if (Array.isArray(pDef.landNeighbors) && pDef.landNeighbors.length > 0 && !hubMap.has(`rail|${state.playerId}|${pAnchors.rail.slotKey}`)) {
const hr = ensureNamedHub('rail', state.playerId, pAnchors.rail.x, pAnchors.rail.y, pAnchors.rail.slotKey, pAnchors.rail.shortName, pAnchors.rail.name, true);
hr.routeCount = Math.max(1, hr.routeCount);
}
if (!hubMap.has(`air|${state.playerId}|${pAnchors.air.slotKey}`)) {
const ha = ensureNamedHub('air', state.playerId, pAnchors.air.x, pAnchors.air.y, pAnchors.air.slotKey, pAnchors.air.shortName, pAnchors.air.name, true);
ha.routeCount = Math.max(1, ha.routeCount);
}
}
}
for (let hi = 0; hi < hubsList.length; hi++) {
const h = hubsList[hi];
h.tier = h.routeCount >= 4 ? 3 : h.routeCount >= 2 ? 2 : 1;
}
cachedTradeHubs = hubsList;
}
let crisisActors = null;
let crisisActorsList = null;
if (state.worldCrises && state.worldCrises.length > 0) {
for (let ci = 0; ci < state.worldCrises.length; ci++) {
const wc = state.worldCrises[ci];
if (!wc.responded && wc.actors) {
if (!crisisActors) {
crisisActors = new Set();
crisisActorsList = [];
}
for (let a = 0; a < wc.actors.length; a++) {
const aid = wc.actors[a];
if (!crisisActors.has(aid)) {
crisisActors.add(aid);
crisisActorsList.push(aid);
}
}
}
}
}
cachedFrameCrisisActors = crisisActors;
cachedFrameCrisisActorsList = crisisActorsList;
if (needPower) {
const scores = Object.create(null);
let minS = Infinity, maxS = -Infinity;
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const id = COUNTRIES_DEF[i].id;
const sc = getPowerScore(id);
scores[id] = sc;
if (sc > 0 && sc < minS) minS = sc;
if (sc > maxS) maxS = sc;
}
cachedFramePower = { scores, min: minS === Infinity ? 40 : minS, max: maxS === -Infinity ? 1000 : maxS };
cachedFramePowerMode = true;
} else {
cachedFramePower = null;
cachedFramePowerMode = false;
}
cachedFrameStateVer = mapStateVersion;
}
const GFX_STORAGE_KEY = 'hegemonie_2026_graphics_v3';
const GFX_PRESETS = {
max:      { maxDpr: 2.0,  targetFps: 120, maxBackingPx: 4608, adaptiveFluidity: true, glassBlur: false, animations: true,  coastalHalo: true,  gridLabels: true,  terrainRelief: true,  atmosphereFx: true,  capitalGlow: true,  fpsHud: false, reducedMotion: false },
ultra:    { maxDpr: 2.0,  targetFps: 60,  maxBackingPx: 4096, adaptiveFluidity: true, glassBlur: false, animations: true,  coastalHalo: true,  gridLabels: true,  terrainRelief: true,  atmosphereFx: false, capitalGlow: true,  fpsHud: false, reducedMotion: false },
balanced: { maxDpr: 1.75, targetFps: 60,  maxBackingPx: 4096, adaptiveFluidity: true, glassBlur: false, animations: true,  coastalHalo: true,  gridLabels: true,  terrainRelief: true,  atmosphereFx: false, capitalGlow: true,  fpsHud: false, reducedMotion: false },
eco:      { maxDpr: 1.25, targetFps: 30,  maxBackingPx: 2560, adaptiveFluidity: true, glassBlur: false, animations: true,  coastalHalo: false, gridLabels: false, terrainRelief: false, atmosphereFx: false, capitalGlow: false, fpsHud: false, reducedMotion: false }
};
const GFX_TIER_ORDER = ['eco', 'balanced', 'ultra', 'max'];
const GFX_TIER_LABELS = { max: 'MAX 120 FPS', ultra: 'Ultra HD', balanced: 'Équilibré', eco: 'Économie', custom: 'Personnalisé' };
const FPS_PROFILE_STORAGE_KEY = 'hegemonie_2026_fps_profile_v1';
const gfxSettings = {
preset: 'balanced',
autoMode: true,
detectedPreset: 'balanced',
deviceSummary: '',
maxDpr: 1.75,
targetFps: 60,
maxBackingPx: 4096,
adaptiveFluidity: true,
glassBlur: false,
animations: true,
coastalHalo: true,
gridLabels: true,
terrainRelief: true,
atmosphereFx: false,
capitalGlow: true,
fpsHud: false,
reducedMotion: false,
physicalFx: true
};
const AUTO_GFX_MIN_INTERVAL_MS = 20000;
const AUTO_GFX_DOWN_INTERVAL_MS = 4500;
const AUTO_GFX_STABLE_HOLD_MS = 12000;
const AUTO_GFX_REANALYZE_STRESS_MS = 3200;
let _adaptiveDprScale = 1.0;
let _adaptiveLodLevel = 0; // 0 = full, 1 = light trim, 2 = ultra-fluid
let _adaptiveLastAdjTs = 0;
let _adaptiveFirstSampleTs = 0;
let _autoQualityPhase = 'analyzing'; // 'analyzing' | 'cooldown' | 'stable'
let _autoStableSinceTs = 0;
let _autoStressSinceTs = 0;
let _autoTierCeilingIdx = 3; // prevents ping-ponging back into a tier that already proved unstable
let _adaptiveStressStreak = 0;
let _adaptiveHeadroomStreak = 0;
let _detectedRefreshHz = 60;
let _refreshProbeDeltas = [];
let _refreshProbeLastTs = 0;
let _refreshProbeDone = false;
const _FPS_HIST_LEN = 60;
const _fpsHistory = new Float32Array(_FPS_HIST_LEN);
let _fpsHistCount = 0;
let _fpsHistCursor = 0;
let _fpsAvg10s = 60;
let _fpsLow1Pct = 55;
let _fpsJitter = 0;
let _fpsStabilityPct = 100;
let _fpsAutoLog = [];
let _fpsCalibState = { active: false, startTs: 0, endTs: 0, samples: [], msSamples: [] };
let _fpsProfileLastSaveTs = 0;
let _transitFillEl = null;
let _transitPctEl = null;
let _transitEtaEl = null;
let _transitLastDomTs = 0;
const _tileViewBounds = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
const _DASH_EMPTY = [];
const _DASH_2 = [0, 0];
function detectOptimalGraphicsForDevice() {
const ua = navigator.userAgent || '';
const isCoarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const minSide = Math.min(window.screen?.width || window.innerWidth || 1024, window.screen?.height || window.innerHeight || 768);
const isPhone = /Android.*Mobile|iPhone|iPod|Windows Phone|BlackBerry|Opera Mini/i.test(ua) || (isCoarse && minSide <= 540);
const isTablet = !isPhone && (/iPad|Android|Tablet/i.test(ua) || (isCoarse && minSide > 540));
const cores = Number(navigator.hardwareConcurrency) || (isPhone ? 4 : 6);
const memGb = Number(navigator.deviceMemory) || 0;
const prefersReduced = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const netProfile = typeof getNetworkProfile === 'function' ? getNetworkProfile() : { saveData: Boolean(navigator.connection && navigator.connection.saveData), effectiveType: '' };
const saveData = netProfile.saveData;
const netEff = netProfile.effectiveType;
let gpuTier = 'mid';
let gpuShort = '';
try {
const probeCv = document.createElement('canvas');
const gl = probeCv.getContext('webgl', { failIfMajorPerformanceCaveat: false }) || probeCv.getContext('experimental-webgl');
if (!gl) {
gpuTier = 'low';
} else {
const dbg = gl.getExtension('WEBGL_debug_renderer_info');
if (dbg) {
const gpuName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
const mClean = gpuName.match(/(RTX\s*\d{4}[^,)]*|RX\s*\d{4}[^,)]*|Apple\s*M\d[^,)]*|GTX\s*\d{4}[^,)]*|Adreno\s*\(TM\)\s*\d+|Apple GPU|Immortalis[^,)]*|Radeon\s*Pro[^,)]*)/i);
if (mClean) gpuShort = mClean[1].trim();
if (/SwiftShader|llvmpipe|Software|Microsoft Basic|Mali-4|Mali-T|Adreno \(TM\) [345]|PowerVR SGX/i.test(gpuName)) {
gpuTier = 'low';
} else if (/RTX\s*[345]\d{3}|RX\s*[789]\d{3}|Apple M[2-9]|Radeon Pro|Adreno \(TM\) 8/i.test(gpuName)) {
gpuTier = 'extreme';
} else if (/Apple M1|Apple GPU|RTX|GTX 1[06-9]|GTX 2|RX [56]|Adreno \(TM\) 7|Immortalis|Xclipse/i.test(gpuName)) {
gpuTier = 'high';
} else if (/Intel|UHD|HD Graphics|Iris|Vega|ANGLE.*Direct3D11.*Intel/i.test(gpuName)) {
gpuTier = 'mid';
}
}
const lose = gl.getExtension('WEBGL_lose_context');
if (lose) lose.loseContext();
}
} catch (_) {}
let score = 0;
score += isPhone ? -1 : isTablet ? 0 : 1;
if (cores >= 12) score += 3;
else if (cores >= 8) score += 2;
else if (cores >= 6) score += 1;
else if (cores <= 4) score -= 1;
if (memGb > 0) {
if (memGb >= 8) score += 2;
else if (memGb >= 4) score += 1;
else if (memGb <= 2) score -= 3;
else score -= 1;
}
if (gpuTier === 'extreme') score += 4;
else if (gpuTier === 'high') score += 2;
else if (gpuTier === 'low') score -= 3;
if (prefersReduced || saveData) score -= 5;
else if (netEff === 'slow-2g' || netEff === '2g') score -= 3;
else if (netEff === '3g') score -= 1;
let preset = 'balanced';
if (prefersReduced || saveData || score <= -1) preset = 'eco';
else if (!isPhone && (gpuTier === 'extreme' || (gpuTier === 'high' && score >= 6))) preset = 'ultra';
else if (score >= 6 && isPhone && gpuTier === 'high') preset = 'ultra';
else preset = 'balanced';
const devLabel = isPhone ? 'Mobile' : isTablet ? 'Tablette' : 'PC';
const parts = [devLabel];
if (gpuShort) parts.push(gpuShort);
if (cores) parts.push(`${cores} cœurs`);
if (memGb > 0) parts.push(`${memGb} Go RAM`);
if (prefersReduced) parts.push('Mouvements réduits');
else if (saveData) parts.push('Éco données');
const base = GFX_PRESETS[preset];
const isPhoneLight = isPhone && preset !== 'ultra' && preset !== 'max';
return {
preset,
summary: parts.join(' · '),
maxDpr: isPhone ? (preset === 'ultra' ? 1.35 : preset === 'eco' ? 1.0 : 1.15) : base.maxDpr,
targetFps: base.targetFps,
maxBackingPx: isPhone ? (preset === 'ultra' || preset === 'max' ? 2304 : 1920) : base.maxBackingPx,
glassBlur: false,
animations: base.animations,
coastalHalo: isPhoneLight ? false : base.coastalHalo,
gridLabels: base.gridLabels,
terrainRelief: isPhoneLight ? false : base.terrainRelief,
atmosphereFx: false,
capitalGlow: isPhoneLight ? false : base.capitalGlow,
fpsHud: base.fpsHud,
reducedMotion: prefersReduced ? true : base.reducedMotion
};
}
let lastFrameRenderTs = 0;
function getEffectiveMaxCanvasPx(isMobViewport) {
if (isMobViewport) return (gfxSettings.preset === 'ultra' || gfxSettings.preset === 'max') ? 3072 : 2560;
return Math.max(2560, Math.min(4608, gfxSettings.maxBackingPx || (gfxSettings.preset === 'max' ? 4608 : 4096)));
}
let _enginePauseWhenHidden = true;
let _engineResolutionScaleOverride = null;
let _engineFpsCapOverride = null;
let _engineCameraSmoothing = true;
let _engineZoomSensitivity = 1.0;
let _engineTooltipDelayMs = 150;
function applyExternalEngineSettings(es) {
if (!es || typeof es !== 'object') return;
try {
let needResize = false;
let needGeoRebuild = false;
if (es.display) {
if (typeof es.display.pauseWhenHidden === 'boolean') {
_enginePauseWhenHidden = es.display.pauseWhenHidden;
}
if (typeof es.display.resolutionScale === 'number' && Number.isFinite(es.display.resolutionScale)) {
const clampedDpr = Math.max(0.75, Math.min(2.0, es.display.resolutionScale));
if (_engineResolutionScaleOverride !== clampedDpr || gfxSettings.maxDpr !== clampedDpr) {
_engineResolutionScaleOverride = clampedDpr;
gfxSettings.maxDpr = clampedDpr;
needResize = true;
}
}
if (typeof es.display.fpsCap === 'number' && Number.isFinite(es.display.fpsCap)) {
_engineFpsCapOverride = es.display.fpsCap;
gfxSettings.targetFps = es.display.fpsCap === 0 ? 120 : Math.max(30, Math.min(120, es.display.fpsCap));
}
if (typeof es.display.highContrast === 'boolean' && typeof a11ySettings !== 'undefined') {
if (a11ySettings.highContrast !== es.display.highContrast) {
a11ySettings.highContrast = es.display.highContrast;
needGeoRebuild = true;
}
}
if (typeof es.display.colorblindMode === 'string' && typeof a11ySettings !== 'undefined') {
const mappedCb = es.display.colorblindMode === 'none' ? 'standard' : es.display.colorblindMode;
if (a11ySettings.colorblind !== mappedCb) {
a11ySettings.colorblind = mappedCb;
needGeoRebuild = true;
}
}
}
if (es.graphics) {
const presetMap = { low: 'eco', medium: 'balanced', high: 'ultra', ultra: 'max', custom: 'custom' };
const mappedPreset = presetMap[es.graphics.preset] || 'balanced';
if (gfxSettings.preset !== mappedPreset) {
gfxSettings.preset = mappedPreset;
needGeoRebuild = true;
}
const reliefOn = es.graphics.shadows !== 'off';
if (gfxSettings.terrainRelief !== reliefOn) {
gfxSettings.terrainRelief = reliefOn;
needGeoRebuild = true;
}
const haloOn = es.graphics.shadows !== 'off';
if (gfxSettings.coastalHalo !== haloOn) {
gfxSettings.coastalHalo = haloOn;
needGeoRebuild = true;
}
const animsOn = es.graphics.mapAnimations !== 'off';
gfxSettings.animations = animsOn;
gfxSettings.reducedMotion = Boolean(es.graphics.reducedMotion);
gfxSettings.glassBlur = Boolean(es.graphics.uiBlurEffects);
gfxSettings.atmosphereFx = es.graphics.shadows === 'dynamic' && es.graphics.particles === 'high';
}
if (es.system) {
if (typeof es.system.cameraSmoothing === 'boolean') _engineCameraSmoothing = es.system.cameraSmoothing;
if (typeof es.system.zoomSensitivity === 'number' && Number.isFinite(es.system.zoomSensitivity)) {
_engineZoomSensitivity = Math.max(0.5, Math.min(2.0, es.system.zoomSensitivity));
}
if (typeof es.system.tooltipDelayMs === 'number' && Number.isFinite(es.system.tooltipDelayMs)) {
_engineTooltipDelayMs = Math.max(0, Math.min(800, es.system.tooltipDelayMs));
}
}
if (es.display && (es.display.unitSystem || es.display.temperatureUnit)) {
const prevUnit = applyExternalEngineSettings._lastUnit;
const prevTemp = applyExternalEngineSettings._lastTemp;
const nextUnit = es.display.unitSystem || 'metric';
const nextTemp = es.display.temperatureUnit || 'celsius';
applyExternalEngineSettings._lastUnit = nextUnit;
applyExternalEngineSettings._lastTemp = nextTemp;
if ((prevUnit && prevUnit !== nextUnit) || (prevTemp && prevTemp !== nextTemp)) {
if (typeof state !== 'undefined' && state && state.started) {
if (state.currentCard && state.currentCard.card && typeof renderCardUI === 'function') {
renderCardUI(state.currentCard.card, Boolean(state.currentCard.isUrgent));
}
if (typeof renderInspector === 'function' && (state.inspectedId || state.inspectedVehicle || state.inspectedContinent)) {
renderInspector();
}
if (typeof renderSingleNationTab === 'function' && document.getElementById('modal-nation')?.classList.contains('open')) {
renderSingleNationTab(typeof _activeNationTab === 'string' ? _activeNationTab : 'ranking');
}
}
}
}
if (needResize && typeof syncMapCanvasMetrics === 'function') syncMapCanvasMetrics();
if (needGeoRebuild && typeof markMapDirty === 'function') markMapDirty();
if (typeof wakeMapLoop === 'function') wakeMapLoop();
} catch (_) {}
}
if (typeof window !== 'undefined') {
window.addEventListener('hegemonie:engine-settings-changed', evt => {
if (evt && evt.detail) applyExternalEngineSettings(evt.detail);
});
window.addEventListener('hegemonie:pan-delta', evt => {
const detail = evt && evt.detail;
if (!detail || typeof state === 'undefined' || !state.mapPan) return;
const dx = Number(detail.dx) || 0;
const dy = Number(detail.dy) || 0;
if (!dx && !dy) return;
state.mapPan.x += dx;
state.mapPan.y += dy;
clampMapPan(cachedMapW || 900, cachedMapH || 480);
lastMotionTs = performance.now();
if (typeof wakeMapLoop === 'function') wakeMapLoop();
});
if (window.__HEGEMONIE_ENGINE_SETTINGS__) {
setTimeout(() => applyExternalEngineSettings(window.__HEGEMONIE_ENGINE_SETTINGS__), 0);
}
}
function syncMapCanvasMetrics() {
const parent = mapCanvas.parentElement;
if (!parent) return;
const cw = parent.clientWidth || cachedMapW;
const ch = parent.clientHeight || cachedMapH;
const isMobViewport = cw <= 850 || window.innerWidth <= 850;
const maxBackingPx = getEffectiveMaxCanvasPx(isMobViewport);
const defaultCap = isMobViewport
? (gfxSettings.preset === 'max' ? 2.0 : gfxSettings.preset === 'ultra' ? 1.75 : 1.5)
: (gfxSettings.preset === 'max' ? 2.0 : gfxSettings.preset === 'ultra' ? 2.0 : 1.75);
const maxDpr = _engineResolutionScaleOverride !== null
? _engineResolutionScaleOverride
: Math.min(defaultCap, gfxSettings.maxDpr || 1.75);
const nativeDpr = window.devicePixelRatio || 1;
const sharpFloorDpr = (!isMobViewport && nativeDpr < 1.25 && maxDpr >= 1.5) ? 1.25 : nativeDpr;
let dpr = Math.min(Math.max(nativeDpr, sharpFloorDpr), maxDpr);
if (gfxSettings.adaptiveFluidity && _adaptiveDprScale < 0.99) {
const minAdaptive = isMobViewport ? 0.9 : 1.0;
dpr = Math.max(minAdaptive, Math.round(dpr * _adaptiveDprScale * 20) / 20);
}
let padX = isMobViewport ? Math.min(128, Math.max(64, Math.round(cw * 0.20))) : Math.min(200, Math.round(cw * 0.16));
let padY = isMobViewport ? Math.min(96, Math.max(52, Math.round(ch * 0.16))) : Math.min(140, Math.round(ch * 0.16));
if ((cw + padX * 2) * dpr > maxBackingPx) {
padX = Math.max(0, Math.floor((maxBackingPx / dpr - cw) * 0.5));
if (cw * dpr > maxBackingPx) dpr = Math.max(0.75, maxBackingPx / Math.max(1, cw));
}
if ((ch + padY * 2) * dpr > maxBackingPx) {
padY = Math.max(0, Math.floor((maxBackingPx / dpr - ch) * 0.5));
if (ch * dpr > maxBackingPx) dpr = Math.max(0.75, maxBackingPx / Math.max(1, ch));
}
cachedMapW = cw;
cachedMapH = ch;
cachedMapDpr = dpr;
cachedMapPadX = padX;
cachedMapPadY = padY;
const targetW = Math.min(maxBackingPx, Math.max(1, Math.floor(cw * dpr)));
const targetH = Math.min(maxBackingPx, Math.max(1, Math.floor(ch * dpr)));
if (typeof window !== 'undefined' && window.__HEGEMONIE_PERF_MONITOR__ && typeof window.__HEGEMONIE_PERF_MONITOR__.setResolution === 'function') {
window.__HEGEMONIE_PERF_MONITOR__.setResolution(targetW, targetH, dpr);
}
const baseTargetW = Math.min(maxBackingPx, Math.max(1, Math.floor((cw + padX * 2) * dpr)));
const baseTargetH = Math.min(maxBackingPx, Math.max(1, Math.floor((ch + padY * 2) * dpr)));
if (mapCanvas.width !== targetW || mapCanvas.height !== targetH ||
baseMapCanvas.width !== baseTargetW || baseMapCanvas.height !== baseTargetH) {
mapCanvas.width = targetW;
mapCanvas.height = targetH;
baseMapCanvas.width = baseTargetW;
baseMapCanvas.height = baseTargetH;
cachedSeaGrad = null;
cachedSeaGradKey = '';
lastBaseMapKey = '';
baseSnap.valid = false;
if (worldBaseSnap) {
worldBaseSnap.valid = false;
worldBaseSnap.stale = true;
}
}
refreshCachedCanvasRect();
if (typeof clampMapPan === 'function' && typeof state !== 'undefined' && state && state.mapPan) {
clampMapPan(cw, ch);
}
}
syncMapCanvasMetrics();
if (typeof ResizeObserver !== 'undefined' && mapCanvas.parentElement) {
let _roRafId = 0;
new ResizeObserver(() => {
if (_roRafId) return;
_roRafId = requestAnimationFrame(() => {
_roRafId = 0;
syncMapCanvasMetrics();
});
}).observe(mapCanvas.parentElement);
}
window.addEventListener('resize', syncMapCanvasMetrics, { passive: true });
window.addEventListener('scroll', refreshCachedCanvasRect, { passive: true });
window.addEventListener('orientationchange', () => setTimeout(syncMapCanvasMetrics, 120), { passive: true });
function getMaxMapZoom() {
return 20;
}
function getMinMapZoom() {
return 1.0;
}
const _zoomBadgeEl = document.getElementById('map-zoom-level');
let _lastZoomBadgeText = '';
function updateZoomLevelBadge() {
if (!_zoomBadgeEl) return;
const txt = `${state.mapZoom.toFixed(1)}×`;
if (txt !== _lastZoomBadgeText) {
_lastZoomBadgeText = txt;
_zoomBadgeEl.textContent = txt;
}
}
const camAnim = {
active: false,
mode: 'zoom', // 'zoom' | 'fly'
targetZoom: 1,
targetPanX: 0,
targetPanY: 0,
anchorX: 450,
anchorY: 240,
anchorLx: 800,
anchorLy: 400
};
function cancelCameraAnim() {
camAnim.active = false;
}
function getBaseMapScale(w, h) {
const sw = Math.max(1, w || 900);
const sh = Math.max(1, h || 480);
const aspect = sw / sh;
if (aspect >= 1.55) return Math.max(0.05, Math.min(sh / LOGICAL_H, (sw / LOGICAL_W) * 1.10));
return Math.max(0.05, Math.min(sw / LOGICAL_W, sh / LOGICAL_H));
}
function normalizePanX(panX, mapW) {
if (!(mapW > 0)) return panX || 0;
let x = ((((panX || 0) + mapW * 0.5) % mapW) + mapW) % mapW - mapW * 0.5;
if (Object.is(x, -0)) x = 0;
return x;
}
function stepCameraMotion(dt, cw, ch) {
let moved = false;
const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.0167));
if (camAnim.active) {
const isZoomOutAnim = camAnim.mode === 'zoom' && camAnim.targetZoom < state.mapZoom;
const baseSmoothRate = camAnim.mode === 'zoom' ? (touchMode === 'pinch' ? 24.0 : (isZoomOutAnim ? 18.5 : 15.5)) : 9.8;
const smoothRate = _engineCameraSmoothing ? baseSmoothRate : baseSmoothRate * 3.2;
const alpha = _engineCameraSmoothing ? (1 - Math.exp(-safeDt * smoothRate)) : 1.0;
const curLog = Math.log(Math.max(1, state.mapZoom));
const tgtLog = Math.log(Math.max(1, camAnim.targetZoom));
const diffLog = tgtLog - curLog;
if (camAnim.mode === 'zoom') {
if (Math.abs(diffLog) < 0.0014 || !_engineCameraSmoothing) {
state.mapZoom = camAnim.targetZoom;
camAnim.active = false;
} else {
state.mapZoom = Math.exp(curLog + diffLog * alpha);
}
const tAfter = getMapTransform(cw, ch);
const mapWAfter = LOGICAL_W * tAfter.totalScale;
let dxZoom = camAnim.anchorX - (tAfter.offsetX + camAnim.anchorLx * tAfter.totalScale);
if (mapWAfter > 0) {
dxZoom = ((((dxZoom + mapWAfter * 0.5) % mapWAfter) + mapWAfter) % mapWAfter) - mapWAfter * 0.5;
}
state.mapPan.x += dxZoom;
state.mapPan.y += camAnim.anchorY - (tAfter.offsetY + camAnim.anchorLy * tAfter.totalScale);
clampMapPan(cw, ch);
updateZoomLevelBadge();
moved = true;
} else {
const baseScale = getBaseMapScale(cw, ch);
const nextZoom = (Math.abs(diffLog) < 0.0015 || !_engineCameraSmoothing) ? camAnim.targetZoom : Math.exp(curLog + diffLog * alpha);
const curScale = baseScale * Math.max(1, state.mapZoom);
const nextScale = baseScale * Math.max(1, nextZoom);
const curCenterLx = wrapLogicalX((cw * 0.5 - ((cw - LOGICAL_W * curScale) * 0.5 + state.mapPan.x)) / curScale);
const curCenterLy = (ch * 0.5 - ((ch - LOGICAL_H * curScale) * 0.5 + state.mapPan.y)) / curScale;
const tgtScale = baseScale * Math.max(1, camAnim.targetZoom);
const tgtCenterLx = wrapLogicalX((cw * 0.5 - ((cw - LOGICAL_W * tgtScale) * 0.5 + camAnim.targetPanX)) / tgtScale);
const tgtCenterLy = (ch * 0.5 - ((ch - LOGICAL_H * tgtScale) * 0.5 + camAnim.targetPanY)) / tgtScale;
const dLx = shortestWrappedDeltaX(curCenterLx, tgtCenterLx);
const dLy = tgtCenterLy - curCenterLy;
if (!_engineCameraSmoothing || (Math.abs(diffLog) < 0.0015 && Math.abs(dLx) * nextScale < 0.45 && Math.abs(dLy) * nextScale < 0.45)) {
state.mapZoom = camAnim.targetZoom;
state.mapPan.x = camAnim.targetPanX;
state.mapPan.y = camAnim.targetPanY;
camAnim.active = false;
} else {
const nextLx = wrapLogicalX(curCenterLx + dLx * alpha);
const nextLy = curCenterLy + dLy * alpha;
state.mapZoom = nextZoom;
state.mapPan.x = cw * 0.5 - ((cw - LOGICAL_W * nextScale) * 0.5 + nextLx * nextScale);
state.mapPan.y = ch * 0.5 - ((ch - LOGICAL_H * nextScale) * 0.5 + nextLy * nextScale);
}
clampMapPan(cw, ch);
updateZoomLevelBadge();
moved = true;
}
}
if (!dragActive && touchMode === 'none' && !camAnim.active && (Math.abs(panVelX) > 0.12 || Math.abs(panVelY) > 0.12)) {
if (!_engineCameraSmoothing) {
panVelX = 0;
panVelY = 0;
} else {
const step60 = safeDt * 60;
state.mapPan.x += panVelX * step60;
state.mapPan.y += panVelY * step60;
const decay = Math.pow(0.90, step60);
panVelX *= decay;
panVelY *= decay;
if (Math.abs(panVelX) < 0.12) panVelX = 0;
if (Math.abs(panVelY) < 0.12) panVelY = 0;
clampMapPan(cw, ch);
moved = true;
}
}
return moved;
}
function getMapTransform(w, h) {
const baseScale = getBaseMapScale(w, h);
const totalScale = baseScale * Math.max(1, state.mapZoom);
const offsetX = (w - LOGICAL_W * totalScale) * 0.5 + state.mapPan.x;
const offsetY = (h - LOGICAL_H * totalScale) * 0.5 + state.mapPan.y;
return { baseScale, totalScale, offsetX, offsetY };
}
function clampTargetPanForZoom(panX, panY, zoom, w, h) {
const safeW = w || 900;
const safeH = h || 480;
const baseScale = getBaseMapScale(safeW, safeH);
const totalScale = baseScale * Math.max(1, zoom || 1);
const mapW = LOGICAL_W * totalScale;
const mapH = LOGICAL_H * totalScale;
const maxPanY = Math.max(0, (mapH - safeH) * 0.5);
const wrappedX = normalizePanX(panX, mapW);
const clampedY = Math.max(-maxPanY, Math.min(maxPanY, panY));
return { x: wrappedX, y: clampedY };
}
function clampMapPan(w, h) {
if (!w || !h) return;
const baseScale = getBaseMapScale(w, h);
const safeZoom = Math.max(1, state.mapZoom);
if (state.mapZoom < 1) state.mapZoom = 1;
const totalScale = baseScale * safeZoom;
const mapW = LOGICAL_W * totalScale;
const mapH = LOGICAL_H * totalScale;
const maxPanY = Math.max(0, (mapH - h) * 0.5);
state.mapPan.x = normalizePanX(state.mapPan.x, mapW);
const clampedY = Math.max(-maxPanY, Math.min(maxPanY, state.mapPan.y));
if (clampedY !== state.mapPan.y && typeof panVelY === 'number') panVelY = 0;
state.mapPan.y = clampedY;
}
function zoomMapByFactor(factor, clientX = null, clientY = null, immediate = false) {
const rect = getCachedCanvasRect();
const cw = rect.width || cachedMapW;
const ch = rect.height || cachedMapH;
if (!cw || !ch) return;
const baseZoom = (camAnim.active && camAnim.mode === 'zoom') ? camAnim.targetZoom : state.mapZoom;
const nextZoom = Math.max(
getMinMapZoom(),
Math.min(getMaxMapZoom(), baseZoom * factor)
);
const anchorX = clientX !== null ? (clientX - rect.left) : (cw * 0.5);
const anchorY = clientY !== null ? (clientY - rect.top) : (ch * 0.5);
if (immediate || gfxSettings.reducedMotion) {
cancelCameraAnim();
const tBefore = getMapTransform(cw, ch);
const lx = wrapLogicalX((anchorX - tBefore.offsetX) / tBefore.totalScale);
const ly = (anchorY - tBefore.offsetY) / tBefore.totalScale;
state.mapZoom = nextZoom;
const tAfter = getMapTransform(cw, ch);
const mapWAfter = LOGICAL_W * tAfter.totalScale;
let dxZoom = anchorX - (tAfter.offsetX + lx * tAfter.totalScale);
if (mapWAfter > 0) dxZoom = ((((dxZoom + mapWAfter * 0.5) % mapWAfter) + mapWAfter) % mapWAfter) - mapWAfter * 0.5;
state.mapPan.x += dxZoom;
state.mapPan.y += anchorY - (tAfter.offsetY + ly * tAfter.totalScale);
clampMapPan(cw, ch);
updateZoomLevelBadge();
return;
}
if (Math.abs(nextZoom - state.mapZoom) < 0.0008 && !camAnim.active) {
clampMapPan(cw, ch);
updateZoomLevelBadge();
return;
}
const keepAnchor = camAnim.active && camAnim.mode === 'zoom' &&
Math.hypot(anchorX - camAnim.anchorX, anchorY - camAnim.anchorY) <= 18;
camAnim.active = true;
camAnim.mode = 'zoom';
camAnim.targetZoom = nextZoom;
if (!keepAnchor) {
const tNow = getMapTransform(cw, ch);
camAnim.anchorX = anchorX;
camAnim.anchorY = anchorY;
camAnim.anchorLx = wrapLogicalX((anchorX - tNow.offsetX) / tNow.totalScale);
camAnim.anchorLy = (anchorY - tNow.offsetY) / tNow.totalScale;
}
lastMotionTs = performance.now();
wakeMapLoop();
}
function syncMapControlsUI() {
document.querySelectorAll('#map-seg-ctrl [data-map-preset]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.mapPreset === state.mapPreset);
});
const segIco = document.getElementById('map-seg-toggle-ico');
const segLbl = document.getElementById('map-seg-toggle-lbl');
const icoMap = {
world: '🗺️', europe: '🇪🇺', africa: '🌍', middle_east: '🕌',
asia: '🌏', oceania: '🌊', north_america: '🌎', south_america: '🌎'
};
const lblMap = {
world: 'Continents', europe: 'Europe', africa: 'Afrique', middle_east: 'Moyen-Orient',
asia: 'Asie', oceania: 'Océanie', north_america: 'Amér. Nord', south_america: 'Amér. Sud'
};
if (segIco) segIco.textContent = icoMap[state.mapPreset] || '🗺️';
if (segLbl) segLbl.textContent = lblMap[state.mapPreset] || 'Continents';
}
function setMapPreset(preset, smooth = false) {
const cfg = MAP_PRESETS[preset] || MAP_PRESETS.world;
const isMobile = window.innerWidth <= 850;
const mobilePresetZoom = {
world: 1.0,
europe: 2.60,
africa: 2.00,
middle_east: 2.70,
asia: 2.00,
oceania: 2.15,
north_america: 2.00,
south_america: 2.05
};
state.mapPreset = MAP_PRESETS[preset] ? preset : 'world';
const targetZoom = Math.max(
getMinMapZoom(),
Math.min(
getMaxMapZoom(),
isMobile && mobilePresetZoom[state.mapPreset] ? mobilePresetZoom[state.mapPreset] : cfg.zoom
)
);
state.hoverId = null;
state.hoverContinentId = null;
const tip = document.getElementById('map-tooltip');
if (tip) tip.style.display = 'none';
const cw = cachedMapW || 900;
const ch = cachedMapH || 480;
let targetPanX = 0;
let targetPanY = 0;
if (cfg.center) {
const baseScale = getBaseMapScale(cw, ch);
const totalScale = baseScale * targetZoom;
const baseOffsetX = (cw - LOGICAL_W * totalScale) * 0.5;
const baseOffsetY = (ch - LOGICAL_H * totalScale) * 0.5;
targetPanX = cw * 0.5 - (baseOffsetX + cfg.center[0] * totalScale);
targetPanY = ch * 0.5 - (baseOffsetY + cfg.center[1] * totalScale);
}
const clampedTarget = clampTargetPanForZoom(targetPanX, targetPanY, targetZoom, cw, ch);
if (smooth && !gfxSettings.reducedMotion) {
panVelX = 0;
panVelY = 0;
camAnim.active = true;
camAnim.mode = 'fly';
camAnim.targetZoom = targetZoom;
camAnim.targetPanX = clampedTarget.x;
camAnim.targetPanY = clampedTarget.y;
lastMotionTs = performance.now();
} else {
cancelCameraAnim();
state.mapZoom = targetZoom;
state.mapPan = { x: clampedTarget.x, y: clampedTarget.y };
clampMapPan(cw, ch);
}
const segCtrl = document.getElementById('map-seg-ctrl');
const segToggle = document.getElementById('btn-map-seg-toggle');
if (segCtrl) segCtrl.classList.remove('mobile-open');
if (segToggle) segToggle.setAttribute('aria-expanded', 'false');
syncMapControlsUI();
updateZoomLevelBadge();
wakeMapLoop();
}
function pointInPoly(px, py, poly) {
let inside = false;
for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
const xi = poly[i][0], yi = poly[i][1];
const xj = poly[j][0], yj = poly[j][1];
const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 0.0001) + xi);
if (intersect) inside = !inside;
}
return inside;
}
const HIT_CONTINENT_ORDER = ['SA', 'AF', 'ME', 'EU', 'NA', 'AS', 'OC'];
function focusMapOnPoint(lx, ly, zoomTarget = 2.15) {
const cw = cachedMapW || 900;
const ch = cachedMapH || 480;
const targetZoom = Math.min(getMaxMapZoom(), Math.max(getMinMapZoom(), zoomTarget));
state.mapPreset = 'custom';
const baseScale = getBaseMapScale(cw, ch);
const totalScale = baseScale * targetZoom;
const baseOffsetX = (cw - LOGICAL_W * totalScale) * 0.5;
const baseOffsetY = (ch - LOGICAL_H * totalScale) * 0.5;
const rawPanX = cw * 0.5 - (baseOffsetX + lx * totalScale);
const rawPanY = ch * 0.5 - (baseOffsetY + ly * totalScale);
const clampedTarget = clampTargetPanForZoom(rawPanX, rawPanY, targetZoom, cw, ch);
panVelX = 0;
panVelY = 0;
if (!gfxSettings.reducedMotion) {
camAnim.active = true;
camAnim.mode = 'fly';
camAnim.targetZoom = targetZoom;
camAnim.targetPanX = clampedTarget.x;
camAnim.targetPanY = clampedTarget.y;
lastMotionTs = performance.now();
} else {
cancelCameraAnim();
state.mapZoom = targetZoom;
state.mapPan.x = clampedTarget.x;
state.mapPan.y = clampedTarget.y;
clampMapPan(cw, ch);
}
syncMapControlsUI();
updateZoomLevelBadge();
wakeMapLoop();
spawnShockwave([lx, ly], '#38BDF8', 70);
}
function focusMapOnCountry(id, openInspect = false) {
const def = COUNTRIES_MAP[id];
if (!def) return;
const cw = cachedMapW || 900;
const ch = cachedMapH || 480;
const isMob = window.innerWidth <= 850;
const targetZoom = def._isMicroState
? Math.min(getMaxMapZoom(), isMob ? 12.5 : 11.0)
: (def._mainBounds && def._mainBounds.w < 24 && def._mainBounds.h < 24)
? Math.min(getMaxMapZoom(), isMob ? 6.2 : 5.2)
: Math.min(getMaxMapZoom(), isMob ? 3.0 : 2.8);
state.mapPreset = 'custom';
const baseScale = getBaseMapScale(cw, ch);
const totalScale = baseScale * targetZoom;
const baseOffsetX = (cw - LOGICAL_W * totalScale) * 0.5;
const baseOffsetY = (ch - LOGICAL_H * totalScale) * 0.5;
const anchor = def.capXY || def.flagXY || [LOGICAL_W / 2, LOGICAL_H / 2];
const rawPanX = cw * 0.5 - (baseOffsetX + anchor[0] * totalScale);
const rawPanY = ch * 0.5 - (baseOffsetY + anchor[1] * totalScale);
const clampedTarget = clampTargetPanForZoom(rawPanX, rawPanY, Math.max(getMinMapZoom(), targetZoom), cw, ch);
panVelX = 0;
panVelY = 0;
if (!gfxSettings.reducedMotion) {
camAnim.active = true;
camAnim.mode = 'fly';
camAnim.targetZoom = Math.max(getMinMapZoom(), targetZoom);
camAnim.targetPanX = clampedTarget.x;
camAnim.targetPanY = clampedTarget.y;
lastMotionTs = performance.now();
} else {
cancelCameraAnim();
state.mapZoom = Math.max(getMinMapZoom(), targetZoom);
state.mapPan.x = clampedTarget.x;
state.mapPan.y = clampedTarget.y;
clampMapPan(cw, ch);
}
syncMapControlsUI();
updateZoomLevelBadge();
wakeMapLoop();
spawnShockwave(id, '#64D2FF', 55);
if (openInspect && state.started) {
const n = state.nations[id];
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedHub = null;
state.inspectedId = (n && n.annexedBy) ? n.annexedBy : id;
renderInspector();
markMapDirty();
if (typeof openMobileSheetForInspector === 'function') openMobileSheetForInspector();
} else if (openInspect && !state.started) {
selectStartCountry(id);
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.add('open');
}
}
function hitTestCountry(lx, ly, extraScreenPx = 0, totalScale = 1) {
if (ly < -16 || ly > LOGICAL_H + 16) return null;
const wlx = wrapLogicalX(lx);
const safeScale = Math.max(0.28, totalScale || 1);
let polyHit = null;
const cellC = Math.max(0, Math.min(SPATIAL_GRID_COLS - 1, Math.floor(wlx / SPATIAL_CELL_W)));
const cellR = Math.max(0, Math.min(SPATIAL_GRID_ROWS - 1, Math.floor(ly / SPATIAL_CELL_H)));
const cellIdx = cellR * SPATIAL_GRID_COLS + cellC;
if (SPATIAL_POLY_GRID) {
const bucket = SPATIAL_POLY_GRID[cellIdx];
if (bucket) {
for (let i = 0; i < bucket.length; i++) {
const entry = bucket[i];
const pb = entry.pb;
if (wlx < pb.minX || wlx > pb.maxX || ly < pb.minY || ly > pb.maxY) continue;
if (pointInPoly(wlx, ly, entry.def.polys[entry.polyIdx])) {
polyHit = entry.id;
break;
}
}
}
} else {
for (let i = 0; i < HIT_ORDER_IDS.length; i++) {
const id = HIT_ORDER_IDS[i];
const def = COUNTRIES_MAP[id];
if (!def) continue;
const db = def._bounds;
if (wlx < db.minX || wlx > db.maxX || ly < db.minY || ly > db.maxY) continue;
const polys = def.polys;
for (let p = 0; p < polys.length; p++) {
const pb = def._polyBounds[p];
if (wlx < pb.minX || wlx > pb.maxX || ly < pb.minY || ly > pb.maxY) continue;
if (pointInPoly(wlx, ly, polys[p])) {
polyHit = id;
break;
}
}
if (polyHit) break;
}
}
if (polyHit && !HIT_COMPACT_SET.has(polyHit) && state.mapZoom < 4.5) {
const compactBucket = SPATIAL_COMPACT_GRID ? SPATIAL_COMPACT_GRID[cellIdx] : HIT_COMPACT_IDS;
if (compactBucket && compactBucket.length > 0) {
const hitDef = COUNTRIES_MAP[polyHit];
const distToHitCap = hitDef ? Math.hypot(shortestWrappedDeltaX(hitDef.capXY[0], wlx), ly - hitDef.capXY[1]) : Infinity;
const assistRadius = extraScreenPx > 0
? Math.min(5.2, 11.0 / safeScale)
: Math.min(4.6, 4.4 / safeScale);
const maxCapThresh = distToHitCap * 0.55;
const capR = Math.min(assistRadius, maxCapThresh);
let bestCompact = null;
let bestDistSq = capR * capR;
for (let i = 0; i < compactBucket.length; i++) {
const id = compactBucket[i];
const def = COUNTRIES_MAP[id];
if (!def || !def._isMicroState) continue;
const dx = shortestWrappedDeltaX(def.capXY[0], wlx), dy = ly - def.capXY[1];
const dSq = dx * dx + dy * dy;
if (dSq < bestDistSq) {
bestDistSq = dSq;
bestCompact = id;
}
}
if (bestCompact) return bestCompact;
}
}
if (polyHit) return polyHit;
const baseRadius = Math.min(11.0, (extraScreenPx > 0 ? 18 : 9.5) / safeScale);
const nearCompact = (SPATIAL_COMPACT_GRID && baseRadius <= SPATIAL_CELL_W)
? (SPATIAL_COMPACT_GRID[cellIdx] || [])
: HIT_COMPACT_IDS;
let bestId = null;
let bestDistSq = baseRadius * baseRadius;
for (let i = 0; i < nearCompact.length; i++) {
const id = nearCompact[i];
const def = COUNTRIES_MAP[id];
if (!def) continue;
const dx = shortestWrappedDeltaX(def.capXY[0], wlx), dy = ly - def.capXY[1];
const dSq = dx * dx + dy * dy;
if (dSq < bestDistSq) {
bestDistSq = dSq;
bestId = id;
}
}
if (bestId) return bestId;
if (extraScreenPx > 0) {
const coastalPad = Math.min(14, 16 / safeScale);
let bestCoastalId = null;
let bestCoastalDistSq = coastalPad * coastalPad;
for (let i = 0; i < HIT_ORDER_IDS.length; i++) {
const id = HIT_ORDER_IDS[i];
const def = COUNTRIES_MAP[id];
if (!def || !def._polyBounds) continue;
const db = def._bounds;
if (wlx < db.minX - coastalPad || wlx > db.maxX + coastalPad || ly < db.minY - coastalPad || ly > db.maxY + coastalPad) continue;
for (let p = 0; p < def._polyBounds.length; p++) {
const pb = def._polyBounds[p];
const cx = Math.max(pb.minX, Math.min(wlx, pb.maxX));
const cy = Math.max(pb.minY, Math.min(ly, pb.maxY));
const dx = shortestWrappedDeltaX(cx, wlx), dy = cy - ly;
const dSq = dx * dx + dy * dy;
if (dSq < bestCoastalDistSq) {
bestCoastalDistSq = dSq;
bestCoastalId = id;
}
}
}
if (bestCoastalId) return bestCoastalId;
const generalRadius = Math.min(18, 20 / safeScale);
let bestAny = null;
let bestAnyDistSq = generalRadius * generalRadius;
for (let i = 0; i < HIT_ORDER_IDS.length; i++) {
const id = HIT_ORDER_IDS[i];
const def = COUNTRIES_MAP[id];
if (!def) continue;
const dx = shortestWrappedDeltaX(def.capXY[0], wlx), dy = ly - def.capXY[1];
const dSq = dx * dx + dy * dy;
if (dSq < bestAnyDistSq) {
bestAnyDistSq = dSq;
bestAny = id;
}
}
return bestAny;
}
return null;
}
function hitTestStrait(lx, ly, extraScreenPx = 0, totalScale = 1) {
const wlx = wrapLogicalX(lx);
const safeScale = Math.max(0.28, totalScale || 1);
const screenPx = extraScreenPx > 0 ? 19 : 11.5;
const radius = Math.min(extraScreenPx > 0 ? 15 : 11.5, screenPx / safeScale);
let bestId = null;
let bestDistSq = radius * radius;
for (let i = 0; i < STRAITS_DEF.length; i++) {
const s = STRAITS_DEF[i];
const dx = shortestWrappedDeltaX(s.xy[0], wlx), dy = ly - s.xy[1];
const dSq = dx * dx + dy * dy;
if (dSq < bestDistSq) {
bestDistSq = dSq;
bestId = s.id;
}
}
return bestId;
}

function hitTestInfra(lx, ly, extraScreenPx = 0, totalScale = 1) {
if (!state.started || (!state.showInfraLayer && state.mapMode !== 'logistics')) return null;
const nodeR = (13 + extraScreenPx) / Math.max(0.35, totalScale);
const nodeRSq = nodeR * nodeR;
const segR = (8.5 + extraScreenPx) / Math.max(0.35, totalScale);
const segRSq = segR * segR;
const all = getAllInfraCorridors();
let best = null, bestScore = Infinity;
for (let i = 0; i < all.length; i++) {
const c = all[i];
if (c.midXY) {
const dx = shortestWrappedDeltaX(lx, c.midXY[0]);
const dy = ly - c.midXY[1];
const dSq = dx * dx + dy * dy;
if (dSq < nodeRSq && dSq * 0.5 < bestScore) {
bestScore = dSq * 0.5;
best = c.id;
}
}
const pts = c.pts;
if (!pts || pts.length < 2) continue;
if (c.minY !== undefined && (ly < c.minY - segR || ly > c.maxY + segR)) continue;
for (let j = 1; j < pts.length; j++) {
const x1 = pts[j - 1][0], y1 = pts[j - 1][1];
const x2 = pts[j][0], y2 = pts[j][1];
const segDx = x2 - x1, segDy = y2 - y1;
const lenSq = segDx * segDx + segDy * segDy;
if (lenSq < 0.01) continue;
const minY = (y1 < y2 ? y1 : y2) - segR;
const maxY = (y1 > y2 ? y1 : y2) + segR;
if (ly < minY || ly > maxY) continue;
const minX = (x1 < x2 ? x1 : x2) - segR;
const maxX = (x1 > x2 ? x1 : x2) + segR;
for (let wrap = -1; wrap <= 1; wrap++) {
const px = lx + wrap * LOGICAL_W;
if (px < minX || px > maxX) continue;
let t = ((px - x1) * segDx + (ly - y1) * segDy) / lenSq;
if (t < 0) t = 0; else if (t > 1) t = 1;
const cx = x1 + t * segDx;
const cy = y1 + t * segDy;
const dSq = (px - cx) * (px - cx) + (ly - cy) * (ly - cy);
if (dSq < segRSq && dSq < bestScore) {
bestScore = dSq;
best = c.id;
}
}
}
}
return best;
}

function hitTestContinent(lx, ly) {
if (typeof COUNTRY_CONTINENT_MAP !== 'undefined' && typeof hitTestCountry === 'function') {
const directCountry = hitTestCountry(lx, ly, 0, 1);
if (directCountry && COUNTRY_CONTINENT_MAP[directCountry]) {
return COUNTRY_CONTINENT_MAP[directCountry];
}
}
for (let i = 0; i < HIT_CONTINENT_ORDER.length; i++) {
const c = CONTINENTS_MAP[HIT_CONTINENT_ORDER[i]];
if (!c || !c.hitPoly) continue;
const b = c._hitBounds;
if (b && (lx < b.minX || lx > b.maxX || ly < b.minY || ly > b.maxY)) continue;
if (pointInPoly(lx, ly, c.hitPoly)) return c.id;
}
return null;
}
function getLogicalCoordsFromPoint(clientX, clientY) {
const rect = getCachedCanvasRect();
const { totalScale, offsetX, offsetY } = getMapTransform(rect.width, rect.height);
const lx = wrapLogicalX((clientX - rect.left - offsetX) / totalScale);
const ly = (clientY - rect.top - offsetY) / totalScale;
return { lx, ly, rect, totalScale };
}
var dragActive = false;
var dragMoved = false;
var dragLastX = 0;
var dragLastY = 0;
var dragLastTs = 0;
var pendingHoverDirty = false;
var pendingHoverX = 0;
var pendingHoverY = 0;
var panVelX = 0;
var panVelY = 0;
var touchMode = 'none';
var touchStartX = 0;
var touchStartY = 0;
var touchLastX = 0;
var touchLastY = 0;
var touchStartTime = 0;
var touchMoved = false;
var pinchStartDist = 0;
var pinchStartZoom = 1;
var pinchMidLogicalX = 0;
var pinchMidLogicalY = 0;
var lastTouchEndTs = 0;
let mapTipHideTimer = null;
let _lastMapTipKey = '';
var cachedFrameAnyWarSet = new Set();
const _mapTipEl = document.getElementById('map-tooltip');
var _cachedTipW = 268;
var _cachedTipH = 124;
var _cachedTipDimKey = '';
var _cachedDockEl = null;
var _cachedMinimapEl = null;
var _hudExclusionCacheTs = 0;
var _hudDockSafeBottom = Infinity;
var _hudRadarBox = null;
function positionMapTooltip(tx, ty) {
if (!_mapTipEl) return;
_mapTipEl.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
}
function refreshHudExclusionBoxes(rect, nowTs) {
if (nowTs - _hudExclusionCacheTs < 180) return;
_hudExclusionCacheTs = nowTs;
_hudDockSafeBottom = rect.height - 8;
_hudRadarBox = null;
const mm = _cachedMinimapEl || (_cachedMinimapEl = document.getElementById('map-minimap-wrap'));
if (mm && mm.style.display !== 'none' && mm.offsetHeight > 0) {
const mr = mm.getBoundingClientRect();
if (mr.width > 0 && mr.height > 0) {
_hudRadarBox = {
left: mr.left - rect.left - 8,
top: mr.top - rect.top - 8,
right: mr.right - rect.left + 8,
bottom: mr.bottom - rect.top + 8,
};
}
}
}
function positionMapTooltipSmart(clientX, clientY, rect) {
if (!_mapTipEl || !rect) return;
if (_cachedTipDimKey !== _lastMapTipKey) {
_cachedTipDimKey = _lastMapTipKey;
_cachedTipW = _mapTipEl.offsetWidth || 268;
_cachedTipH = _mapTipEl.offsetHeight || 124;
}
const tipW = _cachedTipW;
const tipH = _cachedTipH;
const curX = clientX - rect.left;
const curY = clientY - rect.top;
const nowTs = performance.now();
refreshHudExclusionBoxes(rect, nowTs);
const pad = 14;
const minTop = 54;
const maxBottom = Math.max(minTop + tipH, _hudDockSafeBottom);
let tx = curX + pad;
let ty = curY + pad;
if (tx + tipW > rect.width - 10) tx = curX - tipW - pad;
if (ty + tipH > maxBottom) ty = curY - tipH - pad;
tx = Math.max(10, Math.min(rect.width - tipW - 10, tx));
ty = Math.max(minTop, Math.min(maxBottom - tipH, ty));
if (_hudRadarBox) {
const rb = _hudRadarBox;
const overlapsRadar = !(tx + tipW < rb.left || tx > rb.right || ty + tipH < rb.top || ty > rb.bottom);
if (overlapsRadar) {
const leftAlt = rb.left - tipW - 6;
if (leftAlt >= 10) tx = leftAlt;
else if (rb.bottom + 6 + tipH <= maxBottom) ty = rb.bottom + 6;
}
}
positionMapTooltip(tx, ty);
}
let _hoverShipHoldUntilTs = 0;
let _hoverContDwellId = null;
let _hoverContDwellStartTs = 0;
let _hoverLastCountryTs = 0;
let _hoverContAlpha = 0;
let _hoverContRenderId = null;
let _mapTipSoftHideTimer = null;
function cancelSoftHideMapTooltip() {
if (_mapTipSoftHideTimer) {
clearTimeout(_mapTipSoftHideTimer);
_mapTipSoftHideTimer = null;
}
}
function scheduleHideMapTooltip(delayMs = 75) {
if (_mapTipSoftHideTimer) return;
_mapTipSoftHideTimer = setTimeout(() => {
_mapTipSoftHideTimer = null;
hideMapTooltip();
}, delayMs);
}
function hideMapTooltip() {
cancelSoftHideMapTooltip();
if (_mapTipEl) {
_mapTipEl.style.display = 'none';
_mapTipEl.classList.remove('is-visible');
}
_lastMapTipKey = '';
if (mapTipHideTimer) {
clearTimeout(mapTipHideTimer);
mapTipHideTimer = null;
}
}
function showMapTooltip(hit, contHit, straitHit, clientX, clientY, rect, isTouch, shipHit = null) {
const tip = _mapTipEl;
if (!tip) return;
cancelSoftHideMapTooltip();
if (mapTipHideTimer) {
clearTimeout(mapTipHideTimer);
mapTipHideTimer = null;
}
if (shipHit) {
const fromId = shipHit.outbound ? shipHit.a : shipHit.b;
const toId = shipHit.outbound ? shipHit.b : shipHit.a;
const fromName = getNationDisplayName(fromId);
const toName = getNationDisplayName(toId);
const modeLabel = shipHit.mode === 'air' ? '✈️ Vol Cargo' : shipHit.mode === 'rail' ? '🚂 Train de Fret' : '🚢 Cargo Marchand';
const cargo = shipHit.cargoOverride || getCargoManifestForRoute(fromId, toId, shipHit.mode || (shipHit.isMaritime ? 'sea' : 'rail'));
const stNames = (shipHit.straitsUsed || []).map(sid => STRAITS_MAP[sid]?.short || sid);
const trNames = (shipHit.transitCountries || []).map(cid => getNationDisplayName(cid));
const viaParts = [];
if (stNames.length > 0) viaParts.push(`⚓ ${stNames.join(' · ')}`);
if (trNames.length > 0) viaParts.push(`🚂 Via ${trNames.join(' → ')}`);
const viaTxt = viaParts.length > 0 ? `<br><span style="color:#93C5FD">${escapeHTML(viaParts.join(' · '))}</span>` : '';
const rerouteTxt = shipHit.rerouted && shipHit.rerouteReason ? `<br><span style="color:#FBBF24">↪️ ${escapeHTML(shipHit.rerouteReason)}</span>` : '';
const econHitCol = shipHit.econTone === 'bad' ? '#FCA5A5' : shipHit.econTone === 'good' ? '#6EE78F' : '#93C5FD';
const econHitTxt = shipHit.econLabel ? `<br><span style="color:${econHitCol}">${escapeHTML(shipHit.econLabel)}</span>` : '';
const progPct = Math.max(2, Math.min(98, Math.round((shipHit.progress || 0.5) * 100)));
const toneCol = shipHit.blockedByStrait ? '#FF8A84' : shipHit.statusTone === 'good' ? '#6EE78F' : shipHit.statusTone === 'warn' ? '#FDE047' : '#CBD5E1';
const key = `ship|${shipHit.mode}|${fromId}|${toId}|${shipHit.callsign}|${Math.floor(progPct / 5)}|${shipHit.blockedByStrait || ''}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
const opLine = shipHit.operatorName
? `<span style="color:#FDE68A;font-weight:700">🏢 ${escapeHTML(shipHit.operatorName)}</span>${shipHit.charterChampion ? `<span style="color:${shipHit.championCrashed ? '#FCA5A5' : '#93C5FD'}"> · ${shipHit.championCrashed ? '⚠️ ' : ''}${escapeHTML(shipHit.charterChampion)}</span>` : ''}<br>`
: '';
tip.innerHTML =
`<strong>${modeLabel} <span class="tabular" style="color:#93C5FD">${escapeHTML(shipHit.callsign || '')}</span></strong><br>` +
opLine +
`<span style="color:#F8FAFC">${escapeHTML(fromName)} ➔ ${escapeHTML(toName)} (${progPct}%)</span><br>` +
`<span style="color:#E2E8F0">${escapeHTML(cargo.icon)} ${escapeHTML(cargo.label)}</span>` +
viaTxt + rerouteTxt + econHitTxt +
`<br><span style="color:${toneCol}">${escapeHTML(shipHit.statusLabel || 'Commerce actif')}</span>` +
`<br><span style="color:#94A3B8;font-size:10.5px">Cliquer pour inspecter la destination & les douanes</span>`;
}
tip.style.display = 'block';
tip.classList.add('is-visible');
positionMapTooltipSmart(clientX, clientY, rect);
return;
}
if (state.hoverTradeHub && !hit && !contHit && !straitHit) {
const hb = state.hoverTradeHub;
const pst = getPortManagementStatus(hb.id, hb);
const effQ = pst.disruptedTurns > 0 ? Math.max(15, pst.quality - 26) : pst.quality;
const qTier = getHubQualityTierInfo(effQ);
const travelImp = Math.round(((0.70 + (effQ / 100) * 0.50) - 1) * 100);
const travelImpTxt = `${travelImp >= 0 ? '+' : ''}${travelImp} % voyages`;
const kindIcon = hb.kind === 'sea' ? '🏗️' : hb.kind === 'air' ? '✈️' : '🚂';
const kindTitle = hb.kind === 'sea' ? 'Port Maritime' : hb.kind === 'air' ? 'Hub Aérien Cargo' : 'Terminal Ferroviaire';
const unitWord = hb.kind === 'sea' ? 'navires' : hb.kind === 'air' ? 'vols' : 'convois';
const lvlBadge = pst.level >= 3
? (hb.kind === 'sea' ? '👑 Niv. 3 Méga-Port' : hb.kind === 'air' ? '👑 Niv. 3 Méga-Hub Aérien' : '👑 Niv. 3 Méga-Terminal')
: pst.level === 2
? (hb.kind === 'sea' ? '⭐ Niv. 2 Eau Profonde' : hb.kind === 'air' ? '⭐ Niv. 2 Piste Long-Courrier' : '⭐ Niv. 2 Intermodal')
: (hb.tier >= 3 ? '⭐ Méga-Hub' : hb.tier === 2 ? 'Hub Régional' : 'Terminal Actif');
const isDisrupted = Boolean(hb.blocked || pst.disruptedTurns > 0);
const statusCol = isDisrupted ? '#FF8A84' : pst.securedTurns > 0 ? '#6EE78F' : hb.isPlayer ? '#FDE047' : '#64D2FF';
const statusTxt = pst.disruptedTurns > 0
? `💥 Perturbé (${pst.disruptedTurns}t)`
: hb.blocked
? '🚫 Trafic perturbé (blocus)'
: pst.securedTurns > 0
? `🛡️ Sécurisé (${pst.securedTurns}t) · ${lvlBadge}`
: hb.isPlayer
? `★ ${lvlBadge}`
: `✓ ${lvlBadge}`;
const partnerNames = (hb.partners || []).slice(0, 4).map(pid => getNationDisplayName(pid)).join(', ');
const opTxt = hb.operators && hb.operators.length > 0 ? `<br><span style="color:#FDE68A;font-size:10.5px">🏢 ${escapeHTML(hb.operators.join(' · '))}</span>` : '';
const key = `hub|${hb.id}|${hb.routeCount}|${hb.vesselCount}|${isDisrupted ? 1 : 0}|${pst.level}|${pst.freeZone ? 1 : 0}|${pst.securedTurns}|${pst.disruptedTurns}|${effQ}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
tip.innerHTML =
`<strong>${kindIcon} ${escapeHTML(hb.name)}</strong> · <span style="color:#94A3B8;font-size:10.5px">${escapeHTML(getNationDisplayName(hb.nationId))}</span><br>` +
`<span style="color:${statusCol};font-weight:700">${statusTxt}</span> · <span class="tabular" style="color:${qTier.color};font-weight:700">${qTier.icon} Qualité ${effQ} % (${travelImpTxt})</span><br>` +
`<span class="tabular" style="color:#CBD5E1">${hb.routeCount} ligne${hb.routeCount > 1 ? 's' : ''} · ${hb.vesselCount} ${unitWord}</span>` +
(partnerNames ? `<br><span style="color:#93C5FD;font-size:10.5px">↔ ${escapeHTML(partnerNames)}${hb.partners.length > 4 ? '…' : ''}</span>` : '') +
opTxt +
`<br><span style="color:#94A3B8;font-size:10px">${kindTitle} · Cliquer pour moderniser, inspecter PIB/entreprises & gestion</span>`;
}
tip.style.display = 'block';
tip.classList.add('is-visible');
positionMapTooltipSmart(clientX, clientY, rect);
return;
}
if (straitHit) {
const st = getStraitStatus(straitHit);
if (st.def) {
const key = `strait|${straitHit}|${state.turn}|${st.controlled ? 1 : 0}|${st.blockade ? st.blockade.turnsLeft : 0}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
const ripNames = st.riparians.map(rid => state.nations[rid]?.name || rid).join(', ');
const blkLine = st.blockade
? `<br><span style="color:#ff8a84">🚫 Blocus actif : ${state.nations[st.blockade.targetId]?.name || ''} (${st.blockade.turnsLeft}t)</span>`
: '';
tip.innerHTML =
`<strong>⚓ ${st.def.name}</strong> · <span style="color:${st.controlled ? '#6ee78f' : '#64D2FF'}">${st.controlled ? '+1,5 % Bud/mois ✓' : 'Stratégique'}</span><br>` +
`<span style="color:#cbd5e1">Riverains : ${ripNames}</span>${blkLine}`;
}
tip.style.display = 'block';
tip.classList.add('is-visible');
if (isTouch) {
positionMapTooltip(10, 62);
mapTipHideTimer = setTimeout(() => hideMapTooltip(), 2600);
} else {
positionMapTooltipSmart(clientX, clientY, rect);
}
return;
}
}
if (hit && state.nations[hit]) {
const rawN = state.nations[hit];
const resolvedId = rawN.annexedBy ? rawN.annexedBy : hit;
const n = state.nations[resolvedId] || rawN;
const isIntegratedProvince = Boolean(rawN.annexedBy);
const isPlayerNat = state.started && resolvedId === state.playerId;
const liveEcoKey = isPlayerNat ? Math.round((state.stats?.pib ?? 50) * 2) : Math.round((n.economy ?? 50) * 2);
const activeTipWar = !isPlayerNat && state.wars
? state.wars.find(w => w.attacker === resolvedId || w.defender === resolvedId)
: null;
const warSig = activeTipWar
? `${state.wars.length}_${Math.round(activeTipWar.progress ?? 50)}_${Math.round(activeTipWar.tactical?.homelandInvadedPct || 0)}_${activeTipWar.tactical?.sectors?.map(s => (s.encircled ? 'E' : s.playerEncircled ? 'P' : '0')).join('') || ''}`
: `${state.wars ? state.wars.length : 0}`;
const key = `nat|${hit}|${resolvedId}|${state.turn}|${liveEcoKey}|${warSig}|${state.mapMode}|${n.ideology}|${n.vassalOf || ''}|${n.vassalOf ? Math.round(n.vassalLoyalty ?? 74) : ''}|${n.vassalPolicy || ''}|${n.defensePactWithPlayer ? 1 : 0}|${n.allyWithPlayer ? 1 : 0}|${n.dynasticMarriage ? 1 : 0}|${isPlayerNat ? '' : Math.round(n.relWithPlayer ?? 50)}|${state.formedNation?.id || ''}|${state.completedProjects.length}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
const contDef = CONTINENTS_MAP[n.continent];
const hasSatellites = state.completedProjects.includes('satellites');
const prof = typeof getNationDynamicProfile === 'function' ? getNationDynamicProfile(resolvedId) : null;
const dispName = getNationDisplayName(resolvedId);
const dispCap = (isPlayerNat && state.formedNation) ? state.formedNation.capital : n.capital;
const ideoObj = IDEOLOGY_INFO[n.ideology] || { short: n.ideology || '—', color: '#64D2FF' };
let badgeHtml = '';
if (isPlayerNat) {
badgeHtml = '<span class="mtip-badge is-player">★ Votre Nation</span>';
} else if (prof && prof.inWar && state.wars.some(w => !w.isAIvsAI && (w.attacker === resolvedId || w.defender === resolvedId))) {
badgeHtml = '<span class="mtip-badge is-war">⚔️ En guerre</span>';
} else if (isIntegratedProvince) {
badgeHtml = `<span class="mtip-badge is-prov">Province (${escapeHTML(rawN.name)})</span>`;
} else if (n.vassalOf) {
const vLoy = Math.round(typeof n.vassalLoyalty === 'number' ? n.vassalLoyalty : 74);
const vPolIcon = (typeof VASSAL_POLICIES === 'object' && VASSAL_POLICIES[n.vassalPolicy]?.icon) || '👑';
badgeHtml = `<span class="mtip-badge ${vLoy < 35 ? 'is-war' : 'is-vassal'}">${vLoy < 35 ? '⚠️ ' : `${vPolIcon} `}Vassal · ${escapeHTML(getNationDisplayName(n.vassalOf))} (${vLoy} %)</span>`;
} else if (n.defensePactWithPlayer) {
badgeHtml = '<span class="mtip-badge is-ally">🛡️ Pacte Déf.</span>';
} else if (n.allyWithPlayer) {
badgeHtml = '<span class="mtip-badge is-ally">🤝 Allié</span>';
} else if (n.dynasticMarriage) {
badgeHtml = '<span class="mtip-badge is-ally">💍 Dynastie</span>';
} else if (state.started) {
const rel = Math.round(n.relWithPlayer ?? 50);
const relCls = rel >= 68 ? 'is-ally' : rel <= 30 ? 'is-war' : 'is-neu';
badgeHtml = `<span class="mtip-badge ${relCls} tabular">Rel. ${rel}%</span>`;
}
let extraStatus = '';
if (n.partition) {
const [o1, o2] = n.partition.owners;
extraStatus = ` · Partagé ${getNationDisplayName(o1)} (${Math.round(n.partition.shares[o1] * 100)}%) / ${getNationDisplayName(o2)} (${Math.round(n.partition.shares[o2] * 100)}%)`;
} else if (state.federation && state.federation.members.includes(resolvedId)) {
extraStatus = ` · ${state.federation.name}`;
} else if (prof && prof.inCivil) {
extraStatus = ' · 🔥 Guerre civile';
}
const gArrow = prof ? (prof.growthPct > 0.25 ? '▲' : prof.growthPct < -0.25 ? '▼' : '•') : '•';
const gClass = prof ? `is-${prof.growthTone}` : 'is-flat';
const kpisHtml = prof ? `
<div class="mtip-kpis">
  <div class="mtip-kpi">
    <span class="mtip-kpi-lbl">Population</span>
    <strong class="mtip-kpi-val tabular">${prof.popText}</strong>
  </div>
  <div class="mtip-kpi">
    <span class="mtip-kpi-lbl">PIB Nominal</span>
    <strong class="mtip-kpi-val tabular">${prof.gdpText}</strong>
  </div>
  <div class="mtip-kpi">
    <span class="mtip-kpi-lbl">Croissance</span>
    <strong class="mtip-kpi-val tabular ${gClass}">${gArrow} ${prof.growthText}</strong>
  </div>
</div>` : '';
const areaTxt = typeof getNationTotalAreaKm2 === 'function' ? formatAreaKm2(getNationTotalAreaKm2(resolvedId)) : '';
const perCapTxt = prof && prof.gdpPerCapita > 0 ? `${Math.round(prof.gdpPerCapita).toLocaleString('fr-FR')} $/hab.` : '';
const debtValTip = isPlayerNat
? (state.debt ? `${state.debt.ratioPct.toFixed(0)} % (${state.debt.rating})` : '')
: (hasSatellites || state.mapMode === 'debt') ? `${getInitialDebtForNation(resolvedId)} % PIB` : '';
const detailParts = [];
const rankPos = state.prevRankMap && state.prevRankMap[resolvedId] ? state.prevRankMap[resolvedId] : null;
if (rankPos) detailParts.push(`🏆 Rang #${rankPos}`);
if (perCapTxt) detailParts.push(`💵 ${perCapTxt}`);
if (areaTxt) detailParts.push(`🗺️ ${areaTxt}`);
if (debtValTip) detailParts.push(`🏦 Dette ${debtValTip}`);
const detailLine = detailParts.length > 0 ? `<div class="mtip-detail tabular">${detailParts.join(' · ')}</div>` : '';
let warLine = '';
const pWar = !isPlayerNat && state.wars
? state.wars.find(w => !w.isAIvsAI && (w.attacker === resolvedId || w.defender === resolvedId))
: null;
if (pWar) {
const tac = pWar.tactical;
const isPlAtt = pWar.attacker === state.playerId;
const pAdv = Math.round(isPlAtt ? (pWar.progress ?? 50) : (100 - (pWar.progress ?? 50)));
const hlInv = tac ? Math.round(tac.homelandInvadedPct || 0) : 0;
const enPocket = tac && Array.isArray(tac.sectors) && tac.sectors.some(s => s.encircled);
const plPocket = tac && Array.isArray(tac.sectors) && tac.sectors.some(s => s.playerEncircled);
const warTone = hlInv > 0 || plPocket ? 'danger' : enPocket ? 'gold' : 'info';
const warMsg = hlInv > 0
? `🚨 Contre-invasion sur votre sol (${hlInv} %) · Ravit. ${Math.round(pWar.supply ?? 100)} %`
: plPocket
? `⚠️ Troupes encerclées ! · Front ${pAdv} % · Ravit. ${Math.round(pWar.supply ?? 100)} %`
: enPocket
? `↪️ Poche ennemie encerclée ! · Front ${pAdv} % · Ravit. ${Math.round(pWar.supply ?? 100)} %`
: `⚔️ Front ${pAdv} % · Ravit. ${Math.round(pWar.supply ?? 100)} % · Cliquer pour QG`;
warLine = `<div class="mtip-war-bar is-${warTone} tabular">${warMsg}</div>`;
} else if (!isPlayerNat && state.wars) {
const aiWar = state.wars.find(w => w.isAIvsAI && (w.attacker === resolvedId || w.defender === resolvedId));
if (aiWar) {
const oppId = aiWar.attacker === resolvedId ? aiWar.defender : aiWar.attacker;
warLine = `<div class="mtip-war-bar is-proxy">⚔️ En guerre vs ${escapeHTML(getNationDisplayName(oppId))} · Prêt-Bail / Médiation</div>`;
}
}
const satLine = (hasSatellites && !isPlayerNat && !isNationConquered(n))
? `<div class="mtip-sat tabular">🛰️ Éco ${Math.round(n.economy)}% · Arm ${Math.round(n.army)}% · Stab ${Math.round(n.stability)}% · Bud ${Math.round(n.budget ?? 55)}%</div>`
: '';
tip.innerHTML = `
<div class="mtip-head">
  <div class="mtip-title-wrap">
    <strong class="mtip-name">${escapeHTML(dispName)}</strong>
    <span class="mtip-cap">${escapeHTML(dispCap)}</span>
  </div>
  ${badgeHtml}
</div>
${kpisHtml}
<div class="mtip-meta">${contDef ? escapeHTML(contDef.name) + ' · ' : ''}${escapeHTML(n.tierLabel)} · ${escapeHTML(ideoObj.short)}${escapeHTML(extraStatus)}</div>
${warLine}${detailLine}${satLine}`;
}
tip.style.display = 'block';
tip.classList.add('is-visible');
if (isTouch) {
positionMapTooltip(10, 62);
mapTipHideTimer = setTimeout(() => hideMapTooltip(), 2600);
} else {
positionMapTooltipSmart(clientX, clientY, rect);
}
return;
}
if (contHit) {
const st = getContinentStatus(contHit);
const cDef = st.def;
const key = `cont|${contHit}|${state.turn}|${st.active ? 1 : 0}|${st.progressText}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
tip.innerHTML =
`<strong>🌍 ${cDef.name}</strong> · <span style="color:${st.active ? '#6ee78f' : '#ffd60a'}">${st.active ? 'Bonus Actif ✓' : st.progressText}</span><br>` +
`<span style="color:#cbd5e1">${cDef.bonusTitle} (${cDef.bonusDesc})</span><br>` +
`<span style="color:#94a3b8;font-size:11px">${cDef.unlockRule}</span>`;
}
tip.style.display = 'block';
tip.classList.add('is-visible');
if (isTouch) {
positionMapTooltip(10, 54);
mapTipHideTimer = setTimeout(() => hideMapTooltip(), 4200);
} else {
positionMapTooltipSmart(clientX, clientY, rect);
}
} else {
if (isTouch) hideMapTooltip();
else scheduleHideMapTooltip(75);
}
}
function handleMapSelect(clientX, clientY, isTouch) {
if (isTouch) refreshCachedCanvasRect();
const { lx, ly, rect, totalScale } = getLogicalCoordsFromPoint(clientX, clientY);
const touchExtra = isTouch ? 18 : 0;
if (state.started && !state.ended) {
const warBadgeHit = hitTestWarBadge(lx, ly, isTouch ? (16 / Math.max(0.25, totalScale)) : 0);
if (warBadgeHit) {
SFX.click();
hideMapTooltip();
if (typeof openWarQuickMenu === 'function') {
openWarQuickMenu(warBadgeHit.warId, clientX, clientY);
}
return;
}
}
if (state.started && !state.ended) {
const shipHit = hitTestTradeShip(lx, ly, totalScale * (isTouch ? 0.62 : 1.0));
if (shipHit) {
SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
const initProg = typeof shipHit.progress === 'number' ? shipHit.progress : 0.25;
state.inspectedVehicle = {
a: shipHit.a,
b: shipHit.b,
vi: shipHit.vi || 0,
outbound: shipHit.outbound,
mode: shipHit.mode,
callsign: shipHit.callsign,
progress: initProg,
lastRawT: initProg,
arrived: false,
routeInterrupted: false,
showCompanyPage: false,
operatorOwnerId: shipHit.operatorOwnerId || (shipHit.isPlayer ? state.playerId : shipHit.a),
operatorKey: shipHit.operatorKey || `${shipHit.isPlayer ? state.playerId : shipHit.a}|${shipHit.mode}`,
baseOperatorName: shipHit.baseOperatorName || shipHit.operatorName || '',
operatorName: shipHit.operatorName || '',
charterChampion: shipHit.charterChampion || '',
valueLabel: shipHit.valueLabel || '',
follow: false
};
state.inspectedId = null;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspectedHub = null;
hideMapTooltip();
renderInspector();
return;
}
const hubHit = hitTestTradeHub(lx, ly, totalScale * (isTouch ? 0.58 : 1.0));
if (hubHit && hubHit.nationId && state.nations[hubHit.nationId]) {
SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
state.inspectedVehicle = null;
state.inspectedInfra = null;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspectedId = null;
state.inspectedHub = hubHit.id;
hideMapTooltip();
renderInspector();
markMapDirty();
return;
}
}
if (state.started && !state.ended) {
const infraHit = hitTestInfra(lx, ly, touchExtra, totalScale);
if (infraHit) {
SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
state.inspectedInfra = infraHit;
state.inspectedStrait = null;
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedVehicle = null;
state.inspectedHub = null;
renderInspector();
return;
}
const straitHit = hitTestStrait(lx, ly, touchExtra, totalScale);
if (straitHit) {
SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
state.inspectedStrait = straitHit;
state.inspectedInfra = null;
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedVehicle = null;
state.inspectedHub = null;
if (isTouch) {
state.hoverStraitId = straitHit;
state.hoverId = null;
state.hoverContinentId = null;
if (window.innerWidth > 850) {
showMapTooltip(null, null, straitHit, clientX, clientY, rect, true);
} else {
hideMapTooltip();
}
}
renderInspector();
return;
}
}
let hit = hitTestCountry(lx, ly, touchExtra, totalScale);
if (hit) {
SFX.click();
const rawTapId = hit;
if (MICRO_TAP_EASTER_EGGS[rawTapId]) {
const nowTap = performance.now();
if (_microTapLastId === rawTapId && (nowTap - _microTapTs) < 2600) {
_microTapCount++;
} else {
_microTapLastId = rawTapId;
_microTapCount = 1;
}
_microTapTs = nowTap;
if (_microTapCount === 5) {
_microTapCount = 0;
const egg = MICRO_TAP_EASTER_EGGS[rawTapId];
SFX.good();
spawnShockwave(rawTapId, egg.color || '#FACC15', 120);
setTicker(`✨ EASTER EGG : ${egg.msg}`);
if (state.started && !state.ended && !_microTapClaimed.has(rawTapId)) {
_microTapClaimed.add(rawTapId);
state.trophies.easterEggFound = true;
state.softPower = clamp((state.softPower || 40) + 1, 0, 100);
addChronicle(`Clin d’œil secret découvert : ${egg.msg}`, 'good');
}
}
} else {
_microTapLastId = null;
_microTapCount = 0;
}
if (state.started && !state.ended && state.nations[hit]?.annexedBy) {
hit = state.nations[hit].annexedBy;
}
if (isTouch) {
state.hoverId = (window.innerWidth > 850) ? hit : null;
state.hoverContinentId = null;
state.hoverStraitId = null;
if (window.innerWidth > 850 || !state.started || hit === state.playerId) {
showMapTooltip(hit, null, null, clientX, clientY, rect, true);
} else {
hideMapTooltip();
}
}
if (!state.started) {
selectStartCountry(hit);
const drawer = document.getElementById('country-drawer');
if (drawer) drawer.classList.add('open');
} else if (!state.ended) {
state.inspectedId = hit === state.playerId ? null : hit;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedInfra = null;
state.inspectedVehicle = null;
state.inspectedHub = null;
const warWithHit = state.wars.find(w => !w.isAIvsAI && ((w.attacker === state.playerId && w.defender === hit) || (w.defender === state.playerId && w.attacker === hit)));
if (hit !== state.playerId && typeof SFX !== 'undefined' && typeof SFX.mapSelect === 'function') {
SFX.mapSelect(Boolean(warWithHit));
}
if (warWithHit && window.innerWidth > 850 && typeof openWarQuickMenu === 'function') {
openWarQuickMenu(warWithHit.id, clientX, clientY);
} else if (typeof closeWarQuickMenu === 'function') {
closeWarQuickMenu();
}
renderInspector();
markMapDirty();
}
return;
}
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
const contHit = hitTestContinent(lx, ly);
if (contHit) {
if (isTouch) {
state.hoverId = null;
state.hoverStraitId = null;
state.hoverContinentId = window.innerWidth > 850 ? contHit : null;
if (window.innerWidth > 850) {
showMapTooltip(null, contHit, null, clientX, clientY, rect, true);
} else {
hideMapTooltip();
}
}
if (state.started && !state.ended) {
SFX.click();
state.inspectedContinent = contHit;
state.inspectedId = null;
state.inspectedStrait = null;
state.inspectedInfra = null;
state.inspectedVehicle = null;
state.inspectedHub = null;
renderInspector();
}
} else if (isTouch) {
state.hoverId = null;
state.hoverContinentId = null;
state.hoverStraitId = null;
hideMapTooltip();
if (state.started && (state.inspectedId || state.inspectedContinent || state.inspectedStrait || state.inspectedVehicle || state.inspectedInfra || state.inspectedHub)) {
if (typeof clearMapSelection === 'function') {
clearMapSelection(false);
} else {
state.inspectedId = null;
state.inspectedContinent = null;
state.inspectedStrait = null;
state.inspectedVehicle = null;
state.inspectedInfra = null;
state.inspectedHub = null;
renderInspector();
}
} else if (!state.started) {
const dr = document.getElementById('country-drawer');
if (dr) dr.classList.remove('open');
}
}
}
function processPendingMouseHover() {
if (dragActive || touchMode !== 'none' || camAnim.active) {
pendingHoverDirty = false;
return;
}
const nowTs = performance.now();
if (!pendingHoverDirty) {
if (_hoverContDwellId && !state.hoverId && !state.hoverTradeShip && !state.hoverStraitId && !state.hoverInfraId && !state.hoverWarId && (nowTs - _hoverContDwellStartTs) >= 110) {
const rectDwell = getCachedCanvasRect();
state.hoverContinentId = _hoverContDwellId;
_hoverContDwellId = null;
showMapTooltip(null, state.hoverContinentId, null, pendingHoverX, pendingHoverY, rectDwell, false);
}
return;
}
pendingHoverDirty = false;
const rect = getCachedCanvasRect();
const { totalScale, offsetX, offsetY } = getMapTransform(rect.width, rect.height);
const lx = wrapLogicalX((pendingHoverX - rect.left - offsetX) / totalScale);
const ly = (pendingHoverY - rect.top - offsetY) / totalScale;
if (state.started && !state.ended) {
const warHover = hitTestWarBadge(lx, ly, 0);
if (warHover) {
state.hoverWarId = warHover.warId;
state.hoverInfraId = null;
state.hoverStraitId = null;
state.hoverTradeShip = null;
state.hoverId = null;
state.hoverContinentId = null;
_hoverContDwellId = null;
cancelSoftHideMapTooltip();
const wObj = state.wars.find(x => x.id === warHover.warId);
if (wObj && _mapTipEl) {
const isAtt = wObj.attacker === state.playerId;
const enemyId = isAtt ? wObj.defender : wObj.attacker;
const enemyN = state.nations[enemyId];
const sup = Math.round(typeof wObj.supply === 'number' ? wObj.supply : 88);
const eSup = Math.round(typeof wObj.enemySupply === 'number' ? wObj.enemySupply : 86);
const supCol = sup >= 70 ? '#30D158' : sup >= 35 ? '#FF9F0A' : '#FF453A';
const eSupCol = eSup >= 70 ? '#30D158' : eSup >= 35 ? '#FF9F0A' : '#FF453A';
const tacTip = typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(wObj) : null;
const airTip = tacTip ? Math.round(tacTip.airSuperiority || 50) : 50;
const pcTip = tacTip ? Math.round(tacTip.commandPoints || 0) : 0;
const secSummary = tacTip
? `A:${Math.round(tacTip.sectors[0].control)}% · B:${Math.round(tacTip.sectors[1].control)}% · C:${Math.round(tacTip.sectors[2].control)}%`
: '';
const key = `war|${wObj.id}|${Math.round(wObj.progress)}|${sup}|${eSup}|${airTip}|${pcTip}|${secSummary}|${tacTip && tacTip.encirclementActive ? 1 : 0}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
const diag = wObj.supplyBlocked ? 'Coupé' : sup < 25 ? 'Rupture' : sup < 50 ? 'Dégradé' : sup >= 70 ? 'Optimal' : 'Nominal';
_mapTipEl.innerHTML =
`<strong>${isAtt ? 'Théâtre offensif' : 'Défense nationale'} · ${escapeHTML(enemyN ? enemyN.name : enemyId)}</strong>${tacTip && tacTip.encirclementActive ? ' <span style="color:#FBBF24">· 🔥 ENCERCLEMENT</span>' : ''}<br>` +
`<span style="color:#CBD5E1">Occupation : <strong style="color:${isAtt ? '#38BDF8' : '#FB7185'}">${Math.round(wObj.progress || 0)} %</strong> · ✈️ Air ${airTip} % · 🎖️ ${pcTip} PC</span><br>` +
(secSummary ? `<span style="color:#93C5FD;font-size:11px">Secteurs : ${secSummary}</span><br>` : '') +
`<span style="color:${supCol}">Ravitaillement : <strong>${sup} %</strong> (${diag}) · Ennemi <strong style="color:${eSupCol}">${eSup} %</strong></span><br>` +
`<span style="color:#94A3B8;font-size:10px">Cliquer pour ouvrir les ordres rapides ou le QG Stratégique (touche W)</span>`;
}
_mapTipEl.style.display = 'block';
_mapTipEl.classList.add('is-visible');
positionMapTooltipSmart(pendingHoverX, pendingHoverY, rect);
}
return;
}
}
state.hoverWarId = null;
if (state.started) {
const infraHover = hitTestInfra(lx, ly, 0, totalScale);
if (infraHover) {
state.hoverInfraId = infraHover;
state.hoverStraitId = null;
state.hoverTradeShip = null;
state.hoverId = null;
state.hoverContinentId = null;
_hoverContDwellId = null;
cancelSoftHideMapTooltip();
const c = getInfraCorridorById(infraHover);
const st = getInfraCorridorStatus(infraHover);
if (c && _mapTipEl) {
const key = `infra|${infraHover}|${st.sabotagedTurns}|${st.securedTurns}|${st.tappedTurns}|${st.upgraded ? 1 : 0}`;
if (_lastMapTipKey !== key) {
_lastMapTipKey = key;
const capDisp = c.capacityTbps ? `${Math.round(c.capacityTbps * (st.upgraded ? 2 : 1))} Tbps` : (c.capacityLabel || '');
const mineTag = c.nations.includes(state.playerId) ? ' · <strong style="color:#6EE78F">Relié</strong>' : '';
const upgTag = st.upgraded ? ' · ⭐ Niv.2' : '';
const tapTag = (st.tappedTurns > 0 && st.tappedBy === state.playerId) ? ` · <span style="color:#E9D5FF">🕵️ SIGINT (${st.tappedTurns}t)</span>` : '';
_mapTipEl.innerHTML = `<strong>${c.icon} ${escapeHTML(c.name)}</strong><br><span style="color:${st.sabotagedTurns > 0 ? '#FCA5A5' : st.securedTurns > 0 ? '#86EFAC' : '#64D2FF'}">${st.sabotagedTurns > 0 ? `💥 Saboté (${st.sabotagedTurns}t)` : st.securedTurns > 0 ? `🛡️ Blindé (${st.securedTurns}t)` : '✓ Opérationnel'}${upgTag}</span>${tapTag}<br><span style="color:#CBD5E1;font-size:10.5px">${escapeHTML(capDisp)}${mineTag}</span><br><span style="color:#94A3B8;font-size:10px">Cliquer pour moderniser, écouter, blinder ou saboter</span>`;
}
_mapTipEl.style.display = 'block';
_mapTipEl.classList.add('is-visible');
positionMapTooltipSmart(pendingHoverX, pendingHoverY, rect);
}
return;
}
state.hoverInfraId = null;
const straitHit = hitTestStrait(lx, ly, 0, totalScale);
if (straitHit) {
state.hoverStraitId = straitHit;
state.hoverTradeShip = null;
state.hoverId = null;
state.hoverContinentId = null;
_hoverContDwellId = null;
showMapTooltip(null, null, straitHit, pendingHoverX, pendingHoverY, rect, false);
return;
}
}
state.hoverStraitId = null;
if (state.started) {
const shipHit = hitTestTradeShip(lx, ly, totalScale, state.hoverTradeShip);
if (shipHit) {
const snap = cloneTradeShipSnapshot(shipHit);
state.hoverTradeShip = snap;
_hoverShipHoldUntilTs = nowTs + 135;
state.hoverId = null;
state.hoverContinentId = null;
_hoverContDwellId = null;
showMapTooltip(null, null, null, pendingHoverX, pendingHoverY, rect, false, snap);
return;
} else if (state.hoverTradeShip && nowTs < _hoverShipHoldUntilTs) {
positionMapTooltipSmart(pendingHoverX, pendingHoverY, rect);
return;
}
}
state.hoverTradeShip = null;
if (state.started) {
const hubHit = hitTestTradeHub(lx, ly, totalScale);
if (hubHit) {
state.hoverTradeHub = hubHit;
state.hoverId = null;
state.hoverContinentId = null;
_hoverContDwellId = null;
showMapTooltip(null, null, null, pendingHoverX, pendingHoverY, rect, false, null);
return;
}
}
state.hoverTradeHub = null;
const hit = hitTestCountry(lx, ly, 0, totalScale);
state.hoverId = hit;
if (hit && state.nations[hit]) {
_hoverLastCountryTs = nowTs;
state.hoverContinentId = null;
_hoverContDwellId = null;
showMapTooltip(hit, null, null, pendingHoverX, pendingHoverY, rect, false);
return;
}
const contHit = hitTestContinent(lx, ly);
if (contHit) {
const recentlyLeftCountry = (nowTs - _hoverLastCountryTs) < 220;
if (state.hoverContinentId === contHit) {
_hoverContDwellId = null;
showMapTooltip(null, contHit, null, pendingHoverX, pendingHoverY, rect, false);
} else if (recentlyLeftCountry) {
if (_hoverContDwellId !== contHit) {
_hoverContDwellId = contHit;
_hoverContDwellStartTs = nowTs;
} else if ((nowTs - _hoverContDwellStartTs) >= 110) {
state.hoverContinentId = contHit;
_hoverContDwellId = null;
showMapTooltip(null, contHit, null, pendingHoverX, pendingHoverY, rect, false);
}
} else {
state.hoverContinentId = contHit;
_hoverContDwellId = null;
showMapTooltip(null, contHit, null, pendingHoverX, pendingHoverY, rect, false);
}
} else {
state.hoverContinentId = null;
_hoverContDwellId = null;
scheduleHideMapTooltip(75);
}
}
mapCanvas.addEventListener('mousedown', evt => {
wakeMapLoop();
if (evt.button !== 0 || performance.now() - lastTouchEndTs < 700) return;
if (state.inspectedVehicle && state.inspectedVehicle.follow) {
state.inspectedVehicle.follow = false;
const fb = document.getElementById('btn-follow-vehicle');
if (fb) { fb.textContent = '🎥 Suivre'; fb.classList.remove('primary'); }
}
refreshCachedCanvasRect();
cancelCameraAnim();
dragActive = true;
dragMoved = false;
panVelX = 0;
panVelY = 0;
dragLastX = evt.clientX;
dragLastY = evt.clientY;
dragLastTs = performance.now();
});
window.addEventListener('mouseup', () => {
if (dragActive && performance.now() - dragLastTs > 90) {
panVelX = 0;
panVelY = 0;
}
dragActive = false;
});
mapCanvas.addEventListener('wheel', evt => {
evt.preventDefault();
evt.stopPropagation();
wakeMapLoop();
panVelX = 0;
panVelY = 0;
if (_mapTipEl && _mapTipEl.style.display && _mapTipEl.style.display !== 'none') {
hideMapTooltip();
}
let normDelta = evt.deltaY;
if (evt.deltaMode === 1) normDelta *= 32;
else if (evt.deltaMode === 2) normDelta *= 320;
const curRefZoom = (camAnim.active && camAnim.mode === 'zoom') ? camAnim.targetZoom : state.mapZoom;
const zoomOutBoost = (normDelta > 0 && curRefZoom > 1.4) ? 1.20 : 1.0;
const sensitivity = (evt.ctrlKey ? 0.0075 : (Math.abs(normDelta) < 42 ? 0.0034 : 0.0021)) * zoomOutBoost * _engineZoomSensitivity;
normDelta = Math.max(-220, Math.min(220, normDelta));
const factor = Math.exp(-normDelta * sensitivity);
zoomMapByFactor(factor, evt.clientX, evt.clientY);
}, { passive: false });
if (mapCanvas.parentElement) {
mapCanvas.parentElement.addEventListener('wheel', evt => {
if (!evt.ctrlKey || evt.target === mapCanvas) return;
evt.preventDefault();
evt.stopPropagation();
wakeMapLoop();
let normDelta = evt.deltaY;
if (evt.deltaMode === 1) normDelta *= 32;
else if (evt.deltaMode === 2) normDelta *= 320;
normDelta = Math.max(-220, Math.min(220, normDelta));
const factor = Math.exp(-normDelta * 0.0075);
zoomMapByFactor(factor, evt.clientX, evt.clientY);
}, { passive: false });
}
mapCanvas.addEventListener('mousemove', evt => {
if (performance.now() - lastTouchEndTs < 700) return;
if (dragActive) {
const rect = getCachedCanvasRect();
const dx = evt.clientX - dragLastX;
const dy = evt.clientY - dragLastY;
if (!dragMoved && (dx * dx + dy * dy) > 16) {
dragMoved = true;
hideMapTooltip();
}
state.mapPan.x += dx;
state.mapPan.y += dy;
clampMapPan(rect.width, rect.height);
panVelX = panVelX * 0.45 + dx * 0.55;
panVelY = panVelY * 0.45 + dy * 0.55;
dragLastX = evt.clientX;
dragLastY = evt.clientY;
dragLastTs = performance.now();
lastMotionTs = dragLastTs;
return;
}
pendingHoverX = evt.clientX;
pendingHoverY = evt.clientY;
pendingHoverDirty = true;
wakeMapLoop();
}, { passive: true });
function clearCanvasHoverState() {
pendingHoverDirty = false;
state.hoverId = null;
state.hoverContinentId = null;
state.hoverStraitId = null;
state.hoverTradeShip = null;
state.hoverTradeHub = null;
state.hoverWarId = null;
_hoverContDwellId = null;
_hoverShipHoldUntilTs = 0;
hideMapTooltip();
}
mapCanvas.addEventListener('mouseleave', () => {
dragActive = false;
clearCanvasHoverState();
});
['map-minimap-wrap', 'map-mode-ctrl', 'map-finder-wrap'].forEach(hudId => {
const el = document.getElementById(hudId);
if (el) el.addEventListener('pointerenter', clearCanvasHoverState, { passive: true });
});
document.querySelectorAll('.map-top-right-tools, .map-zoom-ctrl').forEach(el => {
el.addEventListener('pointerenter', clearCanvasHoverState, { passive: true });
});
mapCanvas.addEventListener('click', evt => {
if (performance.now() - lastTouchEndTs < 700) return;
if (typeof _last3dHubSelectTs === 'number' && (performance.now() - _last3dHubSelectTs) < 160) return;
if (dragMoved) {
dragMoved = false;
return;
}
handleMapSelect(evt.clientX, evt.clientY, false);
});
let lastTapTs = 0;
let lastTapX = 0;
let lastTapY = 0;
let pinchEndedTs = 0;
let pinchStartTs = 0;
let pinchMaxDelta = 0;
let pinchMidScreenX = 0;
let pinchMidScreenY = 0;
let pinchMidStartX = 0;
let pinchMidStartY = 0;
function initPinchGesture(t0, t1, rect) {
cancelCameraAnim();
touchMode = 'pinch';
touchMoved = true;
panVelX = 0;
panVelY = 0;
state.hoverId = null;
state.hoverContinentId = null;
state.hoverStraitId = null;
hideMapTooltip();
pinchStartTs = performance.now();
pinchMaxDelta = 0;
pinchStartDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
pinchStartZoom = state.mapZoom;
pinchMidScreenX = (t0.clientX + t1.clientX) * 0.5;
pinchMidScreenY = (t0.clientY + t1.clientY) * 0.5;
pinchMidStartX = pinchMidScreenX;
pinchMidStartY = pinchMidScreenY;
const midX = pinchMidScreenX - rect.left;
const midY = pinchMidScreenY - rect.top;
const tr = getMapTransform(rect.width, rect.height);
pinchMidLogicalX = (midX - tr.offsetX) / tr.totalScale;
pinchMidLogicalY = (midY - tr.offsetY) / tr.totalScale;
}
let touchLastTs = 0;
let activeTouchId = null;
function findTouchById(touchList, id) {
if (id === null || id === undefined) return null;
for (let i = 0; i < touchList.length; i++) {
if (touchList[i].identifier === id) return touchList[i];
}
return null;
}
mapCanvas.addEventListener('touchstart', evt => {
wakeMapLoop();
if (evt.cancelable) evt.preventDefault();
if (typeof closeMobileHudMenu === 'function') closeMobileHudMenu();
if (typeof closeMobileMapPopovers === 'function') closeMobileMapPopovers();
if (state.activePopoverStat) closeStatPopover();
if (typeof closeAdvisorPopover === 'function') closeAdvisorPopover();
if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
document.activeElement.blur();
}
if (state.inspectedVehicle && state.inspectedVehicle.follow) {
state.inspectedVehicle.follow = false;
const fb = document.getElementById('btn-follow-vehicle');
if (fb) { fb.textContent = '🎥 Suivre'; fb.classList.remove('primary'); }
}
cancelCameraAnim();
panVelX = 0;
panVelY = 0;
const rect = refreshCachedCanvasRect();
const now = performance.now();
if (evt.touches.length === 1) {
const t = evt.touches[0];
activeTouchId = t.identifier;
touchMode = 'pan';
touchMoved = false;
touchStartX = t.clientX;
touchStartY = t.clientY;
touchLastX = t.clientX;
touchLastY = t.clientY;
touchStartTime = now;
touchLastTs = now;
} else if (evt.touches.length >= 2) {
activeTouchId = null;
initPinchGesture(evt.touches[0], evt.touches[1], rect);
touchLastTs = now;
}
}, { passive: false });
mapCanvas.addEventListener('touchmove', evt => {
wakeMapLoop();
if (touchMode === 'none') return;
if (evt.cancelable) evt.preventDefault();
const rect = getCachedCanvasRect();
const cw = rect.width || cachedMapW;
const ch = rect.height || cachedMapH;
const now = performance.now();
lastMotionTs = now;
if (evt.touches.length >= 2) {
const t0 = evt.touches[0];
const t1 = evt.touches[1];
if (touchMode !== 'pinch') {
activeTouchId = null;
initPinchGesture(t0, t1, rect);
touchLastTs = now;
return;
}
const curDist = Math.max(12, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
pinchMidScreenX = (t0.clientX + t1.clientX) * 0.5;
pinchMidScreenY = (t0.clientY + t1.clientY) * 0.5;
const distDrift = Math.abs(curDist - pinchStartDist);
const midDrift = Math.hypot(pinchMidScreenX - pinchMidStartX, pinchMidScreenY - pinchMidStartY);
if (distDrift > pinchMaxDelta) pinchMaxDelta = distDrift;
if (midDrift > pinchMaxDelta) pinchMaxDelta = midDrift;
const ratio = curDist / Math.max(12, pinchStartDist);
const nextZoom = Math.max(getMinMapZoom(), Math.min(getMaxMapZoom(), pinchStartZoom * ratio));
const midX = pinchMidScreenX - rect.left;
const midY = pinchMidScreenY - rect.top;
const blendedLog = Math.log(Math.max(1, state.mapZoom)) * 0.35 + Math.log(Math.max(1, nextZoom)) * 0.65;
state.mapZoom = Math.max(getMinMapZoom(), Math.min(getMaxMapZoom(), Math.exp(blendedLog)));
const tAfter = getMapTransform(cw, ch);
state.mapPan.x += midX - (tAfter.offsetX + pinchMidLogicalX * tAfter.totalScale);
state.mapPan.y += midY - (tAfter.offsetY + pinchMidLogicalY * tAfter.totalScale);
clampMapPan(cw, ch);
updateZoomLevelBadge();
touchLastTs = now;
return;
}
if (touchMode === 'pan' && evt.touches.length === 1) {
const t = findTouchById(evt.touches, activeTouchId) || evt.touches[0];
if (t.identifier !== activeTouchId) {
activeTouchId = t.identifier;
touchLastX = t.clientX;
touchLastY = t.clientY;
touchLastTs = now;
panVelX = 0;
panVelY = 0;
return;
}
let dx = t.clientX - touchLastX;
let dy = t.clientY - touchLastY;
if (!touchMoved) {
const totalDist = Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY);
if (totalDist > 10) {
touchMoved = true;
state.hoverId = null;
state.hoverContinentId = null;
state.hoverStraitId = null;
hideMapTooltip();
dx = t.clientX - touchStartX;
dy = t.clientY - touchStartY;
}
}
if (touchMoved) {
state.mapPan.x += dx;
state.mapPan.y += dy;
clampMapPan(cw, ch);
const dtMs = Math.max(4, Math.min(64, now - touchLastTs));
const instVx = Math.max(-38, Math.min(38, (dx / dtMs) * 16.667));
const instVy = Math.max(-38, Math.min(38, (dy / dtMs) * 16.667));
panVelX = panVelX * 0.55 + instVx * 0.45;
panVelY = panVelY * 0.55 + instVy * 0.45;
touchLastX = t.clientX;
touchLastY = t.clientY;
touchLastTs = now;
}
}
}, { passive: false });
mapCanvas.addEventListener('touchend', evt => {
lastTouchEndTs = performance.now();
if (evt.touches.length === 0) {
const elapsed = lastTouchEndTs - touchStartTime;
const recentPinch = (lastTouchEndTs - pinchEndedTs) < 280;
const lifted = findTouchById(evt.changedTouches, activeTouchId) || (evt.changedTouches.length > 0 ? evt.changedTouches[0] : null);
if (touchMode === 'pan' && !touchMoved && !recentPinch && elapsed < 520 && lifted) {
if (evt.cancelable) evt.preventDefault();
panVelX = 0;
panVelY = 0;
const isDoubleTap = state.started && (lastTouchEndTs - lastTapTs) < 300 && Math.hypot(lifted.clientX - lastTapX, lifted.clientY - lastTapY) < 42;
if (isDoubleTap) {
lastTapTs = 0;
SFX.click();
if (typeof vibrateLight === 'function') vibrateLight(8);
if (window.innerWidth <= 850) {
if (typeof clearMapSelection === 'function') clearMapSelection(false);
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
}
if (state.mapZoom >= getMaxMapZoom() - 0.8) {
setMapPreset('world', true);
} else {
zoomMapByFactor(2.0, lifted.clientX, lifted.clientY);
}
} else {
lastTapTs = lastTouchEndTs;
lastTapX = lifted.clientX;
lastTapY = lifted.clientY;
handleMapSelect(lifted.clientX, lifted.clientY, true);
}
} else if (touchMode === 'pinch') {
const pinchDur = lastTouchEndTs - pinchStartTs;
if (pinchDur < 270 && pinchMaxDelta < 18 && state.mapZoom > getMinMapZoom() + 0.08) {
SFX.click();
if (typeof vibrateLight === 'function') vibrateLight(8);
zoomMapByFactor(0.55, pinchMidScreenX, pinchMidScreenY);
}
pinchEndedTs = lastTouchEndTs;
panVelX = 0;
panVelY = 0;
} else if (lastTouchEndTs - touchLastTs > 65) {
panVelX = 0;
panVelY = 0;
}
touchMode = 'none';
activeTouchId = null;
} else if (evt.touches.length === 1) {
if (touchMode === 'pinch') {
const pinchDur = lastTouchEndTs - pinchStartTs;
if (pinchDur < 270 && pinchMaxDelta < 18 && state.mapZoom > getMinMapZoom() + 0.08) {
SFX.click();
if (typeof vibrateLight === 'function') vibrateLight(8);
zoomMapByFactor(0.55, pinchMidScreenX, pinchMidScreenY);
pinchMaxDelta = 999;
}
pinchEndedTs = lastTouchEndTs;
}
const t = evt.touches[0];
activeTouchId = t.identifier;
touchMode = 'pan';
touchMoved = true;
touchStartX = t.clientX;
touchStartY = t.clientY;
touchLastX = t.clientX;
touchLastY = t.clientY;
touchLastTs = lastTouchEndTs;
panVelX = 0;
panVelY = 0;
}
}, { passive: false });
mapCanvas.addEventListener('touchcancel', () => {
lastTouchEndTs = performance.now();
touchMode = 'none';
touchMoved = false;
activeTouchId = null;
panVelX = 0;
panVelY = 0;
});
function getEndpointXY(id) {
if (Array.isArray(id)) return id;
const d = COUNTRIES_MAP[id];
return d ? d.capXY : null;
}
const NATION_ACCENT = {
US: '#0A84FF', CA: '#FF453A', MX: '#30D158', BR: '#30D158', AR: '#64D2FF',
MA: '#FF453A', DZ: '#30D158', EG: '#FFD60A', ZA: '#30D158', TR: '#FF453A',
RU: '#FF453A', CN: '#FF9F0A', JP: '#FF375F', KR: '#0A84FF', IN: '#30D158',
IL: '#64D2FF', AU: '#5AC8FA', PK: '#30D158', IR: '#FF6961',
FR: '#0A84FF', UK: '#64D2FF', ES: '#FF9F0A', PT: '#30D158',
BE: '#FFD60A', NL: '#FF9F0A', DE: '#FFD60A', CH: '#FF453A',
IT: '#30D158', AT: '#FF453A', PL: '#FF6961',
UA: '#FFD60A', SE: '#64D2FF', NO: '#FF453A', FI: '#5AC8FA', GR: '#0A84FF',
RO: '#FFD60A', SA: '#30D158', AE: '#FF9F0A', IQ: '#FF6961', NG: '#30D158',
CD: '#64D2FF', ET: '#30D158', KE: '#FF453A', CO: '#FFD60A', CL: '#0A84FF',
VE: '#FF9F0A', ID: '#FF453A', VN: '#FF453A', KZ: '#5AC8FA', NZ: '#64D2FF',
...EXTRA_NATION_ACCENTS
};
const MAP_MODE_META = {
political: {
icon: '🌐',
label: 'Politique',
legend: '<span>🕊️ Alliance</span><span>🛡️ Défense</span><span>🚚/🚢 Ravitaillement</span><span>⚓ Détroit</span><span>🚀 Offensive</span>'
},
ideology: {
icon: '🧭',
label: 'Idéologies',
legend: '<span>🔵 Démocraties</span><span>🔴 Fascisme</span><span>🟠 Communisme</span><span>🟡 Anarchisme</span><span>👑 Monarchie</span>'
},
diplomacy: {
icon: '🤝',
label: 'Diplomatie',
legend: '<span>🟡 Vous / Vassaux</span><span>🟢 Alliés</span><span>🩵 Commerce</span><span>🔴 Guerre / Hostile</span><span>⚪ Neutre</span>'
},
blocs: {
icon: '🛡️',
label: 'Blocs',
legend: '<span>🔵 OTAN</span><span>🔴 BRICS+</span><span>🩵 Indo-Pacifique</span><span>🟢 Pacte Africain</span><span>🟣 Bloc Custom</span><span>⚫ Non-Aligné</span>'
},
power: {
icon: '📈',
label: 'Puissance',
legend: '<span>🔵 Faible</span><span>🩵 Moyenne</span><span>🟢 Forte</span><span>🟡 Superpuissance</span>'
},
debt: {
icon: '🏦',
label: 'Dette',
legend: '<span>🟢 Sain (&lt; 55 %)</span><span>🩵 Modéré (55-90 %)</span><span>🟠 Élevé (90-130 %)</span><span>🔴 Critique (&gt; 130 %)</span>'
},
logistics: {
icon: '⚓',
label: 'Logistique',
legend: '<span>🟢 Frontière terrestre</span><span>🩵 Route maritime</span><span>⚓ 10 Détroits</span><span>🚫 Blocus actif</span>'
},
tactical: {
icon: '🎯',
label: 'Tactique',
legend: '<span>🔵 Vos fronts</span><span>🔴 Menaces</span><span>━━ Ravitaillement</span><span>🎯 Interdiction</span><span>⚪ Neutres atténués</span>'
}
};
const IDEOLOGY_MAP_FILL = {
gauche: ['#852248', '#A82C5C'],
centre: ['#184E94', '#2266BD'],
droite: ['#21367D', '#2D49A6'],
souverainiste: ['#552E8F', '#6E3DB8'],
monarchie: ['#856117', '#AB7E1F'],
fasciste: ['#7A1C1C', '#A12525'],
communiste: ['#913111', '#BA4016'],
anarchiste: ['#7D5E0A', '#A67D0F']
};
function syncMapModeUI() {
const mode = state.mapMode || 'political';
const meta = MAP_MODE_META[mode] || MAP_MODE_META.political;
document.querySelectorAll('#map-mode-ctrl [data-map-mode]').forEach(btn => {
btn.classList.toggle('active', btn.dataset.mapMode === mode);
});
const icEl = document.getElementById('map-mode-toggle-icon');
const lbEl = document.getElementById('map-mode-toggle-lbl');
if (icEl) icEl.textContent = meta.icon;
if (lbEl) lbEl.textContent = meta.label;
}
function updateMapLegend() {
const leg = document.getElementById('map-legend-overlay');
if (!leg) return;
const meta = MAP_MODE_META[state.mapMode || 'political'] || MAP_MODE_META.political;
leg.innerHTML = meta.legend;
}
function setMapMode(mode) {
if (!MAP_MODE_META[mode]) mode = 'political';
state.mapMode = mode;
markMapDirty();
syncMapModeUI();
updateMapLegend();
const ctrl = document.getElementById('map-mode-ctrl');
const toggleBtn = document.getElementById('btn-map-mode-toggle');
if (ctrl) ctrl.classList.remove('mobile-open');
if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
}
const A11Y_STORAGE_KEY = 'hegemonie_2026_a11y_v1';
const A11Y_DEFAULTS = {
colorblind: 'standard',
uiScale: 100,
cleanMap: false,
highContrast: false,
dyslexicFont: false,
mapPatterns: false,
enhancedLabels: false,
visualAudioCues: false,
keyboardFocus: false,
reducedMotion: false
};
var a11ySettings = { ...A11Y_DEFAULTS };
const _a11yHatchCache = Object.create(null);
function getA11yHatchPattern(ctx, kind) {
if (_a11yHatchCache[kind] !== undefined) return _a11yHatchCache[kind];
try {
const sz = 12;
const cv = document.createElement('canvas');
cv.width = sz;
cv.height = sz;
const p = cv.getContext('2d');
if (kind === 'enemy') {
p.strokeStyle = 'rgba(255, 255, 255, 0.44)';
p.lineWidth = 1.35;
p.beginPath();
p.moveTo(0, 0); p.lineTo(sz, sz);
p.moveTo(sz, 0); p.lineTo(0, sz);
p.stroke();
} else if (kind === 'ally') {
p.strokeStyle = 'rgba(255, 255, 255, 0.36)';
p.lineWidth = 1.45;
p.beginPath();
p.moveTo(-2, sz + 2); p.lineTo(sz + 2, -2);
p.moveTo(-2, 2); p.lineTo(2, -2);
p.moveTo(sz - 2, sz + 2); p.lineTo(sz + 2, sz - 2);
p.stroke();
} else if (kind === 'vassal') {
p.fillStyle = 'rgba(255, 255, 255, 0.42)';
p.beginPath();
p.arc(3, 3, 1.35, 0, Math.PI * 2);
p.arc(9, 9, 1.35, 0, Math.PI * 2);
p.fill();
} else if (kind === 'player') {
p.strokeStyle = 'rgba(255, 255, 255, 0.22)';
p.lineWidth = 1.25;
p.beginPath();
p.moveTo(0, 4); p.lineTo(sz, 4);
p.moveTo(0, 10); p.lineTo(sz, 10);
p.stroke();
}
_a11yHatchCache[kind] = ctx.createPattern(cv, 'repeat') || null;
} catch (_) {
_a11yHatchCache[kind] = null;
}
return _a11yHatchCache[kind];
}
let _a11yCueTimer = null;
let _a11yLastCueKey = '';
let _a11yLastCueTs = 0;
function triggerVisualAudioCue(icon, label, tone = 'info') {
if (!a11ySettings.visualAudioCues) return;
const el = document.getElementById('a11y-audio-cue-banner');
if (!el) return;
const now = performance.now();
const key = `${icon}|${label}`;
if (key === _a11yLastCueKey && (now - _a11yLastCueTs) < 420) return;
_a11yLastCueKey = key;
_a11yLastCueTs = now;
el.className = `a11y-audio-cue-banner visible tone-${tone || 'info'}`;
el.innerHTML = `<span class="cue-ico" aria-hidden="true">${escapeHTML(icon || '🔊')}</span><span class="cue-txt">${escapeHTML(label || '')}</span>`;
if (_a11yCueTimer) clearTimeout(_a11yCueTimer);
_a11yCueTimer = setTimeout(() => {
el.classList.remove('visible');
}, 3400);
}
window.triggerVisualAudioCue = triggerVisualAudioCue;
function updateA11yLivePreview() {
const statusEl = document.getElementById('a11y-preview-status');
const swatchRow = document.getElementById('a11y-swatch-row');
const cb = a11ySettings.colorblind || 'standard';
const cbNames = { standard: 'Standard', protanopia: 'Protanopie', deuteranopia: 'Deutéranopie', tritanopia: 'Tritanopie' };
const activeTags = [cbNames[cb] || 'Standard', `${a11ySettings.uiScale || 100} %`];
if (a11ySettings.highContrast) activeTags.push('Contraste +');
if (a11ySettings.dyslexicFont) activeTags.push('Lisibilité +');
if (a11ySettings.mapPatterns) activeTags.push('Motifs');
if (a11ySettings.enhancedLabels) activeTags.push('Symboles');
if (a11ySettings.visualAudioCues) activeTags.push('Sous-titres');
if (statusEl) statusEl.textContent = activeTags.join(' · ');
if (swatchRow) {
const isRG = cb === 'protanopia' || cb === 'deuteranopia';
const isTri = cb === 'tritanopia';
const colors = {
player: isRG ? '#F0E442' : '#0A84FF',
ally: isRG ? '#56B4E9' : isTri ? '#00B88A' : '#1EA866',
enemy: isRG ? '#E69F00' : isTri ? '#CC79A7' : '#CC2936',
warn: isRG ? '#D55E00' : isTri ? '#F0E442' : '#FF9F0A'
};
const patHints = a11ySettings.mapPatterns ? { player: ' (══)', ally: ' (///)', enemy: ' (XXX)', warn: '' } : { player: '', ally: '', enemy: '', warn: '' };
const labels = { player: '★ Joueur', ally: '🤝 Allié', enemy: '⚔ Ennemi', warn: '⚠ Crise' };
swatchRow.querySelectorAll('[data-swatch]').forEach(chip => {
const k = chip.dataset.swatch;
if (!k || !colors[k]) return;
chip.innerHTML = `<i class="a11y-dot" style="background:${colors[k]}"></i> ${labels[k]}${patHints[k]}`;
});
}
}
function getActiveGaugeGradient(k) {
const cb = a11ySettings.colorblind;
if (cb === 'protanopia' || cb === 'deuteranopia') {
const map = {
pop: 'linear-gradient(90deg,#D55E00,#E69F00)',
pib: 'linear-gradient(90deg,#0072B2,#56B4E9)',
pouv: 'linear-gradient(90deg,#009E73,#56B4E9)',
bud: 'linear-gradient(90deg,#56B4E9,#F0E442)',
arm: 'linear-gradient(90deg,#CC79A7,#E69F00)'
};
return map[k] || GAUGE_GRADIENTS[k];
}
if (cb === 'tritanopia') {
const map = {
pop: 'linear-gradient(90deg,#CC79A7,#E69F00)',
pib: 'linear-gradient(90deg,#0072B2,#009E73)',
pouv: 'linear-gradient(90deg,#009E73,#56B4E9)',
bud: 'linear-gradient(90deg,#0072B2,#CC79A7)',
arm: 'linear-gradient(90deg,#D55E00,#F0E442)'
};
return map[k] || GAUGE_GRADIENTS[k];
}
return GAUGE_GRADIENTS[k];
}
function saveA11ySettings() {
try { localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11ySettings)); } catch (_) {}
}
function applyA11ySettingsToDOM() {
document.body.classList.remove('cb-protanopia', 'cb-deuteranopia', 'cb-tritanopia', 'ui-scale-112', 'ui-scale-122', 'ui-scale-132');
if (a11ySettings.colorblind && a11ySettings.colorblind !== 'standard') {
document.body.classList.add(`cb-${a11ySettings.colorblind}`);
}
if (a11ySettings.uiScale === 112) document.body.classList.add('ui-scale-112');
else if (a11ySettings.uiScale === 122) document.body.classList.add('ui-scale-122');
else if (a11ySettings.uiScale === 132) document.body.classList.add('ui-scale-132');
document.body.classList.toggle('clean-map-view', Boolean(a11ySettings.cleanMap));
document.body.classList.toggle('a11y-high-contrast', Boolean(a11ySettings.highContrast));
document.body.classList.toggle('a11y-dyslexic', Boolean(a11ySettings.dyslexicFont));
document.body.classList.toggle('a11y-kb-focus', Boolean(a11ySettings.keyboardFocus));
const effReduced = Boolean(a11ySettings.reducedMotion || (typeof gfxSettings !== 'undefined' && gfxSettings.reducedMotion));
document.body.classList.toggle('gfx-reduced-motion', effReduced);
const cleanBtn = document.getElementById('btn-clean-map');
if (cleanBtn) {
cleanBtn.classList.toggle('active', Boolean(a11ySettings.cleanMap));
cleanBtn.setAttribute('aria-pressed', a11ySettings.cleanMap ? 'true' : 'false');
}
const mobCleanSub = document.getElementById('mob-clean-view-sub');
if (mobCleanSub) mobCleanSub.textContent = a11ySettings.cleanMap ? 'Activée' : 'Désactivée';
document.querySelectorAll('#a11y-cb-group [data-cb-mode]').forEach(b => {
b.classList.toggle('active', b.dataset.cbMode === a11ySettings.colorblind);
});
document.querySelectorAll('#a11y-scale-group [data-ui-scale]').forEach(b => {
b.classList.toggle('active', Number(b.dataset.uiScale) === Number(a11ySettings.uiScale));
});
document.querySelectorAll('#a11y-toggle-list [data-a11y-toggle]').forEach(btn => {
const key = btn.dataset.a11yToggle;
const isOn = key === 'reducedMotion' ? effReduced : Boolean(a11ySettings[key]);
btn.classList.toggle('on', isOn);
btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
});
updateA11yLivePreview();
if (typeof markMapDirty === 'function') markMapDirty();
if (typeof updateAllHUD === 'function' && state && state.playerId) updateAllHUD();
}
function resetA11ySettings() {
a11ySettings = { ...A11Y_DEFAULTS };
if (typeof gfxSettings !== 'undefined') {
gfxSettings.reducedMotion = false;
if (typeof saveGraphicsSettings === 'function') saveGraphicsSettings();
}
saveA11ySettings();
applyA11ySettingsToDOM();
if (typeof renderSettingsModalUI === 'function') renderSettingsModalUI();
if (typeof showToast === 'function') {
showToast('Accessibilité réinitialisée', 'Tous les réglages de lisibilité sont revenus aux valeurs standard.', 'info', '♿', 2600);
}
}
function loadA11ySettings() {
try {
const raw = localStorage.getItem(A11Y_STORAGE_KEY);
if (raw) {
const p = JSON.parse(raw);
if (p && typeof p === 'object') {
if (['standard', 'protanopia', 'deuteranopia', 'tritanopia'].includes(p.colorblind)) a11ySettings.colorblind = p.colorblind;
if ([100, 112, 122, 132].includes(Number(p.uiScale))) a11ySettings.uiScale = Number(p.uiScale);
if (typeof p.cleanMap === 'boolean') a11ySettings.cleanMap = p.cleanMap;
if (typeof p.highContrast === 'boolean') a11ySettings.highContrast = p.highContrast;
if (typeof p.dyslexicFont === 'boolean') a11ySettings.dyslexicFont = p.dyslexicFont;
if (typeof p.mapPatterns === 'boolean') a11ySettings.mapPatterns = p.mapPatterns;
if (typeof p.enhancedLabels === 'boolean') a11ySettings.enhancedLabels = p.enhancedLabels;
if (typeof p.visualAudioCues === 'boolean') a11ySettings.visualAudioCues = p.visualAudioCues;
if (typeof p.keyboardFocus === 'boolean') a11ySettings.keyboardFocus = p.keyboardFocus;
if (typeof p.reducedMotion === 'boolean') {
a11ySettings.reducedMotion = p.reducedMotion;
if (typeof gfxSettings !== 'undefined' && p.reducedMotion) gfxSettings.reducedMotion = true;
}
}
}
} catch (_) {}
applyA11ySettingsToDOM();
}
function toggleCleanMapView() {
SFX.click();
a11ySettings.cleanMap = !a11ySettings.cleanMap;
saveA11ySettings();
applyA11ySettingsToDOM();
showToast(
a11ySettings.cleanMap ? 'Vue Épurée activée' : 'Vue Standard rétablie',
a11ySettings.cleanMap ? 'Interface secondaire masquée — appuyez sur V ou 👁️ pour revenir.' : 'Filtres et légende cartographique affichés.',
'info',
'👁️',
2400
);
}
function getThermalPowerFill(score, minS, maxS, isHovered) {
const lMin = Math.log10(Math.max(5, minS));
const lMax = Math.log10(Math.max(20, maxS));
const lVal = Math.log10(Math.max(5, score));
const t = Math.max(0, Math.min(1, (lVal - lMin) / Math.max(0.1, lMax - lMin)));
const cbMode = a11ySettings.colorblind;
const stops = (cbMode === 'protanopia' || cbMode === 'deuteranopia')
? [[24, 34, 68], [0, 114, 178], [86, 180, 233], [230, 159, 0]]
: cbMode === 'tritanopia'
? [[22, 32, 62], [0, 114, 178], [0, 158, 115], [204, 121, 167]]
: [[18, 30, 61], [14, 116, 144], [21, 128, 61], [217, 155, 22]];
const seg = Math.min(2, Math.floor(t * 3));
const localT = t * 3 - seg;
const a = stops[seg], b = stops[seg + 1];
const boost = isHovered ? 24 : 0;
const r = Math.min(255, Math.round(a[0] + (b[0] - a[0]) * localT) + boost);
const g = Math.min(255, Math.round(a[1] + (b[1] - a[1]) * localT) + boost);
const bl = Math.min(255, Math.round(a[2] + (b[2] - a[2]) * localT) + boost);
return `rgb(${r},${g},${bl})`;
}
const _ATLAS_NEUTRAL_PALETTE = [
  ['#1E2D45', '#2E4366'],
  ['#23334E', '#334B72'],
  ['#1B2A40', '#2B4061'],
  ['#263854', '#37517A'],
  ['#20314B', '#31496E'],
  ['#293B58', '#3B557E'],
  ['#1F2F49', '#2F466B'],
  ['#253550', '#364E75']
];
const _ATLAS_CONT_SHIFT = { EU: 1, NA: 2, SA: 3, AF: 4, ME: 5, AS: 0, OC: 6 };
function getNeutralAtlasFill(def, isHovered) {
  const id = (def && def.id) ? def.id : 'XX';
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const contShift = (def && def.continent && _ATLAS_CONT_SHIFT[def.continent]) ? _ATLAS_CONT_SHIFT[def.continent] : 0;
  const idx = ((h >>> 0) + contShift) % _ATLAS_NEUTRAL_PALETTE.length;
  const pair = _ATLAS_NEUTRAL_PALETTE[idx];
  return isHovered ? pair[1] : pair[0];
}
function getCountryFill(def, framePower, framePlayerWarSet = null, forceHover = false) {
const n = state.nations[def.id];
if (!n) return '#182438';
const ctrlId = n.annexedBy || n.id;
const owner = state.nations[ctrlId] || n;
const isHovered = Boolean(forceHover);
const isInspected = state.inspectedId === ctrlId;
const mode = state.mapMode || 'political';
const inWarPlayer = framePlayerWarSet ? framePlayerWarSet.has(ctrlId) : isAtWarWithPlayer(ctrlId);
if (mode === 'ideology') {
const ideoKey = ctrlId === state.playerId ? state.regime : (owner.ideology || 'centre');
const pair = IDEOLOGY_MAP_FILL[ideoKey] || IDEOLOGY_MAP_FILL.centre;
return isHovered ? pair[1] : pair[0];
}
if (mode === 'diplomacy') {
const cb = a11ySettings.colorblind;
const isRG = cb === 'protanopia' || cb === 'deuteranopia';
const isTri = cb === 'tritanopia';
if (ctrlId === state.playerId || owner.vassalOf === state.playerId || (n.partition && n.partition.owners.includes(state.playerId))) {
return isHovered ? '#F0E442' : (ctrlId === state.playerId ? '#C4941D' : '#967016');
}
if (inWarPlayer || owner.hostileToPlayer) {
if (isRG) return isHovered ? '#E69F00' : '#B86200';
if (isTri) return isHovered ? '#CC79A7' : '#9E4779';
return isHovered ? '#D92D3B' : '#A61E2B';
}
if (owner.allyWithPlayer || owner.defensePactWithPlayer) {
if (isRG) return isHovered ? '#56B4E9' : '#0072B2';
if (isTri) return isHovered ? '#00B88A' : '#008764';
return isHovered ? '#22B56E' : '#148752';
}
if (owner.tradeWithPlayer) {
if (isRG) return isHovered ? '#B388EB' : '#7E57C2';
return isHovered ? '#18A0C7' : '#0F7696';
}
return getNeutralAtlasFill(def, isHovered);
}
if (mode === 'power') {
const sc = (framePower && framePower.scores[ctrlId] !== undefined) ? framePower.scores[ctrlId] : getPowerScore(ctrlId);
return getThermalPowerFill(sc, framePower ? framePower.min : 35, framePower ? framePower.max : 85, isHovered);
}
if (mode === 'debt') {
const cb = a11ySettings.colorblind;
const dVal = ctrlId === state.playerId
? (state.debt ? state.debt.ratioPct : getInitialDebtForNation(ctrlId))
: getInitialDebtForNation(ctrlId);
if (cb === 'protanopia' || cb === 'deuteranopia') {
if (dVal < 55) return isHovered ? '#56B4E9' : '#1D74A8';
if (dVal < 90) return isHovered ? '#7E57C2' : '#56398A';
if (dVal < 130) return isHovered ? '#E69F00' : '#B37800';
return isHovered ? '#D55E00' : '#9E3D00';
}
if (cb === 'tritanopia') {
if (dVal < 55) return isHovered ? '#00B88A' : '#008261';
if (dVal < 90) return isHovered ? '#1888B8' : '#105E82';
if (dVal < 130) return isHovered ? '#F0E442' : '#B5A61C';
return isHovered ? '#CC79A7' : '#943F6E';
}
if (dVal < 55) return isHovered ? '#1FA866' : '#137847';
if (dVal < 90) return isHovered ? '#1888B8' : '#105E82';
if (dVal < 130) return isHovered ? '#C97B12' : '#96590A';
return isHovered ? '#C92A38' : '#8F1B25';
}
if (mode === 'blocs') {
const bloc = getNationBloc(ctrlId) || (owner.vassalOf ? getNationBloc(owner.vassalOf) : null);
if (bloc && bloc.color) {
return isHovered ? bloc.color : `${bloc.color}CC`;
}
return getNeutralAtlasFill(def, isHovered);
}
if (mode === 'logistics') {
if (ctrlId === state.playerId) return isHovered ? '#2074E6' : '#1556B3';
const pDef = COUNTRIES_MAP[state.playerId];
const isLandAdj = pDef && Array.isArray(pDef.landNeighbors) && pDef.landNeighbors.includes(ctrlId);
const isSeaAdj = pDef && Array.isArray(pDef.seaLinks) && pDef.seaLinks.includes(ctrlId);
if (isLandAdj) return isHovered ? '#219464' : '#156B48';
if (isSeaAdj) return isHovered ? '#1C78A6' : '#125578';
const isRiparian = STRAIT_RIPARIAN_SET ? STRAIT_RIPARIAN_SET.has(ctrlId) : STRAITS_DEF.some(s => s.riparians.includes(ctrlId));
if (isRiparian) return isHovered ? '#415685' : '#2C3C5E';
return getNeutralAtlasFill(def, isHovered);
}
if (mode === 'tactical') {
if (ctrlId === state.playerId) return isHovered ? '#2177E6' : '#10529C';
if (owner.vassalOf === state.playerId) return isHovered ? '#1685A3' : '#0E5B73';
if (inWarPlayer) return isHovered ? '#B52838' : '#871C29';
const inAnyWar = cachedFrameAnyWarSet ? cachedFrameAnyWarSet.has(ctrlId) : state.wars.some(w => w.attacker === ctrlId || w.defender === ctrlId);
if (inAnyWar) return isHovered ? '#8C5922' : '#633E18';
if (owner.allyWithPlayer || owner.defensePactWithPlayer) return isHovered ? '#1D825D' : '#125940';
return getNeutralAtlasFill(def, isHovered);
}
if (n.partition) {
if (n.partition.owners.includes(state.playerId)) return isHovered ? '#1D68E0' : '#154387';
return isHovered ? '#324468' : '#23314B';
}
if (owner.vassalOf === state.playerId) {
return isHovered ? '#1282A1' : '#0D5C78';
}
if (ctrlId === state.playerId) {
if (state.regime === 'monarchie') return isHovered ? '#AD7E20' : '#8A6317';
if (state.regime === 'fasciste') return isHovered ? '#9E2424' : '#801C1C';
if (state.regime === 'communiste') return isHovered ? '#B04017' : '#8C3112';
if (state.regime === 'anarchiste') return isHovered ? '#9C6615' : '#7A5011';
if (state.formedNation && state.formedNation.color) return state.formedNation.color;
return isHovered ? '#1A78FA' : '#0E5DC9';
}
if (inWarPlayer) return isHovered ? '#AD2937' : '#87202B';
if (owner.allyWithPlayer) return isHovered ? '#18875D' : '#126948';
if (owner.ideology === 'monarchie') return isHovered ? '#634C22' : '#4A381A';
if (owner.ideology === 'fasciste') return isHovered ? '#54212D' : '#3D1721';
if (owner.ideology === 'communiste') return isHovered ? '#592D1D' : '#422015';
if (owner.ideology === 'anarchiste') return isHovered ? '#52441B' : '#3B3014';
if (isInspected) return '#385382';
return getNeutralAtlasFill(def, isHovered);
}
function getPolyBounds(polys) {
if (polys.length === 1 && polys[0]._bounds) return polys[0]._bounds;
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (let p = 0; p < polys.length; p++) {
const poly = polys[p];
const b = poly._bounds;
if (b) {
if (b.minX < minX) minX = b.minX;
if (b.minY < minY) minY = b.minY;
if (b.maxX > maxX) maxX = b.maxX;
if (b.maxY > maxY) maxY = b.maxY;
} else {
for (let i = 0; i < poly.length; i++) {
const x = poly[i][0], y = poly[i][1];
if (x < minX) minX = x;
if (y < minY) minY = y;
if (x > maxX) maxX = x;
if (y > maxY) maxY = y;
}
}
}
return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}
function getBorderAnchor(ownerDef, targetDef) {
if (!ownerDef || !ownerDef.polys || !ownerDef.polys[0]) return targetDef.capXY;
const [tx, ty] = targetDef.capXY;
const pts = ownerDef.polys[0].map(([x, y]) => ({ x, y, d: Math.hypot(x - tx, y - ty) }));
pts.sort((a, b) => a.d - b.d);
const top = pts.slice(0, Math.min(3, pts.length));
const ax = top.reduce((s, p) => s + p.x, 0) / top.length;
const ay = top.reduce((s, p) => s + p.y, 0) / top.length;
return [ax, ay];
}
function isPointNearDefBoundary(px, py, oDef, threshSq) {
const ob = oDef._bounds;
if (px < ob.minX - 2.6 || px > ob.maxX + 2.6 || py < ob.minY - 2.6 || py > ob.maxY + 2.6) return false;
for (let pi = 0; pi < oDef.polys.length; pi++) {
const pb = oDef._polyBounds[pi];
if (px < pb.minX - 2.6 || px > pb.maxX + 2.6 || py < pb.minY - 2.6 || py > pb.maxY + 2.6) continue;
const poly = oDef.polys[pi];
const nLen = poly.length;
for (let i = 0; i < nLen; i++) {
const p1 = poly[i];
const p2 = poly[(i + 1) % nLen];
const dx = p2[0] - p1[0];
const dy = p2[1] - p1[1];
const l2 = dx * dx + dy * dy;
const t = l2 > 0 ? Math.max(0, Math.min(1, ((px - p1[0]) * dx + (py - p1[1]) * dy) / l2)) : 0;
const ex = px - (p1[0] + t * dx);
const ey = py - (p1[1] + t * dy);
if (ex * ex + ey * ey <= threshSq) return true;
}
}
return false;
}
function isPointInsideDefPoly(px, py, oDef) {
const ob = oDef && oDef._bounds;
if (!ob || px < ob.minX || px > ob.maxX || py < ob.minY || py > ob.maxY) return false;
for (let pi = 0; pi < oDef.polys.length; pi++) {
const pb = oDef._polyBounds[pi];
if (!pb || px < pb.minX || px > pb.maxX || py < pb.minY || py > pb.maxY) continue;
const poly = oDef.polys[pi];
let inside = false;
for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
const xi = poly[i][0], yi = poly[i][1];
const xj = poly[j][0], yj = poly[j][1];
if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi)) {
inside = !inside;
}
}
if (inside) return true;
}
return false;
}
function isEdgeSharedWithGroup(ax, ay, bx, by, selfId, groupIds) {
if (!groupIds || groupIds.length === 0) return false;
const mx = (ax + bx) * 0.5;
const my = (ay + by) * 0.5;
const segLen = Math.hypot(bx - ax, by - ay);
const baseMid = (typeof ATLAS_LOADED !== 'undefined' && ATLAS_LOADED) ? 0.62 : 1.12;
const baseEnd = (typeof ATLAS_LOADED !== 'undefined' && ATLAS_LOADED) ? 0.76 : 1.42;
const midTol = segLen < 1.5 ? Math.min(baseMid, Math.max(0.16, segLen * 0.38)) : baseMid;
const endTol = segLen < 1.5 ? Math.min(baseEnd, Math.max(0.20, segLen * 0.46)) : baseEnd;
const midThreshSq = midTol * midTol;
const endThreshSq = endTol * endTol;
let midHit = false;
let aHit = false;
let bHit = false;
for (let g = 0; g < groupIds.length; g++) {
const mid = groupIds[g];
if (mid === selfId) continue;
const oDef = COUNTRIES_MAP[mid];
if (!oDef) continue;
if (!midHit && isPointNearDefBoundary(mx, my, oDef, midThreshSq)) midHit = true;
if (!aHit && isPointNearDefBoundary(ax, ay, oDef, endThreshSq)) aHit = true;
if (!bHit && isPointNearDefBoundary(bx, by, oDef, endThreshSq)) bHit = true;
if (midHit && aHit && bHit) return true;
}
return false;
}
function isEdgePotentiallyNearGroup(ax, ay, bx, by, selfId, groupIds) {
const mx = (ax + bx) * 0.5;
const my = (ay + by) * 0.5;
const q1x = ax + (bx - ax) * 0.25, q1y = ay + (by - ay) * 0.25;
const q3x = ax + (bx - ax) * 0.75, q3y = ay + (by - ay) * 0.75;
const probeSq = 2.1 * 2.1;
for (let g = 0; g < groupIds.length; g++) {
const mid = groupIds[g];
if (mid === selfId) continue;
const oDef = COUNTRIES_MAP[mid];
if (!oDef) continue;
if (isPointNearDefBoundary(mx, my, oDef, probeSq) ||
    isPointNearDefBoundary(q1x, q1y, oDef, probeSq) ||
    isPointNearDefBoundary(q3x, q3y, oDef, probeSq) ||
    isPointNearDefBoundary(ax, ay, oDef, probeSq) ||
    isPointNearDefBoundary(bx, by, oDef, probeSq)) {
return true;
}
}
return false;
}
function getMergedBorderPaths(def, polyIdx, mergeGroup) {
if (!HAS_PATH2D) return null;
if (!mergeGroup || mergeGroup.length <= 1) {
return { outer: def._polyPaths[polyIdx], inner: null };
}
const grpKey = mergeGroup._key || (mergeGroup._key = mergeGroup.slice().sort().join(','));
const key = `${def.id}|${polyIdx}|${grpKey}`;
let cached = MERGED_BORDER_PATH_CACHE.get(key);
if (!cached) {
if (MERGED_BORDER_PATH_CACHE.size > 1200) MERGED_BORDER_PATH_CACHE.clear();
const poly = def.polys[polyIdx];
const pb = def._polyBounds && def._polyBounds[polyIdx];
let nearbyGroup = [];
for (let g = 0; g < mergeGroup.length; g++) {
const mid = mergeGroup[g];
if (mid === def.id) continue;
const oDef = COUNTRIES_MAP[mid];
if (!oDef || !oDef._bounds) continue;
if (pb) {
const ob = oDef._bounds;
if (ob.maxX + 2.8 < pb.minX || ob.minX - 2.8 > pb.maxX || ob.maxY + 2.8 < pb.minY || ob.minY - 2.8 > pb.maxY) continue;
}
nearbyGroup.push(mid);
}
if (nearbyGroup.length === 0) {
cached = { outer: def._polyPaths[polyIdx], inner: null };
MERGED_BORDER_PATH_CACHE.set(key, cached);
return cached;
}
// If an annexed microstate sits completely inside a same-owner host territory, hide its internal ring
if (def._isMicroState && def.capXY) {
let enclosedByGroup = false;
for (let g = 0; g < nearbyGroup.length; g++) {
const oDef = COUNTRIES_MAP[nearbyGroup[g]];
if (oDef && !oDef._isMicroState && isPointInsideDefPoly(def.capXY[0], def.capXY[1], oDef)) {
enclosedByGroup = true;
break;
}
}
if (enclosedByGroup) {
cached = { outer: new Path2D(), inner: def._polyPaths[polyIdx], enclosedMicro: true };
MERGED_BORDER_PATH_CACHE.set(key, cached);
return cached;
}
}
const outer = new Path2D();
const inner = new Path2D();
let hasInner = false;
const nLen = poly.length;
for (let i = 0; i < nLen; i++) {
const p1 = poly[i];
const p2 = poly[(i + 1) % nLen];
const ax = p1[0], ay = p1[1];
const bx = p2[0], by = p2[1];
if (isEdgeSharedWithGroup(ax, ay, bx, by, def.id, nearbyGroup)) {
inner.moveTo(ax, ay);
inner.lineTo(bx, by);
hasInner = true;
continue;
}
// Sub-segment fallback: handles long straight edges that are partially shared with a same-owner
// neighbor and partially border a third country or coastline (e.g. collinear frontiers / fallback polys).
const segLen = Math.hypot(bx - ax, by - ay);
if (segLen > 2.2 && isEdgePotentiallyNearGroup(ax, ay, bx, by, def.id, nearbyGroup)) {
const steps = Math.min(28, Math.max(2, Math.ceil(segLen / 1.75)));
let runStartX = ax, runStartY = ay;
let runShared = null;
for (let s = 0; s < steps; s++) {
const t0 = s / steps;
const t1 = (s + 1) / steps;
const sx0 = ax + (bx - ax) * t0, sy0 = ay + (by - ay) * t0;
const sx1 = ax + (bx - ax) * t1, sy1 = ay + (by - ay) * t1;
const subShared = isEdgeSharedWithGroup(sx0, sy0, sx1, sy1, def.id, nearbyGroup);
if (runShared === null) {
runShared = subShared;
runStartX = sx0; runStartY = sy0;
} else if (subShared !== runShared) {
if (runShared) {
inner.moveTo(runStartX, runStartY);
inner.lineTo(sx0, sy0);
hasInner = true;
} else {
outer.moveTo(runStartX, runStartY);
outer.lineTo(sx0, sy0);
}
runShared = subShared;
runStartX = sx0; runStartY = sy0;
}
}
if (runShared) {
inner.moveTo(runStartX, runStartY);
inner.lineTo(bx, by);
hasInner = true;
} else {
outer.moveTo(runStartX, runStartY);
outer.lineTo(bx, by);
}
} else {
outer.moveTo(ax, ay);
outer.lineTo(bx, by);
}
}
cached = { outer, inner: hasInner ? inner : null };
MERGED_BORDER_PATH_CACHE.set(key, cached);
}
return cached;
}
function getMergedBorderPath(def, polyIdx, mergeGroup) {
const res = getMergedBorderPaths(def, polyIdx, mergeGroup);
return res ? res.outer : null;
}
function ensureContinentDelimitationPaths() {
if (!HAS_PATH2D) return;
const ver = typeof ATLAS_VERSION === 'number' ? ATLAS_VERSION : 0;
if (CACHED_CONTINENT_DELIM_VER === ver && CACHED_ALL_INTERCONT_BORDERS_PATH) return;
const allInterCont = new Path2D();
for (let ci = 0; ci < CONTINENTS_DEF.length; ci++) {
const c = CONTINENTS_DEF[ci];
const nations = Array.isArray(c.nations) ? c.nations : [];
const landFill = new Path2D();
const outerBorder = new Path2D();
const interBorder = new Path2D();
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
let hasLand = false;
let hasInter = false;
const nationSet = new Set(nations);
for (let ni = 0; ni < nations.length; ni++) {
const def = COUNTRIES_MAP[nations[ni]];
if (!def || !def.polys || def.polys.length === 0) continue;
if (def._path) {
landFill.addPath(def._path);
hasLand = true;
}
if (def._bounds) {
if (def._bounds.minX < minX) minX = def._bounds.minX;
if (def._bounds.minY < minY) minY = def._bounds.minY;
if (def._bounds.maxX > maxX) maxX = def._bounds.maxX;
if (def._bounds.maxY > maxY) maxY = def._bounds.maxY;
}
for (let pi = 0; pi < def.polys.length; pi++) {
const bp = getMergedBorderPath(def, pi, nations);
if (bp) outerBorder.addPath(bp);
const poly = def.polys[pi];
const pb = def._polyBounds && def._polyBounds[pi];
if (!poly || poly.length < 3 || !pb) continue;
const otherNearby = [];
const otherHigherNearby = [];
for (let oi = 0; oi < COUNTRIES_DEF.length; oi++) {
const oDef = COUNTRIES_DEF[oi];
if (!oDef || nationSet.has(oDef.id)) continue;
const otherCid = COUNTRY_CONTINENT_MAP[oDef.id];
if (!otherCid || otherCid === c.id) continue;
const ob = oDef._bounds;
if (!ob || ob.maxX + 2.8 < pb.minX || ob.minX - 2.8 > pb.maxX || ob.maxY + 2.8 < pb.minY || ob.minY - 2.8 > pb.maxY) continue;
otherNearby.push(oDef.id);
if (c.id < otherCid) otherHigherNearby.push(oDef.id);
}
if (otherNearby.length === 0) continue;
const nLen = poly.length;
for (let ei = 0; ei < nLen; ei++) {
const p1 = poly[ei];
const p2 = poly[(ei + 1) % nLen];
const ax = p1[0], ay = p1[1];
const bx = p2[0], by = p2[1];
if (isEdgeSharedWithGroup(ax, ay, bx, by, def.id, otherNearby)) {
interBorder.moveTo(ax, ay);
interBorder.lineTo(bx, by);
hasInter = true;
if (otherHigherNearby.length > 0 && isEdgeSharedWithGroup(ax, ay, bx, by, def.id, otherHigherNearby)) {
allInterCont.moveTo(ax, ay);
allInterCont.lineTo(bx, by);
}
continue;
}
const segLen = Math.hypot(bx - ax, by - ay);
if (segLen > 2.2 && isEdgePotentiallyNearGroup(ax, ay, bx, by, def.id, otherNearby)) {
const steps = Math.min(24, Math.max(2, Math.ceil(segLen / 1.85)));
for (let s = 0; s < steps; s++) {
const t0 = s / steps;
const t1 = (s + 1) / steps;
const sx0 = ax + (bx - ax) * t0, sy0 = ay + (by - ay) * t0;
const sx1 = ax + (bx - ax) * t1, sy1 = ay + (by - ay) * t1;
if (isEdgeSharedWithGroup(sx0, sy0, sx1, sy1, def.id, otherNearby)) {
interBorder.moveTo(sx0, sy0);
interBorder.lineTo(sx1, sy1);
hasInter = true;
if (otherHigherNearby.length > 0 && isEdgeSharedWithGroup(sx0, sy0, sx1, sy1, def.id, otherHigherNearby)) {
allInterCont.moveTo(sx0, sy0);
allInterCont.lineTo(sx1, sy1);
}
}
}
}
}
}
}
c._landFillPath = hasLand ? landFill : c._hitPath;
c._outerBorderPath = hasLand ? outerBorder : c._hitPath;
c._interContBorderPath = hasInter ? interBorder : null;
c._landBounds = hasLand ? { minX, minY, maxX, maxY } : c._hitBounds;
c._delimVer = ver;
}
CACHED_ALL_INTERCONT_BORDERS_PATH = allInterCont;
CACHED_CONTINENT_DELIM_VER = ver;
}
const WAR_HATCH_PATTERNS = Object.create(null);
function getWarHatchPattern(ctx, strokeColor) {
if (WAR_HATCH_PATTERNS[strokeColor]) return WAR_HATCH_PATTERNS[strokeColor];
if (typeof document === 'undefined' || !ctx || typeof ctx.createPattern !== 'function') return null;
const tile = document.createElement('canvas');
tile.width = 10;
tile.height = 10;
const tctx = tile.getContext('2d');
if (!tctx) return null;
tctx.strokeStyle = strokeColor;
tctx.lineWidth = 1.4;
tctx.beginPath();
tctx.moveTo(-2, 12);
tctx.lineTo(12, -2);
tctx.moveTo(-2, 2);
tctx.lineTo(2, -2);
tctx.moveTo(8, 12);
tctx.lineTo(12, 8);
tctx.stroke();
const pat = ctx.createPattern(tile, 'repeat');
WAR_HATCH_PATTERNS[strokeColor] = pat;
return pat;
}
const EMOJI_SPRITE_CACHE = Object.create(null);
function _drawVectorMapGlyph(c, key) {
// Draws crisp, OS-independent centered 96x96 vector icons for all map canvas badges
const cx = 48, cy = 48;
c.save();
c.lineCap = 'round';
c.lineJoin = 'round';
switch (key) {
case '⚓': {
// Crisp Maritime Anchor
c.strokeStyle = '#E0F2FE';
c.lineWidth = 6.2;
c.beginPath();
c.arc(cx, 23, 7.2, 0, Math.PI * 2);
c.stroke();
c.beginPath();
c.moveTo(cx, 30.5);
c.lineTo(cx, 74);
c.moveTo(31, 41);
c.lineTo(65, 41);
c.stroke();
c.beginPath();
c.arc(cx, 53, 22, 0.14 * Math.PI, 0.86 * Math.PI);
c.stroke();
// Anchor flukes
c.fillStyle = '#E0F2FE';
c.beginPath();
c.moveTo(23, 55); c.lineTo(31, 61); c.lineTo(24, 67); c.closePath(); c.fill();
c.beginPath();
c.moveTo(73, 55); c.lineTo(65, 61); c.lineTo(72, 67); c.closePath(); c.fill();
c.restore();
return true;
}
case '🚫': {
// Crisp Blockade Prohibition Ring
c.strokeStyle = '#FF6961';
c.lineWidth = 8.2;
c.beginPath();
c.arc(cx, cy, 28, 0, Math.PI * 2);
c.stroke();
c.beginPath();
c.moveTo(28.5, 28.5);
c.lineTo(67.5, 67.5);
c.stroke();
c.restore();
return true;
}
case '💥': {
// Crisp Sabotage / Impact Starburst
c.fillStyle = '#FF6B4A';
c.beginPath();
const spikes = 10;
for (let i = 0; i < spikes * 2; i++) {
const r = i % 2 === 0 ? 33 : 16;
const a = (i * Math.PI) / spikes - Math.PI * 0.5;
const x = cx + Math.cos(a) * r;
const y = cy + Math.sin(a) * r;
if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
}
c.closePath();
c.fill();
c.fillStyle = '#FEF08A';
c.beginPath();
c.arc(cx, cy, 12.5, 0, Math.PI * 2);
c.fill();
c.restore();
return true;
}
case '🕵': {
// Crisp Intelligence / Wiretap Eye-Lens + Fedora Brim
c.fillStyle = '#E9D5FF';
c.beginPath();
c.ellipse(cx, 44, 28, 6.2, 0, 0, Math.PI * 2);
c.fill();
c.beginPath();
c.moveTo(31, 43); c.lineTo(36, 22); c.quadraticCurveTo(48, 17, 60, 22); c.lineTo(65, 43); c.closePath();
c.fill();
// Glowing visor glasses
c.strokeStyle = '#C084FC';
c.fillStyle = '#0F172A';
c.lineWidth = 4.2;
c.beginPath(); c.arc(37, 60, 8.8, 0, Math.PI * 2); c.fill(); c.stroke();
c.beginPath(); c.arc(59, 60, 8.8, 0, Math.PI * 2); c.fill(); c.stroke();
c.beginPath(); c.moveTo(45.8, 60); c.lineTo(50.2, 60); c.stroke();
c.restore();
return true;
}
case '🔌': {
// Crisp Submarine Fiber-Optic Connector / Data Plug
c.strokeStyle = '#7DD3FC';
c.lineWidth = 6.5;
c.beginPath();
c.moveTo(38, 18); c.lineTo(38, 35);
c.moveTo(58, 18); c.lineTo(58, 35);
c.stroke();
c.fillStyle = '#38BDF8';
drawRoundedCapsule(c, 27, 34, 42, 22, 7);
c.fill();
c.fillStyle = '#E0F2FE';
c.fillRect(36, 55, 24, 10);
c.strokeStyle = '#38BDF8';
c.lineWidth = 6.5;
c.beginPath();
c.moveTo(cx, 65); c.lineTo(cx, 80);
c.stroke();
c.restore();
return true;
}
case '🌌':
case '⚛': {
// Crisp Quantum / Atomic Orbit Emblem
c.strokeStyle = '#D8B4FE';
c.lineWidth = 4.6;
for (let k = 0; k < 3; k++) {
c.save();
c.translate(cx, cy);
c.rotate((k * Math.PI) / 3);
c.beginPath();
c.ellipse(0, 0, 30, 12, 0, 0, Math.PI * 2);
c.stroke();
c.restore();
}
c.fillStyle = '#F5D0FE';
c.beginPath();
c.arc(cx, cy, 7.5, 0, Math.PI * 2);
c.fill();
c.restore();
return true;
}
case '⚡': {
// Crisp High-Voltage Bolt
c.fillStyle = '#FDE047';
c.strokeStyle = '#CA8A04';
c.lineWidth = 2.6;
c.beginPath();
c.moveTo(55, 14);
c.lineTo(25, 52);
c.lineTo(46, 52);
c.lineTo(39, 82);
c.lineTo(71, 43);
c.lineTo(50, 43);
c.closePath();
c.fill();
c.stroke();
c.restore();
return true;
}
case '💧': {
// Crisp Green Hydrogen / Water Droplet
c.fillStyle = '#4ADE80';
c.beginPath();
c.moveTo(cx, 15);
c.bezierCurveTo(68, 40, 73, 56, 73, 62);
c.arc(cx, 60, 25, 0, Math.PI, false);
c.bezierCurveTo(23, 56, 28, 40, cx, 15);
c.closePath();
c.fill();
c.strokeStyle = 'rgba(255,255,255,0.65)';
c.lineWidth = 4.2;
c.beginPath();
c.arc(cx, 60, 15, Math.PI * 0.65, Math.PI * 1.05);
c.stroke();
c.restore();
return true;
}
case '⛽': {
// Crisp Gas Flame / Pipeline Energy Emblem
c.fillStyle = '#FB923C';
c.beginPath();
c.moveTo(cx, 14);
c.bezierCurveTo(70, 36, 74, 54, 70, 66);
c.bezierCurveTo(66, 77, 56, 82, cx, 82);
c.bezierCurveTo(40, 82, 30, 77, 26, 66);
c.bezierCurveTo(22, 54, 26, 36, cx, 14);
c.closePath();
c.fill();
c.fillStyle = '#FEF08A';
c.beginPath();
c.moveTo(cx, 38);
c.bezierCurveTo(58, 52, 60, 64, cx, 74);
c.bezierCurveTo(36, 64, 38, 52, cx, 38);
c.closePath();
c.fill();
c.restore();
return true;
}
case '🛢': {
// Crisp Oil Barrel Silhouette
c.fillStyle = '#F59E0B';
drawRoundedCapsule(c, 27, 20, 42, 56, 7);
c.fill();
c.strokeStyle = '#FEF3C7';
c.lineWidth = 4.4;
c.beginPath();
c.moveTo(25, 36); c.lineTo(71, 36);
c.moveTo(25, 60); c.lineTo(71, 60);
c.stroke();
c.fillStyle = '#1E293B';
c.beginPath();
c.moveTo(cx, 40);
c.quadraticCurveTo(56, 51, cx, 56);
c.quadraticCurveTo(40, 51, cx, 40);
c.closePath();
c.fill();
c.restore();
return true;
}
case '🌐': {
// Crisp Global Network Sphere
c.strokeStyle = '#38BDF8';
c.lineWidth = 4.8;
c.beginPath(); c.arc(cx, cy, 29, 0, Math.PI * 2); c.stroke();
c.beginPath(); c.ellipse(cx, cy, 14, 29, 0, 0, Math.PI * 2); c.stroke();
c.beginPath();
c.moveTo(20, cy); c.lineTo(76, cy);
c.moveTo(24, 34); c.lineTo(72, 34);
c.moveTo(24, 62); c.lineTo(72, 62);
c.stroke();
c.restore();
return true;
}
case '🔥': {
// Crisp Crisis / Revolt Fire
c.fillStyle = '#F97316';
c.beginPath();
c.moveTo(50, 14);
c.bezierCurveTo(68, 34, 76, 50, 71, 66);
c.bezierCurveTo(67, 77, 57, 82, 48, 82);
c.bezierCurveTo(36, 82, 26, 75, 24, 62);
c.bezierCurveTo(22, 49, 31, 39, 36, 30);
c.bezierCurveTo(38, 38, 42, 40, 45, 34);
c.bezierCurveTo(47, 27, 46, 20, 50, 14);
c.closePath();
c.fill();
c.fillStyle = '#FDE047';
c.beginPath();
c.moveTo(49, 41);
c.bezierCurveTo(59, 53, 60, 66, 48, 74);
c.bezierCurveTo(37, 66, 38, 53, 49, 41);
c.closePath();
c.fill();
c.restore();
return true;
}
case '⚔': {
// Crisp Crossed Swords
c.strokeStyle = '#F8FAFC';
c.lineWidth = 6.2;
c.beginPath();
c.moveTo(22, 74); c.lineTo(72, 22);
c.moveTo(74, 74); c.lineTo(24, 22);
c.stroke();
c.strokeStyle = '#FACC15';
c.lineWidth = 5.4;
c.beginPath();
c.moveTo(24, 56); c.lineTo(38, 70);
c.moveTo(72, 56); c.lineTo(58, 70);
c.stroke();
c.restore();
return true;
}
case '☢': {
// Crisp Nuclear Trefoil
c.fillStyle = '#FACC15';
c.beginPath(); c.arc(cx, cy, 34, 0, Math.PI * 2); c.fill();
c.fillStyle = '#0F172A';
for (let k = 0; k < 3; k++) {
const a0 = k * ((Math.PI * 2) / 3) - Math.PI * 0.5 - 0.50;
c.beginPath();
c.moveTo(cx, cy);
c.arc(cx, cy, 28, a0, a0 + 1.0);
c.closePath();
c.fill();
}
c.fillStyle = '#FACC15';
c.beginPath(); c.arc(cx, cy, 9.5, 0, Math.PI * 2); c.fill();
c.fillStyle = '#0F172A';
c.beginPath(); c.arc(cx, cy, 5.5, 0, Math.PI * 2); c.fill();
c.restore();
return true;
}
case '✊': {
// Crisp Revolution Raised Fist
c.fillStyle = '#FCA5A5';
drawRoundedCapsule(c, 27, 25, 42, 34, 9);
c.fill();
c.fillRect(35, 56, 26, 22);
c.strokeStyle = '#7F1D1D';
c.lineWidth = 3.2;
c.beginPath();
c.moveTo(37, 25); c.lineTo(37, 42);
c.moveTo(47, 25); c.lineTo(47, 42);
c.moveTo(57, 25); c.lineTo(57, 42);
c.moveTo(28, 44); c.lineTo(60, 44);
c.stroke();
c.restore();
return true;
}
case '📢': {
// Crisp Megaphone
c.fillStyle = '#F8FAFC';
c.beginPath();
c.moveTo(24, 42);
c.lineTo(68, 22);
c.lineTo(68, 68);
c.lineTo(24, 54);
c.closePath();
c.fill();
c.fillStyle = '#F43F5E';
c.fillRect(66, 22, 8, 46);
c.strokeStyle = '#CBD5E1';
c.lineWidth = 6.2;
c.beginPath();
c.moveTo(33, 56); c.lineTo(38, 76);
c.stroke();
c.restore();
return true;
}
case '💶': {
// Crisp Trade / Currency Note
c.fillStyle = '#34D399';
drawRoundedCapsule(c, 16, 28, 64, 40, 7);
c.fill();
c.strokeStyle = '#ECFDF5';
c.lineWidth = 3.8;
c.strokeRect(23, 34, 50, 28);
c.fillStyle = '#ECFDF5';
c.beginPath(); c.arc(cx, cy, 9.5, 0, Math.PI * 2); c.fill();
c.restore();
return true;
}
case '📦': {
// Crisp Cargo Box
c.fillStyle = '#F59E0B';
drawRoundedCapsule(c, 20, 22, 56, 52, 7);
c.fill();
c.fillStyle = '#FDE68A';
c.fillRect(42, 22, 12, 22);
c.strokeStyle = '#78350F';
c.lineWidth = 3.8;
c.beginPath();
c.moveTo(20, 38); c.lineTo(76, 38);
c.stroke();
c.restore();
return true;
}
case '🕊': {
// Crisp Peace / Alliance Dove Silhouette
c.fillStyle = '#E0F2FE';
c.beginPath();
c.moveTo(22, 58);
c.quadraticCurveTo(38, 34, 62, 34);
c.quadraticCurveTo(72, 34, 76, 40);
c.quadraticCurveTo(64, 44, 58, 56);
c.quadraticCurveTo(46, 68, 22, 58);
c.closePath();
c.fill();
c.beginPath();
c.moveTo(42, 42);
c.quadraticCurveTo(34, 22, 54, 22);
c.quadraticCurveTo(54, 34, 50, 42);
c.closePath();
c.fill();
c.restore();
return true;
}
case '📜': {
// Crisp Diplomatic Treaty Scroll
c.fillStyle = '#FEF3C7';
drawRoundedCapsule(c, 26, 20, 44, 56, 6);
c.fill();
c.strokeStyle = '#B45309';
c.lineWidth = 4.2;
c.beginPath();
c.moveTo(35, 34); c.lineTo(61, 34);
c.moveTo(35, 46); c.lineTo(61, 46);
c.moveTo(35, 58); c.lineTo(54, 58);
c.stroke();
c.restore();
return true;
}
case '🛡': {
// Crisp Defense Shield
c.fillStyle = '#38BDF8';
c.beginPath();
c.moveTo(cx, 16);
c.lineTo(74, 26);
c.lineTo(70, 54);
c.quadraticCurveTo(cx, 76, cx, 80);
c.quadraticCurveTo(cx, 76, 26, 54);
c.lineTo(22, 26);
c.closePath();
c.fill();
c.strokeStyle = '#E0F2FE';
c.lineWidth = 4.2;
c.stroke();
c.restore();
return true;
}
case '✈': {
// Crisp Jet Silhouette
c.fillStyle = '#E9D5FF';
c.translate(cx, cy);
c.rotate(-Math.PI * 0.25);
c.beginPath();
c.moveTo(32, 0);
c.lineTo(10, -6);
c.lineTo(-4, -30);
c.lineTo(-13, -30);
c.lineTo(-5, -6);
c.lineTo(-22, -4);
c.lineTo(-29, -13);
c.lineTo(-34, -13);
c.lineTo(-29, 0);
c.lineTo(-34, 13);
c.lineTo(-29, 13);
c.lineTo(-22, 4);
c.lineTo(-5, 6);
c.lineTo(-13, 30);
c.lineTo(-4, 30);
c.lineTo(10, 6);
c.closePath();
c.fill();
c.restore();
return true;
}
case '🚂': {
// Crisp Freight Train Front
c.fillStyle = '#6EE7B7';
drawRoundedCapsule(c, 26, 20, 44, 46, 10);
c.fill();
c.fillStyle = '#0F172A';
drawRoundedCapsule(c, 33, 28, 30, 16, 4);
c.fill();
c.fillStyle = '#FEF08A';
c.beginPath(); c.arc(36, 55, 4.2, 0, Math.PI * 2); c.fill();
c.beginPath(); c.arc(60, 55, 4.2, 0, Math.PI * 2); c.fill();
c.strokeStyle = '#A7F3D0';
c.lineWidth = 5.2;
c.beginPath();
c.moveTo(32, 68); c.lineTo(23, 80);
c.moveTo(64, 68); c.lineTo(73, 80);
c.moveTo(27, 74); c.lineTo(69, 74);
c.stroke();
c.restore();
return true;
}
case '🏗': {
// Crisp Port Gantry Crane
c.strokeStyle = '#7DD3FC';
c.lineWidth = 6.2;
c.beginPath();
c.moveTo(20, 72); c.lineTo(76, 72);
c.moveTo(32, 72); c.lineTo(32, 24);
c.moveTo(22, 29); c.lineTo(74, 29);
c.stroke();
c.fillStyle = '#38BDF8';
c.fillRect(51, 44, 20, 14);
c.strokeStyle = '#E0F2FE';
c.lineWidth = 3.8;
c.beginPath();
c.moveTo(61, 29); c.lineTo(61, 44);
c.stroke();
c.restore();
return true;
}
case '⭐': {
// Crisp 5-Point Star
c.fillStyle = '#FACC15';
c.beginPath();
for (let i = 0; i < 10; i++) {
const r = i % 2 === 0 ? 32 : 14;
const a = (i * Math.PI) / 5 - Math.PI * 0.5;
const x = cx + Math.cos(a) * r;
const y = cy + Math.sin(a) * r;
if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
}
c.closePath();
c.fill();
c.restore();
return true;
}
default:
c.restore();
return false;
}
}
function drawEmojiSprite(ctx, ch, cx, cy, size) {
if (!ch || size <= 0) return;
const normKey = String(ch).replace(/\uFE0F/g, '');
let spr = EMOJI_SPRITE_CACHE[normKey];
if (!spr && typeof document !== 'undefined') {
const c = document.createElement('canvas');
c.width = 96;
c.height = 96;
const sctx = c.getContext('2d');
if (sctx) {
if (_drawVectorMapGlyph(sctx, normKey)) {
spr = c;
} else {
// High-DPI pixel-trimmed fallback so any OS emoji is perfectly centered and never clipped
const scratch = document.createElement('canvas');
scratch.width = 96;
scratch.height = 96;
const tctx = scratch.getContext('2d');
if (tctx) {
tctx.font = '56px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
tctx.textAlign = 'center';
tctx.textBaseline = 'middle';
tctx.fillText(ch, 48, 50);
let minX = 96, minY = 96, maxX = -1, maxY = -1;
try {
const img = tctx.getImageData(0, 0, 96, 96).data;
for (let y = 0; y < 96; y++) {
for (let x = 0; x < 96; x++) {
if (img[(y * 96 + x) * 4 + 3] > 18) {
if (x < minX) minX = x;
if (y < minY) minY = y;
if (x > maxX) maxX = x;
if (y > maxY) maxY = y;
}
}
}
} catch (_) { /* ignore security fallback */ }
if (maxX >= minX && maxY >= minY) {
const bw = maxX - minX + 1;
const bh = maxY - minY + 1;
const pad = 12;
const avail = 96 - pad * 2;
const sc = Math.min(avail / bw, avail / bh);
const dw = bw * sc;
const dh = bh * sc;
sctx.drawImage(scratch, minX, minY, bw, bh, (96 - dw) * 0.5, (96 - dh) * 0.5, dw, dh);
} else {
sctx.drawImage(scratch, 0, 0);
}
spr = c;
}
}
if (spr) EMOJI_SPRITE_CACHE[normKey] = spr;
}
}
if (spr) {
const drawSz = size * 1.18;
ctx.drawImage(spr, cx - drawSz * 0.5, cy - drawSz * 0.5, drawSz, drawSz);
} else {
ctx.font = `${Math.round(size)}px sans-serif`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText(ch, cx, cy);
}
}
function drawAnnexedFlagFill(ctx, victorId, polys) {
const b = getPolyBounds(polys);
ctx.save();
ctx.beginPath();
polys.forEach(poly => {
poly.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
ctx.closePath();
});
ctx.clip();
ctx.globalAlpha = 0.5;
drawFlagSprite(ctx, victorId, b.minX, b.minY, Math.max(10, b.w), Math.max(10, b.h));
ctx.restore();
}
function drawPartitionedFlagFill(ctx, n, def, ts) {
if (!n.partition || !n.partition.owners || n.partition.owners.length < 2) return;
const [o1, o2] = n.partition.owners;
const s1 = n.partition.shares[o1] || 0.5;
const d1 = getCountryDef(o1);
const d2 = getCountryDef(o2);
const mainIdx = def._mainPolyIdx || 0;
const mainPoly = def.polys[mainIdx] || def.polys[0];
const b = def._mainBounds || getPolyBounds([mainPoly]);
const p1 = d1 ? getBorderAnchor(d1, def) : [def.capXY[0] - 40, def.capXY[1]];
const p2 = d2 ? getBorderAnchor(d2, def) : [def.capXY[0] + 40, def.capXY[1]];
const vx = shortestWrappedDeltaX(p1[0], p2[0]);
const vy = p2[1] - p1[1];
const len = Math.hypot(vx, vy) || 1;
const nx = vx / len;
const ny = vy / len;
const angle = Math.atan2(vy, vx);
let minP = Infinity, maxP = -Infinity;
for (let i = 0; i < mainPoly.length; i++) {
const proj = (mainPoly[i][0] - b.minX) * nx + (mainPoly[i][1] - b.minY) * ny;
if (proj < minP) minP = proj;
if (proj > maxP) maxP = proj;
}
const splitP = minP + (maxP - minP) * s1;
ctx.save();
if (def._polyPaths && def._polyPaths[mainIdx]) {
ctx.clip(def._polyPaths[mainIdx]);
} else {
ctx.beginPath();
mainPoly.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
ctx.closePath();
ctx.clip();
}
ctx.save();
ctx.translate(b.minX, b.minY);
ctx.rotate(angle);
ctx.beginPath();
ctx.rect(minP - 80, -400, splitP - minP + 80, 800);
ctx.clip();
ctx.rotate(-angle);
ctx.translate(-b.minX, -b.minY);
ctx.globalAlpha = 0.52;
drawFlagSprite(ctx, o1, b.minX, b.minY, Math.max(10, b.w), Math.max(10, b.h));
ctx.restore();
ctx.save();
ctx.translate(b.minX, b.minY);
ctx.rotate(angle);
ctx.beginPath();
ctx.rect(splitP, -400, maxP - splitP + 80, 800);
ctx.clip();
ctx.rotate(-angle);
ctx.translate(-b.minX, -b.minY);
ctx.globalAlpha = 0.52;
drawFlagSprite(ctx, o2, b.minX, b.minY, Math.max(10, b.w), Math.max(10, b.h));
ctx.restore();
ctx.save();
ctx.translate(b.minX, b.minY);
ctx.rotate(angle);
ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
ctx.lineWidth = 1.6;
ctx.setLineDash([5, 3]);
ctx.lineDashOffset = -(ts * 0.015);
ctx.beginPath();
ctx.moveTo(splitP, -400);
ctx.lineTo(splitP, 400);
ctx.stroke();
ctx.restore();
ctx.restore();
if (def.polys.length > 1) {
const islandOwner = def.id === 'FR' || def.id === 'IT'
? (n.partition.owners.includes(state.playerId) ? state.playerId : o1)
: o1;
const otherPolys = def.polys.filter((_, idx) => idx !== mainIdx);
if (otherPolys.length) drawAnnexedFlagFill(ctx, islandOwner, otherPolys);
}
let z1x = 0, z1y = 0, z1n = 0, z2x = 0, z2y = 0, z2n = 0;
for (let i = 0; i < mainPoly.length; i++) {
const px = mainPoly[i][0], py = mainPoly[i][1];
const proj = (px - b.minX) * nx + (py - b.minY) * ny;
if (proj <= splitP) { z1x += px; z1y += py; z1n++; }
else { z2x += px; z2y += py; z2n++; }
}
const c1 = z1n ? [z1x / z1n, z1y / z1n] : [b.minX + b.w * 0.3, b.minY + b.h * 0.5];
const c2 = z2n ? [z2x / z2n, z2y / z2n] : [b.minX + b.w * 0.7, b.minY + b.h * 0.5];
drawFlagSprite(ctx, o1, c1[0] - 7, c1[1] - 4.5, 14, 9);
drawFlagSprite(ctx, o2, c2[0] - 7, c2[1] - 4.5, 14, 9);
}
function drawCivilWarZone(ctx, def, civilWar, ts) {
const b = def._mainBounds || def._bounds || getPolyBounds(def.polys);
const prog = clamp(typeof civilWar?.progress === 'number' ? civilWar.progress : 48, 5, 95);
const frac = Math.max(0.14, Math.min(0.88, prog / 100));
const splitX = b.maxX - b.w * frac;
const seed = (def.id.charCodeAt(0) * 31 + (def.id.charCodeAt(1) || 7)) * 0.13;
const amp = Math.min(b.w * 0.16, 14);
const buildFrontCurve = (c) => {
const steps = 7;
const y0 = b.minY - 12;
const y1 = b.maxY + 12;
const dy = (y1 - y0) / steps;
for (let i = 0; i <= steps; i++) {
const t = i / steps;
const yy = y0 + dy * i;
const wave = Math.sin(t * Math.PI * 2.3 + seed) * amp + Math.cos(t * Math.PI * 4.1 - seed) * (amp * 0.35);
const xx = splitX + wave;
if (i === 0) c.moveTo(xx, yy);
else c.lineTo(xx, yy);
}
};
ctx.save();
if (def._path) {
ctx.clip(def._path);
} else {
ctx.beginPath();
def.polys.forEach(poly => {
poly.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
ctx.closePath();
});
ctx.clip();
}
// Rebel-held organic sector
ctx.save();
ctx.beginPath();
buildFrontCurve(ctx);
ctx.lineTo(b.maxX + 32, b.maxY + 24);
ctx.lineTo(b.maxX + 32, b.minY - 24);
ctx.closePath();
ctx.clip();
ctx.fillStyle = 'rgba(239, 68, 68, 0.38)';
ctx.fillRect(b.minX - 10, b.minY - 10, b.w + 20, b.h + 20);
const pat = getWarHatchPattern(ctx, 'rgba(255, 159, 10, 0.72)');
if (pat) {
const shift = (ts * 0.028) % 10;
ctx.save();
ctx.translate(shift, 0);
ctx.fillStyle = pat;
ctx.fillRect(b.minX - 20, b.minY - 10, b.w + 40, b.h + 20);
ctx.restore();
}
ctx.restore();
// Glowing organic frontline curve
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
ctx.strokeStyle = 'rgba(255, 69, 58, 0.35)';
ctx.lineWidth = 4.5;
ctx.beginPath();
buildFrontCurve(ctx);
ctx.stroke();
ctx.strokeStyle = '#FF453A';
ctx.lineWidth = 1.9;
ctx.beginPath();
buildFrontCurve(ctx);
ctx.stroke();
ctx.restore();
const [cx, cy] = def.capXY;
const rebelX = Math.min(b.maxX - 8, Math.max(splitX + 8, cx + Math.max(10, b.w * 0.22)));
const rebelY = b.minY + b.h * 0.48;
ctx.save();
ctx.strokeStyle = 'rgba(255, 69, 58, 0.88)';
ctx.lineWidth = 1.65;
ctx.setLineDash([4, 3]);
ctx.lineDashOffset = (ts * 0.042);
ctx.beginPath();
ctx.moveTo(rebelX, rebelY);
ctx.lineTo(cx, cy);
ctx.stroke();
ctx.setLineDash([]);
const t1 = (ts * 0.00075) % 1;
drawEmojiSprite(ctx, '⚔️', rebelX + (cx - rebelX) * t1, rebelY + (cy - rebelY) * t1 - 3, 11.5);
drawEmojiSprite(ctx, '🔥', rebelX, rebelY, 11.5);
ctx.restore();
}
const _warFrontGeoCache = new Map();
const _liveWarBadges = [];
const _activeWarAnchors = [];
function hashWarSeed(str) {
let h = 2166136261;
const s = String(str || 'w');
for (let i = 0; i < s.length; i++) {
h ^= s.charCodeAt(i);
h = Math.imul(h, 16777619);
}
return ((h >>> 0) % 10000) / 10000;
}
function sampleCountryVertices(def, maxSamples = 110) {
const out = [];
if (!def || !Array.isArray(def.polys) || def.polys.length === 0) return out;
const mainPoly = def.polys[def._mainPolyIdx || 0] || def.polys[0];
const polysToScan = def.polys.length <= 3 ? def.polys : [mainPoly];
let totalPts = 0;
for (let p = 0; p < polysToScan.length; p++) totalPts += polysToScan[p].length;
const step = Math.max(1, Math.floor(totalPts / maxSamples));
for (let p = 0; p < polysToScan.length; p++) {
const poly = polysToScan[p];
for (let i = 0; i < poly.length; i += step) {
out.push(poly[i]);
}
}
return out;
}
function getWarEmpireTerrIdsSafe(nationId) {
if (typeof getEmpireDirectTerritories === 'function') {
const ids = getEmpireDirectTerritories(nationId);
if (ids && ids.length > 0) return ids;
}
return nationId ? [nationId] : [];
}
function sampleEmpireVertices(terrIds, maxTotal = 120) {
const out = [];
if (!Array.isArray(terrIds) || terrIds.length === 0) return out;
const perTerr = Math.max(18, Math.floor(maxTotal / terrIds.length));
for (let ti = 0; ti < terrIds.length; ti++) {
const def = COUNTRIES_MAP[terrIds[ti]];
if (!def) continue;
const pts = sampleCountryVertices(def, perTerr);
for (let pi = 0; pi < pts.length; pi++) {
out.push({ x: pts[pi][0], y: pts[pi][1], id: terrIds[ti] });
}
}
return out;
}
function getWarFrontGeometry(attDef, defDef, attTerrIds = null, defTerrIds = null) {
const aIds = Array.isArray(attTerrIds) && attTerrIds.length > 0 ? attTerrIds : getWarEmpireTerrIdsSafe(attDef.id);
const dIds = Array.isArray(defTerrIds) && defTerrIds.length > 0 ? defTerrIds : getWarEmpireTerrIdsSafe(defDef.id);
const key = `${attDef.id}:${aIds.join(',')}|${defDef.id}:${dIds.join(',')}`;
let geo = _warFrontGeoCache.get(key);
if (geo) return geo;

// Combined bounding box across ALL defending empire territories (base + annexed)
let ebMinX = Infinity, ebMinY = Infinity, ebMaxX = -Infinity, ebMaxY = -Infinity;
for (let di = 0; di < dIds.length; di++) {
const dObj = COUNTRIES_MAP[dIds[di]];
if (!dObj) continue;
const tb = dObj._mainBounds || dObj._bounds || getPolyBounds(dObj.polys);
if (!tb) continue;
if (tb.minX < ebMinX) ebMinX = tb.minX;
if (tb.minY < ebMinY) ebMinY = tb.minY;
if (tb.maxX > ebMaxX) ebMaxX = tb.maxX;
if (tb.maxY > ebMaxY) ebMaxY = tb.maxY;
}
const fallbackB = defDef._mainBounds || defDef._bounds || getPolyBounds(defDef.polys);
const b = Number.isFinite(ebMinX)
? { minX: ebMinX, minY: ebMinY, maxX: ebMaxX, maxY: ebMaxY, w: Math.max(4, ebMaxX - ebMinX), h: Math.max(4, ebMaxY - ebMinY) }
: fallbackB;

// Prebuild and cache unified Path2D clip mask for multi-territory defending empires
let empireClipPath = null;
if (dIds.length === 1 && defDef._path) {
empireClipPath = defDef._path;
} else if (typeof Path2D !== 'undefined') {
const clipPath = new Path2D();
let hasClipPolys = false;
for (let di = 0; di < dIds.length; di++) {
const td = COUNTRIES_MAP[dIds[di]];
if (!td || !Array.isArray(td.polys)) continue;
for (let pi = 0; pi < td.polys.length; pi++) {
const poly = td.polys[pi];
if (!poly || poly.length < 3) continue;
hasClipPolys = true;
for (let k = 0; k < poly.length; k++) {
if (k === 0) clipPath.moveTo(poly[k][0], poly[k][1]);
else clipPath.lineTo(poly[k][0], poly[k][1]);
}
clipPath.closePath();
}
}
if (hasClipPolys) empireClipPath = clipPath;
}

// Check if ANY territory in attacker empire shares a land border with ANY territory in defender empire
let isLandNeighbor = false;
for (let ai = 0; ai < aIds.length && !isLandNeighbor; ai++) {
const aObj = COUNTRIES_MAP[aIds[ai]];
if (!aObj || !Array.isArray(aObj.landNeighbors)) continue;
for (let di = 0; di < dIds.length; di++) {
if (aObj.landNeighbors.includes(dIds[di])) { isLandNeighbor = true; break; }
}
}

const rawAxBase = attDef.capXY[0], rawAyBase = attDef.capXY[1];
const rawDx = defDef.capXY[0], dy = defDef.capXY[1];
const dx = shortestWrappedTargetX(rawAxBase, rawDx);
const shiftDefX = dx - rawDx;

const attPts = sampleEmpireVertices(aIds, 160);
const defPts = sampleEmpireVertices(dIds, 180);
let bestDistSq = Infinity;
let bestAx = rawAxBase, bestAy = rawAyBase, bestDx = dx, bestDy = dy;
let stagingId = attDef.id;
let entryId = defDef.id;
let defMassSumX = 0, defMassSumY = 0;
for (let j = 0; j < defPts.length; j++) {
defMassSumX += defPts[j].x + shiftDefX;
defMassSumY += defPts[j].y;
}
for (let i = 0; i < attPts.length; i++) {
const ap = attPts[i];
for (let j = 0; j < defPts.length; j++) {
const dp = defPts[j];
const dpx = dp.x + shiftDefX;
const dpy = dp.y;
const dSq = (dpx - ap.x) * (dpx - ap.x) + (dpy - ap.y) * (dpy - ap.y);
if (dSq < bestDistSq) {
bestDistSq = dSq;
bestAx = ap.x;
bestAy = ap.y;
bestDx = dpx;
bestDy = dpy;
stagingId = ap.id;
entryId = dp.id;
}
}
}

// Launch operation vector from the attacker's closest controlled staging territory (including annexed provinces)
const stagingDef = COUNTRIES_MAP[stagingId] || attDef;
const ax = stagingDef.capXY ? stagingDef.capXY[0] : rawAxBase;
const ay = stagingDef.capXY ? stagingDef.capXY[1] : rawAyBase;

let borderX = (bestAx + bestDx) * 0.5;
let borderY = (bestAy + bestDy) * 0.5;
let launchX = bestAx;
let launchY = bestAy;
let entryX = bestDx;
let entryY = bestDy;
const borderPts = [];
if (isLandNeighbor && Number.isFinite(bestDistSq)) {
const minDist = Math.sqrt(bestDistSq);
const collectBorderPts = (pad) => {
const tSq = (minDist + pad) * (minDist + pad);
const pts = [];
let sumX = 0, sumY = 0;
for (let i = 0; i < attPts.length; i++) {
const ap = attPts[i];
for (let j = 0; j < defPts.length; j++) {
const dp = defPts[j];
const dpx = dp.x + shiftDefX;
const dpy = dp.y;
const dSq = (dpx - ap.x) * (dpx - ap.x) + (dpy - ap.y) * (dpy - ap.y);
if (dSq <= tSq) {
const mx = (ap.x + dpx) * 0.5;
const my = (ap.y + dpy) * 0.5;
pts.push({ x: mx, y: my });
sumX += mx;
sumY += my;
}
}
}
return { pts, sumX, sumY };
};
let collected = collectBorderPts(4.6);
if (collected.pts.length < 3) collected = collectBorderPts(8.5);
if (collected.pts.length > 0) {
// Deduplicate very close border samples so dense corners don't skew centroid/quantiles
for (let i = 0; i < collected.pts.length; i++) {
const p = collected.pts[i];
let dup = false;
for (let k = Math.max(0, borderPts.length - 12); k < borderPts.length; k++) {
const bp = borderPts[k];
if ((p.x - bp.x) * (p.x - bp.x) + (p.y - bp.y) * (p.y - bp.y) < 1.2) { dup = true; break; }
}
if (!dup) borderPts.push(p);
}
borderX = collected.sumX / collected.pts.length;
borderY = collected.sumY / collected.pts.length;
launchX = borderX;
launchY = borderY;
entryX = borderX;
entryY = borderY;
}
} else if (!isLandNeighbor) {
borderX = entryX;
borderY = entryY;
}

const defCenterX = (b.minX + b.maxX) * 0.5 + shiftDefX;
const defCenterY = (b.minY + b.maxY) * 0.5;
const defMassX = defPts.length > 0 ? (defMassSumX / defPts.length) : defCenterX;
const defMassY = defPts.length > 0 ? (defMassSumY / defPts.length) : defCenterY;
const targetCoreX = dx * 0.42 + defMassX * 0.38 + defCenterX * 0.20;
const targetCoreY = dy * 0.42 + defMassY * 0.38 + defCenterY * 0.20;
let vx = targetCoreX - entryX;
let vy = targetCoreY - entryY;
let len = Math.hypot(vx, vy);
if (len < 3) {
vx = dx - ax;
vy = dy - ay;
len = Math.hypot(vx, vy) || 1;
}
const nx = vx / len;
const ny = vy / len;
// Enforce consistent geographic perpendicular orientation:
// Sector A (sNorm = 0) is ALWAYS North (smaller Y) or West (smaller X for horizontal fronts),
// Sector C (sNorm = 1) is ALWAYS South (larger Y) or East (larger X).
let pxPerp = -ny;
let pyPerp = nx;
if (pyPerp < -0.18 || (Math.abs(pyPerp) <= 0.18 && pxPerp < 0)) {
pxPerp = -pxPerp;
pyPerp = -pyPerp;
}

// Gather all defending empire polygons to project accurately onto (proj, perp)
const defPolysAll = [];
let minP = Infinity, maxP = -Infinity;
let minPerp = Infinity, maxPerp = -Infinity;
for (let di = 0; di < dIds.length; di++) {
const dObj = COUNTRIES_MAP[dIds[di]];
if (!dObj || !Array.isArray(dObj.polys) || dObj.polys.length === 0) continue;
const polysToProj = dIds.length === 1
? [dObj.polys[dObj._mainPolyIdx || 0] || dObj.polys[0]]
: (dObj.polys.length <= 3 ? dObj.polys : [dObj.polys[dObj._mainPolyIdx || 0] || dObj.polys[0]]);
for (let pi = 0; pi < polysToProj.length; pi++) {
const poly = polysToProj[pi];
if (!poly || poly.length < 3) continue;
defPolysAll.push(poly);
for (let i = 0; i < poly.length; i++) {
const rx = poly[i][0] - b.minX;
const ry = poly[i][1] - b.minY;
const proj = rx * nx + ry * ny;
const perp = rx * pxPerp + ry * pyPerp;
if (proj < minP) minP = proj;
if (proj > maxP) maxP = proj;
if (perp < minPerp) minPerp = perp;
if (perp > maxPerp) maxPerp = perp;
}
}
}
if (!Number.isFinite(minP) || !Number.isFinite(maxP)) {
minP = 0; maxP = Math.max(10, b.w);
minPerp = -Math.max(10, b.h); maxPerp = Math.max(10, b.h);
}

const spanP = Math.max(4, maxP - minP);
const spanPerp = Math.max(4, maxPerp - minPerp);
const perpPad = Math.min(20, Math.max(5, spanPerp * 0.12));
const perpMin = minPerp - perpPad;
const perpMax = maxPerp + perpPad;
const entryLocalX = (entryX - shiftDefX) - b.minX;
const entryLocalY = entryY - b.minY;
const entryP = entryLocalX * nx + entryLocalY * ny;
const entryPerp = entryLocalX * pxPerp + entryLocalY * pyPerp;

// Build per-slice true geography profile (SLICES = 28 -> 29 frontline control points)
const SLICES = 28;
const slicePerp = new Float32Array(SLICES + 1);
const sliceLandMinP = new Float32Array(SLICES + 1);
const sliceLandMaxP = new Float32Array(SLICES + 1);
const sliceHasLand = new Uint8Array(SLICES + 1);
const perpRange = Math.max(4, perpMax - perpMin);
for (let i = 0; i <= SLICES; i++) {
slicePerp[i] = perpMin + (perpRange * i) / SLICES;
sliceLandMinP[i] = Infinity;
sliceLandMaxP[i] = -Infinity;
}
// Intersect every defending empire polygon edge with each perpendicular slice for exact land depth
for (let pi = 0; pi < defPolysAll.length; pi++) {
const poly = defPolysAll[pi];
const nPts = poly.length;
for (let k = 0; k < nPts; k++) {
const p0 = poly[k];
const p1 = poly[(k + 1) % nPts];
const r0x = p0[0] - b.minX, r0y = p0[1] - b.minY;
const r1x = p1[0] - b.minX, r1y = p1[1] - b.minY;
const proj0 = r0x * nx + r0y * ny;
const perp0 = r0x * pxPerp + r0y * pyPerp;
const proj1 = r1x * nx + r1y * ny;
const perp1 = r1x * pxPerp + r1y * pyPerp;
const loPerp = Math.min(perp0, perp1);
const hiPerp = Math.max(perp0, perp1);
const iStart = Math.max(0, Math.ceil(((loPerp - perpMin) / perpRange) * SLICES));
const iEnd = Math.min(SLICES, Math.floor(((hiPerp - perpMin) / perpRange) * SLICES));
const dPerpEdge = perp1 - perp0;
if (Math.abs(dPerpEdge) < 1e-5) {
const idxNear = Math.max(0, Math.min(SLICES, Math.round(((perp0 - perpMin) / perpRange) * SLICES)));
const mn = Math.min(proj0, proj1), mx = Math.max(proj0, proj1);
if (mn < sliceLandMinP[idxNear]) sliceLandMinP[idxNear] = mn;
if (mx > sliceLandMaxP[idxNear]) sliceLandMaxP[idxNear] = mx;
sliceHasLand[idxNear] = 1;
} else {
for (let si = iStart; si <= iEnd; si++) {
const tEdge = (slicePerp[si] - perp0) / dPerpEdge;
if (tEdge < -0.001 || tEdge > 1.001) continue;
const pCross = proj0 + (proj1 - proj0) * tEdge;
if (pCross < sliceLandMinP[si]) sliceLandMinP[si] = pCross;
if (pCross > sliceLandMaxP[si]) sliceLandMaxP[si] = pCross;
sliceHasLand[si] = 1;
}
}
}
}
let landMinIdx = SLICES, landMaxIdx = 0;
for (let i = 0; i <= SLICES; i++) {
if (sliceHasLand[i]) {
if (i < landMinIdx) landMinIdx = i;
if (i > landMaxIdx) landMaxIdx = i;
}
}
if (landMinIdx > landMaxIdx) { landMinIdx = 2; landMaxIdx = SLICES - 2; }
// Fill non-land padding slices from nearest valid land slice so curves remain smooth across margins
for (let i = 0; i <= SLICES; i++) {
if (!sliceHasLand[i]) {
const nearIdx = i < landMinIdx ? landMinIdx : (i > landMaxIdx ? landMaxIdx : Math.round((landMinIdx + landMaxIdx) * 0.5));
sliceLandMinP[i] = sliceHasLand[nearIdx] ? sliceLandMinP[nearIdx] : minP;
sliceLandMaxP[i] = sliceHasLand[nearIdx] ? sliceLandMaxP[nearIdx] : maxP;
}
}

// Compute realistic per-slice starting contour (border-hugging for land wars, curved coastal beachhead for amphibious)
const sliceStartP = new Float32Array(SLICES + 1);
const sliceEndP = new Float32Array(SLICES + 1);
const borderProjPts = [];
let borderMinPerp = minPerp;
let borderMaxPerp = maxPerp;
let borderMinIdx = landMinIdx;
let borderMaxIdx = landMaxIdx;
let hasBorderSpan = false;
if (isLandNeighbor && borderPts.length > 0) {
for (let i = 0; i < borderPts.length; i++) {
const bp = borderPts[i];
const lx = (bp.x - shiftDefX) - b.minX;
const ly = bp.y - b.minY;
borderProjPts.push({
x: bp.x,
y: bp.y,
proj: lx * nx + ly * ny,
perp: lx * pxPerp + ly * pyPerp
});
}
borderProjPts.sort((a, c) => a.perp - c.perp);
if (borderProjPts.length >= 2) {
borderMinPerp = borderProjPts[0].perp;
borderMaxPerp = borderProjPts[borderProjPts.length - 1].perp;
const rawMinIdx = Math.floor(((borderMinPerp - perpMin) / perpRange) * SLICES);
const rawMaxIdx = Math.ceil(((borderMaxPerp - perpMin) / perpRange) * SLICES);
borderMinIdx = Math.max(landMinIdx, Math.min(landMaxIdx, rawMinIdx));
borderMaxIdx = Math.max(landMinIdx, Math.min(landMaxIdx, rawMaxIdx));
if (borderMaxIdx - borderMinIdx < 2) {
const midB = Math.round((borderMinIdx + borderMaxIdx) * 0.5);
borderMinIdx = Math.max(landMinIdx, midB - 1);
borderMaxIdx = Math.min(landMaxIdx, midB + 1);
}
hasBorderSpan = (borderMaxPerp - borderMinPerp) < spanPerp * 0.78;
}
const borderBand = Math.max(4.5, Math.min(18, (borderMaxPerp - borderMinPerp) * 0.28 + 3.5));
for (let i = 0; i <= SLICES; i++) {
const pv = slicePerp[i];
let wSum = 0, pSum = 0, nearDist = Infinity, nearProj = entryP;
for (let k = 0; k < borderProjPts.length; k++) {
const bp = borderProjPts[k];
const d = Math.abs(bp.perp - pv);
if (d < nearDist) { nearDist = d; nearProj = bp.proj; }
if (d <= borderBand * 1.8) {
const w = 1 / (1 + (d / borderBand) * (d / borderBand) * 3.0);
wSum += w;
pSum += bp.proj * w;
}
}
if (wSum > 0 && nearDist <= borderBand) {
sliceStartP[i] = pSum / wSum;
} else {
// Outside the real shared border span: pull back decisively behind border so low-progress occupation radiates organically from the true border
const outDist = Math.max(0, nearDist - borderBand);
const pulledBack = nearProj - outDist * (hasBorderSpan ? 0.92 : 0.62);
sliceStartP[i] = hasBorderSpan ? Math.min(pulledBack, sliceLandMinP[i] - 1.5) : pulledBack;
}
}
} else {
// Amphibious / naval landing: curved semi-circular coastal beachhead radiating from (entryP, entryPerp)
for (let i = 0; i <= SLICES; i++) {
const dPerp = Math.abs(slicePerp[i] - entryPerp);
sliceStartP[i] = entryP - dPerp * 0.62;
}
}
// Smooth start contour gently (2 passes) while keeping land/border fidelity
for (let pass = 0; pass < 2; pass++) {
const tmp = Float32Array.from(sliceStartP);
for (let i = 1; i < SLICES; i++) {
sliceStartP[i] = tmp[i - 1] * 0.22 + tmp[i] * 0.56 + tmp[i + 1] * 0.22;
}
}
// Compute smooth far-edge envelope so progress=100% covers the full defending empire cleanly without step artifacts
for (let i = 0; i <= SLICES; i++) {
sliceEndP[i] = Math.max(sliceLandMaxP[i] + 2.5, sliceStartP[i] + Math.max(6, spanP * 0.18));
}
for (let pass = 0; pass < 3; pass++) {
const tmp = Float32Array.from(sliceEndP);
for (let i = 1; i < SLICES; i++) {
sliceEndP[i] = tmp[i - 1] * 0.25 + tmp[i] * 0.50 + tmp[i + 1] * 0.25;
}
}
for (let i = 0; i <= SLICES; i++) {
// Guarantee that at t -> 1 every land slice is completely covered
sliceEndP[i] = Math.max(sliceEndP[i], sliceLandMaxP[i] + 2.0, sliceStartP[i] + 4.5);
}

// Cache real North / Center / South border staging points (wrapped attacker coords) for flanking arrows
let borderNorthXY, borderCenterXY, borderSouthXY;
if (isLandNeighbor && borderProjPts.length >= 3) {
const idxN = Math.max(0, Math.min(borderProjPts.length - 1, Math.floor((borderProjPts.length - 1) * 0.16)));
const idxC = Math.max(0, Math.min(borderProjPts.length - 1, Math.floor((borderProjPts.length - 1) * 0.50)));
const idxS = Math.max(0, Math.min(borderProjPts.length - 1, Math.floor((borderProjPts.length - 1) * 0.84)));
borderNorthXY = [borderProjPts[idxN].x, borderProjPts[idxN].y];
borderCenterXY = [borderProjPts[idxC].x, borderProjPts[idxC].y];
borderSouthXY = [borderProjPts[idxS].x, borderProjPts[idxS].y];
borderX = borderCenterXY[0];
borderY = borderCenterXY[1];
} else {
const wingOff = Math.min(22, Math.max(6, spanPerp * 0.24));
const backOff = isLandNeighbor ? 2.5 : Math.min(18, Math.max(7, spanP * 0.18));
borderCenterXY = [entryX - nx * (isLandNeighbor ? 0 : backOff * 0.45), entryY - ny * (isLandNeighbor ? 0 : backOff * 0.45)];
borderNorthXY = [entryX - nx * backOff - pxPerp * wingOff, entryY - ny * backOff - pyPerp * wingOff];
borderSouthXY = [entryX - nx * backOff + pxPerp * wingOff, entryY - ny * backOff + pyPerp * wingOff];
}

let ctrlX = borderCenterXY[0];
let ctrlY = borderCenterXY[1];
if (!isLandNeighbor) {
const mx = (ax + entryX) * 0.5;
const my = (ay + entryY) * 0.5;
const chord = Math.hypot(entryX - ax, entryY - ay) || 1;
const bow = Math.min(34, chord * 0.16);
const bnx = -(entryY - ay) / chord;
const bny = (entryX - ax) / chord;
ctrlX = mx + bnx * (bny < 0 ? bow : -bow);
ctrlY = my + bny * (bny < 0 ? bow : -bow);
}

geo = {
isLandNeighbor,
stagingId,
entryId,
aIds,
dIds,
empireBounds: b,
empireClipPath,
ax, ay, dx, dy, shiftDefX,
borderX, borderY,
borderNorthXY, borderCenterXY, borderSouthXY,
launchX, launchY,
entryX, entryY,
ctrlX, ctrlY,
nx, ny, pxPerp, pyPerp,
angle: Math.atan2(ny, nx),
minP, maxP, minPerp, maxPerp,
spanP, spanPerp,
borderMinPerp, borderMaxPerp,
borderMinIdx, borderMaxIdx,
hasBorderSpan,
perpMin, perpMax,
entryP, entryPerp,
originX: b.minX,
originY: b.minY,
slices: SLICES,
slicePerp,
sliceStartP,
sliceEndP,
sliceLandMinP,
sliceLandMaxP,
sliceHasLand,
landMinIdx,
landMaxIdx
};
if (_warFrontGeoCache.size > 480) _warFrontGeoCache.clear();
_warFrontGeoCache.set(key, geo);
return geo;
}
function computeOrganicFrontOffset(sNorm, seed, localSpan, t) {
if (t <= 0) return 0;
// Subtle cartographic terrain-hugging contour (tapered smoothly at 0% and 100%)
const edgeTaper = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
const amp = Math.min(5.2, Math.max(0.9, localSpan * 0.062)) * (0.25 + 0.75 * edgeTaper);
const phase = seed * Math.PI * 2 + t * 1.45;
return (
Math.sin(sNorm * 4.4 + phase) * amp * 0.58 +
Math.sin(sNorm * 9.8 + phase * 1.4 + 1.1) * amp * 0.28 +
Math.cos(sNorm * 16.5 - phase * 0.9) * amp * 0.14
);
}
function computeWarFrontlineData(geo, progress, sectors = null, seed = 0.5, zeroFloor = false) {
const SLICES = geo.slices || 28;
const mapT = (val) => {
const raw = (val || 0) / 100;
if (zeroFloor) {
if (raw <= 0.005) return 0;
return Math.max(0.025, Math.min(0.975, raw));
}
return Math.max(0.03, Math.min(0.97, raw));
};
const baseT = mapT(progress);
const hasWings = Array.isArray(sectors) && sectors.length === 3;
const tA = hasWings ? mapT(sectors[0].control || 0) : baseT;
const tB = hasWings ? mapT(sectors[1].control || 0) : baseT;
const tC = hasWings ? mapT(sectors[2].control || 0) : baseT;

const lMin = geo.landMinIdx || 0;
const lMax = geo.landMaxIdx || SLICES;
const maxActiveT = Math.max(baseT, tA, tB, tC, 0);

// On large continental defenders with a localized shared land border (e.g. Belarus -> Russia),
// anchor Sectors A/B/C to the real shared-border corridor at low/mid progress and expand organically as occupation grows!
let effMin = lMin;
let effMax = lMax;
const useBorderCorridor = Boolean(geo.hasBorderSpan && geo.borderMaxIdx > geo.borderMinIdx);
if (useBorderCorridor) {
const bSpan = Math.max(2, geo.borderMaxIdx - geo.borderMinIdx);
const padSlices = Math.max(1, Math.round(bSpan * 0.22));
const tightMin = Math.max(lMin, geo.borderMinIdx - padSlices);
const tightMax = Math.min(lMax, geo.borderMaxIdx + padSlices);
const expand = Math.pow(Math.max(0, Math.min(1, maxActiveT / 0.85)), 1.55);
effMin = tightMin + (lMin - tightMin) * expand;
effMax = tightMax + (lMax - tightMax) * expand;
}
const effSpan = Math.max(1, effMax - effMin);

const ptsLocal = new Array(SLICES + 1);
let minFrontP = Infinity;

for (let i = 0; i <= SLICES; i++) {
const landNorm = Math.max(0, Math.min(1, (i - effMin) / effSpan));
let localT = baseT;
if (hasWings) {
if (landNorm <= 0.18) {
localT = tA;
} else if (landNorm <= 0.5) {
const u = (landNorm - 0.18) / 0.32;
const smooth = u * u * (3 - 2 * u);
localT = tA + (tB - tA) * smooth;
} else if (landNorm <= 0.82) {
const u = (landNorm - 0.5) / 0.32;
const smooth = u * u * (3 - 2 * u);
localT = tB + (tC - tB) * smooth;
} else {
localT = tC;
}
}
// Smooth lateral falloff outside the active border theater corridor so small counter-invasions never stretch across an entire continent
if (useBorderCorridor && maxActiveT < 0.85) {
const distOut = i < effMin ? (effMin - i) : (i > effMax ? (i - effMax) : 0);
if (distOut > 0) {
const fadeWidth = Math.max(1.8, effSpan * 0.42);
const uFade = Math.max(0, 1 - distOut / fadeWidth);
localT *= (uFade * uFade * (3 - 2 * uFade));
}
}

const startP = geo.sliceStartP[i];
const endP = geo.sliceEndP[i];
const localSpan = Math.max(4, endP - startP);
let frontP;
if (localT <= 0.004) {
// Keep inactive slices tightly tucked right behind the border (constant 1.6px, never scaled by huge continental span!)
frontP = startP - 1.6;
} else {
// Progressive non-linear depth curve for huge continental empires so 14% creates a proportional regional salient instead of crossing Moscow!
const giantBlend = Math.min(1, Math.max(0, (localSpan - 85) / 145));
const curvedT = Math.pow(localT, 1 + 0.58 * giantBlend);
const wave = computeOrganicFrontOffset(i / SLICES, seed, Math.min(localSpan, 130), curvedT);
frontP = startP + localSpan * curvedT + wave;
}
if (frontP < minFrontP) minFrontP = frontP;
const pv = geo.slicePerp[i];
const lx = geo.originX + frontP * geo.nx + pv * geo.pxPerp;
const ly = geo.originY + frontP * geo.ny + pv * geo.pyPerp;
const secIdx = landNorm < 0.34 ? 0 : (landNorm <= 0.66 ? 1 : 2);
const active = !zeroFloor || localT > 0.005;
const onLand = localT > 0.005 && Boolean(geo.sliceHasLand[i]) && frontP >= (geo.sliceLandMinP[i] - 3.5) && frontP <= (geo.sliceLandMaxP[i] + 3.5);
ptsLocal[i] = { x: lx, y: ly, p: frontP, perp: pv, nx: geo.nx, ny: geo.ny, secIdx, onLand, active, t: localT };
}

// Compute smooth per-vertex outward normal (pointing toward defender side, dot(n, geo.n) >= 0)
for (let i = 0; i <= SLICES; i++) {
const pPrev = ptsLocal[Math.max(0, i - 1)];
const pNext = ptsLocal[Math.min(SLICES, i + 1)];
const tx = pNext.x - pPrev.x;
const ty = pNext.y - pPrev.y;
const tLen = Math.hypot(tx, ty) || 1;
let nvx = -ty / tLen;
let nvy = tx / tLen;
if (nvx * geo.nx + nvy * geo.ny < 0) {
nvx = -nvx;
nvy = -nvy;
}
ptsLocal[i].nx = nvx;
ptsLocal[i].ny = nvy;
}

// Pick exact on-curve, land-clamped anchor points for Sector A (North), Center B, Sector C (South) within active theater corridor
const pickAnchor = (targetLandNorm, fallbackIdx) => {
const targetIdx = Math.max(0, Math.min(SLICES, Math.round(effMin + effSpan * targetLandNorm)));
let bestIdx = -1;
let bestScore = Infinity;
for (let i = 0; i <= SLICES; i++) {
if (!ptsLocal[i].onLand) continue;
const d = Math.abs(i - targetIdx);
if (d < bestScore) { bestScore = d; bestIdx = i; }
}
if (bestIdx < 0) {
bestIdx = Math.max(lMin, Math.min(lMax, Math.round(fallbackIdx)));
const pt = ptsLocal[bestIdx];
const clampedP = Math.max(geo.sliceLandMinP[bestIdx], Math.min(geo.sliceLandMaxP[bestIdx], pt.p));
const lx = geo.originX + clampedP * geo.nx + pt.perp * geo.pxPerp;
const ly = geo.originY + clampedP * geo.ny + pt.perp * geo.pyPerp;
return { x: lx + geo.shiftDefX, y: ly, lx, ly, nx: pt.nx, ny: pt.ny, sliceIdx: bestIdx, t: pt.t };
}
const pt = ptsLocal[bestIdx];
return { x: pt.x + geo.shiftDefX, y: pt.y, lx: pt.x, ly: pt.y, nx: pt.nx, ny: pt.ny, sliceIdx: bestIdx, t: pt.t };
};

const ptA = pickAnchor(0.20, Math.round(effMin + effSpan * 0.22));
const ptB = pickAnchor(0.50, Math.round(effMin + effSpan * 0.50));
const ptC = pickAnchor(0.80, Math.round(effMin + effSpan * 0.78));

// Precompute segment lengths & static Path2D geometry once per war state update (0 per-frame hypot/path rebuilds)
const segLens = new Float32Array(SLICES);
for (let i = 1; i <= SLICES; i++) {
segLens[i - 1] = Math.hypot(ptsLocal[i].x - ptsLocal[i - 1].x, ptsLocal[i].y - ptsLocal[i - 1].y);
}
let centerPath = null;
let occClipPath = null;
if (HAS_PATH2D) {
centerPath = new Path2D();
let penDown = false;
for (let i = 0; i <= SLICES; i++) {
const segVisible = !zeroFloor || ptsLocal[i].active || (i > 0 && ptsLocal[i - 1].active) || (i < SLICES && ptsLocal[i + 1].active);
if (!segVisible) {
penDown = false;
continue;
}
if (!penDown) {
centerPath.moveTo(ptsLocal[i].x, ptsLocal[i].y);
penDown = true;
} else {
centerPath.lineTo(ptsLocal[i].x, ptsLocal[i].y);
}
}
const backP = Math.min(geo.minP, minFrontP) - 95;
const backTopX = geo.originX + backP * geo.nx + geo.perpMin * geo.pxPerp;
const backTopY = geo.originY + backP * geo.ny + geo.perpMin * geo.pyPerp;
const backBotX = geo.originX + backP * geo.nx + geo.perpMax * geo.pxPerp;
const backBotY = geo.originY + backP * geo.ny + geo.perpMax * geo.pyPerp;
occClipPath = new Path2D();
occClipPath.moveTo(backTopX, backTopY);
for (let i = 0; i <= SLICES; i++) occClipPath.lineTo(ptsLocal[i].x, ptsLocal[i].y);
occClipPath.lineTo(backBotX, backBotY);
occClipPath.closePath();
}

return { ptsLocal, segLens, centerPath, occClipPath, minFrontP, ptA, ptB, ptC, hasWings, tA, tB, tC, zeroFloor };
}
function getWarFrontLivePoint(geo, progress, sectors = null, seed = 0.5) {
const fd = computeWarFrontlineData(geo, progress, sectors, seed);
return { x: fd.ptB.x, y: fd.ptB.y, t: fd.ptB.t };
}
function getWarSectorFrontPoint(geo, sectorControl, sideSign, seed = 0.5) {
const fakeSectors = [
{ control: sideSign < 0 ? sectorControl : 30 },
{ control: sideSign === 0 ? sectorControl : 30 },
{ control: sideSign > 0 ? sectorControl : 30 }
];
const fd = computeWarFrontlineData(geo, sectorControl, fakeSectors, seed);
const pt = sideSign < 0 ? fd.ptA : sideSign > 0 ? fd.ptC : fd.ptB;
return { x: pt.x, y: pt.y, t: pt.t };
}
var _reusablePatMatrix = (typeof DOMMatrix !== 'undefined') ? new DOMMatrix() : null;
function setPatMatrixTranslateScale(pat, tx, ty, scale) {
if (!_reusablePatMatrix || !pat || typeof pat.setTransform !== 'function') return;
_reusablePatMatrix.a = scale;
_reusablePatMatrix.b = 0;
_reusablePatMatrix.c = 0;
_reusablePatMatrix.d = scale;
_reusablePatMatrix.e = tx;
_reusablePatMatrix.f = ty;
pat.setTransform(_reusablePatMatrix);
}
function setPatMatrixTranslateRotScale(pat, tx, ty, rad, scale) {
if (!_reusablePatMatrix || !pat || typeof pat.setTransform !== 'function') return;
const cs = Math.cos(rad) * scale;
const sn = Math.sin(rad) * scale;
_reusablePatMatrix.a = cs;
_reusablePatMatrix.b = sn;
_reusablePatMatrix.c = -sn;
_reusablePatMatrix.d = cs;
_reusablePatMatrix.e = tx;
_reusablePatMatrix.f = ty;
pat.setTransform(_reusablePatMatrix);
}
function drawAdvancingWarZone(ctx, attDef, defDef, progress, isPlayerAtt, isAIvsAI, ts, fastMode = false, warId = '', px = 1, sectors = null, attTerrIds = null, defTerrIds = null, precomputedFront = null, tacState = null) {
const geo = getWarFrontGeometry(attDef, defDef, attTerrIds, defTerrIds);
const dIds = geo.dIds || [defDef.id];
if (fastMode) {
ctx.fillStyle = isAIvsAI ? 'rgba(255, 159, 10, 0.22)' : isPlayerAtt ? 'rgba(10, 132, 255, 0.26)' : 'rgba(255, 69, 58, 0.28)';
if (geo.empireClipPath) {
ctx.fill(geo.empireClipPath);
} else {
for (let di = 0; di < dIds.length; di++) {
const td = COUNTRIES_MAP[dIds[di]];
if (td && td._path) ctx.fill(td._path);
}
}
return;
}
const b = geo.empireBounds || defDef._mainBounds || defDef._bounds || getPolyBounds(defDef.polys);
const seed = hashWarSeed(warId || `${attDef.id}_${defDef.id}`);
const fd = precomputedFront || computeWarFrontlineData(geo, progress, sectors, seed);
const pts = fd.ptsLocal;
const nPts = pts.length;

ctx.save();
// Clip to ALL territories belonging to the defending empire using prebuilt Path2D
if (geo.empireClipPath) {
ctx.clip(geo.empireClipPath);
} else if (dIds.length === 1 && defDef._path) {
ctx.clip(defDef._path);
} else {
ctx.beginPath();
for (let di = 0; di < dIds.length; di++) {
const td = COUNTRIES_MAP[dIds[di]];
if (!td || !Array.isArray(td.polys)) continue;
for (let pi = 0; pi < td.polys.length; pi++) {
const poly = td.polys[pi];
for (let k = 0; k < poly.length; k++) {
if (k === 0) ctx.moveTo(poly[k][0], poly[k][1]);
else ctx.lineTo(poly[k][0], poly[k][1]);
}
ctx.closePath();
}
}
ctx.clip();
}

// 1. Occupied territory tint + animated diagonal hatch clipped behind the curved frontline
ctx.save();
if (fd.occClipPath) {
ctx.clip(fd.occClipPath);
} else {
const backP = Math.min(geo.minP, fd.minFrontP) - 95;
const backTopX = geo.originX + backP * geo.nx + geo.perpMin * geo.pxPerp;
const backTopY = geo.originY + backP * geo.ny + geo.perpMin * geo.pyPerp;
const backBotX = geo.originX + backP * geo.nx + geo.perpMax * geo.pxPerp;
const backBotY = geo.originY + backP * geo.ny + geo.perpMax * geo.pyPerp;
ctx.beginPath();
ctx.moveTo(backTopX, backTopY);
for (let i = 0; i < nPts; i++) ctx.lineTo(pts[i].x, pts[i].y);
ctx.lineTo(backBotX, backBotY);
ctx.closePath();
ctx.clip();
}
const zoneTint = isAIvsAI ? 'rgba(255, 159, 10, 0.22)' : isPlayerAtt ? 'rgba(14, 165, 233, 0.26)' : 'rgba(244, 63, 94, 0.28)';
const hatchColor = isAIvsAI ? 'rgba(255, 179, 64, 0.50)' : isPlayerAtt ? 'rgba(125, 211, 252, 0.56)' : 'rgba(253, 164, 175, 0.58)';
ctx.fillStyle = zoneTint;
ctx.fillRect(b.minX - 10, b.minY - 10, b.w + 20, b.h + 20);
const pat = getWarHatchPattern(ctx, hatchColor);
if (pat) {
const screenRatio = Math.max(0.08, Math.min(1.6, px));
if (_reusablePatMatrix && typeof pat.setTransform === 'function') {
const shift = ((ts * 0.012) % 10) * screenRatio;
setPatMatrixTranslateScale(pat, shift, 0, screenRatio);
}
ctx.fillStyle = pat;
ctx.fillRect(b.minX - 12, b.minY - 12, b.w + 24, b.h + 24);
}
// Subtle dark tactical depth bevel right behind the advancing frontline inside the occupied zone
ctx.strokeStyle = isAIvsAI ? 'rgba(245, 158, 11, 0.34)' : isPlayerAtt ? 'rgba(14, 165, 233, 0.42)' : 'rgba(225, 29, 72, 0.44)';
ctx.lineWidth = Math.max(1.8, 7.5 * px);
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
if (fd.centerPath) {
ctx.stroke(fd.centerPath);
} else {
ctx.beginPath();
for (let i = 0; i < nPts; i++) {
if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
else ctx.lineTo(pts[i].x, pts[i].y);
}
ctx.stroke();
}
ctx.restore();

// 2. Dual-side opposing military staff frontline (Attacker line + No-Man's-Land + Defender line + pressure chevrons)
ctx.save();
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
const pulse = 0.76 + Math.sin(ts * 0.0048 + seed * 6) * 0.22;
const attCore = isAIvsAI ? '#FBBF24' : isPlayerAtt ? '#38BDF8' : '#FB7185';
const defCore = isAIvsAI ? 'rgba(253, 230, 138, 0.72)' : isPlayerAtt ? 'rgba(253, 164, 175, 0.86)' : 'rgba(125, 211, 252, 0.86)';
const edgeGlow = isAIvsAI
? `rgba(251, 191, 36, ${0.30 * pulse})`
: isPlayerAtt
? `rgba(56, 189, 248, ${0.36 * pulse})`
: `rgba(251, 113, 133, ${0.38 * pulse})`;

// Soft operational glow + dark no-man's-land contrast backing
if (fd.centerPath) {
ctx.strokeStyle = edgeGlow;
ctx.lineWidth = Math.max(1.4, 5.4 * px);
ctx.stroke(fd.centerPath);
ctx.strokeStyle = 'rgba(7, 11, 22, 0.74)';
ctx.lineWidth = Math.max(1.0, 3.3 * px);
ctx.stroke(fd.centerPath);
} else {
ctx.beginPath();
for (let i = 0; i < nPts; i++) {
if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
else ctx.lineTo(pts[i].x, pts[i].y);
}
ctx.strokeStyle = edgeGlow;
ctx.lineWidth = Math.max(1.4, 5.4 * px);
ctx.stroke();
ctx.strokeStyle = 'rgba(7, 11, 22, 0.74)';
ctx.lineWidth = Math.max(1.0, 3.3 * px);
ctx.stroke();
}

// Offset separation between opposing frontlines (scales cleanly with zoom)
const sep = Math.max(0.45, 1.15 * px);
const hasWings = Array.isArray(sectors) && sectors.length === 3;
const isEncircled = Boolean(tacState && tacState.encirclementActive);

// 2a. Defender opposing defense line (crisp dashed line on defender side +sep; only along active front slices)
const isPtVisible = (idx) => !fd.zeroFloor || pts[idx].active || (idx > 0 && pts[idx - 1].active) || (idx < nPts - 1 && pts[idx + 1].active);
ctx.beginPath();
let defPen = false;
for (let i = 0; i < nPts; i++) {
if (!isPtVisible(i)) { defPen = false; continue; }
const p = pts[i];
const dxPt = p.x + p.nx * sep;
const dyPt = p.y + p.ny * sep;
if (!defPen) { ctx.moveTo(dxPt, dyPt); defPen = true; }
else ctx.lineTo(dxPt, dyPt);
}
ctx.strokeStyle = defCore;
ctx.lineWidth = Math.max(0.55, 1.15 * px);
_DASH_2[0] = 3.2 * px;
_DASH_2[1] = 2.6 * px;
ctx.setLineDash(_DASH_2);
ctx.stroke();
ctx.setLineDash(_DASH_EMPTY);

// 2b. Attacker forward line (drawn per sector status so breached wings pulse crimson & encirclements gleam gold)
if (hasWings) {
for (let sIdx = 0; sIdx < 3; sIdx++) {
const sec = sectors[sIdx];
const isPushed = Boolean(sec.breached) || (isPlayerAtt ? sec.lastDelta <= -5 : sec.lastDelta >= 5);
const segColor = isPushed
? '#FF453A'
: (isEncircled && sIdx !== 1)
? '#FBBF24'
: (sec.playerOrder === 'exploit' ? '#FBBF24' : attCore);
let started = false;
let penOn = false;
ctx.beginPath();
for (let i = 0; i < nPts; i++) {
if (!isPtVisible(i)) { penOn = false; continue; }
const p = pts[i];
const prevSame = i > 0 && pts[i - 1].secIdx === sIdx;
const currSame = p.secIdx === sIdx;
const nextSame = i < nPts - 1 && pts[i + 1].secIdx === sIdx;
if (currSame || prevSame || nextSame) {
const axPt = p.x - p.nx * sep;
const ayPt = p.y - p.ny * sep;
if (!penOn) { ctx.moveTo(axPt, ayPt); penOn = true; started = true; }
else ctx.lineTo(axPt, ayPt);
} else {
penOn = false;
}
}
if (started) {
ctx.strokeStyle = segColor;
ctx.lineWidth = Math.max(0.75, (isPushed ? 2.15 : 1.75) * px);
ctx.stroke();
}
}
} else {
ctx.beginPath();
let attPen = false;
for (let i = 0; i < nPts; i++) {
if (!isPtVisible(i)) { attPen = false; continue; }
const p = pts[i];
const axPt = p.x - p.nx * sep;
const ayPt = p.y - p.ny * sep;
if (!attPen) { ctx.moveTo(axPt, ayPt); attPen = true; }
else ctx.lineTo(axPt, ayPt);
}
ctx.strokeStyle = attCore;
ctx.lineWidth = Math.max(0.7, 1.65 * px);
ctx.stroke();
}

// 2c. Directional combat pressure ticks / chevrons spaced evenly in world arc length along active frontline segments
const tickStep = Math.max(3.5, (isAIvsAI ? 19 : 14.5) * px);
const tickSize = Math.max(1.1, (isAIvsAI ? 2.8 : 3.4) * px);
const segLens = fd.segLens;
let accDist = tickStep * 0.45;
for (let i = 1; i < nPts; i++) {
const p0 = pts[i - 1];
const p1 = pts[i];
if (fd.zeroFloor && !p0.active && !p1.active) { accDist = tickStep * 0.45; continue; }
const segLen = segLens ? segLens[i - 1] : Math.hypot(p1.x - p0.x, p1.y - p0.y);
if (segLen < 0.05) continue;
accDist += segLen;
while (accDist >= tickStep) {
accDist -= tickStep;
const frac = 1 - (accDist / segLen);
const mx = p0.x + (p1.x - p0.x) * frac;
const my = p0.y + (p1.y - p0.y) * frac;
const mnx = p0.nx + (p1.nx - p0.nx) * frac;
const mny = p0.ny + (p1.ny - p0.ny) * frac;
const mnLen = Math.hypot(mnx, mny) || 1;
const fnx = mnx / mnLen;
const fny = mny / mnLen;
const ftx = -fny;
const fty = fnx;
const sIdx = p1.secIdx;
const sec = hasWings ? sectors[sIdx] : null;
const isPushed = sec ? (Boolean(sec.breached) || (isPlayerAtt ? sec.lastDelta <= -5 : sec.lastDelta >= 5)) : false;
const isHold = sec ? (sec.playerOrder === 'hold' && !isPushed) : false;

if (isHold) {
ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
ctx.lineWidth = Math.max(0.55, 1.15 * px);
ctx.beginPath();
ctx.moveTo(mx - fnx * (sep + tickSize * 0.55), my - fny * (sep + tickSize * 0.55));
ctx.lineTo(mx + fnx * (sep + tickSize * 0.25), my + fny * (sep + tickSize * 0.25));
ctx.stroke();
} else {
const dir = isPushed ? -1 : 1;
const baseOff = dir * sep;
const tipOff = dir * (sep + tickSize * 1.15);
const halfBase = tickSize * 0.58;
const bx = mx + fnx * baseOff;
const by = my + fny * baseOff;
const tipX = mx + fnx * tipOff;
const tipY = my + fny * tipOff;
ctx.fillStyle = isPushed
? '#FF453A'
: (sec && (sec.playerOrder === 'exploit' || (isEncircled && sIdx !== 1)))
? '#FBBF24'
: attCore;
ctx.beginPath();
ctx.moveTo(tipX, tipY);
ctx.lineTo(bx + ftx * halfBase, by + fty * halfBase);
ctx.lineTo(bx - ftx * halfBase, by - fty * halfBase);
ctx.closePath();
ctx.fill();
}
}
}
ctx.restore();
ctx.restore();
}
function drawVectorWarIcon(ctx, kind, cx, cy, sz, color, angle = 0) {
const r = sz * 0.5;
ctx.save();
ctx.translate(cx, cy);
if (angle) ctx.rotate(angle);
ctx.strokeStyle = color;
ctx.fillStyle = color;
ctx.lineWidth = Math.max(0.6, sz * 0.14);
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
if (kind === 'crate') {
const hw = r * 0.86, hh = r * 0.76;
ctx.beginPath();
ctx.rect(-hw, -hh, hw * 2, hh * 2);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(-hw, -hh * 0.22);
ctx.lineTo(hw, -hh * 0.22);
ctx.moveTo(0, -hh * 0.22);
ctx.lineTo(0, hh);
ctx.stroke();
} else if (kind === 'blitz') {
ctx.beginPath();
ctx.moveTo(r * 0.18, -r * 0.88);
ctx.lineTo(-r * 0.55, r * 0.08);
ctx.lineTo(r * 0.04, r * 0.08);
ctx.lineTo(-r * 0.22, r * 0.88);
ctx.lineTo(r * 0.58, -r * 0.12);
ctx.lineTo(-r * 0.02, -r * 0.12);
ctx.closePath();
ctx.fill();
} else if (kind === 'attrition') {
ctx.beginPath();
ctx.moveTo(0, -r * 0.86);
ctx.lineTo(r * 0.74, -r * 0.48);
ctx.lineTo(r * 0.62, r * 0.25);
ctx.quadraticCurveTo(0, r * 0.92, 0, r * 0.92);
ctx.quadraticCurveTo(0, r * 0.92, -r * 0.62, r * 0.25);
ctx.lineTo(-r * 0.74, -r * 0.48);
ctx.closePath();
ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, -r * 0.45);
ctx.lineTo(0, r * 0.48);
ctx.stroke();
} else if (kind === 'strikes') {
ctx.beginPath();
ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(-r * 0.92, 0); ctx.lineTo(-r * 0.35, 0);
ctx.moveTo(r * 0.35, 0); ctx.lineTo(r * 0.92, 0);
ctx.moveTo(0, -r * 0.92); ctx.lineTo(0, -r * 0.35);
ctx.moveTo(0, r * 0.35); ctx.lineTo(0, r * 0.92);
ctx.stroke();
ctx.beginPath();
ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
ctx.fill();
} else if (kind === 'missile') {
ctx.beginPath();
ctx.moveTo(r * 0.95, 0);
ctx.lineTo(r * 0.25, -r * 0.36);
ctx.lineTo(-r * 0.72, -r * 0.30);
ctx.lineTo(-r * 0.92, -r * 0.66);
ctx.lineTo(-r * 0.56, 0);
ctx.lineTo(-r * 0.92, r * 0.66);
ctx.lineTo(-r * 0.72, r * 0.30);
ctx.lineTo(r * 0.25, r * 0.36);
ctx.closePath();
ctx.fill();
} else if (kind === 'anchor') {
ctx.beginPath();
ctx.arc(0, -r * 0.58, r * 0.22, 0, Math.PI * 2);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(0, -r * 0.36); ctx.lineTo(0, r * 0.78);
ctx.moveTo(-r * 0.46, -r * 0.10); ctx.lineTo(r * 0.46, -r * 0.10);
ctx.moveTo(-r * 0.68, r * 0.28);
ctx.quadraticCurveTo(0, r * 0.96, r * 0.68, r * 0.28);
ctx.stroke();
} else if (kind === 'blocked') {
ctx.beginPath();
ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
ctx.stroke();
ctx.beginPath();
ctx.moveTo(-r * 0.52, r * 0.52);
ctx.lineTo(r * 0.52, -r * 0.52);
ctx.stroke();
} else {
// balanced / crossed swords
ctx.beginPath();
ctx.moveTo(-r * 0.72, r * 0.72); ctx.lineTo(r * 0.72, -r * 0.72);
ctx.moveTo(r * 0.72, r * 0.72); ctx.lineTo(-r * 0.72, -r * 0.72);
ctx.moveTo(-r * 0.42, r * 0.14); ctx.lineTo(-r * 0.14, r * 0.42);
ctx.moveTo(r * 0.42, r * 0.14); ctx.lineTo(r * 0.14, r * 0.42);
ctx.stroke();
}
ctx.restore();
}
function isPointNearWarFront(x, y, radiusLogical) {
const rSq = radiusLogical * radiusLogical;
for (let i = 0; i < _activeWarAnchors.length; i++) {
const a = _activeWarAnchors[i];
const dx = shortestWrappedTargetX(x, a.x) - x;
const dy = a.y - y;
if (dx * dx + dy * dy <= rSq) return true;
}
return false;
}
function hitTestWarBadge(lx, ly, extraPad = 0) {
for (let i = _liveWarBadges.length - 1; i >= 0; i--) {
const b = _liveWarBadges[i];
const dx = Math.abs(shortestWrappedTargetX(lx, b.cx) - lx);
const dy = Math.abs(ly - b.cy);
if (dx <= b.hw + extraPad && dy <= b.hh + extraPad) {
return b;
}
}
return null;
}
const _WAR_FLANK_INDICES = [0, 2];
function drawUnifiedWarCapsule(ctx, badge, px, isHovered, isSelected) {
const cssW = badge.cssW || 134;
const cssH = badge.cssH || 47;
const w = badge.w;
const h = badge.h;
const x = badge.cx - w * 0.5;
const y = badge.cy - h * 0.5;
const sup = badge.sup;
const airSup = typeof badge.airSup === 'number' ? badge.airSup : 50;
const pOrg = typeof badge.playerOrg === 'number' ? badge.playerOrg : 85;
const hasSectors = Array.isArray(badge.sectors) && badge.sectors.length === 3;
const s0 = hasSectors ? badge.sectors[0] : null;
const s1 = hasSectors ? badge.sectors[1] : null;
const s2 = hasSectors ? badge.sectors[2] : null;
const c0 = s0 ? Math.round(s0.control || 0) : badge.progress;
const c1 = s1 ? Math.round(s1.control || 0) : badge.progress;
const c2 = s2 ? Math.round(s2.control || 0) : badge.progress;
const e0 = s0 && s0.encircled ? 1 : 0;
const e1 = s1 && s1.encircled ? 1 : 0;
const e2 = s2 && s2.encircled ? 1 : 0;
const b0 = s0 && (s0.breached || s0.playerEncircled) ? 1 : 0;
const b1 = s1 && (s1.breached || s1.playerEncircled) ? 1 : 0;
const b2 = s2 && (s2.breached || s2.playerEncircled) ? 1 : 0;
const anyBreach = (b0 || b1 || b2) ? 1 : 0;
const pSignedProg = Math.round(badge.isPlayerAtt ? (badge.progress || 0) : -(badge.progress || 0));
const isHomelandInvaded = Boolean(badge.isPlayerAtt && (pSignedProg < 0 || c0 < 0 || c1 < 0 || c2 < 0));
const capKey = `wcap2|${cssW}x${cssH}|${pSignedProg}|${sup}|${badge.supplyBlocked ? 1 : 0}|${airSup}|${pOrg}|${badge.encirclementActive ? 1 : 0}|${anyBreach}|${isHomelandInvaded ? 1 : 0}|${badge.posture}|${badge.isPlayerAtt ? 1 : 0}|${isHovered ? 1 : 0}|${isSelected ? 1 : 0}|${c0},${e0},${b0}|${c1},${e1},${b1}|${c2},${e2},${b2}`;
const spr = getCachedDynamicBadge(capKey, cssW, cssH, (c, bw, bh) => {
const supCol = sup >= 70 ? '#30D158' : sup >= 35 ? '#FF9F0A' : '#FF453A';
const airCol = airSup >= 65 ? '#38BDF8' : airSup <= 35 ? '#FB7185' : '#FBBF24';
const orgCol = pOrg >= 65 ? '#34D399' : pOrg >= 35 ? '#FBBF24' : '#FB7185';
const borderCol = isSelected
? '#FACC15'
: (isHomelandInvaded || anyBreach)
? '#FB7185'
: badge.encirclementActive
? '#FBBF24'
: isHovered
? '#7DD3FC'
: pSignedProg >= 0
? 'rgba(56, 189, 248, 0.82)'
: 'rgba(251, 113, 133, 0.85)';
const padX = 7;
drawRoundedCapsule(c, 1, 1, bw - 2, bh - 2, 7);
c.fillStyle = isSelected ? 'rgba(12, 22, 42, 0.96)' : 'rgba(8, 13, 25, 0.93)';
c.fill();
c.strokeStyle = borderCol;
c.lineWidth = isSelected || isHovered || badge.encirclementActive || anyBreach || isHomelandInvaded ? 1.65 : 1.15;
c.stroke();

// Row 1: Posture icon | Signed Front % | Invaded/Breach/Auto-Encirclement tag | Air Superiority %
const row1Y = 9.5;
const postureCol = badge.posture === 'blitz' ? '#FACC15' : badge.posture === 'strikes' ? '#F97316' : badge.posture === 'attrition' ? '#34D399' : '#38BDF8';
drawVectorWarIcon(c, badge.posture, padX + 4.5, row1Y, 9.0, postureCol);
c.font = `800 9.0px ${SF_FONT}`;
c.textAlign = 'left';
c.textBaseline = 'middle';
c.fillStyle = pSignedProg < 0 ? '#FDA4AF' : '#7DD3FC';
c.fillText(pSignedProg > 0 ? `+${pSignedProg}%` : `${pSignedProg}%`, padX + 11.8, row1Y + 0.3);

if (isHomelandInvaded) {
const brX = bw * 0.5 + 3;
c.fillStyle = 'rgba(225, 29, 72, 0.36)';
drawRoundedCapsule(c, brX - 15, row1Y - 5.2, 30, 10.4, 4);
c.fill();
c.font = `800 6.9px ${SF_FONT}`;
c.textAlign = 'center';
c.fillStyle = '#FECDD3';
c.fillText('ENVAHI', brX, row1Y + 0.3);
} else if (anyBreach) {
const brX = bw * 0.5 + 2;
c.fillStyle = 'rgba(244, 63, 94, 0.28)';
drawRoundedCapsule(c, brX - 13, row1Y - 5.2, 26, 10.4, 4);
c.fill();
c.font = `800 7.2px ${SF_FONT}`;
c.textAlign = 'center';
c.fillStyle = '#FECDD3';
c.fillText('BRÈCHE', brX, row1Y + 0.3);
} else if (badge.encirclementActive) {
const encX = bw * 0.5 + 2;
c.fillStyle = 'rgba(251, 191, 36, 0.22)';
drawRoundedCapsule(c, encX - 12, row1Y - 5.2, 24, 10.4, 4);
c.fill();
c.font = `800 7.3px ${SF_FONT}`;
c.textAlign = 'center';
c.fillStyle = '#FDE68A';
c.fillText('ENC.', encX, row1Y + 0.3);
}

c.font = `700 8.2px ${SF_FONT}`;
c.textAlign = 'right';
c.fillStyle = airCol;
c.fillText(`AIR ${airSup}%`, bw - padX, row1Y + 0.3);

// Row 2: 3 bidirectional centered-border mini sector bars (A | B | C)
const row2Top = 17.2;
const secGap = 3.5;
const secW = (bw - padX * 2 - secGap * 2) / 3;
const secH = 10.5;
const secVals = [c0, c1, c2];
const secEncs = [e0, e1, e2];
const secBreaches = [b0, b1, b2];
const secCodes = ['A', 'B', 'C'];
for (let si = 0; si < 3; si++) {
const sx = padX + si * (secW + secGap);
const pSec = Math.round(badge.isPlayerAtt ? secVals[si] : -secVals[si]);
const onPlayerSoil = pSec < 0;
drawRoundedCapsule(c, sx, row2Top, secW, secH, 3);
c.fillStyle = onPlayerSoil ? 'rgba(244, 63, 94, 0.28)' : 'rgba(148, 163, 184, 0.18)';
c.fill();
c.save();
c.clip();
const halfFrac = Math.min(0.5, Math.abs(pSec) / 200);
if (onPlayerSoil) {
c.fillStyle = 'rgba(225, 29, 72, 0.85)';
c.fillRect(sx + secW * (0.5 - halfFrac), row2Top, secW * halfFrac, secH);
} else if (pSec > 0) {
c.fillStyle = 'rgba(14, 165, 233, 0.82)';
c.fillRect(sx + secW * 0.5, row2Top, secW * halfFrac, secH);
}
// Border notch at 50%
c.fillStyle = 'rgba(255, 255, 255, 0.48)';
c.fillRect(sx + secW * 0.5 - 0.5, row2Top, 1, secH);
c.restore();
c.strokeStyle = (onPlayerSoil || secBreaches[si]) ? 'rgba(251, 113, 133, 0.95)' : secEncs[si] ? 'rgba(251, 191, 36, 0.92)' : 'rgba(148, 163, 184, 0.32)';
c.lineWidth = (onPlayerSoil || secBreaches[si] || secEncs[si]) ? 1.15 : 0.7;
drawRoundedCapsule(c, sx, row2Top, secW, secH, 3);
c.stroke();

c.font = `800 7.4px ${SF_FONT}`;
c.textAlign = 'left';
c.textBaseline = 'middle';
c.fillStyle = '#F8FAFC';
c.fillText(secCodes[si], sx + 2.6, row2Top + secH * 0.5 + 0.2);
c.textAlign = 'right';
c.font = `700 7.1px ${SF_FONT}`;
c.fillStyle = onPlayerSoil ? '#FECDD3' : '#F8FAFC';
c.fillText(pSec > 0 ? `+${pSec}` : `${pSec}`, sx + secW - 2.2, row2Top + secH * 0.5 + 0.2);
}

// Row 3: Supply icon + bar + % | Cohesion ORG %
const row3Y = bh - 9.2;
drawVectorWarIcon(c, badge.supplyBlocked ? 'blocked' : 'crate', padX + 4.2, row3Y, 8.4, supCol);
const barX = padX + 11.5;
const barW = Math.max(18, bw - padX * 2 - 11.5 - 58);
const barH = 4.0;
const barY = row3Y - barH * 0.5;
drawRoundedCapsule(c, barX, barY, barW, barH, 2.0);
c.fillStyle = 'rgba(255, 255, 255, 0.14)';
c.fill();
if (sup > 0) {
drawRoundedCapsule(c, barX, barY, Math.max(barH, barW * (sup / 100)), barH, 2.0);
c.fillStyle = supCol;
c.fill();
}
c.font = `700 7.8px ${SF_FONT}`;
c.textAlign = 'left';
c.textBaseline = 'middle';
c.fillStyle = sup < 35 ? '#FCA5A5' : '#E2E8F0';
c.fillText(`${sup}%`, barX + barW + 3.5, row3Y + 0.2);

c.textAlign = 'right';
c.fillStyle = orgCol;
c.fillText(`ORG ${pOrg}%`, bw - padX, row3Y + 0.2);
});
ctx.drawImage(spr.cv, x, y, w, h);
}
function drawRoundedCapsule(ctx, x, y, w, h, r) {
const rad = Math.min(r, h / 2, w / 2);
ctx.beginPath();
ctx.moveTo(x + rad, y);
ctx.lineTo(x + w - rad, y);
ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
ctx.lineTo(x + w, y + h - rad);
ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
ctx.lineTo(x + rad, y + h);
ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
ctx.lineTo(x, y + rad);
ctx.quadraticCurveTo(x, y, x + rad, y);
ctx.closePath();
}
const _capitalGlowSprites = Object.create(null);
function getCapitalGlowSprite(kind) {
if (_capitalGlowSprites[kind]) return _capitalGlowSprites[kind];
const sz = 64, half = 32;
const cv = document.createElement('canvas');
cv.width = sz; cv.height = sz;
const c = cv.getContext('2d');
const g = c.createRadialGradient(half, half, 3, half, half, half);
if (kind === 'royal') {
g.addColorStop(0, 'rgba(253, 224, 71, 0.56)');
g.addColorStop(0.5, 'rgba(229, 185, 76, 0.18)');
g.addColorStop(1, 'rgba(229, 185, 76, 0)');
} else if (kind === 'blue') {
g.addColorStop(0, 'rgba(100, 210, 255, 0.56)');
g.addColorStop(0.5, 'rgba(10, 132, 255, 0.18)');
g.addColorStop(1, 'rgba(10, 132, 255, 0)');
} else {
g.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
g.addColorStop(0.55, 'rgba(251, 191, 36, 0.11)');
g.addColorStop(1, 'rgba(251, 191, 36, 0)');
}
c.fillStyle = g;
c.fillRect(0, 0, sz, sz);
_capitalGlowSprites[kind] = cv;
return cv;
}
let _oceanMicroPattern = null;
let _landTopoPattern = null;
let _cachedLandSunGrad = null;
let _cachedLandLatTint = null;
function getOceanMicroPattern(ctx) {
if (_oceanMicroPattern !== null) return _oceanMicroPattern;
try {
const pcv = document.createElement('canvas');
pcv.width = 160;
pcv.height = 160;
const pctx = pcv.getContext('2d');
// Delicate bathymetric isobath contour swells (horizontally & vertically seamless)
pctx.strokeStyle = 'rgba(116, 204, 255, 0.042)';
pctx.lineWidth = 0.85;
for (let y = 14; y < 160; y += 32) {
pctx.beginPath();
pctx.moveTo(0, y);
pctx.bezierCurveTo(40, y - 6, 120, y + 6, 160, y);
pctx.stroke();
}
pctx.strokeStyle = 'rgba(14, 165, 233, 0.028)';
pctx.lineWidth = 0.7;
for (let y = 30; y < 160; y += 32) {
pctx.beginPath();
pctx.moveTo(0, y);
pctx.bezierCurveTo(50, y + 4.5, 110, y - 4.5, 160, y);
pctx.stroke();
}
// Fine cartographic nautical stipple
pctx.fillStyle = 'rgba(165, 222, 255, 0.042)';
for (let y = 8; y < 160; y += 20) {
for (let x = 8; x < 160; x += 20) {
pctx.fillRect(x, y, 1, 1);
}
}
_oceanMicroPattern = ctx.createPattern(pcv, 'repeat') || false;
} catch (_) {
_oceanMicroPattern = false;
}
return _oceanMicroPattern;
}
function getLandTopoPattern(ctx) {
if (_landTopoPattern !== null) return _landTopoPattern;
try {
const pcv = document.createElement('canvas');
pcv.width = 96;
pcv.height = 96;
const pctx = pcv.getContext('2d');
// Authentic organic hypsometric contour rings & fine elevation grain (seamless tile)
pctx.strokeStyle = 'rgba(226, 240, 255, 0.042)';
pctx.lineWidth = 0.65;
for (let y = 12; y < 96; y += 24) {
pctx.beginPath();
pctx.moveTo(0, y);
pctx.bezierCurveTo(24, y - 4.5, 48, y + 4.5, 72, y - 2.5);
pctx.bezierCurveTo(82, y - 4.0, 90, y - 1.5, 96, y);
pctx.stroke();
}
pctx.strokeStyle = 'rgba(2, 8, 20, 0.052)';
pctx.lineWidth = 0.6;
for (let y = 24; y < 96; y += 24) {
pctx.beginPath();
pctx.moveTo(0, y);
pctx.bezierCurveTo(28, y + 3.8, 62, y - 3.8, 96, y);
pctx.stroke();
}
// Micro topographic elevation stipple
pctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
for (let y = 6; y < 96; y += 12) {
for (let x = ((y / 12) % 2) * 6 + 3; x < 96; x += 12) {
pctx.fillRect(x, y, 0.9, 0.9);
}
}
_landTopoPattern = ctx.createPattern(pcv, 'repeat') || false;
} catch (_) {
_landTopoPattern = false;
}
return _landTopoPattern;
}
var _clusterAnchorCacheVer = -1;
var _clusterAnchorCache = Object.create(null);
var _eeGlobeTileCanvas = null;
var _eeGlobeTileKey = '';
function getEqualEarthGlobeTile(defconAlert, isHighGfx, coastalHalo, terrainRelief, gridLabels, dpr) {
if (typeof document === 'undefined') return null;
const tileRes = isHighGfx ? (dpr >= 1.5 ? 2.5 : 2.0) : 1.5;
const key = `v2|${defconAlert}|${isHighGfx ? 1 : 0}|${coastalHalo ? 1 : 0}|${terrainRelief ? 1 : 0}|${gridLabels ? 1 : 0}|${tileRes}`;
if (_eeGlobeTileCanvas && _eeGlobeTileKey === key) return _eeGlobeTileCanvas;
if (!_eeGlobeTileCanvas) _eeGlobeTileCanvas = document.createElement('canvas');
const tw = Math.round(LOGICAL_W * tileRes);
const th = Math.round(LOGICAL_H * tileRes);
if (_eeGlobeTileCanvas.width !== tw || _eeGlobeTileCanvas.height !== th) {
_eeGlobeTileCanvas.width = tw;
_eeGlobeTileCanvas.height = th;
}
const gctx = _eeGlobeTileCanvas.getContext('2d');
if (!gctx) return null;
_eeGlobeTileKey = key;
gctx.save();
gctx.setTransform(tileRes, 0, 0, tileRes, 0, 0);
gctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

const topY = typeof EE_BAND_TOP_Y === 'number' ? EE_BAND_TOP_Y : 6;
const botY = typeof EE_BAND_BOT_Y === 'number' ? EE_BAND_BOT_Y : (LOGICAL_H - 6);
const bandH = Math.max(10, botY - topY);

// 0. Deep polar abyssal caps above +84°N and below -60°S
const polarTopGrad = gctx.createLinearGradient(0, 0, 0, topY);
polarTopGrad.addColorStop(0, defconAlert === '1' ? '#070410' : '#030916');
polarTopGrad.addColorStop(1, defconAlert === '1' ? '#0E081D' : '#061328');
gctx.fillStyle = polarTopGrad;
gctx.fillRect(0, 0, LOGICAL_W, Math.ceil(topY) + 1);
const polarBotGrad = gctx.createLinearGradient(0, botY, 0, LOGICAL_H);
polarBotGrad.addColorStop(0, defconAlert === '1' ? '#0C071A' : '#051124');
polarBotGrad.addColorStop(1, defconAlert === '1' ? '#06030E' : '#030814');
gctx.fillStyle = polarBotGrad;
gctx.fillRect(0, Math.floor(botY) - 1, LOGICAL_W, LOGICAL_H - Math.floor(botY) + 2);

// 1. Multi-stop pelagic ocean gradient (polar indigo -> temperate cobalt -> luminous equatorial marine sapphire)
const oceanVert = gctx.createLinearGradient(0, topY, 0, botY);
if (defconAlert === '1') {
oceanVert.addColorStop(0, '#0C071A');
oceanVert.addColorStop(0.14, '#180D2B');
oceanVert.addColorStop(0.36, '#231134');
oceanVert.addColorStop(0.54, '#2A143A');
oceanVert.addColorStop(0.78, '#170D28');
oceanVert.addColorStop(1, '#0B0617');
} else if (isHighGfx) {
oceanVert.addColorStop(0, '#061328');
oceanVert.addColorStop(0.14, '#0A1E3D');
oceanVert.addColorStop(0.32, '#0E294E');
oceanVert.addColorStop(0.50, '#133663');
oceanVert.addColorStop(0.68, '#0F2C54');
oceanVert.addColorStop(0.86, '#091B38');
oceanVert.addColorStop(1, '#051124');
} else {
oceanVert.addColorStop(0, '#061328');
oceanVert.addColorStop(0.50, '#113059');
oceanVert.addColorStop(1, '#051124');
}
gctx.fillStyle = oceanVert;
gctx.fillRect(0, topY, LOGICAL_W, bandH);

// 2. Horizontally periodic bathymetric basin & mid-ocean ridge luminance (100% seamless at x=0 and x=LOGICAL_W)
const basinGrad = gctx.createLinearGradient(0, 0, LOGICAL_W, 0);
if (defconAlert === '1') {
basinGrad.addColorStop(0.00, 'rgba(12, 16, 36, 0.16)');
basinGrad.addColorStop(0.22, 'rgba(244, 63, 94, 0.05)');
basinGrad.addColorStop(0.48, 'rgba(251, 113, 133, 0.075)');
basinGrad.addColorStop(0.74, 'rgba(244, 63, 94, 0.045)');
basinGrad.addColorStop(1.00, 'rgba(12, 16, 36, 0.16)');
} else {
basinGrad.addColorStop(0.00, 'rgba(14, 116, 178, 0.05)');
basinGrad.addColorStop(0.20, 'rgba(3, 18, 42, 0.14)');
basinGrad.addColorStop(0.44, 'rgba(56, 189, 248, 0.085)');
basinGrad.addColorStop(0.68, 'rgba(6, 28, 58, 0.12)');
basinGrad.addColorStop(0.86, 'rgba(14, 165, 233, 0.065)');
basinGrad.addColorStop(1.00, 'rgba(14, 116, 178, 0.05)');
}
gctx.fillStyle = basinGrad;
gctx.fillRect(0, topY, LOGICAL_W, bandH);

// 2b. Soft deep-ocean bathymetric basins (seamless radial swells placed inside ocean basins)
if (isHighGfx && defconAlert !== '1') {
const abyssalSpots = [
  [LOGICAL_W * 0.14, topY + bandH * 0.50, 145, 'rgba(3, 14, 34, 0.24)'],
  [LOGICAL_W * 0.37, topY + bandH * 0.44, 118, 'rgba(56, 189, 248, 0.055)'],
  [LOGICAL_W * 0.42, topY + bandH * 0.72, 125, 'rgba(3, 14, 34, 0.22)'],
  [LOGICAL_W * 0.68, topY + bandH * 0.68, 130, 'rgba(56, 189, 248, 0.055)'],
  [LOGICAL_W * 0.89, topY + bandH * 0.46, 140, 'rgba(3, 14, 34, 0.24)']
];
for (let bi = 0; bi < abyssalSpots.length; bi++) {
  const [bx, by, br, bcol] = abyssalSpots[bi];
  const rg = gctx.createRadialGradient(bx, by, 6, bx, by, br);
  rg.addColorStop(0, bcol);
  rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
  gctx.fillStyle = rg;
  gctx.fillRect(bx - br, by - br, br * 2, br * 2);
}
}

// 3. Polar ice-shelf frost sheen at high latitudes + equatorial marine glow
const latShelf = gctx.createLinearGradient(0, topY, 0, botY);
if (defconAlert === '1') {
latShelf.addColorStop(0, 'rgba(8, 5, 18, 0.36)');
latShelf.addColorStop(0.50, 'rgba(244, 63, 94, 0.055)');
latShelf.addColorStop(1, 'rgba(4, 7, 18, 0.40)');
} else {
latShelf.addColorStop(0.00, 'rgba(186, 230, 253, 0.085)');
latShelf.addColorStop(0.07, 'rgba(4, 14, 32, 0.28)');
latShelf.addColorStop(0.46, 'rgba(56, 189, 248, 0.068)');
latShelf.addColorStop(0.60, 'rgba(14, 165, 233, 0.042)');
latShelf.addColorStop(0.92, 'rgba(3, 10, 24, 0.30)');
latShelf.addColorStop(1.00, 'rgba(186, 230, 253, 0.075)');
}
gctx.fillStyle = latShelf;
gctx.fillRect(0, topY, LOGICAL_W, bandH);

// 4. Subtle bathymetric micro-texture across full ocean strip
if (terrainRelief && coastalHalo) {
const seaPat = getOceanMicroPattern(gctx);
if (seaPat) {
gctx.fillStyle = seaPat;
gctx.fillRect(0, topY, LOGICAL_W, bandH);
}
}

// 5. Authentic Equal Earth curved meridians + continuous parallels + cartographic '+' graticule intersections
if (gridLabels) {
gctx.strokeStyle = 'rgba(148, 197, 255, 0.058)';
gctx.lineWidth = 0.72;
if (CACHED_WORLD_GRID_PATH) gctx.stroke(CACHED_WORLD_GRID_PATH);
if (typeof CACHED_EE_DATELINE_PATH !== 'undefined' && CACHED_EE_DATELINE_PATH) {
gctx.save();
gctx.strokeStyle = 'rgba(148, 197, 255, 0.095)';
gctx.lineWidth = 0.75;
gctx.setLineDash([4, 7]);
gctx.stroke(CACHED_EE_DATELINE_PATH);
gctx.restore();
}
if (typeof CACHED_EQUATOR_PATH !== 'undefined' && CACHED_EQUATOR_PATH) {
gctx.strokeStyle = 'rgba(100, 210, 255, 0.145)';
gctx.lineWidth = 0.92;
gctx.stroke(CACHED_EQUATOR_PATH);
}
if (CACHED_EQUATOR_TROPICS_PATH) {
gctx.save();
gctx.strokeStyle = 'rgba(56, 189, 248, 0.085)';
gctx.lineWidth = 0.75;
gctx.setLineDash([4.5, 6]);
gctx.stroke(CACHED_EQUATOR_TROPICS_PATH);
gctx.restore();
}
// Delicate cartographic '+' reticle ticks at major 30° lat x 30° lon intersections
if (isHighGfx && typeof projectLonLat === 'function') {
gctx.strokeStyle = defconAlert === '1' ? 'rgba(251, 113, 133, 0.15)' : 'rgba(165, 222, 255, 0.15)';
gctx.lineWidth = 0.65;
gctx.beginPath();
const gLats = [-30, 0, 30, 60];
const gLons = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
for (let li = 0; li < gLats.length; li++) {
  for (let lo = 0; lo < gLons.length; lo++) {
    const pt = projectLonLat(gLons[lo], gLats[li]);
    if (!pt) continue;
    const gx = pt[0], gy = pt[1];
    gctx.moveTo(gx - 2.6, gy);
    gctx.lineTo(gx + 2.6, gy);
    gctx.moveTo(gx, gy - 2.6);
    gctx.lineTo(gx, gy + 2.6);
  }
}
gctx.stroke();
}
}

// 6. Refined polar horizon hairlines (+84°N & -60°S)
gctx.strokeStyle = defconAlert === '1' ? 'rgba(251, 113, 133, 0.24)' : 'rgba(125, 211, 252, 0.22)';
gctx.lineWidth = 0.9;
gctx.beginPath();
gctx.moveTo(0, topY);
gctx.lineTo(LOGICAL_W, topY);
gctx.moveTo(0, botY);
gctx.lineTo(LOGICAL_W, botY);
gctx.stroke();

gctx.restore();
return _eeGlobeTileCanvas;
}

// =========================================================================
// CLEAN CARTOGRAPHIC TERRAIN RENDERER (SHARED BY FULL-WORLD ATLAS & DEEP-ZOOM DETAIL)
// Never bakes text labels or trade lanes so zooming is 100% smooth & razor-sharp!
// =========================================================================
function drawTerrainTilePass(ctx, viewBounds, zScale, pxScale, defconAlert, isHighGfx, eeTileSprite, isInteracting) {
ensureContinentDelimitationPaths();
const fedMembers = state.federation ? state.federation.members : [];
const ownerGroups = cachedFrameOwnerGroups;
const frameContStatus = cachedFrameContStatus;
const framePlayerWarSet = cachedFramePlayerWarSet;
const framePower = cachedFramePower;
if (eeTileSprite) {
ctx.drawImage(eeTileSprite, 0, 0, LOGICAL_W, LOGICAL_H);
} else {
ctx.fillStyle = defconAlert === '1' ? '#140D22' : '#091A33';
ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
}
// Délimitations maritimes intercontinentales subtiles (Gibraltar, Bosphore, Mer Rouge, Panama, Wallacea)
if (CACHED_CONTINENT_MARITIME_PATH) {
ctx.save();
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = a11ySettings.highContrast
? 'rgba(226, 232, 240, 0.34)'
: (defconAlert === '1' ? 'rgba(251, 146, 60, 0.22)' : 'rgba(226, 204, 152, 0.24)');
ctx.lineWidth = (a11ySettings.highContrast ? 1.15 : 0.88) * zScale;
ctx.setLineDash([4.2 * zScale, 3.6 * zScale]);
ctx.stroke(CACHED_CONTINENT_MARITIME_PATH);
ctx.restore();
}
const visibleDefs = [];
if (viewBounds) {
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
if (rectsOverlap(def._bounds, viewBounds)) visibleDefs.push(def);
}
} else {
for (let i = 0; i < COUNTRIES_DEF.length; i++) visibleDefs.push(COUNTRIES_DEF[i]);
}
const useCulledPaths = Boolean(viewBounds) && visibleDefs.length < 95;
const strokeAllVisibleLand = () => {
if (CACHED_BG_SILHOUETTES_PATH) ctx.stroke(CACHED_BG_SILHOUETTES_PATH);
if (useCulledPaths) {
for (let vi = 0; vi < visibleDefs.length; vi++) {
const vp = visibleDefs[vi]._path;
if (vp) ctx.stroke(vp);
}
} else if (CACHED_ALL_COUNTRIES_PATH) {
ctx.stroke(CACHED_ALL_COUNTRIES_PATH);
}
};
// 3-tier bathymetric continental shelf (deep slope -> turquoise shallow shelf -> crisp shoreline rim)
if (gfxSettings.coastalHalo) {
ctx.lineJoin = 'round';
if (isInteracting || _adaptiveLodLevel >= 1) {
ctx.strokeStyle = defconAlert === '1' ? 'rgba(244, 63, 94, 0.14)' : 'rgba(56, 189, 248, 0.15)';
ctx.lineWidth = 3.4 * zScale;
strokeAllVisibleLand();
} else if (gfxSettings.terrainRelief && isHighGfx) {
// Tier 1: Wide outer continental slope drop-off
ctx.strokeStyle = defconAlert === '1' ? 'rgba(244, 63, 94, 0.065)' : 'rgba(34, 138, 224, 0.088)';
ctx.lineWidth = 8.4 * zScale;
strokeAllVisibleLand();
// Tier 2: Shallow turquoise-cerulean marine shelf
ctx.strokeStyle = defconAlert === '1' ? 'rgba(244, 63, 94, 0.13)' : 'rgba(56, 189, 248, 0.165)';
ctx.lineWidth = 3.8 * zScale;
strokeAllVisibleLand();
// Tier 3: Luminous crisp coastal shoreline rim
ctx.strokeStyle = defconAlert === '1' ? 'rgba(251, 113, 133, 0.26)' : 'rgba(165, 232, 255, 0.32)';
ctx.lineWidth = 1.25 * zScale;
strokeAllVisibleLand();
} else {
ctx.strokeStyle = defconAlert === '1' ? 'rgba(244, 63, 94, 0.12)' : 'rgba(56, 189, 248, 0.14)';
ctx.lineWidth = 4.0 * zScale;
strokeAllVisibleLand();
ctx.strokeStyle = defconAlert === '1' ? 'rgba(251, 113, 133, 0.20)' : 'rgba(145, 226, 255, 0.24)';
ctx.lineWidth = 1.25 * zScale;
strokeAllVisibleLand();
}
}
// Refined landmass elevation drop shadow
if (gfxSettings.terrainRelief && !isInteracting) {
ctx.save();
const shOff = 1.15 * zScale;
ctx.translate(shOff, shOff * 1.25);
ctx.fillStyle = 'rgba(2, 6, 16, 0.34)';
if (CACHED_BG_SILHOUETTES_PATH) ctx.fill(CACHED_BG_SILHOUETTES_PATH);
if (useCulledPaths) {
for (let vi = 0; vi < visibleDefs.length; vi++) {
const vp = visibleDefs[vi]._path;
if (vp) ctx.fill(vp);
}
} else if (CACHED_ALL_COUNTRIES_PATH) {
ctx.fill(CACHED_ALL_COUNTRIES_PATH);
}
ctx.restore();
}
if (CACHED_BG_SILHOUETTES_PATH) {
ctx.fillStyle = '#152236';
ctx.fill(CACHED_BG_SILHOUETTES_PATH);
ctx.strokeStyle = 'rgba(148, 197, 255, 0.13)';
ctx.lineWidth = 0.65 * zScale;
ctx.stroke(CACHED_BG_SILHOUETTES_PATH);
}
if (CACHED_BG_BORDERS_PATH) {
ctx.strokeStyle = 'rgba(148, 197, 255, 0.09)';
ctx.lineWidth = 0.56 * zScale;
ctx.stroke(CACHED_BG_BORDERS_PATH);
}
const specialBorderQueue = [];
const visibleMergeGroups = new Map();
const fedMemberSet = fedMembers.length > 0 ? new Set(fedMembers) : null;
let hasAnyVisibleMerged = false;
for (let vi = 0; vi < visibleDefs.length; vi++) {
const def = visibleDefs[vi];
const n = state.nations[def.id];
const ctrlId = cachedFrameRootOwner[def.id] || def.id;
const isPlayer = def.id === state.playerId;
const isPlayerControlled = ctrlId === state.playerId;
const isInsp = ctrlId === state.inspectedId;
const hasPartition = Boolean(n && n.partition);
const isVassal = Boolean(n && n.vassalOf === state.playerId);
const inFed = Boolean(fedMemberSet && fedMemberSet.has(def.id));
const sameOwnerGroup = ownerGroups[ctrlId] || [def.id];
const countryFill = getCountryFill(def, framePower, framePlayerWarSet, false);
let mergeGroup = sameOwnerGroup;
if (inFed) {
mergeGroup = fedMembers.slice();
for (let si = 0; si < sameOwnerGroup.length; si++) {
if (!fedMemberSet.has(sameOwnerGroup[si])) mergeGroup.push(sameOwnerGroup[si]);
}
}
if (mergeGroup.length > 1) {
visibleMergeGroups.set(def.id, mergeGroup);
hasAnyVisibleMerged = true;
}
if (def._path) {
ctx.fillStyle = countryFill;
ctx.fill(def._path);
if (a11ySettings.mapPatterns) {
const ownerRef = state.nations[ctrlId] || n;
let patKind = null;
if (isPlayerControlled) patKind = 'player';
else if (framePlayerWarSet.has(ctrlId) || (ownerRef && ownerRef.hostileToPlayer && state.mapMode === 'diplomacy')) patKind = 'enemy';
else if (isVassal) patKind = 'vassal';
else if (ownerRef && (ownerRef.allyWithPlayer || ownerRef.defensePactWithPlayer)) patKind = 'ally';
if (patKind) {
const hPat = getA11yHatchPattern(ctx, patKind);
if (hPat) {
ctx.fillStyle = hPat;
ctx.fill(def._path);
}
}
}
if (sameOwnerGroup.length > 1) {
ctx.strokeStyle = countryFill;
ctx.lineWidth = Math.min(2.2, Math.max(1.25 * pxScale, 1.45 * zScale));
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
for (let pi = 0; pi < def.polys.length; pi++) {
if (viewBounds && !rectsOverlap(def._polyBounds[pi], viewBounds)) continue;
const mp = getMergedBorderPaths(def, pi, sameOwnerGroup);
if (mp && mp.inner && !mp.enclosedMicro) ctx.stroke(mp.inner);
}
}
}
if (inFed || isVassal || isPlayerControlled || hasPartition || isInsp || sameOwnerGroup.length > 1) {
specialBorderQueue.push({ def, n, ctrlId, isPlayer, isPlayerControlled, isInsp, hasPartition, isVassal, inFed, sameOwnerGroup, mergeGroup, countryFill });
}
}
// Sculpted NW->SE directional studio hillshade + subtle physical relief contour texture (baked in cache = 0 runtime FPS cost)
if (gfxSettings.terrainRelief && !a11ySettings.highContrast && !isInteracting) {
if (!_cachedLandSunGrad) {
_cachedLandSunGrad = ctx.createLinearGradient(0, 0, LOGICAL_W * 0.45, LOGICAL_H);
_cachedLandSunGrad.addColorStop(0, 'rgba(224, 242, 254, 0.095)');
_cachedLandSunGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.015)');
_cachedLandSunGrad.addColorStop(1, 'rgba(2, 6, 18, 0.175)');
}
if (!_cachedLandLatTint) {
_cachedLandLatTint = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
_cachedLandLatTint.addColorStop(0.00, 'rgba(186, 230, 253, 0.075)');
_cachedLandLatTint.addColorStop(0.22, 'rgba(148, 197, 255, 0.01)');
_cachedLandLatTint.addColorStop(0.50, 'rgba(251, 191, 36, 0.024)');
_cachedLandLatTint.addColorStop(0.82, 'rgba(15, 23, 42, 0.04)');
_cachedLandLatTint.addColorStop(1.00, 'rgba(186, 230, 253, 0.06)');
}
const sunGrad = _cachedLandSunGrad;
const latTint = _cachedLandLatTint;
const topoPat = isHighGfx ? getLandTopoPattern(ctx) : null;
if (useCulledPaths) {
for (let vi = 0; vi < visibleDefs.length; vi++) {
const vp = visibleDefs[vi]._path;
if (!vp) continue;
ctx.fillStyle = sunGrad;
ctx.fill(vp);
ctx.fillStyle = latTint;
ctx.fill(vp);
if (topoPat) {
ctx.fillStyle = topoPat;
ctx.fill(vp);
}
}
} else if (CACHED_ALL_COUNTRIES_PATH) {
ctx.fillStyle = sunGrad;
ctx.fill(CACHED_ALL_COUNTRIES_PATH);
ctx.fillStyle = latTint;
ctx.fill(CACHED_ALL_COUNTRIES_PATH);
if (topoPat) {
ctx.fillStyle = topoPat;
ctx.fill(CACHED_ALL_COUNTRIES_PATH);
}
}
}
// Etched dual-tone national borders (subtle recessed shadow groove + crisp luminous hairline)
const strokeNationalBorders = () => {
if (hasAnyVisibleMerged) {
for (let vi = 0; vi < visibleDefs.length; vi++) {
const def = visibleDefs[vi];
const mg = visibleMergeGroups.get(def.id);
if (mg && mg.length > 1) {
for (let pi = 0; pi < def.polys.length; pi++) {
if (viewBounds && !rectsOverlap(def._polyBounds[pi], viewBounds)) continue;
const bp = getMergedBorderPath(def, pi, mg);
if (bp) ctx.stroke(bp);
}
} else if (def._path) {
ctx.stroke(def._path);
}
}
} else if (useCulledPaths) {
for (let vi = 0; vi < visibleDefs.length; vi++) {
const vp = visibleDefs[vi]._path;
if (vp) ctx.stroke(vp);
}
} else if (CACHED_ALL_COUNTRIES_PATH) {
ctx.stroke(CACHED_ALL_COUNTRIES_PATH);
}
};
ctx.lineJoin = 'round';
if (!a11ySettings.highContrast && !isInteracting) {
ctx.strokeStyle = 'rgba(4, 9, 20, 0.46)';
ctx.lineWidth = 1.32 * zScale;
strokeNationalBorders();
}
ctx.strokeStyle = a11ySettings.highContrast ? 'rgba(255, 255, 255, 0.64)' : 'rgba(208, 229, 252, 0.27)';
ctx.lineWidth = (a11ySettings.highContrast ? 1.18 : 0.65) * zScale;
strokeNationalBorders();
// Délimitation nette des frontières terrestres intercontinentales (Europe/Asie, Europe/Moyen-Orient, Afrique/Moyen-Orient, Amériques, Océanie)
if (CACHED_ALL_INTERCONT_BORDERS_PATH) {
ctx.save();
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.strokeStyle = 'rgba(3, 8, 18, 0.74)';
ctx.lineWidth = (a11ySettings.highContrast ? 3.2 : 2.55) * zScale;
ctx.stroke(CACHED_ALL_INTERCONT_BORDERS_PATH);
ctx.strokeStyle = a11ySettings.highContrast
? 'rgba(255, 255, 255, 0.92)'
: (defconAlert === '1' ? 'rgba(253, 186, 116, 0.82)' : 'rgba(251, 191, 36, 0.74)');
ctx.lineWidth = (a11ySettings.highContrast ? 1.55 : 1.18) * zScale;
ctx.stroke(CACHED_ALL_INTERCONT_BORDERS_PATH);
ctx.restore();
}
// Mise en valeur exacte du contour côtier et continental des continents inspectés ou pactes actifs
for (let ci = 0; ci < CONTINENTS_DEF.length; ci++) {
const c = CONTINENTS_DEF[ci];
const st = frameContStatus[c.id];
if (!st) continue;
const isFocus = state.inspectedContinent === c.id;
if (!isFocus && !st.active) continue;
const cBounds = c._landBounds || c._hitBounds;
if (viewBounds && cBounds && !rectsOverlap(cBounds, viewBounds)) continue;
const rgb = c.accentRgb || '56, 189, 248';
const fillPath = c._landFillPath || c._hitPath;
const outerPath = c._outerBorderPath || c._hitPath;
ctx.save();
ctx.lineJoin = 'round';
ctx.lineCap = 'round';
if (fillPath) {
ctx.fillStyle = isFocus ? `rgba(${rgb}, 0.14)` : `rgba(${rgb}, 0.065)`;
ctx.fill(fillPath);
}
if (outerPath) {
ctx.strokeStyle = isFocus ? `rgba(${rgb}, 0.30)` : `rgba(48, 209, 88, 0.18)`;
ctx.lineWidth = (isFocus ? 4.2 : 2.6) * zScale;
ctx.stroke(outerPath);
ctx.strokeStyle = isFocus ? `rgba(${rgb}, 0.90)` : `rgba(74, 222, 128, 0.66)`;
ctx.lineWidth = (isFocus ? 1.55 : 1.05) * zScale;
ctx.stroke(outerPath);
}
ctx.restore();
}
// Special empire, federation, vassal & inspected borders
for (let qi = 0; qi < specialBorderQueue.length; qi++) {
const item = specialBorderQueue[qi];
const { def, n, isPlayer, isPlayerControlled, isInsp, hasPartition, isVassal, inFed, mergeGroup } = item;
for (let polyIdx = 0; polyIdx < def.polys.length; polyIdx++) {
if (viewBounds && !rectsOverlap(def._polyBounds[polyIdx], viewBounds)) continue;
const isIsland = polyIdx !== (def._mainPolyIdx || 0);
const borderPath = getMergedBorderPath(def, polyIdx, mergeGroup);
if (!borderPath) continue;
if (inFed) {
if (!isIsland) {
ctx.strokeStyle = 'rgba(255, 214, 10, 0.26)';
ctx.lineWidth = 4.0 * zScale;
ctx.stroke(borderPath);
}
ctx.strokeStyle = '#FFD60A';
ctx.lineWidth = (isIsland ? 0.88 : 1.62) * zScale;
ctx.stroke(borderPath);
continue;
}
if (isVassal) {
const vLoy = typeof n.vassalLoyalty === 'number' ? n.vassalLoyalty : 74;
ctx.save();
ctx.strokeStyle = vLoy < 35 ? 'rgba(249, 115, 22, 0.94)' : (n.vassalPolicy === 'march' ? 'rgba(56, 189, 248, 0.90)' : 'rgba(255, 214, 10, 0.84)');
ctx.lineWidth = (isIsland ? 0.9 : (vLoy < 35 ? 1.65 : 1.38)) * zScale;
ctx.setLineDash([4 * zScale, 3 * zScale]);
ctx.stroke(borderPath);
ctx.restore();
} else if (isPlayerControlled || (hasPartition && n.partition.owners.includes(state.playerId))) {
const isRoyal = state.regime === 'monarchie' || Boolean(state.formedNation);
const pBorder = state.civilWar.active && isPlayer ? '#FF453A' : isRoyal ? '#F0C85A' : '#38BDF8';
if (!isIsland) {
ctx.strokeStyle = state.civilWar.active && isPlayer
? 'rgba(255, 69, 58, 0.28)'
: isRoyal
? 'rgba(240, 200, 90, 0.28)'
: 'rgba(56, 189, 248, 0.26)';
ctx.lineWidth = 4.2 * zScale;
ctx.stroke(borderPath);
}
ctx.strokeStyle = isIsland ? (isRoyal ? 'rgba(240, 200, 90, 0.68)' : 'rgba(125, 211, 252, 0.62)') : pBorder;
ctx.lineWidth = (isIsland ? 0.82 : 1.52) * zScale;
ctx.stroke(borderPath);
} else if (hasPartition) {
const ownerKey = n.partition.owners[0];
ctx.strokeStyle = NATION_ACCENT[ownerKey] || '#f8fafc';
ctx.lineWidth = (isIsland ? 0.78 : 1.25) * zScale;
ctx.stroke(borderPath);
} else if (isInsp) {
if (!isIsland) {
ctx.strokeStyle = 'rgba(56, 189, 248, 0.26)';
ctx.lineWidth = 4.0 * zScale;
ctx.stroke(borderPath);
}
ctx.strokeStyle = isIsland ? 'rgba(125, 211, 252, 0.68)' : '#7DD3FC';
ctx.lineWidth = (isIsland ? 0.82 : 1.48) * zScale;
ctx.stroke(borderPath);
} else {
ctx.strokeStyle = 'rgba(226, 238, 255, 0.36)';
ctx.lineWidth = 0.86 * zScale;
ctx.stroke(borderPath);
}
}
}
}

// Persistent High-Res Full-World Geopolitical Atlas (rebuilt ONLY on geopolitical state changes — ZERO rebuilds on zoom/pan!)
function ensureWorldGeoAtlas(geoSig, defconAlert, isHighGfx, dpr, isMobViewport) {
const maxBackingPx = getEffectiveMaxCanvasPx(isMobViewport);
const desiredScale = gfxSettings.preset === 'eco' ? 2.0 : (isMobViewport ? 2.25 : 3.0);
const atlasScale = Math.max(1.25, Math.min(desiredScale, maxBackingPx / LOGICAL_W));
const needW = Math.max(1, Math.round(LOGICAL_W * atlasScale));
const needH = Math.max(1, Math.round(LOGICAL_H * atlasScale));
if (!_worldGeoAtlasCanvas) {
_worldGeoAtlasCanvas = document.createElement('canvas');
_worldGeoAtlasCtx = _worldGeoAtlasCanvas.getContext('2d', { alpha: false });
}
const fullSig = `${geoSig}|s=${atlasScale.toFixed(2)}`;
if (_worldGeoAtlasSig === fullSig && _worldGeoAtlasCanvas.width === needW && _worldGeoAtlasCanvas.height === needH) {
return false;
}
if (_worldGeoAtlasCanvas.width !== needW || _worldGeoAtlasCanvas.height !== needH) {
_worldGeoAtlasCanvas.width = needW;
_worldGeoAtlasCanvas.height = needH;
}
const actx = _worldGeoAtlasCtx;
if (!actx) return false;
actx.save();
actx.setTransform(atlasScale, 0, 0, atlasScale, 0, 0);
actx.fillStyle = defconAlert === '1' ? '#07040F' : '#040915';
actx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
const eeTileSprite = getEqualEarthGlobeTile(defconAlert, isHighGfx, gfxSettings.coastalHalo, gfxSettings.terrainRelief, gfxSettings.gridLabels, Math.max(dpr, atlasScale));
const atlasZScale = 0.76;
const atlasPxScale = 1 / atlasScale;
drawTerrainTilePass(actx, null, atlasZScale, atlasPxScale, defconAlert, isHighGfx, eeTileSprite, false);
actx.restore();
_worldGeoAtlasSig = fullSig;
_worldGeoAtlasScale = atlasScale;
return true;
}

// High-Zoom Terrain-Only Detail Cache (used ONLY when zooming deep past native atlas resolution, debounced after wheel stops)
function renderBaseMapCache(cw, ch, dpr, totalScale, offsetX, offsetY, tileMin, tileMax, isInteracting, stateSig = '') {
const ctx = baseMapCtx;
const padX = cachedMapPadX || 0;
const padY = cachedMapPadY || 0;
const fullW = cw + padX * 2;
const fullH = ch + padY * 2;
const isMobViewport = cw <= 850 || window.innerWidth <= 850;
const maxBackingPx = getEffectiveMaxCanvasPx(isMobViewport);
const cacheDpr = Math.max(0.5, Math.min(dpr, maxBackingPx / Math.max(1, fullW), maxBackingPx / Math.max(1, fullH)));
const needW = Math.min(maxBackingPx, Math.max(1, Math.floor(fullW * cacheDpr)));
const needH = Math.min(maxBackingPx, Math.max(1, Math.floor(fullH * cacheDpr)));
if (baseMapCanvas.width !== needW || baseMapCanvas.height !== needH) {
baseMapCanvas.width = needW;
baseMapCanvas.height = needH;
cachedSeaGrad = null;
cachedSeaGradKey = '';
}
ctx.save();
ctx.setTransform(cacheDpr, 0, 0, cacheDpr, 0, 0);
const defconAlert = state.defcon <= 2 ? '1' : '0';
const isHighGfx = gfxSettings.preset === 'max' || gfxSettings.preset === 'ultra';
ctx.fillStyle = defconAlert === '1' ? '#07040F' : '#040915';
ctx.fillRect(0, 0, fullW, fullH);
const invScale = 1 / Math.max(0.05, totalScale);
const viewMargin = 32 * invScale;
const zoomLevel = Math.max(1, state.mapZoom);
const pxScale = 1 / Math.max(0.25, totalScale);
const zScale = Math.min(1 / Math.sqrt(zoomLevel), 1.25 * pxScale);
const mapW = LOGICAL_W * totalScale;
const effOffsetX = offsetX + padX;
const effOffsetY = offsetY + padY;
const ovTileMin = Math.floor((-effOffsetX) / mapW);
const ovTileMax = Math.ceil((fullW - effOffsetX) / mapW);
const eeTileSprite = getEqualEarthGlobeTile(defconAlert, isHighGfx, gfxSettings.coastalHalo, gfxSettings.terrainRelief, gfxSettings.gridLabels, cacheDpr);
for (let tileK = ovTileMin; tileK <= ovTileMax; tileK++) {
const tileOffX = effOffsetX + tileK * mapW;
const viewBounds = {
minX: Math.max(-24, -tileOffX * invScale - viewMargin),
minY: Math.max(-24, -effOffsetY * invScale - viewMargin),
maxX: Math.min(LOGICAL_W + 24, (fullW - tileOffX) * invScale + viewMargin),
maxY: Math.min(LOGICAL_H + 24, (fullH - effOffsetY) * invScale + viewMargin)
};
if (viewBounds.minX > LOGICAL_W + 24 || viewBounds.maxX < -24) continue;
ctx.save();
ctx.translate(tileOffX, effOffsetY);
ctx.scale(totalScale, totalScale);
drawTerrainTilePass(ctx, viewBounds, zScale, pxScale, defconAlert, isHighGfx, eeTileSprite, isInteracting);
ctx.restore();
}
ctx.restore();
baseSnap.valid = true;
baseSnap.cw = cw;
baseSnap.ch = ch;
baseSnap.dpr = cacheDpr;
baseSnap.padX = padX;
baseSnap.padY = padY;
baseSnap.totalScale = totalScale;
baseSnap.offsetX = offsetX;
baseSnap.offsetY = offsetY;
baseSnap.mapW = mapW;
baseSnap.stateSig = stateSig;
baseSnap.fastPass = Boolean(isInteracting);
}

// =========================================================================
// LIVE ZOOM-ADAPTIVE CARTOGRAPHIC TYPOGRAPHY ENGINE
// Renders crisp screen-space labels, capitals, watermarks & coordinate ticks
// smoothly at every zoom level with zero blur, zero reload, and cleaner layout.
// =========================================================================
function _pointInRingLabel(px, py, ring) {
let inside = false;
for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
const xi = ring[i][0], yi = ring[i][1];
const xj = ring[j][0], yj = ring[j][1];
if (((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi)) {
inside = !inside;
}
}
return inside;
}
function _bboxGapLabel(a, b) {
const dx = Math.max(0, a.minX - b.maxX, b.minX - a.maxX);
const dy = Math.max(0, a.minY - b.maxY, b.minY - a.maxY);
return Math.hypot(dx, dy);
}
function _polyCentroidAreaLabel(ring, fallbackBounds) {
if (ring && ring.length >= 3) {
let area2 = 0, cxAcc = 0, cyAcc = 0;
for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
const x0 = ring[j][0], y0 = ring[j][1];
const x1 = ring[i][0], y1 = ring[i][1];
const cross = x0 * y1 - x1 * y0;
area2 += cross;
cxAcc += (x0 + x1) * cross;
cyAcc += (y0 + y1) * cross;
}
const absArea = Math.abs(area2) * 0.5;
if (absArea > 0.5 && Math.abs(area2) > 1e-6) {
return { x: cxAcc / (3 * area2), y: cyAcc / (3 * area2), area: absArea };
}
}
if (fallbackBounds) {
return {
x: (fallbackBounds.minX + fallbackBounds.maxX) * 0.5,
y: (fallbackBounds.minY + fallbackBounds.maxY) * 0.5,
area: Math.max(4, fallbackBounds.w * fallbackBounds.h * 0.55)
};
}
return null;
}
function _computeContiguousClusterAnchorCached(ownerDef, memberIds) {
if (!ownerDef || !memberIds || memberIds.length <= 1) return null;
if (_clusterAnchorCacheVer !== mapStateVersion) {
_clusterAnchorCacheVer = mapStateVersion;
_clusterAnchorCache = Object.create(null);
}
const cacheKey = `${ownerDef.id}|${memberIds._key || memberIds.join(',')}`;
if (Object.prototype.hasOwnProperty.call(_clusterAnchorCache, cacheKey)) {
return _clusterAnchorCache[cacheKey];
}
const memberSet = new Set(memberIds);
const visited = new Set([ownerDef.id]);
const queue = [ownerDef.id];
const clusterDefs = [ownerDef];
while (queue.length > 0) {
const curId = queue.shift();
const curDef = COUNTRIES_MAP[curId];
if (!curDef) continue;
const curB = curDef._mainBounds || curDef._bounds;
for (let mi = 0; mi < memberIds.length; mi++) {
const candId = memberIds[mi];
if (visited.has(candId) || !memberSet.has(candId)) continue;
const candDef = COUNTRIES_MAP[candId];
if (!candDef) continue;
let isAdjacent = false;
if (Array.isArray(curDef.landNeighbors) && curDef.landNeighbors.includes(candId)) isAdjacent = true;
else if (Array.isArray(candDef.landNeighbors) && candDef.landNeighbors.includes(curId)) isAdjacent = true;
else {
const candB = candDef._mainBounds || candDef._bounds;
if (curB && candB && _bboxGapLabel(curB, candB) <= 14) isAdjacent = true;
}
if (isAdjacent) {
visited.add(candId);
queue.push(candId);
clusterDefs.push(candDef);
}
}
}
if (clusterDefs.length <= 1) {
_clusterAnchorCache[cacheKey] = null;
return null;
}
let sumX = 0, sumY = 0, totalArea = 0;
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
let largestDef = ownerDef, largestArea = -1;
const memberCenters = [];
for (let ci = 0; ci < clusterDefs.length; ci++) {
const cd = clusterDefs[ci];
const mainIdx = cd._mainPolyIdx || 0;
const mainPoly = cd.polys && cd.polys[mainIdx] ? cd.polys[mainIdx] : (cd.polys && cd.polys[0] ? cd.polys[0] : null);
const b = cd._mainBounds || cd._bounds;
if (b) {
if (b.minX < minX) minX = b.minX;
if (b.minY < minY) minY = b.minY;
if (b.maxX > maxX) maxX = b.maxX;
if (b.maxY > maxY) maxY = b.maxY;
}
const info = _polyCentroidAreaLabel(mainPoly, b);
if (!info) continue;
const w = Math.max(4, info.area);
sumX += info.x * w;
sumY += info.y * w;
totalArea += w;
memberCenters.push({ def: cd, x: info.x, y: info.y, area: w });
if (w > largestArea) { largestArea = w; largestDef = cd; }
}
if (totalArea <= 0) {
_clusterAnchorCache[cacheKey] = null;
return null;
}
let lx = sumX / totalArea;
let ly = sumY / totalArea;
const isInsideCluster = (tx, ty) => {
for (let ci = 0; ci < clusterDefs.length; ci++) {
const cd = clusterDefs[ci];
if (!cd.polys) continue;
for (let pi = 0; pi < cd.polys.length; pi++) {
const pb = cd._polyBounds && cd._polyBounds[pi];
if (pb && (tx < pb.minX || tx > pb.maxX || ty < pb.minY || ty > pb.maxY)) continue;
if (_pointInRingLabel(tx, ty, cd.polys[pi])) return true;
}
}
return false;
};
if (!isInsideCluster(lx, ly)) {
let bestPt = null, bestScore = Infinity;
for (let ci = 0; ci < memberCenters.length; ci++) {
const mc = memberCenters[ci];
const candPts = [
[mc.x, mc.y],
mc.def.flagXY ? [mc.def.flagXY[0], mc.def.flagXY[1]] : null,
[(lx + mc.x) * 0.5, (ly + mc.y) * 0.5]
];
for (let k = 0; k < candPts.length; k++) {
const pt = candPts[k];
if (!pt) continue;
if (isInsideCluster(pt[0], pt[1])) {
const d = Math.hypot(pt[0] - lx, pt[1] - ly);
if (d < bestScore) { bestScore = d; bestPt = pt; }
}
}
}
if (bestPt) { lx = bestPt[0]; ly = bestPt[1]; }
else if (largestDef && largestDef.flagXY) { lx = largestDef.flagXY[0]; ly = largestDef.flagXY[1]; }
}
const anchorRes = {
x: lx,
y: ly,
w: Math.max(1, maxX - minX),
h: Math.max(1, maxY - minY),
count: clusterDefs.length
};
_clusterAnchorCache[cacheKey] = anchorRes;
return anchorRes;
}

function getCachedLabelCatalog() {
const catalogKey = `${mapStateVersion}|${state.turn || 0}|${state.playerId || ''}|${state.inspectedId || ''}|${state.formedNation ? state.formedNation.short : ''}|${state.federation ? state.federation.members.length : 0}`;
if (_cachedLabelCatalog && _cachedLabelCatalog.ver === catalogKey) return _cachedLabelCatalog;
const ownerGroups = cachedFrameOwnerGroups;
const framePlayerWarSet = cachedFramePlayerWarSet;
const fedMembers = state.federation ? state.federation.members : [];
const top5RankMap = {};
if (typeof getSortedRanking === 'function') {
try {
const rk = getSortedRanking();
for (let ri = 0; ri < Math.min(5, rk.length); ri++) {
if (rk[ri] && rk[ri].id) top5RankMap[rk[ri].id] = ri + 1;
}
} catch (_) {}
}
if (Object.keys(top5RankMap).length === 0) {
const fallbackTop = ['US', 'CN', 'IN', 'RU', 'DE'];
for (let fi = 0; fi < fallbackTop.length; fi++) top5RankMap[fallbackTop[fi]] = fi + 1;
}
const items = [];
const top5Items = [];
for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const def = COUNTRIES_DEF[i];
const n = state.nations[def.id];
if (n && n.annexedBy) continue;
const [cx, cy] = def.capXY;
const sameOwnerList = ownerGroups[def.id];
const mergedAnchor = (sameOwnerList && sameOwnerList.length > 1)
? _computeContiguousClusterAnchorCached(def, sameOwnerList)
: null;
const fxRaw = mergedAnchor ? mergedAnchor.x : def.flagXY[0];
const fyRaw = mergedAnchor ? mergedAnchor.y : def.flagXY[1];
const hasMergedLabel = Boolean(mergedAnchor);
const isPlayer = def.id === state.playerId;
const isInsp = def.id === state.inspectedId;
const isWarEnemy = framePlayerWarSet.has(def.id);
const top5Rank = top5RankMap[def.id] || 0;
const mb = def._mainBounds || def._bounds;
const effSpanW = mergedAnchor ? mergedAnchor.w : (mb ? mb.w : 40);
const effSpanH = mergedAnchor ? mergedAnchor.h : (mb ? mb.h : 40);
const baseCompact = !hasMergedLabel && (HIT_COMPACT_SET.has(def.id) || def.tier === 'petite' || (mb && Math.max(mb.w, mb.h) < 34));
let prio = 5;
if (isPlayer) prio = 1;
else if (isInsp) prio = 2;
else if (isWarEnemy) prio = 3;
else if (top5Rank > 0) prio = 3.2 + top5Rank * 0.08;
else if (def.tier === 'superpuissance') prio = 4;
else if (def.tier === 'grande') prio = 4.3;
else if (def.tier === 'regionale') prio = 4.7;
const itemObj = {
def, n, cx, cy, fxRaw, fyRaw, hasMergedLabel,
isPlayer, isInsp, isWarEnemy, top5Rank, baseCompact,
effSpanW, effSpanH, prio,
isSuper: def.tier === 'superpuissance',
isMajor: def.tier === 'grande',
isCompactZone: def.continent === 'EU' || def.id === 'IL' || def.id === 'KR'
};
items.push(itemObj);
if (top5Rank > 0) top5Items.push(itemObj);
}
items.sort((a, b) => a.prio - b.prio);
top5Items.sort((a, b) => a.top5Rank - b.top5Rank);
let banner = null;
const bannerMembers = state.formedNation
? (ownerGroups[state.playerId] || [state.playerId])
: (state.federation && fedMembers.length >= 3 ? fedMembers : []);
const bannerTitle = state.formedNation
? state.formedNation.name
: (state.federation && fedMembers.length >= 3 ? state.federation.name : null);
if (bannerTitle && bannerMembers.length >= 1) {
const pOwnerDef = COUNTRIES_MAP[state.playerId];
const mergedBanner = pOwnerDef ? _computeContiguousClusterAnchorCached(pOwnerDef, bannerMembers) : null;
if (mergedBanner) {
banner = { title: bannerTitle, x: mergedBanner.x, y: mergedBanner.y };
} else {
let sumX = 0, sumY = 0, cnt = 0;
for (let b = 0; b < bannerMembers.length; b++) {
const fd = COUNTRIES_MAP[bannerMembers[b]];
if (fd) { sumX += fd.capXY[0]; sumY += fd.capXY[1]; cnt++; }
}
if (cnt > 0) banner = { title: bannerTitle, x: sumX / cnt, y: sumY / cnt };
}
}
_cachedLabelCatalog = { ver: catalogKey, items, top5Items, banner };
return _cachedLabelCatalog;
}

var _liveBadgeRectsPool = [];
function renderLiveMapTypography(ctx, cw, ch, physScaleX, physScaleY, totalScale, offsetX, offsetY, tileMin, tileMax, mapW, zoomLevel) {
if (!_liveBadgeRectsPool) _liveBadgeRectsPool = [];
const catalog = getCachedLabelCatalog();
const items = catalog.items;
const frameContStatus = cachedFrameContStatus;
const framePlayerWarSet = cachedFramePlayerWarSet;
const crisisActors = cachedFrameCrisisActors;
const a11yFontStack = a11ySettings.dyslexicFont ? 'Verdana, Tahoma, "Segoe UI", sans-serif' : SF_FONT;
const a11yLabelScale = Math.min(1.42, (Math.max(100, Number(a11ySettings.uiScale) || 100) / 100) * (a11ySettings.enhancedLabels ? 1.15 : 1.0));
const isNarrowMob = cw <= 540;
const zNorm = Math.max(0, Math.min(1, (zoomLevel - 1.0) / 3.5));
const stdFontPx = Math.round((10.4 - zNorm * 0.6) * a11yLabelScale * 10) / 10;
const smallFontPx = Math.round((8.8 - zNorm * 0.6) * a11yLabelScale * 10) / 10;
const stdPillFont = `700 ${stdFontPx}px ${a11yFontStack}`;
const smallPillFont = `700 ${smallFontPx}px ${a11yFontStack}`;
const stdPillH = Math.round((17.0 - zNorm * 1.2) * a11yLabelScale * 10) / 10;
const smallPillH = Math.round((14.0 - zNorm * 1.0) * a11yLabelScale * 10) / 10;
const stdFlagW = Math.round(12.5 * Math.min(1.2, a11yLabelScale) * 10) / 10;
const stdFlagH = Math.round(8.8 * Math.min(1.2, a11yLabelScale) * 10) / 10;
const smallFlagW = Math.round(10.0 * Math.min(1.2, a11yLabelScale) * 10) / 10;
const smallFlagH = Math.round(7.0 * Math.min(1.2, a11yLabelScale) * 10) / 10;
const capFontPx = Math.round((8.4 + Math.min(0.6, (zoomLevel - 1.4) * 0.25)) * a11yLabelScale * 10) / 10;
const capFont = `600 ${capFontPx}px ${a11yFontStack}`;
// Cleaner, progressively denser pill cap as player zooms in (full baseline from 2.0x upward)
const maxPills = isNarrowMob
? (zoomLevel >= 4.2 ? 36 : zoomLevel >= 2.8 ? 28 : zoomLevel >= 2.0 ? 20 : 14)
: (zoomLevel >= 4.5 ? 64 : zoomLevel >= 2.8 ? 48 : zoomLevel >= 2.0 ? 36 : 24);
const maxCaps = isNarrowMob
? (zoomLevel >= 4.0 ? 22 : zoomLevel >= 2.6 ? 14 : zoomLevel >= 2.0 ? 9 : 4)
: (zoomLevel >= 4.5 ? 46 : zoomLevel >= 2.8 ? 30 : zoomLevel >= 2.0 ? 18 : 8);
const padPx = isNarrowMob ? (zoomLevel >= 2.4 ? 5 : 6) : (zoomLevel >= 2.8 ? 3.5 : zoomLevel >= 2.0 ? 4.5 : 5.5);
const showDetailedEuPills = zoomLevel >= 1.95;
const drawnRects = _liveBadgeRectsPool;
drawnRects.length = 0;

// Macro LOD: when zoomed out (< 1.72x, e.g. 1.0x world view) show ONLY continent names + Top 5 ranked powers;
// crossfade cleanly into full country-name view so 2.0x is the crisp baseline.
const contFade = zoomLevel <= 1.58 ? 1 : zoomLevel < 1.98 ? (1 - (zoomLevel - 1.58) / 0.40) : 0;
const countryLabelAlpha = zoomLevel < 1.72 ? 0 : zoomLevel < 2.0 ? ((zoomLevel - 1.72) / 0.28) : 1;

ctx.save();
ctx.setTransform(physScaleX, 0, 0, physScaleY, 0, 0);

// 1. Classic cartographic tracked italic ocean watermarks (smooth fade out when zooming in deep)
const oceanAlpha = zoomLevel < 2.0 ? 0.26 : zoomLevel < 3.2 ? 0.26 * (1 - (zoomLevel - 2.0) / 1.2) : 0;
if (gfxSettings.gridLabels && oceanAlpha > 0.02) {
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const oceanFontPx = Math.round(Math.max(8.8, Math.min(12.2, 9.4 + (zoomLevel - 1) * 1.35)) * 10) / 10;
const medFontPx = Math.round(Math.max(7.6, Math.min(9.8, 7.6 + (zoomLevel - 1.5) * 0.95)) * 10) / 10;
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
for (let oi = 0; oi < ATLAS_OCEAN_LABELS.length; oi++) {
const ol = ATLAS_OCEAN_LABELS[oi];
const isMed = ol.text === 'MER MÉDITERRANÉE';
if (isMed && zoomLevel < 1.85) continue;
const sx = ol.xy[0] * totalScale + tileOffX;
const sy = ol.xy[1] * totalScale + offsetY;
if (sx < -120 || sx > cw + 120 || sy < -20 || sy > ch + 20) continue;
const fPx = isMed ? medFontPx : oceanFontPx;
ctx.font = `italic 600 ${fPx}px Georgia, "Times New Roman", ${SF_FONT}`;
const spaced = ol.text.split('').join('\u200A');
ctx.lineWidth = 2.2;
ctx.strokeStyle = `rgba(3, 10, 24, ${(oceanAlpha * 1.45).toFixed(3)})`;
ctx.strokeText(spaced, sx, sy);
ctx.fillStyle = `rgba(176, 214, 250, ${oceanAlpha.toFixed(3)})`;
ctx.fillText(spaced, sx, sy);
}
}
}

// 2. Prominent continent names + Top 5 world ranking powers when zoomed out (< 2.0x)
if (contFade > 0.02) {
ctx.save();
ctx.globalAlpha = contFade;
const contFontPx = Math.round((isNarrowMob ? 10.6 : 13.0) * Math.min(1.25, a11yLabelScale) * 10) / 10;
const contSubFontPx = Math.round((isNarrowMob ? 8.2 : 9.4) * Math.min(1.2, a11yLabelScale) * 10) / 10;
const macroRects = [];
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
for (let ci = 0; ci < CONTINENTS_DEF.length; ci++) {
const c = CONTINENTS_DEF[ci];
if (!c.labelXY) continue;
const sx = c.labelXY[0] * totalScale + tileOffX;
const sy = c.labelXY[1] * totalScale + offsetY;
if (sx < -120 || sx > cw + 120 || sy < -28 || sy > ch + 28) continue;
const st = frameContStatus[c.id];
const isFocusC = state.inspectedContinent === c.id;
const cAccent = c.accent || '#38BDF8';
const cRgb = c.accentRgb || '56, 189, 248';
const contTitle = (c.shortLabel || c.name.toUpperCase()).split('').join('\u200A');
ctx.font = `800 ${contFontPx}px ${a11yFontStack}`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
const tw = measureTextCached(ctx, contTitle);
ctx.lineWidth = 4.0;
ctx.lineJoin = 'round';
ctx.strokeStyle = 'rgba(3, 7, 18, 0.92)';
ctx.strokeText(contTitle, sx, sy);
ctx.fillStyle = (st && st.active) ? '#86EFAC' : isFocusC ? '#FFFFFF' : '#F4F7FC';
ctx.fillText(contTitle, sx, sy);
// Architectural continental underline with subtle end diamonds
const ruleHalf = tw * 0.40;
const ruleY = sy + contFontPx * 0.68;
const ruleCol = (st && st.active) ? 'rgba(74, 222, 128, 0.85)' : isFocusC ? cAccent : `rgba(${cRgb}, 0.82)`;
ctx.strokeStyle = ruleCol;
ctx.lineWidth = isFocusC ? 1.85 : 1.25;
ctx.beginPath();
ctx.moveTo(sx - ruleHalf, ruleY);
ctx.lineTo(sx + ruleHalf, ruleY);
ctx.stroke();
ctx.fillStyle = ruleCol;
ctx.beginPath();
ctx.arc(sx - ruleHalf, ruleY, 1.4, 0, Math.PI * 2);
ctx.arc(sx + ruleHalf, ruleY, 1.4, 0, Math.PI * 2);
ctx.fill();
let rectBottom = ruleY + 4;
// Subtle pact status caption for direct-pact continents (SA, AF)
if (c.clickDirect && st) {
const subTxt = st.active ? 'Pacte actif ✓' : 'Pacte continental';
ctx.font = `600 ${contSubFontPx}px ${a11yFontStack}`;
const subY = ruleY + contSubFontPx * 0.95;
ctx.lineWidth = 2.6;
ctx.strokeStyle = 'rgba(4, 8, 18, 0.88)';
ctx.strokeText(subTxt, sx, subY);
ctx.fillStyle = st.active ? '#6EE7B7' : cAccent;
ctx.fillText(subTxt, sx, subY);
rectBottom = subY + contSubFontPx * 0.7 + 3;
}
macroRects.push({
minX: sx - tw * 0.5 - 6,
minY: sy - contFontPx * 0.65 - 4,
maxX: sx + tw * 0.5 + 6,
maxY: rectBottom
});
}
}

// 2b. Top 5 globally ranked powers visible alongside continent names when zoomed out (sleek architectural plates)
const top5Alpha = Math.max(0, 1 - countryLabelAlpha);
const top5List = catalog.top5Items || [];
if (top5Alpha > 0.03 && top5List.length > 0) {
ctx.globalAlpha = contFade * top5Alpha;
const t5FontPx = Math.round((isNarrowMob ? 8.8 : 9.8) * Math.min(1.2, a11yLabelScale) * 10) / 10;
const t5H = Math.round((isNarrowMob ? 15.6 : 17.4) * Math.min(1.18, a11yLabelScale) * 10) / 10;
const t5FlagW = Math.round((isNarrowMob ? 10.5 : 12.0) * Math.min(1.15, a11yLabelScale) * 10) / 10;
const t5FlagH = Math.round((isNarrowMob ? 7.4 : 8.4) * Math.min(1.15, a11yLabelScale) * 10) / 10;
ctx.font = `700 ${t5FontPx}px ${a11yFontStack}`;
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
const yShifts = [0, 21, -21, 36, -36];
for (let ti = 0; ti < top5List.length; ti++) {
const it = top5List[ti];
const { def, n, isPlayer, top5Rank } = it;
const ctrlId = n ? (n.annexedBy || n.id) : def.id;
const baseName = (isPlayer && state.formedNation) ? state.formedNation.short : def.name;
const lbl = `#${top5Rank} ${baseName}`;
const tw = measureTextCached(ctx, lbl);
const plateW = tw + t5FlagW + 15;
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
const anchorX = it.fxRaw * totalScale + tileOffX;
const anchorY = it.fyRaw * totalScale + offsetY;
if (anchorX < -80 || anchorX > cw + 80 || anchorY < -28 || anchorY > ch + 28) continue;
let placed = null;
for (let si = 0; si < yShifts.length; si++) {
const px = anchorX - plateW * 0.5;
const py = anchorY + yShifts[si] - t5H * 0.5;
const rMinX = px - 3, rMinY = py - 3, rMaxX = px + plateW + 3, rMaxY = py + t5H + 3;
if (rMaxX < 4 || rMinX > cw - 4 || rMaxY < 4 || rMinY > ch - 4) continue;
let hit = false;
for (let ri = 0; ri < macroRects.length; ri++) {
const r = macroRects[ri];
if (rMinX < r.maxX && rMaxX > r.minX && rMinY < r.maxY && rMaxY > r.minY) {
hit = true;
break;
}
}
if (!hit) {
placed = { px, py, rect: { minX: rMinX, minY: rMinY, maxX: rMaxX, maxY: rMaxY } };
break;
}
}
if (!placed) {
const px = anchorX - plateW * 0.5;
const py = anchorY + 22 - t5H * 0.5;
placed = { px, py, rect: { minX: px - 2, minY: py - 2, maxX: px + plateW + 2, maxY: py + t5H + 2 } };
}
macroRects.push(placed.rect);
const { px, py } = placed;
drawRoundedCapsule(ctx, px, py, plateW, t5H, 4.5);
ctx.fillStyle = isPlayer
? 'rgba(10, 26, 54, 0.92)'
: top5Rank === 1
? 'rgba(26, 20, 9, 0.92)'
: 'rgba(8, 14, 26, 0.88)';
ctx.fill();
ctx.strokeStyle = isPlayer
? 'rgba(56, 189, 248, 0.85)'
: top5Rank === 1
? 'rgba(250, 204, 21, 0.82)'
: 'rgba(251, 191, 36, 0.42)';
ctx.lineWidth = top5Rank === 1 || isPlayer ? 1.1 : 0.85;
ctx.stroke();
// Crisp left sovereign accent stripe
ctx.fillStyle = isPlayer ? '#38BDF8' : top5Rank === 1 ? '#FACC15' : 'rgba(251, 191, 36, 0.72)';
ctx.fillRect(px + 1.2, py + 2.8, 2.0, t5H - 5.6);
drawFlagSprite(ctx, ctrlId, px + 5.5, py + (t5H - t5FlagH) * 0.5, t5FlagW, t5FlagH);
ctx.lineWidth = 1.8;
ctx.strokeStyle = 'rgba(4, 8, 18, 0.85)';
ctx.strokeText(lbl, px + t5FlagW + 9.0, py + t5H * 0.5 + 0.3);
ctx.fillStyle = top5Rank === 1 ? '#FEF08A' : isPlayer ? '#FFFFFF' : '#F1F5F9';
ctx.fillText(lbl, px + t5FlagW + 9.0, py + t5H * 0.5 + 0.3);
}
}
}
ctx.restore();
}

// 3–6. Country-level typography (hidden when zoomed out maximally; full baseline at >= 2.0x)
if (countryLabelAlpha > 0.02) {
ctx.save();
ctx.globalAlpha = countryLabelAlpha;

// 3. Formed-nation / Federation golden banner
if (catalog.banner) {
const bTxt = `👑 ${catalog.banner.title.toUpperCase()}`;
ctx.font = `800 ${Math.round((11.5 * a11yLabelScale) * 10) / 10}px ${a11yFontStack}`;
ctx.textAlign = 'center';
ctx.textBaseline = 'alphabetic';
ctx.lineWidth = 3.2;
ctx.strokeStyle = 'rgba(6, 10, 22, 0.92)';
ctx.fillStyle = '#FDE047';
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const bx = catalog.banner.x * totalScale + (offsetX + tileK * mapW);
const by = catalog.banner.y * totalScale + offsetY - 17;
if (bx < -120 || bx > cw + 120 || by < -24 || by > ch + 24) continue;
ctx.strokeText(bTxt, bx, by);
ctx.fillText(bTxt, bx, by);
}
}

// 4. Crisp screen-space capital emblems (star/diamond for player & superpowers, clean ringed dots for others)
const isPlayerRoyal = state.regime === 'monarchie' || Boolean(state.formedNation);
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
for (let i = 0; i < items.length; i++) {
const it = items[i];
const sx = it.cx * totalScale + tileOffX;
const sy = it.cy * totalScale + offsetY;
if (sx < -16 || sx > cw + 16 || sy < -16 || sy > ch + 16) continue;
if (!it.isPlayer && !it.isInsp && !it.isWarEnemy && !it.isSuper && !it.isMajor) {
if (it.def.tier === 'regionale' && zoomLevel < 1.25) continue;
if (it.def.tier === 'petite' && zoomLevel < 1.85) continue;
}
const inWorldCrisis = crisisActors !== null && crisisActors.has(it.def.id);
const dotR = it.isPlayer ? 3.8 : it.isSuper ? 2.9 : it.isMajor ? 2.3 : 1.85;
if (gfxSettings.capitalGlow && (it.isPlayer || it.isInsp || it.isSuper || (it.isMajor && zoomLevel >= 1.35))) {
const haloR = it.isPlayer ? 13.5 : it.isSuper ? 10.0 : 7.0;
const glowKind = it.isPlayer ? (isPlayerRoyal ? 'royal' : 'blue') : 'amber';
const gSpr = getCapitalGlowSprite(glowKind);
if (gSpr) ctx.drawImage(gSpr, sx - haloR, sy - haloR, haloR * 2, haloR * 2);
if (it.isPlayer || it.isSuper) {
ctx.beginPath();
ctx.arc(sx, sy, dotR + (it.isPlayer ? 2.6 : 2.0), 0, Math.PI * 2);
ctx.strokeStyle = it.isPlayer
? (isPlayerRoyal ? 'rgba(253, 224, 71, 0.78)' : 'rgba(100, 210, 255, 0.78)')
: 'rgba(251, 191, 36, 0.52)';
ctx.lineWidth = 0.9;
ctx.stroke();
}
}
if (it.def._isMicroState && (zoomLevel >= 2.2 || it.isInsp || it.isPlayer)) {
ctx.beginPath();
ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
ctx.strokeStyle = it.isPlayer ? '#38BDF8' : it.isInsp ? '#7DD3FC' : 'rgba(226, 232, 240, 0.52)';
ctx.lineWidth = 0.9;
ctx.stroke();
}
if (it.isPlayer || it.isSuper) {
// Crisp cartographic sovereign diamond emblem
const dr = dotR + 0.6;
ctx.beginPath();
ctx.moveTo(sx, sy - dr);
ctx.lineTo(sx + dr, sy);
ctx.lineTo(sx, sy + dr);
ctx.lineTo(sx - dr, sy);
ctx.closePath();
ctx.fillStyle = it.isPlayer ? (isPlayerRoyal ? '#FDE047' : '#38BDF8') : inWorldCrisis ? '#FF9F0A' : '#FEF08A';
ctx.fill();
ctx.strokeStyle = '#050A16';
ctx.lineWidth = 1.05;
ctx.stroke();
} else {
ctx.beginPath();
ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
ctx.fillStyle = inWorldCrisis ? '#FF9F0A' : '#F8FAFC';
ctx.fill();
ctx.strokeStyle = '#050A16';
ctx.lineWidth = 0.95;
ctx.stroke();
}
}
}

// 5. Sleek architectural sovereign name plates (sharp chamfered corners, diplomatic accent bar, crisp typography)
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
let pillsDrawn = 0;
for (let i = 0; i < items.length && pillsDrawn < maxPills; i++) {
const it = items[i];
const { def, n, isPlayer, isInsp, isWarEnemy, hasMergedLabel } = it;
const screenSpan = Math.max(it.effSpanW, it.effSpanH) * totalScale;
const isSmallCountry = it.baseCompact || (!hasMergedLabel && screenSpan < 64);
if (!isPlayer && !isInsp && !isWarEnemy && def.tier === 'petite' && zoomLevel < 1.75) continue;
const useCompact = isSmallCountry && (zoomLevel >= 2.0 || (!isPlayer && zoomLevel >= 1.4));
const curFont = useCompact ? smallPillFont : stdPillFont;
const curH = useCompact ? smallPillH : stdPillH;
const curFlagW = useCompact ? smallFlagW : stdFlagW;
const curFlagH = useCompact ? smallFlagH : stdFlagH;
const padInner = useCompact ? 9.5 : 12.5;
const flagOffX = useCompact ? 4.2 : 5.2;
const textGap = useCompact ? 6.2 : 7.8;
const baseCountryName = (isPlayer && state.formedNation) ? state.formedNation.short : def.name;
const ctrlId = n ? (n.annexedBy || n.id) : def.id;
const ownerRef = state.nations[ctrlId] || n;
const isAllyPlate = Boolean(!isPlayer && ownerRef && (ownerRef.allyWithPlayer || ownerRef.defensePactWithPlayer));
const isVassalPlate = Boolean(!isPlayer && ownerRef && ownerRef.vassalOf === state.playerId);
const useCapAnchor = !hasMergedLabel && ((it.isCompactZone && !showDetailedEuPills) || useCompact);

let statusSymbol = '';
if (a11ySettings.enhancedLabels || a11ySettings.mapPatterns) {
if (isPlayer) statusSymbol = '★ ';
else if (framePlayerWarSet.has(ctrlId)) statusSymbol = '⚔ ';
else if (isAllyPlate) statusSymbol = '🤝 ';
}
const label = (n && n.vassalOf && !(isPlayer && state.formedNation))
? `${statusSymbol}${baseCountryName} 👑`
: `${statusSymbol}${baseCountryName}`;
ctx.font = curFont;
const tw = measureTextCached(ctx, label);
const pillW = tw + curFlagW + padInner;
const plateRad = useCompact ? 3.2 : 4.2;

for (let tileK = tileMin; tileK <= tileMax && pillsDrawn < maxPills; tileK++) {
const tileOffX = offsetX + tileK * mapW;
const capSx = it.cx * totalScale + tileOffX;
const capSy = it.cy * totalScale + offsetY;
if (!n || !n.partition) {
const sx = (useCapAnchor ? it.cx : it.fxRaw) * totalScale + tileOffX;
let sy = (useCapAnchor ? it.cy : it.fyRaw) * totalScale + offsetY;
if (useCapAnchor) {
sy -= useCompact ? (curH * 0.72 + 4.5) : 14;
} else if (!hasMergedLabel && Math.abs(sx - capSx) < 26 && Math.abs(sy - capSy) < curH * 0.78 + 4) {
sy = capSy - (curH * 0.5 + 7.5);
}
const px = sx - pillW * 0.5;
const py = sy - curH * 0.5;
const sMinX = px - padPx;
const sMinY = py - padPx;
const sMaxX = px + pillW + padPx;
const sMaxY = py + curH + padPx;
if (sMaxX < 4 || sMinX > cw - 4 || sMaxY < 4 || sMinY > ch - 4) continue;
let collides = false;
for (let ri = 0; ri < drawnRects.length; ri++) {
const r = drawnRects[ri];
if (sMinX < r.maxX && sMaxX > r.minX && sMinY < r.maxY && sMaxY > r.minY) {
collides = true;
break;
}
}
if (collides) continue;
drawnRects.push({ minX: sMinX, minY: sMinY, maxX: sMaxX, maxY: sMaxY });
pillsDrawn++;
drawRoundedCapsule(ctx, px, py, pillW, curH, plateRad);
ctx.fillStyle = a11ySettings.highContrast
? (isPlayer ? '#02152E' : '#030712')
: (isPlayer ? 'rgba(9, 24, 50, 0.90)' : isWarEnemy ? 'rgba(42, 11, 18, 0.86)' : useCompact ? 'rgba(7, 13, 24, 0.76)' : 'rgba(8, 15, 28, 0.82)');
ctx.fill();
ctx.strokeStyle = a11ySettings.highContrast
? (isPlayer ? '#FDE047' : isInsp ? '#38BDF8' : '#E2E8F0')
: (isPlayer ? 'rgba(56, 189, 248, 0.85)' : isWarEnemy ? 'rgba(244, 63, 94, 0.72)' : isInsp ? 'rgba(125, 211, 252, 0.84)' : isAllyPlate ? 'rgba(52, 211, 153, 0.48)' : 'rgba(190, 212, 240, 0.22)');
ctx.lineWidth = a11ySettings.highContrast ? (isPlayer || isInsp ? 1.7 : 1.2) : (isPlayer || isInsp || isWarEnemy ? 1.1 : 0.72);
ctx.stroke();
// Subtle left sovereign status accent bar for diplomatic instant-read
if (!a11ySettings.highContrast && (isPlayer || isWarEnemy || isAllyPlate || isVassalPlate || isInsp)) {
ctx.fillStyle = isPlayer ? (isPlayerRoyal ? '#FACC15' : '#38BDF8') : isWarEnemy ? '#FB7185' : isAllyPlate ? '#34D399' : isVassalPlate ? '#38BDF8' : '#7DD3FC';
ctx.fillRect(px + 1.0, py + 2.4, 1.8, curH - 4.8);
}
drawFlagSprite(ctx, ctrlId, px + flagOffX, py + (curH - curFlagH) * 0.5, curFlagW, curFlagH);
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
ctx.lineWidth = a11ySettings.highContrast ? 2.2 : 1.7;
ctx.strokeStyle = 'rgba(4, 8, 18, 0.82)';
ctx.strokeText(label, px + curFlagW + textGap, py + curH * 0.5 + 0.3);
ctx.fillStyle = a11ySettings.highContrast ? '#FFFFFF' : (isPlayer ? '#FFFFFF' : isWarEnemy ? '#FFE4E6' : 'rgba(242, 247, 255, 0.95)');
ctx.fillText(label, px + curFlagW + textGap, py + curH * 0.5 + 0.3);
} else {
const sx = it.fxRaw * totalScale + tileOffX;
const sy = it.fyRaw * totalScale + offsetY - 8;
const sMinX = sx - tw * 0.5 - padPx;
const sMinY = sy - padPx;
const sMaxX = sx + tw * 0.5 + padPx;
const sMaxY = sy + 13 + padPx;
if (sMaxX < 4 || sMinX > cw - 4 || sMaxY < 4 || sMinY > ch - 4) continue;
let collides = false;
for (let ri = 0; ri < drawnRects.length; ri++) {
const r = drawnRects[ri];
if (sMinX < r.maxX && sMaxX > r.minX && sMinY < r.maxY && sMaxY > r.minY) {
collides = true;
break;
}
}
if (collides) continue;
drawnRects.push({ minX: sMinX, minY: sMinY, maxX: sMaxX, maxY: sMaxY });
pillsDrawn++;
ctx.textAlign = 'center';
ctx.textBaseline = 'top';
ctx.strokeStyle = 'rgba(8, 12, 24, 0.90)';
ctx.lineWidth = 2.4;
ctx.strokeText(baseCountryName, sx, sy);
ctx.fillStyle = '#F5F7FA';
ctx.fillText(baseCountryName, sx, sy);
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
}
}
}

// 6. Minimalist haloed capital labels (clean text beside dot, progressive reveal on zoom)
let capsDrawn = 0;
ctx.font = capFont;
ctx.textBaseline = 'middle';
const capH = capFontPx + 3;
const capPad = 2.5;
for (let i = 0; i < items.length && capsDrawn < maxCaps; i++) {
const it = items[i];
const { def, isPlayer, isInsp, isWarEnemy, isSuper, isMajor } = it;
const eligibleCap = isPlayer || isInsp || isWarEnemy
|| (isSuper && zoomLevel >= 1.45)
|| (isMajor && zoomLevel >= 1.80)
|| (def.tier === 'regionale' && zoomLevel >= 2.35)
|| zoomLevel >= 3.2;
if (!eligibleCap) continue;
const capName = (isPlayer && state.formedNation && state.formedNation.capital)
? state.formedNation.capital
: def.capital;
if (!capName) continue;
const countryNameRef = (isPlayer && state.formedNation) ? state.formedNation.short : def.name;
if (capName.trim().toLowerCase() === String(countryNameRef || '').trim().toLowerCase()) continue;
const tw = measureTextCached(ctx, capName);
const dotR = isPlayer ? 4.4 : isSuper ? 3.5 : 2.8;
const gap = dotR + 4.2;
for (let tileK = tileMin; tileK <= tileMax && capsDrawn < maxCaps; tileK++) {
const tileOffX = offsetX + tileK * mapW;
const capSx = it.cx * totalScale + tileOffX;
const capSy = it.cy * totalScale + offsetY;
if (capSx < -40 || capSx > cw + 40 || capSy < -18 || capSy > ch + 18) continue;
const slots = [
{ x: capSx + gap, y: capSy, align: 'left', bx: capSx + gap, by: capSy - capH * 0.5 },
{ x: capSx - gap, y: capSy, align: 'right', bx: capSx - gap - tw, by: capSy - capH * 0.5 },
{ x: capSx, y: capSy + dotR + 6.5, align: 'center', bx: capSx - tw * 0.5, by: capSy + dotR + 6.5 - capH * 0.5 },
{ x: capSx, y: capSy - dotR - 6.5, align: 'center', bx: capSx - tw * 0.5, by: capSy - dotR - 6.5 - capH * 0.5 }
];
let chosen = null;
for (let si = 0; si < slots.length; si++) {
const s = slots[si];
const sMinX = s.bx - capPad;
const sMinY = s.by - capPad;
const sMaxX = s.bx + tw + capPad;
const sMaxY = s.by + capH + capPad;
if (sMinX < 6 || sMaxX > cw - 6 || sMinY < 6 || sMaxY > ch - 6) continue;
let hit = false;
for (let ri = 0; ri < drawnRects.length; ri++) {
const r = drawnRects[ri];
if (sMinX < r.maxX && sMaxX > r.minX && sMinY < r.maxY && sMaxY > r.minY) {
hit = true;
break;
}
}
if (!hit) {
chosen = { s, rect: { minX: sMinX, minY: sMinY, maxX: sMaxX, maxY: sMaxY } };
break;
}
}
if (!chosen) continue;
drawnRects.push(chosen.rect);
capsDrawn++;
ctx.textAlign = chosen.s.align;
ctx.lineWidth = 2.6;
ctx.strokeStyle = 'rgba(4, 8, 18, 0.90)';
ctx.strokeText(capName, chosen.s.x, chosen.s.y);
ctx.fillStyle = isPlayer ? '#FEF08A' : isInsp ? '#7DD3FC' : 'rgba(218, 229, 244, 0.92)';
ctx.fillText(capName, chosen.s.x, chosen.s.y);
}
}
ctx.restore();
}

// 7. Cartographic viewport-edge Lat/Lon coordinate ruler with precision tick marks + minimalist Compass Rose
if (gfxSettings.gridLabels && cw >= 520) {
ctx.font = `600 8.5px ${SF_FONT}`;
ctx.strokeStyle = 'rgba(148, 197, 255, 0.28)';
ctx.lineWidth = 0.85;
ctx.textBaseline = 'middle';
ctx.textAlign = 'left';
const latList = [60, 30, 0, -30, -55];
for (let li = 0; li < latList.length; li++) {
const lat = latList[li];
const ptLat = typeof projectLonLatUnclampedLat === 'function' ? projectLonLatUnclampedLat(0, lat) : projectLonLat(0, lat);
const sy = ptLat[1] * totalScale + offsetY;
if (sy < 54 || sy > ch - 52) continue;
ctx.beginPath();
ctx.moveTo(0, sy);
ctx.lineTo(5, sy);
ctx.stroke();
const txt = lat === 0 ? '0°' : (lat > 0 ? `${lat}°N` : `${-lat}°S`);
ctx.lineWidth = 2.2;
ctx.strokeStyle = 'rgba(4, 10, 22, 0.72)';
ctx.strokeText(txt, 8, sy);
ctx.fillStyle = lat === 0 ? 'rgba(125, 211, 252, 0.62)' : 'rgba(165, 206, 250, 0.44)';
ctx.fillText(txt, 8, sy);
ctx.strokeStyle = 'rgba(148, 197, 255, 0.28)';
ctx.lineWidth = 0.85;
}
ctx.textAlign = 'center';
ctx.textBaseline = 'bottom';
const lonList = [-120, -60, 0, 60, 120, 180];
for (let tk = tileMin; tk <= tileMax; tk++) {
const tkOff = offsetX + tk * mapW;
for (let lo = 0; lo < lonList.length; lo++) {
const lon = lonList[lo];
const ptLon = projectLonLat(lon, 0);
const sx = ptLon[0] * totalScale + tkOff;
if (sx < 88 || sx > cw - 120) continue;
ctx.beginPath();
ctx.moveTo(sx, ch);
ctx.lineTo(sx, ch - 5);
ctx.stroke();
const txt = lon === 0 ? '0°' : lon === 180 ? '180°' : (lon > 0 ? `${lon}°E` : `${-lon}°W`);
ctx.lineWidth = 2.2;
ctx.strokeStyle = 'rgba(4, 10, 22, 0.72)';
ctx.strokeText(txt, sx, ch - 7);
ctx.fillStyle = lon === 0 ? 'rgba(125, 211, 252, 0.58)' : 'rgba(165, 206, 250, 0.42)';
ctx.fillText(txt, sx, ch - 7);
ctx.strokeStyle = 'rgba(148, 197, 255, 0.28)';
ctx.lineWidth = 0.85;
}
}
// Minimalist geometric Nautical Compass Rose in the bottom-right above zoom controls (desktop only)
if (cw >= 820 && ch >= 420 && !document.body.classList.contains('mode-start-map')) {
const crX = cw - 34;
const crY = ch - (gfxSettings.fpsHud ? 104 : 78);
const crR = 16;
ctx.save();
ctx.translate(crX, crY);
ctx.globalAlpha = 0.42;
// Outer azimuth ring
ctx.strokeStyle = 'rgba(148, 197, 255, 0.55)';
ctx.lineWidth = 0.75;
ctx.beginPath();
ctx.arc(0, 0, crR, 0, Math.PI * 2);
ctx.stroke();
ctx.beginPath();
ctx.arc(0, 0, crR - 3.5, 0, Math.PI * 2);
ctx.strokeStyle = 'rgba(148, 197, 255, 0.28)';
ctx.stroke();
// Secondary diagonal points
ctx.fillStyle = 'rgba(148, 197, 255, 0.40)';
for (let a = 0; a < 4; a++) {
  ctx.save();
  ctx.rotate(Math.PI * 0.25 + a * Math.PI * 0.5);
  ctx.beginPath();
  ctx.moveTo(0, -crR * 0.62);
  ctx.lineTo(1.7, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
// Primary cardinal needle (North illuminated in sky-cyan)
ctx.fillStyle = '#7DD3FC';
ctx.beginPath();
ctx.moveTo(0, -crR - 2);
ctx.lineTo(2.4, 0);
ctx.lineTo(-2.4, 0);
ctx.closePath();
ctx.fill();
ctx.fillStyle = 'rgba(148, 197, 255, 0.45)';
ctx.beginPath();
ctx.moveTo(0, crR + 1);
ctx.lineTo(2.2, 0);
ctx.lineTo(-2.2, 0);
ctx.closePath();
ctx.fill();
ctx.beginPath();
ctx.moveTo(crR + 1, 0);
ctx.lineTo(0, 2.0);
ctx.lineTo(0, -2.0);
ctx.closePath();
ctx.fill();
ctx.beginPath();
ctx.moveTo(-crR - 1, 0);
ctx.lineTo(0, 2.0);
ctx.lineTo(0, -2.0);
ctx.closePath();
ctx.fill();
// Center pivot dot & N marker
ctx.fillStyle = '#E0F2FE';
ctx.beginPath();
ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
ctx.fill();
ctx.font = `700 7.5px ${SF_FONT}`;
ctx.textAlign = 'center';
ctx.textBaseline = 'bottom';
ctx.fillStyle = '#BAE6FD';
ctx.fillText('N', 0, -crR - 3.5);
ctx.restore();
}
}
ctx.restore();
}
let _vignetteSprite = null;
let _atmSheenBlueSprite = null;
let _atmSheenAlertSprite = null;
function ensureAtmosphereSprites() {
if (_vignetteSprite) return;
const vcv = document.createElement('canvas');
vcv.width = 256; vcv.height = 256;
const vctx = vcv.getContext('2d');
const vg = vctx.createRadialGradient(128, 128, 76, 128, 128, 170);
vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
vg.addColorStop(0.74, 'rgba(3, 8, 20, 0.14)');
vg.addColorStop(1, 'rgba(2, 5, 14, 0.46)');
vctx.fillStyle = vg;
vctx.fillRect(0, 0, 256, 256);
_vignetteSprite = vcv;
const makeSheen = (c0, c1) => {
const scv = document.createElement('canvas');
scv.width = 256; scv.height = 256;
const sctx = scv.getContext('2d');
const sg = sctx.createRadialGradient(128, 128, 4, 128, 128, 126);
sg.addColorStop(0, c0);
sg.addColorStop(0.52, c1);
sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
sctx.fillStyle = sg;
sctx.fillRect(0, 0, 256, 256);
return scv;
};
_atmSheenBlueSprite = makeSheen('rgba(147, 218, 255, 0.082)', 'rgba(56, 189, 248, 0.020)');
_atmSheenAlertSprite = makeSheen('rgba(244, 63, 94, 0.070)', 'rgba(244, 63, 94, 0.018)');
}
let _lastStaticFrameSig = '';
let _fpsAccumFrames = 0;
let _fpsLastStamp = 0;
let _fpsSmoothed = 60;
let _frameCostSmoothed = 4.0;
const _fpsPillEl = document.getElementById('map-fps-pill');
const _fpsTextEl = document.getElementById('map-fps-text');
const _fpsPopEl = document.getElementById('fps-live-popover');
function logFpsAutoEvent(msg) {
const nowStr = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
_fpsAutoLog.unshift({ time: nowStr, msg });
if (_fpsAutoLog.length > 8) _fpsAutoLog.length = 8;
renderLiveFpsMonitorUI();
}
function saveOnlineFpsProfile(forceNow = false) {
const nowMs = Date.now();
if (!forceNow && (nowMs - _fpsProfileLastSaveTs) < 8000) return;
_fpsProfileLastSaveTs = nowMs;
const userObj = (window.CloudSavesAPI && typeof window.CloudSavesAPI.getState === 'function')
? window.CloudSavesAPI.getState().user
: null;
const profile = {
fps: Math.round(_fpsSmoothed),
avgFps: Math.round(_fpsAvg10s),
low1Pct: Math.round(_fpsLow1Pct),
frameMs: Math.round(_frameCostSmoothed * 10) / 10,
refreshHz: _detectedRefreshHz,
preset: gfxSettings.preset,
targetFps: gfxSettings.targetFps,
dpr: Math.round(cachedMapDpr * 100) / 100,
adaptiveDprPct: Math.round(_adaptiveDprScale * 100),
lodLevel: _adaptiveLodLevel,
autoQuality: Boolean(gfxSettings.adaptiveFluidity),
online: !isEffectiveOffline(),
account: userObj ? (userObj.email || userObj.name || 'Connecté') : 'Invité Web',
updatedAt: nowMs
};
window.HegemonieLiveTelemetry = profile;
try {
localStorage.setItem(FPS_PROFILE_STORAGE_KEY, JSON.stringify(profile));
} catch (_) {}
}
function applyLiveAutoQualityTier(newTier, reasonText, notifyToast = true) {
const p = GFX_PRESETS[newTier];
if (!p) return;
const prevTier = gfxSettings.preset;
const prevIdx = GFX_TIER_ORDER.indexOf(prevTier);
const nextIdx = GFX_TIER_ORDER.indexOf(newTier);
gfxSettings.preset = newTier;
gfxSettings.maxDpr = p.maxDpr;
gfxSettings.targetFps = newTier === 'max'
? (_detectedRefreshHz >= 90 ? 120 : 60)
: newTier === 'eco'
? 30
: 60;
gfxSettings.maxBackingPx = p.maxBackingPx || 4096;
gfxSettings.glassBlur = p.glassBlur;
gfxSettings.coastalHalo = p.coastalHalo;
gfxSettings.gridLabels = p.gridLabels;
gfxSettings.terrainRelief = p.terrainRelief;
gfxSettings.atmosphereFx = p.atmosphereFx;
gfxSettings.capitalGlow = p.capitalGlow;
const nowTs = performance.now();
saveGraphicsSettings();
applyGraphicsSettingsToDOM(true);
_adaptiveDprScale = 1.0;
_adaptiveLodLevel = 0;
_adaptiveStressStreak = 0;
_adaptiveHeadroomStreak = 0;
_adaptiveLastAdjTs = nowTs;
_autoStableSinceTs = 0;
_autoStressSinceTs = 0;
_autoQualityPhase = 'cooldown';
if (nextIdx !== -1 && prevIdx !== -1 && nextIdx < prevIdx) {
_autoTierCeilingIdx = Math.min(_autoTierCeilingIdx, nextIdx);
}
logFpsAutoEvent(reasonText);
saveOnlineFpsProfile(true);
if (notifyToast && typeof showToast === 'function') {
const isUp = nextIdx > prevIdx;
showToast(
`Qualité auto : ${GFX_TIER_LABELS[newTier] || newTier}`,
`${reasonText} (pause 20s avant prochain ajustement)`,
isUp ? 'good' : 'info',
isUp ? '✨' : '🚀',
3600
);
}
}
function startLiveFpsCalibration() {
if (_fpsCalibState.active) return;
if (document.getElementById('modal-settings')?.classList.contains('open')) {
closeModal('modal-settings');
}
if (_fpsPopEl) _fpsPopEl.classList.add('open');
if (_fpsPillEl) _fpsPillEl.classList.add('active', 'calibrating');
const nowTs = performance.now();
_fpsCalibState = { active: true, startTs: nowTs, endTs: nowTs + 3000, samples: [], msSamples: [] };
_adaptiveDprScale = 1.0;
_adaptiveLodLevel = 0;
_autoTierCeilingIdx = 3;
_autoQualityPhase = 'analyzing';
_autoStableSinceTs = 0;
logFpsAutoEvent(`⚡ Calibration FPS (3s) démarrée · Écran ${_detectedRefreshHz} Hz…`);
if (typeof showToast === 'function') {
showToast(
'Calibration FPS en direct (3s)',
'Mesure réelle de vos FPS puis choix automatique de la qualité optimale…',
'info',
'⚡',
3000
);
}
renderLiveFpsMonitorUI();
}
function finishLiveFpsCalibration(nowTs) {
_fpsCalibState.active = false;
if (_fpsPillEl) _fpsPillEl.classList.remove('calibrating');
const sam = _fpsCalibState.samples;
const msSam = _fpsCalibState.msSamples;
const avgFps = sam.length > 0 ? sam.reduce((a, b) => a + b, 0) / sam.length : _fpsSmoothed;
const avgMs = msSam.length > 0 ? msSam.reduce((a, b) => a + b, 0) / msSam.length : _frameCostSmoothed;
const sorted = [...sam].sort((a, b) => a - b);
const lowFps = sorted.length > 0 ? sorted[Math.max(0, Math.floor(sorted.length * 0.1))] : avgFps;
gfxSettings.adaptiveFluidity = true;
let chosen = 'balanced';
if (_detectedRefreshHz >= 90 && avgFps >= 88 && avgMs <= 6.8 && lowFps >= 72) {
chosen = 'max';
} else if (avgFps >= 54 && avgMs <= 9.5 && lowFps >= 45) {
chosen = 'ultra';
} else if (avgFps >= 36 && avgMs <= 16.5) {
chosen = 'balanced';
} else {
chosen = 'eco';
}
gfxSettings.autoMode = true;
gfxSettings.detectedPreset = chosen;
_autoTierCeilingIdx = 3;
applyLiveAutoQualityTier(
chosen,
`✓ Calibré (${Math.round(avgFps)} FPS moy · ${avgMs.toFixed(1)} ms · ${_detectedRefreshHz} Hz) → ${GFX_TIER_LABELS[chosen]}`,
true
);
}
function drawFpsSparklineOnCanvas(cvEl) {
if (!cvEl) return;
const ctx = cvEl.getContext('2d');
if (!ctx) return;
const w = cvEl.width;
const h = cvEl.height;
ctx.clearRect(0, 0, w, h);
const target = Math.max(30, gfxSettings.targetFps || 60);
const maxScale = Math.max(target * 1.18, _detectedRefreshHz >= 110 ? 135 : 75);
const targetY = Math.max(5, Math.min(h - 5, h - (target / maxScale) * (h - 8) - 4));
ctx.save();
ctx.strokeStyle = 'rgba(100, 210, 255, 0.34)';
ctx.lineWidth = 1;
ctx.setLineDash([4, 4]);
ctx.beginPath();
ctx.moveTo(0, targetY);
ctx.lineTo(w, targetY);
ctx.stroke();
ctx.setLineDash(_DASH_EMPTY);
if (_fpsHistCount >= 2) {
const count = Math.min(_FPS_HIST_LEN, _fpsHistCount);
const startIdx = (_fpsHistCursor - count + _FPS_HIST_LEN) % _FPS_HIST_LEN;
const stepX = w / Math.max(1, _FPS_HIST_LEN - 1);
const offX = (_FPS_HIST_LEN - count) * stepX;
const curFps = _fpsSmoothed;
const strokeCol = curFps >= target * 0.88 ? '#4ADE80' : curFps >= target * 0.68 ? '#38BDF8' : curFps >= target * 0.48 ? '#FACC15' : '#FF453A';
const fillCol = curFps >= target * 0.88 ? 'rgba(74, 222, 128, 0.18)' : curFps >= target * 0.68 ? 'rgba(56, 189, 248, 0.16)' : curFps >= target * 0.48 ? 'rgba(250, 204, 21, 0.16)' : 'rgba(255, 69, 58, 0.20)';
ctx.beginPath();
for (let i = 0; i < count; i++) {
const v = _fpsHistory[(startIdx + i) % _FPS_HIST_LEN];
const px = offX + i * stepX;
const py = Math.max(3, Math.min(h - 3, h - (v / maxScale) * (h - 8) - 4));
if (i === 0) ctx.moveTo(px, py);
else ctx.lineTo(px, py);
}
ctx.strokeStyle = strokeCol;
ctx.lineWidth = 1.8;
ctx.stroke();
ctx.lineTo(offX + (count - 1) * stepX, h);
ctx.lineTo(offX, h);
ctx.closePath();
ctx.fillStyle = fillCol;
ctx.fill();
}
ctx.restore();
}
function renderLiveFpsMonitorUI() {
const popOpen = Boolean(_fpsPopEl && _fpsPopEl.classList.contains('open'));
const settingsOpen = Boolean(document.getElementById('modal-settings')?.classList.contains('open'));
if (!popOpen && !settingsOpen) return;
const isOnline = !isEffectiveOffline();
const userObj = (window.CloudSavesAPI && typeof window.CloudSavesAPI.getState === 'function')
? window.CloudSavesAPI.getState().user
: null;
const netLabel = isOnline
? `🟢 En ligne${userObj ? ' · Cloud' : ''} · ${_detectedRefreshHz} Hz`
: `${isOfflineModeEnabled() ? '✈️ Mode Hors Ligne' : '⚪ Hors ligne'} · ${_detectedRefreshHz} Hz`;
const shownFps = Math.round(_fpsSmoothed);
const avgFps = Math.round(_fpsAvg10s);
const lowFps = Math.round(_fpsLow1Pct);
const tierLbl = GFX_TIER_LABELS[gfxSettings.preset] || 'Personnalisé';
const dynPct = Math.round(_adaptiveDprScale * 100);
const effDpr = cachedMapDpr;
const target = Math.max(30, gfxSettings.targetFps || 60);
const nowTs = performance.now();
const cooldownRemSec = _adaptiveLastAdjTs > 0
? Math.max(0, Math.ceil((AUTO_GFX_MIN_INTERVAL_MS - (nowTs - _adaptiveLastAdjTs)) / 1000))
: 0;
const stableHoldPct = _autoStableSinceTs > 0
? Math.min(100, Math.round(((nowTs - _autoStableSinceTs) / AUTO_GFX_STABLE_HOLD_MS) * 100))
: 0;
const logHtml = _fpsAutoLog.length > 0
? _fpsAutoLog.slice(0, 4).map(e => `<div><span class="tabular" style="color:#64D2FF">${escapeHTML(e.time)}</span> · ${escapeHTML(e.msg)}</div>`).join('')
: '<span>Analyse FPS continue en cours — recherche de stabilité…</span>';
let phaseStatusTxt = '';
let phaseColor = '#93C5FD';
if (_fpsCalibState.active) {
const rem = Math.max(0.1, (_fpsCalibState.endTs - nowTs) / 1000).toFixed(1);
phaseStatusTxt = `⚡ Calibration (${rem}s) — mesure de votre fluidité réelle…`;
phaseColor = '#FDE047';
} else if (!gfxSettings.adaptiveFluidity) {
phaseStatusTxt = `✋ Qualité auto désactivée (${tierLbl}).`;
phaseColor = '#CBD5E1';
} else if (_autoQualityPhase === 'stable') {
phaseStatusTxt = `✅ Stabilité atteinte (${_fpsStabilityPct} %) · ${tierLbl} verrouillé (surveillance passive).`;
phaseColor = '#86EFAC';
} else if (cooldownRemSec > 0) {
phaseStatusTxt = `⏳ Analyse (stabilisation ${stableHoldPct} %) · Prochain ajustement min. dans ${cooldownRemSec}s.`;
phaseColor = '#FDE68A';
} else {
phaseStatusTxt = `🔍 Analyse (stabilité ${stableHoldPct} % · ±${_fpsJitter.toFixed(1)} FPS) · Cible ${target} FPS.`;
phaseColor = '#93C5FD';
}
if (popOpen) {
const np = document.getElementById('fps-pop-net-pill');
if (np) { np.textContent = netLabel; np.classList.toggle('offline', !isOnline); }
const kNow = document.getElementById('fps-kpi-now');
if (kNow) {
kNow.textContent = `${shownFps} FPS`;
kNow.style.color = shownFps >= target * 0.88 ? '#4ADE80' : shownFps >= target * 0.65 ? '#64D2FF' : '#FDE047';
}
const kAvg = document.getElementById('fps-kpi-avg');
if (kAvg) kAvg.textContent = `${avgFps} / ${lowFps} FPS`;
const kMs = document.getElementById('fps-kpi-ms');
if (kMs) kMs.textContent = `${_frameCostSmoothed.toFixed(1)} ms (${effDpr.toFixed(2)}×)`;
const kTier = document.getElementById('fps-kpi-tier');
if (kTier) kTier.textContent = `${tierLbl}${dynPct < 99 ? ` (${dynPct}%)` : ''}`;
const stLine = document.getElementById('fps-auto-status-line');
if (stLine) { stLine.textContent = phaseStatusTxt; stLine.style.color = phaseColor; }
const btnAuto = document.getElementById('btn-fps-toggle-auto');
if (btnAuto) btnAuto.textContent = gfxSettings.adaptiveFluidity ? '🤖 Auto : ON' : '✋ Auto : OFF';
const btnCal = document.getElementById('btn-fps-calibrate');
if (btnCal) {
btnCal.disabled = _fpsCalibState.active;
btnCal.textContent = _fpsCalibState.active ? '⏳ Mesure…' : '⚡ Calibrer (3s)';
}
const logEl = document.getElementById('fps-auto-log');
if (logEl) logEl.innerHTML = logHtml;
drawFpsSparklineOnCanvas(document.getElementById('fps-live-sparkline'));
}
if (settingsOpen) {
const snp = document.getElementById('settings-fps-net-pill');
if (snp) { snp.textContent = netLabel; snp.classList.toggle('offline', !isOnline); }
const sBtnCal = document.getElementById('btn-settings-fps-calibrate');
if (sBtnCal) {
sBtnCal.disabled = _fpsCalibState.active;
sBtnCal.textContent = _fpsCalibState.active ? '⏳ Calibration…' : '⚡ Calibrer selon mes FPS (3s)';
}
const sk = document.getElementById('settings-fps-kpis');
if (sk) {
const stateBadge = _autoQualityPhase === 'stable'
? '<strong style="color:#4ADE80">Stable ✓</strong>'
: cooldownRemSec > 0
? `<strong style="color:#FDE047">Pause ${cooldownRemSec}s</strong>`
: `<strong style="color:#64D2FF">Analyse ${stableHoldPct}%</strong>`;
sk.innerHTML =
`<span>FPS : <strong style="color:${shownFps >= target * 0.85 ? '#4ADE80' : '#FDE047'}">${shownFps}</strong></span>` +
`<span>Moy / 1% Low : <strong>${avgFps} / ${lowFps}</strong></span>` +
`<span>Latence : <strong>${_frameCostSmoothed.toFixed(1)} ms</strong></span>` +
`<span>État : ${stateBadge}</span>` +
`<span>Qualité : <strong>${escapeHTML(tierLbl)} (${effDpr.toFixed(2)}×${dynPct < 99 ? ` · ${dynPct}%` : ''})</strong></span>`;
}
const sLog = document.getElementById('settings-fps-log');
if (sLog) sLog.innerHTML = logHtml;
drawFpsSparklineOnCanvas(document.getElementById('settings-fps-sparkline'));
}
}
function probeDisplayRefreshHz(nowTs) {
if (_refreshProbeDone || document.hidden || hasOpenModal) return;
if (_refreshProbeLastTs > 0) {
const delta = nowTs - _refreshProbeLastTs;
if (delta >= 3.2 && delta <= 40) {
_refreshProbeDeltas.push(delta);
if (_refreshProbeDeltas.length >= 26) {
_refreshProbeDeltas.sort((a, b) => a - b);
const med = _refreshProbeDeltas[Math.floor(_refreshProbeDeltas.length / 2)];
const rawHz = 1000 / Math.max(3.5, med);
const stdRates = [30, 60, 75, 90, 120, 144, 165, 240];
let bestHz = 60, bestDiff = Infinity;
for (let i = 0; i < stdRates.length; i++) {
const d = Math.abs(rawHz - stdRates[i]);
if (d < bestDiff) { bestDiff = d; bestHz = stdRates[i]; }
}
_detectedRefreshHz = bestHz;
_refreshProbeDone = true;
logFpsAutoEvent(`Écran ${bestHz} Hz détecté (${gfxSettings.deviceSummary || 'Navigateur Web'}).`);
saveOnlineFpsProfile(true);
}
}
}
_refreshProbeLastTs = nowTs;
}
var _fpsSkipUntilTs = 0;
function updateFpsTelemetry(nowTs, frameCostMs, skipCostSample = false) {
if (nowTs < _fpsSkipUntilTs && !_fpsCalibState.active) {
_fpsAccumFrames = 0;
_fpsLastStamp = 0;
return;
}
if (hasOpenModal && !_fpsCalibState.active) {
_fpsAccumFrames = 0;
_fpsLastStamp = 0;
return;
}
probeDisplayRefreshHz(nowTs);
_fpsAccumFrames++;
if (!skipCostSample) {
_frameCostSmoothed = _frameCostSmoothed * 0.88 + frameCostMs * 0.12;
}
if (_fpsLastStamp === 0) {
_fpsLastStamp = nowTs;
if (_adaptiveFirstSampleTs === 0) _adaptiveFirstSampleTs = nowTs;
return;
}
const elapsed = nowTs - _fpsLastStamp;
if (elapsed >= 340) {
const instFps = Math.min(240, (_fpsAccumFrames * 1000) / Math.max(1, elapsed));
_fpsSmoothed = _fpsSmoothed * 0.42 + instFps * 0.58;
const shownFps = Math.round(_fpsSmoothed);
_fpsHistory[_fpsHistCursor] = instFps;
_fpsHistCursor = (_fpsHistCursor + 1) % _FPS_HIST_LEN;
if (_fpsHistCount < _FPS_HIST_LEN) _fpsHistCount++;
const winCount = Math.min(30, _fpsHistCount);
let sum = 0, min1 = 999, min2 = 999;
for (let i = 0; i < winCount; i++) {
const v = _fpsHistory[(_fpsHistCursor - 1 - i + _FPS_HIST_LEN) % _FPS_HIST_LEN];
sum += v;
if (v < min1) { min2 = min1; min1 = v; }
else if (v < min2) { min2 = v; }
}
_fpsAvg10s = sum / Math.max(1, winCount);
_fpsLow1Pct = winCount >= 5 ? (min1 + min2) * 0.5 : min1;
let varSum = 0;
for (let i = 0; i < winCount; i++) {
const dv = _fpsHistory[(_fpsHistCursor - 1 - i + _FPS_HIST_LEN) % _FPS_HIST_LEN] - _fpsAvg10s;
varSum += dv * dv;
}
_fpsJitter = Math.sqrt(varSum / Math.max(1, winCount));
const target = Math.max(30, gfxSettings.targetFps || 60);
_fpsStabilityPct = Math.max(0, Math.min(100, Math.round(
(Math.min(1, _fpsAvg10s / target) * 70) + (Math.max(0, 1 - _fpsJitter / Math.max(8, target * 0.25)) * 30)
)));
const recentlyMoving = dragActive || touchMode !== 'none' || camAnim.active || (nowTs - lastMotionTs) < 1200;
if (_fpsCalibState.active) {
_fpsCalibState.samples.push(instFps);
_fpsCalibState.msSamples.push(_frameCostSmoothed);
if (nowTs >= _fpsCalibState.endTs) {
finishLiveFpsCalibration(nowTs);
}
} else if (gfxSettings.adaptiveFluidity && !hasOpenModal && !recentlyMoving) {
const budgetMs = target >= 110 ? 7.4 : target >= 55 ? 14.2 : 27.5;
const warmedUp = (nowTs - _adaptiveFirstSampleTs) >= 2400 && _fpsHistCount >= 6;
const cooldownElapsed = _adaptiveLastAdjTs === 0 || (nowTs - _adaptiveLastAdjTs) >= AUTO_GFX_MIN_INTERVAL_MS;
const downCooldownElapsed = _adaptiveLastAdjTs === 0 || (nowTs - _adaptiveLastAdjTs) >= AUTO_GFX_DOWN_INTERVAL_MS;
const underStress = (_frameCostSmoothed > budgetMs) || (_fpsAvg10s < target * 0.78) || (_fpsLow1Pct < target * 0.58);
const inStableZone = (_fpsAvg10s >= target * 0.86) && (_fpsLow1Pct >= target * 0.68) && (_frameCostSmoothed <= budgetMs * 0.92) && (_fpsJitter <= Math.max(6.5, target * 0.16));
const ampleHeadroom = (_frameCostSmoothed < budgetMs * 0.45) && (_fpsAvg10s >= target * 0.95) && (_fpsLow1Pct >= target * 0.85) && (_fpsJitter <= Math.max(4.5, target * 0.10));
if (_autoQualityPhase === 'cooldown' && (underStress ? downCooldownElapsed : cooldownElapsed)) {
_autoQualityPhase = 'analyzing';
}
if (_autoQualityPhase === 'stable') {
if (underStress) {
if (_autoStressSinceTs === 0) _autoStressSinceTs = nowTs;
if ((nowTs - _autoStressSinceTs) >= AUTO_GFX_REANALYZE_STRESS_MS) {
_autoQualityPhase = 'analyzing';
_autoStableSinceTs = 0;
logFpsAutoEvent(`⚠️ Baisse FPS (${Math.round(_fpsAvg10s)} FPS) → Reprise de l’analyse…`);
}
} else {
_autoStressSinceTs = 0;
}
} else if (warmedUp) {
if (underStress) {
_adaptiveStressStreak++;
_adaptiveHeadroomStreak = 0;
_autoStableSinceTs = 0;
if (downCooldownElapsed && _adaptiveStressStreak >= 3) {
const curIdx = GFX_TIER_ORDER.indexOf(gfxSettings.preset);
const effIdx = curIdx === -1 ? 2 : curIdx;
if (_adaptiveLodLevel < 2) {
_adaptiveLodLevel++;
_adaptiveLastAdjTs = nowTs;
_adaptiveStressStreak = 0;
_autoQualityPhase = 'cooldown';
logFpsAutoEvent(`⚡ FPS (${Math.round(_fpsAvg10s)}) → Allègement LOD ${_adaptiveLodLevel}/2 (pause 20s)`);
saveOnlineFpsProfile(true);
} else if (_adaptiveDprScale > 0.76) {
_adaptiveDprScale = Math.max(0.74, Math.round((_adaptiveDprScale - 0.13) * 100) / 100);
_adaptiveLastAdjTs = nowTs;
_adaptiveStressStreak = 0;
_autoQualityPhase = 'cooldown';
syncMapCanvasMetrics();
logFpsAutoEvent(`⚡ FPS (${Math.round(_fpsAvg10s)}) → Résolution adaptative ${Math.round(_adaptiveDprScale * 100)} %`);
saveOnlineFpsProfile(true);
} else if (effIdx > 0) {
const lowerTier = GFX_TIER_ORDER[effIdx - 1];
applyLiveAutoQualityTier(
lowerTier,
`FPS moyen ${Math.round(_fpsAvg10s)} < ${Math.round(target * 0.78)} → Passage auto en ${GFX_TIER_LABELS[lowerTier]}`,
true
);
} else {
_adaptiveLastAdjTs = nowTs;
_autoQualityPhase = 'stable';
logFpsAutoEvent(`✅ Mode Économie maximal atteint (${Math.round(_fpsAvg10s)} FPS) — verrouillé.`);
}
}
} else {
_adaptiveStressStreak = 0;
const curIdx = GFX_TIER_ORDER.indexOf(gfxSettings.preset);
const maxAllowedIdx = Math.min(_autoTierCeilingIdx, (_detectedRefreshHz >= 90 || gfxSettings.detectedPreset === 'max') ? 3 : 2);
const canPromote = gfxSettings.autoMode && ampleHeadroom && (
_adaptiveDprScale < 0.99 || _adaptiveLodLevel > 0 || (curIdx !== -1 && curIdx < maxAllowedIdx)
);
if (canPromote) {
_adaptiveHeadroomStreak++;
if (cooldownElapsed && _adaptiveHeadroomStreak >= 10) {
_adaptiveHeadroomStreak = 0;
if (_adaptiveDprScale < 0.99) {
_adaptiveDprScale = Math.min(1.0, Math.round((_adaptiveDprScale + 0.13) * 100) / 100);
_adaptiveLastAdjTs = nowTs;
_autoQualityPhase = 'cooldown';
syncMapCanvasMetrics();
logFpsAutoEvent(`Marge GPU détectée → Résolution ${Math.round(_adaptiveDprScale * 100)} % (pause 20s)`);
saveOnlineFpsProfile(true);
} else if (_adaptiveLodLevel > 0) {
_adaptiveLodLevel--;
_adaptiveLastAdjTs = nowTs;
_autoQualityPhase = 'cooldown';
logFpsAutoEvent(`Marge GPU détectée → Restauration effets LOD ${_adaptiveLodLevel}/2 (pause 20s)`);
saveOnlineFpsProfile(true);
} else if (curIdx !== -1 && curIdx < maxAllowedIdx) {
const higherTier = GFX_TIER_ORDER[curIdx + 1];
applyLiveAutoQualityTier(
higherTier,
`FPS stable (${Math.round(_fpsAvg10s)} FPS · ${_frameCostSmoothed.toFixed(1)} ms) → Montée auto en ${GFX_TIER_LABELS[higherTier]}`,
true
);
}
}
} else if (inStableZone) {
_adaptiveHeadroomStreak = 0;
if (_autoStableSinceTs === 0) _autoStableSinceTs = nowTs;
if ((nowTs - _autoStableSinceTs) >= AUTO_GFX_STABLE_HOLD_MS) {
_autoQualityPhase = 'stable';
const tierLbl = GFX_TIER_LABELS[gfxSettings.preset] || 'Personnalisé';
logFpsAutoEvent(`✅ Stabilité atteinte (${Math.round(_fpsAvg10s)} FPS · ±${_fpsJitter.toFixed(1)}) → ${tierLbl} verrouillé.`);
saveOnlineFpsProfile(true);
}
} else {
_autoStableSinceTs = 0;
}
}
}
}
if (gfxSettings.fpsHud && _fpsPillEl && _fpsTextEl) {
const presetTag = gfxSettings.preset === 'max' ? 'MAX' : gfxSettings.preset === 'ultra' ? 'ULTRA' : gfxSettings.preset === 'eco' ? 'ÉCO' : gfxSettings.preset === 'custom' ? 'PERSO' : 'ÉQ.';
const dynTag = _fpsCalibState.active
? ' · CALIB.'
: gfxSettings.adaptiveFluidity
? (_autoQualityPhase === 'stable' ? ' · STABLE ✓' : (_adaptiveDprScale < 0.99 ? ` · AUTO ${Math.round(_adaptiveDprScale * 100)}%` : ' · ANALYSE'))
: '';
_fpsTextEl.textContent = `${shownFps} FPS · ${_frameCostSmoothed.toFixed(1)} ms · ${presetTag}${dynTag}`;
_fpsPillEl.classList.toggle('mid', shownFps >= target * 0.72 && shownFps < target * 0.92);
_fpsPillEl.classList.toggle('low', shownFps >= target * 0.50 && shownFps < target * 0.72);
_fpsPillEl.classList.toggle('crit', shownFps < target * 0.50);
}
renderLiveFpsMonitorUI();
saveOnlineFpsProfile(false);
_fpsAccumFrames = 0;
_fpsLastStamp = nowTs;
}
}
function strokeTradeRoutePath(r, shiftX) {
if (r.path2d && shiftX === 0) {
mapCtx.stroke(r.path2d);
} else if (r.path2d) {
mapCtx.save();
mapCtx.translate(shiftX, 0);
mapCtx.stroke(r.path2d);
mapCtx.restore();
} else {
const pts = r.pts;
mapCtx.beginPath();
mapCtx.moveTo(pts[0][0] + shiftX, pts[0][1]);
for (let pi = 1; pi < pts.length; pi++) mapCtx.lineTo(pts[pi][0] + shiftX, pts[pi][1]);
mapCtx.stroke();
}
}
function drawBatchedTradeLanesFast(ctx, shiftX, zScale, econEmphasis, hasAnyShipFocus, tacticalDim = 1.0) {
const b = cachedTradeBundles;
if (!HAS_PATH2D || !b || !ctx) return;
const dim = (hasAnyShipFocus ? 0.45 : 1.0) * tacticalDim;
ctx.save();
if (shiftX !== 0) ctx.translate(shiftX, 0);
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
if (b.hasAiSea && b.aiSea) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(56, 189, 248, ${(econEmphasis ? 0.14 : 0.075) * dim})`;
ctx.lineWidth = 3.0 * zScale;
ctx.stroke(b.aiSea);
ctx.strokeStyle = `rgba(125, 211, 252, ${(econEmphasis ? 0.38 : 0.23) * dim})`;
ctx.lineWidth = 0.78 * zScale;
ctx.stroke(b.aiSea);
}
if (b.hasPlayerSea && b.playerSea) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(250, 204, 21, ${(econEmphasis ? 0.24 : 0.14) * dim})`;
ctx.lineWidth = 4.0 * zScale;
ctx.stroke(b.playerSea);
ctx.strokeStyle = `rgba(253, 224, 71, ${(econEmphasis ? 0.56 : 0.40) * dim})`;
ctx.lineWidth = 1.0 * zScale;
ctx.stroke(b.playerSea);
ctx.strokeStyle = `rgba(254, 249, 195, ${0.72 * dim})`;
ctx.lineWidth = 1.05 * zScale;
_DASH_2[0] = 5.5 * zScale; _DASH_2[1] = 12.0 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.playerSea);
ctx.setLineDash(_DASH_EMPTY);
}
if (b.hasBlockedSea && b.blockedSea) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(255, 69, 58, ${0.20 * dim})`;
ctx.lineWidth = 4.2 * zScale;
ctx.stroke(b.blockedSea);
ctx.strokeStyle = `rgba(255, 138, 132, ${0.76 * dim})`;
ctx.lineWidth = 1.15 * zScale;
_DASH_2[0] = 4.5 * zScale; _DASH_2[1] = 9.5 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.blockedSea);
ctx.setLineDash(_DASH_EMPTY);
}
if (b.hasAiLand && b.aiLand) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(6, 12, 24, ${(econEmphasis ? 0.34 : 0.22) * dim})`;
ctx.lineWidth = 2.0 * zScale;
ctx.stroke(b.aiLand);
ctx.strokeStyle = `rgba(52, 211, 153, ${(econEmphasis ? 0.42 : 0.25) * dim})`;
ctx.lineWidth = 0.90 * zScale;
_DASH_2[0] = 2.8 * zScale; _DASH_2[1] = 3.2 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.aiLand);
}
if (b.hasPlayerLand && b.playerLand) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(6, 12, 24, ${(econEmphasis ? 0.42 : 0.28) * dim})`;
ctx.lineWidth = 2.4 * zScale;
ctx.stroke(b.playerLand);
ctx.strokeStyle = `rgba(250, 204, 21, ${(econEmphasis ? 0.64 : 0.46) * dim})`;
ctx.lineWidth = 1.15 * zScale;
_DASH_2[0] = 2.8 * zScale; _DASH_2[1] = 3.2 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.playerLand);
}
if (b.hasAiAir && b.aiAir) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(192, 132, 252, ${(econEmphasis ? 0.10 : 0.05) * dim})`;
ctx.lineWidth = 2.2 * zScale;
ctx.stroke(b.aiAir);
ctx.strokeStyle = `rgba(192, 132, 252, ${(econEmphasis ? 0.32 : 0.18) * dim})`;
ctx.lineWidth = 0.78 * zScale;
_DASH_2[0] = 3.8 * zScale; _DASH_2[1] = 6.2 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.aiAir);
}
if (b.hasPlayerAir && b.playerAir) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(250, 204, 21, ${(econEmphasis ? 0.14 : 0.08) * dim})`;
ctx.lineWidth = 2.6 * zScale;
ctx.stroke(b.playerAir);
ctx.strokeStyle = `rgba(253, 224, 71, ${(econEmphasis ? 0.50 : 0.32) * dim})`;
ctx.lineWidth = 0.96 * zScale;
_DASH_2[0] = 4.2 * zScale; _DASH_2[1] = 5.8 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.playerAir);
}
if (b.hasReroutedSea && b.reroutedSea) {
ctx.setLineDash(_DASH_EMPTY);
ctx.strokeStyle = `rgba(245, 158, 11, ${0.24 * dim})`;
ctx.lineWidth = 4.2 * zScale;
ctx.stroke(b.reroutedSea);
ctx.strokeStyle = `rgba(251, 191, 36, ${0.86 * dim})`;
ctx.lineWidth = 1.2 * zScale;
_DASH_2[0] = 5.0 * zScale; _DASH_2[1] = 8.5 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.reroutedSea);
}
if (b.hasReroutedLand && b.reroutedLand) {
ctx.strokeStyle = `rgba(251, 146, 60, ${0.82 * dim})`;
ctx.lineWidth = 1.25 * zScale;
_DASH_2[0] = 3.2 * zScale; _DASH_2[1] = 3.2 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.reroutedLand);
}
if (b.hasReroutedAir && b.reroutedAir) {
ctx.strokeStyle = `rgba(251, 146, 60, ${0.68 * dim})`;
ctx.lineWidth = 1.05 * zScale;
_DASH_2[0] = 4.5 * zScale; _DASH_2[1] = 6.0 * zScale;
ctx.setLineDash(_DASH_2);
ctx.stroke(b.reroutedAir);
}
ctx.setLineDash(_DASH_EMPTY);
ctx.restore();
}
function drawTradeRouteInstanceFast(r, shiftX, viewBounds, recordHit, zScale, ts, econEmphasis, animateTrade, shipScaleBase, tileA, tileD, tileE, tileF, opTagFont, px = 1, isTacticalMode = false, fastZoom = false) {
const minX = r.minX + shiftX;
const maxX = r.maxX + shiftX;
if (maxX < viewBounds.minX || minX > viewBounds.maxX || r.maxY < viewBounds.minY || r.minY > viewBounds.maxY) return;
const pts = r.pts;
if (!pts || pts.length < 2) return;
const iv = state.inspectedVehicle;
const isTrackedRoute = Boolean(iv && iv.mode === r.mode && ((iv.a === r.a && iv.b === r.b) || (iv.a === r.b && iv.b === r.a)));
const isFocus = !fastZoom && (
isTrackedRoute ||
state.hoverId === r.a || state.hoverId === r.b ||
state.inspectedId === r.a || state.inspectedId === r.b ||
(state.hoverTradeShip && state.hoverTradeShip.mode === r.mode && state.hoverTradeShip.a === r.a && state.hoverTradeShip.b === r.b)
);
const isBlocked = Boolean(r.blockedByStrait);
if (isFocus && !isTacticalMode) {
mapCtx.save();
mapCtx.beginPath();
mapCtx.rect(0, 0, LOGICAL_W, LOGICAL_H);
mapCtx.clip();
mapCtx.lineCap = 'round';
mapCtx.lineJoin = 'round';
const dashFlow = animateTrade ? (-(ts * 0.022) * zScale) : 0;
if (r.mode === 'sea') {
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.strokeStyle = isBlocked ? 'rgba(255, 69, 58, 0.30)' : r.isPlayer ? 'rgba(250, 204, 21, 0.32)' : 'rgba(56, 189, 248, 0.28)';
mapCtx.lineWidth = (r.isPlayer ? 5.8 : 4.8) * zScale;
strokeTradeRoutePath(r, shiftX);
mapCtx.strokeStyle = isBlocked ? 'rgba(255, 138, 132, 0.95)' : r.isPlayer ? 'rgba(254, 249, 195, 0.95)' : 'rgba(186, 230, 253, 0.90)';
mapCtx.lineWidth = (r.isPlayer ? 1.55 : 1.28) * zScale;
_DASH_2[0] = 6.0 * zScale; _DASH_2[1] = 10.5 * zScale;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = dashFlow;
strokeTradeRoutePath(r, shiftX);
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
} else if (r.mode === 'air') {
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.strokeStyle = r.isPlayer ? 'rgba(250, 204, 21, 0.22)' : 'rgba(192, 132, 252, 0.24)';
mapCtx.lineWidth = 4.2 * zScale;
strokeTradeRoutePath(r, shiftX);
mapCtx.strokeStyle = r.isPlayer ? 'rgba(254, 240, 138, 0.94)' : 'rgba(233, 213, 255, 0.92)';
mapCtx.lineWidth = 1.45 * zScale;
_DASH_2[0] = 4.5 * zScale; _DASH_2[1] = 6.0 * zScale;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = dashFlow * 1.25;
strokeTradeRoutePath(r, shiftX);
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
} else {
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.strokeStyle = r.isPlayer ? 'rgba(250, 204, 21, 0.24)' : 'rgba(52, 211, 153, 0.24)';
mapCtx.lineWidth = 4.2 * zScale;
strokeTradeRoutePath(r, shiftX);
mapCtx.strokeStyle = r.isPlayer ? 'rgba(254, 240, 138, 0.92)' : 'rgba(110, 231, 183, 0.88)';
mapCtx.lineWidth = 1.45 * zScale;
_DASH_2[0] = 3.0 * zScale; _DASH_2[1] = 3.2 * zScale;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = dashFlow * 0.8;
strokeTradeRoutePath(r, shiftX);
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
}
// Origin & destination hub anchor rings so both linked endpoints read clearly
const pStart = pts[0];
const pEnd = pts[pts.length - 1];
const ringCol = isBlocked ? '#FB7185' : r.isPlayer ? '#FDE047' : r.mode === 'air' ? '#D8B4FE' : r.mode === 'rail' ? '#6EE7B7' : '#7DD3FC';
const ringR = (isTrackedRoute ? 4.4 : 3.2) * zScale;
for (let ep = 0; ep < 2; ep++) {
const ex = (ep === 0 ? pStart[0] : pEnd[0]) + shiftX;
const ey = ep === 0 ? pStart[1] : pEnd[1];
if (ex >= -6 && ex <= LOGICAL_W + 6) {
mapCtx.beginPath();
mapCtx.arc(ex, ey, ringR, 0, Math.PI * 2);
mapCtx.fillStyle = 'rgba(7, 13, 27, 0.78)';
mapCtx.fill();
mapCtx.strokeStyle = ringCol;
mapCtx.lineWidth = 1.15 * zScale;
mapCtx.stroke();
}
}
mapCtx.restore();
}
const basePhase = getRouteCurrentPhase(r, animateTrade);
const baseCount = Math.max(1, r.count || 1);
const lodTrim = (!r.isPlayer && !isFocus && !isTrackedRoute && _adaptiveLodLevel >= 2 && baseCount > 2) ? 1 : 0;
const vesselCount = fastZoom ? 1 : (animateTrade ? Math.max(1, baseCount - lodTrim) : 1);
const vScale = shipScaleBase * (r.isPlayer ? (isFocus ? 1.20 : 1.06) : (isFocus ? 1.10 : 0.88));
const laneOffset = r.mode === 'sea' ? (2.2 * zScale) : r.mode === 'air' ? (2.6 * zScale) : (1.35 * zScale);
const warProximityRadius = 64 * px;
let matrixDirty = false;
for (let vi = 0; vi < vesselCount; vi++) {
const offset = vi / baseCount;
const outbound = (vi & 1) === 0;
const rawT = (basePhase + offset) % 1;
const t = outbound ? rawT : (1 - rawT);
if (!fastZoom && animateTrade && shiftX === 0) {
if (t < 0.095 && r._hubA) {
const p = 1 - (t / 0.095);
if (p > r._hubA._dockPulse) r._hubA._dockPulse = p;
} else if (t > 0.905 && r._hubB) {
const p = 1 - ((1 - t) / 0.095);
if (p > r._hubB._dockPulse) r._hubB._dockPulse = p;
}
}
const edgeEase = t < 0.012 ? (0.55 + (t / 0.012) * 0.45) : (t > 0.988 ? (0.55 + ((1 - t) / 0.012) * 0.45) : 1.0);
const drawScale = vScale * edgeEase;
const sample = sampleTradePath(r, t, _tradeSampleOut);
// Partition vehicles cleanly per infinite tile [0..LOGICAL_W) so ships/planes crossing ±180° never duplicate!
const rawShipX = sample.x + shiftX;
if (rawShipX < 0 || rawShipX >= LOGICAL_W) continue;
const dirTx = outbound ? sample.tx : -sample.tx;
const dirTy = outbound ? sample.ty : -sample.ty;
const nx = -dirTy;
const ny = dirTx;
let sx = rawShipX + (fastZoom && r.mode === 'rail' ? 0 : nx * laneOffset);
let sy = sample.y + (fastZoom && r.mode === 'rail' ? 0 : ny * laneOffset);
if (sx < viewBounds.minX - 28 || sx > viewBounds.maxX + 28 || sy < viewBounds.minY - 28 || sy > viewBounds.maxY + 28) continue;
// Ensure visible rail convoys never visually slip into water due to lateral laneOffset near coastlines
if (!fastZoom && r.mode === 'rail' && laneOffset >= 0.75 && !isPointOnLand(sx - shiftX, sy)) {
sx = rawShipX;
sy = sample.y;
}
let cs;
if (r.callsigns && r.callsigns[vi]) {
cs = r.callsigns[vi];
} else {
if (!r._autoCallsigns) r._autoCallsigns = [];
cs = r._autoCallsigns[vi] || (r._autoCallsigns[vi] = `${r.callsign}-0${vi + 1}`);
}
const isExactTracked = isTrackedRoute && !iv.arrived && (iv.callsign === cs || iv.vi === vi);
const nearWar = !fastZoom && !isExactTracked && _activeWarAnchors.length > 0 && isPointNearWarFront(sx, sy, warProximityRadius);
const vehAlpha = isExactTracked ? 1.0 : (isTacticalMode ? 0.30 : nearWar ? 0.36 : 1.0);
if (vehAlpha < 0.99) mapCtx.globalAlpha = vehAlpha;
if (r.mode === 'sea') {
drawMerchantCargoShip(mapCtx, sx, sy, dirTx, dirTy, drawScale, r.isPlayer, isFocus && !nearWar && !isTacticalMode, isBlocked, (r.seed + vi * 0.37) % 1, tileA, tileD, tileE, tileF);
} else if (r.mode === 'air') {
drawAirCargoPlane(mapCtx, sx, sy, dirTx, dirTy, drawScale, r.isPlayer, isFocus && !nearWar && !isTacticalMode, tileA, tileD, tileE, tileF, rawT);
} else {
drawOverlandFreightConvoy(mapCtx, sx, sy, dirTx, dirTy, drawScale, r.isPlayer, isFocus && !nearWar && !isTacticalMode, tileA, tileD, tileE, tileF);
}
if (vehAlpha < 0.99) mapCtx.globalAlpha = 1.0;
matrixDirty = true;
const suppressOpTag = fastZoom || isTacticalMode || nearWar;
const showOpTag = !suppressOpTag && Boolean(r.operatorShort && (isExactTracked || (isFocus && vi === 0) || (state.mapZoom >= 3.2 && vi === 0 && (r.isPlayer || state.mapZoom >= 4.8))));
if (isExactTracked || showOpTag) {
if (isExactTracked) {
mapCtx.setTransform(tileA, 0, 0, tileD, tileE, tileF);
matrixDirty = false;
const pulse = 1 + Math.sin(ts * 0.008) * 0.16;
const rr = 10.5 * px * pulse;
mapCtx.beginPath();
mapCtx.arc(sx, sy, rr, 0, Math.PI * 2);
mapCtx.strokeStyle = r.mode === 'air' ? '#E9D5FF' : r.mode === 'rail' ? '#6EE7B7' : '#64D2FF';
mapCtx.lineWidth = 1.5 * px;
mapCtx.stroke();
}
if (showOpTag) {
// Render operator nameplate in razor-sharp 1:1 CSS screen-pixel space to prevent tiny-font clamping at high zoom
const pScaleX = tileA * px;
const pScaleY = tileD * px;
mapCtx.setTransform(pScaleX, 0, 0, pScaleY, 0, 0);
matrixDirty = true;
const scrX = (tileA * sx + tileE) / pScaleX;
const scrY = (tileD * sy + tileF) / pScaleY + 10.0;
mapCtx.font = `700 9.5px ${SF_FONT}`;
mapCtx.textAlign = 'center';
mapCtx.textBaseline = 'top';
mapCtx.lineWidth = 2.6;
mapCtx.strokeStyle = 'rgba(7, 11, 22, 0.92)';
mapCtx.strokeText(r.operatorShort, scrX, scrY);
mapCtx.fillStyle = r.championCrashed ? '#FCA5A5' : r.isPlayer ? '#FDE68A' : '#E2E8F0';
mapCtx.fillText(r.operatorShort, scrX, scrY);
}
}
if (recordHit && _liveTradeShipCount < _MAX_LIVE_SHIPS) {
const slot = _liveTradeShips[_liveTradeShipCount++];
slot.x = wrapLogicalX(sx);
slot.y = sy;
slot.a = r.a;
slot.b = r.b;
slot.vi = vi;
slot.outbound = outbound;
slot.isPlayer = r.isPlayer;
slot.isMaritime = r.isMaritime;
slot.mode = r.mode;
slot.callsign = cs;
slot.progress = rawT;
slot.statusLabel = r.statusLabel;
slot.statusTone = r.statusTone;
slot.speedMult = r.speedMult;
slot.valueLabel = r.valueLabel;
slot.straitsUsed = r.straitsUsed;
slot.blockedByStrait = r.blockedByStrait;
slot.rerouted = r.rerouted;
slot.rerouteReason = r.rerouteReason;
slot.transitCountries = r.transitCountries;
slot.avoidedCountries = r.avoidedCountries;
slot.avoidedStraits = r.avoidedStraits;
slot.eventLabels = r.eventLabels;
slot.econLabel = r.econLabel;
slot.econTone = r.econTone;
slot.operatorOwnerId = r.operatorOwnerId || (r.isPlayer ? state.playerId : r.a);
slot.operatorKey = r.operatorKey || `${slot.operatorOwnerId}|${r.mode}`;
slot.baseOperatorName = r.baseOperatorName || r.operatorName || '';
slot.operatorName = r.operatorName || '';
slot.charterChampion = r.charterChampion || '';
slot.championCrashed = Boolean(r.championCrashed);
slot.cargoOverride = r.cargoOverride || null;
slot.isSurplusExport = Boolean(r.isSurplusExport);
}
}
if (matrixDirty) mapCtx.setTransform(tileA, 0, 0, tileD, tileE, tileF);
}
function getHubQualityTierInfo(q) {
const score = Math.max(0, Math.min(100, Math.round(q || 60)));
if (score >= 84) return { score, label: 'Classe Mondiale', icon: '👑', tone: 'good', color: '#4ADE80' };
if (score >= 68) return { score, label: 'Moderne', icon: '⭐', tone: 'info', color: '#38BDF8' };
if (score >= 50) return { score, label: 'Standard', icon: '✓', tone: 'normal', color: '#E2E8F0' };
if (score >= 35) return { score, label: 'Vieillissant', icon: '⚠️', tone: 'warn', color: '#FBBF24' };
return { score, label: 'Vétuste', icon: '🛠️', tone: 'danger', color: '#F87171' };
}
function getDefaultHubQualityForNation(nationId, level, freeZone) {
const nat = state && state.nations ? state.nations[nationId] : null;
const eco = nationId === (state && state.playerId)
? ((state && state.stats && typeof state.stats.pib === 'number') ? state.stats.pib : 55)
: ((nat && typeof nat.economy === 'number') ? nat.economy : 50);
const base = 36 + eco * 0.44 + ((level || 1) - 1) * 12 + (freeZone ? 5 : 0);
return Math.max(26, Math.min(92, Math.round(base)));
}
function getPortManagementStatus(hubId, hubObj) {
const raw = (state && state.portStatus && hubId) ? state.portStatus[hubId] : null;
const level = (raw && raw.level) ? Math.max(1, Math.min(3, raw.level)) : 1;
const freeZone = Boolean(raw && raw.freeZone);
const hub = hubObj || (hubId ? getTradeHubById(hubId) : null);
const defaultQ = hub ? getDefaultHubQualityForNation(hub.nationId, level, freeZone) : (55 + (level - 1) * 12);
const quality = (raw && typeof raw.quality === 'number' && Number.isFinite(raw.quality))
? Math.max(15, Math.min(100, Math.round(raw.quality * 10) / 10))
: defaultQ;
return {
level,
freeZone,
securedTurns: (raw && raw.securedTurns) || 0,
disruptedTurns: (raw && raw.disruptedTurns) || 0,
lastSupplyTurn: (raw && raw.lastSupplyTurn) || -10,
quality,
lastMaintTurn: (raw && raw.lastMaintTurn) || -10
};
}
var _focusNationHubsCache = new Map();
var _focusNationHubsAtlasVer = -1;
var _focusNationHubsPlayerId = '';
var _activeDisplayHubsBaseRef = null;
var _activeDisplayHubsFocusId = null;
var _activeDisplayHubsList = [];
function formatPortHubTitle(rawPort) {
return /^Port\b/i.test(rawPort)
? rawPort
: /^Le\s+/i.test(rawPort)
? `Port du ${rawPort.slice(3)}`
: /^La\s+/i.test(rawPort)
? `Port de la ${rawPort.slice(3)}`
: /^[AEIOUYÀÂÄÉÈÊËÎÏÔÖÙÛÜ]/i.test(rawPort)
? `Port d'${rawPort}`
: `Port de ${rawPort}`;
}
function getFocusedHubNationId() {
if (!state) return null;
if (!state.started) {
return (state.playerId && COUNTRIES_MAP[state.playerId]) ? state.playerId : null;
}
if (state.inspectedId && state.inspectedId !== state.playerId && COUNTRIES_MAP[state.inspectedId]) {
return state.inspectedId;
}
if (state.inspectedHub && typeof state.inspectedHub === 'string') {
const parts = state.inspectedHub.split('|');
if (parts.length >= 2 && parts[1] && parts[1] !== state.playerId && COUNTRIES_MAP[parts[1]]) {
return parts[1];
}
}
return null;
}
function getNationStaticLogisticsHubs(nationId) {
if (!nationId || !COUNTRIES_MAP[nationId]) return [];
const atlasVer = typeof ATLAS_VERSION === 'number' ? ATLAS_VERSION : ((typeof ATLAS_LOADED !== 'undefined' && ATLAS_LOADED) ? 1 : 0);
const curPlayerId = (state && state.playerId) ? state.playerId : '';
if (_focusNationHubsAtlasVer !== atlasVer || _focusNationHubsPlayerId !== curPlayerId) {
_focusNationHubsAtlasVer = atlasVer;
_focusNationHubsPlayerId = curPlayerId;
_focusNationHubsCache.clear();
_activeDisplayHubsFocusId = null;
}
let cached = _focusNationHubsCache.get(nationId);
if (cached) return cached;
const def = COUNTRIES_MAP[nationId];
const capLabel = (def && def.capital) ? def.capital : getNationDisplayName(nationId);
const list = [];
const seenIds = new Set();
const pushHub = (kind, wx, wy, slotKey, rawShort, explicitFullName) => {
const id = `${kind}|${nationId}|${slotKey || 'h0'}`;
if (seenIds.has(id) || !Number.isFinite(wx) || !Number.isFinite(wy)) return;
seenIds.add(id);
const shortLbl = rawShort || capLabel;
const fullName = explicitFullName || (kind === 'sea'
? formatPortHubTitle(shortLbl)
: kind === 'air'
? `Aéroport ${shortLbl}`
: `Terminal Fret ${shortLbl}`);
list.push({
id,
kind,
nationId,
x: wrapLogicalX(wx),
y: wy,
name: fullName,
shortName: shortLbl,
isPlayer: nationId === state.playerId,
routeCount: 0,
vesselCount: 0,
blocked: false,
partners: [],
operators: [],
tier: def.tier === 'super' || def.tier === 'grande' ? 2 : 1,
_dockPulse: 0,
_isInspectedAuto: true
});
};
// 1. Coastal seaports (up to 4 curated or auto-detected ports)
if (!def.isLandlocked) {
const ports = getNationPortsXY(nationId);
const maxPorts = Math.min(ports.length, 4);
for (let pi = 0; pi < maxPorts; pi++) {
const p = ports[pi];
if (p) pushHub('sea', p.x, p.y, p.slotKey || `p${pi}`, p.portName, '');
}
}
// 2. Rail freight terminal & Cargo airport
const anchors = getNationHubAnchors(nationId);
if (anchors) {
const hasRail = (Array.isArray(def.landNeighbors) && def.landNeighbors.length > 0) || Boolean(NATION_RAIL_TERMINAL_NAMES[nationId]);
if (hasRail && anchors.rail) {
pushHub('rail', anchors.rail.x, anchors.rail.y, anchors.rail.slotKey || 'r0', anchors.rail.shortName, anchors.rail.name);
}
if (anchors.air) {
pushHub('air', anchors.air.x, anchors.air.y, anchors.air.slotKey || 'a0', anchors.air.shortName, anchors.air.name);
}
}
if (_focusNationHubsCache.size >= 40) {
const oldestKey = _focusNationHubsCache.keys().next().value;
if (oldestKey !== undefined) _focusNationHubsCache.delete(oldestKey);
}
_focusNationHubsCache.set(nationId, list);
return list;
}
function getNationLogisticsHubs(nationId) {
if (!nationId || !COUNTRIES_MAP[nationId]) return [];
const base = Array.isArray(cachedTradeHubs) ? cachedTradeHubs : [];
const byId = new Map();
const out = [];
for (let i = 0; i < base.length; i++) {
const h = base[i];
if (h && h.nationId === nationId && !byId.has(h.id)) {
byId.set(h.id, h);
out.push(h);
}
}
const staticList = getNationStaticLogisticsHubs(nationId);
for (let i = 0; i < staticList.length; i++) {
const sh = staticList[i];
if (sh && !byId.has(sh.id)) {
byId.set(sh.id, sh);
out.push(sh);
}
}
const kindOrder = { sea: 0, air: 1, rail: 2 };
out.sort((a, b) => (kindOrder[a.kind] ?? 3) - (kindOrder[b.kind] ?? 3));
return out;
}
function getActiveDisplayTradeHubs() {
const base = Array.isArray(cachedTradeHubs) ? cachedTradeHubs : [];
const focusId = getFocusedHubNationId();
if (!focusId) {
_activeDisplayHubsBaseRef = base;
_activeDisplayHubsFocusId = null;
_activeDisplayHubsList = base;
return base;
}
if (_activeDisplayHubsBaseRef === base && _activeDisplayHubsFocusId === focusId) {
return _activeDisplayHubsList;
}
const staticList = getNationStaticLogisticsHubs(focusId);
if (staticList.length === 0) {
_activeDisplayHubsBaseRef = base;
_activeDisplayHubsFocusId = focusId;
_activeDisplayHubsList = base;
return base;
}
const existingIds = new Set();
for (let i = 0; i < base.length; i++) {
if (base[i] && base[i].nationId === focusId) existingIds.add(base[i].id);
}
let extras = null;
for (let i = 0; i < staticList.length; i++) {
const sh = staticList[i];
if (sh && !existingIds.has(sh.id)) {
if (!extras) extras = [];
extras.push(sh);
}
}
const merged = extras ? base.concat(extras) : base;
_activeDisplayHubsBaseRef = base;
_activeDisplayHubsFocusId = focusId;
_activeDisplayHubsList = merged;
return merged;
}
function getTradeHubById(hubId) {
if (!hubId) return null;
const list = getActiveDisplayTradeHubs();
for (let i = 0; i < list.length; i++) {
if (list[i].id === hubId) return list[i];
}
if (typeof hubId === 'string') {
const parts = hubId.split('|');
if (parts.length >= 2 && parts[1] && COUNTRIES_MAP[parts[1]]) {
const staticList = getNationStaticLogisticsHubs(parts[1]);
for (let i = 0; i < staticList.length; i++) {
if (staticList[i].id === hubId) return staticList[i];
}
}
}
return null;
}
function isHubOwnedByPlayer(hub) {
if (!hub || !state || !state.playerId) return false;
if (hub.nationId === state.playerId) return true;
const n = state.nations && state.nations[hub.nationId];
return Boolean(n && n.annexedBy === state.playerId);
}
function getHubQualitySummaryForNation(nationId) {
const fallbackQ = getDefaultHubQualityForNation(nationId, 1, false);
if (!cachedTradeHubs || cachedTradeHubs.length === 0) {
return { sea: fallbackQ, air: fallbackQ, rail: fallbackQ, overall: fallbackQ, seaCount: 0, airCount: 0, railCount: 0, hubCount: 0, degradedCount: 0, degradedHubs: [] };
}
const isPlayer = Boolean(state && nationId === state.playerId);
let seaSum = 0, seaCnt = 0;
let airSum = 0, airCnt = 0;
let railSum = 0, railCnt = 0;
let allSum = 0, allCnt = 0;
const degradedHubs = [];
for (let i = 0; i < cachedTradeHubs.length; i++) {
const h = cachedTradeHubs[i];
if (!h) continue;
const ownedByTarget = isPlayer ? isHubOwnedByPlayer(h) : (h.nationId === nationId);
if (!ownedByTarget) continue;
const st = getPortManagementStatus(h.id, h);
let effQ = st.quality;
if (st.disruptedTurns > 0) effQ = Math.max(15, effQ - 26);
else if (st.securedTurns > 0) effQ = Math.min(100, effQ + 4);
if (h.kind === 'sea') { seaSum += effQ; seaCnt++; }
else if (h.kind === 'air') { airSum += effQ; airCnt++; }
else { railSum += effQ; railCnt++; }
allSum += effQ;
allCnt++;
if (effQ < 48) degradedHubs.push({ id: h.id, name: h.name, kind: h.kind, quality: Math.round(effQ) });
}
const overall = allCnt > 0 ? Math.round(allSum / allCnt) : fallbackQ;
return {
sea: seaCnt > 0 ? Math.round(seaSum / seaCnt) : overall,
air: airCnt > 0 ? Math.round(airSum / airCnt) : overall,
rail: railCnt > 0 ? Math.round(railSum / railCnt) : overall,
overall,
seaCount: seaCnt,
airCount: airCnt,
railCount: railCnt,
hubCount: allCnt,
degradedCount: degradedHubs.length,
degradedHubs
};
}
function getHubAffectedCompanies(hubKind) {
if (!state || !state.corporate || !Array.isArray(state.corporate.companies)) return [];
const map = {
sea: ['energy', 'industry', 'luxury'],
air: ['tech', 'luxury', 'finance', 'defense'],
rail: ['industry', 'energy', 'defense']
};
const secs = map[hubKind] || ['industry'];
return state.corporate.companies.filter(c => c && !c.crashed && secs.includes(c.sectorKey));
}
function computeHubLogisticsStats(hub) {
const st = getPortManagementStatus(hub.id, hub);
const ownerNation = state.nations && state.nations[hub.nationId];
const ownerEco = ownerNation ? (hub.nationId === state.playerId ? (state.stats?.pib ?? 55) : (ownerNation.economy ?? 50)) : 50;
const connectedRoutes = [];
const straitsSet = new Set();
let speedSum = 0;
let valSum = 0;
let blockedCount = 0;
let reroutedCount = 0;
for (let i = 0; i < cachedFrameTradeRoutes.length; i++) {
const r = cachedFrameTradeRoutes[i];
if (r._hubA === hub || r._hubB === hub || (r._hubA && r._hubA.id === hub.id) || (r._hubB && r._hubB.id === hub.id)) {
connectedRoutes.push(r);
speedSum += (typeof r.speedMult === 'number' ? r.speedMult : 1.0);
valSum += (typeof r.routeValueMult === 'number' ? r.routeValueMult : 1.0);
if (r.blockedByStrait) blockedCount++;
if (r.rerouted) reroutedCount++;
if (Array.isArray(r.straitsUsed)) {
for (let si = 0; si < r.straitsUsed.length; si++) straitsSet.add(r.straitsUsed[si]);
}
}
}
const routeCount = Math.max(hub.routeCount || 0, connectedRoutes.length);
const vesselCount = hub.vesselCount || connectedRoutes.reduce((acc, r) => acc + Math.max(1, r.count || 1), 0);
const berthCapacity = (st.level === 3 ? 22 : st.level === 2 ? 14 : 8) + (st.freeZone ? 3 : 0);
const saturationPct = Math.min(100, Math.round((vesselCount / Math.max(1, berthCapacity)) * 100));
const avgRouteSpeed = connectedRoutes.length > 0 ? (speedSum / connectedRoutes.length) : 1.0;
const avgValMult = connectedRoutes.length > 0 ? (valSum / connectedRoutes.length) : 1.0;
const effectiveQuality = st.disruptedTurns > 0 ? Math.max(15, st.quality - 26) : st.quality;
const qualityTier = getHubQualityTierInfo(effectiveQuality);
const qualityBonusFlu = Math.round((effectiveQuality - 58) * 0.28);
let fluidityPct = Math.round(avgRouteSpeed * 84 + (st.level - 1) * 6 + (st.freeZone ? 4 : 0) + (st.securedTurns > 0 ? 6 : 0) + qualityBonusFlu);
if (saturationPct > 85) fluidityPct -= Math.round((saturationPct - 85) * 0.85);
if (blockedCount > 0) fluidityPct -= Math.min(34, blockedCount * 16);
if (st.disruptedTurns > 0) fluidityPct -= 24;
fluidityPct = Math.max(12, Math.min(100, fluidityPct));
const lvlMult = st.level === 3 ? 1.9 : st.level === 2 ? 1.42 : 1.0;
const zoneMult = st.freeZone ? 1.22 : 1.0;
const qualMult = 0.68 + (effectiveQuality / 100) * 0.64;
const ecoFactor = 0.65 + (ownerEco / 100) * 1.05;
const rawThroughput = Math.max(0.8, (routeCount * 1.65 + vesselCount * 0.52) * ecoFactor * lvlMult * zoneMult * qualMult * (fluidityPct / 100) * avgValMult);
const throughputText = hub.kind === 'sea'
? `${rawThroughput.toFixed(1).replace('.', ',')} M EVP/an`
: hub.kind === 'air'
? `${Math.round(rawThroughput * 48)} kt/mois`
: `${(rawThroughput * 3.2).toFixed(1).replace('.', ',')} Mt/an`;
const owned = isHubOwnedByPlayer(hub);
const qDelta = (effectiveQuality - 56) / 100;
const rawPib = owned
? ((st.level - 1) * 0.14 + (st.freeZone ? 0.11 : 0) + qDelta * 0.42 + Math.min(0.18, routeCount * 0.03) * (fluidityPct / 100) - (st.disruptedTurns > 0 ? 0.18 : 0))
: 0;
const rawBud = owned
? ((st.level - 1) * 0.12 + (st.freeZone ? 0.07 : 0) + qDelta * 0.36 + Math.min(0.16, vesselCount * 0.012) * (fluidityPct / 100) - (st.disruptedTurns > 0 ? 0.16 : 0))
: 0;
const monthlyPib = owned ? Number(rawPib.toFixed(2)) : 0;
const monthlyBud = owned ? Number(rawBud.toFixed(2)) : 0;
const travelImpactPct = Math.round(((0.70 + (effectiveQuality / 100) * 0.50) - 1) * 100);
const affectedCompanies = owned ? getHubAffectedCompanies(hub.kind) : [];
return {
st,
owned,
connectedRoutes,
routeCount,
vesselCount,
berthCapacity,
saturationPct,
fluidityPct,
blockedCount,
reroutedCount,
straits: Array.from(straitsSet),
throughputText,
monthlyPib,
monthlyBud,
quality: Math.round(effectiveQuality),
baseQuality: st.quality,
qualityTier,
travelImpactPct,
affectedCompanies
};
}
function stepTradeHubQualityMonthly() {
if (!state || !state.started || !cachedTradeHubs || cachedTradeHubs.length === 0) return;
if (!state.portStatus) state.portStatus = {};
const inWar = Array.isArray(state.wars) && state.wars.some(w => !w.isAIvsAI);
const fiscal = state.fiscalPolicy || 'balanced';
const degradedAlerts = [];
for (let i = 0; i < cachedTradeHubs.length; i++) {
const h = cachedTradeHubs[i];
if (!h || !isHubOwnedByPlayer(h)) continue;
const st = getPortManagementStatus(h.id, h);
const berthCap = (st.level === 3 ? 22 : st.level === 2 ? 14 : 8) + (st.freeZone ? 3 : 0);
const vessels = h.vesselCount || 0;
const satPct = Math.min(100, Math.round((vessels / Math.max(1, berthCap)) * 100));
let qDrift = 0;
// Entretien naturel selon politique budgétaire & modernité du hub
if (fiscal === 'austerity') qDrift -= 0.7;
else if (fiscal === 'stimulus') qDrift += 0.4;
if (st.level >= 3) qDrift += 0.55;
else if (st.level === 2) qDrift += 0.25;
if (st.freeZone) qDrift += 0.2;
if (st.securedTurns > 0) qDrift += 0.6;
// Usure due à la saturation, aux perturbations et à la guerre
if (satPct >= 90) qDrift -= 1.6;
else if (satPct >= 75) qDrift -= 0.7;
if (st.disruptedTurns > 0) qDrift -= 2.4;
if (inWar) qDrift -= 0.8;
if ((state.stats && state.stats.bud < 25)) qDrift -= 0.7;
const nextQ = Math.max(18, Math.min(100, Math.round((st.quality + qDrift) * 10) / 10));
if (Math.abs(nextQ - st.quality) >= 0.05 || state.portStatus[h.id]) {
state.portStatus[h.id] = { ...st, quality: nextQ };
}
if (st.quality >= 40 && nextQ < 40) {
degradedAlerts.push(h.name);
}
}
if (degradedAlerts.length > 0) {
addChronicle(`🛠️ INFRASTRUCTURE LOGISTIQUE : ${degradedAlerts.slice(0, 2).join(', ')} se dégrade(nt) (<40 % qualité) — voyages ralentis, entreprises et PIB affectés.`, 'danger');
}
}
function getPlayerPortMonthlyBonus() {
if (!state || !state.started || !cachedTradeHubs || cachedTradeHubs.length === 0) {
return { pib: 0, bud: 0, avgQuality: 60, hubCount: 0 };
}
let pib = 0;
let bud = 0;
let qSum = 0;
let count = 0;
for (let i = 0; i < cachedTradeHubs.length; i++) {
const h = cachedTradeHubs[i];
if (!isHubOwnedByPlayer(h)) continue;
const st = getPortManagementStatus(h.id, h);
const effQ = st.disruptedTurns > 0 ? Math.max(15, st.quality - 26) : st.quality;
qSum += effQ;
count++;
const qDelta = (effQ - 56) / 100;
const lvl = st.level;
if (st.disruptedTurns > 0) {
pib -= 0.18;
bud -= 0.16;
continue;
}
if (lvl > 1) {
pib += (lvl - 1) * 0.13;
bud += (lvl - 1) * 0.11;
}
if (st.freeZone) {
pib += 0.11;
bud += 0.07;
}
// Effet direct de la qualité du port / aéroport / terminal sur le PIB et le Budget
pib += qDelta * 0.38;
bud += qDelta * 0.34;
}
return {
pib: Math.max(-0.95, Math.min(1.45, Number(pib.toFixed(2)))),
bud: Math.max(-0.85, Math.min(1.25, Number(bud.toFixed(2)))),
avgQuality: count > 0 ? Math.round(qSum / count) : 60,
hubCount: count
};
}
function hitTestTradeHub(lx, ly, totalScale) {
const hubs = getActiveDisplayTradeHubs();
if (!hubs || hubs.length === 0) return null;
const wx = wrapLogicalX(lx);
const focusNationId = getFocusedHubNationId();
const zoomFactor = Math.min(1.22, Math.max(0.76, 0.70 + (state.mapZoom || 1) * 0.13));
const baseHitR = Math.max(3.6, Math.min(13.8, (11.8 * zoomFactor) / Math.max(0.45, totalScale)));
let best = null;
let bestScore = Infinity;
for (let i = 0; i < hubs.length; i++) {
const h = hubs[i];
const isFocus = Boolean(focusNationId && h.nationId === focusNationId);
const mult = (h.kind === 'sea' ? 1.08 : 0.98) * (h.tier >= 3 ? 1.12 : h.tier === 2 ? 1.04 : 0.96) * (isFocus ? 1.15 : 1.0);
const r = baseHitR * mult;
const testX = (isFocus && Number.isFinite(h._dispX)) ? h._dispX : h.x;
const testY = (isFocus && Number.isFinite(h._dispY)) ? h._dispY : h.y;
const dx = shortestWrappedDeltaX(wx, testX);
const dy = ly - testY;
const d2 = dx * dx + dy * dy;
if (d2 <= r * r) {
const score = isFocus ? d2 * 0.72 : d2;
if (score < bestScore) {
bestScore = score;
best = h;
}
}
}
return best;
}
function getTradeHubSprite(kind, tier, isPlayer, isBlocked, isHover, level = 1, isSecured = false) {
const key = `v5|${kind}|${tier}|${isPlayer ? 1 : 0}|${isBlocked ? 1 : 0}|${isHover ? 1 : 0}|${level}|${isSecured ? 1 : 0}`;
let spr = _tradeHubSpriteCache.get(key);
if (spr) return spr;
if (_tradeHubSpriteCache.size > 128) _tradeHubSpriteCache.clear();
const size = 96;
const off = document.createElement('canvas');
off.width = size;
off.height = size;
const c = off.getContext('2d');
const unit = 48;
const cx = unit * 0.5;
const cy = unit * 0.5;
const accent = isBlocked ? '#FF6961'
: isPlayer ? '#FDE047'
: kind === 'sea' ? '#38BDF8'
: kind === 'air' ? '#C084FC'
: '#34D399';
const glyphMain = isBlocked ? '#FECACA' : '#F8FAFC';
const bgFill = isBlocked ? 'rgba(69, 10, 14, 0.95)'
: isPlayer ? 'rgba(30, 23, 7, 0.95)'
: kind === 'sea' ? 'rgba(7, 19, 38, 0.94)'
: kind === 'air' ? 'rgba(22, 12, 42, 0.94)'
: 'rgba(7, 27, 22, 0.94)';
const rad = (tier >= 3 || level >= 3 ? 14.6 : tier === 2 || level === 2 ? 13.6 : 12.6) + (isHover ? 1.1 : 0);
c.save();
c.scale(size / unit, size / unit);
c.lineCap = 'round';
c.lineJoin = 'round';
// Subtle dark contrast halo so hub reads crisply over both dark ocean and bright land borders
c.beginPath();
c.arc(cx, cy, rad + 2.2, 0, Math.PI * 2);
c.fillStyle = 'rgba(3, 7, 18, 0.52)';
c.fill();
if (tier >= 2 || level >= 2 || isPlayer || isHover || isSecured) {
c.beginPath();
c.arc(cx, cy, rad + 3.4, 0, Math.PI * 2);
c.strokeStyle = isBlocked ? 'rgba(255, 105, 97, 0.62)'
: isSecured ? 'rgba(52, 211, 153, 0.72)'
: isPlayer ? 'rgba(253, 224, 71, 0.58)'
: kind === 'sea' ? 'rgba(56, 189, 248, 0.52)'
: kind === 'air' ? 'rgba(192, 132, 252, 0.50)'
: 'rgba(52, 211, 153, 0.50)';
c.lineWidth = (tier >= 3 || level >= 3 || isSecured) ? 2.0 : 1.45;
c.stroke();
}
if (kind === 'sea') {
// PORT MARITIME: Circular deep-harbor badge + Bold Port Gantry Crane & Cargo Container + Waterline
c.beginPath();
c.arc(cx, cy, rad, 0, Math.PI * 2);
c.fillStyle = bgFill;
c.fill();
c.strokeStyle = accent;
c.lineWidth = isHover ? 2.4 : 1.95;
c.stroke();
// Quay waterline
c.strokeStyle = accent;
c.lineWidth = 2.0;
c.beginPath();
c.moveTo(cx - 7.4, cy + 5.6);
c.lineTo(cx + 7.4, cy + 5.6);
c.stroke();
// Gantry crane tower + A-frame leg + horizontal boom
c.strokeStyle = glyphMain;
c.lineWidth = 2.2;
c.beginPath();
c.moveTo(cx - 4.5, cy + 5.0);
c.lineTo(cx - 4.5, cy - 6.0);
c.moveTo(cx - 4.5, cy - 1.5);
c.lineTo(cx - 1.0, cy + 5.0);
c.moveTo(cx - 6.6, cy - 4.6);
c.lineTo(cx + 6.8, cy - 4.6);
c.stroke();
// Cable brace + trolley hoist cable
c.strokeStyle = 'rgba(226, 232, 240, 0.78)';
c.lineWidth = 1.35;
c.beginPath();
c.moveTo(cx - 4.5, cy - 6.8);
c.lineTo(cx + 5.8, cy - 4.6);
c.moveTo(cx + 3.2, cy - 4.4);
c.lineTo(cx + 3.2, cy - 0.8);
c.stroke();
// Suspended cargo container
c.fillStyle = accent;
drawRoundedCapsule(c, cx + 0.2, cy - 1.0, 6.2, 4.0, 0.9);
c.fill();
} else if (kind === 'air') {
// AÉROPORT CARGO: Rounded aviation diamond badge + Unmistakable Swept-Wing Cargo Jet Silhouette
const dR = rad * 1.04;
c.beginPath();
c.moveTo(cx, cy - dR);
c.lineTo(cx + dR, cy);
c.lineTo(cx, cy + dR);
c.lineTo(cx - dR, cy);
c.closePath();
c.fillStyle = bgFill;
c.fill();
c.strokeStyle = accent;
c.lineWidth = isHover ? 2.3 : 1.9;
c.stroke();
// Crisp cargo jet silhouette angled 45° NE
c.save();
c.translate(cx, cy);
c.rotate(-Math.PI * 0.25);
c.fillStyle = glyphMain;
c.beginPath();
c.moveTo(7.4, 0);
c.lineTo(2.4, -1.5);
c.lineTo(-1.0, -7.2);
c.lineTo(-3.2, -7.2);
c.lineTo(-1.2, -1.5);
c.lineTo(-5.0, -1.1);
c.lineTo(-6.8, -3.4);
c.lineTo(-8.0, -3.4);
c.lineTo(-6.8, 0);
c.lineTo(-8.0, 3.4);
c.lineTo(-6.8, 3.4);
c.lineTo(-5.0, 1.1);
c.lineTo(-1.2, 1.5);
c.lineTo(-3.2, 7.2);
c.lineTo(-1.0, 7.2);
c.lineTo(2.4, 1.5);
c.closePath();
c.fill();
c.restore();
} else {
// TERMINAL FERROVIAIRE: Rounded-square freight badge + Unmistakable Locomotive Front & Twin Rails
const rBox = rad * 0.88;
drawRoundedCapsule(c, cx - rBox, cy - rBox, rBox * 2, rBox * 2, 3.6);
c.fillStyle = bgFill;
c.fill();
c.strokeStyle = accent;
c.lineWidth = isHover ? 2.3 : 1.9;
c.stroke();
// Locomotive body
c.fillStyle = glyphMain;
drawRoundedCapsule(c, cx - 5.2, cy - 6.6, 10.4, 10.6, 2.4);
c.fill();
// Cab windshield
c.fillStyle = bgFill;
drawRoundedCapsule(c, cx - 3.6, cy - 4.9, 7.2, 3.9, 1.0);
c.fill();
// Twin headlights
c.fillStyle = accent;
c.beginPath(); c.arc(cx - 2.7, cy + 1.4, 1.25, 0, Math.PI * 2); c.fill();
c.beginPath(); c.arc(cx + 2.7, cy + 1.4, 1.25, 0, Math.PI * 2); c.fill();
// Converging twin rails beneath locomotive
c.strokeStyle = accent;
c.lineWidth = 1.65;
c.beginPath();
c.moveTo(cx - 3.6, cy + 4.4); c.lineTo(cx - 6.0, cy + 7.6);
c.moveTo(cx + 3.6, cy + 4.4); c.lineTo(cx + 6.0, cy + 7.6);
c.moveTo(cx - 5.2, cy + 6.3); c.lineTo(cx + 5.2, cy + 6.3);
c.stroke();
}
// Upgrade level badge at top-right rim (inside 48x48 safe area)
if (level >= 2) {
const bx = cx + rad * 0.72;
const by = cy - rad * 0.72;
c.fillStyle = level >= 3 ? '#FACC15' : '#38BDF8';
c.strokeStyle = '#070B16';
c.lineWidth = 1.4;
c.beginPath();
c.arc(bx, by, level >= 3 ? 3.9 : 3.2, 0, Math.PI * 2);
c.fill();
c.stroke();
c.fillStyle = '#070B16';
c.font = '800 5.4px system-ui,sans-serif';
c.textAlign = 'center';
c.textBaseline = 'middle';
c.fillText(level >= 3 ? '3' : '2', bx, by + 0.35);
}
c.restore();
spr = { canvas: off, size };
_tradeHubSpriteCache.set(key, spr);
return spr;
}
var _infra3dOverlayActive = false;
var _infra3dOverlayLod = 'hidden';
var _infra3dCachedNodes = [];
var _infra3dLastHubsRef = null;
var _infra3dLastHubsLen = -1;
var _infra3dLastFocusId = null;
var _infra3dHubsVersion = 0;
var _last3dHubSelectTs = 0;
var _infra3dLazyNotified = false;
const _infra3dPanOut = { x: 0, y: 0 };
const _infra3dViewportOut = { width: 900, height: 480 };
const _infra3dStateOut = {
schemaVersion: 8,
playerId: null,
turn: 1,
portStatus: null,
straitBlockades: null,
playerBlockadedTurns: 0,
infraStatus: null,
customInfra: null,
operatorEspionage: null,
logisticsEvents: null,
market: null,
wars: null,
corporate: null,
defconSystem: null,
};
const _infra3dFrameOut = {
mapZoom: 1,
mapPan: _infra3dPanOut,
viewport: _infra3dViewportOut,
nodes: _infra3dCachedNodes,
statePayload: _infra3dStateOut,
hoveredHubId: null,
selectedHubId: null,
stateVersion: 0,
hubsVersion: 0,
};
if (typeof window !== 'undefined' && !window.__HEGEMONIE_3D_BRIDGE__) {
window.__HEGEMONIE_3D_BRIDGE__ = {
getFrameData() {
if (typeof mapCanvas === 'undefined' || !mapCanvas || typeof state === 'undefined' || !state) return null;
const w = Math.max(1, Math.round((typeof cachedMapW === 'number' && cachedMapW > 0) ? cachedMapW : (mapCanvas.clientWidth || 900)));
const h = Math.max(1, Math.round((typeof cachedMapH === 'number' && cachedMapH > 0) ? cachedMapH : (mapCanvas.clientHeight || 480)));
const activeHubs = getActiveDisplayTradeHubs();
const focusId = getFocusedHubNationId();
if (
activeHubs !== _infra3dLastHubsRef ||
(activeHubs ? activeHubs.length : 0) !== _infra3dLastHubsLen ||
focusId !== _infra3dLastFocusId
) {
_infra3dLastHubsRef = activeHubs;
_infra3dLastHubsLen = activeHubs ? activeHubs.length : 0;
_infra3dLastFocusId = focusId;
_infra3dHubsVersion++;
const out = [];
if (Array.isArray(activeHubs)) {
for (let i = 0; i < activeHubs.length; i++) {
const hb = activeHubs[i];
if (!hb) continue;
const cDef = typeof COUNTRIES_MAP !== 'undefined' ? COUNTRIES_MAP[hb.nationId] : null;
let rot = 0;
if (hb.kind === 'sea' && cDef && Array.isArray(cDef.capXY)) {
const dxSea = shortestWrappedDeltaX(hb.x, cDef.capXY[0]);
const dySea = hb.y - cDef.capXY[1];
rot = Math.atan2(dxSea, dySea);
} else if (hb.kind === 'air') {
rot = ((i % 7) - 3) * 0.14;
} else {
rot = ((i % 5) - 2) * 0.18;
}
out.push({
id: hb.id,
nationId: hb.nationId,
name: hb.name || hb.shortName || hb.id,
shortName: hb.shortName || hb.name || hb.id,
type: hb.kind === 'sea' ? 'port' : hb.kind === 'air' ? 'airport' : 'terminal',
x: hb.x,
y: hb.y,
rotation: rot,
tier: hb.tier >= 3 ? 3 : hb.tier === 2 ? 2 : 1,
isPlayer: Boolean(hb.isPlayer || (state.playerId && hb.nationId === state.playerId)),
isFocused: Boolean(focusId && hb.nationId === focusId),
operatorKey: `${hb.nationId}|${hb.kind}`,
});
}
}
_infra3dCachedNodes = out;
}
_infra3dPanOut.x = Number(state.mapPan?.x) || 0;
_infra3dPanOut.y = Number(state.mapPan?.y) || 0;
_infra3dViewportOut.width = w;
_infra3dViewportOut.height = h;
_infra3dStateOut.playerId = state.playerId || null;
_infra3dStateOut.turn = state.turn || 1;
_infra3dStateOut.portStatus = state.portStatus;
_infra3dStateOut.straitBlockades = state.straitBlockades;
_infra3dStateOut.playerBlockadedTurns = state.playerBlockadedTurns;
_infra3dStateOut.infraStatus = state.infraStatus;
_infra3dStateOut.customInfra = state.customInfra;
_infra3dStateOut.operatorEspionage = state.operatorEspionage;
_infra3dStateOut.logisticsEvents = state.logisticsEvents;
_infra3dStateOut.market = state.market;
_infra3dStateOut.wars = state.wars;
_infra3dStateOut.corporate = state.corporate;
_infra3dStateOut.defconSystem = state.defconSystem;
_infra3dFrameOut.mapZoom = Number(state.mapZoom) || 1;
_infra3dFrameOut.nodes = _infra3dCachedNodes;
_infra3dFrameOut.hoveredHubId = state.hoverTradeHub ? state.hoverTradeHub.id : null;
_infra3dFrameOut.selectedHubId = state.inspectedHub || null;
_infra3dFrameOut.stateVersion = (typeof mapStateVersion !== 'undefined' ? mapStateVersion : 0) * 1000 + (state.turn || 0);
_infra3dFrameOut.hubsVersion = _infra3dHubsVersion;
return _infra3dFrameOut;
},
inspectHubById(hubId) {
if (!hubId || typeof state === 'undefined' || !state.started) return false;
const hub = getTradeHubById(hubId);
if (!hub || !hub.nationId || !state.nations || !state.nations[hub.nationId]) return false;
_last3dHubSelectTs = performance.now();
if (typeof SFX !== 'undefined' && SFX && typeof SFX.click === 'function') SFX.click();
if (typeof closeWarQuickMenu === 'function') closeWarQuickMenu();
state.inspectedVehicle = null;
state.inspectedInfra = null;
state.inspectedStrait = null;
state.inspectedContinent = null;
state.inspectedId = null;
state.inspectedHub = hub.id;
if (typeof hideMapTooltip === 'function') hideMapTooltip();
if (typeof renderInspector === 'function') renderInspector();
if (typeof markMapDirty === 'function') markMapDirty();
return true;
},
setHoverHubById(hubId) {
if (typeof state === 'undefined') return;
if (!hubId) {
if (state.hoverTradeHub) {
state.hoverTradeHub = null;
if (typeof markMapDirty === 'function') markMapDirty();
}
return;
}
const hub = getTradeHubById(hubId) || null;
if ((state.hoverTradeHub ? state.hoverTradeHub.id : null) !== (hub ? hub.id : null)) {
state.hoverTradeHub = hub;
if (typeof markMapDirty === 'function') markMapDirty();
}
},
setOverlayActive(active, lodLevel) {
const nextActive = Boolean(active);
const nextLod = lodLevel || 'hidden';
if (_infra3dOverlayActive !== nextActive || _infra3dOverlayLod !== nextLod) {
_infra3dOverlayActive = nextActive;
_infra3dOverlayLod = nextLod;
if (typeof markMapDirty === 'function') markMapDirty();
}
},
};
}
const _hubVisiblePool = [];
const _hubPlacedPool = [];
const _hubLabelListPool = [];
const _hubLabelRectsPool = [];
const _focusPlacedScrPool = [];
const _FOCUS_FAN_RADII = [25, 34, 44];
function drawTradeHubsLayerFast(viewBounds, zScale, px, ts, econEmphasis, isTacticalMode, physScaleX, physScaleY, totalScale, tileOffX, offsetY, onlyFocusFast = false) {
const activeHubs = getActiveDisplayTradeHubs();
if (!activeHubs || activeHubs.length === 0) return;
const zoom = state.mapZoom || 1;
const showMinorLabels = zoom >= 3.8 && !isTacticalMode;
const showMajorLabels = zoom >= 2.25 && !isTacticalMode;
const warHideR = 46 * px;
const animOn = gfxSettings.animations && !gfxSettings.reducedMotion;
const hovHubId = state.hoverTradeHub ? state.hoverTradeHub.id : '';
const selHubId = state.inspectedHub || '';
const focusNationId = getFocusedHubNationId();
const econBump = econEmphasis ? 2.0 : 0;
const zoomFactor = Math.min(1.22, Math.max(0.76, 0.70 + zoom * 0.13));
const minHubSepCss = zoom < 1.35 ? 16.0 : zoom < 1.85 ? 12.5 : zoom < 2.25 ? 8.0 : 0;
const minHubSepD2 = minHubSepCss * minHubSepCss;
const hasScreenXform = Number.isFinite(physScaleX) && Number.isFinite(totalScale) && totalScale > 0;
const invTotalScale = hasScreenXform ? (1 / Math.max(0.05, totalScale)) : 1;

// 1. Collect & priority-rank visible hubs so important hubs stay crisp and secondary icons declutter at world zoom
_hubVisiblePool.length = 0;
for (let i = 0; i < activeHubs.length; i++) {
const h = activeHubs[i];
if (h.y < viewBounds.minY - 36 || h.y > viewBounds.maxY + 36) continue;
if (h.x < viewBounds.minX - 36 || h.x > viewBounds.maxX + 36) continue;
const isSelected = selHubId === h.id;
const isHover = hovHubId === h.id || isSelected;
const isInspectedNation = Boolean(focusNationId && h.nationId === focusNationId);
if (onlyFocusFast && !isInspectedNation && !isHover && !isSelected && !h.isPlayer) continue;
const pst = getPortManagementStatus(h.id, h);
const isFocusNation = isHover || isInspectedNation || state.hoverId === h.nationId;
const prio = (isSelected ? 10000 : 0)
+ (isHover ? 9000 : 0)
+ (isInspectedNation ? 7500 : 0)
+ (isFocusNation ? 5000 : 0)
+ (h.isPlayer ? 2500 : 0)
+ (h.kind === 'sea' ? 600 : h.kind === 'air' ? 320 : 240)
+ (h.tier * 180)
+ (pst.level * 140);
_hubVisiblePool.push({ h, pst, isSelected, isHover, isInspectedNation, isFocusNation, prio });
}
if (_hubVisiblePool.length === 0) return;
if (_hubVisiblePool.length > 1) {
_hubVisiblePool.sort((a, b) => b.prio - a.prio);
}

_hubPlacedPool.length = 0;
_hubLabelListPool.length = 0;
_focusPlacedScrPool.length = 0;
mapCtx.save();
for (let i = 0; i < _hubVisiblePool.length; i++) {
const item = _hubVisiblePool[i];
const h = item.h;
const pst = item.pst;
const isSelected = item.isSelected;
const isHover = item.isHover;
const isInspectedNation = item.isInspectedNation;
const isFocusNation = item.isFocusNation;
let hx = h.x;
let hy = h.y;
const origHx = hx;
const origHy = hy;
let scrX = hasScreenXform ? (tileOffX + hx * totalScale) : hx;
let scrY = hasScreenXform ? (offsetY + hy * totalScale) : hy;

// Screen-space fan-out for the clicked country's hubs when Port / Terminal / Airport sit within 24px
let didFanOut = false;
if (isInspectedNation && hasScreenXform && !_infra3dOverlayActive) {
const minFocusSep = 24;
const minFocusSepD2 = minFocusSep * minFocusSep;
let overlapsFocus = false;
for (let fi = 0; fi < _focusPlacedScrPool.length; fi++) {
const fp = _focusPlacedScrPool[fi];
const dx = scrX - fp.sx;
const dy = scrY - fp.sy;
if (dx * dx + dy * dy < minFocusSepD2) { overlapsFocus = true; break; }
}
if (overlapsFocus) {
const baseAngle = h.kind === 'sea' ? -2.25 : h.kind === 'air' ? -0.65 : 1.15;
let placed = false;
for (let rs = 0; rs < _FOCUS_FAN_RADII.length && !placed; rs++) {
const radCss = _FOCUS_FAN_RADII[rs];
for (let k = 0; k < 8; k++) {
const ang = baseAngle + (k * Math.PI * 0.25);
const cx = scrX + Math.cos(ang) * radCss;
const cy = scrY + Math.sin(ang) * radCss;
let ok = true;
for (let fi = 0; fi < _focusPlacedScrPool.length; fi++) {
const fp = _focusPlacedScrPool[fi];
const dx = cx - fp.sx;
const dy = cy - fp.sy;
if (dx * dx + dy * dy < minFocusSepD2 * 0.85) { ok = false; break; }
}
if (ok) {
scrX = cx;
scrY = cy;
hx = origHx + (cx - (tileOffX + origHx * totalScale)) * invTotalScale;
hy = origHy + (cy - (offsetY + origHy * totalScale)) * invTotalScale;
didFanOut = true;
placed = true;
break;
}
}
}
}
_focusPlacedScrPool.push({ sx: scrX, sy: scrY });
h._dispX = hx;
h._dispY = hy;
} else {
h._dispX = origHx;
h._dispY = origHy;
}

// Screen-space decluttering at low/medium zoom so hubs never stack into an unreadable pile
if (minHubSepD2 > 0 && hasScreenXform && !isHover && !isSelected && !isFocusNation && !h.isPlayer) {
let crowded = false;
for (let pi = 0; pi < _hubPlacedPool.length; pi++) {
const p = _hubPlacedPool[pi];
const dx = scrX - p.sx;
const dy = scrY - p.sy;
if (dx * dx + dy * dy < minHubSepD2) {
crowded = true;
break;
}
}
if (crowded) continue;
}
_hubPlacedPool.push({ sx: scrX, sy: scrY });

const isDisrupted = Boolean(h.blocked || pst.disruptedTurns > 0);
const nearWar = !isHover && !isInspectedNation && _activeWarAnchors.length > 0 && isPointNearWarFront(hx, hy, warHideR);
const alpha = (isHover || isInspectedNation) ? 1.0 : (isTacticalMode ? 0.28 : nearWar ? 0.42 : (h.isPlayer || h.tier >= 2 || pst.level >= 2 || isFocusNation || econEmphasis ? 0.96 : 0.84));
if (alpha < 0.99) mapCtx.globalAlpha = alpha;

const baseCssPx = ((h.kind === 'sea'
? (h.tier >= 3 || pst.level >= 3 ? 23.0 : h.tier === 2 || pst.level === 2 ? 20.4 : 18.2)
: (h.tier >= 3 || pst.level >= 3 ? 20.2 : h.tier === 2 || pst.level === 2 ? 18.4 : 16.6)) + econBump) * zoomFactor;
const drawCssPx = baseCssPx * (isSelected ? 1.24 : isHover ? 1.18 : isInspectedNation ? 1.12 : 1.0);
const drawSize = drawCssPx * px;

// Subtle leader line connecting fanned-out focused icon to its true geographic anchor
if (didFanOut) {
mapCtx.beginPath();
mapCtx.moveTo(origHx, origHy);
mapCtx.lineTo(hx, hy);
mapCtx.strokeStyle = isDisrupted
? 'rgba(255, 105, 97, 0.7)'
: h.kind === 'sea'
? 'rgba(56, 189, 248, 0.72)'
: h.kind === 'air'
? 'rgba(192, 132, 252, 0.72)'
: 'rgba(52, 211, 153, 0.72)';
mapCtx.lineWidth = 1.1 * px;
mapCtx.stroke();
mapCtx.beginPath();
mapCtx.arc(origHx, origHy, 2.0 * px, 0, Math.PI * 2);
mapCtx.fillStyle = mapCtx.strokeStyle;
mapCtx.fill();
}

// Highlight halo for inspected country's hubs & selected hub targeting ring
if (isSelected) {
const selPulse = animOn ? (1 + Math.sin(ts * 0.007) * 0.12) : 1.0;
mapCtx.beginPath();
mapCtx.arc(hx, hy, drawSize * 0.62 * selPulse, 0, Math.PI * 2);
mapCtx.strokeStyle = isDisrupted ? 'rgba(255, 105, 97, 0.92)' : h.isPlayer ? 'rgba(253, 224, 71, 0.95)' : 'rgba(56, 189, 248, 0.92)';
mapCtx.lineWidth = 2.0 * px;
mapCtx.stroke();
} else if (isInspectedNation) {
mapCtx.beginPath();
mapCtx.arc(hx, hy, drawSize * 0.56, 0, Math.PI * 2);
mapCtx.strokeStyle = isDisrupted
? 'rgba(255, 105, 97, 0.85)'
: h.kind === 'sea'
? 'rgba(56, 189, 248, 0.85)'
: h.kind === 'air'
? 'rgba(192, 132, 252, 0.85)'
: 'rgba(52, 211, 153, 0.85)';
mapCtx.lineWidth = 1.6 * px;
mapCtx.stroke();
}
// Live ship/plane/train docking arrival ripple
const dockP = h._dockPulse || 0;
if (animOn && dockP > 0.03 && !isTacticalMode && _adaptiveLodLevel < 2) {
const ripR = (baseCssPx * 0.48 + (1 - dockP) * 9.6) * px;
mapCtx.beginPath();
mapCtx.arc(hx, hy, ripR, 0, Math.PI * 2);
mapCtx.strokeStyle = isDisrupted
? `rgba(255, 105, 97, ${(dockP * 0.72).toFixed(2)})`
: h.isPlayer
? `rgba(253, 224, 71, ${(dockP * 0.75).toFixed(2)})`
: h.kind === 'sea'
? `rgba(56, 189, 248, ${(dockP * 0.72).toFixed(2)})`
: h.kind === 'air'
? `rgba(192, 132, 252, ${(dockP * 0.68).toFixed(2)})`
: `rgba(52, 211, 153, ${(dockP * 0.68).toFixed(2)})`;
mapCtx.lineWidth = (1.35 + dockP * 0.75) * px;
mapCtx.stroke();
}
const renderedIn3D = _infra3dOverlayActive && (
_infra3dOverlayLod === 'lod0' ||
(_infra3dOverlayLod === 'lod1' && (h.tier >= 2 || pst.level >= 2 || h.isPlayer || isHover || isSelected || isInspectedNation))
);
if (!renderedIn3D) {
const spr = getTradeHubSprite(h.kind, h.tier, h.isPlayer, isDisrupted, isHover || isFocusNation, pst.level, pst.securedTurns > 0);
mapCtx.drawImage(spr.canvas, hx - drawSize * 0.5, hy - drawSize * 0.5, drawSize, drawSize);
}

const showLbl = !nearWar && (
isHover
|| isSelected
|| isInspectedNation
|| (showMajorLabels && (h.isPlayer || h.tier >= 2 || pst.level >= 2 || isFocusNation))
|| (showMinorLabels && (h.kind === 'sea' || zoom >= 4.6))
);
if (showLbl && hasScreenXform) {
_hubLabelListPool.push({ h, pst, isSelected, isHover, isInspectedNation, isDisrupted, scrX, scrY, halfCss: drawCssPx * 0.5 });
}
if (alpha < 0.99) mapCtx.globalAlpha = 1.0;
}

// 2. Render hub nameplates in razor-sharp 1:1 CSS screen-pixel space with vector kind badges & AABB collision avoidance
if (_hubLabelListPool.length > 0 && hasScreenXform) {
mapCtx.setTransform(physScaleX, 0, 0, physScaleY, 0, 0);
mapCtx.textAlign = 'left';
mapCtx.textBaseline = 'middle';
_hubLabelRectsPool.length = 0;
for (let li = 0; li < _hubLabelListPool.length; li++) {
const lb = _hubLabelListPool[li];
const h = lb.h;
const pst = lb.pst;
const accentCol = lb.isDisrupted ? '#FF6961'
: (h.isPlayer && !lb.isInspectedNation) ? '#FDE047'
: h.kind === 'sea' ? '#38BDF8'
: h.kind === 'air' ? '#C084FC'
: '#34D399';
const txtCol = lb.isDisrupted ? '#FCA5A5'
: (h.isPlayer && !lb.isInspectedNation) ? '#FEF08A'
: h.kind === 'sea' ? '#E0F2FE'
: h.kind === 'air' ? '#F3E8FF'
: '#D1FAE5';
const fSize = (lb.isHover || lb.isSelected || lb.isInspectedNation) ? 10.2 : 9.5;
mapCtx.font = `700 ${fSize}px ${SF_FONT}`;
const lvlTag = pst.level >= 3 ? ' N3' : pst.level === 2 ? ' N2' : '';
const baseShort = h.shortName || h.name || '';
const kindPrefix = h.kind === 'sea' ? 'Port' : h.kind === 'air' ? 'Aéroport' : 'Terminal';
const displayBase = lb.isInspectedNation && !/^(Port|Aéroport|Terminal)\b/i.test(baseShort)
? `${kindPrefix} · ${baseShort}`
: baseShort;
const lblText = displayBase + lvlTag;
const tw = measureTextCached(mapCtx, lblText);
const iconSlotW = 10;
const padX = 5.5;
const pillW = Math.ceil(padX + iconSlotW + tw + padX);
const pillH = (lb.isHover || lb.isSelected || lb.isInspectedNation) ? 16.5 : 15.0;
const centerPillX = lb.scrX - pillW * 0.5;
const belowY = lb.scrY + lb.halfCss + 3.0;
const aboveY = lb.scrY - lb.halfCss - pillH - 3.0;
let chosenX = centerPillX;
let chosenY = belowY;
if (!lb.isHover && !lb.isSelected) {
const collidesXY = (rx, ry) => {
for (let ri = 0; ri < _hubLabelRectsPool.length; ri++) {
const r = _hubLabelRectsPool[ri];
if (rx < r.x + r.w + 3 && rx + pillW + 3 > r.x && ry < r.y + r.h + 2 && ry + pillH + 2 > r.y) return true;
}
return false;
};
if (collidesXY(centerPillX, belowY)) {
if (!collidesXY(centerPillX, aboveY)) {
chosenX = centerPillX;
chosenY = aboveY;
} else if (lb.isInspectedNation) {
// Never drop clicked-country hub labels: try right, left, and stacked slots
const rightX = lb.scrX + lb.halfCss + 5.0;
const leftX = lb.scrX - lb.halfCss - pillW - 5.0;
const midY = lb.scrY - pillH * 0.5;
const candidates = [
[rightX, midY],
[leftX, midY],
[centerPillX, belowY + pillH + 3.0],
[centerPillX, aboveY - pillH - 3.0],
[rightX, belowY],
[leftX, aboveY]
];
let found = false;
for (let ci = 0; ci < candidates.length; ci++) {
if (!collidesXY(candidates[ci][0], candidates[ci][1])) {
chosenX = candidates[ci][0];
chosenY = candidates[ci][1];
found = true;
break;
}
}
if (!found) {
chosenX = centerPillX;
chosenY = belowY + (li % 3) * (pillH + 2.0);
}
} else {
continue;
}
}
}
_hubLabelRectsPool.push({ x: chosenX, y: chosenY, w: pillW, h: pillH });

// Sleek dark pill backdrop
drawRoundedCapsule(mapCtx, chosenX, chosenY, pillW, pillH, pillH * 0.5);
mapCtx.fillStyle = lb.isDisrupted ? 'rgba(58, 12, 16, 0.94)' : lb.isInspectedNation ? 'rgba(6, 13, 28, 0.94)' : 'rgba(6, 12, 24, 0.88)';
mapCtx.fill();
mapCtx.strokeStyle = (lb.isHover || lb.isSelected || lb.isInspectedNation) ? accentCol : 'rgba(148, 163, 184, 0.34)';
mapCtx.lineWidth = (lb.isHover || lb.isSelected || lb.isInspectedNation) ? 1.15 : 0.85;
mapCtx.stroke();

// Crisp vector kind emblem on left (replaces broken Unicode ✈ / ⊞ glyphs)
const ex = chosenX + padX + 3.2;
const ey = chosenY + pillH * 0.5;
mapCtx.fillStyle = accentCol;
if (h.kind === 'sea') {
mapCtx.beginPath();
mapCtx.arc(ex, ey, 2.7, 0, Math.PI * 2);
mapCtx.fill();
} else if (h.kind === 'air') {
mapCtx.beginPath();
mapCtx.moveTo(ex, ey - 3.2);
mapCtx.lineTo(ex + 3.2, ey);
mapCtx.lineTo(ex, ey + 3.2);
mapCtx.lineTo(ex - 3.2, ey);
mapCtx.closePath();
mapCtx.fill();
} else {
mapCtx.fillRect(ex - 2.6, ey - 2.6, 5.2, 5.2);
}

mapCtx.fillStyle = txtCol;
mapCtx.fillText(lblText, chosenX + padX + iconSlotW, ey + 0.4);
}
}
mapCtx.restore();
}
function updateInspectedVehicleLiveTracking(ts, dt, cw, ch) {
const iv = state.inspectedVehicle;
if (!iv || iv.arrived) return;
const liveRoute = cachedFrameTradeRoutes.find(r =>
r.mode === iv.mode &&
((r.a === iv.a && r.b === iv.b) || (r.a === iv.b && r.b === iv.a))
);
if (!liveRoute) {
iv.arrived = true;
iv.routeInterrupted = true;
iv.progress = 1;
iv.follow = false;
iv.arrivedAtTurn = state.turn;
iv.arrivedAtDate = formatDate(state.turn);
if (typeof renderInspector === 'function') renderInspector();
return;
}
iv.operatorOwnerId = liveRoute.operatorOwnerId || iv.operatorOwnerId || (liveRoute.isPlayer ? state.playerId : liveRoute.a);
iv.operatorKey = liveRoute.operatorKey || iv.operatorKey || `${iv.operatorOwnerId}|${liveRoute.mode}`;
iv.baseOperatorName = liveRoute.baseOperatorName || iv.baseOperatorName || liveRoute.operatorName || '';
iv.operatorName = liveRoute.operatorName || iv.operatorName || '';
iv.charterChampion = liveRoute.charterChampion || iv.charterChampion || '';
iv.valueLabel = liveRoute.valueLabel || iv.valueLabel || '';
const animateTrade = gfxSettings.animations && !gfxSettings.reducedMotion;
const basePhase = getRouteCurrentPhase(liveRoute, animateTrade);
const baseCount = Math.max(1, liveRoute.count || 1);
const vi = Math.min(baseCount - 1, Math.max(0, iv.vi || 0));
const outbound = (vi & 1) === 0;
const rawT = (basePhase + (vi / baseCount)) % 1;
const prevT = typeof iv.lastRawT === 'number' ? iv.lastRawT : rawT;
const hasArrived = animateTrade && (rawT >= 0.992 || (prevT > 0.78 && rawT < 0.25));
if (hasArrived) {
iv.arrived = true;
iv.showCompanyPage = true;
iv.progress = 1;
iv.lastRawT = 1;
iv.outbound = outbound;
iv.follow = false;
iv.arrivedAtTurn = state.turn;
iv.arrivedAtDate = formatDate(state.turn);
if (typeof SFX !== 'undefined' && typeof SFX.good === 'function') SFX.good();
if (typeof renderInspector === 'function') renderInspector();
return;
}
iv.lastRawT = rawT;
iv.progress = rawT;
iv.outbound = outbound;
if (_transitFillEl && (ts - _transitLastDomTs) >= 80) {
_transitLastDomTs = ts;
const pct = Math.max(0, Math.min(100, Math.round(rawT * 100)));
_transitFillEl.style.width = `${pct}%`;
if (_transitPctEl) _transitPctEl.textContent = `${pct}%`;
if (_transitEtaEl && liveRoute.speed > 0) {
const remSec = Math.max(1, Math.round(((1 - rawT) / liveRoute.speed) / 1000));
_transitEtaEl.textContent = `~${remSec}s`;
}
}
if (iv.follow && !dragActive && touchMode === 'none' && !camAnim.active) {
const t = outbound ? rawT : (1 - rawT);
const sample = sampleTradePath(liveRoute, t, _tradeSampleOut);
const vx = wrapLogicalX(sample.x);
const vy = sample.y;
const tr = getMapTransform(cw, ch);
const curCenterLx = (cw * 0.5 - tr.offsetX) / tr.totalScale;
const curCenterLy = (ch * 0.5 - tr.offsetY) / tr.totalScale;
const dLx = shortestWrappedDeltaX(curCenterLx, vx);
const dLy = vy - curCenterLy;
const alpha = 1 - Math.exp(-Math.min(0.05, dt || 0.0167) * 6.5);
const nextLx = curCenterLx + dLx * alpha;
const nextLy = curCenterLy + dLy * alpha;
state.mapPan.x = cw * 0.5 - ((cw - LOGICAL_W * tr.totalScale) * 0.5 + nextLx * tr.totalScale);
state.mapPan.y = ch * 0.5 - ((ch - LOGICAL_H * tr.totalScale) * 0.5 + nextLy * tr.totalScale);
clampMapPan(cw, ch);
}
}
var _lastMobOverlayCheckTs = 0;
var _cachedMobOverlayOpen = false;
var _lastLayoutPollTs = 0;
var _pendingSharpSettle = false;
var _hoverEmpireCache = { key: '', group: null, path: null, bounds: null, isMerged: false };
function renderMapLoop(ts) {
_mapRafId = 0;
if (document.hidden && _enginePauseWhenHidden) return;
if (document.body && document.body.classList && document.body.classList.contains('on-main-menu') && !_fpsCalibState.active) return;
const scheduleNext = () => { if (!_mapRafId) _mapRafId = requestAnimationFrame(renderMapLoop); };
if (ts - _lastMobOverlayCheckTs >= 180) {
_lastMobOverlayCheckTs = ts;
_cachedMobOverlayOpen = window.innerWidth <= 850 && Boolean(document.querySelector('.deck-column:not(.sheet-collapsed), .mobile-more-sheet.open, .macro-d3-panel, .modal-backdrop.open'));
}
const isMobOverlayOpen = _cachedMobOverlayOpen;
if ((hasOpenModal || isMobOverlayOpen) && !_fpsCalibState.active) {
const modalDelay = window.innerWidth <= 850 ? (hasOpenModal ? 720 : 420) : 140;
if (ts - lastModalRenderTs < modalDelay) { scheduleNext(); return; }
lastModalRenderTs = ts;
} else if (!_fpsCalibState.active) {
const isHotMotion = dragActive || touchMode !== 'none' || camAnim.active || Math.abs(panVelX) > 0.12 || Math.abs(panVelY) > 0.12 || Boolean(state.inspectedVehicle) || state.mapAnimations.length > 0 || state.shockwaves.length > 0 || (ts - lastMotionTs) < 420;
const uncapped = _engineFpsCapOverride === 0;
const capVal = _engineFpsCapOverride && _engineFpsCapOverride > 0 ? _engineFpsCapOverride : (gfxSettings.targetFps || 60);
const effTargetFps = uncapped ? 240 : (isHotMotion ? capVal : Math.min(capVal, 30));
if (!uncapped && effTargetFps < 110) {
const minInterval = (1000 / Math.max(24, effTargetFps)) - 1.4;
if (lastFrameRenderTs > 0 && (ts - lastFrameRenderTs) < minInterval) { scheduleNext(); return; }
lastFrameRenderTs = ts;
}
}
if (typeof window !== 'undefined' && window.__HEGEMONIE_PERF_MONITOR__ && typeof window.__HEGEMONIE_PERF_MONITOR__.recordFrame === 'function') {
window.__HEGEMONIE_PERF_MONITOR__.recordFrame(ts);
}
const frameStartPerf = (gfxSettings.fpsHud || gfxSettings.adaptiveFluidity) ? performance.now() : 0;
const dt = lastLoopTs > 0 ? Math.min(0.05, Math.max(0.001, (ts - lastLoopTs) / 1000)) : 0.0167;
lastLoopTs = ts;
if (!camAnim.active && !dragActive && touchMode === 'none' && (ts - _lastLayoutPollTs) >= 450) {
_lastLayoutPollTs = ts;
const mapParentEl = mapCanvas.parentElement;
if (mapParentEl && mapParentEl.clientWidth > 0 && mapParentEl.clientHeight > 0 &&
(Math.abs(mapParentEl.clientWidth - cachedMapW) > 1 || Math.abs(mapParentEl.clientHeight - cachedMapH) > 1)) {
syncMapCanvasMetrics();
}
}
const cw = cachedMapW;
const ch = cachedMapH;
const dpr = cachedMapDpr;
syncFrameStateCache();
stepAllTradeRoutePhases(dt, gfxSettings.animations && !gfxSettings.reducedMotion);
if (state.inspectedVehicle) {
updateInspectedVehicleLiveTracking(ts, dt, cw, ch);
}
const camMoved = stepCameraMotion(dt, cw, ch);
if (camMoved) lastMotionTs = ts;
processPendingMouseHover();
const { totalScale, offsetX, offsetY } = getMapTransform(cw, ch);
const mapW = LOGICAL_W * totalScale;
const rawTileMin = Math.floor((-offsetX - 64) / mapW);
const rawTileMax = Math.floor((cw - offsetX + 64) / mapW);
const tileMin = Math.max(-2, rawTileMin);
const tileMax = Math.min(2, Math.max(tileMin, rawTileMax));
const isInteracting = dragActive || touchMode !== 'none' || camAnim.active || Math.abs(panVelX) > 0.12 || Math.abs(panVelY) > 0.12;
const preparedWars = getPreparedWarsCached();
const hasPlayerWar = _cachedHasPlayerWar;
const hasAnyShipFocus = Boolean(state.inspectedVehicle);
const defconAlert = state.defcon <= 2 ? '1' : '0';
const isHighGfx = gfxSettings.preset === 'max' || gfxSettings.preset === 'ultra';
const isMobViewport = cw <= 850 || window.innerWidth <= 850;
// Pure geopolitical terrain signature — invariant under zoom, pan, resize, hover & ship clicks!
const geoSig =
`${mapStateVersion}|${state.mapMode}|${state.inspectedId || ''}|` +
`${state.inspectedContinent || ''}|${defconAlert}|${gfxSettings.preset}|` +
`${gfxSettings.coastalHalo ? 1 : 0}|${gfxSettings.gridLabels ? 1 : 0}|` +
`${gfxSettings.terrainRelief ? 1 : 0}|${a11ySettings.colorblind}|` +
`${a11ySettings.highContrast ? 1 : 0}|${a11ySettings.mapPatterns ? 1 : 0}`;
const hasLiveAnims = gfxSettings.animations && (
cachedFrameDynNations.length > 0 ||
(!gfxSettings.reducedMotion && cachedFrameTradeRoutes.length > 0) ||
state.wars.length > 0 ||
state.mapAnimations.length > 0 ||
state.shockwaves.length > 0 ||
(state.started && (state.mapMode === 'logistics' || state.showInfraLayer || cachedHasStraitBlockade)) ||
cachedFrameCrisisActors !== null ||
state.revolution.active
);
const hasHoverTransition = Boolean(_hoverContDwellId) || (_hoverContAlpha > 0 && _hoverContAlpha < 1);
const canAttemptIdleSleep = !_fpsCalibState.active && !state.inspectedVehicle && !hasLiveAnims && !hasHoverTransition && !camMoved && !isInteracting && !_pendingSharpSettle && (ts - lastMotionTs) >= 240 && Boolean(_worldGeoAtlasCanvas) && _worldGeoAtlasSig.startsWith(`${geoSig}|`);
if (canAttemptIdleSleep) {
const staticFrameSig = `${geoSig}|${cw}x${ch}@${dpr}|${state.mapZoom.toFixed(3)}|${state.mapPan.x.toFixed(1)}|${state.mapPan.y.toFixed(1)}|${gfxSettings.capitalGlow ? 1 : 0}|${a11ySettings.enhancedLabels ? 1 : 0}|${a11ySettings.dyslexicFont ? 1 : 0}|${a11ySettings.uiScale}|${cachedFrameTradeRoutes.length}|${hasPlayerWar ? 1 : 0}|${state.hoverId || ''}|${state.hoverContinentId || ''}|${state.hoverStraitId || ''}|${state.inspectedStrait || ''}|${state.inspectedHub || ''}|${getFocusedHubNationId() || ''}|${state.hoverTradeHub ? state.hoverTradeHub.id : ''}|${state.hoverTradeShip ? state.hoverTradeShip.callsign : ''}`;
if (staticFrameSig === _lastStaticFrameSig) {
_mapIdleFrames++;
if (_mapIdleFrames >= 6) {
return; // 0% CPU sleep until wakeMapLoop() is triggered by interaction or state change
}
scheduleNext();
return;
}
_lastStaticFrameSig = staticFrameSig;
} else {
_lastStaticFrameSig = '';
}
_mapIdleFrames = 0;
const physScaleX = mapCanvas.width / Math.max(1, cw);
const physScaleY = mapCanvas.height / Math.max(1, ch);
let didBaseRebuildThisFrame = false;

// 1. Ensure persistent high-resolution full-world geopolitical atlas (ZERO rebuilds on zoom/pan!)
if (ensureWorldGeoAtlas(geoSig, defconAlert, isHighGfx, dpr, isMobViewport)) {
didBaseRebuildThisFrame = true;
}

// 2. Seamless infinite horizontal GPU blit of the full-world geopolitical atlas
mapCtx.setTransform(1, 0, 0, 1, 0, 0);
const mapH = LOGICAL_H * totalScale;
if (offsetY > 0.5 || (offsetY + mapH) < ch - 0.5) {
mapCtx.fillStyle = defconAlert === '1' ? '#07040F' : '#040915';
mapCtx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);
}
if (_worldGeoAtlasCanvas) {
mapCtx.imageSmoothingEnabled = true;
mapCtx.imageSmoothingQuality = 'high';
const atlasTileStart = Math.floor((-offsetX) / mapW);
const atlasTileEnd = Math.ceil((cw - offsetX) / mapW);
const dY = offsetY * physScaleY;
const dH = mapH * physScaleY;
const dW = mapW * physScaleX;
for (let tk = atlasTileStart; tk <= atlasTileEnd; tk++) {
const dX = (offsetX + tk * mapW) * physScaleX;
if (dX + dW < -2 || dX > mapCanvas.width + 2) continue;
mapCtx.drawImage(_worldGeoAtlasCanvas, dX, dY, dW, dH);
}
}

// 3. Sharp 1:1 native vector detail layer engaged cleanly as soon as zoom exceeds atlas resolution
const atlasPxRatio = (totalScale * physScaleX) / Math.max(1, _worldGeoAtlasScale);
if (atlasPxRatio > 1.06) {
const hasDetailMatch = Boolean(baseSnap.valid && baseSnap.stateSig === geoSig && baseSnap.cw === cw && baseSnap.ch === ch);
let detailCovered = false;
let detailScaleOk = false;
if (hasDetailMatch) {
const snapDpr = Math.max(0.5, baseSnap.dpr || dpr);
const relScale = totalScale / Math.max(0.001, baseSnap.totalScale);
const periodW = baseSnap.mapW * relScale;
let rawDx = offsetX - baseSnap.offsetX * relScale;
if (periodW > 0) {
rawDx = ((((rawDx + periodW * 0.5) % periodW) + periodW) % periodW) - periodW * 0.5;
}
const rawDy = offsetY - baseSnap.offsetY * relScale;
const dstX = rawDx - baseSnap.padX * relScale;
const dstY = rawDy - baseSnap.padY * relScale;
const dstW = (baseMapCanvas.width / snapDpr) * relScale;
const dstH = (baseMapCanvas.height / snapDpr) * relScale;
detailCovered = dstX <= 0.5 && (dstX + dstW) >= (cw - 0.5) && dstY <= 0.5 && (dstY + dstH) >= (ch - 0.5);
detailScaleOk = !baseSnap.fastPass && relScale >= 0.86 && relScale <= 1.15;
if (relScale >= 0.55 && relScale <= 2.20) {
mapCtx.imageSmoothingEnabled = true;
mapCtx.imageSmoothingQuality = 'high';
mapCtx.drawImage(baseMapCanvas, dstX * physScaleX, dstY * physScaleY, dstW * physScaleX, dstH * physScaleY);
if (periodW > 20) {
if (dstX > 0.5) {
mapCtx.drawImage(baseMapCanvas, (dstX - periodW) * physScaleX, dstY * physScaleY, dstW * physScaleX, dstH * physScaleY);
}
if ((dstX + dstW) < cw - 0.5) {
mapCtx.drawImage(baseMapCanvas, (dstX + periodW) * physScaleX, dstY * physScaleY, dstW * physScaleX, dstH * physScaleY);
}
}
}
}
const needDetailRefresh = !hasDetailMatch || !detailCovered || !detailScaleOk;
if (needDetailRefresh) {
if (!isInteracting && (ts - lastMotionTs) >= 90) {
renderBaseMapCache(cw, ch, dpr, totalScale, offsetX, offsetY, tileMin, tileMax, false, geoSig);
didBaseRebuildThisFrame = true;
_pendingSharpSettle = false;
const snapDpr = Math.max(0.5, baseSnap.dpr || dpr);
const srcX = Math.max(0, Math.min(baseMapCanvas.width - 1, baseSnap.padX * snapDpr));
const srcY = Math.max(0, Math.min(baseMapCanvas.height - 1, baseSnap.padY * snapDpr));
const srcW = Math.max(1, Math.min(baseMapCanvas.width - srcX, cw * snapDpr));
const srcH = Math.max(1, Math.min(baseMapCanvas.height - srcY, ch * snapDpr));
mapCtx.setTransform(1, 0, 0, 1, 0, 0);
mapCtx.drawImage(
baseMapCanvas,
srcX, srcY, srcW, srcH,
0, 0, mapCanvas.width, mapCanvas.height
);
} else {
_pendingSharpSettle = true;
}
} else {
_pendingSharpSettle = false;
}
} else {
_pendingSharpSettle = false;
}

if (!gfxSettings.animations) {
if (state.mapAnimations.length > 0) state.mapAnimations.length = 0;
if (state.shockwaves.length > 0) state.shockwaves.length = 0;
} else {
const ttlStep = dt * 60;
if (state.mapAnimations.length > 0) {
let writeIdx = 0;
for (let i = 0; i < state.mapAnimations.length; i++) {
const anim = state.mapAnimations[i];
if (anim.ttl <= 0) continue;
anim.ttl -= ttlStep;
if (anim.ttl > 0) state.mapAnimations[writeIdx++] = anim;
}
state.mapAnimations.length = writeIdx;
}
if (state.shockwaves.length > 0) {
let writeIdx = 0;
for (let i = 0; i < state.shockwaves.length; i++) {
const s = state.shockwaves[i];
if (s.ttl <= 0) continue;
s.ttl -= ttlStep;
if (s.ttl > 0) state.shockwaves[writeIdx++] = s;
}
state.shockwaves.length = writeIdx;
}
}
const hoverOwnerId = state.hoverId ? (state.nations[state.hoverId]?.annexedBy || state.hoverId) : null;
const isZooming = (camAnim.active && camAnim.mode === 'zoom') || touchMode === 'pinch';
const fastZoomLod = touchMode === 'pinch' || _adaptiveLodLevel >= 2;
const invScale = 1 / Math.max(0.05, totalScale);
const viewMargin = 38 * invScale;
const px = 1 / Math.max(0.24, totalScale);
const zoomLevel = Math.max(1, state.mapZoom);
if (!_infra3dLazyNotified && zoomLevel >= 1.9 && typeof window !== 'undefined') {
_infra3dLazyNotified = true;
window.dispatchEvent(new CustomEvent('hegemonie:zoom-3d-ready'));
}
const zScale = Math.min(1 / Math.sqrt(zoomLevel), 1.35 * px);
const isTacticalMode = state.mapMode === 'tactical';
const econEmphasis = state.mapMode === 'economy' || state.mapMode === 'diplomacy' || state.mapMode === 'logistics';
const animateTrade = gfxSettings.animations && !gfxSettings.reducedMotion;
// Keep civil vehicles bounded in screen pixels so zooming doesn't blow up trains/ships over fronts
const shipScaleBase = Math.max(0.26, Math.min(1.65, Math.min(1.38 * zScale, 2.35 * px)));
_liveTradeShipCount = 0;
_liveWarBadges.length = 0;
const totalWarsNow = state.wars.length;
const targetHoverCont = (state.hoverContinentId && state.hoverContinentId !== state.inspectedContinent) ? state.hoverContinentId : null;
if (targetHoverCont) {
if (_hoverContRenderId !== targetHoverCont) {
_hoverContRenderId = targetHoverCont;
_hoverContAlpha = Math.min(_hoverContAlpha, 0.2);
}
_hoverContAlpha = Math.min(1, _hoverContAlpha + dt * 7.5);
} else {
_hoverContAlpha = Math.max(0, _hoverContAlpha - dt * 9.5);
if (_hoverContAlpha <= 0.01) { _hoverContAlpha = 0; _hoverContRenderId = null; }
}

// PASS A (Per-tile surface overlays & live crisp vector trade lanes BELOW typography)
const hasSurfaceOverlays = Boolean(hoverOwnerId) || Boolean(_hoverContRenderId && _hoverContAlpha > 0.02) || cachedFrameDynNations.length > 0 || preparedWars.length > 0 || (cachedFrameTradeRoutes.length > 0 && Boolean(cachedTradeBundles)) || Boolean(state.defconSystem && state.defconSystem.falloutZones.length > 0);
if (hasSurfaceOverlays) {
mapCtx.save();
mapCtx.setTransform(physScaleX, 0, 0, physScaleY, 0, 0);
const laneDimLive = isTacticalMode ? 0.30 : (hasPlayerWar ? 0.80 : 1.0);
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
_tileViewBounds.minX = -tileOffX * invScale - viewMargin;
_tileViewBounds.minY = -offsetY * invScale - viewMargin;
_tileViewBounds.maxX = (cw - tileOffX) * invScale + viewMargin;
_tileViewBounds.maxY = (ch - offsetY) * invScale + viewMargin;
const viewBounds = _tileViewBounds;
mapCtx.save();
mapCtx.translate(tileOffX, offsetY);
mapCtx.scale(totalScale, totalScale);
if (typeof renderDefconFalloutZones === 'function') {
renderDefconFalloutZones(mapCtx, viewBounds, px, ts);
}
if (_hoverContRenderId && _hoverContAlpha > 0.02) {
ensureContinentDelimitationPaths();
const hc = CONTINENTS_MAP[_hoverContRenderId];
const hBounds = hc ? (hc._landBounds || hc._hitBounds) : null;
const hFill = hc ? (hc._landFillPath || hc._hitPath) : null;
const hOuter = hc ? (hc._outerBorderPath || hc._hitPath) : null;
if (hc && hFill && (!hBounds || rectsOverlap(hBounds, viewBounds))) {
const hRgb = hc.accentRgb || '56, 189, 248';
mapCtx.save();
mapCtx.globalAlpha = _hoverContAlpha;
mapCtx.lineJoin = 'round';
mapCtx.lineCap = 'round';
mapCtx.fillStyle = `rgba(${hRgb}, 0.115)`;
mapCtx.fill(hFill);
if (hOuter) {
mapCtx.strokeStyle = `rgba(${hRgb}, 0.28)`;
mapCtx.lineWidth = 4.0 * zScale;
mapCtx.stroke(hOuter);
mapCtx.strokeStyle = `rgba(${hRgb}, 0.88)`;
mapCtx.lineWidth = 1.45 * zScale;
mapCtx.stroke(hOuter);
}
if (hc._interContBorderPath) {
mapCtx.strokeStyle = '#FDE68A';
mapCtx.lineWidth = 1.75 * zScale;
mapCtx.stroke(hc._interContBorderPath);
}
mapCtx.restore();
}
}
if (hoverOwnerId) {
let resolvedHoverOwner = hoverOwnerId;
for (let hop = 0; hop < 6; hop++) {
const hn = state.nations[resolvedHoverOwner];
if (!hn || !hn.annexedBy || hn.annexedBy === resolvedHoverOwner) break;
resolvedHoverOwner = hn.annexedBy;
}
const fedLenHover = (state.federation && Array.isArray(state.federation.members)) ? state.federation.members.length : 0;
const hoverCacheKey = `${mapStateVersion}|${resolvedHoverOwner}|${fedLenHover}`;
if (_hoverEmpireCache.key !== hoverCacheKey) {
const baseHoverGroup = cachedFrameOwnerGroups[resolvedHoverOwner] || [resolvedHoverOwner];
const fedMembersHover = fedLenHover > 1 ? state.federation.members : null;
let hoverGroup = baseHoverGroup;
if (fedMembersHover && fedMembersHover.includes(resolvedHoverOwner)) {
const mergedSet = new Set(fedMembersHover);
for (let si = 0; si < baseHoverGroup.length; si++) mergedSet.add(baseHoverGroup[si]);
hoverGroup = Array.from(mergedSet);
}
const isMerged = hoverGroup.length > 1;
let cachedPath = null;
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
if (isMerged && HAS_PATH2D) {
const combined = new Path2D();
let added = false;
for (let hi = 0; hi < hoverGroup.length; hi++) {
const hDef = COUNTRIES_MAP[hoverGroup[hi]];
if (!hDef || !hDef._path) continue;
combined.addPath(hDef._path);
added = true;
if (hDef._bounds) {
if (hDef._bounds.minX < minX) minX = hDef._bounds.minX;
if (hDef._bounds.minY < minY) minY = hDef._bounds.minY;
if (hDef._bounds.maxX > maxX) maxX = hDef._bounds.maxX;
if (hDef._bounds.maxY > maxY) maxY = hDef._bounds.maxY;
}
}
cachedPath = added ? combined : null;
}
_hoverEmpireCache.key = hoverCacheKey;
_hoverEmpireCache.group = hoverGroup;
_hoverEmpireCache.path = cachedPath;
_hoverEmpireCache.bounds = minX <= maxX ? { minX, minY, maxX, maxY } : null;
_hoverEmpireCache.isMerged = isMerged;
}
const hoverGroup = _hoverEmpireCache.group;
const isMergedHover = _hoverEmpireCache.isMerged;
if (isMergedHover && HAS_PATH2D && _hoverEmpireCache.path) {
if (!_hoverEmpireCache.bounds || rectsOverlap(_hoverEmpireCache.bounds, viewBounds)) {
const repDef = COUNTRIES_MAP[hoverGroup[0]];
const hoverFillStyle = repDef ? getCountryFill(repDef, cachedFramePower, cachedFramePlayerWarSet, true) : null;
if (hoverFillStyle) {
mapCtx.fillStyle = hoverFillStyle;
mapCtx.globalAlpha = 0.58;
mapCtx.fill(_hoverEmpireCache.path);
}
}
} else {
for (let hi = 0; hi < hoverGroup.length; hi++) {
const hDef = COUNTRIES_MAP[hoverGroup[hi]];
if (!hDef || !hDef._path || !rectsOverlap(hDef._bounds, viewBounds)) continue;
mapCtx.fillStyle = getCountryFill(hDef, cachedFramePower, cachedFramePlayerWarSet, true);
mapCtx.globalAlpha = 0.58;
mapCtx.fill(hDef._path);
}
}
mapCtx.globalAlpha = 1;
mapCtx.lineJoin = 'round';
mapCtx.lineCap = 'round';
// Dual-pass tactile luminous hover rim (soft outer sky aura + crisp inner sovereign edge)
for (let hi = 0; hi < hoverGroup.length; hi++) {
const hDef = COUNTRIES_MAP[hoverGroup[hi]];
if (!hDef || !hDef._path || !rectsOverlap(hDef._bounds, viewBounds)) continue;
if (isMergedHover) {
for (let pi = 0; pi < hDef.polys.length; pi++) {
if (!rectsOverlap(hDef._polyBounds[pi], viewBounds)) continue;
const bp = getMergedBorderPath(hDef, pi, hoverGroup);
if (bp) {
mapCtx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
mapCtx.lineWidth = 4.0 * zScale;
mapCtx.stroke(bp);
mapCtx.strokeStyle = 'rgba(240, 249, 255, 0.92)';
mapCtx.lineWidth = 1.38 * zScale;
mapCtx.stroke(bp);
}
}
} else {
mapCtx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
mapCtx.lineWidth = 4.0 * zScale;
mapCtx.stroke(hDef._path);
mapCtx.strokeStyle = 'rgba(240, 249, 255, 0.92)';
mapCtx.lineWidth = 1.38 * zScale;
mapCtx.stroke(hDef._path);
}
if (hDef._isMicroState && hDef.capXY && !(isMergedHover && hDef.id !== resolvedHoverOwner)) {
mapCtx.beginPath();
mapCtx.arc(hDef.capXY[0], hDef.capXY[1], 4.0 * zScale, 0, Math.PI * 2);
mapCtx.strokeStyle = '#E0F2FE';
mapCtx.lineWidth = 1.25 * zScale;
mapCtx.stroke();
}
}
}
// LAYER 1: Partitioned flags, civil war zones & clipped organic war occupation zones
for (let di = 0; di < cachedFrameDynNations.length; di++) {
const def = cachedFrameDynNations[di];
if (!rectsOverlap(def._bounds, viewBounds)) continue;
const n = state.nations[def.id];
if (n && n.partition) drawPartitionedFlagFill(mapCtx, n, def, ts);
if (state.civilWar.active && def.id === state.playerId) {
drawCivilWarZone(mapCtx, def, state.civilWar, ts);
} else if (n && n.civilWar && n.civilWar.active) {
drawCivilWarZone(mapCtx, def, n.civilWar, ts);
}
}
const heavyWarLoad = totalWarsNow > 6 || _adaptiveLodLevel >= 1 || fastZoomLod;
_drawnDefZonesSet.clear();
let aiZonesDetailed = 0;
for (let wi = 0; wi < preparedWars.length; wi++) {
const pw = preparedWars[wi];
const useFastZone = pw.w.isAIvsAI && (heavyWarLoad || aiZonesDetailed >= 5);
if (pw.hasPosSector) {
const zoneBounds = pw.geo.empireBounds || pw.def._bounds;
if (!_drawnDefZonesSet.has(pw.def.id) && rectsOverlap(zoneBounds, viewBounds)) {
_drawnDefZonesSet.add(pw.def.id);
if (pw.w.isAIvsAI && !useFastZone) aiZonesDetailed++;
drawAdvancingWarZone(mapCtx, pw.att, pw.def, Math.max(0, pw.w.progress || 0), pw.isPlayerAtt, pw.w.isAIvsAI, ts, useFastZone, pw.w.id, px, pw.defSectorsPos || pw.tacSectors, pw.attTerrIds, pw.defTerrIds, pw.frontData, pw.w.tactical);
}
}
if (pw.hasNegSector && pw.geoRev && pw.frontDataRev) {
const revBounds = pw.geoRev.empireBounds || pw.att._bounds;
if (!_drawnDefZonesSet.has(pw.att.id) && rectsOverlap(revBounds, viewBounds)) {
_drawnDefZonesSet.add(pw.att.id);
drawAdvancingWarZone(mapCtx, pw.def, pw.att, Math.max(0, -(pw.w.progress || 0)), !pw.isPlayerAtt, pw.w.isAIvsAI, ts, false, `${pw.w.id}_rev`, px, pw.revSectors, pw.defTerrIds, pw.attTerrIds, pw.frontDataRev, pw.w.tactical);
}
}
}
if (state.showEncirclementLayer !== false && preparedWars.length > 0 && typeof drawTacticalEncirclementTerritoryPass === 'function') {
drawTacticalEncirclementTerritoryPass(mapCtx, preparedWars, viewBounds, px, ts, isTacticalMode);
}
// Live crisp vector trade route lanes (clipped strictly to [0..LOGICAL_W] so trans-Pacific lanes never double-draw!)
if (cachedFrameTradeRoutes.length > 0 && cachedTradeBundles) {
mapCtx.save();
mapCtx.beginPath();
mapCtx.rect(0, 0, LOGICAL_W, LOGICAL_H);
mapCtx.clip();
mapCtx.lineCap = 'round';
mapCtx.lineJoin = 'round';
drawBatchedTradeLanesFast(mapCtx, 0, zScale, econEmphasis && !isTacticalMode, hasAnyShipFocus, laneDimLive);
if (cachedTradeBundles.hasWrapLeft) drawBatchedTradeLanesFast(mapCtx, LOGICAL_W, zScale, econEmphasis && !isTacticalMode, hasAnyShipFocus, laneDimLive);
if (cachedTradeBundles.hasWrapRight) drawBatchedTradeLanesFast(mapCtx, -LOGICAL_W, zScale, econEmphasis && !isTacticalMode, hasAnyShipFocus, laneDimLive);
mapCtx.restore();
}
mapCtx.restore();
}
mapCtx.restore();
}

// PASS B: Live razor-sharp screen-space typography (oceans, continents, capitals, country badges, lat/lon ticks)
renderLiveMapTypography(mapCtx, cw, ch, physScaleX, physScaleY, totalScale, offsetX, offsetY, tileMin, tileMax, mapW, zoomLevel);

// PASS C (Per-tile interactive foreground actors ABOVE typography: ships, hubs, war vectors, infra, straits)
const activeDisplayHubs = getActiveDisplayTradeHubs();
const hasForegroundActors =
cachedFrameTradeRoutes.length > 0 ||
(activeDisplayHubs && activeDisplayHubs.length > 0) ||
preparedWars.length > 0 ||
(gfxSettings.animations && (state.mapAnimations.length > 0 || state.shockwaves.length > 0)) ||
state.started ||
cachedFrameCrisisActors !== null ||
state.revolution.active ||
gfxSettings.atmosphereFx ||
Boolean(state.defconSystem && state.defconSystem.nuclearWinterTurns > 0) ||
gfxSettings.fpsHud;
if (!hasForegroundActors) {
if (gfxSettings.fpsHud || gfxSettings.adaptiveFluidity) updateFpsTelemetry(ts, performance.now() - frameStartPerf, didBaseRebuildThisFrame);
if (camMoved || isInteracting || _pendingSharpSettle || hasLiveAnims || hasHoverTransition) scheduleNext();
return;
}
mapCtx.save();
mapCtx.setTransform(physScaleX, 0, 0, physScaleY, 0, 0);
const primaryHitTile = (0 >= tileMin && 0 <= tileMax) ? 0 : Math.round((tileMin + tileMax) * 0.5);
for (let tileK = tileMin; tileK <= tileMax; tileK++) {
const tileOffX = offsetX + tileK * mapW;
_tileViewBounds.minX = -tileOffX * invScale - viewMargin;
_tileViewBounds.minY = -offsetY * invScale - viewMargin;
_tileViewBounds.maxX = (cw - tileOffX) * invScale + viewMargin;
_tileViewBounds.maxY = (ch - offsetY) * invScale + viewMargin;
const viewBounds = _tileViewBounds;
mapCtx.save();
mapCtx.translate(tileOffX, offsetY);
mapCtx.scale(totalScale, totalScale);
// LAYER 2: Civil transport vehicles & trade hubs (no flicker on wheel zoom!)
if (cachedFrameTradeRoutes.length > 0 || (activeDisplayHubs && activeDisplayHubs.length > 0)) {
const tileA = totalScale * physScaleX;
const tileD = totalScale * physScaleY;
const tileE = tileOffX * physScaleX;
const tileF = offsetY * physScaleY;
const opTagFont = fastZoomLod ? '' : `700 9.5px ${SF_FONT}`;
mapCtx.save();
mapCtx.lineCap = 'butt';
mapCtx.lineJoin = 'miter';
const recHit = !fastZoomLod && (tileK === primaryHitTile);
if (!fastZoomLod && tileK === primaryHitTile && activeDisplayHubs.length > 0) {
for (let hi = 0; hi < activeDisplayHubs.length; hi++) activeDisplayHubs[hi]._dockPulse = 0;
}
for (let ri = 0; ri < cachedFrameTradeRoutes.length; ri++) {
const r = cachedFrameTradeRoutes[ri];
drawTradeRouteInstanceFast(r, 0, viewBounds, recHit, zScale, ts, econEmphasis && !isTacticalMode, animateTrade, shipScaleBase, tileA, tileD, tileE, tileF, opTagFont, px, isTacticalMode, fastZoomLod);
if (r.minX < 0) {
drawTradeRouteInstanceFast(r, LOGICAL_W, viewBounds, recHit, zScale, ts, econEmphasis && !isTacticalMode, animateTrade, shipScaleBase, tileA, tileD, tileE, tileF, opTagFont, px, isTacticalMode, fastZoomLod);
}
if (r.maxX > LOGICAL_W) {
drawTradeRouteInstanceFast(r, -LOGICAL_W, viewBounds, recHit, zScale, ts, econEmphasis && !isTacticalMode, animateTrade, shipScaleBase, tileA, tileD, tileE, tileF, opTagFont, px, isTacticalMode, fastZoomLod);
}
}
if (touchMode !== 'pinch') {
drawTradeHubsLayerFast(viewBounds, zScale, px, ts, econEmphasis && !isTacticalMode, isTacticalMode, physScaleX, physScaleY, totalScale, tileOffX, offsetY, fastZoomLod);
}
mapCtx.restore();
}
// LAYER 3 & 4: Military supply lines + neutral-respecting Bezier operation vectors
const warDash0 = 7 * px;
const warDash1 = 5 * px;
const badgesToDraw = _badgesToDrawPool;
badgesToDraw.length = 0;
for (let wi = 0; wi < preparedWars.length; wi++) {
const pw = preparedWars[wi];
const w = pw.w;
const geo = pw.geo;
const livePt = pw.livePt;
const isPlayerAtt = pw.isPlayerAtt;
const x1 = geo.ax, y1 = geo.ay;
const cx = geo.ctrlX, cy = geo.ctrlY;
const x2 = livePt.x, y2 = livePt.y;
const minSegX = Math.min(x1, cx, x2, geo.dx);
const maxSegX = Math.max(x1, cx, x2, geo.dx);
if (maxSegX < viewBounds.minX || minSegX > viewBounds.maxX) continue;
const isHighlightedWar = !w.isAIvsAI && (
isTacticalMode ||
state.hoverWarId === w.id ||
state.selectedWarId === w.id ||
state.hoverId === w.attacker || state.hoverId === w.defender ||
(state.hoverId && (pw.attTerrIds.includes(state.hoverId) || pw.defTerrIds.includes(state.hoverId))) ||
state.inspectedId === w.attacker || state.inspectedId === w.defender ||
(typeof w.supply === 'number' && w.supply < 50) ||
w.supplyBlocked ||
(w.interdictionTurns || 0) > 0
);
const sup = typeof w.supply === 'number' ? Math.round(w.supply) : 88;
const eSup = typeof w.enemySupply === 'number' ? Math.round(w.enemySupply) : 86;
const supCol = sup >= 70 ? '#30D158' : sup >= 35 ? '#FF9F0A' : '#FF453A';
const eSupCol = eSup >= 70 ? '#30D158' : eSup >= 35 ? '#FF9F0A' : '#FF453A';
// LAYER 3: Military Supply Lines (on hover, selection, Tactical Mode, or low-supply alert)
if (isHighlightedWar) {
const pStartX = isPlayerAtt ? x1 : geo.dx;
const pStartY = isPlayerAtt ? y1 : geo.dy;
const pCtrlX = isPlayerAtt ? cx : (geo.dx + x2) * 0.5;
const pCtrlY = isPlayerAtt ? cy : (geo.dy + y2) * 0.5;
mapCtx.save();
mapCtx.lineCap = 'round';
mapCtx.strokeStyle = w.supplyBlocked ? 'rgba(255, 69, 58, 0.25)' : sup >= 70 ? 'rgba(48, 209, 88, 0.24)' : 'rgba(255, 159, 10, 0.24)';
mapCtx.lineWidth = 5.0 * px;
mapCtx.beginPath();
mapCtx.moveTo(pStartX, pStartY);
mapCtx.quadraticCurveTo(pCtrlX, pCtrlY, x2, y2);
mapCtx.stroke();
mapCtx.strokeStyle = supCol;
mapCtx.lineWidth = 1.65 * px;
_DASH_2[0] = (w.supplyBlocked ? 3.5 : 6.0) * px;
_DASH_2[1] = (w.supplyBlocked ? 6.5 : 5.0) * px;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = -(ts * 0.032) * px;
mapCtx.beginPath();
mapCtx.moveTo(pStartX, pStartY);
mapCtx.quadraticCurveTo(pCtrlX, pCtrlY, x2, y2);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
// Supply depot origin dot + moving supply pulse
mapCtx.fillStyle = supCol;
mapCtx.beginPath();
mapCtx.arc(pStartX, pStartY, 3.2 * px, 0, Math.PI * 2);
mapCtx.fill();
const tSupPulse = (ts * 0.00045) % 1;
const isp = 1 - tSupPulse;
const spx = isp * isp * pStartX + 2 * isp * tSupPulse * pCtrlX + tSupPulse * tSupPulse * x2;
const spy = isp * isp * pStartY + 2 * isp * tSupPulse * pCtrlY + tSupPulse * tSupPulse * y2;
drawVectorWarIcon(mapCtx, w.supplyBlocked ? 'blocked' : (geo.isLandNeighbor ? 'crate' : 'anchor'), spx, spy, 10.5 * px, supCol);
// Enemy supply line (highlighted during Interdiction posture, Tactical Mode, or selected war)
if (w.posture === 'strikes' || (w.interdictionTurns || 0) > 0 || state.selectedWarId === w.id || state.hoverWarId === w.id || isTacticalMode) {
const eStartX = isPlayerAtt ? geo.dx : x1;
const eStartY = isPlayerAtt ? geo.dy : y1;
const eMidX = (eStartX + x2) * 0.5;
const eMidY = (eStartY + y2) * 0.5;
mapCtx.strokeStyle = (w.posture === 'strikes' || (w.interdictionTurns || 0) > 0) ? '#FF453A' : eSupCol;
mapCtx.globalAlpha = (w.posture === 'strikes' || (w.interdictionTurns || 0) > 0) ? 0.85 : 0.45;
mapCtx.lineWidth = 1.35 * px;
_DASH_2[0] = 3.5 * px; _DASH_2[1] = 4.5 * px;
mapCtx.setLineDash(_DASH_2);
mapCtx.beginPath();
mapCtx.moveTo(eStartX, eStartY);
mapCtx.lineTo(x2, y2);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
if (w.posture === 'strikes' || (w.interdictionTurns || 0) > 0) {
drawVectorWarIcon(mapCtx, 'strikes', eMidX, eMidY, 12.5 * px, '#FF453A');
}
}
mapCtx.restore();
}
// LAYER 4: Operation Vector (flips direction automatically if frontline counter-invades attacker's soil!)
const mainStartX = pw.centerInAttSoil ? geo.dx : x1;
const mainStartY = pw.centerInAttSoil ? geo.dy : y1;
const mainCtrlX = pw.centerInAttSoil ? geo.borderX : cx;
const mainCtrlY = pw.centerInAttSoil ? geo.borderY : cy;
const isPlayerPushingMain = pw.centerInAttSoil ? !isPlayerAtt : isPlayerAtt;
const frontColor = w.isAIvsAI ? 'rgba(251, 146, 60, 0.88)' : isPlayerPushingMain ? 'rgba(56, 189, 248, 0.96)' : 'rgba(244, 63, 94, 0.96)';
const glowColor = w.isAIvsAI ? 'rgba(251, 146, 60, 0.22)' : isPlayerPushingMain ? 'rgba(56, 189, 248, 0.28)' : 'rgba(244, 63, 94, 0.30)';
mapCtx.save();
mapCtx.lineCap = 'round';
const heavyWarLoadPassC = totalWarsNow > 6 || _adaptiveLodLevel >= 1 || fastZoomLod;
if (gfxSettings.atmosphereFx && (!w.isAIvsAI || !heavyWarLoadPassC)) {
mapCtx.strokeStyle = glowColor;
mapCtx.lineWidth = (w.isAIvsAI ? 4.2 : 5.8) * px;
mapCtx.beginPath();
mapCtx.moveTo(mainStartX, mainStartY);
mapCtx.quadraticCurveTo(mainCtrlX, mainCtrlY, x2, y2);
mapCtx.stroke();
}
mapCtx.strokeStyle = frontColor;
mapCtx.lineWidth = (w.isAIvsAI ? 1.5 : 2.15) * px;
_DASH_2[0] = warDash0; _DASH_2[1] = warDash1;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = -(ts * 0.042) * px;
mapCtx.beginPath();
mapCtx.moveTo(mainStartX, mainStartY);
mapCtx.quadraticCurveTo(mainCtrlX, mainCtrlY, x2, y2);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
// Directional arrowhead tangent to Bezier curve at t = 0.94
const tTip = 0.94;
const itTip = 1 - tTip;
const tipX = itTip * itTip * mainStartX + 2 * itTip * tTip * mainCtrlX + tTip * tTip * x2;
const tipY = itTip * itTip * mainStartY + 2 * itTip * tTip * mainCtrlY + tTip * tTip * y2;
const tangX = 2 * itTip * (mainCtrlX - mainStartX) + 2 * tTip * (x2 - mainCtrlX);
const tangY = 2 * itTip * (mainCtrlY - mainStartY) + 2 * tTip * (y2 - mainCtrlY);
const tipAng = Math.atan2(tangY, tangX);
const arrLen = (w.isAIvsAI ? 7.5 : 9.5) * px;
mapCtx.fillStyle = frontColor;
mapCtx.beginPath();
mapCtx.moveTo(tipX, tipY);
mapCtx.lineTo(tipX - arrLen * Math.cos(tipAng - 0.44), tipY - arrLen * Math.sin(tipAng - 0.44));
mapCtx.lineTo(tipX - arrLen * Math.cos(tipAng + 0.44), tipY - arrLen * Math.sin(tipAng + 0.44));
mapCtx.closePath();
mapCtx.fill();
// Moving crisp vector operation unit along Bezier curve (NO raw emojis)
const tOp = (ts * 0.00052 + wi * 0.27) % 1;
const itOp = 1 - tOp;
const opX = itOp * itOp * mainStartX + 2 * itOp * tOp * mainCtrlX + tOp * tOp * x2;
const opY = itOp * itOp * mainStartY + 2 * itOp * tOp * mainCtrlY + tOp * tOp * y2;
const opTx = 2 * itOp * (mainCtrlX - mainStartX) + 2 * tOp * (x2 - mainCtrlX);
const opTy = 2 * itOp * (mainCtrlY - mainStartY) + 2 * tOp * (y2 - mainCtrlY);
const opAng = Math.atan2(opTy, opTx);
const opIconKind = !geo.isLandNeighbor ? 'anchor' : (w.posture === 'strikes' ? 'missile' : (w.posture === 'blitz' ? 'blitz' : 'balanced'));
const opIconSz = (w.isAIvsAI ? 10.0 : 12.5) * px;
drawRoundedCapsule(mapCtx, opX - opIconSz * 0.72, opY - opIconSz * 0.72, opIconSz * 1.44, opIconSz * 1.44, opIconSz * 0.72);
mapCtx.fillStyle = 'rgba(8, 13, 25, 0.85)';
mapCtx.fill();
mapCtx.strokeStyle = frontColor;
mapCtx.lineWidth = 1.0 * px;
mapCtx.stroke();
drawVectorWarIcon(mapCtx, opIconKind, opX, opY, opIconSz * 0.9, '#FFFFFF', opIconKind === 'missile' ? opAng : 0);
// 3-Sector Border-Anchored Flanking Maneuver Vectors, Automatic Pincer Arcs & Frontline Sector Badges (A / B / C)
if (!w.isAIvsAI && w.tactical && Array.isArray(w.tactical.sectors) && w.tactical.sectors.length === 3 && pw.liveSectorPts) {
const tacW = w.tactical;
const wingAnchors = pw.liveSectorPts;
for (let fi = 0; fi < _WAR_FLANK_INDICES.length; fi++) {
const sIdx = _WAR_FLANK_INDICES[fi];
const sec = tacW.sectors[sIdx];
const wingTip = wingAnchors[sIdx];
const borderStart = sIdx === 0 ? geo.borderNorthXY : geo.borderSouthXY;
const fStartX = borderStart ? borderStart[0] : geo.borderX;
const fStartY = borderStart ? borderStart[1] : geo.borderY;
const fEndX = wingTip.x;
const fEndY = wingTip.y;
const fSegLen = Math.hypot(fEndX - fStartX, fEndY - fStartY);
const sideSign = sIdx === 0 ? -1 : 1;
const gentleBow = Math.min(10, fSegLen * 0.14) * sideSign;
const fCtrlX = (fStartX + fEndX) * 0.5 + geo.pxPerp * gentleBow;
const fCtrlY = (fStartY + fEndY) * 0.5 + geo.pyPerp * gentleBow;
const isAssaultOrExploit = sec.playerOrder === 'assault' || sec.playerOrder === 'exploit';
const isCrossedCounterInv = Boolean(wingTip.inAttSoil);
const isEnemyCounterInvadingPlayer = isPlayerAtt && isCrossedCounterInv;
const isPlayerCounterInvadingEnemy = !isPlayerAtt && isCrossedCounterInv;
const isPushedBack = isEnemyCounterInvadingPlayer || Boolean(sec.breached) || (isPlayerAtt ? sec.lastDelta <= -5 : sec.lastDelta >= 5);
const fColor = isEnemyCounterInvadingPlayer
? 'rgba(244, 63, 94, 0.96)'
: isPlayerCounterInvadingEnemy
? 'rgba(56, 189, 248, 0.94)'
: isPushedBack
? 'rgba(251, 113, 133, 0.92)'
: sec.playerOrder === 'exploit'
? 'rgba(251, 191, 36, 0.90)'
: sec.playerOrder === 'hold'
? 'rgba(148, 163, 184, 0.72)'
: isPlayerAtt ? 'rgba(56, 189, 248, 0.82)' : 'rgba(244, 63, 94, 0.82)';

if (fSegLen > 2.2) {
mapCtx.strokeStyle = fColor;
mapCtx.lineWidth = (isCrossedCounterInv ? 1.85 : (0.95 + ((sec.playerAlloc || 0) / 100) * 1.45)) * px;
_DASH_2[0] = (isAssaultOrExploit || isCrossedCounterInv ? 5.2 : 2.8) * px;
_DASH_2[1] = 3.6 * px;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = (isAssaultOrExploit || isCrossedCounterInv) ? -(ts * 0.036) * px : 0;
mapCtx.beginPath();
mapCtx.moveTo(fStartX, fStartY);
mapCtx.quadraticCurveTo(fCtrlX, fCtrlY, fEndX, fEndY);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
}
if (isEnemyCounterInvadingPlayer) {
// Enemy invasion arrow piercing straight across the border into player territory!
const fAng = fSegLen > 2.2 ? Math.atan2(fEndY - fCtrlY, fEndX - fCtrlX) : Math.atan2(-wingTip.ny, -wingTip.nx);
const pLen = 7.6 * px;
mapCtx.fillStyle = '#FB7185';
mapCtx.beginPath();
mapCtx.moveTo(fEndX, fEndY);
mapCtx.lineTo(fEndX - pLen * Math.cos(fAng - 0.46), fEndY - pLen * Math.sin(fAng - 0.46));
mapCtx.lineTo(fEndX - pLen * Math.cos(fAng + 0.46), fEndY - pLen * Math.sin(fAng + 0.46));
mapCtx.closePath();
mapCtx.fill();
} else if (isPushedBack) {
// Enemy counter-push arrow pushing along the real local frontline normal directly into the breached wing
const pushLen = Math.max(8, Math.min(20, (geo.maxP - geo.minP) * 0.22));
const pushStartX = fEndX + wingTip.nx * pushLen;
const pushStartY = fEndY + wingTip.ny * pushLen;
const pAng = Math.atan2(-wingTip.ny, -wingTip.nx);
const pLen = 7.4 * px;
mapCtx.strokeStyle = 'rgba(244, 63, 94, 0.95)';
mapCtx.lineWidth = 2.0 * px;
mapCtx.beginPath();
mapCtx.moveTo(pushStartX, pushStartY);
mapCtx.lineTo(fEndX, fEndY);
mapCtx.stroke();
mapCtx.fillStyle = '#FB7185';
mapCtx.beginPath();
mapCtx.moveTo(fEndX, fEndY);
mapCtx.lineTo(fEndX - pLen * Math.cos(pAng - 0.46), fEndY - pLen * Math.sin(pAng - 0.46));
mapCtx.lineTo(fEndX - pLen * Math.cos(pAng + 0.46), fEndY - pLen * Math.sin(pAng + 0.46));
mapCtx.closePath();
mapCtx.fill();
} else if (isAssaultOrExploit || isPlayerCounterInvadingEnemy) {
const fAng = fSegLen > 2.2 ? Math.atan2(fEndY - fCtrlY, fEndX - fCtrlX) : Math.atan2(wingTip.ny, wingTip.nx);
const fLen = 6.4 * px;
mapCtx.fillStyle = fColor;
mapCtx.beginPath();
mapCtx.moveTo(fEndX, fEndY);
mapCtx.lineTo(fEndX - fLen * Math.cos(fAng - 0.45), fEndY - fLen * Math.sin(fAng - 0.45));
mapCtx.lineTo(fEndX - fLen * Math.cos(fAng + 0.45), fEndY - fLen * Math.sin(fAng + 0.45));
mapCtx.closePath();
mapCtx.fill();
} else {
mapCtx.fillStyle = fColor;
mapCtx.beginPath();
mapCtx.arc(fEndX, fEndY, 2.5 * px, 0, Math.PI * 2);
mapCtx.fill();
}
if (gfxSettings.animations && !gfxSettings.reducedMotion) {
const sparkPhase = ((ts * 0.0022 + sIdx * 0.37) % 1);
if (sparkPhase < 0.45) {
const spT = sparkPhase / 0.45;
const spAlpha = (1 - spT) * 0.72;
mapCtx.beginPath();
mapCtx.arc(fEndX, fEndY, (2.2 + spT * 6.8) * px, 0, Math.PI * 2);
mapCtx.strokeStyle = isEnemyCounterInvadingPlayer || isPushedBack
? `rgba(251, 113, 133, ${spAlpha})`
: `rgba(251, 191, 36, ${spAlpha})`;
mapCtx.lineWidth = 1.15 * px;
mapCtx.stroke();
}
}
}

// LAYER 4.5: Real-Time Tactical Encirclement Containment Rings, Inward Compression Chevrons, Pincer Arms & Forming Previews
if (state.showEncirclementLayer !== false && pw.encirclementZones && pw.encirclementZones.length > 0 && typeof drawTacticalEncirclementOverlayPass === 'function') {
drawTacticalEncirclementOverlayPass(mapCtx, pw, px, ts, isTacticalMode, isHighlightedWar, viewBounds, _frameEncirclementPillRects);
}

// Compact cached frontline sector markers (A / B / C) anchored directly on the live curved frontline (def OR att soil!)
const wingSpanDist = Math.hypot(wingAnchors[2].x - wingAnchors[0].x, wingAnchors[2].y - wingAnchors[0].y);
if ((state.mapZoom >= 1.85 || isTacticalMode || isHighlightedWar || pw.hasNegSector) && wingSpanDist >= 22 * px) {
const secLetters = ['A', 'B', 'C'];
for (let si = 0; si < 3; si++) {
const sec = tacW.sectors[si];
const anchor = wingAnchors[si];
const isPushed = Boolean(sec.breached || sec.playerEncircled || (isPlayerAtt && anchor.inAttSoil)) || (isPlayerAtt ? sec.lastDelta <= -5 : sec.lastDelta >= 5);
const stCode = isPushed ? 'br' : (sec.encircled || sec.playerOrder === 'exploit' ? 'ex' : sec.playerOrder === 'hold' ? 'hd' : (isPlayerAtt ? 'pa' : 'pd'));
const sbKey = `fsec|${secLetters[si]}|${stCode}`;
const spr = getCachedDynamicBadge(sbKey, 16, 16, (c, bw, bh) => {
const cxB = bw * 0.5, cyB = bh * 0.5, rad = 6.5;
const ringCol = stCode === 'br' ? '#FF453A' : stCode === 'ex' ? '#FBBF24' : stCode === 'hd' ? '#94A3B8' : stCode === 'pa' ? '#38BDF8' : '#FB7185';
c.beginPath();
c.arc(cxB, cyB, rad, 0, Math.PI * 2);
c.fillStyle = stCode === 'br' ? 'rgba(127, 29, 29, 0.94)' : 'rgba(9, 14, 28, 0.90)';
c.fill();
c.strokeStyle = ringCol;
c.lineWidth = 1.4;
c.stroke();
c.font = `800 8.5px ${SF_FONT}`;
c.textAlign = 'center';
c.textBaseline = 'middle';
c.fillStyle = stCode === 'br' ? '#FECACA' : '#F8FAFC';
c.fillText(secLetters[si], cxB, cyB + 0.4);
});
const sw = spr.w * px, sh = spr.h * px;
const offSide = si === 1 ? -11.5 * px : -6.5 * px;
const bx = anchor.x + anchor.nx * offSide;
const by = anchor.y + anchor.ny * offSide;
mapCtx.drawImage(spr.cv, bx - sw * 0.5, by - sh * 0.5, sw, sh);
}
}
}
mapCtx.restore();
// Queue badge for Layer 5 (topmost)
if (!w.isAIvsAI) {
const isCompactViewport = cw <= 850;
const cssW = isCompactViewport ? 116 : 134;
const cssH = isCompactViewport ? 44 : 47;
const bw = cssW * px;
const bh = cssH * px;
const enemyObj = state.nations[isPlayerAtt ? w.defender : w.attacker];
const ratioFallback = Math.max(0.15, Math.min(0.85, (state.stats.arm || 50) / Math.max(1, (state.stats.arm || 50) + (enemyObj ? enemyObj.army : 50))));
const tacBadge = (w.tactical && Array.isArray(w.tactical.sectors) && w.tactical.sectors.length === 3)
? w.tactical
: (typeof ensureWarTacticalState === 'function' ? ensureWarTacticalState(w) : null);
const anchorMidX = pw.liveSectorPts && pw.liveSectorPts.length === 3
? (pw.liveSectorPts[0].x * 0.25 + pw.liveSectorPts[1].x * 0.50 + pw.liveSectorPts[2].x * 0.25)
: x2;
const anchorMidY = pw.liveSectorPts && pw.liveSectorPts.length === 3
? (pw.liveSectorPts[0].y * 0.25 + pw.liveSectorPts[1].y * 0.50 + pw.liveSectorPts[2].y * 0.25)
: y2;
badgesToDraw.push({
warId: w.id,
cx: anchorMidX,
cy: anchorMidY - 30 * px,
cssW,
cssH,
w: bw,
h: bh,
hw: bw * 0.5,
hh: bh * 0.5,
sup,
eSup,
supplyBlocked: Boolean(w.supplyBlocked),
progress: Math.round(w.progress || 0),
posture: w.posture || 'balanced',
isPlayerAtt,
forceRatio: typeof w.forceRatio === 'number' ? w.forceRatio : ratioFallback,
sectors: tacBadge ? tacBadge.sectors : null,
airSup: tacBadge ? Math.round(tacBadge.airSuperiority || 50) : 50,
playerOrg: tacBadge ? Math.round(tacBadge.playerOrg || 85) : 85,
encirclementActive: Boolean(tacBadge && tacBadge.encirclementActive),
pc: tacBadge ? Math.round(tacBadge.commandPoints || 0) : 0,
anchorX: anchorMidX,
anchorY: anchorMidY
});
} else if (isTacticalMode || state.mapZoom >= 2.6) {
// Compact AI front pill cached in offscreen LRU sprite (0 per-frame fillText)
const pctVal = Math.round(w.progress || 0);
const aiKey = `aiw|${pctVal}`;
const aiSpr = getCachedDynamicBadge(aiKey, 48, 18, (c, bw, bh) => {
drawRoundedCapsule(c, 1, 1, bw - 2, bh - 2, (bh - 2) * 0.5);
c.fillStyle = 'rgba(11, 16, 30, 0.86)';
c.fill();
c.strokeStyle = 'rgba(251, 146, 60, 0.78)';
c.lineWidth = 0.95;
c.stroke();
drawVectorWarIcon(c, 'balanced', 12, bh * 0.5, 8.5, '#FBBF24');
c.font = `700 8.5px ${SF_FONT}`;
c.textAlign = 'left';
c.textBaseline = 'middle';
c.fillStyle = '#FDE68A';
c.fillText(`${pctVal}%`, 20, bh * 0.5 + 0.3);
});
const aw = aiSpr.w * px, ah = aiSpr.h * px;
mapCtx.drawImage(aiSpr.cv, x2 - aw * 0.5, y2 - ah * 0.5 - 12 * px, aw, ah);
}
}
// Map animations (including dedicated vector Interdiction missile strikes on enemy supply lines)
if (gfxSettings.animations && state.mapAnimations.length > 0) {
const convIconSz = 13.5 * px;
for (let i = 0; i < state.mapAnimations.length; i++) {
const anim = state.mapAnimations[i];
const p1 = getEndpointXY(anim.from);
const p2 = getEndpointXY(anim.to);
if (!p1 || !p2) continue;
const [x1, y1] = p1;
let x2 = shortestWrappedTargetX(x1, p2[0]);
let y2 = p2[1];
if (anim.type === 'interdiction' && anim.warId) {
let targetPW = null;
for (let pi = 0; pi < preparedWars.length; pi++) {
if (preparedWars[pi].w.id === anim.warId) { targetPW = preparedWars[pi]; break; }
}
if (targetPW) {
// Strike midpoint of target's supply corridor
const targetCapX = shortestWrappedTargetX(x1, p2[0]);
const targetCapY = p2[1];
x2 = targetCapX * 0.52 + targetPW.livePt.x * 0.48;
y2 = targetCapY * 0.52 + targetPW.livePt.y * 0.48;
}
}
if (Math.max(x1, x2) < viewBounds.minX || Math.min(x1, x2) > viewBounds.maxX) continue;
const mx = (x1 + x2) * 0.5;
const my = (y1 + y2) * 0.5 - Math.min(44, Math.hypot(x2 - x1, y2 - y1) * 0.24);
const prog = 1 - anim.ttl / anim.maxTtl;
if (anim.type === 'interdiction') {
mapCtx.save();
mapCtx.strokeStyle = 'rgba(249, 115, 22, 0.88)';
mapCtx.lineWidth = 1.9 * px;
_DASH_2[0] = 5 * px; _DASH_2[1] = 4 * px;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = -(ts * 0.05) * px;
mapCtx.beginPath();
mapCtx.moveTo(x1, y1);
mapCtx.quadraticCurveTo(mx, my, x2, y2);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
for (let mIdx = 0; mIdx < 2; mIdx++) {
const mp = Math.max(0, Math.min(1, prog * 1.25 - mIdx * 0.18));
if (mp <= 0 || mp >= 1) continue;
const imp = 1 - mp;
const bx = imp * imp * x1 + 2 * imp * mp * mx + mp * mp * x2;
const by = imp * imp * y1 + 2 * imp * mp * my + mp * mp * y2;
const tx = 2 * imp * (mx - x1) + 2 * mp * (x2 - mx);
const ty = 2 * imp * (my - y1) + 2 * mp * (y2 - my);
drawVectorWarIcon(mapCtx, 'missile', bx, by, 13 * px, '#FB923C', Math.atan2(ty, tx));
}
if (prog > 0.62) {
const boomP = (prog - 0.62) / 0.38;
const boomAlpha = Math.max(0, 1 - boomP);
const haloSz = (18 + boomP * 32) * px;
drawFxSprite(mapCtx, 'impactHalo', x2, y2, haloSz, haloSz, boomAlpha * 0.9);
drawFxSprite(mapCtx, 'artillerySpark', x2, y2, (14 + boomP * 18) * px, (14 + boomP * 18) * px, boomAlpha * 0.85, boomP * 0.9);
mapCtx.globalAlpha = boomAlpha;
mapCtx.strokeStyle = '#FF453A';
mapCtx.lineWidth = 1.9 * px;
mapCtx.beginPath();
mapCtx.arc(x2, y2, (4 + boomP * 18) * px, 0, Math.PI * 2);
mapCtx.stroke();
drawVectorWarIcon(mapCtx, 'strikes', x2, y2, 12 * px, '#FCA5A5');
}
mapCtx.restore();
continue;
}
if (anim.type === 'icbm' || anim.type === 'icbm_mad' || anim.type === 'icbm_intercept' || anim.type === 'nuke') {
if (typeof drawDefconIcbmAnim === 'function') {
drawDefconIcbmAnim(mapCtx, anim, x1, y1, x2, y2, prog, px, ts);
continue;
}
}
mapCtx.strokeStyle = anim.type === 'trade'
? 'rgba(251, 191, 36, 0.7)'
: anim.type === 'nuke'
? 'rgba(245, 158, 11, 0.92)'
: anim.type === 'arms'
? 'rgba(249, 115, 22, 0.78)'
: 'rgba(56, 189, 248, 0.75)';
mapCtx.lineWidth = (anim.type === 'nuke' ? 2.6 : 1.6) * px;
_DASH_2[0] = 5 * px; _DASH_2[1] = 5 * px;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = -(ts * 0.03) * px;
mapCtx.beginPath();
mapCtx.moveTo(x1, y1);
mapCtx.quadraticCurveTo(mx, my, x2, y2);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
const icons = anim.icons && anim.icons.length
? anim.icons
: anim.type === 'trade'
? ['💶', '📦']
: anim.type === 'alliance'
? ['🕊️', '📜']
: anim.type === 'nuke'
? ['☢️', '🔥']
: ['🕵️', '📜'];
for (let idx = 0; idx < icons.length; idx++) {
const p = Math.max(0, Math.min(1, prog - idx * 0.11));
const ip = 1 - p;
const bx = ip * ip * x1 + 2 * ip * p * mx + p * p * x2;
const by = ip * ip * y1 + 2 * ip * p * my + p * p * y2;
drawEmojiSprite(mapCtx, icons[idx], bx, by, convIconSz);
}
}
}
if (typeof renderDefconRadarAndFrontAlerts === 'function') {
renderDefconRadarAndFrontAlerts(mapCtx, preparedWars, viewBounds, px, ts);
}
// LAYER 5 (Topmost): Resolve screen-space collisions between front capsules, encirclement pills & viewport edges
const visMinX = -tileOffX * invScale + 10 * px;
const visMaxX = (cw - tileOffX) * invScale - 10 * px;
const visMinY = -offsetY * invScale + 54 * px;
const visMaxY = (ch - offsetY) * invScale - 16 * px;
const mmRightBlockX = (!_minimapCollapsed && cw > 760) ? ((cw - tileOffX - 248) * invScale) : visMaxX;
const mmTopBlockY = (!_minimapCollapsed && cw > 760) ? ((168 - offsetY) * invScale) : visMinY;
for (let bi = 0; bi < badgesToDraw.length; bi++) {
const b = badgesToDraw[bi];
// Dodge placed POCHE / ENCERCLÉ callout pills cleanly
if (_frameEncirclementPillRects.length > 0) {
const pGap = 6 * px;
for (let pi = 0; pi < _frameEncirclementPillRects.length; pi++) {
const pr = _frameEncirclementPillRects[pi];
const ox = (b.hw + pr.hw + pGap) - Math.abs(b.cx - pr.cx);
const oy = (b.hh + pr.hh + pGap) - Math.abs(b.cy - pr.cy);
if (ox > 0 && oy > 0) {
b.cy += (b.cy <= pr.cy ? -(oy + 2 * px) : (oy + 2 * px));
}
}
}
// Clamp inside visible screen bounds when the war anchor itself is visible on screen (so capsule never clips off the right/left/top/bottom edges!)
const anchorOnScreen = b.anchorX >= (visMinX - 36 * px) && b.anchorX <= (visMaxX + 36 * px) && b.anchorY >= (visMinY - 36 * px) && b.anchorY <= (visMaxY + 36 * px);
if (anchorOnScreen) {
if (visMaxX - visMinX > b.w + 8 * px) {
b.cx = Math.max(visMinX + b.hw, Math.min(visMaxX - b.hw, b.cx));
}
if (visMaxY - visMinY > b.h + 8 * px) {
b.cy = Math.max(visMinY + b.hh, Math.min(visMaxY - b.hh, b.cy));
}
// Clear top-right radar minimap panel if colliding
if (!_minimapCollapsed && cw > 760 && (b.cx + b.hw) > mmRightBlockX && (b.cy - b.hh) < mmTopBlockY) {
const shiftLeftX = mmRightBlockX - b.hw - 8 * px;
const shiftDownY = mmTopBlockY + b.hh + 8 * px;
if (Math.abs(b.cx - shiftLeftX) <= Math.abs(b.cy - shiftDownY) && shiftLeftX >= visMinX + b.hw) {
b.cx = shiftLeftX;
} else if (shiftDownY <= visMaxY - b.hh) {
b.cy = shiftDownY;
}
}
}
}
if (badgesToDraw.length > 1) {
const padGap = 6 * px;
for (let pass = 0; pass < 2; pass++) {
for (let aIdx = 0; aIdx < badgesToDraw.length; aIdx++) {
for (let bIdx = aIdx + 1; bIdx < badgesToDraw.length; bIdx++) {
const ba = badgesToDraw[aIdx];
const bb = badgesToDraw[bIdx];
const overlapX = (ba.hw + bb.hw + padGap) - Math.abs(ba.cx - bb.cx);
const overlapY = (ba.hh + bb.hh + padGap) - Math.abs(ba.cy - bb.cy);
if (overlapX > 0 && overlapY > 0) {
const pushY = (overlapY * 0.52) * (ba.cy <= bb.cy ? -1 : 1);
ba.cy += pushY;
bb.cy -= pushY;
}
}
}
}
}
_frameEncirclementPillRects.length = 0;
const recBadgeHit = !isZooming && (tileK === primaryHitTile);
for (let bi = 0; bi < badgesToDraw.length; bi++) {
const badge = badgesToDraw[bi];
// Subtle leader stem connecting displaced badge to exact front line point
const distStem = Math.hypot(badge.cx - badge.anchorX, badge.cy - badge.anchorY);
if (distStem > badge.hh + 3 * px) {
mapCtx.save();
mapCtx.strokeStyle = badge.isPlayerAtt ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 113, 133, 0.55)';
mapCtx.lineWidth = 1.0 * px;
mapCtx.beginPath();
mapCtx.moveTo(badge.anchorX, badge.anchorY);
mapCtx.lineTo(badge.cx, badge.cy + badge.hh * (badge.cy < badge.anchorY ? 1 : -1));
mapCtx.stroke();
mapCtx.fillStyle = badge.isPlayerAtt ? '#38BDF8' : '#FB7185';
mapCtx.beginPath();
mapCtx.arc(badge.anchorX, badge.anchorY, 2.3 * px, 0, Math.PI * 2);
mapCtx.fill();
mapCtx.restore();
}
const isHov = state.hoverWarId === badge.warId;
const isSel = state.selectedWarId === badge.warId;
drawUnifiedWarCapsule(mapCtx, badge, px, isHov, isSel);
if (recBadgeHit) {
_liveWarBadges.push({
warId: badge.warId,
cx: wrapLogicalX(badge.cx),
cy: badge.cy,
hw: badge.hw,
hh: badge.hh
});
}
}
if (gfxSettings.animations && state.shockwaves.length > 0) {
for (let i = 0; i < state.shockwaves.length; i++) {
const s = state.shockwaves[i];
const p = 1 - s.ttl / s.maxTtl;
const r = 8 + (s.maxR - 8) * p;
if (s.x + r < viewBounds.minX || s.x - r > viewBounds.maxX || s.y + r < viewBounds.minY || s.y - r > viewBounds.maxY) continue;
mapCtx.globalAlpha = Math.max(0, (1 - p) * 0.85);
mapCtx.strokeStyle = s.color;
mapCtx.lineWidth = 2.4 * (1 - p * 0.5) * zScale;
mapCtx.beginPath();
mapCtx.arc(s.x, s.y, r, 0, Math.PI * 2);
mapCtx.stroke();
}
mapCtx.globalAlpha = 1;
}
if (state.started && state.mapMode === 'logistics') {
const pDef = COUNTRIES_MAP[state.playerId];
if (pDef) {
const [px, py] = pDef.capXY;
mapCtx.save();
if (Array.isArray(pDef.seaLinks)) {
mapCtx.strokeStyle = 'rgba(100, 210, 255, 0.48)';
mapCtx.lineWidth = 1.45 * zScale;
_DASH_2[0] = 5 * zScale; _DASH_2[1] = 4 * zScale;
mapCtx.setLineDash(_DASH_2);
mapCtx.lineDashOffset = -(ts * 0.02);
for (let li = 0; li < pDef.seaLinks.length; li++) {
const tDef = COUNTRIES_MAP[pDef.seaLinks[li]];
if (!tDef) continue;
const tx = shortestWrappedTargetX(px, tDef.capXY[0]);
const ty = tDef.capXY[1];
const mx = (px + tx) * 0.5;
const my = (py + ty) * 0.5 - Math.min(48, Math.hypot(tx - px, ty - py) * 0.16);
mapCtx.beginPath();
mapCtx.moveTo(px, py);
mapCtx.quadraticCurveTo(mx, my, tx, ty);
mapCtx.stroke();
}
}
if (Array.isArray(pDef.landNeighbors)) {
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.strokeStyle = 'rgba(48, 209, 88, 0.85)';
mapCtx.lineWidth = 2.1 * zScale;
for (let li = 0; li < pDef.landNeighbors.length; li++) {
const tDef = COUNTRIES_MAP[pDef.landNeighbors[li]];
if (!tDef) continue;
const tx = shortestWrappedTargetX(px, tDef.capXY[0]);
const ty = tDef.capXY[1];
mapCtx.beginPath();
mapCtx.moveTo(px, py);
mapCtx.lineTo(tx, ty);
mapCtx.stroke();
}
}
mapCtx.restore();
}
}

if (state.started && (state.mapMode === 'logistics' || state.showInfraLayer)) {
const allInfra = getAllInfraCorridors();
for (let ii = 0; ii < allInfra.length; ii++) {
const c = allInfra[ii];
const pts = c.pts;
if (!pts || pts.length < 2) continue;
if (c.minY !== undefined && (c.maxY < viewBounds.minY - 24 || c.minY > viewBounds.maxY + 24)) continue;
const st = getInfraCorridorStatus(c.id);
const isSab = st.sabotagedTurns > 0;
const isSec = st.securedTurns > 0;
const isTap = st.tappedTurns > 0 && st.tappedBy === state.playerId;
const isUpg = Boolean(st.upgraded);
const isFocus = state.hoverInfraId === c.id || state.inspectedInfra === c.id;
const isPlayerLinked = c.nations.includes(state.playerId);
const strokeCol = isSab ? '#FF453A' : isTap ? '#C084FC' : isSec ? '#30D158' : c.color;
let offCount = 1;
_infraWrapOffsets[0] = 0;
if (c.wrapRight) _infraWrapOffsets[offCount++] = -LOGICAL_W;
if (c.wrapLeft) _infraWrapOffsets[offCount++] = LOGICAL_W;
for (let oi = 0; oi < offCount; oi++) {
const ox = _infraWrapOffsets[oi];
if (c.minX !== undefined && (c.maxX + ox < viewBounds.minX - 24 || c.minX + ox > viewBounds.maxX + 24)) continue;
mapCtx.save();
// Clip strictly to [0..LOGICAL_W] per tile so trans-Pacific corridors never double-draw across tile seams
if (c.wrapLeft || c.wrapRight) {
mapCtx.beginPath();
mapCtx.rect(0, 0, LOGICAL_W, LOGICAL_H);
mapCtx.clip();
}
mapCtx.lineCap = 'butt';
mapCtx.lineJoin = 'miter';
if (c._smoothPath) {
if (ox !== 0) mapCtx.translate(ox, 0);
if (fastZoomLod) {
mapCtx.strokeStyle = strokeCol;
mapCtx.globalAlpha = isPlayerLinked ? 0.85 : 0.62;
mapCtx.lineWidth = (isUpg ? 2.1 : 1.55) * zScale;
mapCtx.stroke(c._smoothPath);
} else {
mapCtx.strokeStyle = strokeCol;
mapCtx.globalAlpha = isFocus ? 0.42 : isUpg ? 0.30 : isPlayerLinked ? 0.24 : 0.14;
mapCtx.lineWidth = (isFocus ? 7.2 : isUpg ? 5.2 : 3.8) * zScale;
mapCtx.stroke(c._smoothPath);
mapCtx.globalAlpha = isFocus ? 1.0 : isPlayerLinked ? 0.92 : 0.72;
mapCtx.lineWidth = (isFocus ? 2.7 : isUpg ? 2.2 : c.custom ? 2.0 : 1.55) * zScale;
if (c.kind === 'cable' || c.kind === 'quantum') {
_DASH_2[0] = (isUpg ? 6.5 : 4.8) * zScale;
_DASH_2[1] = (isUpg ? 2.6 : 3.2) * zScale;
} else if (c.kind === 'grid') {
_DASH_2[0] = 6.0 * zScale;
_DASH_2[1] = 2.4 * zScale;
} else {
_DASH_2[0] = 8.5 * zScale;
_DASH_2[1] = 3.2 * zScale;
}
mapCtx.setLineDash(_DASH_2);
if (gfxSettings.animations && !isSab && !isInteracting && _adaptiveLodLevel === 0) {
const speed = c.kind === 'quantum' ? 0.048 : c.kind === 'cable' ? 0.036 : c.kind === 'grid' ? 0.028 : 0.016;
mapCtx.lineDashOffset = -(ts * speed * (isUpg ? 1.35 : 1.0));
}
mapCtx.stroke(c._smoothPath);
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
}
if (ox !== 0) mapCtx.translate(-ox, 0);
} else {
traceSmoothInfraCorridor(mapCtx, pts, ox);
if (fastZoomLod) {
mapCtx.strokeStyle = strokeCol;
mapCtx.globalAlpha = isPlayerLinked ? 0.85 : 0.62;
mapCtx.lineWidth = (isUpg ? 2.1 : 1.55) * zScale;
mapCtx.stroke();
} else {
mapCtx.strokeStyle = strokeCol;
mapCtx.globalAlpha = isFocus ? 0.42 : isUpg ? 0.30 : isPlayerLinked ? 0.24 : 0.14;
mapCtx.lineWidth = (isFocus ? 7.2 : isUpg ? 5.2 : 3.8) * zScale;
mapCtx.stroke();
mapCtx.globalAlpha = isFocus ? 1.0 : isPlayerLinked ? 0.92 : 0.72;
mapCtx.lineWidth = (isFocus ? 2.7 : isUpg ? 2.2 : c.custom ? 2.0 : 1.55) * zScale;
_DASH_2[0] = (c.kind === 'cable' || c.kind === 'quantum' ? (isUpg ? 6.5 : 4.8) : c.kind === 'grid' ? 6.0 : 8.5) * zScale;
_DASH_2[1] = (c.kind === 'cable' || c.kind === 'quantum' ? (isUpg ? 2.6 : 3.2) : c.kind === 'grid' ? 2.4 : 3.2) * zScale;
mapCtx.setLineDash(_DASH_2);
if (gfxSettings.animations && !isSab && !isInteracting && _adaptiveLodLevel === 0) {
const speed = c.kind === 'quantum' ? 0.048 : c.kind === 'cable' ? 0.036 : c.kind === 'grid' ? 0.028 : 0.016;
mapCtx.lineDashOffset = -(ts * speed * (isUpg ? 1.35 : 1.0));
}
traceSmoothInfraCorridor(mapCtx, pts, ox);
mapCtx.stroke();
mapCtx.setLineDash(_DASH_EMPTY);
mapCtx.lineDashOffset = 0;
}
}
if (!fastZoomLod && gfxSettings.animations && !isSab && c.totalLen > 12) {
const pulseCount = isUpg || c.kind === 'quantum' ? 3 : isFocus || c.custom ? 2 : 1;
const speed = c.kind === 'quantum' ? 0.00024 : c.kind === 'cable' ? 0.00018 : c.kind === 'grid' ? 0.00015 : 0.00010;
for (let p = 0; p < pulseCount; p++) {
const frac = (ts * speed + ii * 0.17 + p / pulseCount) % 1;
sampleInfraPolylineAt(c, frac, ox, _infraSampleOut);
const pxI = _infraSampleOut[0], pyI = _infraSampleOut[1];
if (pxI >= viewBounds.minX - 20 && pxI <= viewBounds.maxX + 20 && pyI >= viewBounds.minY - 20 && pyI <= viewBounds.maxY + 20) {
mapCtx.beginPath();
mapCtx.arc(pxI, pyI, (isFocus ? 3.2 : isUpg ? 2.7 : 2.1) * zScale, 0, Math.PI * 2);
mapCtx.fillStyle = isUpg ? '#FEF08A' : '#FFFFFF';
mapCtx.globalAlpha = 0.92;
mapCtx.fill();
}
}
}
if (!fastZoomLod && (isFocus || c.custom || state.mapZoom >= 1.45)) {
mapCtx.globalAlpha = isFocus ? 0.95 : 0.72;
for (let j = 0; j < pts.length; j++) {
const isEnd = j === 0 || j === pts.length - 1;
if (!isEnd && !isFocus) continue;
const lxP = pts[j][0] + ox, lyP = pts[j][1];
if (lxP < viewBounds.minX - 15 || lxP > viewBounds.maxX + 15 || lyP < viewBounds.minY - 15 || lyP > viewBounds.maxY + 15) continue;
mapCtx.beginPath();
mapCtx.arc(lxP, lyP, (isEnd ? 3.1 : 2.0) * zScale, 0, Math.PI * 2);
mapCtx.fillStyle = '#0B1426';
mapCtx.fill();
mapCtx.strokeStyle = isUpg ? '#FACC15' : strokeCol;
mapCtx.lineWidth = 1.3 * zScale;
mapCtx.stroke();
}
}
mapCtx.restore();
}
if (!fastZoomLod && c.midXY) {
const [mx, my] = c.midXY;
if (mx >= viewBounds.minX && mx <= viewBounds.maxX && my >= viewBounds.minY && my <= viewBounds.maxY) {
const nr = (isFocus ? 9.6 : c.custom || isUpg ? 8.2 : 7.2) * zScale;
if (isSab || isTap || isUpg || isFocus) {
const pulse = gfxSettings.animations ? (0.5 + 0.5 * Math.sin(ts * 0.0055 + ii)) : 0.5;
mapCtx.beginPath();
mapCtx.arc(mx, my, nr + (2.0 + pulse * 3.2) * zScale, 0, Math.PI * 2);
mapCtx.strokeStyle = isSab ? `rgba(255,69,58,${0.45 + pulse * 0.4})` : isTap ? `rgba(192,132,252,${0.45 + pulse * 0.35})` : isUpg ? `rgba(250,204,21,${0.42 + pulse * 0.35})` : `rgba(100,210,255,${0.4 + pulse * 0.35})`;
mapCtx.lineWidth = 1.4 * zScale;
mapCtx.stroke();
}
mapCtx.beginPath();
mapCtx.arc(mx, my, nr, 0, Math.PI * 2);
mapCtx.fillStyle = isSab ? 'rgba(84,18,24,0.94)' : isTap ? 'rgba(44,18,74,0.94)' : 'rgba(11,20,38,0.92)';
mapCtx.fill();
mapCtx.strokeStyle = isUpg && !isSab ? '#FACC15' : strokeCol;
mapCtx.lineWidth = (isFocus ? 2.1 : 1.35) * zScale;
mapCtx.stroke();
drawEmojiSprite(mapCtx, isSab ? '💥' : isTap ? '🕵️' : c.icon, mx, my, 9.8 * zScale);
if (isFocus || c.custom || state.mapZoom >= 1.95) {
const badgeTxt = `${c.short}${isUpg ? ' ★' : ''}${isSab ? ' · SABOTÉ' : ''}`;
const bStroke = isUpg && !isSab ? 'rgba(250,204,21,0.58)' : 'rgba(255,255,255,0.22)';
const bFill = isSab ? '#FCA5A5' : '#F8FAFC';
const infKey = `inf|${badgeTxt}|${bStroke}|${bFill}`;
let spr = _dynBadgeCache.get(infKey);
if (!spr) {
mapCtx.font = `700 7.6px ${SF_FONT}`;
const tw = measureTextCached(mapCtx, badgeTxt);
spr = getCachedDynamicBadge(infKey, Math.ceil(tw + 11), 13.5, (ct, bw, bh) => {
drawRoundedCapsule(ct, 0.75, 0.75, bw - 1.5, bh - 1.5, (bh - 1.5) * 0.5);
ct.fillStyle = 'rgba(10, 16, 30, 0.90)';
ct.fill();
ct.strokeStyle = bStroke;
ct.lineWidth = 0.85;
ct.stroke();
ct.font = `700 7.6px ${SF_FONT}`;
ct.fillStyle = bFill;
ct.textAlign = 'center';
ct.textBaseline = 'middle';
ct.fillText(badgeTxt, bw * 0.5, bh * 0.52);
});
}
const pw = spr.w * zScale;
const ph = spr.h * zScale;
const py = my + nr + 2.5 * zScale;
mapCtx.drawImage(spr.cv, mx - pw * 0.5, py, pw, ph);
}
}
}
}
}

if (state.started) {
const isLogisticsMode = state.mapMode === 'logistics';
const straitIconSz = (isLogisticsMode ? 10.5 : 9.2) * zScale;
for (let si = 0; si < STRAITS_DEF.length; si++) {
const s = STRAITS_DEF[si];
const [sx, sy] = s.xy;
if (sx < viewBounds.minX || sx > viewBounds.maxX || sy < viewBounds.minY || sy > viewBounds.maxY) continue;
const st = cachedFrameStraitStatus[s.id] || getStraitStatus(s.id);
const isFocus = state.hoverStraitId === s.id || state.inspectedStrait === s.id;
const nodeR = (isFocus ? 9.5 : isLogisticsMode ? 9.2 : 7.5) * zScale;
const ringColor = st.blockade ? '#FF453A' : st.controlled ? '#30D158' : '#64D2FF';
if (fastZoomLod) {
mapCtx.beginPath();
mapCtx.arc(sx, sy, nodeR * 0.82, 0, Math.PI * 2);
mapCtx.fillStyle = st.blockade ? 'rgba(72, 16, 22, 0.92)' : st.controlled ? 'rgba(14, 48, 34, 0.90)' : 'rgba(14, 24, 44, 0.86)';
mapCtx.fill();
mapCtx.strokeStyle = ringColor;
mapCtx.lineWidth = 1.2 * zScale;
mapCtx.stroke();
continue;
}
const pulse = gfxSettings.animations ? (0.5 + 0.5 * Math.sin(ts * 0.0045 + sx * 0.02)) : 0.4;
mapCtx.beginPath();
mapCtx.arc(sx, sy, nodeR + (2.5 + pulse * (isLogisticsMode ? 4.5 : 3)) * zScale, 0, Math.PI * 2);
mapCtx.strokeStyle = st.blockade
? `rgba(255, 69, 58, ${0.42 + pulse * 0.48})`
: st.controlled
? `rgba(48, 209, 88, ${0.35 + pulse * 0.4})`
: `rgba(100, 210, 255, ${0.26 + pulse * 0.34})`;
mapCtx.lineWidth = (isLogisticsMode ? 1.8 : 1.3) * zScale;
mapCtx.stroke();
mapCtx.beginPath();
mapCtx.arc(sx, sy, nodeR, 0, Math.PI * 2);
mapCtx.fillStyle = st.blockade ? 'rgba(72, 16, 22, 0.94)' : st.controlled ? 'rgba(14, 48, 34, 0.92)' : 'rgba(14, 24, 44, 0.90)';
mapCtx.fill();
mapCtx.strokeStyle = ringColor;
mapCtx.lineWidth = (isFocus || isLogisticsMode ? 1.9 : 1.2) * zScale;
mapCtx.stroke();
drawEmojiSprite(mapCtx, st.blockade ? '🚫' : '⚓', sx, sy, straitIconSz);
if (isFocus || isLogisticsMode || state.mapZoom >= 1.95) {
const blkTag = st.blockade ? ' · BLOCUS' : st.controlled ? ' · OK' : '';
const lbl = `${s.short}${blkTag}`;
const txtCol = st.blockade ? '#ff8a84' : '#F5F7FA';
const strKey = `str|${lbl}|${ringColor}|${txtCol}`;
let spr = _dynBadgeCache.get(strKey);
if (!spr) {
mapCtx.font = `700 8px ${SF_FONT}`;
const tw = measureTextCached(mapCtx, lbl);
spr = getCachedDynamicBadge(strKey, Math.ceil(tw + 12), 14.5, (ct, bw, bh) => {
drawRoundedCapsule(ct, 0.8, 0.8, bw - 1.6, bh - 1.6, (bh - 1.6) * 0.5);
ct.fillStyle = 'rgba(11, 16, 30, 0.90)';
ct.fill();
ct.strokeStyle = ringColor;
ct.lineWidth = 0.95;
ct.stroke();
ct.font = `700 8px ${SF_FONT}`;
ct.textAlign = 'center';
ct.textBaseline = 'middle';
ct.fillStyle = txtCol;
ct.fillText(lbl, bw * 0.5, bh * 0.52);
});
}
const pw = spr.w * zScale;
const ph = spr.h * zScale;
const py = sy + nodeR + 3 * zScale;
mapCtx.drawImage(spr.cv, sx - pw * 0.5, py, pw, ph);
}
}
}
if (cachedFrameCrisisActorsList !== null && cachedFrameCrisisActorsList.length > 0) {
const pulseR = (10 + Math.sin(ts * 0.006) * 3.5) * zScale;
mapCtx.strokeStyle = 'rgba(255, 159, 10, 0.85)';
mapCtx.lineWidth = 1.6 * zScale;
for (let ci = 0; ci < cachedFrameCrisisActorsList.length; ci++) {
const def = COUNTRIES_MAP[cachedFrameCrisisActorsList[ci]];
if (!def) continue;
const [cx, cy] = def.capXY;
if (cx < viewBounds.minX || cx > viewBounds.maxX || cy < viewBounds.minY || cy > viewBounds.maxY) continue;
mapCtx.beginPath();
mapCtx.arc(cx, cy, pulseR, 0, Math.PI * 2);
mapCtx.stroke();
}
}
if (state.revolution.active) {
const pDef = COUNTRIES_MAP[state.playerId];
if (pDef) {
const [px, py] = pDef.capXY;
if (px >= viewBounds.minX && px <= viewBounds.maxX && py >= viewBounds.minY && py <= viewBounds.maxY) {
const ang = ts * 0.003;
const revSz = 13.5 * zScale;
drawEmojiSprite(mapCtx, '🔥', px + Math.cos(ang) * 16 * zScale, py + Math.sin(ang) * 12 * zScale, revSz);
drawEmojiSprite(mapCtx, '✊', px + Math.cos(ang + 2.1) * 18 * zScale, py + Math.sin(ang + 2.1) * 12 * zScale, revSz);
drawEmojiSprite(mapCtx, '📢', px + Math.cos(ang + 4.2) * 18 * zScale, py + Math.sin(ang + 4.2) * 12 * zScale, revSz);
}
}
}
if (state.started && state.playerId && gfxSettings.capitalGlow && gfxSettings.animations && !gfxSettings.reducedMotion) {
const pDef = COUNTRIES_MAP[state.playerId];
if (pDef && pDef.capXY) {
const [pcx, pcy] = pDef.capXY;
if (pcx >= viewBounds.minX && pcx <= viewBounds.maxX && pcy >= viewBounds.minY && pcy <= viewBounds.maxY) {
const wave = (ts * 0.00075) % 1;
const rad = (4.5 + wave * 16.5) * zScale;
const alpha = (1 - wave) * 0.52;
const isRoy = state.regime === 'monarchie' || Boolean(state.formedNation);
mapCtx.beginPath();
mapCtx.arc(pcx, pcy, rad, 0, Math.PI * 2);
mapCtx.strokeStyle = isRoy ? `rgba(253, 224, 71, ${alpha})` : `rgba(100, 210, 255, ${alpha})`;
mapCtx.lineWidth = 1.25 * zScale;
mapCtx.stroke();
}
}
}
mapCtx.restore();
}
mapCtx.restore();
if (gfxSettings.atmosphereFx && !isInteracting && (!gfxSettings.adaptiveFluidity || _adaptiveLodLevel < 1)) {
ensureAtmosphereSprites();
mapCtx.save();
mapCtx.setTransform(physScaleX, 0, 0, physScaleY, 0, 0);
const sweepR = Math.max(cw, ch) * 0.62;
const sweepX = cw * (0.38 + Math.sin(ts * 0.00014) * 0.14);
const sweepY = ch * (0.22 + Math.cos(ts * 0.00011) * 0.06);
const sheenSpr = state.defcon <= 2 ? _atmSheenAlertSprite : _atmSheenBlueSprite;
if (sheenSpr) mapCtx.drawImage(sheenSpr, sweepX - sweepR, sweepY - sweepR, sweepR * 2, sweepR * 2);
if (_vignetteSprite) mapCtx.drawImage(_vignetteSprite, 0, 0, cw, ch);
mapCtx.restore();
}
if (typeof renderNuclearWinterAtmosphere === 'function') {
renderNuclearWinterAtmosphere(mapCtx, cw, ch, physScaleX);
}
if (typeof renderTacticalMinimap === 'function') {
renderTacticalMinimap(ts, cw, ch, preparedWars, isInteracting);
}
if (gfxSettings.fpsHud || gfxSettings.adaptiveFluidity) {
updateFpsTelemetry(ts, performance.now() - frameStartPerf, didBaseRebuildThisFrame);
}
scheduleNext();
}

// =========================================================================
// REAL-TIME CANVAS 2D TACTICAL ENCIRCLEMENT VISUALIZATION LAYER
// =========================================================================
function getEncirclementPalette(isPlayerWin) {
const cb = (typeof a11ySettings !== 'undefined' && a11ySettings.colorblind) ? a11ySettings.colorblind : 'standard';
if (cb === 'protanopia' || cb === 'deuteranopia') {
return isPlayerWin
? {
solid: '#FDE047',
bright: '#FEF9C3',
fillInner: 'rgba(253, 224, 71, 0.34)',
fillOuter: 'rgba(234, 179, 8, 0.08)',
hatch: 'rgba(254, 240, 138, 0.68)',
ring: 'rgba(253, 224, 71, 0.96)',
forming: 'rgba(253, 224, 71, 0.72)',
badgeBg: 'rgba(54, 42, 6, 0.94)',
badgeTxt: '#FEF08A'
}
: {
solid: '#E879F9',
bright: '#F5D0FE',
fillInner: 'rgba(232, 121, 249, 0.36)',
fillOuter: 'rgba(168, 85, 247, 0.09)',
hatch: 'rgba(245, 208, 254, 0.68)',
ring: 'rgba(232, 121, 249, 0.96)',
forming: 'rgba(232, 121, 249, 0.72)',
badgeBg: 'rgba(59, 14, 74, 0.94)',
badgeTxt: '#F5D0FE'
};
}
if (cb === 'tritanopia') {
return isPlayerWin
? {
solid: '#38BDF8',
bright: '#E0F2FE',
fillInner: 'rgba(56, 189, 248, 0.34)',
fillOuter: 'rgba(14, 165, 233, 0.08)',
hatch: 'rgba(186, 230, 253, 0.68)',
ring: 'rgba(56, 189, 248, 0.96)',
forming: 'rgba(56, 189, 248, 0.72)',
badgeBg: 'rgba(8, 36, 58, 0.94)',
badgeTxt: '#BAE6FD'
}
: {
solid: '#FB7185',
bright: '#FFE4E6',
fillInner: 'rgba(251, 113, 133, 0.36)',
fillOuter: 'rgba(225, 29, 72, 0.09)',
hatch: 'rgba(254, 205, 211, 0.68)',
ring: 'rgba(251, 113, 133, 0.96)',
forming: 'rgba(251, 113, 133, 0.72)',
badgeBg: 'rgba(76, 12, 24, 0.94)',
badgeTxt: '#FECDD3'
};
}
return isPlayerWin
? {
solid: '#FBBF24',
bright: '#FEF3C7',
fillInner: 'rgba(251, 191, 36, 0.34)',
fillOuter: 'rgba(245, 158, 11, 0.07)',
hatch: 'rgba(253, 224, 71, 0.66)',
ring: 'rgba(251, 191, 36, 0.96)',
forming: 'rgba(251, 191, 36, 0.74)',
badgeBg: 'rgba(56, 34, 6, 0.94)',
badgeTxt: '#FDE68A'
}
: {
solid: '#FF453A',
bright: '#FECACA',
fillInner: 'rgba(255, 69, 58, 0.38)',
fillOuter: 'rgba(220, 38, 38, 0.08)',
hatch: 'rgba(254, 165, 165, 0.70)',
ring: 'rgba(255, 69, 58, 0.96)',
forming: 'rgba(251, 113, 133, 0.76)',
badgeBg: 'rgba(74, 14, 18, 0.95)',
badgeTxt: '#FECACA'
};
}

var _frameEncirclementPillRects = [];

function isPointInsideCountryPolys(x, y, terrIds, shiftX = 0) {
if (!Array.isArray(terrIds) || terrIds.length === 0) return false;
const tx = x - shiftX;
for (let ti = 0; ti < terrIds.length; ti++) {
const cDef = COUNTRIES_MAP[terrIds[ti]];
if (!cDef || !Array.isArray(cDef.polys)) continue;
if (cDef._bounds && (tx < cDef._bounds.minX || tx > cDef._bounds.maxX || y < cDef._bounds.minY || y > cDef._bounds.maxY)) continue;
for (let pi = 0; pi < cDef.polys.length; pi++) {
const poly = cDef.polys[pi];
if (!poly || poly.length < 3) continue;
let inside = false;
for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
const xi = poly[i][0], yi = poly[i][1];
const xj = poly[j][0], yj = poly[j][1];
const intersect = ((yi > y) !== (yj > y)) && (tx < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
if (intersect) inside = !inside;
}
if (inside) return true;
}
}
return false;
}

function buildBelligerentUnionClipPath(pw) {
if (!HAS_PATH2D) return null;
const combined = new Path2D();
let added = false;
const addTerrs = (ids) => {
if (!Array.isArray(ids)) return;
for (let i = 0; i < ids.length; i++) {
const d = COUNTRIES_MAP[ids[i]];
if (d && d._path) { combined.addPath(d._path); added = true; }
}
};
addTerrs(pw.attTerrIds || (pw.att ? [pw.att.id] : []));
addTerrs(pw.defTerrIds || (pw.def ? [pw.def.id] : []));
return added ? combined : null;
}

function computeLiveEncirclementZones(pw) {
const w = pw.w;
const tac = w && w.tactical;
const sectors = pw.tacSectors;
const wingAnchors = pw.liveSectorPts;
const geo = pw.geo;
if (!tac || !sectors || sectors.length !== 3 || !wingAnchors || !geo) return [];

const cA = Number(sectors[0].control || 0);
const cB = Number(sectors[1].control || 0);
const cC = Number(sectors[2].control || 0);
const isPlayerAtt = Boolean(pw.isPlayerAtt);
const theaterDepth = Math.min(82, Math.max(14, (geo.maxP || 40) - (geo.minP || 0)));
const wingSpan = Math.min(64, Math.max(12, Math.hypot(wingAnchors[2].x - wingAnchors[0].x, wingAnchors[2].y - wingAnchors[0].y)));
const pocketDepth = Math.min(14.5, Math.max(5.2, theaterDepth * 0.14));
const rxBase = Math.min(13.5, Math.max(5.0, wingSpan * 0.20));
const ryBase = Math.min(10.8, Math.max(4.4, pocketDepth * 0.74));

// Non-contradictory forming ratio calculators mirroring 10-war-strategy-engine.js
const attPocketsBNow = Boolean(
(sectors[1].encircledBy === 'attacker') ||
(((cA >= cB + 16 && cC >= cB + 16 && cA >= 10 && cC >= 10) || (cA >= 60 && cC >= 60) || (cC >= 74 && cB < 86 && cC - cB >= 14)) && cB < 94)
);
const defPocketsBNow = !attPocketsBNow && Boolean(
(sectors[1].encircledBy === 'defender') ||
(((cB - cA >= 16 && cB - cC >= 16 && ((cA <= -8 && cC <= -8) || (cB - cA >= 22 && cB - cC >= 22))) || (cA <= -12 && cC <= -12 && cB >= 6) || (cA <= -58 && cC <= -58)) && cB > -94)
);

const attFormRatio = [
!defPocketsBNow && cB >= 10 && cA < 86 && cC >= cA + 4 ? Math.max((cB - cA) / 25, Math.min((cB - cA) / 18, (cC - cA) / 18)) : 0,
!defPocketsBNow && cB < 94 ? Math.max((cA >= 4 && cC >= 4) ? Math.min((cA - cB) / 16, (cC - cB) / 16) : 0, Math.min(cA / 60, cC / 60), cC >= 52 && cB < 86 && cC > cB ? Math.min((cC - 26) / 48, (cC - cB) / 14) : 0) : 0,
!defPocketsBNow && cB >= 10 && cC < 86 && cA >= cC + 4 ? Math.max((cB - cC) / 25, Math.min((cB - cC) / 18, (cA - cC) / 18)) : 0
];
const defFormRatio = [
!attPocketsBNow && cA > -86 && cB <= 8 && cC <= cA - 4 ? Math.max(cB <= -4 ? (cA - cB) / 25 : 0, cA >= 10 ? Math.min((cA - cB) / 18, (cA - cC) / 18) : 0) : 0,
!attPocketsBNow && cB > -94 ? Math.max((cA <= -2 && cC <= -2) ? Math.min((cB - cA) / 16, (cB - cC) / 16) : Math.min((cB - cA) / 22, (cB - cC) / 22), (cA <= -6 && cC <= -6 && cB >= 4) ? Math.min(-cA / 12, -cC / 12) : 0) : 0,
!attPocketsBNow && cC > -86 && cB <= 8 && cA <= cC - 4 ? Math.max(cB <= -4 ? (cC - cB) / 25 : 0, cC >= 10 ? Math.min((cC - cB) / 18, (cC - cA) / 18) : 0) : 0
];

const zones = [];
const allBelligerentIds = [
...(pw.attTerrIds || (pw.att ? [pw.att.id] : [])),
...(pw.defTerrIds || (pw.def ? [pw.def.id] : []))
];

for (let si = 0; si < 3; si++) {
const sec = sectors[si];
let stage = null;
let bySide = null; // 'attacker' | 'defender'
let closureRatio = 0;

if (sec.encircled || sec.playerEncircled) {
stage = 'sealed';
bySide = sec.encircledBy || ((sec.encircled === isPlayerAtt) ? 'attacker' : 'defender');
closureRatio = 1;
} else if (typeof sec.closurePct === 'number' && sec.closurePct >= 48 && sec.formingBy) {
stage = 'forming';
bySide = (sec.formingBy === 'player') ? (isPlayerAtt ? 'attacker' : 'defender') : (isPlayerAtt ? 'defender' : 'attacker');
closureRatio = Math.max(0.48, Math.min(0.99, sec.closurePct / 100));
} else {
const aR = Math.max(0, Math.min(0.99, attFormRatio[si] || 0));
const dR = Math.max(0, Math.min(0.99, defFormRatio[si] || 0));
if (aR >= 0.48 && aR >= dR) {
stage = 'forming';
bySide = 'attacker';
closureRatio = aR;
} else if (dR >= 0.48 && dR > aR) {
stage = 'forming';
bySide = 'defender';
closureRatio = dR;
}
}

// Guard against stale saved states carrying contradictory flank encirclements alongside a sealed center double-envelopment
if ((si === 0 || si === 2) && attPocketsBNow && bySide === 'defender') continue;
if ((si === 0 || si === 2) && defPocketsBNow && bySide === 'attacker') continue;

if (!stage || !bySide) continue;
const isPlayerWin = isPlayerAtt ? (bySide === 'attacker') : (bySide === 'defender');
const dirSign = bySide === 'defender' ? -1 : 1;
const targetPt = wingAnchors[si];
const pocketInAttSoil = Boolean(targetPt.inAttSoil);
let pocketX = targetPt.x + targetPt.nx * pocketDepth * dirSign;
let pocketY = targetPt.y + targetPt.ny * pocketDepth * dirSign;

// Verify pocket center stays inside the belligerents' combined territory (never floating out over neutral neighbors!)
const shiftCheck = pocketInAttSoil ? 0 : (geo.shiftDefX || 0);
if (!isPointInsideCountryPolys(pocketX, pocketY, allBelligerentIds, shiftCheck)) {
const steps = [0.62, 0.36, 0.14, 0, -0.25];
let placed = false;
for (let k = 0; k < steps.length; k++) {
const cxTry = targetPt.x + targetPt.nx * (pocketDepth * steps[k]) * dirSign;
const cyTry = targetPt.y + targetPt.ny * (pocketDepth * steps[k]) * dirSign;
if (isPointInsideCountryPolys(cxTry, cyTry, allBelligerentIds, shiftCheck)) {
pocketX = cxTry;
pocketY = cyTry;
placed = true;
break;
}
}
if (!placed) {
pocketX = targetPt.x;
pocketY = targetPt.y;
}
}

const ang = Math.atan2(targetPt.ny * dirSign, targetPt.nx * dirSign);
const pincerSources = si === 1 ? [0, 2] : [1];
const pocketTurns = sec.pocketTurns || 0;
const pocketIntegrity = typeof sec.pocketIntegrity === 'number' ? Math.max(0, Math.min(100, sec.pocketIntegrity)) : (pocketTurns >= 1 ? 45 : 82);
const pocketSupply = typeof sec.pocketSupply === 'number' ? Math.max(0, Math.min(100, sec.pocketSupply)) : (isPlayerWin ? (w.enemySupply ?? 65) : (w.supply ?? 65));
const trappedK = Math.max(0, Math.round(sec.pocketTrappedK || 0));
const resupplyMode = sec.pocketResupplyMode || 'none';
const lowSupplyCollapse = pocketSupply <= 25 || pocketIntegrity <= 35 || (isPlayerWin ? ((w.enemySupply ?? 80) < 28 || (tac.enemyOrg ?? 75) < 36) : ((w.supply ?? 80) < 26 || (tac.playerOrg ?? 75) < 34));
const liquidationPct = stage === 'sealed'
? Math.max(0.18, Math.min(1, Math.max(1 - pocketIntegrity / 100, lowSupplyCollapse ? 0.88 : (pocketTurns >= 1 ? 0.72 : 0.35))))
: closureRatio;
const shrinkFactor = stage === 'sealed' ? (0.68 + 0.32 * (pocketIntegrity / 100)) : (0.72 + closureRatio * 0.25);

zones.push({
warId: w.id,
secIdx: si,
secCode: sec.code || (si === 0 ? 'A' : si === 1 ? 'B' : 'C'),
secName: sec.name || (si === 0 ? 'Aile Nord' : si === 1 ? 'Centre' : 'Aile Sud'),
stage,
bySide,
isPlayerWin,
closureRatio,
liquidationPct,
pocketTurns,
pocketIntegrity,
pocketSupply,
trappedK,
resupplyMode,
lowSupplyCollapse,
dirSign,
pocketInAttSoil,
pocketX,
pocketY,
rx: rxBase * shrinkFactor,
ry: ryBase * shrinkFactor,
ang,
pocketDepth,
targetPt,
pincerSources
});
}
return zones;
}

var _infraSampleOut = [0, 0];
function traceSmoothInfraCorridor(ctx, pts, ox) {
ctx.beginPath();
ctx.moveTo(pts[0][0] + ox, pts[0][1]);
if (pts.length === 2) {
ctx.lineTo(pts[1][0] + ox, pts[1][1]);
} else {
for (let j = 1; j < pts.length - 1; j++) {
const xc = (pts[j][0] + pts[j + 1][0]) * 0.5 + ox;
const yc = (pts[j][1] + pts[j + 1][1]) * 0.5;
ctx.quadraticCurveTo(pts[j][0] + ox, pts[j][1], xc, yc);
}
const last = pts[pts.length - 1];
ctx.lineTo(last[0] + ox, last[1]);
}
}
function sampleInfraPolylineAt(c, frac, ox, out) {
const pts = c.pts;
const segLens = c.segLens;
let target = ((frac % 1) + 1) % 1 * c.totalLen;
for (let j = 1; j < pts.length; j++) {
const seg = segLens ? segLens[j - 1] : Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
if (target <= seg || j === pts.length - 1) {
const t = seg > 0.001 ? target / seg : 0;
out[0] = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t + ox;
out[1] = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t;
return out;
}
target -= seg;
}
out[0] = pts[0][0] + ox;
out[1] = pts[0][1];
return out;
}
var _preparedWarsCacheKey = '';
var _preparedWarsCacheList = [];
var _preparedWarsVersion = 0;
var _cachedHasPlayerWar = false;
function getPreparedWarsCached() {
const wars = state.wars;
const totalWarsNow = wars ? wars.length : 0;
if (totalWarsNow === 0) {
if (_preparedWarsCacheList.length > 0) {
_preparedWarsCacheList = [];
_activeWarAnchors.length = 0;
_cachedHasPlayerWar = false;
_preparedWarsCacheKey = '';
_preparedWarsVersion++;
}
return _preparedWarsCacheList;
}
let sig = `${mapStateVersion || 0}|${state.playerId || ''}|${totalWarsNow}`;
for (let wi = 0; wi < totalWarsNow; wi++) {
const w = wars[wi];
sig += `;${w.id}|${Math.round((w.progress || 0) * 2)}|${w.posture || ''}|${Math.round(w.supply || 0)}|${Math.round(w.enemySupply || 0)}|${w.supplyBlocked ? 1 : 0}`;
if (!w.isAIvsAI && w.tactical && Array.isArray(w.tactical.sectors) && w.tactical.sectors.length === 3) {
const s = w.tactical.sectors;
sig += `:${Math.round(s[0].control || 0)},${s[0].encircled ? 1 : 0},${s[0].playerEncircled ? 1 : 0},${s[0].breached ? 1 : 0},${Math.round(s[0].pocketIntegrity ?? 100)},${Math.round(s[0].pocketSupply ?? 100)},${Math.round(s[0].closurePct || 0)},${s[0].playerOrder || ''}|${Math.round(s[1].control || 0)},${s[1].encircled ? 1 : 0},${s[1].playerEncircled ? 1 : 0},${s[1].breached ? 1 : 0},${Math.round(s[1].pocketIntegrity ?? 100)},${Math.round(s[1].pocketSupply ?? 100)},${Math.round(s[1].closurePct || 0)},${s[1].playerOrder || ''}|${Math.round(s[2].control || 0)},${s[2].encircled ? 1 : 0},${s[2].playerEncircled ? 1 : 0},${s[2].breached ? 1 : 0},${Math.round(s[2].pocketIntegrity ?? 100)},${Math.round(s[2].pocketSupply ?? 100)},${Math.round(s[2].closurePct || 0)},${s[2].playerOrder || ''}`;
}
}
if (sig === _preparedWarsCacheKey) return _preparedWarsCacheList;
_preparedWarsCacheKey = sig;
_preparedWarsVersion++;
const preparedWars = [];
_activeWarAnchors.length = 0;
let hasPlWar = false;
for (let wi = 0; wi < totalWarsNow; wi++) {
const w = wars[wi];
const att = COUNTRIES_MAP[w.attacker];
const def = COUNTRIES_MAP[w.defender];
if (!att || !def || !att.capXY || !def.capXY) continue;
if (!w.isAIvsAI) hasPlWar = true;
const attTerrIds = getWarEmpireTerrIdsSafe(w.attacker);
const defTerrIds = getWarEmpireTerrIdsSafe(w.defender);
const geo = getWarFrontGeometry(att, def, attTerrIds, defTerrIds);
const tacSectors = (!w.isAIvsAI && w.tactical && Array.isArray(w.tactical.sectors) && w.tactical.sectors.length === 3)
? w.tactical.sectors
: null;
const seed = hashWarSeed(w.id || `${att.id}_${def.id}`);
const hasNegSector = tacSectors ? tacSectors.some(sc => (sc.control || 0) < 0) : ((w.progress || 0) < 0);
const hasPosSector = tacSectors ? tacSectors.some(sc => (sc.control || 0) > 0) : ((w.progress || 0) >= 0);
const defSectorsPos = tacSectors
? tacSectors.map(sc => ({ ...sc, control: Math.max(0, sc.control || 0) }))
: null;
const frontData = computeWarFrontlineData(geo, Math.max(0, w.progress || 0), defSectorsPos, seed, hasNegSector);
let geoRev = null;
let frontDataRev = null;
let revSectors = null;
if (hasNegSector) {
geoRev = getWarFrontGeometry(def, att, defTerrIds, attTerrIds);
revSectors = tacSectors
? tacSectors.map(sc => ({
...sc,
control: Math.max(0, -(sc.control || 0)),
breached: Boolean(sc.encircled),
lastDelta: -(sc.lastDelta || 0)
}))
: null;
frontDataRev = computeWarFrontlineData(geoRev, Math.max(0, -(w.progress || 0)), revSectors, seed + 0.37, true);
}
const makeLiveAnchor = (sIdx) => {
const secCtrl = tacSectors ? (tacSectors[sIdx].control || 0) : (w.progress || 0);
if (secCtrl < 0 && frontDataRev) {
const ptR = sIdx === 0 ? frontDataRev.ptA : sIdx === 1 ? frontDataRev.ptB : frontDataRev.ptC;
return { x: ptR.lx, y: ptR.ly, nx: -ptR.nx, ny: -ptR.ny, inAttSoil: true, t: secCtrl / 100 };
}
const ptD = sIdx === 0 ? frontData.ptA : sIdx === 1 ? frontData.ptB : frontData.ptC;
return { x: ptD.x, y: ptD.y, nx: ptD.nx, ny: ptD.ny, inAttSoil: false, t: ptD.t };
};
const liveSectorPts = [makeLiveAnchor(0), makeLiveAnchor(1), makeLiveAnchor(2)];
const livePt = liveSectorPts[1];
const centerInAttSoil = Boolean(livePt.inAttSoil);
const pwEntry = {
w, att, def, attTerrIds, defTerrIds, geo, geoRev,
tacSectors, defSectorsPos, revSectors,
frontData, frontDataRev, hasPosSector, hasNegSector,
liveSectorPts, livePt, centerInAttSoil,
isPlayerAtt: w.attacker === state.playerId,
belligerentClipPath: null,
encirclementZones: null
};
if (!w.isAIvsAI && tacSectors && typeof computeLiveEncirclementZones === 'function') {
pwEntry.belligerentClipPath = buildBelligerentUnionClipPath(pwEntry);
pwEntry.encirclementZones = computeLiveEncirclementZones(pwEntry);
}
preparedWars.push(pwEntry);
_activeWarAnchors.push({ x: livePt.x, y: livePt.y, warId: w.id });
if (!w.isAIvsAI) {
_activeWarAnchors.push({ x: geo.borderX, y: geo.borderY, warId: w.id });
}
}
if (preparedWars.length > 1) {
preparedWars.sort((a, b) => (a.w.isAIvsAI ? 1 : 0) - (b.w.isAIvsAI ? 1 : 0));
}
_cachedHasPlayerWar = hasPlWar;
_preparedWarsCacheList = preparedWars;
return preparedWars;
}
var _cauldronUnitCache = Object.create(null);
function getCauldronUnitRing(seedKey, seedVal) {
let ring = _cauldronUnitCache[seedKey];
if (ring) return ring;
const steps = 16;
ring = new Float32Array((steps + 1) * 2);
for (let i = 0; i <= steps; i++) {
const a = (i / steps) * Math.PI * 2;
const wobble = 1 + 0.11 * Math.sin(a * 3 + seedVal) + 0.06 * Math.cos(a * 5 - seedVal * 1.3);
ring[i * 2] = Math.cos(a) * wobble;
ring[i * 2 + 1] = Math.sin(a) * wobble;
}
_cauldronUnitCache[seedKey] = ring;
return ring;
}
var _cauldronGlowSprites = Object.create(null);
function getCauldronGlowSprite(pal) {
const key = `${pal.fillInner}|${pal.fillOuter}`;
if (_cauldronGlowSprites[key]) return _cauldronGlowSprites[key];
if (typeof document === 'undefined') return null;
const sz = 128;
const half = sz * 0.5;
const cv = document.createElement('canvas');
cv.width = sz;
cv.height = sz;
const c = cv.getContext('2d');
if (!c) return null;
const g = c.createRadialGradient(half, half, half * 0.12, half, half, half);
g.addColorStop(0, pal.fillInner);
g.addColorStop(1, pal.fillOuter);
c.fillStyle = g;
c.fillRect(0, 0, sz, sz);
_cauldronGlowSprites[key] = cv;
return cv;
}
function buildOrganicCauldronPath(ctx, cx, cy, rx, ry, ang, seed) {
const seedKey = Math.round(seed * 10);
const ring = getCauldronUnitRing(seedKey, seed);
const cosA = Math.cos(ang);
const sinA = Math.sin(ang);
ctx.beginPath();
for (let i = 0; i < ring.length; i += 2) {
const lx = ring[i] * rx;
const ly = ring[i + 1] * ry;
const wx = cx + lx * cosA - ly * sinA;
const wy = cy + lx * sinA + ly * cosA;
if (i === 0) ctx.moveTo(wx, wy);
else ctx.lineTo(wx, wy);
}
ctx.closePath();
}

function drawTacticalEncirclementTerritoryPass(ctx, preparedWars, viewBounds, px, ts, isTacticalMode) {
const animate = Boolean(gfxSettings.animations && !gfxSettings.reducedMotion && !(typeof a11ySettings !== 'undefined' && a11ySettings.reducedMotion));
for (let wi = 0; wi < preparedWars.length; wi++) {
const pw = preparedWars[wi];
const zones = pw.encirclementZones;
if (!zones || zones.length === 0) continue;
const isHighlighted = isTacticalMode || state.selectedWarId === pw.w.id || state.hoverWarId === pw.w.id;

for (let zi = 0; zi < zones.length; zi++) {
const z = zones[zi];
const maxR = Math.max(z.rx, z.ry) + 12;
if (z.pocketX + maxR < viewBounds.minX || z.pocketX - maxR > viewBounds.maxX || z.pocketY + maxR < viewBounds.minY || z.pocketY - maxR > viewBounds.maxY) continue;

const pal = getEncirclementPalette(z.isPlayerWin);
let clipPath = pw.belligerentClipPath || (z.pocketInAttSoil ? (pw.geoRev && pw.geoRev.empireClipPath) : (pw.geo && pw.geo.empireClipPath));
if (!clipPath) {
const targetDef = z.pocketInAttSoil ? pw.att : pw.def;
clipPath = targetDef && targetDef._path ? targetDef._path : null;
}

ctx.save();
if (clipPath) ctx.clip(clipPath);

const pulse = animate ? (0.84 + 0.16 * Math.sin(ts * 0.0055 + z.secIdx * 1.7)) : 0.92;
const scaleBreath = (z.stage === 'sealed' && animate) ? (1 - 0.04 * Math.sin(ts * 0.0045 + z.secIdx)) : 1;
const rx = z.rx * scaleBreath;
const ry = z.ry * scaleBreath;
buildOrganicCauldronPath(ctx, z.pocketX, z.pocketY, rx, ry, z.ang, z.secIdx * 2.3 + wi);

if (z.stage === 'sealed') {
ctx.save();
ctx.clip();
const glowSpr = getCauldronGlowSprite(pal);
const glowR = Math.max(rx, ry) * 1.18;
ctx.globalAlpha = isHighlighted ? 0.96 : 0.84;
if (glowSpr) {
ctx.drawImage(glowSpr, z.pocketX - glowR, z.pocketY - glowR, glowR * 2, glowR * 2);
} else {
ctx.fillStyle = pal.fillInner;
ctx.fillRect(z.pocketX - glowR, z.pocketY - glowR, glowR * 2, glowR * 2);
}
// Tactical cross-hatch pattern inside clipped cauldron (zero DOMMatrix allocation)
const pat = typeof getWarHatchPattern === 'function' ? getWarHatchPattern(ctx, pal.hatch) : null;
if (pat) {
const sr = Math.max(0.10, Math.min(1.5, px * 0.92));
if (_reusablePatMatrix && typeof pat.setTransform === 'function') {
const drift = animate ? ((ts * 0.015) % 10) * sr : 0;
setPatMatrixTranslateRotScale(pat, drift, -drift * 0.5, z.isPlayerWin ? 0.31416 : -0.31416, sr);
}
ctx.fillStyle = pat;
ctx.globalAlpha = 0.68 * pulse;
ctx.fillRect(z.pocketX - rx * 1.4, z.pocketY - ry * 1.4, rx * 2.8, ry * 2.8);
}
ctx.restore();
} else {
const formAlpha = (0.14 + (z.closureRatio - 0.48) * 0.38) * (isHighlighted ? 1.15 : 0.85) * pulse;
ctx.fillStyle = pal.fillInner;
ctx.globalAlpha = Math.max(0.08, Math.min(0.42, formAlpha));
ctx.fill();
}

ctx.restore();
}
}
}

function drawTacticalEncirclementOverlayPass(ctx, pw, px, ts, isTacticalMode, isHighlightedWar, viewBounds = null, pillRectOut = null) {
const zones = pw.encirclementZones;
if (!zones || zones.length === 0) return;
const wingAnchors = pw.liveSectorPts;
const geo = pw.geo;
const animate = Boolean(gfxSettings.animations && !gfxSettings.reducedMotion && !(typeof a11ySettings !== 'undefined' && a11ySettings.reducedMotion));
const belligerentClip = pw.belligerentClipPath || (geo && geo.empireClipPath) || null;
const pendingPills = [];

for (let zi = 0; zi < zones.length; zi++) {
const z = zones[zi];
const pal = getEncirclementPalette(z.isPlayerWin);
const rx = z.rx;
const ry = z.ry;

ctx.save();
ctx.lineCap = 'round';
ctx.lineJoin = 'round';

// 1. Compact curved pincer maneuver arms sweeping around the local pocket (strictly bounded so they NEVER fire across a continent!)
const maxArmDist = Math.max(rx, ry) * 2.45 + 10;
for (let pi = 0; pi < z.pincerSources.length; pi++) {
const srcIdx = z.pincerSources[pi];
const wPt = wingAnchors[srcIdx];
if (!wPt) continue;
const pSign = srcIdx < z.secIdx ? -1 : 1;
const endFrac = z.stage === 'sealed' ? 1.0 : (0.52 + z.closureRatio * 0.42);
const jawTipX = z.pocketX + Math.cos(z.ang) * (ry * 0.72) + geo.pxPerp * (rx * 0.34 * (1 - endFrac) * pSign);
const jawTipY = z.pocketY + Math.sin(z.ang) * (ry * 0.72) + geo.pyPerp * (rx * 0.34 * (1 - endFrac) * pSign);

let startX = wPt.x;
let startY = wPt.y;
const rawArmDist = Math.hypot(jawTipX - startX, jawTipY - startY);
if (rawArmDist > maxArmDist && rawArmDist > 0.001) {
const pull = maxArmDist / rawArmDist;
startX = jawTipX - (jawTipX - startX) * pull;
startY = jawTipY - (jawTipY - startY) * pull;
}

const ctrlPX = (startX + jawTipX) * 0.5 + wPt.nx * (z.pocketDepth * 0.62) * z.dirSign + geo.pxPerp * (z.pocketDepth * 0.38) * pSign;
const ctrlPY = (startY + jawTipY) * 0.5 + wPt.ny * (z.pocketDepth * 0.62) * z.dirSign + geo.pyPerp * (z.pocketDepth * 0.38) * pSign;

// Sample tip point along quadratic Bezier at t = endFrac for forming jaws
const t = endFrac;
const invT = 1 - t;
const tipX = invT * invT * startX + 2 * invT * t * ctrlPX + t * t * jawTipX;
const tipY = invT * invT * startY + 2 * invT * t * ctrlPY + t * t * jawTipY;
const tanX = 2 * invT * (ctrlPX - startX) + 2 * t * (jawTipX - ctrlPX);
const tanY = 2 * invT * (ctrlPY - startY) + 2 * t * (jawTipY - ctrlPY);
const tipAng = Math.atan2(tanY, tanX);

// Dark contrast backing for razor-sharp readability over any terrain
ctx.strokeStyle = 'rgba(7, 11, 22, 0.72)';
ctx.lineWidth = (z.stage === 'sealed' ? 3.2 : 2.2) * px;
ctx.beginPath();
ctx.moveTo(startX, startY);
ctx.quadraticCurveTo(ctrlPX, ctrlPY, tipX, tipY);
ctx.stroke();

ctx.strokeStyle = z.stage === 'sealed' ? pal.ring : pal.forming;
ctx.lineWidth = (z.stage === 'sealed' ? 1.85 : 1.30) * px;
_DASH_2[0] = (z.stage === 'sealed' ? 5.0 : 3.4) * px;
_DASH_2[1] = (z.stage === 'sealed' ? 3.2 : 3.6) * px;
ctx.setLineDash(_DASH_2);
ctx.lineDashOffset = animate ? ((z.isPlayerWin ? -1 : 1) * ts * 0.036 * px) : 0;
ctx.beginPath();
ctx.moveTo(startX, startY);
ctx.quadraticCurveTo(ctrlPX, ctrlPY, tipX, tipY);
ctx.stroke();
ctx.setLineDash(_DASH_EMPTY);
ctx.lineDashOffset = 0;

// Directional pincer arrowhead
const aLen = (z.stage === 'sealed' ? 6.2 : 4.8) * px;
ctx.fillStyle = z.stage === 'sealed' ? pal.bright : pal.forming;
ctx.beginPath();
ctx.moveTo(tipX, tipY);
ctx.lineTo(tipX - aLen * Math.cos(tipAng - 0.48), tipY - aLen * Math.sin(tipAng - 0.48));
ctx.lineTo(tipX - aLen * Math.cos(tipAng + 0.48), tipY - aLen * Math.sin(tipAng + 0.48));
ctx.closePath();
ctx.fill();
}

// 2. Organic Cauldron Perimeter Ring + Inward Compression Chevrons (strictly clipped to belligerent territories so neutral countries are NEVER overlapped!)
ctx.save();
if (belligerentClip) ctx.clip(belligerentClip);
if (z.stage === 'sealed') {
const scaleBreath = animate ? (1 - 0.04 * Math.sin(ts * 0.0045 + z.secIdx)) : 1;
buildOrganicCauldronPath(ctx, z.pocketX, z.pocketY, rx * scaleBreath, ry * scaleBreath, z.ang, z.secIdx * 2.3 + zi);
ctx.strokeStyle = 'rgba(7, 11, 22, 0.78)';
ctx.lineWidth = 3.0 * px;
ctx.stroke();

ctx.strokeStyle = pal.ring;
ctx.lineWidth = 1.65 * px;
_DASH_2[0] = 4.4 * px;
_DASH_2[1] = 2.8 * px;
ctx.setLineDash(_DASH_2);
ctx.lineDashOffset = animate ? (ts * 0.028 * px) : 0;
ctx.stroke();
ctx.setLineDash(_DASH_EMPTY);
ctx.lineDashOffset = 0;

// 4 inward-pointing tactical compression chevrons pulsing toward cauldron center
const chevCount = 4;
const chevShift = animate ? (Math.sin(ts * 0.0062 + z.secIdx) * 1.7 * px) : 0;
const cosA = Math.cos(z.ang);
const sinA = Math.sin(z.ang);
ctx.strokeStyle = pal.bright;
ctx.lineWidth = 1.4 * px;
for (let ci = 0; ci < chevCount; ci++) {
const a = (ci / chevCount) * Math.PI * 2 + Math.PI * 0.25;
const ox = Math.cos(a) * (rx * 1.05);
const oy = Math.sin(a) * (ry * 1.05);
const pxW = z.pocketX + ox * cosA - oy * sinA;
const pyW = z.pocketY + ox * sinA + oy * cosA;
const inAng = Math.atan2(z.pocketY - pyW, z.pocketX - pxW);
const tipX = pxW + Math.cos(inAng) * (3.0 * px + chevShift);
const tipY = pyW + Math.sin(inAng) * (3.0 * px + chevShift);
const armL = 3.4 * px;
ctx.beginPath();
ctx.moveTo(tipX - armL * Math.cos(inAng - 0.62), tipY - armL * Math.sin(inAng - 0.62));
ctx.lineTo(tipX, tipY);
ctx.lineTo(tipX - armL * Math.cos(inAng + 0.62), tipY - armL * Math.sin(inAng + 0.62));
ctx.stroke();
}

// Dual-ring liquidation + supply core gauge right at cauldron center
const coreR = Math.max(4.4, 5.6) * px;
ctx.beginPath();
ctx.arc(z.pocketX, z.pocketY, coreR, 0, Math.PI * 2);
ctx.fillStyle = pal.badgeBg;
ctx.fill();
ctx.strokeStyle = 'rgba(255, 255, 255, 0.20)';
ctx.lineWidth = 1.35 * px;
ctx.stroke();

ctx.beginPath();
ctx.arc(z.pocketX, z.pocketY, coreR, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * z.liquidationPct);
ctx.strokeStyle = pal.solid;
ctx.lineWidth = 2.0 * px;
ctx.stroke();
} else {
// Forming dashed preview ring
buildOrganicCauldronPath(ctx, z.pocketX, z.pocketY, rx, ry, z.ang, z.secIdx * 2.3 + zi);
ctx.strokeStyle = pal.forming;
ctx.lineWidth = 1.2 * px;
_DASH_2[0] = 3.0 * px;
_DASH_2[1] = 3.5 * px;
ctx.setLineDash(_DASH_2);
ctx.globalAlpha = 0.55 + z.closureRatio * 0.35;
ctx.stroke();
ctx.setLineDash(_DASH_EMPTY);
ctx.globalAlpha = 1;
}
ctx.restore();

// 3. Queue Tactical Callout Pill for overlap-free placement
const showCallout = z.stage === 'sealed'
? (state.mapZoom >= 1.2 || isTacticalMode || isHighlightedWar)
: (state.mapZoom >= 1.75 || isTacticalMode || isHighlightedWar);
if (showCallout) {
const bridgeTag = z.resupplyMode === 'air_sea' ? ' · AIR/MER' : z.resupplyMode === 'sea' ? ' · MER' : z.resupplyMode === 'air' ? ' · AIR' : '';
const kTag = z.trappedK > 0 ? ` ~${z.trappedK}k` : '';
const supTag = ` · ${Math.round(z.pocketSupply)}%`;
const pillTxt = z.stage === 'sealed'
? (z.isPlayerWin
? (z.lowSupplyCollapse ? `POCHE ${z.secCode}${kTag} · CRITIQUE` : `POCHE ${z.secCode}${kTag}${supTag}${bridgeTag}`)
: (z.lowSupplyCollapse ? `ENCERCLÉ ${z.secCode}${kTag} · CRITIQUE` : `ENCERCLÉ ${z.secCode}${kTag}${supTag}${bridgeTag}`))
: (z.isPlayerWin
? `TENAILLE ${z.secCode} ${Math.round(z.closureRatio * 100)}%`
: `RISQUE ${z.secCode} ${Math.round(z.closureRatio * 100)}%`);
const pKey = `encp|${pillTxt}|${pal.solid}|${pal.badgeBg}`;
ctx.font = `800 8px ${SF_FONT}`;
const tw = measureTextCached(ctx, pillTxt);
const cssW = Math.ceil(tw + 14);
const cssH = 15.5;
const spr = getCachedDynamicBadge(pKey, cssW, cssH, (ct, bw, bh) => {
drawRoundedCapsule(ct, 0.8, 0.8, bw - 1.6, bh - 1.6, (bh - 1.6) * 0.5);
ct.fillStyle = pal.badgeBg;
ct.fill();
ct.strokeStyle = pal.solid;
ct.lineWidth = 1.15;
ct.stroke();
ct.font = `800 8px ${SF_FONT}`;
ct.textAlign = 'center';
ct.textBaseline = 'middle';
ct.fillStyle = pal.badgeTxt;
ct.fillText(pillTxt, bw * 0.5, bh * 0.53);
});
const sw = spr.w * px;
const sh = spr.h * px;
const cyInit = z.pocketY + (z.stage === 'sealed' ? (Math.max(ry, 7 * px) + 4 * px) : (Math.max(ry, 5 * px) + 3 * px)) + sh * 0.5;
pendingPills.push({ spr, cx: z.pocketX, cy: cyInit, sw, sh, hw: sw * 0.5, hh: sh * 0.5 });
}

ctx.restore();
}

// Resolve overlaps between multiple encirclement pills & clamp within visible viewport
if (pendingPills.length > 0) {
const gap = 3.5 * px;
for (let pass = 0; pass < 2; pass++) {
for (let a = 0; a < pendingPills.length; a++) {
for (let b = a + 1; b < pendingPills.length; b++) {
const pa = pendingPills[a];
const pb = pendingPills[b];
const ox = (pa.hw + pb.hw + gap) - Math.abs(pa.cx - pb.cx);
const oy = (pa.hh + pb.hh + gap) - Math.abs(pa.cy - pb.cy);
if (ox > 0 && oy > 0) {
const push = oy * 0.54 * (pa.cy <= pb.cy ? -1 : 1);
pa.cy += push;
pb.cy -= push;
}
}
}
}
for (let i = 0; i < pendingPills.length; i++) {
const p = pendingPills[i];
if (viewBounds) {
const padV = 42 * px;
const minXVis = viewBounds.minX + padV;
const maxXVis = viewBounds.maxX - padV;
if (maxXVis - minXVis > p.sw + 8 * px) {
p.cx = Math.max(minXVis + p.hw, Math.min(maxXVis - p.hw, p.cx));
}
}
ctx.drawImage(p.spr.cv, p.cx - p.hw, p.cy - p.hh, p.sw, p.sh);
if (pillRectOut) {
pillRectOut.push({ cx: p.cx, cy: p.cy, hw: p.hw, hh: p.hh });
}
}
}
}

// =========================================================================
// ULTRA-OPTIMIZED 3-LAYER WORLD RADAR SYSTEM (RADAR MONDIAL)
// =========================================================================
var _minimapStaticCanvas = null;
var _minimapGeoSig = '';
var _minimapLastRenderKey = '';
var _minimapLastDrawTs = 0;
var _minimapCollapsed = false;
var _minimapExpanded = false;
var _minimapMode = 'geo'; // 'geo' | 'fronts' | 'straits'
var _minimapBound = false;
var _minimapDragging = false;
var _minimapDragMoved = false;
var _minimapHoverX = -1;
var _minimapHoverY = -1;
var _minimapHoverCountryName = '';
var _minimapAlertCycleIdx = 0;
var _minimapHotspots = [];
var _minimapLastFootText = '';
var _minimapLastAlertText = '';
var _minimapLastAlertTone = '';
var _minimapWarEnemiesSet = new Set();
var _minimapAiWarActorsSet = new Set();

function invalidateMinimapCache() {
_minimapGeoSig = '';
_minimapLastRenderKey = '';
_minimapLastDrawTs = 0;
}

function toggleTacticalMinimap(forceCollapsed) {
_minimapCollapsed = typeof forceCollapsed === 'boolean' ? forceCollapsed : !_minimapCollapsed;
const wrap = document.getElementById('map-minimap-wrap');
const btn = document.getElementById('btn-minimap-toggle');
if (wrap) wrap.classList.toggle('is-collapsed', _minimapCollapsed);
if (btn) {
btn.textContent = _minimapCollapsed ? '+' : '−';
btn.setAttribute('aria-expanded', _minimapCollapsed ? 'false' : 'true');
}
if (!_minimapCollapsed) {
_minimapLastRenderKey = '';
_minimapLastDrawTs = 0;
wakeMapLoop();
}
}

function setMinimapMode(mode) {
if (!['geo', 'fronts', 'straits'].includes(mode)) return;
_minimapMode = mode;
document.querySelectorAll('.map-minimap-mode-btn').forEach(b => {
b.classList.toggle('active', b.dataset.radarMode === mode);
});
invalidateMinimapCache();
wakeMapLoop();
}

function toggleMinimapSize() {
_minimapExpanded = !_minimapExpanded;
const wrap = document.getElementById('map-minimap-wrap');
const btn = document.getElementById('btn-minimap-size');
if (wrap) wrap.classList.toggle('is-expanded', _minimapExpanded);
if (btn) {
btn.textContent = _minimapExpanded ? '⤡' : '⤢';
btn.setAttribute('aria-pressed', _minimapExpanded ? 'true' : 'false');
}
invalidateMinimapCache();
wakeMapLoop();
}

function panMapDirectlyToLogical(lx, ly) {
const cw = cachedMapW || 900;
const ch = cachedMapH || 480;
const z = state.mapZoom || 1;
const baseScale = getBaseMapScale(cw, ch);
const totalScale = baseScale * z;
const baseOffsetX = (cw - LOGICAL_W * totalScale) * 0.5;
const baseOffsetY = (ch - LOGICAL_H * totalScale) * 0.5;
const rawPanX = cw * 0.5 - (baseOffsetX + lx * totalScale);
const rawPanY = ch * 0.5 - (baseOffsetY + ly * totalScale);
const clamped = clampTargetPanForZoom(rawPanX, rawPanY, z, cw, ch);
cancelCameraAnim();
panVelX = 0;
panVelY = 0;
state.mapPreset = 'custom';
state.mapPan.x = clamped.x;
state.mapPan.y = clamped.y;
clampMapPan(cw, ch);
_minimapLastRenderKey = '';
wakeMapLoop();
}

function buildMinimapStaticGeopoliticalCanvas(cssW, cssH, dpr) {
if (!_minimapStaticCanvas) {
_minimapStaticCanvas = document.createElement('canvas');
}
const pw = Math.round(cssW * dpr);
const ph = Math.round(cssH * dpr);
if (_minimapStaticCanvas.width !== pw || _minimapStaticCanvas.height !== ph) {
_minimapStaticCanvas.width = pw;
_minimapStaticCanvas.height = ph;
}
const bctx = _minimapStaticCanvas.getContext('2d', { alpha: false });
if (!bctx) return;

bctx.save();
bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

// 1. Seamless full-width Equal Earth pelagic ocean backdrop + curved graticule
const sx = cssW / LOGICAL_W;
const sy = cssH / LOGICAL_H;
const bg = bctx.createLinearGradient(0, 0, 0, cssH);
bg.addColorStop(0, '#051022');
bg.addColorStop(0.48, '#0D2546');
bg.addColorStop(1, '#040C1A');
bctx.fillStyle = bg;
bctx.fillRect(0, 0, cssW, cssH);
bctx.save();
bctx.scale(sx, sy);
if (typeof CACHED_WORLD_GRID_PATH !== 'undefined' && CACHED_WORLD_GRID_PATH) {
bctx.strokeStyle = 'rgba(148, 197, 255, 0.12)';
bctx.lineWidth = 0.6 / sx;
bctx.stroke(CACHED_WORLD_GRID_PATH);
}
if (typeof CACHED_EE_DATELINE_PATH !== 'undefined' && CACHED_EE_DATELINE_PATH) {
bctx.save();
bctx.strokeStyle = 'rgba(148, 197, 255, 0.16)';
bctx.lineWidth = 0.6 / sx;
bctx.setLineDash([3 / sx, 4 / sx]);
bctx.stroke(CACHED_EE_DATELINE_PATH);
bctx.restore();
}
bctx.restore();

// 3. Build active war lookup sets without per-frame allocation
_minimapWarEnemiesSet.clear();
_minimapAiWarActorsSet.clear();
for (let i = 0; i < state.wars.length; i++) {
const w = state.wars[i];
if (!w.isAIvsAI) {
_minimapWarEnemiesSet.add(w.attacker === state.playerId ? w.defender : w.attacker);
} else {
_minimapAiWarActorsSet.add(w.attacker);
_minimapAiWarActorsSet.add(w.defender);
}
}

const cb = (typeof a11ySettings !== 'undefined' && a11ySettings.colorblind) ? a11ySettings.colorblind : 'standard';
const colPlayer = '#38BDF8';
const colVassal = '#0EA5E9';
const colAlly = cb === 'deuteranopia' || cb === 'protanopia' ? '#60A5FA' : '#22C55E';
const colWarEnemy = cb === 'deuteranopia' || cb === 'protanopia' ? '#E879F9' : '#F43F5E';
const colAiWar = '#F59E0B';
const colNeutral = _minimapMode === 'fronts' ? '#18273D' : (_minimapMode === 'straits' ? '#1C304B' : '#263C5A');
const strokeNeutral = _minimapMode === 'fronts' ? 'rgba(125, 168, 214, 0.16)' : 'rgba(165, 206, 245, 0.24)';

// 4. Subtle coastal shelf + real Equal Earth country Path2D polygons scaled to minimap coordinates
bctx.save();
bctx.scale(sx, sy);
if (CACHED_ALL_COUNTRIES_PATH) {
bctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
bctx.lineWidth = 2.0 / sx;
bctx.stroke(CACHED_ALL_COUNTRIES_PATH);
}
bctx.lineWidth = 0.5 / sx;
bctx.strokeStyle = strokeNeutral;

for (let i = 0; i < COUNTRIES_DEF.length; i++) {
const c = COUNTRIES_DEF[i];
const n = state.nations[c.id];
let fillCol = colNeutral;
if (n) {
const owner = n.annexedBy || c.id;
if (owner === state.playerId) {
fillCol = colPlayer;
} else if (n.vassalOf === state.playerId) {
fillCol = colVassal;
} else if (_minimapWarEnemiesSet.has(owner)) {
fillCol = colWarEnemy;
} else if (_minimapMode !== 'fronts' && (n.allyWithPlayer || n.defensePactWithPlayer)) {
fillCol = colAlly;
} else if (_minimapAiWarActorsSet.has(owner)) {
fillCol = colAiWar;
}
}
bctx.fillStyle = fillCol;
if (c._path) {
bctx.fill(c._path);
if (fillCol !== colNeutral) bctx.stroke(c._path);
} else if (c.polys && c.polys.length) {
bctx.beginPath();
for (let p = 0; p < c.polys.length; p++) {
const ring = c.polys[p];
if (!ring || ring.length < 3) continue;
const step = ring.length > 48 ? Math.ceil(ring.length / 24) : 1;
bctx.moveTo(ring[0][0], ring[0][1]);
for (let k = step; k < ring.length; k += step) bctx.lineTo(ring[k][0], ring[k][1]);
bctx.closePath();
}
bctx.fill();
}
}
bctx.restore();
bctx.restore();
}

function bindMinimapInteractions(cv) {
if (_minimapBound || !cv) return;
_minimapBound = true;

document.getElementById('btn-minimap-toggle')?.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
toggleTacticalMinimap();
});

document.getElementById('btn-minimap-size')?.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
toggleMinimapSize();
});

document.querySelectorAll('.map-minimap-mode-btn').forEach(btn => {
btn.addEventListener('click', evt => {
evt.stopPropagation();
SFX.click();
setMinimapMode(btn.dataset.radarMode || 'geo');
});
});

document.getElementById('btn-minimap-alert')?.addEventListener('click', evt => {
evt.stopPropagation();
if (!_minimapHotspots.length) return;
SFX.click();
const spot = _minimapHotspots[_minimapAlertCycleIdx % _minimapHotspots.length];
_minimapAlertCycleIdx = (_minimapAlertCycleIdx + 1) % _minimapHotspots.length;
if (spot && typeof focusMapOnPoint === 'function') {
focusMapOnPoint(spot.x, spot.y, Math.max(2.2, state.mapZoom || 2.2));
if (spot.warId) {
state.selectedWarId = spot.warId;
if (typeof renderTheaterCommandDock === 'function') renderTheaterCommandDock();
}
if (typeof showToast === 'function' && spot.label) {
showToast('Radar Tactique', spot.label, spot.tone || 'info', spot.icon || '📡', 2400);
}
}
});

const getLogicalFromEvent = (evt) => {
const rect = cv.getBoundingClientRect();
if (!rect.width || !rect.height) return null;
const nx = Math.max(0, Math.min(1, (evt.clientX - rect.left) / rect.width));
const ny = Math.max(0, Math.min(1, (evt.clientY - rect.top) / rect.height));
return { nx, ny, lx: nx * LOGICAL_W, ly: ny * LOGICAL_H };
};

cv.addEventListener('pointerdown', evt => {
evt.stopPropagation();
_minimapDragging = true;
_minimapDragMoved = false;
try { cv.setPointerCapture(evt.pointerId); } catch (_) {}
const pt = getLogicalFromEvent(evt);
if (pt) {
_minimapHoverX = pt.nx;
_minimapHoverY = pt.ny;
panMapDirectlyToLogical(pt.lx, pt.ly);
}
});

cv.addEventListener('pointermove', evt => {
evt.stopPropagation();
const pt = getLogicalFromEvent(evt);
if (!pt) return;
_minimapHoverX = pt.nx;
_minimapHoverY = pt.ny;
// Fast country lookup under cursor (throttled naturally by mousemove)
let hoveredName = '';
if (typeof hitTestCountry === 'function') {
const cid = hitTestCountry(pt.lx, pt.ly, 3, 0.28);
if (cid && state.nations[cid]) hoveredName = getNationDisplayName(state.nations[cid].annexedBy || cid);
}
_minimapHoverCountryName = hoveredName;
_minimapLastRenderKey = '';
if (_minimapDragging) {
_minimapDragMoved = true;
panMapDirectlyToLogical(pt.lx, pt.ly);
} else {
wakeMapLoop();
}
});

const stopDrag = evt => {
if (!_minimapDragging) return;
_minimapDragging = false;
try { cv.releasePointerCapture(evt.pointerId); } catch (_) {}
};
cv.addEventListener('pointerup', stopDrag);
cv.addEventListener('pointercancel', stopDrag);
cv.addEventListener('pointerleave', () => {
_minimapHoverX = -1;
_minimapHoverY = -1;
_minimapHoverCountryName = '';
_minimapLastRenderKey = '';
wakeMapLoop();
});

cv.addEventListener('dblclick', evt => {
evt.stopPropagation();
SFX.click();
if (typeof setMapPreset === 'function') setMapPreset('world', true);
});

cv.addEventListener('wheel', evt => {
evt.preventDefault();
evt.stopPropagation();
let normDelta = evt.deltaY;
if (evt.deltaMode === 1) normDelta *= 32;
normDelta = Math.max(-200, Math.min(200, normDelta));
const factor = Math.exp(-normDelta * 0.0022);
const pt = getLogicalFromEvent(evt);
if (pt && typeof focusMapOnPoint === 'function') {
const baseZ = (camAnim.active && camAnim.mode === 'zoom') ? camAnim.targetZoom : (state.mapZoom || 1);
const nextZ = Math.min(getMaxMapZoom(), Math.max(getMinMapZoom(), baseZ * factor));
focusMapOnPoint(pt.lx, pt.ly, nextZ);
} else {
zoomMapByFactor(factor);
}
}, { passive: false });
}

var _mmWrapEl = null;
var _mmCvEl = null;
var _mmCtx = null;
var _mmAlertBtnEl = null;
var _mmFootEl = null;
var _mmScanSprite = null;
var _mmHotspotsVer = -1;
var _mmCachedPlayerWarCount = 0;
var _mmCachedSealedPockets = 0;
var _mmCachedDangerPockets = 0;
var _mmCachedHomelandBreaches = 0;
function getMinimapScanSprite() {
if (_mmScanSprite) return _mmScanSprite;
if (typeof document === 'undefined') return null;
const cv = document.createElement('canvas');
cv.width = 16;
cv.height = 1;
const c = cv.getContext('2d');
if (!c) return null;
const g = c.createLinearGradient(0, 0, 16, 0);
g.addColorStop(0, 'rgba(56, 189, 248, 0)');
g.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
c.fillStyle = g;
c.fillRect(0, 0, 16, 1);
_mmScanSprite = cv;
return cv;
}
function renderTacticalMinimap(ts, cw, ch, preparedWars, isMapInteracting = false) {
const wrap = _mmWrapEl || (_mmWrapEl = document.getElementById('map-minimap-wrap'));
const cv = _mmCvEl || (_mmCvEl = document.getElementById('map-minimap'));
if (!wrap || !cv) return;
if (isMapInteracting && !_minimapDragging && (ts - _minimapLastDrawTs) < 75) return;
const shouldShow = Boolean(state.started && !state.ended && !document.body.classList.contains('clean-map-view') && !document.body.classList.contains('mode-start-map') && cw >= 620);
if (!shouldShow) {
if (wrap.style.display !== 'none') wrap.style.display = 'none';
return;
}
if (wrap.style.display !== 'flex') wrap.style.display = 'flex';
bindMinimapInteractions(cv);
if (_minimapCollapsed) return;

const cssW = _minimapExpanded ? 288 : 216;
const cssH = _minimapExpanded ? 144 : 108;
const dpr = Math.min(1.5, window.devicePixelRatio || 1);
const physW = Math.round(cssW * dpr);
const physH = Math.round(cssH * dpr);
if (cv.width !== physW || cv.height !== physH) {
cv.width = physW;
cv.height = physH;
_minimapGeoSig = '';
_minimapLastRenderKey = '';
}

const pWarsList = Array.isArray(preparedWars) ? preparedWars : [];
// Rebuild minimap hotspots & alert counters ONLY when war state actually changed (0 per-frame allocations!)
if (_mmHotspotsVer !== _preparedWarsVersion) {
_mmHotspotsVer = _preparedWarsVersion;
let playerWarCount = 0;
let sealedPocketCount = 0;
let playerDangerPocketCount = 0;
let homelandBreachCount = 0;
_minimapHotspots.length = 0;
for (let i = 0; i < pWarsList.length; i++) {
const pw = pWarsList[i];
if (pw.w.isAIvsAI) continue;
playerWarCount++;
const tac = pw.w.tactical;
const enemyId = pw.isPlayerAtt ? pw.w.defender : pw.w.attacker;
const enemyName = getNationDisplayName(enemyId);
let addedForWar = false;
if (pw.isPlayerAtt && tac && (tac.homelandInvadedPct || 0) > 0) {
homelandBreachCount++;
addedForWar = true;
_minimapHotspots.push({
prio: 3, x: pw.livePt.x, y: pw.livePt.y, warId: pw.w.id,
label: `Sol envahi (${tac.homelandInvadedPct} %) face à ${enemyName}`, tone: 'danger', icon: '🚨'
});
}
if (pw.encirclementZones && pw.encirclementZones.length > 0) {
for (let zi = 0; zi < pw.encirclementZones.length; zi++) {
const z = pw.encirclementZones[zi];
if (z.stage !== 'sealed') continue;
sealedPocketCount++;
if (!z.isPlayerWin) playerDangerPocketCount++;
addedForWar = true;
_minimapHotspots.push({
prio: z.isPlayerWin ? 2 : 3, x: z.pocketX, y: z.pocketY, warId: pw.w.id,
label: z.isPlayerWin ? `Poche ennemie (${z.secCode}) face à ${enemyName}` : `Troupes encerclées (${z.secCode}) face à ${enemyName}`,
tone: z.isPlayerWin ? 'good' : 'danger',
icon: z.isPlayerWin ? '↪️' : '🚨'
});
}
}
if (!addedForWar) {
_minimapHotspots.push({
prio: 1, x: pw.livePt.x, y: pw.livePt.y, warId: pw.w.id,
label: `Front actif face à ${enemyName}`, tone: 'info', icon: '⚔️'
});
}
}
if (_minimapHotspots.length > 1) {
_minimapHotspots.sort((a, b) => b.prio - a.prio);
}
_mmCachedPlayerWarCount = playerWarCount;
_mmCachedSealedPockets = sealedPocketCount;
_mmCachedDangerPockets = playerDangerPocketCount;
_mmCachedHomelandBreaches = homelandBreachCount;

const alertBtn = _mmAlertBtnEl || (_mmAlertBtnEl = document.getElementById('btn-minimap-alert'));
if (alertBtn) {
let aTxt = '';
let aTone = '';
if (homelandBreachCount > 0 || playerDangerPocketCount > 0) {
aTxt = `🚨 ${homelandBreachCount + playerDangerPocketCount}`;
aTone = 'is-danger';
} else if (sealedPocketCount > 0) {
aTxt = `↪️ ${sealedPocketCount}`;
aTone = 'is-gold';
} else if (playerWarCount > 0) {
aTxt = `⚔️ ${playerWarCount}`;
aTone = 'is-war';
}
if (aTxt !== _minimapLastAlertText || aTone !== _minimapLastAlertTone) {
_minimapLastAlertText = aTxt;
_minimapLastAlertTone = aTone;
alertBtn.style.display = aTxt ? 'inline-flex' : 'none';
if (aTxt) {
alertBtn.textContent = aTxt;
alertBtn.className = `map-minimap-alert tabular ${aTone}`;
}
}
}
}

const playerWarCount = _mmCachedPlayerWarCount;
const sealedPocketCount = _mmCachedSealedPockets;

const footEl = _mmFootEl || (_mmFootEl = document.getElementById('map-minimap-foot'));
if (footEl) {
const nextFoot = _minimapHoverCountryName
? `🎯 ${_minimapHoverCountryName}`
: (_minimapMode === 'straits'
? `⚓ 10 détroits · ${(state.straitBlockades || []).length} blocus`
: sealedPocketCount > 0
? `↪️ ${sealedPocketCount} poche(s) · Zoom ${(state.mapZoom || 1).toFixed(1)}×`
: playerWarCount > 0
? `⚔️ ${playerWarCount} front(s) · Zoom ${(state.mapZoom || 1).toFixed(1)}×`
: `🌐 Monde · Zoom ${(state.mapZoom || 1).toFixed(1)}× · Dbl-clic reset`);
if (nextFoot !== _minimapLastFootText) {
_minimapLastFootText = nextFoot;
footEl.textContent = nextFoot;
}
}

const effReduced = Boolean(gfxSettings.reducedMotion || (typeof a11ySettings !== 'undefined' && a11ySettings.reducedMotion));
const hasAnimatedSignals = !effReduced && gfxSettings.animations && (pWarsList.length > 0 || (state.straitBlockades && state.straitBlockades.length > 0) || state.defcon <= 2);

// Smart idle skip: zero CPU work when nothing moved and no animated tactical signals are active!
const camKey = `${Math.round((state.mapPan?.x || 0) * 2)}|${Math.round((state.mapPan?.y || 0) * 2)}|${Math.round((state.mapZoom || 1) * 50)}|${cw}x${ch}|${Math.round(_minimapHoverX * 100)},${Math.round(_minimapHoverY * 100)}|${_minimapMode}|${_minimapExpanded ? 1 : 0}|${state.turn}|${state.wars.length}|${sealedPocketCount}`;
if (!hasAnimatedSignals && camKey === _minimapLastRenderKey) return;
const minInterval = _minimapDragging ? 24 : (isMapInteracting ? 75 : (hasAnimatedSignals ? 75 : 110));
if (ts - _minimapLastDrawTs < minInterval && (camKey === _minimapLastRenderKey || isMapInteracting)) return;
_minimapLastDrawTs = ts;
_minimapLastRenderKey = camKey;

// Rebuild Layer 1 (HiDPI Geopolitical Base) ONLY when geopolitical borders/wars/mode actually change!
const cbMode = (typeof a11ySettings !== 'undefined' && a11ySettings.colorblind) ? a11ySettings.colorblind : 'standard';
let ownerSigHash = 0;
for (const ok in cachedFrameOwnerGroups) {
ownerSigHash = (ownerSigHash * 31 + ok.charCodeAt(0) + cachedFrameOwnerGroups[ok].length) | 0;
}
const _mmAtlasVer = typeof ATLAS_VERSION === 'number' ? ATLAS_VERSION : (ATLAS_LOADED ? 2 : 1);
const geoSig = `${_mmAtlasVer}|${mapStateVersion}|${ownerSigHash}|${cachedFrameDynNations.length}|${cssW}x${cssH}|${dpr}|${_minimapMode}|${cbMode}|${state.playerId}|${state.wars.length}|${state.mapMode}`;
if (!_minimapStaticCanvas || _minimapGeoSig !== geoSig) {
buildMinimapStaticGeopoliticalCanvas(cssW, cssH, dpr);
_minimapGeoSig = geoSig;
}

const mctx = _mmCtx || (_mmCtx = cv.getContext('2d', { alpha: false }));
if (!mctx) return;
mctx.save();
mctx.setTransform(dpr, 0, 0, dpr, 0, 0);

// Blit cached HiDPI geopolitical map in 1 GPU copy!
if (_minimapStaticCanvas) {
mctx.drawImage(_minimapStaticCanvas, 0, 0, cssW, cssH);
} else {
mctx.fillStyle = '#071122';
mctx.fillRect(0, 0, cssW, cssH);
}

const sx = cssW / LOGICAL_W;
const sy = cssH / LOGICAL_H;
const pulse = effReduced ? 0.65 : (0.5 + 0.5 * Math.sin(ts * 0.0068));

// Subtle radar scan sweep line using pre-rendered 16x1 gradient sprite (zero per-frame gradient allocation!)
if (!effReduced && gfxSettings.animations && (_minimapMode === 'fronts' || playerWarCount > 0)) {
const scanX = ((ts * 0.022) % (cssW + 24)) - 12;
const scanSpr = getMinimapScanSprite();
if (scanSpr) {
mctx.drawImage(scanSpr, scanX - 14, 0, 16, cssH);
}
}

// Layer 2a: Strategic Straits (always show blockaded straits; show all 10 in Straits mode)
if (Array.isArray(STRAITS_DEF)) {
for (let si = 0; si < STRAITS_DEF.length; si++) {
const s = STRAITS_DEF[si];
const st = (typeof cachedFrameStraitStatus !== 'undefined' && cachedFrameStraitStatus[s.id]) || getStraitStatus(s.id);
if (_minimapMode !== 'straits' && !st.blockade) continue;
const mx = s.xy[0] * sx;
const my = s.xy[1] * sy;
const r = st.blockade ? (2.6 + pulse * 1.4) : 2.1;
mctx.fillStyle = st.blockade ? '#FF453A' : (st.controlled ? '#34D399' : '#38BDF8');
mctx.beginPath();
mctx.arc(mx, my, r, 0, Math.PI * 2);
mctx.fill();
if (st.blockade) {
mctx.strokeStyle = `rgba(255, 69, 58, ${0.4 + pulse * 0.5})`;
mctx.lineWidth = 1.0;
mctx.beginPath();
mctx.arc(mx, my, r + 2.2, 0, Math.PI * 2);
mctx.stroke();
}
}
}

// Layer 2b: Active War Vectors, Frontlines & Real-Time Encirclement Beacons
for (let wi = 0; wi < pWarsList.length; wi++) {
const pw = pWarsList[wi];
const isPl = !pw.w.isAIvsAI;
const ax = pw.att.capXY[0] * sx;
const ay = pw.att.capXY[1] * sy;
const fx = (((pw.livePt.x % LOGICAL_W) + LOGICAL_W) % LOGICAL_W) * sx;
const fy = pw.livePt.y * sy;

if (Math.abs(fx - ax) < cssW * 0.48) {
mctx.strokeStyle = isPl
? (pw.isPlayerAtt ? 'rgba(56, 189, 248, 0.78)' : 'rgba(251, 113, 133, 0.82)')
: 'rgba(251, 191, 36, 0.42)';
mctx.lineWidth = isPl ? 1.25 : 0.75;
mctx.beginPath();
mctx.moveTo(ax, ay);
mctx.lineTo(fx, fy);
mctx.stroke();
}

// Frontline hot dot
mctx.fillStyle = isPl ? (pw.w.tactical?.homelandInvadedPct > 0 ? '#FF453A' : '#FB7185') : '#FBBF24';
mctx.beginPath();
mctx.arc(fx, fy, isPl ? (2.3 + pulse * 0.9) : 1.5, 0, Math.PI * 2);
mctx.fill();

// Encirclement Zones mirrored directly onto World Radar!
if (isPl && pw.encirclementZones && pw.encirclementZones.length > 0 && state.showEncirclementLayer !== false) {
for (let zi = 0; zi < pw.encirclementZones.length; zi++) {
const z = pw.encirclementZones[zi];
const pxM = (((z.pocketX % LOGICAL_W) + LOGICAL_W) % LOGICAL_W) * sx;
const pyM = z.pocketY * sy;
const pal = getEncirclementPalette(z.isPlayerWin);
mctx.strokeStyle = pal.solid;
mctx.lineWidth = z.stage === 'sealed' ? 1.45 : 0.95;
if (z.stage !== 'sealed') {
_DASH_2[0] = 2; _DASH_2[1] = 2;
mctx.setLineDash(_DASH_2);
}
mctx.beginPath();
mctx.arc(pxM, pyM, (z.stage === 'sealed' ? 4.2 : 3.2) + pulse * 2.0, 0, Math.PI * 2);
mctx.stroke();
if (z.stage !== 'sealed') mctx.setLineDash(_DASH_EMPTY);
}
}
}

// Player capital beacon
const pDef = COUNTRIES_MAP[state.playerId];
if (pDef && pDef.capXY) {
const pcx = pDef.capXY[0] * sx;
const pcy = pDef.capXY[1] * sy;
mctx.fillStyle = '#FFFFFF';
mctx.beginPath();
mctx.arc(pcx, pcy, 2.3, 0, Math.PI * 2);
mctx.fill();
mctx.strokeStyle = '#38BDF8';
mctx.lineWidth = 1.1;
mctx.stroke();
}

// Hover crosshair on Radar
if (_minimapHoverX >= 0 && _minimapHoverY >= 0) {
const hx = _minimapHoverX * cssW;
const hy = _minimapHoverY * cssH;
mctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
mctx.lineWidth = 0.7;
mctx.beginPath();
mctx.moveTo(hx, 0); mctx.lineTo(hx, cssH);
mctx.moveTo(0, hy); mctx.lineTo(cssW, hy);
mctx.stroke();
}

// Layer 3: High-precision Camera Viewport Box (handles infinite antimeridian wrap cleanly)
const baseScale = getBaseMapScale(cw, ch);
const totalScale = baseScale * (state.mapZoom || 1);
const baseOffsetX = (cw - LOGICAL_W * totalScale) * 0.5;
const baseOffsetY = (ch - LOGICAL_H * totalScale) * 0.5;
const leftL = (0 - (baseOffsetX + (state.mapPan?.x || 0))) / totalScale;
const topL = (0 - (baseOffsetY + (state.mapPan?.y || 0))) / totalScale;
const viewWL = cw / totalScale;
const viewHL = ch / totalScale;
const boxW = Math.min(cssW, Math.max(10, viewWL * sx));
const boxH = Math.min(cssH, Math.max(8, viewHL * sy));
const boxX = wrapLogicalX(leftL) * sx;
const boxY = Math.max(0.5, Math.min(cssH - boxH - 0.5, topL * sy));

mctx.strokeStyle = 'rgba(248, 250, 252, 0.94)';
mctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
mctx.lineWidth = 1.25;
if (boxX + boxW <= cssW) {
mctx.fillRect(boxX, boxY, boxW, boxH);
mctx.strokeRect(boxX, boxY, boxW, boxH);
} else {
const part1 = cssW - boxX;
const part2 = boxW - part1;
mctx.fillRect(boxX, boxY, part1, boxH);
mctx.strokeRect(boxX, boxY, part1, boxH);
mctx.fillRect(0, boxY, part2, boxH);
mctx.strokeRect(0, boxY, part2, boxH);
}

mctx.restore();
}
function refreshOpenModalFlag() {
hasOpenModal = Boolean(document.querySelector('.modal-backdrop.open'));
}
