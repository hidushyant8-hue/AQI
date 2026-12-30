# VayuPulse — Urban Air Intelligence Studio

Live urban air quality intelligence, interactive biological exposure modeling, diurnal smog forecasting, indoor air mitigation, and low-emission commute comparisons.

## Highlights

- **Live Observatory**: Real-time atmospheric telemetry from Open-Meteo (PM2.5, PM10, NO₂, O₃, SO₂, CO, temperature, humidity, wind) paired with an animated radial AQI gauge, WHO 24-hour guideline comparison bars, and dynamic atmospheric color tinting.
- **Interactive Risk Profiler**: Switch between 6 vulnerability profiles (Asthmatic, Infant Care, Senior 60+, Outdoor Athlete, Commuter, General Adult) and tune **exposure duration (15–240 min)** and **exertion level** to simulate risk scores and estimated PM2.5 inhalation in real time.
- **24-Hour Smog Timeline**: Smooth interactive SVG dispersion curve with hover tooltips, solar convective mixing band highlighting, activity-specific optimal 2-hour windows, and hourly breakdowns.
- **Indoor Shield**: Live ventilation status based on atmospheric mixing hours, before/after HEPA PM2.5 filtration comparison, purifier runtime recommendation, and an interactive home checklist.
- **Eco Commute Calculator**: Adjustable distance slider (2–50 km) comparing inhaled PM2.5 (µg) and CO₂ emissions (kg) across Metro, E-Bus, Carpool, City Bus, Solo Car, and Two-Wheeler.
- **City Radar**: Compare 24 major Indian urban hubs side by side with regional filtering, live search, sorting, and one-click switching.
- **AI Advisor**: Context-aware conversational advisor with XSS & prompt-injection guardrails, powered by an instant deterministic edge engine with optional Google Gemini integration (`VITE_GEMINI_API_KEY`).
- **Command Palette (`⌘K` / `Ctrl+K`)**: Search preset hubs or any city globally via Open-Meteo geocoding, plus one-click GPS detection and downloadable advisory reports.

## Tech Stack

- React 18, TypeScript (strict), Vite 5
- Tailwind CSS 3 (Obsidian Dark & Alabaster Light themes)
- Custom SVG Data Visualizations
- Open-Meteo Air Quality, Weather & Geocoding APIs (no API key required)
- Vitest for unit testing

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Optional Gemini Integration

Copy `.env.example` to `.env` and add your key:

```env
VITE_GEMINI_API_KEY=your_key_here
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## License

MIT
