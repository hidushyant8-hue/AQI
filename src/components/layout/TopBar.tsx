import React from 'react';
import { LocateFixed, Moon, RefreshCw, Search, Sun } from 'lucide-react';
import { ActiveView, CityPreset, PollutantTelemetry } from '../../types/aqi';
import { getAqiTheme } from '../../services/openMeteoApi';
import { ThemeMode } from '../../hooks/useTheme';
import { cn } from '../../utils/cn';

interface TopBarProps {
  activeView: ActiveView;
  selectedCity: CityPreset;
  telemetry: PollutantTelemetry;
  isLoading: boolean;
  onRefresh: () => void;
  onOpenSearch: () => void;
  onDetectLocation: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const VIEW_TITLES: Record<ActiveView, { title: string; subtitle: string }> = {
  observatory: { title: 'Live Observatory', subtitle: 'Real-time atmospheric telemetry & exposure overview' },
  risk: { title: 'Risk Profiler', subtitle: 'Interactive biological vulnerability modeling' },
  timeline: { title: 'Smog Timeline', subtitle: '24-hour diurnal dispersion & safe windows' },
  indoor: { title: 'Indoor Shield', subtitle: 'Ventilation timing & HEPA purifier protocol' },
  commute: { title: 'Eco Commute', subtitle: 'PM2.5 inhalation vs. CO₂ across transit modes' },
  radar: { title: 'City Radar', subtitle: 'Compare air quality across Indian urban hubs' },
  advisor: { title: 'AI Advisor', subtitle: 'Context-aware air quality guidance' },
};

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  selectedCity,
  telemetry,
  isLoading,
  onRefresh,
  onOpenSearch,
  onDetectLocation,
  theme,
  onToggleTheme,
}) => {
  const meta = VIEW_TITLES[activeView];
  const aqiTheme = getAqiTheme(telemetry.category);

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/[0.06] bg-[#F4F5F7]/80 dark:bg-obsidian-950/80 backdrop-blur-xl flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 dark:text-white truncate">
            {meta.title}
          </h1>
          <span
            className={cn(
              'hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-mono font-medium border tabular-nums',
              aqiTheme.badge
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: aqiTheme.hex }} />
            {selectedCity.name} · {telemetry.aqi}
          </span>
        </div>
        <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 truncate">
          {meta.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-obsidian-900 hover:bg-slate-50 dark:hover:bg-obsidian-800 text-xs text-slate-500 dark:text-slate-400 transition-colors"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden md:inline">Search city…</span>
          <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={onDetectLocation}
          aria-label="Detect GPS location"
          className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-obsidian-900 text-slate-600 dark:text-slate-300"
        >
          <LocateFixed className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-obsidian-900 text-slate-600 dark:text-slate-300"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          onClick={onRefresh}
          aria-label="Refresh telemetry"
          title="Refresh live air quality telemetry"
          className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-obsidian-900 hover:bg-slate-50 dark:hover:bg-obsidian-800 text-slate-600 dark:text-slate-300 transition-colors"
        >
          <RefreshCw className={cn('w-3.5 h-3.5', isLoading && 'animate-spin')} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
