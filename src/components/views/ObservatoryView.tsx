import React from 'react';
import {
  ArrowUpRight,
  Droplets,
  ShieldAlert,
  Thermometer,
  Wind,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  ActiveView,
  CityPreset,
  HourlyForecast,
  IaqMitigationPlan,
  PollutantTelemetry,
  RiskAssessment,
  VulnerabilityProfile,
} from '../../types/aqi';
import { getAqiTheme } from '../../services/openMeteoApi';
import { INDIAN_CITIES } from '../../data/cities';
import { AqiArcGauge } from '../charts/AqiArcGauge';
import { DiurnalAreaChart } from '../charts/DiurnalAreaChart';
import { cn } from '../../utils/cn';

interface ObservatoryViewProps {
  city: CityPreset;
  telemetry: PollutantTelemetry;
  forecasts: HourlyForecast[];
  persona: VulnerabilityProfile;
  risk: RiskAssessment;
  iaq: IaqMitigationPlan;
  onSelectCityId: (id: string) => void;
  onNavigate: (view: ActiveView) => void;
}

const QUICK_CITIES = ['delhi', 'mumbai', 'bengaluru', 'kolkata', 'hyderabad', 'goa'];

export const ObservatoryView: React.FC<ObservatoryViewProps> = ({
  city,
  telemetry,
  forecasts,
  persona,
  risk,
  iaq,
  onSelectCityId,
  onNavigate,
}) => {
  const aqiTheme = getAqiTheme(telemetry.category);

  const pollutants = [
    { key: 'PM2.5', value: telemetry.pm25, unit: 'µg/m³', who: 15, desc: 'Fine alveolar dust' },
    { key: 'PM10', value: telemetry.pm10, unit: 'µg/m³', who: 45, desc: 'Coarse road dust' },
    { key: 'NO₂', value: telemetry.no2, unit: 'µg/m³', who: 25, desc: 'Traffic exhaust' },
    { key: 'O₃', value: telemetry.o3, unit: 'µg/m³', who: 100, desc: 'Surface ozone' },
    { key: 'SO₂', value: telemetry.so2, unit: 'µg/m³', who: 40, desc: 'Industrial gas' },
    { key: 'CO', value: telemetry.co, unit: 'mg/m³', who: 4, desc: 'Carbon monoxide' },
  ];

  return (
    <div className="space-y-5">
      {/* Row 1: Hero Atmospheric Card + Personal Risk & Indoor Strip */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Hero Gauge Card */}
        <section className="xl:col-span-7 surface-card atmosphere-wash p-6 sm:p-7 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-4 min-w-0 flex-1">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  <span>{city.state}</span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {city.lat.toFixed(2)}°N, {city.lon.toFixed(2)}°E
                  </span>
                </div>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 dark:text-white mt-1 tracking-tight">
                  {city.name}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-md leading-relaxed">
                  {risk.primaryAlert}
                </p>
              </div>

              {/* Weather & Dominant Metrics */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="surface-subtle px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                    Temp
                  </div>
                  <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {telemetry.temperature}°C
                  </div>
                </div>
                <div className="surface-subtle px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                    Humidity
                  </div>
                  <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {telemetry.humidity}%
                  </div>
                </div>
                <div className="surface-subtle px-3 py-2.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                    Wind
                  </div>
                  <div className="font-mono font-semibold text-sm text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {telemetry.windSpeed} km/h
                  </div>
                </div>
              </div>

              {/* Quick Hub Switcher */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {QUICK_CITIES.map((id) => {
                  const preset = INDIAN_CITIES.find((c) => c.id === id);
                  if (!preset) return null;
                  const active = preset.id === city.id;
                  return (
                    <button
                      key={id}
                      onClick={() => onSelectCityId(id)}
                      className={cn(
                        'px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors',
                        active
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-obsidian-950 dark:border-white'
                          : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                      )}
                    >
                      {preset.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-center shrink-0">
              <AqiArcGauge aqi={telemetry.aqi} category={telemetry.category} size={220} />
            </div>
          </div>
        </section>

        {/* Right Stack: Risk Snapshot + Indoor Ventilation Status */}
        <div className="xl:col-span-5 flex flex-col gap-5">
          <section className="surface-card p-6 flex-1 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                  Personal Exposure Score
                </span>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white mt-0.5">
                  {persona.title}
                </h3>
              </div>
              <button
                onClick={() => onNavigate('risk')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
              >
                Tune
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-end justify-between gap-4 my-5">
              <div>
                <div className="font-display font-extrabold text-5xl tabular-nums text-slate-900 dark:text-white leading-none">
                  {risk.riskScore}
                  <span className="text-lg font-medium text-slate-400 ml-1">/100</span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Mask: <span className="font-semibold text-slate-800 dark:text-slate-200">{risk.maskRecommendation}</span>
                </div>
              </div>
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold"
                style={{
                  borderColor: `${aqiTheme.hex}40`,
                  backgroundColor: `${aqiTheme.hex}18`,
                  color: aqiTheme.hex,
                }}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {risk.riskLevel}
              </div>
            </div>

            {/* Horizontal severity bar */}
            <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${risk.riskScore}%`, backgroundColor: aqiTheme.hex }}
              />
            </div>
          </section>

          <section className="surface-card p-5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border',
                  iaq.ventilationRecommendedNow
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-500'
                    : 'bg-amber-500/10 border-amber-500/25 text-amber-500'
                )}
              >
                {iaq.ventilationRecommendedNow ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <AlertTriangle className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  {iaq.ventilationRecommendedNow ? 'Safe to ventilate briefly' : 'Keep windows sealed'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Purifier: <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{iaq.purifierMode}</span> · {iaq.recommendedPurifierRuntimeHours}h/day
                </div>
              </div>
            </div>
            <button
              onClick={() => onNavigate('indoor')}
              className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-200 shrink-0 transition-colors"
            >
              Details
            </button>
          </section>
        </div>
      </div>

      {/* Row 2: Pollutant Breakdown Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">
            Pollutant Telemetry vs. WHO 24h Guideline
          </h3>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Dominant: <span className="text-slate-800 dark:text-slate-200 font-semibold">{telemetry.dominantPollutant}</span>
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {pollutants.map((p) => {
            const ratio = p.value / p.who;
            const barPct = Math.min(100, Math.round((ratio / 4) * 100));
            const statusColor =
              ratio <= 1 ? '#10B981' : ratio <= 2 ? '#EAB308' : ratio <= 4 ? '#F97316' : '#F43F5E';

            return (
              <div key={p.key} className="surface-card p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                      {p.key}
                    </div>
                    <div className="font-display font-bold text-2xl tabular-nums text-slate-900 dark:text-white mt-0.5">
                      {p.value}
                      <span className="text-[11px] font-normal text-slate-400 ml-1">{p.unit}</span>
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md tabular-nums"
                    style={{ backgroundColor: `${statusColor}18`, color: statusColor }}
                  >
                    {ratio.toFixed(1)}×
                  </span>
                </div>

                <div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(8, barPct)}%`, backgroundColor: statusColor }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 truncate">
                    {p.desc} · WHO {p.who}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Row 3: 24h Diurnal Preview */}
      <section className="surface-card p-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">
              24-Hour Dispersion Outlook
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Modeled diurnal smog curve highlighting the midday solar mixing window
            </p>
          </div>
          <button
            onClick={() => onNavigate('timeline')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-slate-200 transition-colors"
          >
            Full timeline
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <DiurnalAreaChart forecasts={forecasts} height={195} compact />
      </section>
    </div>
  );
};
