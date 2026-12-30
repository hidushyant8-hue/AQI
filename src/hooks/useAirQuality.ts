import { useState, useEffect, useCallback, useMemo } from 'react';
import { CityPreset, PollutantTelemetry } from '../types/aqi';
import { INDIAN_CITIES } from '../data/cities';
import { fetchLiveAirQuality, generateDiurnalForecast } from '../services/openMeteoApi';

export function useAirQuality() {
  const [selectedCity, setSelectedCity] = useState<CityPreset>(INDIAN_CITIES[0]);
  const [telemetry, setTelemetry] = useState<PollutantTelemetry>(INDIAN_CITIES[0].defaultTelemetry);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const loadCity = useCallback(async (city: CityPreset, force = false) => {
    setIsLoading(true);
    try {
      const data = await fetchLiveAirQuality(city, force);
      setTelemetry(data);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCity(selectedCity, false);
  }, [selectedCity, loadCity]);

  const selectCity = useCallback((city: CityPreset) => {
    setSelectedCity(city);
    setTelemetry(city.defaultTelemetry);
  }, []);

  const selectCityById = useCallback((cityId: string) => {
    const found = INDIAN_CITIES.find((c) => c.id === cityId);
    if (found) {
      setSelectedCity(found);
      setTelemetry(found.defaultTelemetry);
    }
  }, []);

  const refreshTelemetry = useCallback(() => {
    loadCity(selectedCity, true);
  }, [selectedCity, loadCity]);

  const forecasts = useMemo(() => generateDiurnalForecast(telemetry.aqi), [telemetry.aqi]);

  return {
    selectedCity,
    telemetry,
    forecasts,
    isLoading,
    selectCity,
    selectCityById,
    refreshTelemetry,
  };
}
