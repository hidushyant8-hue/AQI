import React, { useState } from 'react';
import { HourlyForecast } from '../../types/aqi';
import { getAqiTheme } from '../../services/openMeteoApi';

interface DiurnalAreaChartProps {
  forecasts: HourlyForecast[];
  height?: number;
  compact?: boolean;
}

export const DiurnalAreaChart: React.FC<DiurnalAreaChartProps> = ({
  forecasts,
  height = 240,
  compact = false,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!forecasts.length) return null;

  const width = 760;
  const padLeft = compact ? 12 : 42;
  const padRight = 14;
  const padTop = 24;
  const padBottom = compact ? 24 : 34;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(120, Math.ceil(Math.max(...forecasts.map((f) => f.aqi)) / 50) * 50);
  const minVal = 0;

  const xAt = (idx: number) =>
    padLeft + (idx / Math.max(1, forecasts.length - 1)) * chartW;
  const yAt = (val: number) =>
    padTop + chartH - ((val - minVal) / (maxVal - minVal)) * chartH;

  // Build smooth cubic bezier path
  const points = forecasts.map((f, i) => ({ x: xAt(i), y: yAt(f.aqi) }));
  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = (prev.x + curr.x) / 2;
    linePath += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padTop + chartH} L ${points[0].x} ${padTop + chartH} Z`;

  // Solar mixing window highlight bands (12:00 - 16:00)
  const solarIndices = forecasts
    .map((f, i) => (f.hour >= 12 && f.hour <= 16 ? i : -1))
    .filter((i) => i >= 0);

  const solarStart = solarIndices.length ? xAt(solarIndices[0]) : null;
  const solarEnd = solarIndices.length ? xAt(solarIndices[solarIndices.length - 1]) : null;

  const activePoint = hoveredIdx !== null ? forecasts[hoveredIdx] : null;
  const activeColor = activePoint ? getAqiTheme(activePoint.category).hex : '#10B981';

  const latestColor = getAqiTheme(forecasts[0].category).hex;
  const whoY = maxVal >= 100 ? yAt(50) : null;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="24-hour diurnal AQI dispersion forecast"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id={`diurnal-fill-${compact ? 'c' : 'f'}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={latestColor} stopOpacity="0.28" />
            <stop offset="100%" stopColor={latestColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {!compact &&
          [0, 0.25, 0.5, 0.75, 1].map((t) => {
            const val = Math.round(minVal + (maxVal - minVal) * t);
            const y = yAt(val);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-white/[0.06]"
                  strokeDasharray="3 4"
                />
                <text
                  x={padLeft - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 font-mono"
                  fontSize="10"
                >
                  {val}
                </text>
              </g>
            );
          })}

        {/* Solar mixing highlight band */}
        {solarStart !== null && solarEnd !== null && solarEnd > solarStart && (
          <g>
            <rect
              x={solarStart}
              y={padTop}
              width={solarEnd - solarStart}
              height={chartH}
              rx={6}
              className="fill-emerald-500/[0.08]"
            />
            {!compact && (
              <text
                x={(solarStart + solarEnd) / 2}
                y={padTop - 8}
                textAnchor="middle"
                className="fill-emerald-600 dark:fill-emerald-400 font-mono"
                fontSize="10"
                fontWeight="600"
              >
                Solar Mixing
              </text>
            )}
          </g>
        )}

        {/* Good AQI threshold */}
        {whoY !== null && !compact && (
          <g>
            <line
              x1={padLeft}
              y1={whoY}
              x2={width - padRight}
              y2={whoY}
              stroke="#10B981"
              strokeOpacity="0.45"
              strokeDasharray="4 4"
            />
            <text
              x={width - padRight - 2}
              y={whoY - 5}
              textAnchor="end"
              className="fill-emerald-600/80 dark:fill-emerald-400/80 font-mono"
              fontSize="9"
            >
              Good (50)
            </text>
          </g>
        )}

        {/* Area & Line */}
        <path d={areaPath} fill={`url(#diurnal-fill-${compact ? 'c' : 'f'})`} />
        <path
          d={linePath}
          fill="none"
          stroke={latestColor}
          strokeWidth={2.5}
          strokeLinecap="round"
        />

        {/* X-axis labels */}
        {forecasts.map((f, i) => {
          const step = compact ? 6 : 3;
          if (i % step !== 0 && i !== forecasts.length - 1) return null;
          return (
            <text
              key={f.time + i}
              x={xAt(i)}
              y={height - 6}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 font-mono"
              fontSize="10"
            >
              {f.time}
            </text>
          );
        })}

        {/* Hover guide */}
        {hoveredIdx !== null && (
          <g>
            <line
              x1={xAt(hoveredIdx)}
              y1={padTop}
              x2={xAt(hoveredIdx)}
              y2={padTop + chartH}
              className="stroke-slate-400 dark:stroke-white/25"
              strokeDasharray="3 3"
            />
            <circle
              cx={xAt(hoveredIdx)}
              cy={yAt(forecasts[hoveredIdx].aqi)}
              r={5.5}
              fill={activeColor}
              className="stroke-white dark:stroke-obsidian-900"
              strokeWidth={2}
            />
          </g>
        )}

        {/* Invisible interactive hit columns */}
        {forecasts.map((f, i) => {
          const colW = chartW / Math.max(1, forecasts.length - 1);
          return (
            <rect
              key={`hit-${i}`}
              x={xAt(i) - colW / 2}
              y={padTop}
              width={colW}
              height={chartH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoveredIdx(i)}
              aria-label={`${f.time}: AQI ${f.aqi}`}
            />
          );
        })}
      </svg>

      {/* Floating tooltip */}
      {activePoint && hoveredIdx !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 rounded-xl border border-slate-200 dark:border-white/10 bg-white/95 dark:bg-obsidian-800/95 backdrop-blur-md px-3 py-2 shadow-lg text-xs"
          style={{
            left: `${Math.min(82, Math.max(2, (hoveredIdx / Math.max(1, forecasts.length - 1)) * 100))}%`,
          }}
        >
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {activePoint.time}
            </span>
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: activeColor }}
            />
            <span className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
              AQI {activePoint.aqi}
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            PM2.5 ~{activePoint.pm25} µg/m³ · {activePoint.category}
          </div>
        </div>
      )}
    </div>
  );
};
