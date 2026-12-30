const isDev = typeof import.meta !== 'undefined' && import.meta.env?.DEV;

export const logger = {
  info: (message: string, context?: unknown) => {
    if (isDev) console.info(`[VayuPulse] ${message}`, context ?? '');
  },
  warn: (message: string, context?: unknown) => {
    if (isDev) console.warn(`[VayuPulse] ${message}`, context ?? '');
  },
  error: (message: string, context?: unknown) => {
    if (isDev) console.error(`[VayuPulse] ${message}`, context ?? '');
  },
};
