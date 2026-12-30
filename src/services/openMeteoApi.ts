import { AqiCategory, CityPreset, HourlyForecast, PollutantTelemetry } from '../types/aqi';
import { AtmosphericApiError } from '../utils/errors';
import { logger } from '../utils/logger';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const TELEMETRY_CACHE_TTL_MS = 5 * 60 * 1000;
const GEOCODING_CACHE_TTL_MS = 30 * 60 * 1000;

const telemetryCache = new Map<string, CacheEntry<PollutantTelemetry>>();
const inFlightRequests = new Map<string, Promise<PollutantTelemetry>>();
const geocodingCache = new Map<string, CacheEntry<CityPreset[]>>();
const reverseGeocodeCache = new Map<string, CacheEntry<string>>();

export function clearTelemetryCache(): void {
  telemetryCache.clear();
  inFlightRequests.clear();
  geocodingCache.clear();
  reverseGeocodeCache.clear();
}

export function categorizeAqi(aqi: number): AqiCategory {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 200) return 'Poor';
  if (aqi <= 300) return 'Unhealthy';
  if (aqi <= 400) return 'Severe';
  return 'Hazardous';
}

export interface AqiThemeTokens {
  hex: string;
  glow: string;
  softBg: string;
  text: string;
  ring: string;
  badge: string;
}

export function getAqiTheme(category: AqiCategory): AqiThemeTokens {
  switch (category) {
    case 'Good':
      return {
        hex: '#10B981',
        glow: 'rgba(16, 185, 129, 0.22)',
        softBg: 'bg-emerald-500/10',
        text: 'text-emerald-600 dark:text-emerald-400',
        ring: 'border-emerald-500/25',
        badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
      };
    case 'Moderate':
      return {
        hex: '#EAB308',
        glow: 'rgba(234, 179, 8, 0.20)',
        softBg: 'bg-amber-500/10',
        text: 'text-amber-600 dark:text-amber-400',
        ring: 'border-amber-500/25',
        badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
      };
    case 'Poor':
      return {
        hex: '#F97316',
        glow: 'rgba(249, 115, 22, 0.22)',
        softBg: 'bg-orange-500/10',
        text: 'text-orange-600 dark:text-orange-400',
        ring: 'border-orange-500/25',
        badge: 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25',
      };
    case 'Unhealthy':
      return {
        hex: '#F43F5E',
        glow: 'rgba(244, 63, 94, 0.24)',
        softBg: 'bg-rose-500/10',
        text: 'text-rose-600 dark:text-rose-400',
        ring: 'border-rose-500/25',
        badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
      };
    case 'Severe':
      return {
        hex: '#A855F7',
        glow: 'rgba(168, 85, 247, 0.24)',
        softBg: 'bg-purple-500/10',
        text: 'text-purple-600 dark:text-purple-400',
        ring: 'border-purple-500/25',
        badge: 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25',
      };
    case 'Hazardous':
      return {
        hex: '#DC2626',
        glow: 'rgba(220, 38, 38, 0.28)',
        softBg: 'bg-red-500/12',
        text: 'text-red-600 dark:text-red-400',
        ring: 'border-red-500/30',
        badge: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30',
      };
  }
}

export async function fetchLiveAirQuality(
  city: CityPreset,
  forceRefresh = false
): Promise<PollutantTelemetry> {
  const key = `${city.lat.toFixed(4)}_${city.lon.toFixed(4)}`;

  if (!forceRefresh) {
    const cached = telemetryCache.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
    const existing = inFlightRequests.get(key);
    if (existing) {
      return existing;
    }
  }

  const request = (async () => {
    const airUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=european_aqi,us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`;

    try {
      const [airRes, weatherRes] = await Promise.all([
        fetch(airUrl, { signal: AbortSignal.timeout(6000) }),
        fetch(weatherUrl, { signal: AbortSignal.timeout(6000) }),
      ]);

      if (!airRes.ok || !weatherRes.ok) {
        throw new AtmosphericApiError(
          `Telemetry fetch failed: air=${airRes.status}, weather=${weatherRes.status}`,
          airRes.status
        );
      }

      const airData = await airRes.json();
      const weatherData = await weatherRes.json();
      const curAir = airData.current ?? {};
      const curWeather = weatherData.current ?? {};

      const aqi = Math.round(curAir.us_aqi || curAir.european_aqi || city.defaultTelemetry.aqi);
      const pm25 = Math.round(curAir.pm2_5 ?? city.defaultTelemetry.pm25);
      const pm10 = Math.round(curAir.pm10 ?? city.defaultTelemetry.pm10);
      const no2 = Math.round(curAir.nitrogen_dioxide ?? city.defaultTelemetry.no2);
      const so2 = Math.round(curAir.sulphur_dioxide ?? city.defaultTelemetry.so2);
      const co = Number(((curAir.carbon_monoxide ?? 1200) / 1000).toFixed(1));
      const o3 = Math.round(curAir.ozone ?? city.defaultTelemetry.o3);

      let dominant = 'PM2.5';
      if (pm10 > pm25 * 2.5) dominant = 'PM10';
      else if (no2 > 75) dominant = 'NO2';
      else if (o3 > 115) dominant = 'O3';

      const telemetry: PollutantTelemetry = {
        aqi,
        category: categorizeAqi(aqi),
        pm25,
        pm10,
        no2,
        so2,
        co,
        o3,
        temperature: Math.round(curWeather.temperature_2m ?? city.defaultTelemetry.temperature),
        humidity: Math.round(curWeather.relative_humidity_2m ?? city.defaultTelemetry.humidity),
        windSpeed: Number((curWeather.wind_speed_10m ?? city.defaultTelemetry.windSpeed).toFixed(1)),
        dominantPollutant: dominant,
        source: 'live_open_meteo',
        timestamp: new Date().toISOString(),
      };

      telemetryCache.set(key, {
        data: telemetry,
        expiresAt: Date.now() + TELEMETRY_CACHE_TTL_MS,
      });

      return telemetry;
    } catch (error) {
      logger.warn(`Fallback baseline used for ${city.name}`, error);
      return {
        ...city.defaultTelemetry,
        source: 'offline_telemetry' as const,
        timestamp: new Date().toISOString(),
      };
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, request);
  return request;
}

interface RawGeocodingItem {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

export async function searchCitiesGeocoding(query: string): Promise<CityPreset[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const key = trimmed.toLowerCase();
  const cached = geocodingCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return [];
    const data = await res.json();
    const results: RawGeocodingItem[] = data.results ?? [];

    const mapped: CityPreset[] = results.map((r, idx) => ({
      id: `geo-${r.id ?? idx}`,
      name: r.name,
      state: r.admin1 ?? r.country ?? 'Global',
      region: 'North',
      country: r.country ?? 'India',
      lat: r.latitude,
      lon: r.longitude,
      typicalWinterSmogPeak: 'Morning & evening peaks',
      defaultTelemetry: {
        aqi: 145,
        category: 'Poor',
        pm25: 62,
        pm10: 120,
        no2: 38,
        so2: 14,
        co: 1.0,
        o3: 44,
        temperature: 24,
        humidity: 58,
        windSpeed: 8.5,
        dominantPollutant: 'PM2.5',
        source: 'offline_telemetry',
        timestamp: new Date().toISOString(),
      },
    }));

    geocodingCache.set(key, {
      data: mapped,
      expiresAt: Date.now() + GEOCODING_CACHE_TTL_MS,
    });
    return mapped;
  } catch (err) {
    logger.warn('Geocoding lookup failed', err);
    return [];
  }
}

export async function reverseGeocodeLocation(lat: number, lon: number): Promise<string> {
  const key = `${lat.toFixed(3)}_${lon.toFixed(3)}`;
  const cached = reverseGeocodeCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
      { signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision;
      if (city) {
        reverseGeocodeCache.set(key, {
          data: city,
          expiresAt: Date.now() + GEOCODING_CACHE_TTL_MS,
        });
        return city;
      }
    }
  } catch (err) {
    logger.warn('Reverse geocode failed', err);
  }
  return `GPS (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
}

export function generateDiurnalForecast(baseAqi: number): HourlyForecast[] {
  const hours: HourlyForecast[] = [];
  const currentHour = new Date().getHours();

  for (let i = 0; i < 24; i++) {
    const hour = (currentHour + i) % 24;
    let multiplier = 1.0;

    if (hour >= 4 && hour <= 8) multiplier = 1.32;
    else if (hour >= 9 && hour <= 11) multiplier = 1.05;
    else if (hour >= 12 && hour <= 16) multiplier = 0.68;
    else if (hour >= 17 && hour <= 18) multiplier = 0.95;
    else if (hour >= 19 && hour <= 23) multiplier = 1.22;
    else multiplier = 1.15;

    const aqi = Math.max(20, Math.round(baseAqi * multiplier));
    const pm25 = Math.round(aqi * 0.72);
    const category = categorizeAqi(aqi);
    const outdoorSafe = aqi <= 150;
    const ventilationSafe = aqi <= 180 && hour >= 12 && hour <= 16;

    let recommendation = 'Stable dispersion conditions.';
    if (hour >= 5 && hour <= 9) {
      recommendation = 'Cold thermal inversion traps surface smog. Keep windows closed.';
    } else if (hour >= 12 && hour <= 16) {
      recommendation = 'Solar convective mixing peaks — cleanest window of the day.';
    } else if (hour >= 18 && hour <= 22) {
      recommendation = 'Traffic surge plus evening cooling raises ground-level PM2.5.';
    }

    hours.push({
      time: `${hour.toString().padStart(2, '0')}:00`,
      hour,
      aqi,
      pm25,
      category,
      ventilationSafe,
      outdoorSafe,
      recommendation,
    });
  }

  return hours;
}
