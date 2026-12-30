import React, { useEffect, useState, useRef } from 'react';
import { Loader2, MapPin, Search, X } from 'lucide-react';
import { CityPreset } from '../../types/aqi';
import { INDIAN_CITIES } from '../../data/cities';
import { getAqiTheme, searchCitiesGeocoding } from '../../services/openMeteoApi';

interface CitySearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectCity: (city: CityPreset) => void;
  activeCityId: string;
}

export const CitySearchModal: React.FC<CitySearchModalProps> = ({
  open,
  onClose,
  onSelectCity,
  activeCityId,
}) => {
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<CityPreset[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
      setRemoteResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setRemoteResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await searchCitiesGeocoding(query);
        setRemoteResults(res);
      } finally {
        setIsSearching(false);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const localMatches = INDIAN_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q) ||
      c.region.toLowerCase().includes(q)
  );

  const pick = (city: CityPreset) => {
    onSelectCity(city);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search cities"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-obsidian-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200/80 dark:border-white/[0.07]">
          <Search className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any Indian or global city…"
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          {isSearching && <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />}
          <button
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2 space-y-3">
          {localMatches.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
                Preset Hubs ({localMatches.length})
              </div>
              <div className="space-y-0.5">
                {localMatches.map((city) => {
                  const theme = getAqiTheme(city.defaultTelemetry.category);
                  const active = city.id === activeCityId;
                  return (
                    <button
                      key={city.id}
                      onClick={() => pick(city)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                        active
                          ? 'bg-slate-100 dark:bg-white/[0.08]'
                          : 'hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {city.name}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {city.state} · {city.region}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border tabular-nums ${theme.badge}`}
                      >
                        {city.defaultTelemetry.aqi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {remoteResults.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] text-slate-400">
                Global Geocoding Results
              </div>
              <div className="space-y-0.5">
                {remoteResults.map((city) => (
                  <button
                    key={city.id}
                    onClick={() => pick(city)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {city.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {city.state} · {city.lat.toFixed(2)}, {city.lon.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">Live fetch</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {localMatches.length === 0 && remoteResults.length === 0 && !isSearching && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No cities matched “{query}”. Try another name.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
