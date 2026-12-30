import React, { useState } from 'react';
import { Leaf, Route, Wind } from 'lucide-react';
import { PollutantTelemetry } from '../../types/aqi';
import {
  calculateAvoidedEmissionsAndInhalation,
  calculateCommuteImpact,
} from '../../engines/ecoCommuteEngine';
import { cn } from '../../utils/cn';

interface EcoCommuteViewProps {
  telemetry: PollutantTelemetry;
}

export const EcoCommuteView: React.FC<EcoCommuteViewProps> = ({ telemetry }) => {
  const [distanceKm, setDistanceKm] = useState(15);

  const modes = calculateCommuteImpact(telemetry, distanceKm);
  const savings = calculateAvoidedEmissionsAndInhalation(telemetry, distanceKm);

  const maxPm = Math.max(...modes.map((m) => m.inhalationExposureMicrograms), 1);
  const maxCo2 = Math.max(...modes.map((m) => m.co2EmissionsKg), 0.1);

  return (
    <div className="space-y-5">
      {/* Distance Slider + Savings Banner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-5 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <Route className="w-4 h-4 text-slate-400" />
              One-Way Distance
            </div>
            <span className="font-display font-extrabold text-2xl tabular-nums text-slate-900 dark:text-white">
              {distanceKm} <span className="text-xs font-normal text-slate-400">km</span>
            </span>
          </div>

          <input
            type="range"
            min={2}
            max={50}
            step={1}
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            className="vp-slider w-full bg-slate-200 dark:bg-white/[0.1]"
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span>2 km</span>
            <span>15 km</span>
            <span>30 km</span>
            <span>50 km</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Models realistic urban speeds, vehicle HVAC filtration efficiency, and breathing volume across 6 transit options.
          </p>
        </section>

        <section className="xl:col-span-7 surface-card p-6 border-emerald-500/25 bg-emerald-500/[0.04] flex flex-col justify-between gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Leaf className="w-3.5 h-3.5" />
                CO₂ Avoided
              </div>
              <div className="font-display font-extrabold text-3xl tabular-nums text-slate-900 dark:text-white mt-1">
                {savings.avoidedCo2Kg}
                <span className="text-xs font-normal text-slate-400 ml-1">kg</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                <Wind className="w-3.5 h-3.5" />
                PM2.5 Saved
              </div>
              <div className="font-display font-extrabold text-3xl tabular-nums text-slate-900 dark:text-white mt-1">
                {savings.avoidedInhaledPm25Micrograms}
                <span className="text-xs font-normal text-slate-400 ml-1">µg</span>
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tree Equivalent
              </div>
              <div className="font-display font-extrabold text-3xl tabular-nums text-slate-900 dark:text-white mt-1">
                {savings.treesEquivalent}
                <span className="text-xs font-normal text-slate-400 ml-1">trees/day</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {savings.justification}
          </p>
        </section>
      </div>

      {/* Mode Comparison Cards with Visual Bars */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modes.map((m) => (
          <article
            key={m.mode}
            className={cn(
              'surface-card p-5 space-y-4',
              m.recommended && 'border-emerald-500/25'
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    {m.label}
                  </h3>
                  {m.recommended && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      Recommended
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Est. {m.travelMinutes} min · {m.notes}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Inhaled PM2.5</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {m.inhalationExposureMicrograms} µg
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      m.recommended ? 'bg-cyan-500' : 'bg-rose-500'
                    )}
                    style={{
                      width: `${Math.max(4, Math.round((m.inhalationExposureMicrograms / maxPm) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">CO₂ Emissions</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {m.co2EmissionsKg} kg
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      m.recommended ? 'bg-emerald-500' : 'bg-amber-500'
                    )}
                    style={{
                      width: `${Math.max(4, Math.round((m.co2EmissionsKg / maxCo2) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};
