export const ENGINE_SETTINGS_STORAGE_KEY = 'hegemonie2026_engine_settings_v1';

export type UiScaleOption = 0.85 | 0.9 | 1 | 1.1 | 1.2 | 1.3;
export type ResolutionScaleOption = 0.75 | 1 | 1.25 | 1.5 | 2;
export type FpsCapOption = 30 | 60 | 120 | 0;
export type ColorblindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
export type UnitSystem = 'metric' | 'imperial' | 'nautical';
export type TemperatureUnit = 'celsius' | 'fahrenheit';

export type QualityPreset = 'low' | 'medium' | 'high' | 'ultra' | 'custom';
export type RecommendedQualityPreset = Exclude<QualityPreset, 'custom'>;
export type ShadowQuality = 'off' | 'simple' | 'dynamic';
export type MapAnimationLevel = 'off' | 'essential' | 'full';
export type ParticleLevel = 'off' | 'low' | 'high';
export type LodBiasLevel = 'low' | 'normal' | 'high';

export type AudioChannelKey = 'master' | 'ambient' | 'ui' | 'alerts' | 'ideology';
export type TooltipDelayOption = 0 | 150 | 350;
export type AutoSaveIntervalOption = 1 | 3 | 5 | 0;

export type KeybindAction =
  | 'nextTurn'
  | 'panUp'
  | 'panDown'
  | 'panLeft'
  | 'panRight'
  | 'fullscreen'
  | 'toggleHud'
  | 'mapPolitical'
  | 'mapEconomic'
  | 'mapMilitary';

export interface DisplaySettings {
  fullscreen: boolean;
  uiScale: UiScaleOption;
  resolutionScale: ResolutionScaleOption;
  fpsCap: FpsCapOption;
  pauseWhenHidden: boolean;
  colorblindMode: ColorblindMode;
  highContrast: boolean;
  unitSystem: UnitSystem;
  temperatureUnit: TemperatureUnit;
}

export interface GraphicsSettings {
  preset: QualityPreset;
  antialias: boolean;
  shadows: ShadowQuality;
  uiBlurEffects: boolean;
  mapAnimations: MapAnimationLevel;
  particles: ParticleLevel;
  lodBias: LodBiasLevel;
  reducedMotion: boolean;
}

export interface AudioChannelSetting {
  volume: number; // 0..100
  muted: boolean;
}

export interface AudioSettings {
  channels: Record<AudioChannelKey, AudioChannelSetting>;
  dynamicDefconAudio: boolean;
  spatialStereo: boolean;
  muteOnBlur: boolean;
  compressorEnabled: boolean;
}

export type KeybindMap = Record<KeybindAction, string>;

export interface SystemSettings {
  cameraSmoothing: boolean;
  zoomSensitivity: number; // 0.5..2.0
  keybinds: KeybindMap;
  tooltipDelayMs: TooltipDelayOption;
  showPerfOverlay: boolean;
  autoSaveIntervalTurns: AutoSaveIntervalOption;
  haptics: boolean;
}

export interface EngineSettings {
  version: 1;
  display: DisplaySettings;
  graphics: GraphicsSettings;
  audio: AudioSettings;
  system: SystemSettings;
}

export interface HardwareProfile {
  cores: number;
  dpr: number;
  deviceMemoryGb: number | null;
  webglVersion: 0 | 1 | 2;
  rendererLabel: string;
  maxTextureSize: number;
  isSoftwareRenderer: boolean;
  prefersReducedMotion: boolean;
  recommendedPreset: RecommendedQualityPreset;
}

export const UI_SCALE_OPTIONS: readonly UiScaleOption[] = [0.85, 0.9, 1, 1.1, 1.2, 1.3];
export const RESOLUTION_SCALE_OPTIONS: readonly ResolutionScaleOption[] = [0.75, 1, 1.25, 1.5, 2];
export const FPS_CAP_OPTIONS: readonly FpsCapOption[] = [30, 60, 120, 0];
export const UNIT_SYSTEM_OPTIONS: readonly UnitSystem[] = ['metric', 'imperial', 'nautical'];
export const TEMPERATURE_UNIT_OPTIONS: readonly TemperatureUnit[] = ['celsius', 'fahrenheit'];
export const TOOLTIP_DELAY_OPTIONS: readonly TooltipDelayOption[] = [0, 150, 350];
export const AUTOSAVE_INTERVAL_OPTIONS: readonly AutoSaveIntervalOption[] = [1, 3, 5, 0];

export interface PlayerCountryRef {
  iso: string;
  countryName: string;
  cityName: string;
  lon: number;
  lat: number;
  defaultUnit: UnitSystem;
}

const TIMEZONE_COUNTRY_TABLE: Record<string, PlayerCountryRef> = {
  'Europe/Paris': { iso: 'FR', countryName: 'France', cityName: 'Paris', lon: 2.35, lat: 48.86, defaultUnit: 'metric' },
  'Europe/Brussels': { iso: 'BE', countryName: 'Belgique', cityName: 'Bruxelles', lon: 4.35, lat: 50.85, defaultUnit: 'metric' },
  'Europe/Zurich': { iso: 'CH', countryName: 'Suisse', cityName: 'Zurich', lon: 8.54, lat: 47.37, defaultUnit: 'metric' },
  'Europe/Luxembourg': { iso: 'LU', countryName: 'Luxembourg', cityName: 'Luxembourg', lon: 6.13, lat: 49.61, defaultUnit: 'metric' },
  'Europe/Monaco': { iso: 'MC', countryName: 'Monaco', cityName: 'Monaco', lon: 7.42, lat: 43.73, defaultUnit: 'metric' },
  'Europe/London': { iso: 'GB', countryName: 'Royaume-Uni', cityName: 'Londres', lon: -0.12, lat: 51.51, defaultUnit: 'imperial' },
  'Europe/Dublin': { iso: 'IE', countryName: 'Irlande', cityName: 'Dublin', lon: -6.26, lat: 53.35, defaultUnit: 'metric' },
  'Europe/Berlin': { iso: 'DE', countryName: 'Allemagne', cityName: 'Berlin', lon: 13.4, lat: 52.52, defaultUnit: 'metric' },
  'Europe/Madrid': { iso: 'ES', countryName: 'Espagne', cityName: 'Madrid', lon: -3.7, lat: 40.42, defaultUnit: 'metric' },
  'Europe/Rome': { iso: 'IT', countryName: 'Italie', cityName: 'Rome', lon: 12.5, lat: 41.9, defaultUnit: 'metric' },
  'Europe/Lisbon': { iso: 'PT', countryName: 'Portugal', cityName: 'Lisbonne', lon: -9.14, lat: 38.72, defaultUnit: 'metric' },
  'Europe/Amsterdam': { iso: 'NL', countryName: 'Pays-Bas', cityName: 'Amsterdam', lon: 4.9, lat: 52.37, defaultUnit: 'metric' },
  'Europe/Vienna': { iso: 'AT', countryName: 'Autriche', cityName: 'Vienne', lon: 16.37, lat: 48.21, defaultUnit: 'metric' },
  'Europe/Warsaw': { iso: 'PL', countryName: 'Pologne', cityName: 'Varsovie', lon: 21.01, lat: 52.23, defaultUnit: 'metric' },
  'Europe/Prague': { iso: 'CZ', countryName: 'Tchéquie', cityName: 'Prague', lon: 14.43, lat: 50.08, defaultUnit: 'metric' },
  'Europe/Stockholm': { iso: 'SE', countryName: 'Suède', cityName: 'Stockholm', lon: 18.07, lat: 59.33, defaultUnit: 'metric' },
  'Europe/Oslo': { iso: 'NO', countryName: 'Norvège', cityName: 'Oslo', lon: 10.75, lat: 59.91, defaultUnit: 'metric' },
  'Europe/Helsinki': { iso: 'FI', countryName: 'Finlande', cityName: 'Helsinki', lon: 24.94, lat: 60.17, defaultUnit: 'metric' },
  'Europe/Copenhagen': { iso: 'DK', countryName: 'Danemark', cityName: 'Copenhague', lon: 12.57, lat: 55.68, defaultUnit: 'metric' },
  'Europe/Athens': { iso: 'GR', countryName: 'Grèce', cityName: 'Athènes', lon: 23.73, lat: 37.98, defaultUnit: 'metric' },
  'Europe/Bucharest': { iso: 'RO', countryName: 'Roumanie', cityName: 'Bucarest', lon: 26.1, lat: 44.43, defaultUnit: 'metric' },
  'Europe/Budapest': { iso: 'HU', countryName: 'Hongrie', cityName: 'Budapest', lon: 19.04, lat: 47.5, defaultUnit: 'metric' },
  'Europe/Istanbul': { iso: 'TR', countryName: 'Turquie', cityName: 'Istanbul', lon: 28.97, lat: 41.01, defaultUnit: 'metric' },
  'Europe/Kyiv': { iso: 'UA', countryName: 'Ukraine', cityName: 'Kiev', lon: 30.52, lat: 50.45, defaultUnit: 'metric' },
  'Europe/Kiev': { iso: 'UA', countryName: 'Ukraine', cityName: 'Kiev', lon: 30.52, lat: 50.45, defaultUnit: 'metric' },
  'Europe/Moscow': { iso: 'RU', countryName: 'Russie', cityName: 'Moscou', lon: 37.62, lat: 55.75, defaultUnit: 'metric' },
  'America/Toronto': { iso: 'CA', countryName: 'Canada', cityName: 'Toronto', lon: -79.38, lat: 43.65, defaultUnit: 'metric' },
  'America/Montreal': { iso: 'CA', countryName: 'Canada', cityName: 'Montréal', lon: -73.57, lat: 45.5, defaultUnit: 'metric' },
  'America/Vancouver': { iso: 'CA', countryName: 'Canada', cityName: 'Vancouver', lon: -123.12, lat: 49.28, defaultUnit: 'metric' },
  'America/Edmonton': { iso: 'CA', countryName: 'Canada', cityName: 'Edmonton', lon: -113.49, lat: 53.54, defaultUnit: 'metric' },
  'America/Halifax': { iso: 'CA', countryName: 'Canada', cityName: 'Halifax', lon: -63.57, lat: 44.65, defaultUnit: 'metric' },
  'America/New_York': { iso: 'US', countryName: 'États-Unis', cityName: 'New York', lon: -74.01, lat: 40.71, defaultUnit: 'imperial' },
  'America/Chicago': { iso: 'US', countryName: 'États-Unis', cityName: 'Chicago', lon: -87.63, lat: 41.88, defaultUnit: 'imperial' },
  'America/Denver': { iso: 'US', countryName: 'États-Unis', cityName: 'Denver', lon: -104.99, lat: 39.74, defaultUnit: 'imperial' },
  'America/Los_Angeles': { iso: 'US', countryName: 'États-Unis', cityName: 'Los Angeles', lon: -118.24, lat: 34.05, defaultUnit: 'imperial' },
  'America/Phoenix': { iso: 'US', countryName: 'États-Unis', cityName: 'Phoenix', lon: -112.07, lat: 33.45, defaultUnit: 'imperial' },
  'America/Detroit': { iso: 'US', countryName: 'États-Unis', cityName: 'Détroit', lon: -83.05, lat: 42.33, defaultUnit: 'imperial' },
  'Pacific/Honolulu': { iso: 'US', countryName: 'États-Unis', cityName: 'Honolulu', lon: -157.86, lat: 21.31, defaultUnit: 'imperial' },
  'America/Anchorage': { iso: 'US', countryName: 'États-Unis', cityName: 'Anchorage', lon: -149.9, lat: 61.22, defaultUnit: 'imperial' },
  'America/Mexico_City': { iso: 'MX', countryName: 'Mexique', cityName: 'Mexico', lon: -99.13, lat: 19.43, defaultUnit: 'metric' },
  'America/Sao_Paulo': { iso: 'BR', countryName: 'Brésil', cityName: 'São Paulo', lon: -46.63, lat: -23.55, defaultUnit: 'metric' },
  'America/Argentina/Buenos_Aires': { iso: 'AR', countryName: 'Argentine', cityName: 'Buenos Aires', lon: -58.38, lat: -34.6, defaultUnit: 'metric' },
  'America/Bogota': { iso: 'CO', countryName: 'Colombie', cityName: 'Bogota', lon: -74.07, lat: 4.71, defaultUnit: 'metric' },
  'America/Santiago': { iso: 'CL', countryName: 'Chili', cityName: 'Santiago', lon: -70.65, lat: -33.45, defaultUnit: 'metric' },
  'America/Lima': { iso: 'PE', countryName: 'Pérou', cityName: 'Lima', lon: -77.04, lat: -12.05, defaultUnit: 'metric' },
  'America/Martinique': { iso: 'FR', countryName: 'France (Martinique)', cityName: 'Fort-de-France', lon: -61.07, lat: 14.61, defaultUnit: 'metric' },
  'America/Guadeloupe': { iso: 'FR', countryName: 'France (Guadeloupe)', cityName: 'Pointe-à-Pitre', lon: -61.53, lat: 16.24, defaultUnit: 'metric' },
  'America/Cayenne': { iso: 'FR', countryName: 'France (Guyane)', cityName: 'Cayenne', lon: -52.33, lat: 4.92, defaultUnit: 'metric' },
  'Indian/Reunion': { iso: 'FR', countryName: 'France (La Réunion)', cityName: 'Saint-Denis', lon: 55.45, lat: -20.88, defaultUnit: 'metric' },
  'Pacific/Noumea': { iso: 'FR', countryName: 'Nouvelle-Calédonie', cityName: 'Nouméa', lon: 166.46, lat: -22.28, defaultUnit: 'metric' },
  'Pacific/Tahiti': { iso: 'FR', countryName: 'Polynésie française', cityName: 'Papeete', lon: -149.56, lat: -17.54, defaultUnit: 'metric' },
  'Africa/Casablanca': { iso: 'MA', countryName: 'Maroc', cityName: 'Casablanca', lon: -7.6, lat: 33.57, defaultUnit: 'metric' },
  'Africa/Algiers': { iso: 'DZ', countryName: 'Algérie', cityName: 'Alger', lon: 3.05, lat: 36.75, defaultUnit: 'metric' },
  'Africa/Tunis': { iso: 'TN', countryName: 'Tunisie', cityName: 'Tunis', lon: 10.18, lat: 36.8, defaultUnit: 'metric' },
  'Africa/Dakar': { iso: 'SN', countryName: 'Sénégal', cityName: 'Dakar', lon: -17.44, lat: 14.72, defaultUnit: 'metric' },
  'Africa/Abidjan': { iso: 'CI', countryName: 'Côte d’Ivoire', cityName: 'Abidjan', lon: -4.03, lat: 5.36, defaultUnit: 'metric' },
  'Africa/Douala': { iso: 'CM', countryName: 'Cameroun', cityName: 'Douala', lon: 9.7, lat: 4.05, defaultUnit: 'metric' },
  'Africa/Kinshasa': { iso: 'CD', countryName: 'RD Congo', cityName: 'Kinshasa', lon: 15.27, lat: -4.44, defaultUnit: 'metric' },
  'Africa/Lagos': { iso: 'NG', countryName: 'Nigeria', cityName: 'Lagos', lon: 3.38, lat: 6.52, defaultUnit: 'metric' },
  'Africa/Cairo': { iso: 'EG', countryName: 'Égypte', cityName: 'Le Caire', lon: 31.24, lat: 30.04, defaultUnit: 'metric' },
  'Africa/Johannesburg': { iso: 'ZA', countryName: 'Afrique du Sud', cityName: 'Johannesburg', lon: 28.05, lat: -26.2, defaultUnit: 'metric' },
  'Africa/Nairobi': { iso: 'KE', countryName: 'Kenya', cityName: 'Nairobi', lon: 36.82, lat: -1.29, defaultUnit: 'metric' },
  'Asia/Dubai': { iso: 'AE', countryName: 'Émirats arabes unis', cityName: 'Dubaï', lon: 55.27, lat: 25.2, defaultUnit: 'metric' },
  'Asia/Riyadh': { iso: 'SA', countryName: 'Arabie saoudite', cityName: 'Riyad', lon: 46.68, lat: 24.71, defaultUnit: 'metric' },
  'Asia/Jerusalem': { iso: 'IL', countryName: 'Israël', cityName: 'Jérusalem', lon: 35.21, lat: 31.77, defaultUnit: 'metric' },
  'Asia/Tehran': { iso: 'IR', countryName: 'Iran', cityName: 'Téhéran', lon: 51.39, lat: 35.69, defaultUnit: 'metric' },
  'Asia/Kolkata': { iso: 'IN', countryName: 'Inde', cityName: 'New Delhi', lon: 77.21, lat: 28.61, defaultUnit: 'metric' },
  'Asia/Karachi': { iso: 'PK', countryName: 'Pakistan', cityName: 'Karachi', lon: 67.0, lat: 24.86, defaultUnit: 'metric' },
  'Asia/Bangkok': { iso: 'TH', countryName: 'Thaïlande', cityName: 'Bangkok', lon: 100.5, lat: 13.75, defaultUnit: 'metric' },
  'Asia/Ho_Chi_Minh': { iso: 'VN', countryName: 'Viêt Nam', cityName: 'Hô Chi Minh', lon: 106.66, lat: 10.78, defaultUnit: 'metric' },
  'Asia/Singapore': { iso: 'SG', countryName: 'Singapour', cityName: 'Singapour', lon: 103.82, lat: 1.35, defaultUnit: 'metric' },
  'Asia/Jakarta': { iso: 'ID', countryName: 'Indonésie', cityName: 'Jakarta', lon: 106.85, lat: -6.21, defaultUnit: 'metric' },
  'Asia/Manila': { iso: 'PH', countryName: 'Philippines', cityName: 'Manille', lon: 120.98, lat: 14.6, defaultUnit: 'metric' },
  'Asia/Shanghai': { iso: 'CN', countryName: 'Chine', cityName: 'Pékin', lon: 116.4, lat: 39.9, defaultUnit: 'metric' },
  'Asia/Hong_Kong': { iso: 'HK', countryName: 'Hong Kong', cityName: 'Hong Kong', lon: 114.17, lat: 22.32, defaultUnit: 'metric' },
  'Asia/Taipei': { iso: 'TW', countryName: 'Taïwan', cityName: 'Taipei', lon: 121.56, lat: 25.03, defaultUnit: 'metric' },
  'Asia/Seoul': { iso: 'KR', countryName: 'Corée du Sud', cityName: 'Séoul', lon: 126.98, lat: 37.57, defaultUnit: 'metric' },
  'Asia/Tokyo': { iso: 'JP', countryName: 'Japon', cityName: 'Tokyo', lon: 139.69, lat: 35.69, defaultUnit: 'metric' },
  'Australia/Sydney': { iso: 'AU', countryName: 'Australie', cityName: 'Sydney', lon: 151.21, lat: -33.87, defaultUnit: 'metric' },
  'Australia/Melbourne': { iso: 'AU', countryName: 'Australie', cityName: 'Melbourne', lon: 144.96, lat: -37.81, defaultUnit: 'metric' },
  'Australia/Perth': { iso: 'AU', countryName: 'Australie', cityName: 'Perth', lon: 115.86, lat: -31.95, defaultUnit: 'metric' },
  'Pacific/Auckland': { iso: 'NZ', countryName: 'Nouvelle-Zélande', cityName: 'Auckland', lon: 174.76, lat: -36.85, defaultUnit: 'metric' },
  'US/Eastern': { iso: 'US', countryName: 'États-Unis', cityName: 'New York', lon: -74.01, lat: 40.71, defaultUnit: 'imperial' },
  'US/Central': { iso: 'US', countryName: 'États-Unis', cityName: 'Chicago', lon: -87.63, lat: 41.88, defaultUnit: 'imperial' },
  'US/Mountain': { iso: 'US', countryName: 'États-Unis', cityName: 'Denver', lon: -104.99, lat: 39.74, defaultUnit: 'imperial' },
  'US/Pacific': { iso: 'US', countryName: 'États-Unis', cityName: 'Los Angeles', lon: -118.24, lat: 34.05, defaultUnit: 'imperial' },
  'Canada/Eastern': { iso: 'CA', countryName: 'Canada', cityName: 'Toronto', lon: -79.38, lat: 43.65, defaultUnit: 'metric' },
  'Asia/Calcutta': { iso: 'IN', countryName: 'Inde', cityName: 'New Delhi', lon: 77.21, lat: 28.61, defaultUnit: 'metric' },
  'Asia/Saigon': { iso: 'VN', countryName: 'Viêt Nam', cityName: 'Hô Chi Minh', lon: 106.66, lat: 10.78, defaultUnit: 'metric' },
};

const REGION_CODE_FALLBACK: Record<string, PlayerCountryRef> = {
  FR: TIMEZONE_COUNTRY_TABLE['Europe/Paris'],
  BE: TIMEZONE_COUNTRY_TABLE['Europe/Brussels'],
  CH: TIMEZONE_COUNTRY_TABLE['Europe/Zurich'],
  CA: TIMEZONE_COUNTRY_TABLE['America/Montreal'],
  US: TIMEZONE_COUNTRY_TABLE['America/New_York'],
  GB: TIMEZONE_COUNTRY_TABLE['Europe/London'],
  DE: TIMEZONE_COUNTRY_TABLE['Europe/Berlin'],
  ES: TIMEZONE_COUNTRY_TABLE['Europe/Madrid'],
  IT: TIMEZONE_COUNTRY_TABLE['Europe/Rome'],
  PT: TIMEZONE_COUNTRY_TABLE['Europe/Lisbon'],
  MA: TIMEZONE_COUNTRY_TABLE['Africa/Casablanca'],
  DZ: TIMEZONE_COUNTRY_TABLE['Africa/Algiers'],
  TN: TIMEZONE_COUNTRY_TABLE['Africa/Tunis'],
  SN: TIMEZONE_COUNTRY_TABLE['Africa/Dakar'],
  CI: TIMEZONE_COUNTRY_TABLE['Africa/Abidjan'],
  JP: TIMEZONE_COUNTRY_TABLE['Asia/Tokyo'],
  KR: TIMEZONE_COUNTRY_TABLE['Asia/Seoul'],
  CN: TIMEZONE_COUNTRY_TABLE['Asia/Shanghai'],
  BR: TIMEZONE_COUNTRY_TABLE['America/Sao_Paulo'],
  AU: TIMEZONE_COUNTRY_TABLE['Australia/Sydney'],
};

let cachedPlayerCountryRef: PlayerCountryRef | null = null;

export function detectPlayerCountryRef(): PlayerCountryRef {
  if (cachedPlayerCountryRef) return cachedPlayerCountryRef;

  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_COUNTRY_TABLE[tz]) {
      cachedPlayerCountryRef = TIMEZONE_COUNTRY_TABLE[tz];
      return cachedPlayerCountryRef;
    }
  } catch {
    // Fallback below
  }

  try {
    const langs =
      typeof navigator !== 'undefined'
        ? [navigator.language, ...(navigator.languages || [])].filter(Boolean)
        : [];
    for (const raw of langs) {
      const parts = String(raw).replace('_', '-').split('-');
      const region = parts.length > 1 ? parts[parts.length - 1].toUpperCase() : '';
      if (region && REGION_CODE_FALLBACK[region]) {
        cachedPlayerCountryRef = REGION_CODE_FALLBACK[region];
        return cachedPlayerCountryRef;
      }
    }
  } catch {
    // Fallback below
  }

  // Fallback from UTC offset -> approximate solar longitude
  const offsetMin = new Date().getTimezoneOffset();
  const estLon = Math.max(-180, Math.min(180, Math.round((-offsetMin / 60) * 15)));
  const absMin = Math.abs(offsetMin);
  const offH = Math.floor(absMin / 60);
  const offM = absMin % 60;
  const utcLabel = `UTC${offsetMin <= 0 ? '+' : '-'}${offH}${offM ? `:${String(offM).padStart(2, '0')}` : ''}`;
  cachedPlayerCountryRef = {
    iso: 'LOC',
    countryName: 'Zone locale',
    cityName: utcLabel,
    lon: estLon,
    lat: 45,
    defaultUnit: 'metric',
  };
  return cachedPlayerCountryRef;
}

export function getDefaultTemperatureUnit(ref: PlayerCountryRef = detectPlayerCountryRef()): TemperatureUnit {
  return ref.iso === 'US' ? 'fahrenheit' : 'celsius';
}

export function formatDistanceByUnit(km: number, unit: UnitSystem): string {
  if (!Number.isFinite(km)) return '—';
  if (unit === 'imperial') {
    const mi = km * 0.621371;
    return `${Math.round(mi).toLocaleString('fr-FR')} mi`;
  }
  if (unit === 'nautical') {
    const nm = km * 0.539957;
    return `${Math.round(nm).toLocaleString('fr-FR')} NM`;
  }
  return `${Math.round(km).toLocaleString('fr-FR')} km`;
}

export function formatSpeedByUnit(kmh: number, unit: UnitSystem): string {
  if (!Number.isFinite(kmh)) return '—';
  if (unit === 'imperial') {
    return `${Math.round(kmh * 0.621371).toLocaleString('fr-FR')} mph`;
  }
  if (unit === 'nautical') {
    return `${Math.round(kmh * 0.539957).toLocaleString('fr-FR')} kt`;
  }
  return `${Math.round(kmh).toLocaleString('fr-FR')} km/h`;
}

export function formatTemperatureByUnit(
  celsius: number,
  unit: TemperatureUnit,
  decimals = 0
): string {
  if (!Number.isFinite(celsius)) return '—';
  const val = unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius;
  const suffix = unit === 'fahrenheit' ? '°F' : '°C';
  if (decimals > 0) {
    return `${val.toFixed(decimals).replace('.', ',')} ${suffix}`;
  }
  return `${Math.round(val)} ${suffix}`;
}

export const DEFAULT_KEYBINDS: KeybindMap = {
  nextTurn: 'Space',
  panUp: 'KeyW',
  panDown: 'KeyS',
  panLeft: 'KeyA',
  panRight: 'KeyD',
  fullscreen: 'F11',
  toggleHud: 'KeyV',
  mapPolitical: 'Digit1',
  mapEconomic: 'Digit2',
  mapMilitary: 'Digit3',
};

export const KEYBIND_LABELS: Record<KeybindAction, string> = {
  nextTurn: 'Tour suivant',
  panUp: 'Déplacer carte (Haut)',
  panDown: 'Déplacer carte (Bas)',
  panLeft: 'Déplacer carte (Gauche)',
  panRight: 'Déplacer carte (Droite)',
  fullscreen: 'Plein écran',
  toggleHud: 'Vue épurée (Masquer HUD)',
  mapPolitical: 'Filtre carte Politique',
  mapEconomic: 'Filtre carte Économique / Dette',
  mapMilitary: 'Filtre carte Militaire / Tactique',
};

export const QUALITY_PRESET_SPECS: Record<
  RecommendedQualityPreset,
  {
    label: string;
    shortDesc: string;
    resolutionScale: ResolutionScaleOption;
    fpsCap: FpsCapOption;
    graphics: Omit<GraphicsSettings, 'preset' | 'reducedMotion'>;
  }
> = {
  low: {
    label: 'Éco',
    shortDesc: 'Autonomie & compatibilité maximale',
    resolutionScale: 1,
    fpsCap: 30,
    graphics: {
      antialias: false,
      shadows: 'off',
      uiBlurEffects: false,
      mapAnimations: 'off',
      particles: 'off',
      lodBias: 'low',
    },
  },
  medium: {
    label: 'Moyen',
    shortDesc: 'Équilibre fluidité et netteté',
    resolutionScale: 1.5,
    fpsCap: 60,
    graphics: {
      antialias: true,
      shadows: 'simple',
      uiBlurEffects: false,
      mapAnimations: 'essential',
      particles: 'low',
      lodBias: 'normal',
    },
  },
  high: {
    label: 'Élevé',
    shortDesc: 'Rendu haute netteté recommandé',
    resolutionScale: 2,
    fpsCap: 60,
    graphics: {
      antialias: true,
      shadows: 'simple',
      uiBlurEffects: true,
      mapAnimations: 'full',
      particles: 'high',
      lodBias: 'normal',
    },
  },
  ultra: {
    label: 'Ultra',
    shortDesc: 'Finesse maximale, ombres dynamiques & LOD étendu',
    resolutionScale: 2,
    fpsCap: 0,
    graphics: {
      antialias: true,
      shadows: 'dynamic',
      uiBlurEffects: true,
      mapAnimations: 'full',
      particles: 'high',
      lodBias: 'high',
    },
  },
};

let cachedHardwareProfile: HardwareProfile | null = null;

function probeWebGLInfo(): {
  webglVersion: 0 | 1 | 2;
  rendererLabel: string;
  maxTextureSize: number;
  isSoftwareRenderer: boolean;
} {
  if (typeof document === 'undefined') {
    return {
      webglVersion: 0,
      rendererLabel: 'Inconnu',
      maxTextureSize: 2048,
      isSoftwareRenderer: false,
    };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    const gl = gl2 || canvas.getContext('webgl');
    if (!gl) {
      return {
        webglVersion: 0,
        rendererLabel: 'Canvas 2D uniquement',
        maxTextureSize: 2048,
        isSoftwareRenderer: true,
      };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rawRenderer = ext
      ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
      : String(gl.getParameter(gl.RENDERER) || '');
    const maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
    const isSoftwareRenderer =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Microsoft Basic/i.test(rawRenderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      webglVersion: gl2 ? 2 : 1,
      rendererLabel: rawRenderer.trim() || (gl2 ? 'WebGL 2.0' : 'WebGL 1.0'),
      maxTextureSize,
      isSoftwareRenderer,
    };
  } catch {
    return {
      webglVersion: 0,
      rendererLabel: 'Non détecté',
      maxTextureSize: 2048,
      isSoftwareRenderer: false,
    };
  }
}

export function detectHardwareProfile(forceRefresh = false): HardwareProfile {
  if (cachedHardwareProfile && !forceRefresh) return cachedHardwareProfile;

  const cores =
    typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
      ? Math.max(1, navigator.hardwareConcurrency)
      : 4;
  const dpr =
    typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number'
      ? Math.max(1, Math.min(4, window.devicePixelRatio))
      : 1;
  const navWithMem = typeof navigator !== 'undefined' ? (navigator as Navigator & { deviceMemory?: number }) : null;
  const deviceMemoryGb =
    navWithMem && typeof navWithMem.deviceMemory === 'number' ? navWithMem.deviceMemory : null;
  const prefersReducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  const glInfo = probeWebGLInfo();

  let score = 0;
  if (cores >= 12) score += 3;
  else if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;

  if (deviceMemoryGb !== null) {
    if (deviceMemoryGb >= 8) score += 2;
    else if (deviceMemoryGb >= 4) score += 1;
    else score -= 2;
  } else {
    score += 1;
  }

  if (glInfo.webglVersion === 2 && !glInfo.isSoftwareRenderer) score += 2;
  else if (glInfo.webglVersion === 1 && !glInfo.isSoftwareRenderer) score += 1;
  else score -= 3;

  if (glInfo.maxTextureSize >= 8192 && !glInfo.isSoftwareRenderer) score += 1;
  if (dpr >= 2 && cores <= 4) score -= 1;

  let recommendedPreset: RecommendedQualityPreset = 'medium';
  if (glInfo.isSoftwareRenderer || glInfo.webglVersion === 0 || score <= 1) {
    recommendedPreset = 'low';
  } else if (score <= 3) {
    recommendedPreset = 'medium';
  } else if (score <= 6) {
    recommendedPreset = 'high';
  } else {
    recommendedPreset = 'ultra';
  }

  cachedHardwareProfile = {
    cores,
    dpr,
    deviceMemoryGb,
    webglVersion: glInfo.webglVersion,
    rendererLabel: glInfo.rendererLabel,
    maxTextureSize: glInfo.maxTextureSize,
    isSoftwareRenderer: glInfo.isSoftwareRenderer,
    prefersReducedMotion,
    recommendedPreset,
  };
  return cachedHardwareProfile;
}

export function detectRecommendedPreset(): RecommendedQualityPreset {
  return detectHardwareProfile().recommendedPreset;
}

export function createDefaultEngineSettings(
  presetOverride?: RecommendedQualityPreset
): EngineSettings {
  const hw = detectHardwareProfile();
  const preset = presetOverride ?? hw.recommendedPreset;
  const spec = QUALITY_PRESET_SPECS[preset];
  const reducedMotion = hw.prefersReducedMotion;

  return {
    version: 1,
    display: {
      fullscreen:
        typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
      uiScale: 1,
      resolutionScale: spec.resolutionScale,
      fpsCap: spec.fpsCap,
      pauseWhenHidden: true,
      colorblindMode: 'none',
      highContrast: false,
      unitSystem: detectPlayerCountryRef().defaultUnit,
      temperatureUnit: getDefaultTemperatureUnit(),
    },
    graphics: {
      preset,
      antialias: spec.graphics.antialias,
      shadows: spec.graphics.shadows,
      uiBlurEffects: spec.graphics.uiBlurEffects,
      mapAnimations: reducedMotion ? 'essential' : spec.graphics.mapAnimations,
      particles: reducedMotion ? 'low' : spec.graphics.particles,
      lodBias: spec.graphics.lodBias,
      reducedMotion,
    },
    audio: {
      channels: {
        master: { volume: 85, muted: false },
        ambient: { volume: 55, muted: false },
        ui: { volume: 80, muted: false },
        alerts: { volume: 90, muted: false },
        ideology: { volume: 75, muted: false },
      },
      dynamicDefconAudio: true,
      spatialStereo: true,
      muteOnBlur: false,
      compressorEnabled: true,
    },
    system: {
      cameraSmoothing: !reducedMotion,
      zoomSensitivity: 1.0,
      keybinds: { ...DEFAULT_KEYBINDS },
      tooltipDelayMs: 150,
      showPerfOverlay: false,
      autoSaveIntervalTurns: 1,
      haptics: !reducedMotion,
    },
  };
}

export function applyQualityPreset(
  current: EngineSettings,
  preset: RecommendedQualityPreset
): EngineSettings {
  const spec = QUALITY_PRESET_SPECS[preset];
  return {
    ...current,
    display: {
      ...current.display,
      resolutionScale: spec.resolutionScale,
      fpsCap: spec.fpsCap,
    },
    graphics: {
      ...current.graphics,
      preset,
      antialias: spec.graphics.antialias,
      shadows: spec.graphics.shadows,
      uiBlurEffects: spec.graphics.uiBlurEffects,
      mapAnimations: current.graphics.reducedMotion && spec.graphics.mapAnimations === 'full'
        ? 'essential'
        : spec.graphics.mapAnimations,
      particles: spec.graphics.particles,
      lodBias: spec.graphics.lodBias,
    },
  };
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function pickFrom<T>(val: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(val as T) ? (val as T) : fallback;
}

export function sanitizeEngineSettings(raw: unknown): EngineSettings {
  const base = createDefaultEngineSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }
  const src = raw as Record<string, unknown>;
  const d = (src.display && typeof src.display === 'object' ? src.display : {}) as Record<string, unknown>;
  const g = (src.graphics && typeof src.graphics === 'object' ? src.graphics : {}) as Record<string, unknown>;
  const a = (src.audio && typeof src.audio === 'object' ? src.audio : {}) as Record<string, unknown>;
  const s = (src.system && typeof src.system === 'object' ? src.system : {}) as Record<string, unknown>;

  const rawChannels = (a.channels && typeof a.channels === 'object' ? a.channels : {}) as Record<
    string,
    unknown
  >;
  const channels = {} as Record<AudioChannelKey, AudioChannelSetting>;
  (['master', 'ambient', 'ui', 'alerts', 'ideology'] as const).forEach((ch) => {
    const cObj = (rawChannels[ch] && typeof rawChannels[ch] === 'object'
      ? rawChannels[ch]
      : {}) as Record<string, unknown>;
    channels[ch] = {
      volume: Math.round(clampNumber(cObj.volume, 0, 100, base.audio.channels[ch].volume)),
      muted: typeof cObj.muted === 'boolean' ? cObj.muted : base.audio.channels[ch].muted,
    };
  });

  const rawKeybinds = (s.keybinds && typeof s.keybinds === 'object' ? s.keybinds : {}) as Record<
    string,
    unknown
  >;
  const keybinds: KeybindMap = { ...DEFAULT_KEYBINDS };
  (Object.keys(DEFAULT_KEYBINDS) as KeybindAction[]).forEach((action) => {
    const val = rawKeybinds[action];
    if (typeof val === 'string' && val.trim().length > 0 && val.trim().length <= 24) {
      keybinds[action] = val.trim();
    }
  });

  return {
    version: 1,
    display: {
      fullscreen: typeof d.fullscreen === 'boolean' ? d.fullscreen : false,
      uiScale: pickFrom(d.uiScale, UI_SCALE_OPTIONS, base.display.uiScale),
      resolutionScale: pickFrom(
        d.resolutionScale,
        RESOLUTION_SCALE_OPTIONS,
        base.display.resolutionScale
      ),
      fpsCap: pickFrom(d.fpsCap, FPS_CAP_OPTIONS, base.display.fpsCap),
      pauseWhenHidden:
        typeof d.pauseWhenHidden === 'boolean' ? d.pauseWhenHidden : base.display.pauseWhenHidden,
      colorblindMode: pickFrom(
        d.colorblindMode,
        ['none', 'protanopia', 'deuteranopia', 'tritanopia'] as const,
        base.display.colorblindMode
      ),
      highContrast:
        typeof d.highContrast === 'boolean' ? d.highContrast : base.display.highContrast,
      unitSystem: pickFrom(d.unitSystem, UNIT_SYSTEM_OPTIONS, base.display.unitSystem),
      temperatureUnit: pickFrom(
        d.temperatureUnit,
        TEMPERATURE_UNIT_OPTIONS,
        base.display.temperatureUnit
      ),
    },
    graphics: {
      preset: pickFrom(
        g.preset,
        ['low', 'medium', 'high', 'ultra', 'custom'] as const,
        base.graphics.preset
      ),
      antialias: typeof g.antialias === 'boolean' ? g.antialias : base.graphics.antialias,
      shadows: pickFrom(g.shadows, ['off', 'simple', 'dynamic'] as const, base.graphics.shadows),
      uiBlurEffects:
        typeof g.uiBlurEffects === 'boolean' ? g.uiBlurEffects : base.graphics.uiBlurEffects,
      mapAnimations: pickFrom(
        g.mapAnimations,
        ['off', 'essential', 'full'] as const,
        base.graphics.mapAnimations
      ),
      particles: pickFrom(g.particles, ['off', 'low', 'high'] as const, base.graphics.particles),
      lodBias: pickFrom(g.lodBias, ['low', 'normal', 'high'] as const, base.graphics.lodBias),
      reducedMotion:
        typeof g.reducedMotion === 'boolean' ? g.reducedMotion : base.graphics.reducedMotion,
    },
    audio: {
      channels,
      dynamicDefconAudio:
        typeof a.dynamicDefconAudio === 'boolean'
          ? a.dynamicDefconAudio
          : base.audio.dynamicDefconAudio,
      spatialStereo:
        typeof a.spatialStereo === 'boolean' ? a.spatialStereo : base.audio.spatialStereo,
      muteOnBlur: typeof a.muteOnBlur === 'boolean' ? a.muteOnBlur : base.audio.muteOnBlur,
      compressorEnabled:
        typeof a.compressorEnabled === 'boolean'
          ? a.compressorEnabled
          : base.audio.compressorEnabled,
    },
    system: {
      cameraSmoothing:
        typeof s.cameraSmoothing === 'boolean' ? s.cameraSmoothing : base.system.cameraSmoothing,
      zoomSensitivity:
        Math.round(clampNumber(s.zoomSensitivity, 0.5, 2.0, base.system.zoomSensitivity) * 20) / 20,
      keybinds,
      tooltipDelayMs: pickFrom(
        s.tooltipDelayMs,
        TOOLTIP_DELAY_OPTIONS,
        base.system.tooltipDelayMs
      ),
      showPerfOverlay:
        typeof s.showPerfOverlay === 'boolean' ? s.showPerfOverlay : base.system.showPerfOverlay,
      autoSaveIntervalTurns: pickFrom(
        s.autoSaveIntervalTurns,
        AUTOSAVE_INTERVAL_OPTIONS,
        base.system.autoSaveIntervalTurns
      ),
      haptics: typeof s.haptics === 'boolean' ? s.haptics : base.system.haptics,
    },
  };
}

export function loadEngineSettings(): EngineSettings {
  if (typeof localStorage === 'undefined') {
    return createDefaultEngineSettings();
  }
  try {
    const raw = localStorage.getItem(ENGINE_SETTINGS_STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultEngineSettings();
      saveEngineSettings(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw, (k, v) => (DANGEROUS_KEYS.has(k) ? undefined : v));
    return sanitizeEngineSettings(parsed);
  } catch {
    return createDefaultEngineSettings();
  }
}

export function saveEngineSettings(settings: EngineSettings): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(ENGINE_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

export function exportEngineSettingsJson(settings: EngineSettings): string {
  return JSON.stringify(
    {
      schema: ENGINE_SETTINGS_STORAGE_KEY,
      exportedAt: new Date().toISOString(),
      settings,
    },
    null,
    2
  );
}

export function importEngineSettingsJson(jsonText: string): {
  ok: boolean;
  settings?: EngineSettings;
  error?: string;
} {
  if (!jsonText || jsonText.length > 128 * 1024) {
    return { ok: false, error: 'Fichier de configuration vide ou trop volumineux.' };
  }
  try {
    const parsed = JSON.parse(jsonText, (k, v) => (DANGEROUS_KEYS.has(k) ? undefined : v));
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Structure JSON invalide.' };
    }
    const payload =
      'settings' in parsed && (parsed as Record<string, unknown>).settings
        ? (parsed as Record<string, unknown>).settings
        : parsed;
    const sanitized = sanitizeEngineSettings(payload);
    return { ok: true, settings: sanitized };
  } catch {
    return { ok: false, error: 'Impossible de lire le fichier JSON.' };
  }
}

export function getEffectivePixelRatio(resolutionScale: ResolutionScaleOption): number {
  const nativeDpr =
    typeof window !== 'undefined' && typeof window.devicePixelRatio === 'number'
      ? Math.max(1, window.devicePixelRatio)
      : 1;
  const sharpMin = nativeDpr < 1.25 && resolutionScale >= 1.5 ? 1.25 : nativeDpr;
  return Math.max(0.75, Math.min(Math.max(nativeDpr, sharpMin), resolutionScale));
}

export function formatKeybindLabel(code: string): string {
  if (!code) return '—';
  if (code === 'Space') return 'Espace';
  if (code === 'Escape') return 'Échap';
  if (code === 'Enter') return 'Entrée';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Arrow')) return code.slice(5);
  return code;
}

declare global {
  interface Window {
    __HEGEMONIE_ENGINE_SETTINGS__?: EngineSettings;
    __HEGEMONIE_UNIT_SYSTEM__?: UnitSystem;
    __HEGEMONIE_TEMPERATURE_UNIT__?: TemperatureUnit;
    __HEGEMONIE_UI_ACTIONS__?: {
      openAnthemStudio?: () => void;
      startFpsCalibration?: () => void;
      openShortcutsModal?: () => void;
    };
  }
}

/**
 * Applique instantanément les réglages globaux CSS/DOM et notifie le moteur runtime
 * Canvas 2D / Three.js sans déclencher de rechargement.
 */
export function applyEngineSettingsToDom(settings: EngineSettings): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;

  root.style.setProperty('--ui-scale', String(settings.display.uiScale));
  root.style.setProperty('--tooltip-delay-ms', `${settings.system.tooltipDelayMs}ms`);

  if (body) {
    body.classList.toggle('no-blur', !settings.graphics.uiBlurEffects);
    body.classList.toggle('a11y-high-contrast', settings.display.highContrast);
    body.classList.toggle('high-contrast', settings.display.highContrast);
    body.classList.toggle('gfx-reduced-motion', settings.graphics.reducedMotion);
    body.classList.toggle('fx-no-haptics', !settings.system.haptics);

    body.classList.remove('cb-protanopia', 'cb-deuteranopia', 'cb-tritanopia');
    if (settings.display.colorblindMode !== 'none') {
      body.classList.add(`cb-${settings.display.colorblindMode}`);
    }
  }

  if (typeof window !== 'undefined') {
    window.__HEGEMONIE_ENGINE_SETTINGS__ = settings;
    window.__HEGEMONIE_UNIT_SYSTEM__ = settings.display.unitSystem;
    window.__HEGEMONIE_TEMPERATURE_UNIT__ = settings.display.temperatureUnit;
    window.dispatchEvent(
      new CustomEvent<EngineSettings>('hegemonie:engine-settings-changed', {
        detail: settings,
      })
    );
  }
}
