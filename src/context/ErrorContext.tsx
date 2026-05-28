import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { ErrorLog, ErrorSeverity, ErrorCategory } from '../types';
import { ErrorLogger } from '../utils/errorLogger';

interface ErrorContextType {
  errorLogs: ErrorLog[];
  logError: (
    message: string,
    options?: {
      severity?: ErrorSeverity;
      category?: ErrorCategory;
      error?: Error;
      componentName?: string;
      userId?: string;
      userAction?: string;
      applicationId?: string;
      metadata?: Record<string, any>;
    }
  ) => string;
  resolveError: (id: string, resolvedBy: string, notes?: string) => void;
  deleteError: (id: string) => void;
  clearAllErrors: () => void;
  refreshErrors: () => void;
  getStatistics: () => ReturnType<typeof ErrorLogger.getStatistics>;
}

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export const ErrorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>([]);

  // Load errors from localStorage on mount
  const refreshErrors = useCallback(() => {
    const logs = ErrorLogger.getAllLogs();
    setErrorLogs(logs);
  }, []);

  useEffect(() => {
    refreshErrors();
  }, [refreshErrors]);

  // Log a new error
  const logError = useCallback(
    (
      message: string,
      options?: {
        severity?: ErrorSeverity;
        category?: ErrorCategory;
        error?: Error;
        componentName?: string;
        userId?: string;
        userAction?: string;
        applicationId?: string;
        metadata?: Record<string, any>;
      }
    ): string => {
      const errorId = ErrorLogger.logError(message, options);
      refreshErrors();
      return errorId;
    },
    [refreshErrors]
  );

  // Resolve an error
  const resolveError = useCallback(
    (id: string, resolvedBy: string, notes?: string) => {
      ErrorLogger.resolveError(id, resolvedBy, notes);
      refreshErrors();
    },
    [refreshErrors]
  );

  // Delete an error
  const deleteError = useCallback(
    (id: string) => {
      ErrorLogger.deleteError(id);
      refreshErrors();
    },
    [refreshErrors]
  );

  // Clear all errors
  const clearAllErrors = useCallback(() => {
    ErrorLogger.clearAllLogs();
    refreshErrors();
  }, [refreshErrors]);

  // Get statistics
  const getStatistics = useCallback(() => {
    return ErrorLogger.getStatistics();
  }, []);

  // Set up global error handlers
  useEffect(() => {
    // Handle unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      logError('Unhandled Promise Rejection', {
        severity: 'high',
        category: 'system',
        error: event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
        metadata: {
          type: 'unhandledRejection',
        },
      });
    };

    // Handle global errors
    const handleGlobalError = (event: ErrorEvent) => {
      logError(event.message, {
        severity: 'high',
        category: 'system',
        error: event.error,
        metadata: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleGlobalError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleGlobalError);
    };
  }, [logError]);

  return (
    <ErrorContext.Provider
      value={{
        errorLogs,
        logError,
        resolveError,
        deleteError,
        clearAllErrors,
        refreshErrors,
        getStatistics,
      }}
    >
      {children}
    </ErrorContext.Provider>
  );
};

export const useErrorContext = () => {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error('useErrorContext must be used within an ErrorProvider');
  }
  return context;
};
