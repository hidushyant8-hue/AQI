import React from 'react';
import {
  Activity,
  Clock,
  Compass,
  Download,
  Home,
  LocateFixed,
  MapPin,
  Moon,
  Radio,
  ShieldAlert,
  Sparkles,
  Sun,
  Check,
  Search,
} from 'lucide-react';
import { ActiveView, CityPreset, PollutantTelemetry } from '../../types/aqi';
import { getAqiTheme } from '../../services/openMeteoApi';
import { ThemeMode } from '../../hooks/useTheme';
import { cn } from '../../utils/cn';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  selectedCity: CityPreset;
  telemetry: PollutantTelemetry;
  onOpenSearch: () => void;
  onDetectLocation: () => void;
  isGpsActive: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onExportReport: () => void;
  reportExported: boolean;
}

const NAV_ITEMS: { id: ActiveView; label: string; icon: React.ElementType; hint: string }[] = [
  { id: 'observatory', label: 'Observatory', icon: Activity, hint: 'Live' },
  { id: 'risk', label: 'Risk Profiler', icon: ShieldAlert, hint: 'Studio' },
  { id: 'timeline', label: 'Smog Timeline', icon: Clock, hint: '24h' },
  { id: 'indoor', label: 'Indoor Shield', icon: Home, hint: 'IAQ' },
  { id: 'commute', label: 'Eco Commute', icon: Compass, hint: 'CO₂' },
  { id: 'radar', label: 'City Radar', icon: Radio, hint: '24' },
  { id: 'advisor', label: 'AI Advisor', icon: Sparkles, hint: 'Chat' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  selectedCity,
  telemetry,
  onOpenSearch,
  onDetectLocation,
  isGpsActive,
  theme,
  onToggleTheme,
  onExportReport,
  reportExported,
}) => {
  const aqiTheme = getAqiTheme(telemetry.category);

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 h-screen sticky top-0 border-r border-slate-200/80 dark:border-white/[0.06] bg-white/80 dark:bg-obsidian-900/90 backdrop-blur-xl px-3.5 py-5 justify-between"
    >
      <div className="space-y-5">
        {/* Brand mark */}
        <div className="flex items-center gap-2.5 px-2">
          <div className="w-8 h-8 rounded-xl bg-obsidian-900 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="8"
                stroke={aqiTheme.hex}
                strokeWidth="2.2"
                strokeDasharray="38 14"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="3" fill={aqiTheme.hex} />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-[15px] tracking-tight text-slate-900 dark:text-white leading-tight">
              VayuPulse
            </div>
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
              Air Intelligence
            </div>
          </div>
        </div>

        {/* Active city switcher button */}
        <button
          onClick={onOpenSearch}
          className="w-full text-left p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.07] bg-slate-50/80 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors group"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {selectedCity.name}
              </span>
            </div>
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: aqiTheme.hex }}
            />
          </div>
          <div className="flex items-center justify-between mt-1.5 pl-5">
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              AQI {telemetry.aqi} · {telemetry.category}
            </span>
            <Search className="w-3 h-3 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200" aria-hidden="true" />
          </div>
        </button>

        {/* Navigation links */}
        <nav className="space-y-1">
          <div className="px-2.5 pb-1 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            Workspace
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectView(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[13px] font-medium transition-all',
                  active
                    ? 'bg-slate-900 text-white dark:bg-white/[0.09] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className="w-4 h-4"
                    style={active ? { color: aqiTheme.hex } : undefined}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>
                <span
                  className={cn(
                    'text-[10px] font-mono px-1.5 py-0.5 rounded-md',
                    active
                      ? 'bg-white/15 text-white/90'
                      : 'text-slate-400 dark:text-slate-500'
                  )}
                >
                  {item.hint}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom utility controls */}
      <div className="space-y-2 pt-4 border-t border-slate-200/70 dark:border-white/[0.06]">
        <button
          onClick={onExportReport}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
        >
          {reportExported ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
          ) : (
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{reportExported ? 'Advisory saved' : 'Export advisory'}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onDetectLocation}
            title="Use current GPS location"
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium border transition-colors',
              isGpsActive
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'border-slate-200/80 dark:border-white/[0.07] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
            )}
          >
            <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
            <span>GPS</span>
          </button>
          <button
            onClick={onToggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-medium border border-slate-200/80 dark:border-white/[0.07] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        <div className="px-2 pt-1 flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1.5">
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                telemetry.source === 'live_open_meteo' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              )}
            />
            {telemetry.source === 'live_open_meteo' ? 'Open-Meteo Live' : 'Baseline Data'}
          </span>
        </div>
      </div>
    </aside>
  );
};
