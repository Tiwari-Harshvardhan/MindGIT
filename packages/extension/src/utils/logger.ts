type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  private level: LogLevel = 'info';

  constructor() {
    // Check if in development mode
    // In Chrome extensions, we can check if we're in dev mode
    try {
      // @ts-ignore - chrome.runtime.getManifest is available
      const manifest = chrome.runtime.getManifest();
      // If we're in development, enable debug logging
      if (manifest.version && manifest.version.includes('dev')) {
        this.level = 'debug';
      }
    } catch {
      // Default to info
      this.level = 'info';
    }
  }

  private log(level: LogLevel, message: string, ...args: any[]) {
    if (this.shouldLog(level)) {
      const prefix = `[MindGit] [${level.toUpperCase()}]`;
      console[level](prefix, message, ...args);
    }
  }

  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  debug(message: string, ...args: any[]) {
    this.log('debug', message, ...args);
  }

  info(message: string, ...args: any[]) {
    this.log('info', message, ...args);
  }

  warn(message: string, ...args: any[]) {
    this.log('warn', message, ...args);
  }

  error(message: string, ...args: any[]) {
    this.log('error', message, ...args);
  }
}

export const logger = new Logger();