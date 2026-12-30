import React from 'react';
import {
  Activity,
  Clock,
  Compass,
  Home,
  Radio,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ActiveView } from '../../types/aqi';
import { cn } from '../../utils/cn';

interface MobileDockProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
}

const ITEMS: { id: ActiveView; label: string; icon: React.ElementType }[] = [
  { id: 'observatory', label: 'Live', icon: Activity },
  { id: 'risk', label: 'Risk', icon: ShieldAlert },
  { id: 'timeline', label: '24h', icon: Clock },
  { id: 'indoor', label: 'Indoor', icon: Home },
  { id: 'commute', label: 'Travel', icon: Compass },
  { id: 'radar', label: 'Cities', icon: Radio },
  { id: 'advisor', label: 'AI', icon: Sparkles },
];

export const MobileDock: React.FC<MobileDockProps> = ({ activeView, onSelectView }) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-3 inset-x-3 z-40 rounded-2xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-obsidian-900/90 backdrop-blur-xl shadow-2xl px-1.5 py-1.5 flex items-center justify-between"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onSelectView(item.id)}
            className={cn(
              'flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-[10px] font-medium transition-colors',
              active
                ? 'bg-slate-900 text-white dark:bg-white/10 dark:text-white'
                : 'text-slate-500 dark:text-slate-400'
            )}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
