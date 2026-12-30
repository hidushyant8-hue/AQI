import { PollutantTelemetry, VulnerabilityProfile } from '../types/aqi';
import { calculatePersonalRisk } from './vulnerabilityEngine';
import { calculateIaqMitigation } from './iaqMitigationEngine';
import { calculateAvoidedEmissionsAndInhalation } from './ecoCommuteEngine';

export interface AssistantReply {
  text: string;
  suggestedActions: string[];
  riskBadge: { level: string; score: number };
}

export function generateDeterministicAdvice(
  query: string,
  telemetry: PollutantTelemetry,
  persona: VulnerabilityProfile,
  cityName: string
): AssistantReply {
  const q = query.toLowerCase();
  const risk = calculatePersonalRisk(telemetry, persona);
  const iaq = calculateIaqMitigation(telemetry);
  const commute = calculateAvoidedEmissionsAndInhalation(telemetry, 15);

  const badge = { level: risk.riskLevel, score: risk.riskScore };

  if (q.includes('child') || q.includes('infant') || q.includes('play') || q.includes('park') || q.includes('school')) {
    const safe = telemetry.aqi <= 120;
    return {
      text: safe
        ? `In ${cityName} right now (AQI ${telemetry.aqi}, PM2.5 ${telemetry.pm25} µg/m³), light outdoor play is reasonably safe. Prefer shaded areas away from main roads and keep sessions under 45 minutes.`
        : `Outdoor play is not recommended in ${cityName} right now (AQI ${telemetry.aqi}, PM2.5 ${telemetry.pm25} µg/m³). Young children inhale ~3x more air per kg of body weight than adults, making fine particulates much harder on developing alveoli.\n\nSwitch to indoor activities and run your HEPA purifier on **${iaq.purifierMode}** mode.`,
      suggestedActions: ['Check safest 2-hour window', 'View indoor air checklist', 'Switch persona to Infant Care'],
      riskBadge: badge,
    };
  }

  if (q.includes('commute') || q.includes('metro') || q.includes('bus') || q.includes('drive') || q.includes('bike') || q.includes('office')) {
    return {
      text: `For a 15 km commute in ${cityName} (PM2.5 ${telemetry.pm25} µg/m³), **Metro Rail** is your lowest-exposure option.\n\n${commute.justification}\n\nAvoid two-wheelers and open autos during rush hour; if unavoidable, wear a tightly fitted N95 / FFP2 respirator.`,
      suggestedActions: ['Open Eco Commute calculator', 'Check N95 guidance', 'See afternoon return window'],
      riskBadge: badge,
    };
  }

  if (q.includes('walk') || q.includes('run') || q.includes('jog') || q.includes('workout') || q.includes('exercise') || q.includes('morning')) {
    const isHigh = telemetry.aqi > 150;
    return {
      text: isHigh
        ? `Skip early morning outdoor workouts in ${cityName} (AQI ${telemetry.aqi}). Dawn cold inversions lock particulates close to ground level, and aerobic exertion drives airflow up to 60–90 L/min — bypassing nasal filtration.\n\nMove your session indoors today, or schedule a lighter walk strictly during midday solar mixing (13:00 – 15:30).`
        : `Air quality in ${cityName} (AQI ${telemetry.aqi}) allows moderate outdoor exercise. Favor 13:00 – 15:30 if possible and route away from arterial traffic.`,
      suggestedActions: ['Inspect 24h Smog Timeline', 'Try Risk Profiler sliders'],
      riskBadge: badge,
    };
  }

  if (q.includes('window') || q.includes('purifier') || q.includes('ventilat') || q.includes('indoor') || q.includes('home')) {
    return {
      text: `${iaq.ventilationRecommendedNow ? '✅ **Brief ventilation is safe right now.**' : '🚫 **Keep exterior windows sealed right now.**'}\n\n${iaq.ventilationReason}\n\nRecommended purifier setting: **${iaq.purifierMode}** (${iaq.recommendedPurifierRuntimeHours} hrs/day). Estimated indoor PM2.5 drops from ~${iaq.estimatedIndoorPm25WithoutPurifier} µg/m³ to ~${iaq.estimatedIndoorPm25WithPurifier} µg/m³ with active HEPA filtration.`,
      suggestedActions: ['Open Indoor Shield checklist', 'Export health advisory'],
      riskBadge: badge,
    };
  }

  return {
    text: `Live snapshot for **${cityName}**: AQI **${telemetry.aqi}** (${telemetry.category}), PM2.5 **${telemetry.pm25} µg/m³**, dominant pollutant **${telemetry.dominantPollutant}**.\n\nFor **${persona.title}**, your personal risk score is **${risk.riskScore}/100 (${risk.riskLevel})**. ${risk.primaryAlert}\n\nMask guidance: **${risk.maskRecommendation}**. Purifier mode: **${iaq.purifierMode}**.`,
    suggestedActions: ['Should I run outside today?', 'Can I open windows now?', 'Best commute option?'],
    riskBadge: badge,
  };
}
