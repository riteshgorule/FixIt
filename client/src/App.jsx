import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FixItProvider } from './context/FixItContext';
import { AppShell } from './components/layout/AppShell';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { RequestManagementPage } from './pages/RequestManagementPage';
import { StatusTrackingPage } from './pages/StatusTrackingPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { StatisticsPage } from './pages/StatisticsPage';

export default function App() {
  return (
    <FixItProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Navigate to="/requests" replace />} />
            <Route path="/report" element={<ReportIssuePage />} />
            <Route path="/requests" element={<RequestManagementPage />} />
            <Route path="/tracking" element={<StatusTrackingPage />} />
            <Route path="/tracking/:id" element={<StatusTrackingPage />} />
            <Route path="/staff" element={<StaffDashboardPage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
            <Route path="*" element={<Navigate to="/requests" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </FixItProvider>
  );
}
