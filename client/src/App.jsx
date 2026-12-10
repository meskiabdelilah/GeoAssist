import './App.css';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SitesPage from './pages/SitesPage';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleGuard from './routes/RoleGuard';
import SessionStatus from './routes/SessionStatus';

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
          <Route path="/client/sites" element={<div className="min-h-svh bg-[#032426]"><SitesPage /></div>} />
          <Route path="/client/dashboard" element={<DashboardPage title="Client dashboard" />} />
        </Route>
        <Route element={<RoleGuard role="technician" />}>
          <Route path="/technician/dashboard" element={<DashboardPage title="Technician dashboard" />} />
        </Route>
      </Route>
      <Route path="/403" element={<StatusPage title="Access denied" />} />
      <Route path="*" element={<StatusPage title="Page not found" />} />
    </Routes>
  );
}

export default App
