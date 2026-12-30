import React from 'react';
import {
  Baby,
  Briefcase,
  CheckCircle2,
  Flame,
  HeartPulse,
  ShieldCheck,
  Users,
  Clock,
  Zap,
  ShieldAlert,
} from 'lucide-react';
import { ExertionLevel, PersonaType, PollutantTelemetry, VulnerabilityProfile } from '../../types/aqi';
import { PERSONA_PROFILES, calculatePersonalRisk } from '../../engines/vulnerabilityEngine';
import { RiskMeter } from '../charts/RiskMeter';
import { cn } from '../../utils/cn';

interface RiskProfilerViewProps {
  telemetry: PollutantTelemetry;
  selectedPersona: VulnerabilityProfile;
  onSelectPersona: (persona: VulnerabilityProfile) => void;
  durationMinutes: number;
  onChangeDuration: (minutes: number) => void;
  exertion: ExertionLevel;
  onChangeExertion: (exertion: ExertionLevel) => void;
}

const PERSONA_ICONS: Record<PersonaType, React.ElementType> = {
  asthmatic: HeartPulse,
  infant_parent: Baby,
  elderly: Users,
  outdoor_athlete: Flame,
  commuter: Briefcase,
  healthy_adult: ShieldCheck,
};

const EXERTION_OPTIONS: { id: ExertionLevel; label: string; detail: string }[] = [
  { id: 'low', label: 'Rest / Desk', detail: '~8 L/min' },
  { id: 'moderate', label: 'Walk / Commute', detail: '~18 L/min' },
  { id: 'high', label: 'Run / Cycle', detail: '~60 L/min' },
];

export const RiskProfilerView: React.FC<RiskProfilerViewProps> = ({
  telemetry,
  selectedPersona,
  onSelectPersona,
  durationMinutes,
  onChangeDuration,
  exertion,
  onChangeExertion,
}) => {
  const assessment = calculatePersonalRisk(telemetry, selectedPersona, {
    activityType: exertion === 'high' ? 'outdoor_exercise' : exertion === 'moderate' ? 'commute' : 'indoor_work',
    durationMinutes,
    exertionLevel: exertion,
  });

  const personas = Object.values(PERSONA_PROFILES);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Left: Controls */}
      <div className="xl:col-span-7 space-y-5">
        <section className="surface-card p-6 space-y-4">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              1. Select Biological Profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Risk multipliers adjust thresholds based on airway sensitivity and physiology.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {personas.map((profile) => {
              const Icon = PERSONA_ICONS[profile.id];
              const active = profile.id === selectedPersona.id;
              return (
                <button
                  key={profile.id}
                  onClick={() => onSelectPersona(profile)}
                  className={cn(
                    'text-left p-4 rounded-xl border transition-all',
                    active
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white/[0.08] dark:border-white/25 dark:text-white shadow-sm'
                      : 'border-slate-200/80 dark:border-white/[0.06] bg-slate-50/60 dark:bg-obsidian-850/70 hover:bg-slate-100 dark:hover:bg-white/[0.04] text-slate-900 dark:text-slate-100'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center',
                        active ? 'bg-white/15' : 'bg-slate-200/70 dark:bg-white/[0.06]'
                      )}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span
                      className={cn(
                        'text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full',
                        active
                          ? 'bg-white/15 text-white'
                          : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                      )}
                    >
                      {profile.baselineMultiplier.toFixed(2)}×
                    </span>
                  </div>
                  <div className="font-display font-semibold text-sm mt-3">
                    {profile.title}
                  </div>
                  <div
                    className={cn(
                      'text-xs mt-1 leading-snug',
                      active ? 'text-white/75' : 'text-slate-500 dark:text-slate-400'
                    )}
                  >
                    {profile.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Exposure Sliders */}
        <section className="surface-card p-6 space-y-6">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
              2. Tune Exposure Parameters
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Adjust planned duration and breathing intensity to simulate real-time PM2.5 dose.
            </p>
          </div>

          {/* Duration Slider */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Exposure Duration
              </span>
              <span className="font-mono font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                {durationMinutes} min
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={240}
              step={15}
              value={durationMinutes}
              onChange={(e) => onChangeDuration(Number(e.target.value))}
              className="vp-slider w-full bg-slate-200 dark:bg-white/[0.1]"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>15m</span>
              <span>60m</span>
              <span>120m</span>
              <span>180m</span>
              <span>240m</span>
            </div>
          </div>

          {/* Exertion Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <Zap className="w-3.5 h-3.5 text-slate-400" />
              Exertion / Breathing Rate
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {EXERTION_OPTIONS.map((opt) => {
                const active = exertion === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onChangeExertion(opt.id)}
                    className={cn(
                      'p-3 rounded-xl border text-center transition-all',
                      active
                        ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-obsidian-950 dark:border-white'
                        : 'border-slate-200 dark:border-white/[0.07] hover:bg-slate-100 dark:hover:bg-white/[0.04] text-slate-700 dark:text-slate-300'
                    )}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className={cn('text-[10px] font-mono mt-0.5', active ? 'opacity-80' : 'text-slate-400')}>
                      {opt.detail}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Right: Live Result Card */}
      <aside className="xl:col-span-5 surface-card p-6 space-y-6 xl:sticky xl:top-24">
        <div className="text-center space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
            Simulated Risk Score
          </span>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {selectedPersona.title}
          </h3>
        </div>

        <RiskMeter score={assessment.riskScore} level={assessment.riskLevel} />

        <div className="grid grid-cols-2 gap-3">
          <div className="surface-subtle p-3.5 text-center">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Est. PM2.5 Intake
            </div>
            <div className="font-display font-bold text-xl tabular-nums text-slate-900 dark:text-white mt-1">
              {assessment.estimatedInhaledPm25Ug}
              <span className="text-xs font-normal text-slate-400 ml-1">µg</span>
            </div>
          </div>
          <div className="surface-subtle p-3.5 text-center">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Respirator
            </div>
            <div className="font-display font-bold text-sm text-slate-900 dark:text-white mt-1.5 leading-tight">
              {assessment.maskRecommendation}
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            {assessment.primaryAlert}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400">
            Recommended Protocol
          </div>
          <ul className="space-y-2">
            {assessment.clinicalActions.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};
