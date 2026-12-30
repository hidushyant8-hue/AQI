import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { CityPreset, CityRegion } from '../../types/aqi';
import { INDIAN_CITIES } from '../../data/cities';
import { getAqiTheme } from '../../services/openMeteoApi';
import { cn } from '../../utils/cn';

interface CityRadarViewProps {
  activeCityId: string;
  onSelectCity: (city: CityPreset) => void;
}

const REGIONS: ('All' | CityRegion)[] = ['All', 'North', 'West & Central', 'South', 'East & Northeast'];

export const CityRadarView: React.FC<CityRadarViewProps> = ({ activeCityId, onSelectCity }) => {
  const [region, setRegion] = useState<'All' | CityRegion>('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'worst' | 'cleanest' | 'pm25'>('worst');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = INDIAN_CITIES.filter((c) => {
      if (region !== 'All' && c.region !== region) return false;
      if (q && !c.name.toLowerCase().includes(q) && !c.state.toLowerCase().includes(q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sort === 'cleanest') return a.defaultTelemetry.aqi - b.defaultTelemetry.aqi;
      if (sort === 'pm25') return b.defaultTelemetry.pm25 - a.defaultTelemetry.pm25;
      return b.defaultTelemetry.aqi - a.defaultTelemetry.aqi;
    });
  }, [region, query, sort]);

  return (
    <div className="space-y-5">
      {/* Controls */}
      <section className="surface-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((r) => (
            <button
              key={r}
              onClick={() => setRegion(r)}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors',
                region === r
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-obsidian-950 dark:border-white'
                  : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              )}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-52">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter cities…"
              className="w-full h-9 pl-8 pr-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-obsidian-850 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'worst' | 'cleanest' | 'pm25')}
            className="h-9 px-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-obsidian-850 text-xs text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="worst">Worst AQI first</option>
            <option value="cleanest">Cleanest first</option>
            <option value="pm25">Highest PM2.5</option>
          </select>
        </div>
      </section>

      {/* City Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((city) => {
          const t = city.defaultTelemetry;
          const theme = getAqiTheme(t.category);
          const active = city.id === activeCityId;
          return (
            <button
              key={city.id}
              onClick={() => onSelectCity(city)}
              className={cn(
                'surface-card p-5 text-left hover:border-slate-300 dark:hover:border-white/20 transition-all group flex flex-col justify-between gap-4',
                active && 'ring-1 ring-emerald-500/50'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-400">
                    {city.region}
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mt-0.5">
                    {city.name}
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{city.state}</div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="font-display font-extrabold text-3xl tabular-nums text-slate-900 dark:text-white">
                    {t.aqi}
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border',
                      theme.badge
                    )}
                  >
                    {t.category}
                  </span>
                </div>

                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, Math.round((t.aqi / 450) * 100))}%`,
                      backgroundColor: theme.hex,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>PM2.5 {t.pm25}</span>
                  <span>NO₂ {t.no2}</span>
                  <span>{t.temperature}°C</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
