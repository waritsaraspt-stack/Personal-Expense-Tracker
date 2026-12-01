import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useWalletStore } from '../../store/useWalletStore';

/**
 * Redirects authenticated users away from /login straight to /wallets.
 */
export const PublicOnlyRoute: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) {
    return <Navigate to="/wallets" replace />;
  }
  return <Outlet />;
};

/**
 * Ensures the user is logged in before accessing any protected route.
 */
export const ProtectedAuthRoute: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

/**
 * Prevents direct URL access to /dashboard, /transactions, /categories
 * when no wallet has been selected (activeWalletId === null).
 */
export const ProtectedWalletRoute: React.FC = () => {
  const activeWalletId = useWalletStore((s) => s.activeWalletId);
  const activeWallet = useWalletStore((s) =>
    s.activeWalletId === null ? null : s.wallets.find((w) => w.id === s.activeWalletId) || null
  );

  if (activeWalletId === null || !activeWallet) {
    return <Navigate to="/wallets" replace />;
  }

  return <Outlet />;
};
