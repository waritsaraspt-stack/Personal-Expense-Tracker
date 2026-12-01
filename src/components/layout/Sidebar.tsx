import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ChevronRight, LayoutDashboard, Receipt, Wallet, X } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useWalletStore } from '../../store/useWalletStore';
import { WALLET_TYPE_LABELS, WalletIcon } from '../common/WalletIcon';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const activeWallet = useWalletStore((s) => s.getActiveWallet());
  const exitWallet = useWalletStore((s) => s.exitWallet);

  const handleExitWallet = () => {
    onClose?.();
    exitWallet();
    navigate('/wallets', { replace: true });
  };

  const handleOpenProfile = () => {
    onClose?.();
    navigate('/profile');
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-drawer-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'show' : ''}`} aria-label="เมนูหลัก">
        {/* Brand Header */}
        <div className="brand">
          <div
            className="brand-mark"
            style={
              activeWallet
                ? {
                    background: activeWallet.color,
                    boxShadow: `0 4px 14px ${activeWallet.color}45`
                  }
                : undefined
            }
          >
            <Wallet size={22} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="brand-title">
              Expense
              <span
                className="brand-dot"
                style={activeWallet ? { color: activeWallet.color } : undefined}
              >
                .
              </span>
            </div>
            <div className="brand-subtitle">FINANCE WORKSPACE</div>
          </div>

          {onClose && (
            <button
              type="button"
              className="btn-sidebar-close"
              onClick={onClose}
              aria-label="ปิดแถบเมนู"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Active Wallet Read-Only Identity Card */}
        {activeWallet && (
          <div className="sidebar-active-wallet">
            <div
              className="sidebar-wallet-chip"
              style={{
                backgroundColor: `${activeWallet.color}14`,
                borderColor: `${activeWallet.color}38`
              }}
            >
              <div
                className="sidebar-wallet-icon"
                style={{ backgroundColor: activeWallet.color, color: '#ffffff' }}
              >
                <WalletIcon name={activeWallet.icon} size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="sidebar-wallet-label">กระเป๋าที่กำลังใช้งาน</div>
                <div className="sidebar-wallet-name" title={activeWallet.name}>
                  {activeWallet.name}
                </div>
                <span
                  className="sidebar-wallet-type"
                  style={{ color: activeWallet.color }}
                >
                  {WALLET_TYPE_LABELS[activeWallet.type] || activeWallet.type}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="nav-section-title">เมนูหลัก</div>
        <nav className="side-nav">
          <NavLink
            to="/dashboard"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon-box">
              <LayoutDashboard size={18} />
            </div>
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/transactions"
            onClick={onClose}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <div className="nav-icon-box">
              <Receipt size={18} />
            </div>
            <span>รายการทั้งหมด</span>
          </NavLink>
        </nav>

        {/* Footer: Exit Wallet Button + Profile Settings Link */}
        <div className="sidebar-footer">
          <button
            type="button"
            className="btn-exit-wallet"
            onClick={handleExitWallet}
            title="ออกจากกระเป๋าปัจจุบันและกลับหน้าเลือกกระเป๋า"
          >
            <span>← กลับหน้าเลือกกระเป๋า</span>
          </button>

          <button
            type="button"
            className="sidebar-profile-link"
            onClick={handleOpenProfile}
            title="โปรไฟล์ หมวดหมู่ และการตั้งค่า"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <img
                src={
                  user?.avatar ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                }
                alt={user?.name}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  flexShrink: 0
                }}
              />
              <div style={{ textAlign: 'left', minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: 'var(--text-main)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {user?.name || 'ผู้ใช้ทั่วไป'}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  โปรไฟล์ & ตั้งค่า
                </div>
              </div>
            </div>
            <ChevronRight size={15} color="var(--text-light)" />
          </button>
        </div>
      </aside>
    </>
  );
};
