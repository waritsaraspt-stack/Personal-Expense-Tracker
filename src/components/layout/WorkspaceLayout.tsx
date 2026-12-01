import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useWalletStore } from '../../store/useWalletStore';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { MobileBottomNav } from './MobileBottomNav';
import { TransactionModal } from '../modals/TransactionModal';

export const WorkspaceLayout: React.FC = () => {
  const location = useLocation();
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Close iPad slide-over drawer automatically when route changes
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [location.pathname]);

  // Sync PWA browser theme-color bar with active wallet color
  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme) return;
    if (activeWallet?.color) {
      metaTheme.setAttribute('content', activeWallet.color);
    }
    return () => {
      metaTheme.setAttribute('content', '#6366f1');
    };
  }, [activeWallet?.color]);

  if (!activeWallet) return null;

  const getTitle = () => {
    switch (location.pathname) {
      case '/transactions':
        return 'รายการทั้งหมด';
      default:
        return 'ภาพรวมการเงิน';
    }
  };

  const themeVars = {
    '--wallet-color': activeWallet.color,
    '--wallet-soft': `${activeWallet.color}18`,
    '--wallet-border': `${activeWallet.color}40`,
    '--wallet-glow': `${activeWallet.color}38`
  } as React.CSSProperties;

  return (
    <div className="app-shell wallet-themed-shell" style={themeVars}>
      <Sidebar isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

      <main className="main-content">
        <Navbar title={getTitle()} onOpenDrawer={() => setIsDrawerOpen(true)} />
        <div className="page-body">
          <Outlet />
        </div>
      </main>

      {/* Fixed Bottom Navigation Bar for Mobile (< 768px) */}
      <MobileBottomNav />

      <TransactionModal />
    </div>
  );
};
