import { useState, useCallback } from 'react';
import { CityPreset } from '../types/aqi';
import { reverseGeocodeLocation } from '../services/openMeteoApi';

export function useGeolocation() {
  const [isDetecting, setIsDetecting] = useState(false);
  const [isGpsLocated, setIsGpsLocated] = useState(false);

  const detectLocation = useCallback((onLocated: (city: CityPreset) => void) => {
    if (!navigator.geolocation) return;
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const name = await reverseGeocodeLocation(latitude, longitude);
        const gpsCity: CityPreset = {
          id: `gps-${latitude.toFixed(2)}-${longitude.toFixed(2)}`,
          name,
          state: 'GPS Location',
          region: 'North',
          country: 'Detected',
          lat: latitude,
          lon: longitude,
          typicalWinterSmogPeak: 'Local diurnal pattern',
          defaultTelemetry: {
            aqi: 120,
            category: 'Poor',
            pm25: 50,
            pm10: 95,
            no2: 32,
            so2: 12,
            co: 0.9,
            o3: 42,
            temperature: 24,
            humidity: 60,
            windSpeed: 8.5,
            dominantPollutant: 'PM2.5',
            source: 'offline_telemetry',
            timestamp: new Date().toISOString(),
          },
        };
        setIsGpsLocated(true);
        setIsDetecting(false);
        onLocated(gpsCity);
      },
      () => {
        setIsDetecting(false);
      },
      { timeout: 8000 }
    );
  }, []);

  const resetGpsStatus = useCallback(() => setIsGpsLocated(false), []);

  return { isDetecting, isGpsLocated, detectLocation, resetGpsStatus };
}
