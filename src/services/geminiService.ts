import { PollutantTelemetry, VulnerabilityProfile } from '../types/aqi';
import { AssistantReply, generateDeterministicAdvice } from '../engines/assistantDecisionEngine';
import { detectPromptInjection, sanitizeUserInput } from './securitySanitizer';
import { logger } from '../utils/logger';

export async function askAirAdvisor(
  rawQuery: string,
  telemetry: PollutantTelemetry,
  persona: VulnerabilityProfile,
  cityName: string
): Promise<AssistantReply> {
  const cleanQuery = sanitizeUserInput(rawQuery);
  const fallback = generateDeterministicAdvice(cleanQuery, telemetry, persona, cityName);

  if (detectPromptInjection(cleanQuery)) {
    return {
      text: 'I can only answer questions about air quality, exposure risk, indoor air, and sustainable commuting for your current location.',
      suggestedActions: ['Check current risk score', 'Can I open windows now?', 'Best commute option?'],
      riskBadge: fallback.riskBadge,
    };
  }

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
  if (!apiKey) {
    return fallback;
  }

  try {
    const prompt = [
      `You are VayuPulse, a concise, evidence-based urban air quality advisor.`,
      `Location: ${cityName}. AQI: ${telemetry.aqi} (${telemetry.category}). PM2.5: ${telemetry.pm25} µg/m³. PM10: ${telemetry.pm10} µg/m³. NO2: ${telemetry.no2} µg/m³. O3: ${telemetry.o3} µg/m³.`,
      `User vulnerability profile: ${persona.title} (${persona.baselineMultiplier}x multiplier).`,
      `Answer in 2-4 crisp sentences with practical actions. User question: ${cleanQuery}`,
    ].join('\n');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.35, maxOutputTokens: 280 },
        }),
        signal: AbortSignal.timeout(7000),
      }
    );

    if (!res.ok) return fallback;
    const data = await res.json();
    const generatedText: string | undefined =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!generatedText) return fallback;
    return {
      text: generatedText,
      suggestedActions: fallback.suggestedActions,
      riskBadge: fallback.riskBadge,
    };
  } catch (err) {
    logger.warn('Gemini request fell back to local engine', err);
    return fallback;
  }
}
