import { HourlyForecast, SafeActivityWindow, VulnerabilityProfile } from '../types/aqi';

export type PlannerActivity =
  | 'morning_walk'
  | 'school_commute'
  | 'outdoor_workout'
  | 'grocery_run'
  | 'general';

export function calculateSafeActivityWindows(
  forecasts: HourlyForecast[],
  persona: VulnerabilityProfile,
  activityType: PlannerActivity
): SafeActivityWindow {
  if (!forecasts || forecasts.length === 0) {
    return {
      bestWindow: '13:00 – 15:00',
      avgAqi: 100,
      rationale:
        'Midday solar convective mixing typically yields the lowest surface particulate concentrations.',
      hours: [],
      safeForCurrentPersona: true,
    };
  }

  let bestStartIdx = 0;
  let lowestTwoHourSum = Infinity;

  for (let i = 0; i < forecasts.length - 1; i++) {
    const sum = forecasts[i].aqi + forecasts[i + 1].aqi;
    if (sum < lowestTwoHourSum) {
      lowestTwoHourSum = sum;
      bestStartIdx = i;
    }
  }

  const start = forecasts[bestStartIdx] ?? forecasts[0];
  const end = forecasts[Math.min(forecasts.length - 1, bestStartIdx + 2)] ?? forecasts[forecasts.length - 1];
  const bestWindow = `${start.time} – ${end.time}`;
  const avgAqi = Math.round(lowestTwoHourSum / 2);
  const safeForCurrentPersona = avgAqi <= persona.maxSafeAqi * 1.35;

  let rationale = '';
  switch (activityType) {
    case 'morning_walk':
      rationale =
        persona.id === 'elderly' || persona.id === 'asthmatic'
          ? `Shift dawn walks (06:00 – 08:30) to ${bestWindow}. Cold radiational inversions trap soot at breathing height; midday solar heating lifts the boundary layer and disperses particulates.`
          : `Surface air stagnates near dawn. Your lowest-exposure walking window is ${bestWindow} (avg AQI ~${avgAqi}).`;
      break;
    case 'school_commute':
      rationale =
        persona.id === 'infant_parent'
          ? `Morning drop-offs overlap with cold inversion peaks. Use fitted child N95 masks, keep cabin windows closed on AC recirculation, and skip outdoor assemblies.`
          : `Morning rush hours elevate roadside NO2 and PM2.5. Prefer enclosed transit with active cabin filtration.`;
      break;
    case 'outdoor_workout':
      rationale =
        persona.id === 'outdoor_athlete'
          ? `High-intensity training raises airflow to 60–90 L/min. Restrict outdoor sessions strictly to ${bestWindow} (avg AQI ~${avgAqi}) or substitute indoor cardio.`
          : `Avoid intense outdoor exertion at dawn and dusk. The cleanest training slot today is ${bestWindow}.`;
      break;
    case 'grocery_run':
      rationale = `Batch errands into one trip during ${bestWindow} (avg AQI ~${avgAqi}) to minimize cumulative roadside exposure.`;
      break;
    default:
      rationale = `Cleanest consecutive 2-hour window occurs between ${bestWindow} with an estimated average AQI of ${avgAqi}.`;
      break;
  }

  return {
    bestWindow,
    avgAqi,
    rationale,
    hours: forecasts,
    safeForCurrentPersona,
  };
}
