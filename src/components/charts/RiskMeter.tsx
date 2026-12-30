import React from 'react';
import { RiskAssessment } from '../../types/aqi';

interface RiskMeterProps {
  score: number;
  level: RiskAssessment['riskLevel'];
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ score, level }) => {
  const colorMap: Record<RiskAssessment['riskLevel'], string> = {
    Minimal: '#10B981',
    Guarded: '#EAB308',
    Elevated: '#F97316',
    High: '#F43F5E',
    Critical: '#DC2626',
  };
  const strokeColor = colorMap[level];
  const radius = 74;
  const circumference = Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width="184" height="106" viewBox="0 0 184 106" className="overflow-visible">
        <path
          d="M 18 92 A 74 74 0 0 1 166 92"
          fill="none"
          className="stroke-slate-200 dark:stroke-white/[0.08]"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 18 92 A 74 74 0 0 1 166 92"
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute bottom-1 flex flex-col items-center">
        <span className="font-display font-extrabold text-4xl leading-none tabular-nums text-slate-900 dark:text-white">
          {score}
        </span>
        <span
          className="text-[11px] font-mono uppercase tracking-[0.16em] font-semibold mt-1"
          style={{ color: strokeColor }}
        >
          {level}
        </span>
      </div>
    </div>
  );
};
