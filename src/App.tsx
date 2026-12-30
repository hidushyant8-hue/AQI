import React, { useState, useMemo, useEffect, useCallback, lazy, Suspense } from 'react';
import { ActiveView, ExertionLevel, VulnerabilityProfile } from './types/aqi';
import { PERSONA_PROFILES, calculatePersonalRisk } from './engines/vulnerabilityEngine';
import { calculateIaqMitigation } from './engines/iaqMitigationEngine';
import { getAqiTheme } from './services/openMeteoApi';
import { useTheme } from './hooks/useTheme';
import { useAirQuality } from './hooks/useAirQuality';
import { useGeolocation } from './hooks/useGeolocation';
import { useHealthReport } from './hooks/useHealthReport';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MobileDock } from './components/layout/MobileDock';
import { CitySearchModal } from './components/modals/CitySearchModal';
import { ViewSkeleton } from './components/ui/ViewSkeleton';
import { ObservatoryView } from './components/views/ObservatoryView';

const RiskProfilerView = lazy(() =>
  import('./components/views/RiskProfilerView').then((m) => ({ default: m.RiskProfilerView }))
);
const SmogTimelineView = lazy(() =>
  import('./components/views/SmogTimelineView').then((m) => ({ default: m.SmogTimelineView }))
);
const IndoorShieldView = lazy(() =>
  import('./components/views/IndoorShieldView').then((m) => ({ default: m.IndoorShieldView }))
);
const EcoCommuteView = lazy(() =>
  import('./components/views/EcoCommuteView').then((m) => ({ default: m.EcoCommuteView }))
);
const CityRadarView = lazy(() =>
  import('./components/views/CityRadarView').then((m) => ({ default: m.CityRadarView }))
);
const AdvisorView = lazy(() =>
  import('./components/views/AdvisorView').then((m) => ({ default: m.AdvisorView }))
);

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const {
    selectedCity,
    telemetry,
    forecasts,
    isLoading,
    selectCity,
    selectCityById,
    refreshTelemetry,
  } = useAirQuality();
  const { isGpsLocated, isDetecting, detectLocation, resetGpsStatus } = useGeolocation();

  const [activeView, setActiveView] = useState<ActiveView>('observatory');
  const [searchOpen, setSearchOpen] = useState(false);

  const [selectedPersona, setSelectedPersona] = useState<VulnerabilityProfile>(
    PERSONA_PROFILES.asthmatic
  );
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [exertion, setExertion] = useState<ExertionLevel>('low');

  const risk = useMemo(
    () =>
      calculatePersonalRisk(telemetry, selectedPersona, {
        activityType:
          exertion === 'high'
            ? 'outdoor_exercise'
            : exertion === 'moderate'
            ? 'commute'
            : 'indoor_work',
        durationMinutes,
        exertionLevel: exertion,
      }),
    [telemetry, selectedPersona, durationMinutes, exertion]
  );

  const iaq = useMemo(() => calculateIaqMitigation(telemetry), [telemetry]);

  const { reportExported, exportHealthReport } = useHealthReport({
    city: selectedCity,
    telemetry,
    persona: selectedPersona,
    riskAssessment: risk,
    iaqPlan: iaq,
  });

  // Apply dynamic AQI CSS variables for organic glow & slider accents
  const aqiTheme = getAqiTheme(telemetry.category);
  useEffect(() => {
    document.documentElement.style.setProperty('--aqi-accent', aqiTheme.hex);
    document.documentElement.style.setProperty('--aqi-glow', aqiTheme.glow);
  }, [aqiTheme.hex, aqiTheme.glow]);

  // Global Cmd/Ctrl + K command palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectCity = useCallback(
    (city: typeof selectedCity) => {
      resetGpsStatus();
      selectCity(city);
      setActiveView('observatory');
    },
    [resetGpsStatus, selectCity]
  );

  const handleSelectCityId = useCallback(
    (id: string) => {
      resetGpsStatus();
      selectCityById(id);
    },
    [resetGpsStatus, selectCityById]
  );

  const handleDetectLocation = useCallback(() => {
    detectLocation((gpsCity) => {
      selectCity(gpsCity);
      setActiveView('observatory');
    });
  }, [detectLocation, selectCity]);

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] dark:bg-obsidian-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        selectedCity={selectedCity}
        telemetry={telemetry}
        onOpenSearch={() => setSearchOpen(true)}
        onDetectLocation={handleDetectLocation}
        isGpsActive={isGpsLocated}
        theme={theme}
        onToggleTheme={toggleTheme}
        onExportReport={exportHealthReport}
        reportExported={reportExported}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeView={activeView}
          selectedCity={selectedCity}
          telemetry={telemetry}
          isLoading={isLoading || isDetecting}
          onRefresh={refreshTelemetry}
          onOpenSearch={() => setSearchOpen(true)}
          onDetectLocation={handleDetectLocation}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          {activeView === 'observatory' && (
            <ObservatoryView
              city={selectedCity}
              telemetry={telemetry}
              forecasts={forecasts}
              persona={selectedPersona}
              risk={risk}
              iaq={iaq}
              onSelectCityId={handleSelectCityId}
              onNavigate={setActiveView}
            />
          )}

          {activeView !== 'observatory' && (
            <Suspense fallback={<ViewSkeleton />}>
              {activeView === 'risk' && (
                <RiskProfilerView
                  telemetry={telemetry}
                  selectedPersona={selectedPersona}
                  onSelectPersona={setSelectedPersona}
                  durationMinutes={durationMinutes}
                  onChangeDuration={setDurationMinutes}
                  exertion={exertion}
                  onChangeExertion={setExertion}
                />
              )}
              {activeView === 'timeline' && (
                <SmogTimelineView forecasts={forecasts} persona={selectedPersona} />
              )}
              {activeView === 'indoor' && (
                <IndoorShieldView plan={iaq} telemetry={telemetry} />
              )}
              {activeView === 'commute' && <EcoCommuteView telemetry={telemetry} />}
              {activeView === 'radar' && (
                <CityRadarView
                  activeCityId={selectedCity.id}
                  onSelectCity={handleSelectCity}
                />
              )}
              {activeView === 'advisor' && (
                <AdvisorView
                  telemetry={telemetry}
                  persona={selectedPersona}
                  cityName={selectedCity.name}
                />
              )}
            </Suspense>
          )}
        </main>
      </div>

      <MobileDock activeView={activeView} onSelectView={setActiveView} />

      <CitySearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectCity={handleSelectCity}
        activeCityId={selectedCity.id}
      />
    </div>
  );
};
