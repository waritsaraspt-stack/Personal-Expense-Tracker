import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Plus, Receipt } from 'lucide-react';
import { useWalletStore } from '../../store/useWalletStore';

/**
 * Fixed bottom navigation bar for Mobile (< 768px).
 * Symmetric 3-slot layout: Overview (left), prominent + Record FAB (center), All Transactions (right).
 * Global categories are managed once from the Main Hub (/wallets -> /categories).
 */
export const MobileBottomNav: React.FC = () => {
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const setTxModalOpen = useWalletStore((s) => s.setTxModalOpen);

  const accentColor = activeWallet?.color || 'var(--primary)';

  return (
    <nav className="mobile-bottom-nav" aria-label="เมนูนำทางบนมือถือ">
      <NavLink
        to="/dashboard"
        className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
      >
        <LayoutDashboard size={20} />
        <span>ภาพรวม</span>
      </NavLink>

      <div className="mobile-tab-fab-slot">
        <button
          type="button"
          className="mobile-tab-fab"
          onClick={() => setTxModalOpen(true)}
          aria-label="บันทึกรายการใหม่"
          style={{
            background: accentColor,
            boxShadow: `0 8px 20px ${accentColor}55`
          }}
        >
          <Plus size={24} strokeWidth={2.6} />
        </button>
        <span className="mobile-tab-fab-label" style={{ color: accentColor }}>
          บันทึก
        </span>
      </div>

      <NavLink
        to="/transactions"
        className={({ isActive }) => `mobile-tab-item ${isActive ? 'active' : ''}`}
      >
        <Receipt size={20} />
        <span>รายการทั้งหมด</span>
      </NavLink>
    </nav>
  );
};
