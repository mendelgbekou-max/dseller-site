/**
 * Simple error tracking and logging utility.
 * In a production environment, this could be integrated with services like Sentry, LogRocket, or a custom backend.
 */

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface ErrorEvent {
  message: string;
  stack?: string;
  severity: ErrorSeverity;
  timestamp: string;
  metadata?: Record<string, any>;
  url: string;
}

class Logger {
  private static instance: Logger;
  private isDevelopment = import.meta.env.DEV;

  private constructor() {
    this.setupGlobalHandlers();
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private isIgnoredError(str: string): boolean {
    const s = str.toLowerCase();
    return (
      s.includes('websocket') ||
      s.includes('vite') ||
      s.includes('hmr') ||
      s.includes('hot reload') ||
      s.includes('resizeobserver') ||
      s.includes('script error') ||
      s.includes('aborterror')
    );
  }

  private setupGlobalHandlers() {
    if (typeof window === 'undefined') return;

    window.addEventListener('error', (event) => {
      const msg = event.message || '';
      const filename = event.filename || '';
      const errorStr = event.error ? (event.error.stack || event.error.message || String(event.error)) : '';
      const combined = `${msg} ${filename} ${errorStr}`;

      if (this.isIgnoredError(combined) || (!event.error && !event.message)) {
        return;
      }

      this.log({
        message: event.message || 'Window Error Event',
        stack: event.error?.stack,
        severity: ErrorSeverity.HIGH,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        metadata: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      const reason = event.reason;
      const reasonStr = reason ? (reason.message || reason.stack || String(reason)) : '';
      
      if (this.isIgnoredError(reasonStr)) {
        return;
      }

      this.log({
        message: `Unhandled Promise Rejection: ${reasonStr || 'Unknown reason'}`,
        stack: reason instanceof Error ? reason.stack : undefined,
        severity: ErrorSeverity.HIGH,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        metadata: {
          reason: typeof reason === 'object' ? JSON.stringify(reason) : String(reason),
        },
      });
    });
  }

  public log(event: ErrorEvent) {
    if (this.isDevelopment) {
      if (event.stack) {
        console.group(`[Error Tracker] ${event.severity.toUpperCase()}: ${event.message}`);
        console.error('Stack:', event.stack);
        console.info('Metadata:', event.metadata);
        console.info('URL:', event.url);
        console.info('Timestamp:', event.timestamp);
        console.groupEnd();
      } else {
        console.warn(`[Error Tracker] ${event.severity.toUpperCase()}: ${event.message}`, event.metadata || {});
      }
    }
  }

  public captureException(error: Error | unknown, severity: ErrorSeverity = ErrorSeverity.MEDIUM, metadata?: Record<string, any>) {
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;

    this.log({
      message,
      stack,
      severity,
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : 'server-side',
      metadata,
    });
  }
}

export const logger = Logger.getInstance();
