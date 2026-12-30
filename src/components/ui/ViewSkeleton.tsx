import React from 'react';

export const ViewSkeleton: React.FC = () => (
  <div className="space-y-5 animate-pulse">
    <div className="h-44 rounded-2xl bg-slate-200/70 dark:bg-white/[0.04]" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-28 rounded-2xl bg-slate-200/70 dark:bg-white/[0.04]" />
      <div className="h-28 rounded-2xl bg-slate-200/70 dark:bg-white/[0.04]" />
      <div className="h-28 rounded-2xl bg-slate-200/70 dark:bg-white/[0.04]" />
    </div>
  </div>
);
