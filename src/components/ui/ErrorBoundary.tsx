import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F4F5F7] dark:bg-obsidian-950 text-slate-900 dark:text-white">
          <div className="surface-card max-w-md w-full p-8 text-center space-y-3">
            <h2 className="font-display font-bold text-lg">Something went wrong</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              VayuPulse hit an unexpected rendering error. Reload to restore the dashboard.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-obsidian-950 text-sm font-semibold"
            >
              Reload app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
