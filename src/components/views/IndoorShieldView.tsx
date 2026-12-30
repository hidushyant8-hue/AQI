import React, { useState } from 'react';
import { Check, Fan, ShieldCheck, ShieldOff, Wind } from 'lucide-react';
import { IaqMitigationPlan, PollutantTelemetry } from '../../types/aqi';
import { cn } from '../../utils/cn';

interface IndoorShieldViewProps {
  plan: IaqMitigationPlan;
  telemetry: PollutantTelemetry;
}

export const IndoorShieldView: React.FC<IndoorShieldViewProps> = ({ plan, telemetry }) => {
  const [checkedIds, setCheckedIds] = useState<string[]>(['damp-mop']);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const maxPm = Math.max(20, telemetry.pm25);

  return (
    <div className="space-y-5">
      {/* Status Banner */}
      <section
        className={cn(
          'surface-card p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-5',
          plan.ventilationRecommendedNow
            ? 'border-emerald-500/30 bg-emerald-500/[0.04]'
            : 'border-amber-500/30 bg-amber-500/[0.04]'
        )}
      >
        <div className="flex items-start gap-4">
          <div
            className={cn(
              'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border',
              plan.ventilationRecommendedNow
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-500'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-500'
            )}
          >
            {plan.ventilationRecommendedNow ? (
              <ShieldCheck className="w-6 h-6" />
            ) : (
              <ShieldOff className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Ventilation Status Now
            </div>
            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              {plan.ventilationRecommendedNow
                ? 'Open opposite windows for a 15-min flush'
                : 'Keep exterior windows sealed'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              {plan.ventilationReason}
            </p>
          </div>
        </div>

        <div className="surface-subtle px-4 py-3 shrink-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
            Best Flush Window
          </div>
          <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-1">
            {plan.bestVentilationHour}
          </div>
        </div>
      </section>

      {/* Purifier & Indoor PM2.5 Reduction Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 surface-card p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Fan className="w-5 h-5 text-cyan-500" />
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              HEPA Purifier Protocol
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="surface-subtle p-4">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Fan Mode
              </div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white mt-1">
                {plan.purifierMode}
              </div>
            </div>
            <div className="surface-subtle p-4">
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Daily Runtime
              </div>
              <div className="font-display font-extrabold text-xl tabular-nums text-slate-900 dark:text-white mt-1">
                {plan.recommendedPurifierRuntimeHours}
                <span className="text-xs font-normal text-slate-400 ml-1">hrs/day</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-400">
              Estimated Indoor PM2.5 Impact
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Outdoor ambient</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {telemetry.pm25} µg/m³
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div className="h-full rounded-full bg-rose-500" style={{ width: '100%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Sealed indoor (no purifier)</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    ~{plan.estimatedIndoorPm25WithoutPurifier} µg/m³
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${Math.round((plan.estimatedIndoorPm25WithoutPurifier / maxPm) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500 dark:text-slate-400">Sealed + HEPA active</span>
                  <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                    ~{plan.estimatedIndoorPm25WithPurifier} µg/m³
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${Math.max(6, Math.round((plan.estimatedIndoorPm25WithPurifier / maxPm) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Checklist */}
        <section className="lg:col-span-7 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Wind className="w-5 h-5 text-emerald-500" />
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
                Home Shield Checklist
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {checkedIds.length}/{plan.diyActionTips.length} done
            </span>
          </div>

          <div className="space-y-2.5">
            {plan.diyActionTips.map((tip) => {
              const checked = checkedIds.includes(tip.id);
              return (
                <button
                  key={tip.id}
                  onClick={() => toggleItem(tip.id)}
                  className={cn(
                    'w-full text-left p-4 rounded-xl border flex items-start gap-3.5 transition-all',
                    checked
                      ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                      : 'border-slate-200/80 dark:border-white/[0.06] hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  )}
                >
                  <span
                    className={cn(
                      'w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors',
                      checked
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-white/20'
                    )}
                  >
                    {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          checked
                            ? 'text-slate-500 dark:text-slate-400 line-through'
                            : 'text-slate-900 dark:text-white'
                        )}
                      >
                        {tip.title}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400">
                        {tip.impact}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      {tip.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
