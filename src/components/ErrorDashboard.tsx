import React, { useState, useMemo } from 'react';
import { useErrorContext } from '../context/ErrorContext';
import { ErrorLog, ErrorSeverity, ErrorCategory } from '../types';
import { useNavigate } from 'react-router-dom';

const ErrorDashboard: React.FC = () => {
  const { errorLogs, resolveError, deleteError, clearAllErrors, getStatistics } = useErrorContext();
  const navigate = useNavigate();

  const [selectedError, setSelectedError] = useState<ErrorLog | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterResolved, setFilterResolved] = useState<string>('all');
  const [resolveModalOpen, setResolveModalOpen] = useState(false);
  const [resolverName, setResolverName] = useState('');
  const [resolveNotes, setResolveNotes] = useState('');

  // Get statistics
  const stats = useMemo(() => getStatistics(), [getStatistics, errorLogs]);

  // Filter errors
  const filteredErrors = useMemo(() => {
    return errorLogs.filter(error => {
      const matchesSeverity = filterSeverity === 'all' || error.severity === filterSeverity;
      const matchesCategory = filterCategory === 'all' || error.category === filterCategory;
      const matchesResolved =
        filterResolved === 'all' ||
        (filterResolved === 'resolved' && error.resolved) ||
        (filterResolved === 'unresolved' && !error.resolved);

      return matchesSeverity && matchesCategory && matchesResolved;
    });
  }, [errorLogs, filterSeverity, filterCategory, filterResolved]);

  const getSeverityColor = (severity: ErrorSeverity) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getCategoryIcon = (category: ErrorCategory) => {
    switch (category) {
      case 'ui':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        );
      case 'api':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      case 'network':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
          </svg>
        );
      case 'validation':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'user_action':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        );
      default:
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
    }
  };

  const handleResolveClick = (error: ErrorLog) => {
    setSelectedError(error);
    setResolveModalOpen(true);
  };

  const handleResolveSubmit = () => {
    if (selectedError && resolverName.trim()) {
      resolveError(selectedError.id, resolverName, resolveNotes);
      setResolveModalOpen(false);
      setSelectedError(null);
      setResolverName('');
      setResolveNotes('');
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all error logs? This action cannot be undone.')) {
      clearAllErrors();
    }
  };

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Severity', 'Category', 'Message', 'Component', 'URL', 'Browser', 'Resolved', 'Resolved By'];
    const rows = filteredErrors.map(error => [
      error.timestamp.toISOString(),
      error.severity,
      error.category,
      error.message.replace(/,/g, ';'),
      error.componentName || '',
      error.url || '',
      error.browser || '',
      error.resolved ? 'Yes' : 'No',
      error.resolvedBy || '',
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `error-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Error Dashboard</h1>
              <p className="text-gray-600 mt-1">Monitor and manage system errors</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors shadow-lg"
              >
                ← Back to Dashboard
              </button>
              <button
                onClick={exportToCSV}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-lg"
              >
                Export CSV
              </button>
              <button
                onClick={handleClearAll}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-lg"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Errors</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Unresolved</p>
                <p className="text-3xl font-bold text-red-600">{stats.unresolved}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Critical</p>
                <p className="text-3xl font-bold text-red-600">{stats.bySeverity.critical}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM12 9v2m0 4h.01" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">High</p>
                <p className="text-3xl font-bold text-orange-600">{stats.bySeverity.high}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Last 24h</p>
                <p className="text-3xl font-bold text-blue-600">{stats.last24Hours}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Severity</label>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Categories</option>
                <option value="ui">UI</option>
                <option value="api">API</option>
                <option value="validation">Validation</option>
                <option value="network">Network</option>
                <option value="system">System</option>
                <option value="user_action">User Action</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filterResolved}
                onChange={(e) => setFilterResolved(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="unresolved">Unresolved</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {filteredErrors.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No errors found</h3>
              <p className="text-gray-500">All systems running smoothly!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredErrors.map((error) => (
                <div
                  key={error.id}
                  className={`p-6 hover:bg-gray-50 transition-colors ${error.resolved ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Header */}
                      <div className="flex items-center gap-3 mb-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(error.severity)}`}>
                          {error.severity.toUpperCase()}
                        </span>
                        <div className="flex items-center gap-2 text-gray-600">
                          {getCategoryIcon(error.category)}
                          <span className="text-sm font-medium">{error.category.replace('_', ' ').toUpperCase()}</span>
                        </div>
                        {error.resolved && (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-300">
                            RESOLVED
                          </span>
                        )}
                      </div>

                      {/* Message */}
                      <h3 className="text-lg font-semibold text-gray-800 mb-2">{error.message}</h3>

                      {/* Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                        <div>
                          <span className="font-medium">Timestamp:</span> {error.timestamp.toLocaleString()}
                        </div>
                        {error.componentName && (
                          <div>
                            <span className="font-medium">Component:</span> {error.componentName}
                          </div>
                        )}
                        {error.browser && (
                          <div>
                            <span className="font-medium">Browser:</span> {error.browser}
                          </div>
                        )}
                        {error.url && (
                          <div className="md:col-span-2 truncate">
                            <span className="font-medium">URL:</span> {error.url}
                          </div>
                        )}
                        {error.userAction && (
                          <div>
                            <span className="font-medium">User Action:</span> {error.userAction}
                          </div>
                        )}
                        {error.applicationId && (
                          <div>
                            <span className="font-medium">Application ID:</span> {error.applicationId}
                          </div>
                        )}
                      </div>

                      {/* Stack Trace */}
                      {error.stack && (
                        <details className="mb-3">
                          <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                            Stack Trace
                          </summary>
                          <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-x-auto">
                            {error.stack}
                          </pre>
                        </details>
                      )}

                      {/* Metadata */}
                      {error.metadata && Object.keys(error.metadata).length > 0 && (
                        <details className="mb-3">
                          <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900">
                            Additional Data
                          </summary>
                          <pre className="mt-2 p-3 bg-gray-100 rounded text-xs overflow-x-auto">
                            {JSON.stringify(error.metadata, null, 2)}
                          </pre>
                        </details>
                      )}

                      {/* Resolution Info */}
                      {error.resolved && (
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <div className="text-sm text-gray-700">
                            <span className="font-medium">Resolved by:</span> {error.resolvedBy}
                            {error.resolvedAt && (
                              <span className="ml-4">
                                <span className="font-medium">at:</span> {error.resolvedAt.toLocaleString()}
                              </span>
                            )}
                          </div>
                          {error.notes && (
                            <div className="mt-2 text-sm text-gray-600">
                              <span className="font-medium">Notes:</span> {error.notes}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 ml-4">
                      {!error.resolved && (
                        <button
                          onClick={() => handleResolveClick(error)}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                        >
                          Resolve
                        </button>
                      )}
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this error?')) {
                            deleteError(error.id);
                          }
                        }}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resolve Modal */}
      {resolveModalOpen && selectedError && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Resolve Error</h2>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Error: {selectedError.message}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={resolverName}
                onChange={(e) => setResolverName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter your name"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resolution Notes (optional)
              </label>
              <textarea
                value={resolveNotes}
                onChange={(e) => setResolveNotes(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Describe how the error was resolved..."
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleResolveSubmit}
                disabled={!resolverName.trim()}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Mark as Resolved
              </button>
              <button
                onClick={() => {
                  setResolveModalOpen(false);
                  setSelectedError(null);
                  setResolverName('');
                  setResolveNotes('');
                }}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ErrorDashboard;
