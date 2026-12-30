import { IaqMitigationPlan, PollutantTelemetry } from '../types/aqi';

export const SOLAR_MIXING_WINDOW_HOURS = {
  start: 12,
  end: 16,
} as const;

export const MAX_SAFE_VENTILATION_AQI = 200;

export function calculateIaqMitigation(
  telemetry: PollutantTelemetry,
  currentHour: number = new Date().getHours()
): IaqMitigationPlan {
  const isSolarWindow =
    currentHour >= SOLAR_MIXING_WINDOW_HOURS.start &&
    currentHour <= SOLAR_MIXING_WINDOW_HOURS.end;
  const isManageable = telemetry.aqi < MAX_SAFE_VENTILATION_AQI;
  const ventilationRecommendedNow = isSolarWindow && isManageable;

  let ventilationReason = '';
  if (ventilationRecommendedNow) {
    ventilationReason =
      'Solar heating has expanded the boundary layer and diluted surface soot. Open opposite windows for a quick 15-minute cross-ventilation flush to clear indoor CO2 and VOCs.';
  } else if (isSolarWindow && !isManageable) {
    ventilationReason = `Outdoor PM2.5 (${telemetry.pm25} µg/m³) remains too high for open windows even at midday. Rely on sealed mechanical HEPA filtration instead.`;
  } else {
    ventilationReason =
      'Keep exterior windows and balcony doors sealed. Surface cooling traps urban emissions near ground level during non-mixing hours.';
  }

  let purifierMode: IaqMitigationPlan['purifierMode'] = 'Auto / Low';
  let recommendedPurifierRuntimeHours = 4;

  if (telemetry.aqi > 300) {
    purifierMode = 'Turbo / Max';
    recommendedPurifierRuntimeHours = 24;
  } else if (telemetry.aqi > 200) {
    purifierMode = 'Medium';
    recommendedPurifierRuntimeHours = 18;
  } else if (telemetry.aqi > 100) {
    purifierMode = 'Auto / Low';
    recommendedPurifierRuntimeHours = 10;
  }

  const estimatedIndoorPm25WithoutPurifier = Math.round(telemetry.pm25 * 0.65);
  const estimatedIndoorPm25WithPurifier = Math.max(4, Math.round(telemetry.pm25 * 0.18));

  const diyActionTips = [
    {
      id: 'damp-mop',
      title: 'Damp microfiber mopping',
      detail: 'Replace dry sweeping with damp mopping so settled PM2.5 and PM10 stay trapped instead of resuspending.',
      impact: 'High impact',
    },
    {
      id: 'weatherstrip',
      title: 'Seal door & window gaps',
      detail: 'Add foam weatherstripping along sliding tracks and door bottoms to cut passive infiltration dramatically.',
      impact: 'Up to −60% ingress',
    },
    {
      id: 'kitchen-hood',
      title: 'Run kitchen exhaust while cooking',
      detail: 'Frying oil can spike localized PM2.5 above 450 µg/m³. Keep exhaust on high and close the kitchen door.',
      impact: 'Prevents indoor spikes',
    },
    {
      id: 'backdraft',
      title: 'Check bathroom exhaust dampers',
      detail: 'Unsealed vents can pull polluted outdoor air inside via negative pressure when purifiers run continuously.',
      impact: 'Stops backdraft',
    },
    {
      id: 'botanical',
      title: 'Add low-maintenance indoor plants',
      detail: 'Snake plants and Areca palms help support indoor comfort alongside active HEPA filtration.',
      impact: 'Supportive',
    },
  ];

  return {
    ventilationRecommendedNow,
    ventilationReason,
    bestVentilationHour: '13:00 – 15:30 (Solar Mixing)',
    purifierMode,
    recommendedPurifierRuntimeHours,
    estimatedIndoorPm25WithoutPurifier,
    estimatedIndoorPm25WithPurifier,
    diyActionTips,
  };
}
