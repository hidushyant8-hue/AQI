import React from 'react';
import { AqiCategory } from '../../types/aqi';
import { getAqiTheme } from '../../services/openMeteoApi';

interface AqiArcGaugeProps {
  aqi: number;
  category: AqiCategory;
  size?: number;
}

export const AqiArcGauge: React.FC<AqiArcGaugeProps> = ({ aqi, category, size = 220 }) => {
  const theme = getAqiTheme(category);
  const maxAqi = 500;
  const clamped = Math.min(maxAqi, Math.max(0, aqi));
  const ratio = clamped / maxAqi;

  const stroke = 12;
  const radius = (size - stroke * 2) / 2;
  const center = size / 2;

  // 260-degree sweep from 140° to 400°
  const startAngle = 140;
  const sweepAngle = 260;
  const polarToCartesian = (angleDeg: number, r = radius) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, endDeg: number, r = radius) => {
    const start = polarToCartesian(endDeg, r);
    const end = polarToCartesian(startDeg, r);
    const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
  };

  const trackPath = describeArc(startAngle, startAngle + sweepAngle);
  const valueAngle = startAngle + sweepAngle * Math.max(0.02, ratio);
  const valuePath = describeArc(startAngle, valueAngle);

  const ticks = [0, 50, 100, 200, 300, 400, 500];

  return (
    <div className="relative inline-flex items-center justify-center select-none" style={{ width: size, height: size * 0.92 }}>
      <svg width={size} height={size * 0.92} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <filter id="aqi-arc-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle tick marks */}
        {ticks.map((val) => {
          const angle = startAngle + (val / maxAqi) * sweepAngle;
          const inner = polarToCartesian(angle, radius - stroke - 5);
          const outer = polarToCartesian(angle, radius - stroke - 1);
          return (
            <line
              key={val}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              className="stroke-slate-300 dark:stroke-white/15"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Track */}
        <path
          d={trackPath}
          fill="none"
          className="stroke-slate-200 dark:stroke-white/[0.08]"
          strokeWidth={stroke}
          strokeLinecap="round"
        />

        {/* Active value arc */}
        <path
          d={valuePath}
          fill="none"
          stroke={theme.hex}
          strokeWidth={stroke}
          strokeLinecap="round"
          filter="url(#aqi-arc-glow)"
          className="transition-all duration-700 ease-out"
        />
      </svg>

      {/* Centered readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 text-center">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          US AQI
        </span>
        <span className="font-display font-extrabold tabular-nums text-5xl sm:text-[56px] leading-none tracking-tight text-slate-900 dark:text-white mt-1">
          {aqi}
        </span>
        <span
          className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${theme.badge}`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: theme.hex }}
          />
          {category}
        </span>
      </div>
    </div>
  );
};
