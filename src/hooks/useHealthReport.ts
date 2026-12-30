import { useState, useCallback } from 'react';
import { CityPreset, IaqMitigationPlan, PollutantTelemetry, RiskAssessment, VulnerabilityProfile } from '../types/aqi';

interface ExportArgs {
  city: CityPreset;
  telemetry: PollutantTelemetry;
  persona: VulnerabilityProfile;
  riskAssessment: RiskAssessment;
  iaqPlan: IaqMitigationPlan;
}

export function useHealthReport({ city, telemetry, persona, riskAssessment, iaqPlan }: ExportArgs) {
  const [reportExported, setReportExported] = useState(false);

  const exportHealthReport = useCallback(() => {
    const lines = [
      'VAYUPULSE — PERSONAL AIR QUALITY ADVISORY',
      '==========================================',
      `Generated: ${new Date().toLocaleString()}`,
      `Location: ${city.name}, ${city.state} (${city.lat.toFixed(2)}, ${city.lon.toFixed(2)})`,
      `Source: ${telemetry.source === 'live_open_meteo' ? 'Live Open-Meteo Telemetry' : 'Seasonal Baseline Telemetry'}`,
      '',
      'ATMOSPHERIC SNAPSHOT',
      '--------------------',
      `AQI: ${telemetry.aqi} (${telemetry.category})`,
      `PM2.5: ${telemetry.pm25} µg/m³ | PM10: ${telemetry.pm10} µg/m³`,
      `NO2: ${telemetry.no2} µg/m³ | O3: ${telemetry.o3} µg/m³ | SO2: ${telemetry.so2} µg/m³ | CO: ${telemetry.co} mg/m³`,
      `Weather: ${telemetry.temperature}°C, ${telemetry.humidity}% RH, ${telemetry.windSpeed} km/h wind`,
      '',
      'PERSONAL RISK ASSESSMENT',
      '------------------------',
      `Profile: ${persona.title} (${persona.baselineMultiplier}x sensitivity)`,
      `Risk Score: ${riskAssessment.riskScore}/100 (${riskAssessment.riskLevel})`,
      `Mask Guidance: ${riskAssessment.maskRecommendation}`,
      `Alert: ${riskAssessment.primaryAlert}`,
      '',
      'RECOMMENDED ACTIONS',
      '-------------------',
      ...riskAssessment.clinicalActions.map((a, i) => `${i + 1}. ${a}`),
      '',
      'INDOOR AIR PROTOCOL',
      '-------------------',
      `Ventilate Now: ${iaqPlan.ventilationRecommendedNow ? 'Yes (15-min flush)' : 'No — keep windows sealed'}`,
      `Best Window: ${iaqPlan.bestVentilationHour}`,
      `HEPA Purifier: ${iaqPlan.purifierMode} (${iaqPlan.recommendedPurifierRuntimeHours} hrs/day)`,
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vayupulse-advisory-${city.id}-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setReportExported(true);
    setTimeout(() => setReportExported(false), 2600);
  }, [city, telemetry, persona, riskAssessment, iaqPlan]);

  return { reportExported, exportHealthReport };
}
