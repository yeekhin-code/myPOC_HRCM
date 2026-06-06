import { ErrorLog, ErrorSeverity, ErrorCategory } from '../types';

const STORAGE_KEY = 'hr_system_error_logs';

// Generate unique ID
const generateId = (): string => {
  return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Get browser information
const getBrowserInfo = (): string => {
  const ua = navigator.userAgent;
  let browserName = 'Unknown';

  if (ua.indexOf('Firefox') > -1) {
    browserName = 'Firefox';
  } else if (ua.indexOf('Chrome') > -1) {
    browserName = 'Chrome';
  } else if (ua.indexOf('Safari') > -1) {
    browserName = 'Safari';
  } else if (ua.indexOf('Edge') > -1) {
    browserName = 'Edge';
  }

  return browserName;
};

export class ErrorLogger {
  // Log an error
  static logError(
    message: string,
    options: {
      severity?: ErrorSeverity;
      category?: ErrorCategory;
      error?: Error;
      componentName?: string;
      userId?: string;
      userAction?: string;
      applicationId?: string;
      metadata?: Record<string, any>;
    } = {}
  ): string {
    const errorLog: ErrorLog = {
      id: generateId(),
      timestamp: new Date(),
      severity: options.severity || 'medium',
      category: options.category || 'system',
      message,
      stack: options.error?.stack,
      componentName: options.componentName,
      userId: options.userId,
      userAction: options.userAction,
      applicationId: options.applicationId,
      url: window.location.href,
      browser: getBrowserInfo(),
      resolved: false,
      metadata: options.metadata,
    };

    // Store in localStorage
    const logs = this.getAllLogs();
    logs.unshift(errorLog); // Add to beginning

    // Keep only last 500 errors to prevent storage overflow
    const trimmedLogs = logs.slice(0, 500);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedLogs));
    } catch (storageError) {
      console.error('Failed to store error log:', storageError);
    }

    // Also log to console in development
    if (import.meta.env.DEV) {
      console.error(`[${errorLog.severity.toUpperCase()}] ${errorLog.category}:`, message, options.error);
    }

    return errorLog.id;
  }

  // Get all error logs
  static getAllLogs(): ErrorLog[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];

      const logs = JSON.parse(stored);
      // Parse dates
      return logs.map((log: any) => ({
        ...log,
        timestamp: new Date(log.timestamp),
        resolvedAt: log.resolvedAt ? new Date(log.resolvedAt) : undefined,
      }));
    } catch (error) {
      console.error('Failed to retrieve error logs:', error);
      return [];
    }
  }

  // Get error by ID
  static getErrorById(id: string): ErrorLog | undefined {
    const logs = this.getAllLogs();
    return logs.find(log => log.id === id);
  }

  // Mark error as resolved
  static resolveError(id: string, resolvedBy: string, notes?: string): void {
    const logs = this.getAllLogs();
    const updatedLogs = logs.map(log => {
      if (log.id === id) {
        return {
          ...log,
          resolved: true,
          resolvedAt: new Date(),
          resolvedBy,
          notes,
        };
      }
      return log;
    });

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLogs));
    } catch (error) {
      console.error('Failed to resolve error:', error);
    }
  }

  // Delete an error log
  static deleteError(id: string): void {
    const logs = this.getAllLogs();
    const filteredLogs = logs.filter(log => log.id !== id);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredLogs));
    } catch (error) {
      console.error('Failed to delete error:', error);
    }
  }

  // Clear all error logs
  static clearAllLogs(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear error logs:', error);
    }
  }

  // Get statistics
  static getStatistics(): {
    total: number;
    unresolved: number;
    bySeverity: Record<ErrorSeverity, number>;
    byCategory: Record<ErrorCategory, number>;
    last24Hours: number;
  } {
    const logs = this.getAllLogs();
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const stats = {
      total: logs.length,
      unresolved: logs.filter(log => !log.resolved).length,
      bySeverity: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      } as Record<ErrorSeverity, number>,
      byCategory: {
        ui: 0,
        api: 0,
        validation: 0,
        network: 0,
        system: 0,
        user_action: 0,
      } as Record<ErrorCategory, number>,
      last24Hours: 0,
    };

    logs.forEach(log => {
      stats.bySeverity[log.severity]++;
      stats.byCategory[log.category]++;

      if (log.timestamp >= oneDayAgo) {
        stats.last24Hours++;
      }
    });

    return stats;
  }
}

// Convenience methods for quick logging
export const logError = (message: string, error?: Error, componentName?: string) => {
  ErrorLogger.logError(message, {
    severity: 'high',
    category: 'system',
    error,
    componentName,
  });
};

export const logValidationError = (message: string, componentName?: string, metadata?: Record<string, any>) => {
  ErrorLogger.logError(message, {
    severity: 'low',
    category: 'validation',
    componentName,
    metadata,
  });
};

export const logApiError = (message: string, error?: Error, componentName?: string) => {
  ErrorLogger.logError(message, {
    severity: 'high',
    category: 'api',
    error,
    componentName,
  });
};

export const logNetworkError = (message: string, error?: Error) => {
  ErrorLogger.logError(message, {
    severity: 'medium',
    category: 'network',
    error,
  });
};

export const logUserActionError = (message: string, userAction: string, componentName?: string) => {
  ErrorLogger.logError(message, {
    severity: 'low',
    category: 'user_action',
    userAction,
    componentName,
  });
};
