import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { useAuthStore } from './store/useAuthStore';
import { AuthPage } from './pages/AuthPage';
import {
  ProtectedAuthRoute,
  ProtectedWalletRoute,
  PublicOnlyRoute
} from './components/routing/RouteGuards';
import { WalletSelectionPage } from './pages/WalletSelectionPage';
import { ProfilePage } from './pages/ProfilePage';
import { WorkspaceLayout } from './components/layout/WorkspaceLayout';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';

export const App: React.FC = () => {
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    void hydrateSession();
  }, [hydrateSession]);

  if (isHydrating) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          background: 'var(--bg-page)',
          color: 'var(--text-muted)'
        }}
      >
        <div className="brand-mark" style={{ width: '50px', height: '50px', borderRadius: '16px' }}>
          <Wallet size={26} />
        </div>
        <div style={{ fontSize: '14px', fontWeight: 700 }}>กำลังเชื่อมต่อข้อมูลบัญชี...</div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
        </Route>

        {/* Authenticated Routes */}
        <Route element={<ProtectedAuthRoute />}>
          {/* Main Hub & Profile Settings (No active wallet required) */}
          <Route path="/wallets" element={<WalletSelectionPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/categories" element={<Navigate to="/profile" replace />} />

          {/* Isolated Workspace Routes (Guarded by ProtectedWalletRoute) */}
          <Route element={<ProtectedWalletRoute />}>
            <Route element={<WorkspaceLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
            </Route>
          </Route>
        </Route>

        {/* Default & Catch-all Redirects */}
        <Route path="/" element={<Navigate to="/wallets" replace />} />
        <Route path="*" element={<Navigate to="/wallets" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
