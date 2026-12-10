import './App.css';
import { lazy } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleGuard from './routes/RoleGuard';
import SessionStatus from './routes/SessionStatus';
import RoleLayout from './layouts/RoleLayout';
import IntegrationPage from './pages/IntegrationPage';

const SitesPage = lazy(() => import('./pages/SitesPage'));
const InterventionList = lazy(() => import('./pages/InterventionsPage').then((module) => ({ default: module.InterventionList })));
const InterventionForm = lazy(() => import('./pages/InterventionsPage').then((module) => ({ default: module.InterventionForm })));
const InterventionDetails = lazy(() => import('./pages/InterventionsPage').then((module) => ({ default: module.InterventionDetails })));

function EntryRoute({ children }) {
  const { user, isInitializing, sessionError } = useAuth();

  if (isInitializing || sessionError) return <SessionStatus />;
  if (user?.role === "client") return <Navigate to="/client/dashboard" replace />;
  if (user?.role === "technician") return <Navigate to="/technician/dashboard" replace />;
  if (user) return <Navigate to="/403" replace />;
  return children;
}

function StatusPage({ title }) {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <Link className="underline" to="/">Back to home</Link>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<EntryRoute><Navigate to="/login" replace /></EntryRoute>} />
      <Route path="/login" element={<EntryRoute><LoginPage /></EntryRoute>} />
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleGuard role="client" />}>
          <Route element={<RoleLayout />}>
            <Route path="/client/dashboard" element={<DashboardPage title="Client dashboard" />} />
            <Route path="/client/sites" element={<SitesPage />} />
            <Route path="/client/interventions" element={<InterventionList />} />
            <Route path="/client/interventions/new" element={<InterventionForm />} />
            <Route path="/client/interventions/:id" element={<InterventionDetails />} />
            <Route path="/client/statistics" element={<IntegrationPage title="Statistics" description="Reporting metrics are planned here." />} />
          </Route>
        </Route>
        <Route element={<RoleGuard role="technician" />}>
          <Route element={<RoleLayout />}>
            <Route path="/technician/dashboard" element={<DashboardPage title="Technician dashboard" />} />
            <Route path="/technician/nearby" element={<IntegrationPage title="Nearby Interventions" description="Proximity search is planned here." />} />
            <Route path="/technician/mission" element={<IntegrationPage title="My Mission" description="Assigned interventions will appear here." />} />
            <Route path="/technician/history" element={<IntegrationPage title="History" description="Completed missions will appear here." />} />
          </Route>
        </Route>
      </Route>
      <Route path="/403" element={<StatusPage title="Access denied" />} />
      <Route path="*" element={<StatusPage title="Page not found" />} />
    </Routes>
  );
}

export default App
