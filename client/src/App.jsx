import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FixItProvider } from './context/FixItContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { RequestManagementPage } from './pages/RequestManagementPage';
import { StatusTrackingPage } from './pages/StatusTrackingPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StatisticsPage } from './pages/StatisticsPage';

export default function App() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <FixItProvider>
      <BrowserRouter>
        <AppShell
          authOpen={authOpen}
          onOpenAuth={() => setAuthOpen(true)}
          onCloseAuth={() => setAuthOpen(false)}
        >
          <Routes>
            <Route path="/" element={<Navigate to="/requests" replace />} />
            <Route
              path="/report"
              element={
                <ProtectedRoute onOpenAuth={() => setAuthOpen(true)}>
                  <ReportIssuePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests"
              element={
                <ProtectedRoute onOpenAuth={() => setAuthOpen(true)}>
                  <RequestManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tracking"
              element={
                <ProtectedRoute onOpenAuth={() => setAuthOpen(true)}>
                  <StatusTrackingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tracking/:id"
              element={
                <ProtectedRoute onOpenAuth={() => setAuthOpen(true)}>
                  <StatusTrackingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['staff']} onOpenAuth={() => setAuthOpen(true)}>
                  <StaffDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/statistics"
              element={
                <ProtectedRoute onOpenAuth={() => setAuthOpen(true)}>
                  <StatisticsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/requests" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </FixItProvider>
  );
}
