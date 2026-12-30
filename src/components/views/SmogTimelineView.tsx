import React, { useState } from 'react';
import { Clock, Sun, CheckCircle2, AlertTriangle } from 'lucide-react';
import { HourlyForecast, VulnerabilityProfile } from '../../types/aqi';
import { PlannerActivity, calculateSafeActivityWindows } from '../../engines/activityPlannerEngine';
import { getAqiTheme } from '../../services/openMeteoApi';
import { DiurnalAreaChart } from '../charts/DiurnalAreaChart';
import { cn } from '../../utils/cn';

interface SmogTimelineViewProps {
  forecasts: HourlyForecast[];
  persona: VulnerabilityProfile;
}

const ACTIVITIES: { id: PlannerActivity; label: string }[] = [
  { id: 'morning_walk', label: 'Daily Walk' },
  { id: 'outdoor_workout', label: 'Workout / Run' },
  { id: 'school_commute', label: 'School Run' },
  { id: 'grocery_run', label: 'Errands' },
  { id: 'general', label: 'General' },
];

export const SmogTimelineView: React.FC<SmogTimelineViewProps> = ({ forecasts, persona }) => {
  const [activity, setActivity] = useState<PlannerActivity>('morning_walk');
  const plan = calculateSafeActivityWindows(forecasts, persona, activity);

  return (
    <div className="space-y-5">
      {/* Best Window Callout */}
      <section className="surface-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-1.5">
            {ACTIVITIES.map((item) => (
              <button
                key={item.id}
                onClick={() => setActivity(item.id)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors',
                  activity === item.id
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-obsidian-950 dark:border-white'
                    : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-mono uppercase tracking-[0.14em]">
            <Sun className="w-3.5 h-3.5" />
            Optimal 2-Hour Window
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white tabular-nums">
            {plan.bestWindow}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {plan.rationale}
          </p>
        </div>

        <div className="surface-subtle p-5 min-w-[210px] shrink-0 space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
            Estimated Window AQI
          </div>
          <div className="font-display font-extrabold text-4xl tabular-nums text-slate-900 dark:text-white">
            ~{plan.avgAqi}
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium">
            {plan.safeForCurrentPersona ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Best slot for {persona.shortTitle}</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span className="text-amber-600 dark:text-amber-400">Still elevated — limit time</span>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Chart */}
      <section className="surface-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              Hourly Dispersion Curve
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Hover chart to inspect hour
          </span>
        </div>
        <DiurnalAreaChart forecasts={forecasts} height={270} />
      </section>

      {/* Hourly Breakdown Strip */}
      <section className="surface-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200/80 dark:border-white/[0.06]">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Next 12 Hours Breakdown
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/[0.05] text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400">
                <th className="py-3 px-6">Hour</th>
                <th className="py-3 px-4">AQI</th>
                <th className="py-3 px-4">PM2.5</th>
                <th className="py-3 px-4">Outdoor</th>
                <th className="py-3 px-6">Advisory</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.04]">
              {forecasts.slice(0, 12).map((h, i) => {
                const t = getAqiTheme(h.category);
                return (
                  <tr key={`${h.time}-${i}`} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                    <td className="py-3 px-6 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {h.time}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-mono font-semibold tabular-nums',
                          t.badge
                        )}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.hex }} />
                        {h.aqi}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                      {h.pm25} µg/m³
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          'font-medium',
                          h.outdoorSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                        )}
                      >
                        {h.outdoorSafe ? 'Manageable' : 'Limit'}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-slate-500 dark:text-slate-400">{h.recommendation}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
