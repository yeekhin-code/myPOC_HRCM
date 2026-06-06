import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ApplicationProvider } from './context/ApplicationContext';
import { ErrorProvider } from './context/ErrorContext';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './components/Dashboard';
import SubmissionForm from './components/SubmissionForm';
import ReviewForm from './components/ReviewForm';
import Analytics from './components/Analytics';
import ErrorDashboard from './components/ErrorDashboard';

const basePath = import.meta.env.VITE_BASE_PATH || '/';

function App() {
  return (
    <ErrorProvider>
      <ErrorBoundary>
        <ApplicationProvider>
          <BrowserRouter basename={basePath}>
            <div className="min-h-screen">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/submit" element={<SubmissionForm />} />
                <Route path="/review" element={<ReviewForm />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/errors" element={<ErrorDashboard />} />
              </Routes>

              {/* Footer with Acknowledgment */}
              <footer className="fixed bottom-4 left-0 right-0 flex justify-center pointer-events-none z-50">
                <div className="flex justify-center pointer-events-auto">
                  <p className="text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-md shadow-lg border-l-4 border-purple-light animate-pulse bg-white">
                    <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                      ✨ Built by Leona - Vibe coding Agent from HCL Software
                    </span>
                  </p>
                </div>
              </footer>
            </div>
          </BrowserRouter>
        </ApplicationProvider>
      </ErrorBoundary>
    </ErrorProvider>
  );
}

export default App;
