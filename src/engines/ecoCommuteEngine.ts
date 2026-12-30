import { CommuteComparison, PollutantTelemetry } from '../types/aqi';

export const BREATHING_RATES_M3_HR = {
  resting: 0.72,
  exertion: 1.08,
} as const;

export const TRANSIT_SPEEDS_KMH = {
  metro: 35,
  electric_bus: 20,
  carpool: 22,
  diesel_bus: 18,
  solo_car: 25,
  two_wheeler: 25,
} as const;

export const PM25_PENETRATION_COEFFICIENTS = {
  metro: 0.2,
  electric_bus: 0.45,
  carpool: 0.35,
  diesel_bus: 0.8,
  solo_car: 0.35,
  two_wheeler: 1.25,
} as const;

export const TRANSIT_CO2_EMISSIONS_KG_PER_KM = {
  metro: 0.014,
  electric_bus: 0.025,
  carpool: 0.16 / 3,
  diesel_bus: 0.065,
  solo_car: 0.185,
  two_wheeler: 0.075,
} as const;

export function calculateCommuteImpact(
  telemetry: PollutantTelemetry,
  distanceKm: number = 15
): CommuteComparison[] {
  const safeDistance = Math.max(1, distanceKm);
  const ambientPm25 = telemetry.pm25;

  const compute = (
    mode: CommuteComparison['mode'],
    label: string,
    shortLabel: string,
    recommended: boolean,
    notes: string,
    useExertion = false
  ): CommuteComparison => {
    const hours = safeDistance / TRANSIT_SPEEDS_KMH[mode];
    const rate = useExertion ? BREATHING_RATES_M3_HR.exertion : BREATHING_RATES_M3_HR.resting;
    const exposure =
      Math.round(hours * rate * (ambientPm25 * PM25_PENETRATION_COEFFICIENTS[mode]) * 10) / 10;
    const co2 = Math.round(safeDistance * TRANSIT_CO2_EMISSIONS_KG_PER_KM[mode] * 100) / 100;
    return {
      mode,
      label,
      shortLabel,
      inhalationExposureMicrograms: exposure,
      co2EmissionsKg: co2,
      travelMinutes: Math.round(hours * 60),
      recommended,
      notes,
    };
  };

  return [
    compute(
      'metro',
      'Metro Rail (Filtered HVAC)',
      'Metro',
      true,
      'Sealed, HEPA-filtered coaches cut roadside particulate by ~80% with minimal emissions.'
    ),
    compute(
      'electric_bus',
      'Electric Bus (AC Public EV)',
      'E-Bus',
      true,
      'Zero tailpipe emissions with enclosed AC filtration reducing plume exposure.'
    ),
    compute(
      'carpool',
      'Carpool (3+ Passengers)',
      'Carpool',
      true,
      'Shares per-capita carbon emissions by ~66% while preserving enclosed cabin air.'
    ),
    compute(
      'diesel_bus',
      'City Bus (CNG / Diesel)',
      'City Bus',
      false,
      'Frequent door openings let in roadside exhaust; wear a fitted N95 respirator.'
    ),
    compute(
      'solo_car',
      'Solo Car (ICE)',
      'Solo Car',
      false,
      'Highest per-person carbon burden, compounding urban congestion and inversion smog.'
    ),
    compute(
      'two_wheeler',
      'Two-Wheeler / Open Auto',
      '2-Wheeler',
      false,
      'Direct unshielded exposure inside exhaust plumes at breathing height.',
      true
    ),
  ];
}

export function calculateAvoidedEmissionsAndInhalation(
  telemetry: PollutantTelemetry,
  distanceKm: number = 15
): {
  avoidedCo2Kg: number;
  avoidedInhaledPm25Micrograms: number;
  treesEquivalent: number;
  justification: string;
} {
  const comparison = calculateCommuteImpact(telemetry, distanceKm);
  const soloCar = comparison.find((m) => m.mode === 'solo_car') ?? comparison[4];
  const metro = comparison.find((m) => m.mode === 'metro') ?? comparison[0];
  const twoWheeler = comparison.find((m) => m.mode === 'two_wheeler') ?? comparison[5];

  const avoidedCo2Kg = Math.max(0, Number((soloCar.co2EmissionsKg - metro.co2EmissionsKg).toFixed(2)));
  const avoidedInhaledPm25Micrograms = Math.max(
    0,
    Number((twoWheeler.inhalationExposureMicrograms - metro.inhalationExposureMicrograms).toFixed(1))
  );
  const treesEquivalent = Number((avoidedCo2Kg / 0.06).toFixed(1));

  return {
    avoidedCo2Kg,
    avoidedInhaledPm25Micrograms,
    treesEquivalent,
    justification: `Taking the Metro over a ${distanceKm} km route avoids ${avoidedCo2Kg} kg CO₂ versus a solo car and saves ${avoidedInhaledPm25Micrograms} µg of inhaled PM2.5 versus a two-wheeler.`,
  };
}
