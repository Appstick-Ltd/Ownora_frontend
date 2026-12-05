import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { ToastProvider } from './components/Toast';
import { AuthProvider, useAuth } from './lib/auth-context';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { CatalogPage } from './pages/admin/CatalogPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { MonitorPage } from './pages/admin/MonitorPage';
import { NotificationsPage } from './pages/admin/NotificationsPage';
import { PlansPage } from './pages/admin/PlansPage';
import { PolicyLicensePage } from './pages/admin/PolicyLicensePage';
import { ReferralsPage } from './pages/admin/ReferralsPage';
import { SubscriptionsPage } from './pages/admin/SubscriptionsPage';
import { UsersPage } from './pages/admin/UsersPage';
import { GuidesPage } from './pages/landing/GuidesPage';
import { LandingPage } from './pages/landing/LandingPage';
import { LegalPage } from './pages/landing/LegalPage';

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <span className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          Verifying admin session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/mc-portal/auth" replace />;
  }

  return <>{children}</>;
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Landing, Guides & Legal Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/guides" element={<GuidesPage />} />
            <Route path="/privacy" element={<LegalPage section="privacy" />} />
            <Route
              path="/privacy-policy"
              element={<LegalPage section="privacy" />}
            />
            <Route path="/terms" element={<LegalPage section="terms" />} />
            <Route
              path="/terms-condition"
              element={<LegalPage section="terms" />}
            />
            <Route path="/license" element={<LegalPage section="license" />} />

            {/* Admin Auth */}
            <Route path="/mc-portal/auth" element={<AdminLoginPage />} />

            {/* Protected Admin Console */}
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="monitor" element={<MonitorPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="referrals" element={<ReferralsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="plans" element={<PlansPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="policy" element={<PolicyLicensePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
